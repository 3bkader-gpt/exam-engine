import type {
  ExamCoverProps,
  SectionBannerProps,
  McqArenaProps,
  MathBoardProps,
  EssaySheetProps,
  TrapSummaryProps,
  EvidenceBoardProps,
  SwissSummaryProps,
} from './scenes/types';

/** How digits are drawn in all UI chrome (question numbers, counters, timers, scores). */
export type DigitStyle = 'arabic-indic' | 'western';

/** Language of the exam paper itself (drives text direction and UI labels). */
export type ExamLanguage = 'ar' | 'en';

export type SceneType =
  | 'exam-cover'
  | 'section-banner'
  | 'mcq-arena'
  | 'math-board'
  | 'essay-sheet'
  | 'trap-summary'
  | 'evidence-board'
  | 'swiss-summary';

export interface SubjectConfig {
  /** Two digit id, matches the workspace folder prefix: '01' .. '11'. */
  subjectId: string;
  displayName: string;
  shortLabel: string;
  /** Course code as printed on the real paper, if any. */
  code?: string;
  examLanguage: ExamLanguage;
  /** Language of explanations and voiceover text, when it differs from the paper. */
  explanationLanguage?: ExamLanguage;
  /** Language of the top chrome / metadata bar. Defaults to examLanguage. */
  chromeLanguage?: ExamLanguage;
  /** Text direction of the whole stage. Derived from examLanguage when omitted. */
  direction: 'rtl' | 'ltr';
  /** Digits used by every UI element (numbers, counters, marks, years). */
  uiDigits: DigitStyle;
  mathEnabled: boolean;
  /** Digits used inside KaTeX formulas. Defaults to uiDigits. */
  mathDigits?: DigitStyle;
  defaultSceneType: SceneType;
  /** Specialization subjects (01-06) use the dual-pane exam board by default. */
  defaultMathBoardLayout?: 'single' | 'dual';
}

interface SceneBase {
  id: string;
  from: number;
  durationInFrames: number;
  /** Small label of the current section, shown in the stage header. */
  sectionLabel: string;
  /** Question counter string, e.g. "س ٣ / ٧". Digits are converted automatically. */
  counter?: string;
  /** Small tag in the header, e.g. "اختيار من متعدد". */
  modeTag?: string;
}

export type ExamSceneSpec =
  | (SceneBase & { type: 'exam-cover'; props: ExamCoverProps })
  | (SceneBase & { type: 'section-banner'; props: SectionBannerProps })
  | (SceneBase & { type: 'mcq-arena'; props: McqArenaProps })
  | (SceneBase & { type: 'math-board'; props: MathBoardProps })
  | (SceneBase & { type: 'essay-sheet'; props: EssaySheetProps })
  | (SceneBase & { type: 'trap-summary'; props: TrapSummaryProps })
  | (SceneBase & { type: 'evidence-board'; props: EvidenceBoardProps })
  | (SceneBase & { type: 'swiss-summary'; props: SwissSummaryProps });

export interface TimelineSpec {
  id: string;
  subjectId: string;
  fps: number;
  totalFrames: number;
  scenes: ExamSceneSpec[];
}
