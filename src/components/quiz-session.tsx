'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Flashcard } from '@/components/flashcard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ArrowRight, Book } from 'lucide-react';
import type { QuizQuestion, UserAnswer, QuizResult } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

export default function QuizSession() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showNext, setShowNext] = useState(false);

  const router = useRouter();

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem('quizData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        setQuestions(parsedData.questions);
        setQuizTitle(parsedData.title);
      } else {
        router.replace('/');
      }
    } catch (error) {
      console.error('Failed to parse quiz data from session storage', error);
      router.replace('/');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const handleAnswer = (selectedOption: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctOption;
    
    // Only add the answer once
    if (!userAnswers.find(a => a.questionId === currentQuestion.id)) {
        setUserAnswers([
          ...userAnswers,
          {
            questionId: currentQuestion.id,
            questionText: currentQuestion.question,
            selectedOption,
            correctOption: currentQuestion.correctOption,
            isCorrect,
          },
        ]);
    }

    if (isCorrect) {
        setTimeout(() => setShowNext(true), 1200); // Wait for feedback
    }
  };

  const handleNext = () => {
    setShowNext(false);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // End of quiz
      const score = userAnswers.filter((a) => a.isCorrect).length;
      const result: QuizResult = {
        quizTitle,
        questions,
        answers: userAnswers,
        score,
        totalQuestions: questions.length,
        createdAt: Date.now(),
      };
      sessionStorage.setItem('quizResult', JSON.stringify(result));
      router.push('/quiz/results');
    }
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-2xl p-4">
        <Skeleton className="h-10 w-1/4 mb-4" />
        <Skeleton className="h-[32rem] w-full" />
      </div>
    );
  }

  if (questions.length === 0) {
    return null;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mb-6 space-y-4">
        <h1 className="text-3xl font-bold font-headline text-center">{quizTitle}</h1>
        <div className="flex items-center justify-between">
          <Progress value={progress} className="w-full mr-4" />
          <div className="flex items-center space-x-2">
            <Book className="w-4 h-4 text-muted-foreground" />
            <Label htmlFor="study-mode">Study</Label>
            <Switch
              id="study-mode"
              checked={isStudyMode}
              onCheckedChange={setIsStudyMode}
              disabled={userAnswers.length > 0}
            />
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="w-full flex justify-center"
        >
          <Flashcard
            question={currentQuestion}
            onAnswer={handleAnswer}
            isStudyMode={isStudyMode}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={questions.length}
          />
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 h-10">
        <AnimatePresence>
          {showNext && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button onClick={handleNext} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                {currentQuestionIndex < questions.length - 1
                  ? 'Next Question'
                  : 'Finish Quiz'}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
