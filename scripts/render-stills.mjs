import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import {
  ENGINE_ROOT,
  STILLS_DIR,
  findSubject,
  listSubjects,
  previewFrame,
  readTimeline,
} from './subjects.mjs';
import { resolveChrome } from './chrome.mjs';
import { getFreePort } from './port.mjs';

const args = process.argv.slice(2);
const all = args.includes('--all');
const subjectFlag = args.indexOf('--subject');
const examFlag = args.indexOf('--exam');
const frameFlag = args.indexOf('--frame');
const exam = examFlag >= 0 ? args[examFlag + 1] : 'sample';
const forcedFrame = frameFlag >= 0 ? Number(args[frameFlag + 1]) : null;
const framesFlag = args.indexOf('--frames');
const forcedFrames = framesFlag >= 0
  ? args[framesFlag + 1].split(',').map((f) => Number(f.trim())).filter((f) => Number.isFinite(f))
  : null;
const outDirFlag = args.indexOf('--out-dir');
const outDir = outDirFlag >= 0 ? path.resolve(args[outDirFlag + 1]) : STILLS_DIR;

const targets = all || subjectFlag < 0
  ? listSubjects()
  : [findSubject(args[subjectFlag + 1])];

if (targets.length === 0) {
  console.error('No subject studio folders found.');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
const bundleDir = path.join(ENGINE_ROOT, 'out', '_bundle_stills');

console.log(`1) Bundling ${path.relative(process.cwd(), path.join(ENGINE_ROOT, 'src', 'index.ts'))} ...`);
const serveUrl = await bundle({
  entryPoint: path.join(ENGINE_ROOT, 'src', 'index.ts'),
  outDir: bundleDir,
});

console.log('2) Opening headless Chrome ...');
const browser = await openBrowser('chrome', { browserExecutable: resolveChrome() });
const port = await getFreePort();

for (const subject of targets) {
  const { timeline } = readTimeline(subject, exam);
  const probe = await selectComposition({
    serveUrl,
    id: subject.compositionId,
    puppeteerInstance: browser,
    port,
    inputProps: { timeline },
  });
  const inputProps = { ...probe.defaultProps, timeline };
  const composition = { ...probe, durationInFrames: timeline.totalFrames };
  const frames = forcedFrames ?? [forcedFrame ?? previewFrame(timeline)];
  for (const frame of frames) {
    const output = path.join(
      outDir,
      frames.length > 1 ? `${subject.subjectId}-${exam}-${frame}.png` : `${subject.subjectId}.png`,
    );
    await renderStill({
      composition,
      serveUrl,
      output,
      frame,
      imageFormat: 'png',
      puppeteerInstance: browser,
      port,
      inputProps,
    });
    console.log(`   ${subject.subjectId} -> ${path.basename(output)} (frame ${frame})`);
  }
}

await browser.close({ silent: true });
fs.rmSync(bundleDir, { recursive: true, force: true });
console.log(`\nDone. stills in ${outDir}`);
