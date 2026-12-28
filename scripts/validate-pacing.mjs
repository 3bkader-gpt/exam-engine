import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findSubject, listSubjects, readTimeline } from './subjects.mjs';

export const MAX_ALLOWED_GAP_SEC = 18.0;
export const WARN_GAP_SEC = 12.0;
export const MIN_END_BUFFER_FRAMES = 30;

/** Collects every numeric reveal frame (`atFrame`, `answerAtFrame`, `revealAtFrame`) inside a props tree. */
function collectAtFrames(node, out) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectAtFrames(item, out);
    return out;
  }
  for (const [key, value] of Object.entries(node)) {
    if (
      (key === 'atFrame' || key === 'answerAtFrame' || key === 'revealAtFrame' || key === 'thinkStartAtFrame' || key === 'trapAtFrame') &&
      typeof value === 'number'
    ) {
      out.push(value);
    } else if (value && typeof value === 'object') {
      collectAtFrames(value, out);
    }
  }
  return out;
}

/** Builds the visual event list and the motion windows from a timeline. */
export function extractTimelineEvents(timeline) {
  const fps = timeline.fps || 30;
  const totalFrames = timeline.totalFrames;
  const eventFrames = new Set();
  const motionWindows = [];

  for (const scene of timeline.scenes) {
    const base = scene.from;
    const addBeat = (localFrame, dur = 26) => {
      const frame = Math.max(0, Math.min(totalFrames - 1, base + (localFrame || 0)));
      eventFrames.add(frame);
      motionWindows.push([frame, dur]);
    };

    addBeat(0, 32);
    // Generic beats and the deprecated narration callout strip are NOT
    // semantic events and never count toward pacing. Only real reveals
    // and focus revisits do.
    for (const mark of scene.focusMarks ?? []) addBeat(mark.atFrame, 30);
    const local = collectAtFrames(scene.props ?? {}, []).sort((a, b) => a - b);
    for (const frame of local) addBeat(frame, 40);
  }

  return { fps, totalFrames, sortedEvents: [...eventFrames].sort((a, b) => a - b), motionWindows };
}


const NUMERIC_YEAR = /^[0-9\u0660-\u0669]{3,4}s?(\s*[-/]\s*[0-9\u0660-\u0669]{1,4})?$/;

/**
 * Semantic rules for the redesigned scene types. These are hard violations:
 * a definition without its term, a spelled-out year, a comparison row that
 * does not match its columns, or a think-question whose answer can appear
 * before the thinking window ends must never reach the render.
 */
