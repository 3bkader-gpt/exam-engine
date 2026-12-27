# `_exam-engine` — shared past-exam video engine

One Remotion project renders every subject's past-exam video. The engine owns the code.
Each subject owns only its own `exam-studio/` folder: identity, language rules and timelines.

## Folder structure

```
_exam-engine/                      # engine (the only node_modules)
  src/
    index.ts                       # registerRoot(RemotionRoot)
    Root.tsx                       # one <Composition> per subject: exam-01 … exam-11
    registry.ts                    # imports the 11 subject config/theme/sample
    core/
      types.ts                     # SubjectConfig, TimelineSpec, ExamSceneSpec
      Episode.tsx                  # generic scene dispatcher
      context.tsx                  # useExam / useDigits / useMathDigits
      labels.ts                    # AR + EN UI labels
      format/digits.ts             # formatDigits(input, 'arabic-indic' | 'western')
      theme/types.ts               # SubjectTheme + defineTheme
      theme/fonts.ts               # Alexandria, IBM Plex Sans Arabic, IBM Plex Mono
      ui/Stage.tsx                 # background motif, grain, header strip, progress rail
      ui/MathText.tsx              # Tex, MathText ($...$ / $$...$$), Ltr, Num
      ui/atoms.tsx                 # NumberChip, TrapCallout, RepeatBadge, Panel
      ui/motion.ts                 # useReveal (spring, atFrame based)
      scenes/                      # exam-cover, section-banner, mcq-arena,
                                   # math-board, essay-sheet, trap-summary,
                                   # evidence-board, swiss-summary, and the
                                   # semantic boards (definition, tree,
                                   # timeline, comparison, think-question)
  scripts/
    subjects.mjs                   # discovers 0*/امتحانات_سابقه/exam-studio
    chrome.mjs                     # CHROME_PATH -> standard Windows paths
    validate-pacing.mjs            # max visual gap gate (10 s hard, 8 s warning)
    render-stills.mjs              # preview PNGs
    smart-render.mjs               # frames -> ffmpeg h264_nvenc + audio mux
  stills-preview/                  # 01.png … 11.png
  remotion.config.ts

<subject>/امتحانات_سابقه/exam-studio/
  subject.config.ts                # language, direction, digits, math, default scene
  theme.ts                         # SubjectTheme tokens for this subject only
  data/sample.json                 # 150-frame smoke-test timeline
  data/<exam>.json                 # any further timeline
  audio/voice.ogg                  # optional narration for smart-render
  out/                             # rendered MP4s
```

Nothing outside `_exam-engine/` has a `node_modules`. All paths come from `scripts/subjects.mjs`
(`ENGINE_ROOT`, `WORKSPACE_ROOT`); no absolute drive paths are hardcoded.

## Composition ids

| id | subject |
| --- | --- |
| `exam-01` | نظرية العدد والمنطق |
| `exam-02` | الهندسة التفاضلية |
| `exam-03` | المعادلات التفاضلية |
| `exam-04` | استاتيكا 2 |
| `exam-05` | ديناميكا 2 |
| `exam-06` | كهربية ومغناطيسية |
| `exam-07` | التربية وريادة الأعمال |
| `exam-08` | إدارة المعرفة |
| `exam-09` | التدريس المصغر 1 |
| `exam-10` | فلسفة وتاريخ الرياضيات |
| `exam-11` | تكنولوجيا التعليم |

## Timeline schema

```jsonc
{
  "id": "exam-05-sample",
  "subjectId": "05",
  "fps": 30,
  "totalFrames": 150,
  "scenes": [
    {
      "id": "q1",                 // unique
      "from": 45,                 // first local frame (global)
      "durationInFrames": 105,    // scenes must be contiguous
      "sectionLabel": "القسم الأول",
      "counter": "س 1 / 20",      // digits converted by the subject config
      "modeTag": "حل كامل الدرجة",
      "type": "math-board",       // exam-cover | section-banner | mcq-arena |
                                  // math-board | essay-sheet | trap-summary |
                                  // definition-board | tree-board |
                                  // timeline-board | comparison-board |
                                  // think-question
      "props": { /* type-specific */ }
    }
  ]
}
```

