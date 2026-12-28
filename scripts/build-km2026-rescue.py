#!/usr/bin/env python3
"""Build km-2026 rescue capsule (كبسولة الإنقاذ: أمثلة الكشكول الحرفية) timeline.

Every reveal anchored to a spoken phrase resolved against word timings
(Whisper re-alignment preferred, supplied TTS alignment as fallback).
Scenes contiguous, covering 317.56s / 9527 frames at 30fps.

Usage: python3 scripts/build-km2026-rescue.py [--words PATH] [--out PATH]
"""
import argparse, difflib, json, re, sys
from pathlib import Path

FPS = 30
TOTAL_SEC = 317.56
ROOT = Path.home() / "workspace"
DEFAULT_WORDS = ROOT / "km-2026/rescue/whisper-words.json"
FALLBACK_WORDS = ROOT / "km-2026/rescue/km-2026-rescue-words.json"
STUDIO = ROOT / "projects/08_إدارة_المعرفة/امتحانات_سابقه/exam-studio"
DEFAULT_OUT = STUDIO / "data/km-2026-rescue.json"

def norm(text):
    text = re.sub(r"[^\w\s]", " ", text)
    tokens = []
    for tok in text.split():
        tok = (tok.replace("إ", "ا").replace("أ", "ا").replace("آ", "ا")
               .replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و")
               .replace("ئ", "ي").replace("ـ", ""))
        if tok.startswith("ال") and len(tok) > 4:
            tok = tok[2:]
        tokens.append(tok)
    return tokens

def _token_match(a, b):
    if a == b:
        return True
    if len(a) >= 4 and len(b) >= 4 and (a in b or b in a):
        return True
    return difflib.SequenceMatcher(None, a, b).ratio() >= 0.72

class Anchors:
    """Resolve spoken-phrase anchors against word timings (fuzzy, Whisper)."""
    def __init__(self, words):
        self.words = words
        self.misses = []
    def resolve(self, anchor, approx):
        want = norm(anchor)
        best, best_score = None, 0.0
        for i, word in enumerate(self.words):
            if abs(word["start"] - approx) > 45:
                continue
            window = [w["word"] for w in self.words[i:i + len(want) + 3]]
            got = norm(" ".join(window))
            hits = sum(1 for t in want if any(_token_match(t, g) for g in got))
            score = hits / max(1, len(want)) - abs(word["start"] - approx) / 900
            if score > best_score:
                best, best_score = word["start"], score
        if best is None or best_score < 0.45:
            self.misses.append((anchor, approx))
            return approx
        return best

def A(phrase, approx):
    return {"$at": phrase, "approx": approx}

CH = {
    1: {"index": 1, "total": 6, "label": "الفصل الأول · النشأة والمفهوم"},
    2: {"index": 2, "total": 6, "label": "الفصل الثاني · المداخل والعمليات"},
    3: {"index": 3, "total": 6, "label": "الفصل الثالث · النماذج والإستراتيجيات"},
    4: {"index": 4, "total": 6, "label": "الفصل الرابع · المنظومة المدرسية"},
    5: {"index": 5, "total": 6, "label": "الفصل الخامس · مثلث المعرفة"},
    6: {"index": 6, "total": 6, "label": "الفصل السادس · اتجاهات حديثة"},
}
ROADMAP = [CH[i]["label"] for i in range(1, 7)]
def roadmap(current):
    return [{"label": label,
             "state": "done" if i < current else "current" if i == current else "next"}
            for i, label in enumerate(ROADMAP, 1)]

SCENES = []
def scene(sid, typ, chapter, label, start, anchor, props, mode=None):
    SCENES.append(dict(id=sid, type=typ, chapter=chapter, sectionLabel=label,
                       start=start, anchor=anchor, props=props, modeTag=mode))

