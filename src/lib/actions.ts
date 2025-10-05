'use server';

import type { QuizResult } from './types';

export async function saveQuizResults(
  quizData: Omit<QuizResult, 'id'>
): Promise<string> {
  console.log('Quiz results would be saved here if persistence was enabled.');
  return 'local-save';
}

export async function getQuizzes(): Promise<QuizResult[]> {
  console.log('Quizzes would be fetched here if persistence was enabled.');
  return [];
}

export async function getQuiz(id: string): Promise<QuizResult | null> {
  console.log(`Quiz ${id} would be fetched here if persistence was enabled.`);
  return null;
}
