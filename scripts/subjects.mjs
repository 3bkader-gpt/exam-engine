import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const ENGINE_ROOT = path.resolve(__dirname, '..');
export const WORKSPACE_ROOT = path.resolve(ENGINE_ROOT, '..');
export const STILLS_DIR = path.join(ENGINE_ROOT, 'stills-preview');

/**
 * Discovers the 11 subject studio folders from the workspace root.
 * Nothing is hardcoded: the folder prefix is the subject id.
 */
export function listSubjects() {
  const folders = fs
    .readdirSync(WORKSPACE_ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^\d{2}_/.test(e.name))
    .map((e) => e.name)
    .sort();

  const subjects = [];
  for (const folder of folders) {
    const studio = path.join(WORKSPACE_ROOT, folder, 'امتحانات_سابقه', 'exam-studio');
    if (!fs.existsSync(studio)) continue;
    const subjectId = folder.slice(0, 2);
    subjects.push({
      subjectId,
      folder,
      studio,
      compositionId: `exam-${subjectId}`,
      themePath: path.join(studio, 'theme.ts'),
      configPath: path.join(studio, 'subject.config.ts'),
    });
  }
  return subjects;
}

export function findSubject(subjectId) {
  const subject = listSubjects().find((s) => s.subjectId === subjectId);
  if (!subject) {
    throw new Error(
      `Unknown subject "${subjectId}". Known: ${listSubjects()
        .map((s) => s.subjectId)
        .join(', ')}`,
    );
  }
  return subject;
}

export function timelinePath(subject, exam = 'sample') {
  return path.join(subject.studio, 'data', `${exam}.json`);
}

export function readTimeline(subject, exam = 'sample') {
  const file = timelinePath(subject, exam);
  if (!fs.existsSync(file)) {
    throw new Error(`Missing timeline: ${file}`);
  }
  return { file, timeline: JSON.parse(fs.readFileSync(file, 'utf-8')) };
}

/** Smallest accent colour of the subject theme, read from theme.ts without a TS build. */
export function readAccent(subject) {
  try {
    const source = fs.readFileSync(subject.themePath, 'utf-8');
    const match = source.match(/accent:\s*'(#[0-9a-fA-F]{6})'/);
    return match ? match[1] : '#B08D4F';
  } catch {
    return '#B08D4F';
  }
}

/** Frame that shows the first content scene near its end, so every reveal is visible. */
export function previewFrame(timeline) {
  const content = timeline.scenes.find((s) => s.type !== 'exam-cover') ?? timeline.scenes[0];
  const local = Math.max(0, content.durationInFrames - 8);
  return Math.min(timeline.totalFrames - 1, content.from + local);
}