# ---------------- Intro + Trap ----------------
scene("cover", "exam-cover", 1, "كبسولة الإنقاذ · أمثلة الكشكول", 0, "كبسولة الإنقاذ السريعة الأخيرة لإدارة المعرفة", {
    "eyebrow": "إدارة المعرفة · كبسولة الإنقاذ · 2026",
    "title": "كبسولة الإنقاذ — أمثلة الكشكول الحرفية",
    "subtitle": "الأمثلة والعبارات الحرفية اللي دكتور عزام قالها في الكشكول وما اتقالتش بالنص في الفيديوهات، مع تنبيهات أخطاء التفريغ جوه الكشكول نفسه.",
    "meta": [
        {"label": "المصدر", "value": "كشكول دكتور عزام الحرفي", "atFrame": A("الأمثلة والعبارات الحرفية اللي دكتور عزام قالها في الكشكول", 8)},
        {"label": "الهدف", "value": "تدخل اللجنة بصفر ثغرات", "atFrame": A("عشان تدخل اللجنة بصفر ثغرات", 17)},
        {"label": "المدة", "value": "حوالي 5 دقائق", "atFrame": A("في حوالي ست دقايق بس", 5)},
    ],
    "stats": [
        {"value": "42", "label": "صفحة كشكول", "atFrame": A("في الكشكول", 10)},
        {"value": "7", "label": "أخطاء تفريغ هنصححها", "atFrame": A("تنبيهات أخطاء التفريغ جوه الكشكول نفسه", 14)},
    ],
    "footerNote": "ركّز معايا، يلا نبدأ",
}, mode="كبسولة إنقاذ")

scene("trap-efficiency", "comparison-board", 1, "فخ صفحة 19 › الكفاءة والفاعلية", 21, "أخطر نقطة حرفية في الكشكول", {
    "eyebrow": "مقارنة · صفحة 19 · أخطر نقطة حرفية",
    "title": "الكفاءة والفاعلية معكوستان في الكشكول",
    "columns": [{"title": "الكفاءة"}, {"title": "الفاعلية"}],
    "rows": [
        {"label": "عند دكتور عزام بالحرف", "cells": ["درجة النجاح في تحقيق الأهداف", "الاستثمار أو الاستفادة من الإمكانيات المتاحة في تحقيق الأهداف"], "atFrame": A("الكفاءة هي درجة النجاح في تحقيق الأهداف", 27)},
        {"label": "في الكتب المعتاد", "cells": ["عكس كده تماماً", "عكس كده تماماً"], "atFrame": A("التعريف الإداري المعتاد في الكتب عكس كده تماما", 37)},
        {"label": "القاعدة", "cells": ["اقرأ السؤال كويس", "وامشِ حسب سياقه"], "atFrame": A("فاقرأ السؤال كويس وامش حسب سياقه", 40)},
    ],
}, mode="فخ")

# ---------------- Chapter 1 examples ----------------
scene("ch1-mudraj", "comparison-board", 1, "الفصل الأول › مثال المدرج ص12", 42, "نعدي سريعا على أمثلة الفصل الأول", {
    "eyebrow": "مقارنة · مثال المدرج · صفحة 12",
    "title": "بيانات خام مقابل معلومات",
    "columns": [{"title": "بيانات خام"}, {"title": "معلومات"}],
    "rows": [
        {"label": "المثال الحرفي", "cells": ["فرقة تانية عام 220 وعربي 500", "عايزة مدرج سعته 1000 طالب"], "atFrame": A("عدد طلاب فرقة تانية عام ميتين وعشرين وعربي خمسمية", 47)},
        {"label": "الحكم", "cells": ["ملهاش قيمة لوحدها", "تاخد قرار على أساسها"], "atFrame": A("دي بيانات خام ملهاش قيمة لوحدها", 51)},
    ],
}, mode="مثال")

scene("ch1-types", "tree-board", 1, "الفصل الأول › أنواع المعرفة ص1", 56, "مثال المعرفة الصريحة في صفحة واحد", {
    "eyebrow": "شجرة · أمثلة الأنواع · صفحة 1",
    "title": "صريحة وضمنية وواعية بأمثلة الكشكول",
    "root": "أنواع المعرفة",
    "branches": [
        {"title": "الصريحة", "atFrame": A("مثال المعرفة الصريحة في صفحة واحد", 57), "points": [
            {"text": "«عايزة أعرف كل شيء عن تأمينات عامة».", "atFrame": A("عايزة أعرف كل شيء عن تأمينات عامة", 60)}]},
        {"title": "الضمنية", "atFrame": A("والضمنية بتتم عن طريق العصف الذهني", 63), "points": [
            {"text": "بتتم عن طريق العصف الذهني.", "atFrame": A("عن طريق العصف الذهني", 65)}]},
        {"title": "الواعية", "atFrame": A("والواعية اتكتبت في التفريغ سهوا الواقعية", 67), "points": [
            {"text": "اتكتبت في التفريغ سهواً «الواقعية». مثالها: التعلم الذاتي من الكتب والأخبار.", "atFrame": A("ومثالها التعلم الذاتي من الكتب والأخبار", 71)}]},
    ],
}, mode="مثال")

