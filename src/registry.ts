import type { SubjectConfig, TimelineSpec } from './core/types';
import type { SubjectTheme } from './core/theme/types';

import { subjectConfig as config01 } from '../../01_نظرية_العدد_والمنطق/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme01 } from '../../01_نظرية_العدد_والمنطق/امتحانات_سابقه/exam-studio/theme';
import sample01 from '../../01_نظرية_العدد_والمنطق/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config02 } from '../../02_الهندسة_التفاضلية/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme02 } from '../../02_الهندسة_التفاضلية/امتحانات_سابقه/exam-studio/theme';
import sample02 from '../../02_الهندسة_التفاضلية/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config03 } from '../../03_المعادلات_التفاضلية/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme03 } from '../../03_المعادلات_التفاضلية/امتحانات_سابقه/exam-studio/theme';
import sample03 from '../../03_المعادلات_التفاضلية/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config04 } from '../../04_استاتيكا_2/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme04 } from '../../04_استاتيكا_2/امتحانات_سابقه/exam-studio/theme';
import sample04 from '../../04_استاتيكا_2/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config05 } from '../../05_ديناميكا_2/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme05 } from '../../05_ديناميكا_2/امتحانات_سابقه/exam-studio/theme';
import sample05 from '../../05_ديناميكا_2/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config06 } from '../../06_كهربية_ومغناطيسية/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme06 } from '../../06_كهربية_ومغناطيسية/امتحانات_سابقه/exam-studio/theme';
import sample06 from '../../06_كهربية_ومغناطيسية/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config07 } from '../../07_التعليم_وريادة_الأعمال/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme07 } from '../../07_التعليم_وريادة_الأعمال/امتحانات_سابقه/exam-studio/theme';
import sample07 from '../../07_التعليم_وريادة_الأعمال/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config08 } from '../../08_إدارة_المعرفة/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme08 } from '../../08_إدارة_المعرفة/امتحانات_سابقه/exam-studio/theme';
import sample08 from '../../08_إدارة_المعرفة/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config09 } from '../../09_تدريس_مصغر_1/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme09 } from '../../09_تدريس_مصغر_1/امتحانات_سابقه/exam-studio/theme';
import sample09 from '../../09_تدريس_مصغر_1/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config10 } from '../../10_فلسفة_وتاريخ_الرياضيات/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme10 } from '../../10_فلسفة_وتاريخ_الرياضيات/امتحانات_سابقه/exam-studio/theme';
import sample10 from '../../10_فلسفة_وتاريخ_الرياضيات/امتحانات_سابقه/exam-studio/data/sample.json';

import { subjectConfig as config11 } from '../../11_تكنولوجيا_التعليم/امتحانات_سابقه/exam-studio/subject.config';
import { theme as theme11 } from '../../11_تكنولوجيا_التعليم/امتحانات_سابقه/exam-studio/theme';
import sample11 from '../../11_تكنولوجيا_التعليم/امتحانات_سابقه/exam-studio/data/exam-2025-2026-filtered.json';

export interface SubjectEntry {
  config: SubjectConfig;
  theme: SubjectTheme;
  timeline: TimelineSpec;
  /** Remotion composition id, e.g. exam-05. */
  compositionId: string;
  /** Studio folder, resolved at build time from the workspace root. */
  studioPath: string;
}

const entry = (
  config: SubjectConfig,
  theme: SubjectTheme,
  timeline: unknown,
  folder: string,
): SubjectEntry => ({
  config,
  theme,
  timeline: timeline as TimelineSpec,
  compositionId: `exam-${config.subjectId}`,
  studioPath: `${folder}/امتحانات_سابقه/exam-studio`,
});

export const SUBJECTS: SubjectEntry[] = [
  entry(config01, theme01, sample01, '01_نظرية_العدد_والمنطق'),
  entry(config02, theme02, sample02, '02_الهندسة_التفاضلية'),
  entry(config03, theme03, sample03, '03_المعادلات_التفاضلية'),
  entry(config04, theme04, sample04, '04_استاتيكا_2'),
  entry(config05, theme05, sample05, '05_ديناميكا_2'),
  entry(config06, theme06, sample06, '06_كهربية_ومغناطيسية'),
  entry(config07, theme07, sample07, '07_التعليم_وريادة_الأعمال'),
  entry(config08, theme08, sample08, '08_إدارة_المعرفة'),
  entry(config09, theme09, sample09, '09_تدريس_مصغر_1'),
  entry(config10, theme10, sample10, '10_فلسفة_وتاريخ_الرياضيات'),
  entry(config11, theme11, sample11, '11_تكنولوجيا_التعليم'),
];
