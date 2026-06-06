/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Educational Categories for Syrian Exams
export type SyrianGrade = "الصف التاسع" | "بكالوريا علمي" | "بكالوريا أدبي";

export interface SyrianSubject {
  id: string;
  name: string;
  grade: SyrianGrade;
  units: string[];
}

export type QuestionType =
  | "mcqs"
  | "true_false"
  | "fill_blanks"
  | "matching"
  | "ordering"
  | "essay"
  | "problems"
  | "explain"
  | "deduction"
  | "image_based";

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[]; // for mcqs
  correctAnswer: string;
  answerGuideline?: string; // سلم التصحيح
  points: number;
  difficulty: "سهل" | "متوسط" | "صعب";
  unit?: string;
  lesson?: string;
  keywords?: string[];
  illustrationPlaceholder?: string;
}

export interface ExamSection {
  id: string;
  title: string;
  type: QuestionType;
  questions: Question[];
}

export interface HeaderInfo {
  year: string;
  duration: string;
  totalScore: string;
  schoolName?: string;
  branchName?: string;
  teacherName?: string;
}

export interface StampImage {
  id: string;
  name: string;
  imageUrl: string; // Base64 string or placeholder base64
  width: number;
  opacity: number;
  position: "top_right" | "top_left" | "bottom_right" | "bottom_left" | "center";
}

export interface AuditLogItem {
  id: string;
  timestamp: string; // ISO String
  actionType: "إضافة سؤال" | "تعديل سؤال" | "حذف سؤال" | "استيراد أسئلة" | "إنشاء اختبار" | "طباعة اختبار" | "تصحيح أتمتة" | "تصفير التطبيق";
  description: string;
  operator: string;
}

export interface Exam {
  id: string;
  title: string;
  grade: SyrianGrade;
  subject: string;
  time: string;
  score: string;
  institution: string;
  headerInfo: HeaderInfo;
  sections: ExamSection[];
  watermarkText?: string;
  watermarkOpacity?: number;
  watermarkSize?: number;
  watermarkColor?: string;
  activeStampId?: string; // ID of official stamp applied to final paper
}

export interface AppSettings {
  theme: "light" | "dark";
  fontSize: "sm" | "base" | "lg" | "xl";
  institutionName: string;
  schoolName: string;
  teacherName: string;
  defaultWatermarkText: string;
  watermarkOpacity: number;
  watermarkSize: number;
  watermarkColor?: string;
  headerLogoUrl?: string; // custom upper/header logo URL Base64
  headerLogoWidth?: number; // custom width for logo in pixels
  useFallbackAI: boolean;
  savedStamps?: StampImage[];
  activeStampId?: string;
}

export interface QuestionBankItem extends Question {
  subject: string;
  grade: SyrianGrade;
  dateAdded: string;
  archived?: boolean;
}

export interface BubbleSheetModel {
  id: string;
  title: string;
  grade: SyrianGrade;
  subject: string;
  questionsCount: number;
  optionsPerQuestion: number; // 4 or 5
  answerKey: Record<number, string>; // e.g., { 1: "A", 2: "C" }
}

export interface ExamTemplate {
  id: string;
  name: string;
  description: string;
  grade: SyrianGrade;
  subject: string;
  distribution: Record<QuestionType, number>; // type -> percentage
  totalScore: number;
}