scene("ch1-approaches", "comparison-board", 1, "الفصل الأول › مداخل المفهوم ص2", 74, "في مداخل المفهوم صفحة اتنين", {
    "eyebrow": "مقارنة · مداخل المفهوم · صفحة 2",
    "title": "المنظور التقني مقابل القيمة المضافة",
    "columns": [{"title": "المنظور التقني"}, {"title": "القيمة المضافة"}],
    "rows": [
        {"label": "المثال الحرفي", "cells": ["نظم المعلومات الإدارية MIS جوه الجامعة", "تطور الهاتف المحمول من مجرد اتصالات لتطبيقات متعددة"], "atFrame": A("المنظور التقني مثاله نظم المعلومات الإدارية", 76)},
    ],
}, mode="مثال")

scene("ch1-sources", "tree-board", 1, "الفصل الأول › مصادر التحصيل الدراسي", 86, "مثال المصادر في التحصيل الدراسي", {
    "eyebrow": "شجرة · مصادر التحصيل الدراسي",
    "title": "أولية وثانوية ومساعدة بأمثلة حرفية",
    "root": "المصادر",
    "branches": [
        {"title": "أولية", "atFrame": A("المعاجم والقوانين أولية", 88), "points": [
            {"text": "المعاجم والقوانين.", "atFrame": A("المعاجم والقوانين", 89)}]},
        {"title": "ثانوية", "atFrame": A("أبحاث مجلات التربية ثانوية", 91), "points": [
            {"text": "أبحاث مجلات التربية.", "atFrame": A("أبحاث مجلات التربية", 92)}]},
        {"title": "مساعدة", "atFrame": A("مقال منشور في مجلة لا تخص التربية والتعليم", 95), "points": [
            {"text": "مقال في مجلة لا تخص التربية والتعليم، أو موقع عام غير متخصص.", "atFrame": A("أو موقع عام غير متخصص ده مصدر مساعد", 100)}]},
    ],
}, mode="مثال")

scene("ch1-strategy-fayol", "swiss-summary", 1, "الفصل الأول › عبارات حرفية", 104, "التخطيط الاستراتيجي وصفه إنه بعيد المدى", {
    "eyebrow": "خلاصة · عبارات حرفية من المحاضرات",
    "title": "من خطة مصر 2030 إلى حكم المكاتب",
    "columns": 2,
    "items": [
        {"index": "01", "label": "التخطيط الاستراتيجي", "note": "بعيد المدى زي الحرب، مثاله خطة مصر 2030: مينفعش أحط هدف مش عارف أوصله", "atFrame": A("التخطيط الاستراتيجي وصفه إنه بعيد المدى زي الحرب", 105)},
        {"index": "02", "label": "الهاتف فكرة إدارة المعرفة", "note": "قالها في المحاضرة الأولى", "atFrame": A("الهاتف عبارة عن فكرة إدارة المعرفة", 114)},
        {"index": "03", "label": "خطوات توزيع المهام", "note": "التخطيط، التنفيذ، المتابعة، الملاحظة — وإحنا في الثورة الصناعية الخامسة", "atFrame": A("خطوات توزيع المهام التخطيط التنفيذ المتابعة والملاحظة", 117)},
        {"index": "04", "label": "عند فايول", "note": "أي منصب علمي لازم اختبارات وشهادات معتمدة، والبيروقراطية = حكم المكاتب أو الروتين الزائد", "highlight": True, "atFrame": A("وعند فايول زود في الكشكول إن أي منصب علمي", 124)},
    ],
})

