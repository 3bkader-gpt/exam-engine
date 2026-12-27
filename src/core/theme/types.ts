export type ThemeMode = 'light' | 'dark';

/** Background decoration drawn under every scene. */
export type Motif =
  | 'grid'
  | 'dots'
  | 'rules'
  | 'blueprint'
  | 'manuscript'
  | 'chalkboard'
  | 'whiteboard'
  | 'light-table'
  | 'swiss'
  | 'none';

/** Optional override for the reasoning pane, when the stage colour is too close to it. */
export interface ReasoningSurface {
  bg: string;
  border: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  accent: string;
  /** Warning colour that stays legible on this dark surface. */
  trap?: string;
}

export interface ThemePalette {
  /** Full-bleed page colour. */
  bg: string;
  /** Slightly lifted page colour for large blocks. */
  bgSubtle: string;
  /** Card / panel surface. */
  surface: string;
  /** Second card surface for nested blocks. */
  surfaceAlt: string;
  /** Primary ink. */
  ink: string;
  /** Secondary ink for body copy. */
  inkSoft: string;
  /** Tertiary ink for meta text. */
  inkMuted: string;
  border: string;
  borderStrong: string;
  /** Main accent (headers, rules, progress rail). */
  accent: string;
  /** Second accent for supporting marks. */
  accentAlt: string;
  accentTint: string;
  accentBorder: string;
  /** Trap / warning colour family. */
  trap: string;
  trapTint: string;
  trapBorder: string;
  /** Correct answer family. */
  ok: string;
  okTint: string;
  okBorder: string;
  /** Exam answer-sheet paper (deliberately distinct from the stage surface). */
  paper: string;
  paperInk: string;
  paperBorder: string;
  paperRule: string;
  /** Hairline used by the background motif. */
  gridLine: string;
  /** Hard or soft drop shadow colour. */
  shadow: string;
}

export interface SubjectTheme {
  /** Matches the subject folder prefix, e.g. '05'. */
  id: string;
  /** Human readable name of the visual identity. */
  name: string;
  mode: ThemeMode;
  motif: Motif;
  /** Paper-grain overlay opacity. 0 disables the overlay. */
  grain: number;
  /** Background motif pitch in px. */
  gridSize: number;
  radius: number;
  /** Distinct colour for the reasoning pane only (math-board). */
  reasoningSurface?: ReasoningSurface;
  palette: ThemePalette;
}

export const defineTheme = (theme: SubjectTheme): SubjectTheme => theme;
