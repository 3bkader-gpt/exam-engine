import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderFrames, selectComposition } from '@remotion/renderer';
import {
  ENGINE_ROOT,
  findSubject,
  readAccent,
  readTimeline,
  timelinePath,
} from './subjects.mjs';
import { resolveChrome } from './chrome.mjs';
import { getFreePort } from './port.mjs';
import { extractTimelineEvents, printReport, validateTimeline } from './validate-pacing.mjs';

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';

const args = process.argv.slice(2);
const getArg = (name, fallback = null) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};

const subjectId = getArg('subject');
const exam = getArg('exam', 'sample');
/**
 * Full-frame rendering is the default: every frame is rendered, so motion,
 * countdowns and highlights are never frozen by the hybrid shortcut.
 * Pass --hybrid only to explicitly opt back into skipping static stretches.
 */
const skipStatic = args.includes('--hybrid');
/** Optional minimum motion window duration (in frames) for expanded hybrid mode. */
const motionPad = Number(getArg('motion-pad', 0));
const srtSynced = args.includes('--srt-synced');
/** Optional preview range: render only frames [start, end) with matching audio. */
const rangeStart = Math.max(0, Number(getArg('start-frame', 0)));
const rangeEnd = Math.min(Number(getArg('end-frame', Infinity)), Number.MAX_SAFE_INTEGER);
/** One Chrome worker per logical CPU (minus one for the OS) keeps every core busy. */
const concurrency = Number(getArg('concurrency', Math.max(4, os.cpus().length - 1)));
/** Lower JPEG quality is faster to write and does not hurt the final H.264 output. */
const jpegQuality = Number(getArg('jpeg-quality', 88));

if (!subjectId) {
  console.error('Usage: node scripts/smart-render.mjs --subject 05 [--exam sample] [--audio voice.ogg] [--out video.mp4]');
  process.exit(1);
}

const subject = findSubject(subjectId);
const { file: timelineFile, timeline } = readTimeline(subject, exam);
const fps = timeline.fps || 30;
const totalFrames = timeline.totalFrames;
const durationSec = totalFrames / fps;
const accent = readAccent(subject);
const accentHex = `0x${accent.replace('#', '')}`;

// 1) Quality gate: pacing is validated before any frame is rendered.
const pacing = validateTimeline(timeline);
printReport(pacing, `${subject.subjectId} (${path.basename(timelineFile)})`);
if (!pacing.passed && !(srtSynced && pacing.sceneGaps.length === 0)) {
  console.error('\nRENDER BLOCKED by the max-gap validator.');
  process.exit(1);
}
if (srtSynced && pacing.violations.length > 0) {
  console.log('\n[--srt-synced] Continuing render despite >10s spoken gaps (scene contiguity OK).');
}

// 2) Audio: explicit --audio, else audio/voice.{ogg,wav,mp3}, else silent video.
const audioCandidates = [
  getArg('audio'),
  // Convention: audio/<exam>.{mp3,ogg,wav} beside data/<exam>.json.
  ...['mp3', 'ogg', 'wav'].map((ext) => path.join(subject.studio, 'audio', `${exam}.${ext}`)),
  ...['voice.ogg', 'voice.wav', 'voice.mp3'].map((name) => path.join(subject.studio, 'audio', name)),
].filter(Boolean);
const audioPath = audioCandidates.find((p) => fs.existsSync(p)) ?? null;

const outputPath =
  getArg('out') ?? path.join(subject.studio, 'out', `${exam}.mp4`);
fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const workDir = getArg('work-dir')
  ? path.resolve(getArg('work-dir'))
  : path.join(os.tmpdir(), `_remotion_frames_${subject.subjectId}_${exam}`);
const framesDir = path.join(workDir, 'frames');
fs.rmSync(workDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

console.log(`\n=== Smart render: exam-${subject.subjectId} · ${exam} ===`);
console.log(`Timeline : ${timelineFile}`);
console.log(`Audio    : ${audioPath ?? '(none — silent video)'}`);
console.log(`Output   : ${outputPath}`);
console.log(`Workers  : ${concurrency} Chrome tabs, JPEG q${jpegQuality}`);
console.log(`Mode     : ${skipStatic ? 'hybrid (static frames skipped)' : 'full (every frame)'}`);

const serveUrl = await bundle({
  entryPoint: path.join(ENGINE_ROOT, 'src', 'index.ts'),
  outDir: path.join(workDir, 'bundle'),
});

const browser = await openBrowser('chrome', { browserExecutable: resolveChrome() });
const port = await getFreePort();
/** The composition is registered with the sample timeline; pass the chosen exam timeline. */
const probe = await selectComposition({
  serveUrl,
  id: subject.compositionId,
  puppeteerInstance: browser,
  port,
  inputProps: { timeline },
});
const inputProps = { ...probe.defaultProps, timeline };
const composition = { ...probe, durationInFrames: totalFrames };

let rendered = 0;
const t0 = Date.now();

/** Merges overlapping motion windows into render ranges. */
function mergeWindows(windows, maxFrame) {
  const ranges = windows
    .map(([start, dur]) => [Math.max(0, start), Math.min(maxFrame - 1, start + dur)])
    .sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of ranges) {
    const last = merged[merged.length - 1];
    if (!last || start > last[1] + 1) merged.push([start, end]);
    else last[1] = Math.max(last[1], end);
  }
  return merged;
}

