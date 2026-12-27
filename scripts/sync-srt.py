#!/usr/bin/env python3
"""
SRT -> JSON Timeline Aligner for _exam-engine.
Aligns every `atFrame` inside each scene's `props` to the exact spoken
timestamp in the matching `.srt` file using Gemini key rotation.
"""

import argparse
import json
import os
import re
import shutil
import time
import requests

MODELS = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.8-flash"]


def parse_srt_time(ts: str) -> float:
    h, m, s_ms = ts.strip().split(":")
    s, ms = s_ms.replace(".", ",").split(",")
    return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0


def parse_srt(srt_path: str, fps: int):
    raw = open(srt_path, "r", encoding="utf-8-sig").read()
    blocks = re.split(r"\r?\n\r?\n+", raw.strip())
    entries = []
    for blk in blocks:
        lines = [l.strip() for l in blk.splitlines() if l.strip()]
        if len(lines) < 2:
            continue
        ts_line = lines[1] if "-->" in lines[1] else lines[0]
        if "-->" not in ts_line:
            continue
        start_str, end_str = [x.strip() for x in ts_line.split("-->")]
        start_s = parse_srt_time(start_str)
        end_s = parse_srt_time(end_str)
        text_lines = lines[2:] if "-->" in lines[1] else lines[1:]
        entries.append({
            "start_sec": start_s,
            "end_sec": end_s,
            "start_frame": round(start_s * fps),
            "end_frame": round(end_s * fps),
            "text": " ".join(text_lines),
        })
    return entries


def collect_atframe_items(obj, prefix=""):
    """Collect references to dicts that have `atFrame` (excluding scene root)."""
    items = []
    if isinstance(obj, dict):
        if "atFrame" in obj:
            items.append((prefix, obj))
        for k, v in obj.items():
            if k == "atFrame":
                continue
            items.extend(collect_atframe_items(v, f"{prefix}.{k}" if prefix else k))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            items.extend(collect_atframe_items(v, f"{prefix}[{i}]"))
    return items


def describe_item(obj):
    parts = []
    for k in ("label", "title", "code", "key", "text", "body", "tex", "rationale", "trap"):
        if obj.get(k):
            parts.append(f"{k}: {obj[k]}")
    return " | ".join(parts)[:240]


