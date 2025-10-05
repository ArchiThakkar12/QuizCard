export type QuizQuestion = {
  id: string;
  question: string;
  options: Record<string, string>; // e.g., { 'A': 'Option A', 'B': 'Option B' }
  correctOption: string; // 'A', 'B', 'C', or 'D'
  explanation?: string;
  hint?: string;
};

export type UserAnswer = {
  questionId: string;
  questionText: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
  isFlagged?: boolean;
};

export type QuizResult = {
  id?: string; // from firestore
  quizTitle: string;
  questions: QuizQuestion[];
  answers: UserAnswer[];
  score: number;
  totalQuestions: number;
  createdAt: number;
};