export function validateSemantics(timeline) {
  const violations = [];
  const warnings = [];
  const fps = timeline.fps || 30;
  timeline.scenes.forEach((scene, i) => {
    if ((scene.callouts ?? []).length > 0) {
      violations.push(
        `Scene ${scene.id}: narration callouts are deprecated (rejected as repetition); use focusMarks instead`,
      );
    }
    if ((scene.beats ?? []).length > 0) {
      warnings.push({ message: `Scene ${scene.id}: generic beats do not count as events; prefer focusMarks` });
    }
    if (scene.durationInFrames / fps > 60 && !(scene.focusMarks ?? []).length) {
      warnings.push({
        message: `Scene ${scene.id} runs ${(scene.durationInFrames / fps).toFixed(0)}s with no focus revisits`,
      });
    }
    if (
      i >= 2 &&
      timeline.scenes[i - 1].type === scene.type &&
      timeline.scenes[i - 2].type === scene.type
    ) {
      warnings.push({ message: `Scene ${scene.id}: third ${scene.type} in a row — vary the layout` });
    }
  });
  for (const scene of timeline.scenes) {
    const props = scene.props ?? {};
    const fail = (message) => violations.push(`Scene ${scene.id} (${scene.type}): ${message}`);
    if (scene.type === 'definition-board') {
      if (!props.term) fail('definition-board needs a visible term');
      if (!props.definition) fail('definition-board needs a definition');
      if (!props.points?.length) warnings.push(`Scene ${scene.id}: definition has no numbered points`);
    }
    if (scene.type === 'tree-board') {
      const branches = props.branches ?? [];
      if (branches.length < 2) fail('tree-board needs at least two branches');
      if (branches.length > 4) fail('tree-board supports at most four branches; split the scene');
      branches.forEach((branch, i) => {
        if (!branch.title) fail(`branch ${i + 1} has no title`);
      });
    }
    if (scene.type === 'timeline-board') {
      const events = props.events ?? [];
      if (events.length < 2) fail('timeline-board needs at least two events');
      if (events.length > 5) fail('timeline-board supports at most five events; split the scene');
      events.forEach((event) => {
        if (!NUMERIC_YEAR.test(String(event.year ?? '').trim())) {
          fail(`year "${event.year}" must be numeric (e.g. 1952), never spelled out`);
        }
      });
    }
    if (scene.type === 'comparison-board') {
      const columns = props.columns ?? [];
      if (columns.length < 2) fail('comparison-board needs at least two columns');
      (props.rows ?? []).forEach((row) => {
        if ((row.cells ?? []).length !== columns.length) {
          fail(`row "${row.label}" has ${(row.cells ?? []).length} cells for ${columns.length} columns`);
        }
      });
    }
    if (scene.type === 'think-question') {
      if (!props.prompt) fail('think-question needs a prompt');
      if (!props.answer) fail('think-question needs an answer');
      const thinkStart = props.thinkStartAtFrame ?? 30;
      const thinkFrames = Math.round((props.thinkSeconds ?? 4) * (timeline.fps || 30));
      const answerAt = props.answerAtFrame ?? thinkStart + thinkFrames;
      if (answerAt <= thinkStart) fail('answer appears before the thinking window starts');
      if (answerAt - thinkStart < thinkFrames) {
        fail('answer appears before the full thinking window ends');
      }
    }
    if (scene.type === 'pyramid-board') {
      const levels = props.levels ?? [];
      if (levels.length < 3) fail('pyramid-board needs at least three levels');
      if (levels.length > 5) fail('pyramid-board supports at most five levels; split the scene');
      levels.forEach((level, i) => {
        if (!level.title || !level.body) fail(`level ${i + 1} needs a title and a body`);
      });
    }
    if (scene.type === 'process-board') {
      const steps = props.steps ?? [];
      if (steps.length < 3) fail('process-board needs at least three steps');
      if (steps.length > 6) fail('process-board supports at most six steps; split the scene');
      steps.forEach((step, i) => {
        if (!step.title) fail(`step ${i + 1} has no title`);
      });
    }
    // Guard 1: Prevent items from being clamped right at the end of a scene
    // (where they stay ghosted in `future` state until the cut).
    if (scene.durationInFrames > 90) {
      const checkBuffer = (arr, field) => {
        if (!Array.isArray(arr)) return;
        arr.forEach((item, i) => {
          if (item && typeof item === 'object' && typeof item.atFrame === 'number') {
            const remaining = scene.durationInFrames - item.atFrame;
            if (remaining < MIN_END_BUFFER_FRAMES) {
              fail(
                `${field}[${i}] ("${item.title ?? item.label ?? item.text ?? ''}") reveals only ${remaining} frames before scene end (min ${MIN_END_BUFFER_FRAMES})`,
              );
            }
          }
        });
      };
      for (const [key, value] of Object.entries(props)) checkBuffer(value, key);
    }
    // Guard 2: Enforce monotonic reveal order on sequential boards so a middle
    // tier/step never stays ghosted after a later tier/step lights up.
    const checkOrder = (arr, field, strict) => {
      if (!Array.isArray(arr)) return;
      let prev = -Infinity;
      let prevLabel = '';
      arr.forEach((item, i) => {
        if (item && typeof item === 'object' && typeof item.atFrame === 'number') {
          const label = item.title ?? item.label ?? item.text ?? `#${i + 1}`;
          if (item.atFrame < prev) {
            const msg = `${field}[${i}] ("${label}" @ ${item.atFrame}) reveals before "${prevLabel}" @ ${prev}`;
            if (strict) fail(`out-of-order ${msg}`);
            else warnings.push({ message: `Scene ${scene.id} (${scene.type}): out-of-order ${msg}` });
          }
          prev = item.atFrame;
          prevLabel = label;
        }
      });
    };
    if (scene.type === 'pyramid-board') checkOrder(props.levels, 'levels', true);
    if (scene.type === 'process-board') checkOrder(props.steps, 'steps', true);
    if (scene.type === 'timeline-board') checkOrder(props.events, 'events', false);
    if (scene.type === 'essay-sheet' && !(props.rubric ?? []).length) {
      fail('essay-sheet needs at least one rubric group');
    }
  }
  return { violations, warnings };
}

