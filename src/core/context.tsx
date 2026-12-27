import React, { createContext, useContext } from 'react';
import type { DigitStyle, SubjectConfig } from './types';
import type { SubjectTheme } from './theme/types';
import { formatDigits } from './format/digits';

export interface ExamContextValue {
  config: SubjectConfig;
  theme: SubjectTheme;
}

const ExamContext = createContext<ExamContextValue | null>(null);

export const ExamProvider: React.FC<{
  config: SubjectConfig;
  theme: SubjectTheme;
  children: React.ReactNode;
}> = ({ config, theme, children }) => (
  <ExamContext.Provider value={{ config, theme }}>{children}</ExamContext.Provider>
);

export const useExam = (): ExamContextValue => {
  const value = useContext(ExamContext);
  if (!value) {
    throw new Error('useExam must be used inside <ExamProvider>.');
  }
  return value;
};

/** Formatter for all UI digits (question numbers, counters, marks, years). */
export const useDigits = (): ((value: string | number) => string) => {
  const { config } = useExam();
  return (value: string | number) => formatDigits(value, config.uiDigits);
};

/** Digit style used inside KaTeX formulas. */
export const useMathDigits = (): DigitStyle => {
  const { config } = useExam();
  return config.mathDigits ?? config.uiDigits;
};
