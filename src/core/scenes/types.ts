export interface CoverMetaRow {
  label: string;
  value: string;
  atFrame?: number;
}

export interface CoverStat {
  value: string;
  label: string;
  atFrame?: number;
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
  bullets?: Array<string | { text: string; atFrame?: number }>;
  /** Chapter roadmap: previous / current / next, shown as archival index tabs. */
  roadmap?: Array<{ label: string; state: 'done' | 'current' | 'next' }>;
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
  trapAtFrame?: number;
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
  trapAtFrame?: number;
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

/** One numbered point inside a semantic scene. */
export interface SemanticPoint {
  title?: string;
  text: string;
  atFrame?: number;
}

export interface DefinitionBoardProps {
  eyebrow?: string;
  /** The term being defined. Always visible, so the viewer knows what this is. */
  term: string;
  definition: string;
  keywords?: Array<string | { text: string; atFrame?: number }>;
  points?: SemanticPoint[];
  example?: string;
  trap?: string;
  trapAtFrame?: number;
  atFrame?: number;
}

export interface TreeBranch {
  title: string;
  subtitle?: string;
  points?: SemanticPoint[];
  atFrame?: number;
}

export interface TreeBoardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Root concept the branches grow from. Defaults to `title`. */
  root?: string;
  branches: TreeBranch[];
  trap?: string;
  trapAtFrame?: number;
  atFrame?: number;
}

export interface TimelineEvent {
  /** Numeric year/date only (e.g. "1952"). Spelled-out years are rejected by the validator. */
  year: string | number;
  title: string;
  body?: string;
  atFrame?: number;
}

export interface TimelineBoardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  events: TimelineEvent[];
  atFrame?: number;
}

export interface ComparisonColumn {
  title: string;
  subtitle?: string;
}

export interface ComparisonRow {
  label: string;
  cells: string[];
  atFrame?: number;
}

export interface ComparisonBoardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  columns: ComparisonColumn[];
  rows: ComparisonRow[];
  trap?: string;
  trapAtFrame?: number;
  atFrame?: number;
}

export interface ThinkOption {
  key: string;
  label: string;
}

export interface ThinkQuestionProps {
  eyebrow?: string;
  questionNumber?: string | number;
  prompt: string;
  options?: ThinkOption[];
  correctKey?: string;
  /** Thinking window length in seconds. Default 4. */
  thinkSeconds?: number;
  /** Local frame where the countdown starts. Default 30. */
  thinkStartAtFrame?: number;
  /** Local frame where the answer appears. Defaults to thinkStart + thinkSeconds. */
  answerAtFrame?: number;
  answer: string;
  rationale?: string;
  atFrame?: number;
}

export interface PyramidLevel {
  title: string;
  subtitle?: string;
  body: string;
  atFrame?: number;
}

export interface PyramidBoardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Levels ordered from the base to the top. */
  levels: PyramidLevel[];
  trap?: string;
  trapAtFrame?: number;
  atFrame?: number;
}

export interface ProcessStep {
  title: string;
  body?: string;
  atFrame?: number;
}

export interface ProcessBoardProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  steps: ProcessStep[];
  trap?: string;
  trapAtFrame?: number;
  atFrame?: number;
}
