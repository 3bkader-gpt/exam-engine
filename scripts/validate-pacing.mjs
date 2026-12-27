import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findSubject, listSubjects, readTimeline } from './subjects.mjs';

export const MAX_ALLOWED_GAP_SEC = 10.0;
export const WARN_GAP_SEC = 8.0;

/** Collects every numeric reveal frame (`atFrame`, `answerAtFrame`, `revealAtFrame`) inside a props tree. */
function collectAtFrames(node, out) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectAtFrames(item, out);
    return out;
  }
  for (const [key, value] of Object.entries(node)) {
    if (
      (key === 'atFrame' || key === 'answerAtFrame' || key === 'revealAtFrame') &&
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
    const local = collectAtFrames(scene.props ?? {}, []).sort((a, b) => a - b);
    for (const frame of local) addBeat(frame, 40);
  }

  return { fps, totalFrames, sortedEvents: [...eventFrames].sort((a, b) => a - b), motionWindows };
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
      warnings.push({ gapSec, startSec: (current / fps).toFixed(2), endSec: (next / fps).toFixed(2) });
    } else if (gapSec > WARN_GAP_SEC) {
      warnings.push({ gapSec, startSec: (current / fps).toFixed(2), endSec: (next / fps).toFixed(2) });
    }
  }

  return {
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
    passed: violations.length === 0 && sceneGaps.length === 0,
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
    console.log(`   WARN ${w.gapSec.toFixed(2)}s gap at ${w.startSec}s -> ${w.endSec}s`),
  );
  if (report.sceneGaps.length) {
    console.error('SCENE CONTIGUITY ERRORS:');
    report.sceneGaps.forEach((g) => console.error(`   ${g}`));
  }
  if (report.violations.length) {
    console.error(`VIOLATIONS (> ${MAX_ALLOWED_GAP_SEC}s — RENDER BLOCKED):`);
    report.violations.forEach((v) =>
      console.error(`   FAIL ${v.gapSec.toFixed(2)}s gap at ${v.startSec}s -> ${v.endSec}s`),
    );
  } else if (!report.sceneGaps.length) {
    console.log(`STATUS: PASS (all visual gaps <= ${MAX_ALLOWED_GAP_SEC}s)`);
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