const rawWindows = extractTimelineEvents(timeline).motionWindows.map(([start, dur]) => [
  start,
  motionPad > 0 ? Math.max(dur, motionPad) : dur,
]);
const clipEnd = Math.min(totalFrames, rangeEnd);
const ranges = (skipStatic
  ? mergeWindows(rawWindows, totalFrames)
  : [[0, totalFrames - 1]]
)
  .map(([a, b]) => [Math.max(a, rangeStart), Math.min(b, clipEnd - 1)])
  .filter(([a, b]) => b >= a);
const clipDurationSec = (clipEnd - rangeStart) / fps;
const clipStartSec = rangeStart / fps;
const framesToRender = [];
for (const [start, end] of ranges) {
  for (let frame = start; frame <= end; frame += 1) framesToRender.push(frame);
}

console.log(
  `\n1) Rendering ${framesToRender.length}/${totalFrames} frames ` +
    `(${((framesToRender.length / totalFrames) * 100).toFixed(1)}%) across ${ranges.length} motion ranges ...`,
);
// renderFrames takes frameRange, not a frames array (an unknown `frames`
// option is silently ignored and the whole composition renders from 0).
for (const [rangeFrom, rangeTo] of ranges) {
  await renderFrames({
    composition,
    serveUrl,
    outputDir: framesDir,
    frameRange: [rangeFrom, rangeTo],
    imageFormat: 'jpeg',
    jpegQuality,
    concurrency,
    puppeteerInstance: browser,
    port,
    inputProps,
    timeoutInMilliseconds: 120000,
    onStart: () => {},
    onFrameUpdate: () => {
      rendered += 1;
      if (rendered % 250 === 0 || rendered === framesToRender.length) {
        const elapsed = (Date.now() - t0) / 1000;
        console.log(`   ${rendered}/${framesToRender.length} frames (${(rendered / Math.max(0.1, elapsed)).toFixed(1)} fps)`);
      }
    },
  });
}
await browser.close({ silent: true });

const frameFile = new Map();
for (const name of fs.readdirSync(framesDir)) {
  const match = name.match(/element-(\d+)\.jpe?g$/i);
  if (match) frameFile.set(Number(match[1]), path.join(framesDir, name).replace(/\\/g, '/'));
}

console.log('2) Writing concat list ...');
const renderedFrames = [...frameFile.keys()].sort((a, b) => a - b);
if (renderedFrames.length === 0) throw new Error('No frames were rendered');
const lines = [];
for (let i = 0; i < renderedFrames.length; i += 1) {
  const frame = renderedFrames[i];
  const next = i + 1 < renderedFrames.length ? renderedFrames[i + 1] : clipEnd;
  lines.push(`file '${frameFile.get(frame)}'`);
  lines.push(`duration ${((next - frame) / fps).toFixed(6)}`);
}
lines.push(`file '${frameFile.get(renderedFrames[renderedFrames.length - 1])}'`);
const concatPath = path.join(workDir, 'concat.txt');
fs.writeFileSync(concatPath, `${lines.join('\n')}\n`, 'utf-8');

// Chapter progress is baked into the scene Stage. An FFmpeg drawbox bar was
// removed here: its t-based width expression fails filter init on ffmpeg 9.x
// ("Position, size or thickness out of range") and would kill the encode
// after all frames rendered.
const filter = [`fps=${fps}`, 'scale=in_range=full:out_range=tv', 'format=yuv420p'].join(',');

const ffmpegArgs = ['-y', '-f', 'concat', '-safe', '0', '-i', concatPath];
if (audioPath) {
  ffmpegArgs.push('-ss', String(clipStartSec), '-t', String(clipDurationSec), '-i', audioPath);
}
ffmpegArgs.push('-vf', filter, '-r', String(fps), '-t', String(clipDurationSec));
ffmpegArgs.push(
  '-c:v', 'h264_nvenc',
  '-preset', 'p4',
  '-profile:v', 'high',
  '-g', '150',
  '-rc', 'vbr',
  '-cq', '30',
  '-b:v', '0',
  '-maxrate', '900k',
  '-bufsize', '1800k',
  '-pix_fmt', 'yuv420p',
  '-color_range', 'tv',
);
if (audioPath) {
  ffmpegArgs.push('-map', '0:v:0', '-map', '1:a:0', '-ac', '1', '-c:a', 'aac', '-b:a', '96k', '-shortest');
}
ffmpegArgs.push('-movflags', '+faststart', outputPath);

console.log(`3) Encoding with h264_nvenc (RTX) ...`);
execFileSync(FFMPEG, ffmpegArgs, { stdio: 'inherit' });

const sizeMB = (fs.statSync(outputPath).size / (1024 * 1024)).toFixed(2);
fs.rmSync(workDir, { recursive: true, force: true });
console.log(`\n=== DONE ===`);
console.log(`Output: ${outputPath} (${sizeMB} MB, ${clipDurationSec.toFixed(2)}s)`);