export function validateTimeline(timeline) {
  const { fps, totalFrames, sortedEvents, motionWindows } = extractTimelineEvents(timeline);
  const totalDurationSec = totalFrames / fps;

  const sceneGaps = [];
  for (let i = 0; i < timeline.scenes.length; i++) {
    const scene = timeline.scenes[i];
    const nextFrom = i + 1 < timeline.scenes.length ? timeline.scenes[i + 1].from : totalFrames;
    if (scene.from + scene.durationInFrames !== nextFrom) {
      sceneGaps.push(
        `Scene ${scene.id} ends at ${scene.from + scene.durationInFrames}, next starts at ${nextFrom}`,
      );
    }
  }

  let maxGapFrames = 0;
  const warnings = [];
  const violations = [];

  for (let i = 0; i < sortedEvents.length; i++) {
    const current = sortedEvents[i];
    const next = i + 1 < sortedEvents.length ? sortedEvents[i + 1] : totalFrames;
    const gapFrames = next - current;
    const gapSec = gapFrames / fps;
    if (gapFrames > maxGapFrames) maxGapFrames = gapFrames;

    if (gapSec > MAX_ALLOWED_GAP_SEC) {
      violations.push({ gapSec, startSec: (current / fps).toFixed(2), endSec: (next / fps).toFixed(2) });
    } else if (gapSec > WARN_GAP_SEC) {
      warnings.push({ gapSec, startSec: (current / fps).toFixed(2), endSec: (next / fps).toFixed(2) });
    }
  }

  const semantics = validateSemantics(timeline);
  semantics.warnings.forEach((w) => warnings.push(typeof w === 'string' ? { message: w } : w));

  return {
    semanticViolations: semantics.violations,
    id: timeline.id,
    totalScenes: timeline.scenes.length,
    totalEvents: sortedEvents.length,
    totalDurationSec,
    avgSecPerEvent: totalDurationSec / Math.max(1, sortedEvents.length),
    maxGapFrames,
    maxGapSec: maxGapFrames / fps,
    warnings,
    violations,
    sceneGaps,
    motionWindows,
    passed: violations.length === 0 && sceneGaps.length === 0 && semantics.violations.length === 0,
  };
}

export function validateTimelineFile(jsonPath) {
  return validateTimeline(JSON.parse(fs.readFileSync(jsonPath, 'utf-8')));
}

export function printReport(report, label = report.id) {
  console.log(`\n=== Max-Gap Validator: ${label} ===`);
  console.log(`Duration      : ${report.totalDurationSec.toFixed(2)}s`);
  console.log(`Scenes        : ${report.totalScenes}`);
  console.log(`Visual events : ${report.totalEvents}`);
  console.log(`Avg interval  : ${report.avgSecPerEvent.toFixed(2)}s / event`);
  console.log(`Max visual gap: ${report.maxGapSec.toFixed(2)}s`);
  report.warnings.forEach((w) =>
    console.log(w.message ? `   WARN ${w.message}` : `   WARN ${w.gapSec.toFixed(2)}s gap at ${w.startSec}s -> ${w.endSec}s`),
  );
  (report.semanticViolations ?? []).forEach((message) => console.error(`   FAIL ${message}`));
  if (report.sceneGaps.length) {
    console.error('SCENE CONTIGUITY ERRORS:');
    report.sceneGaps.forEach((g) => console.error(`   ${g}`));
  }
  if (report.violations.length) {
    console.error(`VIOLATIONS (> ${MAX_ALLOWED_GAP_SEC}s — RENDER BLOCKED):`);
    report.violations.forEach((v) =>
      console.error(`   FAIL ${v.gapSec.toFixed(2)}s gap at ${v.startSec}s -> ${v.endSec}s`),
    );
  } else if (!report.sceneGaps.length && !(report.semanticViolations ?? []).length) {
    console.log(`STATUS: PASS (all semantic gaps <= ${MAX_ALLOWED_GAP_SEC}s, semantics OK)`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const subjectFlag = args.indexOf('--subject');
  const examFlag = args.indexOf('--exam');
  const exam = examFlag >= 0 ? args[examFlag + 1] : 'sample';

  const targets =
    subjectFlag >= 0
      ? [findSubject(args[subjectFlag + 1])]
      : args.some((a) => a.endsWith('.json'))
        ? []
        : listSubjects();

  if (args.some((a) => a.endsWith('.json'))) {
    let allPassed = true;
    for (const file of args.filter((a) => a.endsWith('.json'))) {
      const report = validateTimelineFile(path.resolve(file));
      printReport(report, path.basename(file));
      if (!report.passed) allPassed = false;
    }
    process.exit(allPassed ? 0 : 1);
  }

  let allPassed = true;
  for (const subject of targets) {
    const { file, timeline } = readTimeline(subject, exam);
    const report = validateTimeline(timeline);
    printReport(report, `${subject.subjectId} (${path.basename(file)})`);
    if (!report.passed) allPassed = false;
  }
  process.exit(allPassed ? 0 : 1);
}
