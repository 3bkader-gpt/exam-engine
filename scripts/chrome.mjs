import fs from 'node:fs';
import path from 'node:path';

const candidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'Google\\Chrome\\Application\\chrome.exe')
    : undefined,
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/opt/meta-chromium/chrome',
];

/**
 * Chrome is resolved at runtime: CHROME_PATH first, then the standard Windows
 * install paths. No machine-specific path is baked into the source.
 */
export function resolveChrome() {
  const found = candidates.find((p) => Boolean(p) && fs.existsSync(p));
  if (!found) {
    throw new Error(
      'Chrome not found. Set CHROME_PATH to your chrome.exe, e.g. CHROME_PATH="C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe".',
    );
  }
  return found;
}
