export interface CoverMetaRow {
  label: string;
  value: string;
}

export interface CoverStat {
  value: string;
  label: string;
}

export interface ExamCoverProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: CoverMetaRow[];
  stats?: CoverStat[];
  footerNote?: string;
  atFrame?: number;
}

export interface SectionBannerProps {
  index: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
  atFrame?: number;
}

export interface McqOption {
  key: string;
  /** Plain text or mixed text with $...$ TeX. */
  label: string;
  /** Optional pure TeX, used instead of label when present. */
  tex?: string;
  atFrame?: number;
}

export interface McqArenaProps {
  questionNumber: string | number;
  prompt: string;
  options: McqOption[];
  correctKey: string;
  /** Local frame where the answer is stamped. */
  answerAtFrame?: number;
  rationale?: string;
  trap?: string;
  repeated?: string;
  marks?: string;
  atFrame?: number;
}

export interface BoardFormula {
  label?: string;
  tex: string;
}

export interface BoardGiven {
  label?: string;
  math: string;
}

export interface BoardStep {
  /** Short label, e.g. «نبدأ بقانون…». */
  label?: string;
  /** Text with optional inline TeX. */
  text?: string;
  /** Pure TeX block. */
  tex?: string;
  /** Several display-math blocks, stacked with their own labels. */
  formulas?: BoardFormula[];
  /** Given values, shown as separated chips. */
  givens?: BoardGiven[];
  atFrame?: number;
}

export interface BoardTrap {
  text: string;
  atFrame?: number;
}

export interface MathBoardProps {
  questionNumber: string | number;
  prompt: string;
  /** Optional cropped image path relative to _exam-engine/public/ (rendered via staticFile). */
  promptImage?: string;
  /** Dual is mandatory for specialization subjects (01-06). */
  layout?: 'single' | 'dual';
  /** 'written' keeps every graded step on the sheet. 'mcq' keeps it short. Default 'written'. */
  examMode?: 'written' | 'mcq';
  /** Page pill in the answer-sheet header, for proofs split over two scenes. */
  sheetPage?: { current: number; total: number };
  /** Final chosen option, shown inside the boxed answer for 'mcq'. */
  selectedChoice?: { letter: string; label?: string };
  /** Exam choices for 'mcq' mode, rendered as real option cards. */
  options?: Array<{ letter: string; text: string; isCorrect?: boolean }>;
  /** Local frame where the correct option is highlighted. */
  revealAtFrame?: number;
  reasoning: BoardStep[];
  answerLines: Array<{ label?: string; tex?: string; text?: string; atFrame?: number }>;
  finalAnswer: { label?: string; tex?: string; text?: string; atFrame?: number };
  traps?: BoardTrap[];
  marks?: string;
  atFrame?: number;
}

export interface RubricBlock {
  title: string;
  points: Array<{ text: string; atFrame?: number }>;
  atFrame?: number;
}

export interface EssaySheetProps {
  questionNumber: string | number;
  prompt: string;
  rubric: RubricBlock[];
  modelAnswer?: string;
  marks?: string;
  atFrame?: number;
}

export interface TrapCard {
  code: string;
  title: string;
  body: string;
  atFrame?: number;
}

export interface TrapSummaryProps {
  title: string;
  traps: TrapCard[];
  closing?: string;
  atFrame?: number;
}

export interface EvidencePin {
  /** Anchor coordinate on the cropped image (percentage 0..100). */
  x: number;
  y: number;
  labelX?: number;
  labelY?: number;
  code: string | number;
  label: string;
  detail?: string;
  role?: 'energy' | 'transmission' | 'control' | 'accent';
  color?: string;
  atFrame?: number;
}

export interface EvidenceNote {
  label?: string;
  text: string;
  atFrame?: number;
}

export interface EvidenceBoardProps {
  title: string;
  sourceTag?: string;
  /** Path relative to `_exam-engine/public/` (rendered via staticFile). */
  image: string;
  caption?: string;
  pins?: EvidencePin[];
  notes?: EvidenceNote[];
  /** Optional rubber-stamp verdict badge, e.g. "سؤال متكرر" or "VERIFIED". */
  verdict?: string;
  trap?: string;
  atFrame?: number;
}

export interface SwissSummaryItem {
  index?: string;
  tag?: string;
  label: string;
  tex?: string;
  note?: string;
  /** Highlights this cell using the theme's single signal accent colour. */
  highlight?: boolean;
  atFrame?: number;
}

export interface SwissSummaryProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: SwissSummaryItem[];
  columns?: 1 | 2 | 3;
  footerNote?: string;
  atFrame?: number;
}
