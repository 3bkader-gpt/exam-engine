/**
 * Fonts are bundled locally (Fontsource) instead of fetched from Google Fonts
 * at render time. A 30–45 minute full-frame render must never stall or fall
 * back to a different face because a font request failed mid-render; the
 * exact same Alexandria / IBM Plex files ship inside the bundle.
 */
import '@fontsource/alexandria/700.css';
import '@fontsource/alexandria/800.css';
import '@fontsource/alexandria/900.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/ibm-plex-mono/700.css';

export const FONTS = {
  display: 'Alexandria',
  body: 'IBM Plex Sans Arabic',
  mono: 'IBM Plex Mono',
} as const;