# ---------------- Chapters 2-3 examples ----------------
scene("ch2-props-attitudes", "swiss-summary", 2, "الفصل الثاني › خصائص واتجاهات", 133, "في الفصل التاني والتالت المعرفة لا تنقص", {
    "eyebrow": "خلاصة · الفصلان الثاني والثالث",
    "title": "لا تنقص بالاستهلاك، والاتجاهات من المعتقدات",
    "columns": 2,
    "items": [
        {"index": "01", "label": "لا تنقص ولا تهلك", "note": "المعرفة لا تنقص بالاستهلاك ولا تهلك بالتداول", "highlight": True, "atFrame": A("المعرفة لا تنقص بالاستهلاك ولا تهلك بالتداول", 134)},
        {"index": "02", "label": "عكس الموارد المادية", "note": "مثال الكشكول الحرفي: زي البترول أو الغاز الطبيعي", "atFrame": A("على عكس الموارد المادية زي البترول أو الغاز الطبيعي", 138)},
        {"index": "03", "label": "الاتجاهات", "note": "تأتي من المعتقدات وتظهر دايماً في سلوك الشخص", "atFrame": A("والاتجاهات تأتي من المعتقدات وتظهر دايما في سلوك الشخص", 142)},
    ],
})

scene("ch2-seci-examples", "comparison-board", 2, "الفصل الثاني › حلزون المعرفة ص14 و17", 146, "وفي حلزون المعرفة صفحة أربعتاشر وسبعتاشر", {
    "eyebrow": "مقارنة · حلزون المعرفة · صفحة 14 و17",
    "title": "التنشئة الاجتماعية مقابل الدمج",
    "columns": [{"title": "التنشئة الاجتماعية"}, {"title": "الدمج"}],
    "rows": [
        {"label": "التعريف الحرفي", "cells": ["تحويل الفرد من كائن بيولوجي لكائن اجتماعي", "تجميع المعرفة الظاهرة في مستودع واحد"], "atFrame": A("التنشئة الاجتماعية عرفها إنها تحويل الفرد من كائن بيولوجي", 149)},
        {"label": "المثال", "cells": ["جلسات التوجيه بين معلم خبير ومعلم جديد", "بنك المعرفة أو مستودعات الأبحاث"], "atFrame": A("ومثالها جلسات التوجيه بين معلم خبير ومعلم جديد", 155)},
    ],
}, mode="مثال")

scene("ch3-ops-examples", "comparison-board", 3, "الفصل الثالث › العمليات بأمثلة", 163, "وفي العمليات التخزين مثاله السحابات الرقمية", {
    "eyebrow": "مقارنة · العمليات بأمثلة الكشكول",
    "title": "التخزين مقابل التوزيع",
    "columns": [{"title": "التخزين"}, {"title": "التوزيع"}],
    "rows": [
        {"label": "المثال / الوسائل", "cells": ["السحابات الرقمية زي جوجل درايف", "مقالات دورية، موقع المؤسسة، ورش عمل"], "atFrame": A("التخزين مثاله السحابات الرقمية زي جوجل درايف", 164)},
    ],
}, mode="مثال")

# ---------------- Chapters 4-6 examples ----------------
scene("ch4-hierarchy", "process-board", 4, "الفصل الرابع › التسلسل الرأسي", 182, "في الفصول الرابع والخامس والسادس مثال التسلسل الرأسي", {
    "eyebrow": "تسلسل بالترتيب · الهيكل التعليمي",
    "title": "التسلسل الرأسي ووظائف الجامعة",
    "subtitle": "وظائف الجامعة: التدريس، البحث، خدمة المجتمع",
    "steps": [
        {"title": "معلم جديد", "body": "أول السلم.", "atFrame": A("معلم جديد معلم أول", 186)},
        {"title": "معلم أول", "body": "الدرجة التانية.", "atFrame": A("معلم أول مدير المدرسة", 188)},
        {"title": "مدير المدرسة", "body": "الدرجة التالتة.", "atFrame": A("مدير المدرسة مدير الإدارة التعليمية", 189)},
        {"title": "مدير الإدارة التعليمية", "body": "الدرجة الرابعة.", "atFrame": A("مدير الإدارة التعليمية مدير المديرية", 191)},
        {"title": "مدير المديرية / وكيل الوزارة", "body": "قمة التسلسل.", "atFrame": A("مدير المديرية أو وكيل الوزارة", 193)},
    ],
}, mode="مثال")

