
'use server';

import { db } from './firebase';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import type { QuizResult } from './types';
import { revalidatePath } from 'next/cache';

export async function saveQuizResults(
  quizData: Omit<QuizResult, 'id'>
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'quizzes'), quizData);
    revalidatePath('/dashboard');
    return docRef.id;
  } catch (error) {
    console.error('Error saving quiz results:', error);
    throw new Error('Could not save quiz results to database.');
  }
}

export async function getQuizzes(): Promise<QuizResult[]> {
  try {
    const q = query(
      collection(db, 'quizzes'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const querySnapshot = await getDocs(q);
    const quizzes = querySnapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() } as QuizResult)
    );
    return quizzes;
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    return [];
  }
}

export async function getQuiz(id: string): Promise<QuizResult | null> {
  try {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as QuizResult;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching quiz:', error);
    return null;
  }
}