Every `props` object may hold `atFrame` numbers, at any depth. The pacing validator finds them
automatically and the scenes reveal on them. Digits written in the JSON are western; the subject
config decides what the viewer sees.

### Scene props

- `exam-cover`: `eyebrow`, `title`, `subtitle`, `meta[{label,value}]`, `stats[{value,label}]`, `footerNote`.
- `section-banner`: `index`, `title`, `subtitle`, `bullets[]`.
- `mcq-arena`: `questionNumber`, `prompt`, `options[{key,label|tex,atFrame}]`, `correctKey`,
  `answerAtFrame`, `rationale`, `trap`, `repeated`, `marks`.
- `math-board`: `questionNumber`, `prompt`, `layout: "single" | "dual"`, `examMode: "written" | "mcq"`
  (default `"written"`), `reasoning[{label,text,tex,atFrame}]`, `answerLines[{label,text,tex,atFrame}]`,
  `finalAnswer{label,tex,text,atFrame}`, `traps[{text,atFrame}]`, `marks`,
  `sheetPage{current,total}` (page pill for a proof split over two scenes),
  `selectedChoice{letter,label}` (chosen option for `mcq`).
  A reasoning step may also carry `formulas[{label,tex}]` (stacked display-math blocks) or
  `givens[{label,math}]` (separated value chips). Use them instead of writing several equations into
  one inline sentence.
- `essay-sheet`: `questionNumber`, `prompt`, `rubric[{title,points[{text,atFrame}]}]`, `modelAnswer`, `marks`.
- `trap-summary`: `title`, `traps[{code,title,body,atFrame}]`, `closing`.
- Semantic boards for theory-heavy material — see `docs/SEMANTIC_SCENES.md`:
  `definition-board` (`term`, `definition`, `keywords[]`, numbered `points[]`),
  `tree-board` (`root`, 2–4 connected `branches[]`), `timeline-board`
  (`events[{year,title,body}]`, numeric years only), `comparison-board`
  (`columns[]`, numbered `rows[{label,cells[]}]`), and `think-question`
  (countdown; the answer is not rendered until the thinking window ends).

### Dual-pane rule (subjects 01–06)

`math-board` with `layout: "dual"`:

| pane | RTL (02–06) | LTR (01) | content |
| --- | --- | --- | --- |
| reasoning | right | left | prompt, intuition, rules used, trap callouts |
| answer sheet | left | right | only the full-mark lines and the boxed final answer |

The first pane in the DOM is the reasoning pane, so `direction` places it correctly: RTL puts it on
the right, LTR puts it on the left. Steps sync because both panes read `atFrame` from the same JSON.

### Answer Sheet Completeness Rule (mandatory)

The answer sheet is what the student writes on the real paper. It must look like a full-mark script,
not a summary.

**`examMode: "written"` (essay, proofs, full problems — the default).**
The sheet MUST hold every graded step the professor marks: the stated law or formula, the
derivatives or integrals, the intermediate results, the substitution, the simplification, the units,
and the boxed final result. Never jump from the question to the final formula.

Use 6 to 8 sheet lines for a full proof. The pane switches to a compact density at four lines, so a
long proof still fits. If the proof needs more than 7–8 lines, split it into two consecutive
`math-board` scenes and set `sheetPage: { "current": 1, "total": 2 }` and `{ "current": 2, "total": 2 }`.
Never drop a step to make it fit.

**`examMode: "mcq"` (math and physics multiple choice).**
The student must see the full question and every choice, as on the real paper. Pass `options` and the
board switches to the Math MCQ layout:

- question pane (`السؤال والاختيارات`): the prompt, then 2–5 option cards; every option text runs
  through `MathText`, so `$...$` math works. `revealAtFrame` highlights the `isCorrect` card with a
  `✓`, dims the other cards and keeps the trap box pinned at the bottom;