scene("ch4-central-culture", "swiss-summary", 4, "الفصل الرابع › مركزية وثقافة", 196, "ووظائف الجامعة التدريس البحث خدمة المجتمع", {
    "eyebrow": "خلاصة · مركزية وتفويض وثقافة",
    "title": "شخص واحد، وستيكي خضراء، و3 قيم",
    "columns": 2,
    "items": [
        {"index": "01", "label": "النظام المركزي", "note": "سلطة اتخاذ القرار في يد شخص واحد فقط", "atFrame": A("النظام المركزي سلطة اتخاذ القرار في يد شخص واحد فقط", 198)},
        {"index": "02", "label": "الستيكي نوت الخضراء", "note": "التفويض للسلطة وليس للمسؤولية", "highlight": True, "atFrame": A("والستيكي نوت الخضراء التفويض للسلطة وليس للمسؤولية", 202)},
        {"index": "03", "label": "قيم الثقافة التنظيمية", "note": "الصدق، الأمانة، الشفافية", "atFrame": A("وقيم الثقافة التنظيمية في الكشكول الصدق الأمانة الشفافية", 206)},
    ],
})

scene("ch5-triangle-why", "definition-board", 5, "الفصل الخامس › ليه مثلث؟", 211, "وليه اتسمى مثلث المعرفة", {
    "eyebrow": "تعريف · الفصل الخامس",
    "term": "ليه اتسمّى مثلث المعرفة؟",
    "definition": "لأن المثلث في الرياضيات بيُنظر ليه كأقوى الأشكال الهندسية.",
    "keywords": [
        {"text": "المثلث", "atFrame": A("لأن المثلث في الرياضيات", 213)},
        {"text": "أقوى الأشكال الهندسية", "atFrame": A("بينظر ليه كأقوى الأشكال الهندسية", 216)},
    ],
    "points": [
        {"title": "احفظها حرفياً", "text": "دي إجابة الكشكول بالنص لو جت في الامتحان.", "atFrame": A("كأقوى الأشكال الهندسية وفي الفصل السادس", 218)},
    ],
}, mode="تعريف")

scene("ch6-trends", "comparison-board", 6, "الفصل السادس › اتجاهات بأمثلة", 220, "وفي الفصل السادس النمط التقليدي لانتقال المعرفة", {
    "eyebrow": "مقارنة · الفصل السادس",
    "title": "تقليدي وعكسي، وPLC ومتعلمة",
    "columns": [{"title": "التقليدي / PLC"}, {"title": "العكسية / المتعلمة"}],
    "rows": [
        {"label": "اتجاه انتقال المعرفة", "cells": ["من المعلم الخبير للمبتدئ", "المعرفة العكسية عكس كده"], "atFrame": A("النمط التقليدي لانتقال المعرفة هو من المعلم الخبير للمبتدئ", 221)},
        {"label": "الأبعاد والتركيز", "cells": ["مجتمعات التعلم المهنية 4 أو 5 أبعاد وتركز على المعلم فقط", "المدرسة المتعلمة أشمل"], "atFrame": A("مجتمعات التعلم المهنية أربع أو خمس أبعاد وتركز على المعلم فقط", 228)},
        {"label": "الخطأ في التقليدية", "cells": ["يُعاقب عليه مع تخفيض الدرجات", "—"], "atFrame": A("وفي المدرسة التقليدية الخطأ يعاقب عليه مع تخفيض الدرجات", 235)},
    ],
}, mode="مثال")

