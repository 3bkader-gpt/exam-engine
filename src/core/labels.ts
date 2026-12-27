import type { ExamLanguage } from './types';

export interface UiLabels {
  reasoning: string;
  answerSheet: string;
  question: string;
  marks: string;
  trap: string;
  repeated: string;
  recap: string;
  modelAnswer: string;
  rubric: string;
  option: string;
  totalQuestions: string;
  fullMarks: string;
  note: string;
  sheet: string;
  selected: string;
  modeWritten: string;
  modeMcq: string;
  questionChoices: string;
  quickSolution: string;
  answer: string;
}

const AR: UiLabels = {
  reasoning: 'الفهم والشرح',
  answerSheet: 'ورقة الإجابة — الدرجة النهائية',
  question: 'سؤال',
  marks: 'درجة',
  trap: 'فخ',
  repeated: 'سؤال متكرر',
  recap: 'خلاصة الفخاخ',
  modelAnswer: 'الإجابة النموذجية',
  rubric: 'عناصر الدرجة',
  option: 'اختيار',
  totalQuestions: 'عدد الأسئلة',
  fullMarks: 'الدرجة النهائية',
  note: 'ملاحظة',
  sheet: 'ورقة',
  selected: 'الإجابة المختارة',
  modeWritten: 'سؤال كتابي — حل كامل',
  modeMcq: 'اختيار من متعدد',
  questionChoices: 'السؤال والاختيارات',
  quickSolution: 'خطوات الحل السريع',
  answer: 'الإجابة',
};

const EN: UiLabels = {
  reasoning: 'Reasoning & Strategy',
  answerSheet: 'Exam Sheet — Full Marks',
  question: 'Question',
  marks: 'marks',
  trap: 'Exam trap',
  repeated: 'Repeated question',
  recap: 'Trap recap',
  modelAnswer: 'Model answer',
  rubric: 'Marking points',
  option: 'Choice',
  totalQuestions: 'Questions',
  fullMarks: 'Full marks',
  note: 'Note',
  sheet: 'Sheet',
  selected: 'Selected choice',
  modeWritten: 'Written — full solution',
  modeMcq: 'Multiple choice',
  questionChoices: 'Question & Choices',
  quickSolution: 'Quick Solution',
  answer: 'Answer',
};

export const uiLabels = (language: ExamLanguage): UiLabels => (language === 'en' ? EN : AR);
