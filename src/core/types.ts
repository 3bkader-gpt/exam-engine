import type {
  ExamCoverProps,
  SectionBannerProps,
  McqArenaProps,
  MathBoardProps,
  EssaySheetProps,
  TrapSummaryProps,
  EvidenceBoardProps,
  SwissSummaryProps,
  DefinitionBoardProps,
  TreeBoardProps,
  TimelineBoardProps,
  ComparisonBoardProps,
  ThinkQuestionProps,
  PyramidBoardProps,
  ProcessBoardProps,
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
  | 'swiss-summary'
  | 'definition-board'
  | 'tree-board'
  | 'timeline-board'
  | 'comparison-board'
  | 'think-question'
  | 'pyramid-board'
  | 'process-board';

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
  /**
   * Local frames for emphasis pulses during long narration, so a scene that
   * holds one idea for a while still moves. Counted by the pacing validator.
   */
  beats?: number[];
  /**
   * @deprecated Narration callout strip — rejected by Mohamed as repetition.
   * Kept in the type so old timelines still parse; the stage no longer
   * renders it and the validator flags any timeline that still uses it.
   */
  callouts?: SceneCallout[];
  /** Chapter this scene belongs to (1-based), for the segmented progress rail. */
  chapter?: { index: number; total: number; label: string };
  /**
   * Semantic focus revisits: at `atFrame` the spotlight returns to item
   * `index` of the scene's main list (point/branch/row/level/step), so long
   * narration keeps moving the viewer's eye without new cards. Counted by
   * the pacing validator as visual events.
   */
  focusMarks?: FocusMark[];
}

export interface FocusMark {
  atFrame: number;
  index: number;
}

export interface SceneCallout {
  text: string;
  /** Local frame where the phrase is spoken. */
  atFrame: number;
  tone?: 'accent' | 'warn' | 'ok';
}

export type ExamSceneSpec =
  | (SceneBase & { type: 'exam-cover'; props: ExamCoverProps })
  | (SceneBase & { type: 'section-banner'; props: SectionBannerProps })
  | (SceneBase & { type: 'mcq-arena'; props: McqArenaProps })
  | (SceneBase & { type: 'math-board'; props: MathBoardProps })
  | (SceneBase & { type: 'essay-sheet'; props: EssaySheetProps })
  | (SceneBase & { type: 'trap-summary'; props: TrapSummaryProps })
  | (SceneBase & { type: 'evidence-board'; props: EvidenceBoardProps })
  | (SceneBase & { type: 'swiss-summary'; props: SwissSummaryProps })
  | (SceneBase & { type: 'definition-board'; props: DefinitionBoardProps })
  | (SceneBase & { type: 'tree-board'; props: TreeBoardProps })
  | (SceneBase & { type: 'timeline-board'; props: TimelineBoardProps })
  | (SceneBase & { type: 'comparison-board'; props: ComparisonBoardProps })
  | (SceneBase & { type: 'think-question'; props: ThinkQuestionProps })
  | (SceneBase & { type: 'pyramid-board'; props: PyramidBoardProps })
  | (SceneBase & { type: 'process-board'; props: ProcessBoardProps });

export interface TimelineSpec {
  id: string;
  subjectId: string;
  fps: number;
  totalFrames: number;
  scenes: ExamSceneSpec[];
}