# ---------------- Notebook typos ----------------
scene("typos-1", "trap-summary", 6, "أخطاء الكشكول › 1 من 3", 240, "أخيرا سبع أخطاء تفريغ جوه الكشكول نفسه", {
    "title": "7 أخطاء تفريغ في الكشكول: أول 3",
    "traps": [
        {"code": "صفحة 1", "title": "الواقعية ← الواعية", "body": "مكتوب الواقعية، والصح الواعية.", "atFrame": A("صفحة واحد مكتوب الواقعية والصح الواعية", 246)},
        {"code": "صفحة 5", "title": "الأشكال الأربعة لبارتون", "body": "حاططها تحت علي السلمي، والصح إنها ليونارد بارتون، والسلمي مدخل نظم.", "atFrame": A("صفحة خمسة حاطط الأشكال الأربعة تحت علي السلمي", 250)},
        {"code": "صفحة 9", "title": "سيني ← سيكي", "body": "كاتب نموذج سيني، والصح نموذج سيكي SECI.", "atFrame": A("صفحة تسعة كاتب نموذج سيني والصح نموذج سيكي", 258)},
    ],
    "closing": "راجع من الكشكول وانت عارف الغلطات دي.",
}, mode="فخ")

scene("typos-2", "trap-summary", 6, "أخطاء الكشكول › 2 من 3", 262, "صفحة تلاتة وعشرين السهم المعكوس", {
    "title": "أخطاء الكشكول: السهم المعكوس وبارتون",
    "traps": [
        {"code": "صفحة 23", "title": "السهم المعكوس في التفويض", "body": "كاتب عاجل وغير مهم لا يجوز التفويض، والصح: يجوز التفويض في العاجل وغير المهم، ولا يجوز في المهم والعاجل.", "atFrame": A("صفحة تلاتة وعشرين السهم المعكوس كاتب عاجل وغير مهم", 263)},
        {"code": "صفحة 37", "title": "ايوناتس يا رتون ← ليونارد بارتون", "body": "كاتب ايوناتس يا رتون، والصح ليونارد بارتون.", "atFrame": A("صفحة سبعة وتلاتين كاتب ايوناتس يا رتون والصح ليونارد بارتون", 274)},
    ],
    "closing": "عاجل وغير مهم؟ يجوز التفويض. مهم وعاجل؟ لا يجوز.",
}, mode="فخ")

scene("typos-3", "trap-summary", 6, "أخطاء الكشكول › 3 من 3", 280, "صفحة تسعة وتلاتين كاتب تقادر", {
    "title": "أخطاء الكشكول: آخر غلطتين",
    "traps": [
        {"code": "صفحة 39", "title": "تقادر وLSM ← تقادم وSLO", "body": "كاتب تقادر وإل إس إم، والصح تقادم وإس إل أو.", "atFrame": A("صفحة تسعة وتلاتين كاتب تقادر وإل إس إم والصح تقادم", 281)},
        {"code": "صفحة 41", "title": "العلاقات الأفقية: يجوز الاقتراح", "body": "كاتب لا يجوز تبادل الاقتراح والاتصال، وده سهو — الصح يجوز تبادل الاقتراحات والأفكار، والممنوع التدخل أو إعطاء أوامر.", "atFrame": A("صفحة واحد وأربعين كاتب في العلاقات الأفقية لا يجوز تبادل الاقتراح", 288)},
    ],
    "closing": "اقتراحات وأفكار؟ يجوز. تدخل وأوامر؟ ممنوع.",
}, mode="فخ")

scene("outro", "section-banner", 6, "الختام · كبسولة الإنقاذ", 300, "وافتكر نص ريكورد دكتور عزام الرسمي", {
    "index": "06", "title": "قفّلت الكتاب والكشكول",
    "subtitle": "نص ريكورد دكتور عزام الرسمي: الكتاب كله من أول صفحة لآخر صفحة وفقاً لما تم شرحه في المحاضرات.",
    "bullets": [
        {"text": "الكتاب كله وفق المحاضرات", "atFrame": A("الكتاب كله من أول صفحة لآخر صفحة وفقا لما تم شرحه", 303)},
        {"text": "الأمثلة الحرفية والفورمز", "atFrame": A("كده قفلت الكتاب والكشكول والأمثلة الحرفية والفورمز", 309)},
        {"text": "الامتحانات التلاتة", "atFrame": A("والامتحانات التلاتة بالتوفيق إن شاء الله يا بطل", 312)},
        {"text": "وتجيب الامتياز", "atFrame": A("بالتوفيق إن شاء الله يا بطل وتجيب الامتياز", 314)},
    ],
    "roadmap": roadmap(6),
}, mode="ختام")