- solution pane (`خطوات الحل السريع`): the short `reasoning` steps, the boxed final answer and the
  chosen letter from `selectedChoice: { letter }`.

```json
"examMode": "mcq",
"revealAtFrame": 66,
"options": [
  { "letter": "أ", "text": "$e^{y} = e^{x} + \\dfrac{x^{3}}{3}$" },
  { "letter": "ب", "text": "$e^{y} = e^{x} + \\dfrac{x^{3}}{3} + c$", "isCorrect": true }
],
"selectedChoice": { "letter": "ب" }
```

`examMode: "written"` is unchanged: `الفهم والشرح` on one pane, every graded step on the answer
sheet on the other.

### Bilingual mode

`subject.config.ts` may set `explanationLanguage` and `chromeLanguage`. Subject 01 is the reference:
`examLanguage: 'en'`, `explanationLanguage: 'ar'`, `chromeLanguage: 'ar'`. The reasoning pane then
holds the English problem plus Arabic explanation, the answer sheet holds only the English lines, the
chrome bar reads right to left, and the panes swap so reasoning sits on the right. The answer-sheet
header always follows `examLanguage`.

## Language and digit rules

| subject | examLanguage | direction | uiDigits | mathEnabled | mathDigits |
| --- | --- | --- | --- | --- | --- |
| 01 | en | ltr | western | yes | western |
| 02–06 | ar | rtl | arabic-indic | yes | western |
| 07–09 | ar | rtl | arabic-indic | no | — |
| 10 | ar | rtl | arabic-indic | yes | arabic-indic |
| 11 | ar | rtl | western | no | — |

`useDigits()` formats every number in the UI (question numbers, counters, marks, years, stat rows).
`Tex` formats digits inside the TeX source with `mathDigits`.

## Commands

Run from `_exam-engine/`.

```bash
npm install            # once
npx tsc --noEmit       # typecheck (engine + all 11 subject studios)
npm run validate       # pacing gate on all 11 sample timelines
npm run studio         # Remotion Studio, all 11 compositions
```

### Preview stills

```bash
node scripts/render-stills.mjs --all                 # -> stills-preview/01.png … 11.png
node scripts/render-stills.mjs --subject 05          # one subject
node scripts/render-stills.mjs --all --exam midterm  # another timeline
node scripts/render-stills.mjs --subject 05 --frame 120
```

The default frame is the last 8 frames of the first non-cover scene, so every reveal is visible.

### Render a video

```bash
node scripts/smart-render.mjs --subject 05 --exam sample
node scripts/smart-render.mjs --subject 01 --exam sample --audio path/to/voice.ogg
```

Steps:

1. pacing gate — a gap above 10 s, or a broken scene run, blocks the render;
2. every frame renders (full render is the default; `--hybrid` opts back into
   skipping static stretches) to `out/_frames_<id>_<exam>/`;
3. system `ffmpeg` (or `FFMPEG_PATH`) encodes with `h264_nvenc` and draws the accent progress bar;
4. audio comes from `--audio` or `audio/voice.{ogg,wav,mp3}`, else the video is silent;
5. output goes to `--out` or `<studio>/out/<exam>.mp4`.

The bar colour is read from the subject's `theme.ts` (`accent` token).

### Environment

- `CHROME_PATH` — Chrome/Edge executable. Default: standard Windows install paths.
- `FFMPEG_PATH` — ffmpeg executable. Default: `ffmpeg` on PATH.

## Adding a subject or an exam

1. New exam: drop `data/<name>.json` in the subject studio, then run
   `node scripts/validate-pacing.mjs --subject 05 --exam <name>`.
2. New subject: create `NN_<name>/امتحانات_سابقه/exam-studio/` with `subject.config.ts`,
   `theme.ts`, `data/sample.json`; then add one import pair and one `entry(...)` line to
   `src/registry.ts`.
