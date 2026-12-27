import fs from 'node:fs';
import path from 'node:path';
import { Config } from '@remotion/cli/config';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(process.env.LOCALAPPDATA ?? '', 'Google\\Chrome\\Application\\chrome.exe'),
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

export const resolveChrome = (): string | undefined =>
  CHROME_CANDIDATES.find((p): p is string => Boolean(p) && fs.existsSync(p as string));

const chrome = resolveChrome();

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(96);
Config.setOverwriteOutput(true);
Config.setCodec('h264');

if (chrome) {
  Config.setBrowserExecutable(chrome);
}