ITEM_KEYS = {
    "definition-board": "points", "tree-board": "branches", "timeline-board": "events",
    "comparison-board": "rows", "pyramid-board": "levels", "process-board": "steps",
    "swiss-summary": "items", "trap-summary": "traps", "section-banner": "bullets",
}

def collect_events(node, out):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in ("atFrame", "answerAtFrame", "thinkStartAtFrame", "trapAtFrame") and isinstance(v, (int, float)):
                out.append(v)
            else:
                collect_events(v, out)
    elif isinstance(node, list):
        for v in node:
            collect_events(v, out)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--words", default=str(DEFAULT_WORDS))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    args = ap.parse_args()
    words_path = Path(args.words)
    if not words_path.exists():
        print(f"words file {words_path} missing, falling back to supplied alignment", file=sys.stderr)
        words_path = FALLBACK_WORDS
    words = json.loads(words_path.read_text(encoding="utf-8"))["words"]
    anchors = Anchors(words)
    print(f"words: {words_path} ({len(words)})")

    starts = []
    for i, sc in enumerate(SCENES):
        t = 0.0 if i == 0 else anchors.resolve(sc["anchor"], sc["start"])
        if starts:
            t = max(t, starts[-1] + 6)
        starts.append(min(t, TOTAL_SEC - 6 * (len(SCENES) - i)))
    starts[0] = 0.0

    out_scenes = []
    for i, sc in enumerate(SCENES):
        start = starts[i]
        end = starts[i + 1] if i + 1 < len(SCENES) else TOTAL_SEC
        from_frame = round(start * FPS)
        end_frame = round(end * FPS) if i + 1 < len(SCENES) else round(TOTAL_SEC * FPS)
        dur = end_frame - from_frame

        def resolve_node(node):
            if isinstance(node, dict):
                if "$at" in node:
                    t = anchors.resolve(node["$at"], node["approx"])
                    local = round((t - 0.15 - start) * FPS)
                    return max(0, min(local, dur - 10))
                return {k: resolve_node(v) for k, v in node.items()}
            if isinstance(node, list):
                return [resolve_node(v) for v in node]
            return node

        props = resolve_node(sc["props"])
        item_key = ITEM_KEYS.get(sc["type"])
        item_count = len(props.get(item_key, [])) if item_key else 0
        if sc["type"] == "exam-cover":
            item_count = len(props.get("meta", [])) + len(props.get("stats", []))
        marks = []
        if item_count > 0:
            events = sorted(set([0] + collect_events(props, []) + [dur]))
            cycle = 0
            for a, b in zip(events, events[1:]):
                t = a + 120
                while t < b - 30:
                    marks.append({"atFrame": int(t), "index": cycle % item_count})
                    cycle += 1
                    t += 120

        entry = {
            "id": sc["id"], "type": sc["type"], "from": from_frame,
            "durationInFrames": dur, "sectionLabel": sc["sectionLabel"],
            "chapter": CH[sc["chapter"]], "props": props,
        }
        if sc.get("modeTag"):
            entry["modeTag"] = sc["modeTag"]
        if marks:
            entry["focusMarks"] = marks
        out_scenes.append(entry)
        print(f"{sc['id']:24s} {sc['type']:18s} {start:7.1f}-{end:7.1f} ({end-start:5.1f}s) marks={len(marks)}")

    timeline = {
        "id": "km-2026-rescue", "subjectId": "08", "fps": FPS,
        "totalFrames": round(TOTAL_SEC * FPS), "scenes": out_scenes,
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(timeline, ensure_ascii=False, indent=1)
    out.write_text(payload, encoding="utf-8")
    repo_copy = Path(__file__).resolve().parent.parent / "examples" / "km-2026-rescue.json"
    repo_copy.parent.mkdir(parents=True, exist_ok=True)
    repo_copy.write_text(payload, encoding="utf-8")
    print(f"\nwrote {out} + {repo_copy} scenes={len(out_scenes)} frames={timeline['totalFrames']}")
    if anchors.misses:
        print(f"anchor misses ({len(anchors.misses)}):")
        for phrase, approx in anchors.misses:
            print(f"  @{approx:7.1f} {phrase}")

if __name__ == "__main__":
    main()
