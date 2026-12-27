#!/usr/bin/env python3
"""
Automatic Exam Question Cropper for _exam-engine.
1. Converts PDF pages (if input is PDF) to high-DPI PNGs via PyMuPDF.
2. Uses Gemini Vision (with key rotation) to detect bounding boxes [ymin, xmin, ymax, xmax]
   (0-1000 normalized) for every question/sub-question on each page.
3. Crops each question cleanly into --out-dir/<id>.png and writes manifest.json.
"""

import argparse
import base64
import json
import os
import re
import time
import fitz  # PyMuPDF
from PIL import Image
import requests

MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-flash-lite-latest"]


def call_gemini_vision(prompt: str, img_path: str, keys: list, start_idx: int = 0):
    b64 = base64.b64encode(open(img_path, "rb").read()).decode("ascii")
    payload = {
        "contents": [{
            "parts": [
                {"text": prompt},
                {"inline_data": {"mime_type": "image/png", "data": b64}},
            ]
        }],
        "generationConfig": {"temperature": 0.0},
    }
    n_keys = len(keys)
    for attempt in range(n_keys * 2):
        k_i = (start_idx + attempt) % n_keys
        key = keys[k_i]
        model = MODELS[min(attempt // n_keys, len(MODELS) - 1)]
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
        try:
            r = requests.post(url, json=payload, timeout=60)
            if r.status_code == 200:
                return model, r.json()["candidates"][0]["content"]["parts"][0]["text"]
            else:
                print(f"  [{r.status_code}] key#{k_i} {model}", flush=True)
                time.sleep(2)
        except Exception as e:
            print(f"  [ERR] key#{k_i} {model}: {e}", flush=True)
            time.sleep(2)
    raise RuntimeError("All Gemini attempts failed")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, help="PDF file or image file(s) comma-separated")
    ap.add_argument("--out-dir", required=True, help="Output directory for cropped PNGs")
    ap.add_argument("--keys", default=r"d:\my\الكلية\تجميعة_المراجعة\.gemini_keys.txt")
    args = ap.parse_args()

    keys = [l.strip() for l in open(args.keys, "r", encoding="utf-8") if l.strip()]
    os.makedirs(args.out_dir, exist_ok=True)
    pages_dir = os.path.join(args.out_dir, "_pages")
    os.makedirs(pages_dir, exist_ok=True)

    page_images = []
    for inp in [x.strip() for x in args.input.split(",")]:
        if inp.lower().endswith(".pdf"):
            doc = fitz.open(inp)
            for p_idx, page in enumerate(doc, 1):
                pix = page.get_pixmap(dpi=250)
                p_path = os.path.join(pages_dir, f"page_{p_idx:02d}.png")
                pix.save(p_path)
                page_images.append(p_path)
        else:
            im = Image.open(inp).convert("RGB")
            p_path = os.path.join(pages_dir, os.path.basename(inp) + ".png")
            im.save(p_path)
            page_images.append(p_path)

    print(f"Prepared {len(page_images)} page image(s).", flush=True)
    manifest = []

    for p_i, p_path in enumerate(page_images, 1):
        print(f"Analyzing page {p_i}/{len(page_images)}: {os.path.basename(p_path)}...", flush=True)
        prompt = (
            "أنت تحلل صورة صفحة من ورقة امتحان جامعي (قد تكون مقالي، أو اختيار من متعدد MCQ بعمود واحد أو عمودين، أو صح/خطأ).\n"
            "حدد لكل سؤال أو فقرة فرعية إحداثيات المربع المحيط بنص السؤال **مع خياراته (أ، ب، ج، د) إن وجدت** بالكامل:\n"
            "`box_2d`: `[ymin, xmin, ymax, xmax]` بقيم نسبية من `0` إلى `1000`.\n"
            "قواعد مهمة:\n"
            "1. في أسئلة الاختيار من متعدد، يجب أن يشمل المربع رقم السؤال + نصه + جميع اختياراته.\n"
            "2. في الأسئلة المقالية (مثل السؤال الأول أ، ب)، افصل كل فقرة فرعية (`q1a`, `q1b`) في مربع مستقل.\n"
            "3. في الأسئلة المرقمة (`1..40`) استخدم `q01`, `q02`, ... (أو `tf01` للصح والخطأ).\n"
            "4. احرص ألا يدخل أي جزء من السؤال التالي أو رأس الصفحة.\n"
            "أجب بـ JSON array فقط:\n"
            "[{\"id\": \"q01\", \"label\": \"س1\", \"box_2d\": [ymin, xmin, ymax, xmax]}]"
        )
        model, raw = call_gemini_vision(prompt, p_path, keys, start_idx=(p_i - 1) % len(keys))
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip(), flags=re.MULTILINE).strip()
        boxes = json.loads(cleaned)

        im = Image.open(p_path)
        w, h = im.size
        pad_x = int(w * 0.01)
        pad_y = int(h * 0.002)

        seen_ids = {m["id"] for m in manifest}
        for item in boxes:
            qid = re.sub(r"[^a-zA-Z0-9_-]", "_", item["id"])
            if qid in seen_ids:
                qid = f"p{p_i}_{qid}"
            seen_ids.add(qid)
            ymin, xmin, ymax, xmax = item["box_2d"]
            x1 = max(0, int(xmin / 1000 * w) - pad_x)
            y1 = max(0, int(ymin / 1000 * h) - pad_y)
            x2 = min(w, int(xmax / 1000 * w) + pad_x)
            y2 = min(h, int(ymax / 1000 * h) + pad_y)
            crop = im.crop((x1, y1, x2, y2))
            out_file = os.path.join(args.out_dir, f"{qid}.png")
            crop.save(out_file)
            manifest.append({
                "id": qid,
                "label": item.get("label", qid),
                "page": p_i,
                "file": out_file,
                "box_2d": item["box_2d"],
            })
            print(f"  Cropped {qid}.png ({crop.size[0]}x{crop.size[1]}) via {model}", flush=True)

    manifest_path = os.path.join(args.out_dir, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"DONE! Cropped {len(manifest)} questions -> {manifest_path}", flush=True)


if __name__ == "__main__":
    main()
