import type { DigitStyle } from '../types';

const ARABIC_INDIC = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const ARABIC_INDIC_STRING = ARABIC_INDIC.join('');

export const toArabicIndic = (input: string | number): string =>
  String(input).replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)]);

export const toWestern = (input: string | number): string =>
  String(input).replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC_STRING.indexOf(d)));

/**
 * Single source of truth for every visible digit in the engine.
 * Pass any number or string; mixed content (أرقام + حروف) is safe.
 */
export const formatDigits = (input: string | number, style: DigitStyle): string =>
  style === 'arabic-indic' ? toArabicIndic(input) : toWestern(input);

/** Converts digits inside a TeX source when the subject wants Arabic-Indic math digits. */
export const formatTexDigits = (tex: string, style: DigitStyle): string =>
  style === 'arabic-indic' ? toArabicIndic(tex) : toWestern(tex);
