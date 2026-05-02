export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // 0-indexed
  subject: 'physics' | 'chemistry' | 'biology';
  topic: string;
  year: number;
  difficulty: 'easy' | 'medium' | 'hard';
  solution: string;
  image?: string;
}

export interface ExamPaper {
  id: string;
  title: string;
  year: number;
  type: 'pyq' | 'nta-model';
  totalQuestions: number;
  totalMarks: number;
  duration: number; // in minutes
  subjects: {
    physics: number;
    chemistry: number;
    biology: number;
  };
  questions: Question[];
  description: string;
  difficulty: 'easy' | 'moderate' | 'tough';
  studentsAppeared?: string;
  cutOff?: string;
}

export interface ExamResult {
  examId: string;
  examTitle: string;
  totalScore: number;
  totalMarks: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unattempted: number;
  accuracy: number;
  percentile: number;
  subjectScores: {
    physics: { correct: number; incorrect: number; score: number };
    chemistry: { correct: number; incorrect: number; score: number };
    biology: { correct: number; incorrect: number; score: number };
  };
  answers: Record<number, number | null>;
  timeTaken: number;
  date: string;
}

export type ExamType = 'all' | 'pyq' | 'nta-model';
export type SubjectFilter = 'all' | 'physics' | 'chemistry' | 'biology';
export type DifficultyFilter = 'all' | 'easy' | 'moderate' | 'tough';
export type YearFilter = 'all' | number;
