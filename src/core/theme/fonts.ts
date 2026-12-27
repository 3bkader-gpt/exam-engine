import { loadFont as loadAlexandria } from '@remotion/google-fonts/Alexandria';
import { loadFont as loadIBMPlexSansArabic } from '@remotion/google-fonts/IBMPlexSansArabic';
import { loadFont as loadIBMPlexMono } from '@remotion/google-fonts/IBMPlexMono';

const alexandria = loadAlexandria('normal', {
  weights: ['700', '800', '900'],
  subsets: ['arabic', 'latin'],
});

const ibmPlexArabic = loadIBMPlexSansArabic('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['arabic', 'latin'],
});

const ibmPlexMono = loadIBMPlexMono('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

export const FONTS = {
  display: alexandria.fontFamily,
  body: ibmPlexArabic.fontFamily,
  mono: ibmPlexMono.fontFamily,
} as const;