def call_gemini(prompt: str, keys: list, start_idx: int):
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.0},
    }
    n_keys = len(keys)
    for attempt in range(n_keys * 2):
        k_i = (start_idx + attempt) % n_keys
        key = keys[k_i]
        model = MODELS[min(attempt // n_keys, len(MODELS) - 1)]
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
        try:
            r = requests.post(url, json=payload, timeout=25)
            if r.status_code == 200:
                return model, r.json()["candidates"][0]["content"]["parts"][0]["text"]
            else:
                print(f"  [{r.status_code}] key#{k_i} {model}", flush=True)
                time.sleep(1)
        except Exception as e:
            print(f"  [TIMEOUT/ERR] key#{k_i} {model}: {e}", flush=True)
            time.sleep(1)
    raise RuntimeError("All Gemini attempts failed")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", required=True)
    ap.add_argument("--srt", required=True)
    ap.add_argument("--out", default=None)
    ap.add_argument("--keys", default=r"d:\my\الكلية\تجميعة_المراجعة\.gemini_keys.txt")
    args = ap.parse_args()

    keys = [l.strip() for l in open(args.keys, "r", encoding="utf-8") if l.strip()]
    data = json.load(open(args.json, "r", encoding="utf-8"))
    fps = data.get("fps", 30)
    srt_entries = parse_srt(args.srt, fps)

    out_path = args.out or args.json
    if out_path == args.json and not os.path.exists(args.json + ".bak"):
        shutil.copy2(args.json, args.json + ".bak")

    scenes = data.get("scenes", [])
    updated_count = 0

    for idx, scene in enumerate(scenes):
        s_from = scene["from"]
        s_dur = scene["durationInFrames"]
        s_end = s_from + s_dur
        items = collect_atframe_items(scene.get("props", {}))
        # Skip cover/banners with only root atFrame=0
        if not items or (len(items) == 1 and items[0][0] == ""):
            continue

        local_srt = []
        for e in srt_entries:
            if e["end_frame"] >= s_from - 30 and e["start_frame"] <= s_end + 30:
                lf = max(0, e["start_frame"] - s_from)
                local_srt.append(f"[frame {lf}] {e['text']}")

        if not local_srt:
            continue

        item_lines = [f"{i+1}. ({path}) {describe_item(obj)}" for i, (path, obj) in enumerate(items)]
        prompt = (
            f"أنت تزامن مشهد فيديو تعليمي ({scene['id']} - {scene.get('sectionLabel','')}) مدته {s_dur} فريم (30fps).\n"
            "في الأسفل: (أ) سطور الصوت بتوقيتاتها المحلية بالـ frame، و(ب) عناصر الشاشة المطلوب تحديد لحظة ظهورها.\n"
            "قواعد إلزامية:\n"
            "1. اختر لكل عنصر رقم الـ frame الذي يبدأ فيه المتحدث بشرح هذا العنصر في موضعه الصحيح.\n"
            "2. عناصر `reasoning` مرتبة زمنياً تصاعدياً (كل عنصر >= العنصر الذي قبله)، ولا تضعها داخل فقرة 'فخ الامتحان'.\n"
            "3. عناصر `traps` تظهر فقط عندما يقول المتحدث 'فخ الامتحان' أو يبدأ في ذكر الفخ.\n"
            "4. عناصر `answerLines` (ورقة الإجابة) تُذكر بعد الانتهاء من `reasoning` و `traps`، ومرتبة زمنياً تصاعدياً أيضاً.\n"
            "5. `finalAnswer` يظهر في نهاية الورقة (>= آخر عنصر في `answerLines`).\n"
            "أجب بـ JSON array فقط بنفس عدد العناصر: [{\"index\": 1, \"atFrame\": 123}, ...]\n\n"
            "=== سطور الصوت (SRT) ===\n"
            + "\n".join(local_srt)
            + "\n\n=== عناصر الشاشة ===\n"
            + "\n".join(item_lines)
        )

        model, raw = call_gemini(prompt, keys, start_idx=idx % len(keys))
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.MULTILINE).strip()
        try:
            mapping = json.loads(cleaned)
            for m in mapping:
                i_idx = int(m["index"]) - 1
                af = int(m["atFrame"])
                if 0 <= i_idx < len(items):
                    af = max(0, min(s_dur - 10, af))
                    items[i_idx][1]["atFrame"] = af
                    updated_count += 1
            # Enforce monotonic order within reasoning[], answerLines[], and finalAnswer
            last_r = 0
            for path, obj in items:
                if path.startswith("reasoning"):
                    if obj["atFrame"] < last_r:
                        obj["atFrame"] = min(s_dur - 10, last_r + 30)
                    last_r = obj["atFrame"]
            last_t = last_r
            for path, obj in items:
                if path.startswith("traps"):
                    if obj["atFrame"] < last_t:
                        obj["atFrame"] = min(s_dur - 10, last_t + 30)
                    last_t = obj["atFrame"]
            last_a = max(last_r, last_t)
            for path, obj in items:
                if path.startswith("answerLines"):
                    if obj["atFrame"] < last_a:
                        obj["atFrame"] = min(s_dur - 10, last_a + 30)
                    last_a = obj["atFrame"]
            for path, obj in items:
                if path == "finalAnswer" and obj["atFrame"] < last_a:
                    obj["atFrame"] = min(s_dur - 10, last_a + 30)
            print(f"Synced scene {scene['id']} ({len(items)} items) via {model}", flush=True)
        except Exception as e:
            print(f"WARN: Failed parse for scene {scene['id']}: {e}", flush=True)
        time.sleep(1)

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"DONE! Updated {updated_count} atFrame values in {out_path}", flush=True)


if __name__ == "__main__":
    main()
