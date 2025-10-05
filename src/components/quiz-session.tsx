'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Flashcard } from '@/components/flashcard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ArrowRight, Book, Flag, Grid3x3 } from 'lucide-react';
import type { QuizQuestion, UserAnswer, QuizResult } from '@/lib/types';
import { Skeleton } from './ui/skeleton';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

export default function QuizSession() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showNext, setShowNext] = useState(false);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());

  const router = useRouter();

  useEffect(() => {
    try {
      const storedData = sessionStorage.getItem('quizData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        
        // Reset state for retake
        setQuestions(parsedData.questions);
        setQuizTitle(parsedData.title);
        setCurrentQuestionIndex(0);
        setUserAnswers([]);
        setShowNext(false);
        setFlaggedQuestions(new Set());
      } else {
        router.replace('/');
      }
    } catch (error) {
      console.error('Failed to parse quiz data from session storage', error);
      router.replace('/');
    } finally {
      setIsLoading(false);
    }
  }, []); // Changed to only run on mount, with full state reset for retakes.

  const handleAnswer = (selectedOption: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    
    // Only add the answer once
    if (userAnswers.find(a => a.questionId === currentQuestion.id)) return;

    const isCorrect = selectedOption === currentQuestion.correctOption;

    setUserAnswers([
      ...userAnswers,
      {
        questionId: currentQuestion.id,
        questionText: currentQuestion.question,
        selectedOption,
        correctOption: currentQuestion.correctOption,
        isCorrect,
        isFlagged: flaggedQuestions.has(currentQuestion.id),
      },
    ]);

    setTimeout(() => setShowNext(true), 1200); // Wait for feedback
  };

  const handleNext = () => {
    setShowNext(false);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // End of quiz
      const finalAnswers = questions.map(q => {
        // Update flagged status from the final state
        const userAnswer = userAnswers.find(a => a.questionId === q.id);
        if (userAnswer) {
            userAnswer.isFlagged = flaggedQuestions.has(q.id);
            return userAnswer;
        }
        return {
            questionId: q.id,
            questionText: q.question,
            selectedOption: '', // not answered
            correctOption: q.correctOption,
            isCorrect: false,
            isFlagged: flaggedQuestions.has(q.id),
        };
      });
      
      const score = finalAnswers.filter((a) => a.isCorrect).length;
      
      const result: QuizResult = {
        quizTitle,
        questions,
        answers: finalAnswers,
        score,
        totalQuestions: questions.length,
        createdAt: Date.now(),
      };
      sessionStorage.setItem('quizResult', JSON.stringify(result));
      router.push('/quiz/results');
    }
  };
  
  const handleJumpToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
    // Don't show next button when jumping
    const question = questions[index];
    const hasAnswered = userAnswers.some(a => a.questionId === question.id);
    setShowNext(hasAnswered); 
  }
  
  const handleToggleFlag = () => {
    const newFlaggedQuestions = new Set(flaggedQuestions);
    const questionId = questions[currentQuestionIndex].id;
    if (newFlaggedQuestions.has(questionId)) {
        newFlaggedQuestions.delete(questionId);
    } else {
        newFlaggedQuestions.add(questionId);
    }
    setFlaggedQuestions(newFlaggedQuestions);
  }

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
  const progress = ((userAnswers.length) / questions.length) * 100;
  
  const hasAnsweredCurrent = userAnswers.some(a => a.questionId === currentQuestion.id);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]">
      <div className="w-full max-w-2xl mb-6 space-y-4">
        <h1 className="text-3xl font-bold font-headline text-center">{quizTitle}</h1>
        <div className="flex items-center justify-between gap-4">
          <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" size="sm">
                    <Grid3x3 className="mr-2 h-4 w-4" />
                    Questions
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Questions</SheetTitle>
                </SheetHeader>
                <div className="grid grid-cols-5 gap-2 py-4">
                    {questions.map((q, i) => {
                        const answer = userAnswers.find(a => a.questionId === q.id);
                        const isAnswered = !!answer;
                        return (
                            <Button
                                key={q.id}
                                variant="outline"
                                size="icon"
                                className={cn(
                                    "relative",
                                    i === currentQuestionIndex && "border-primary border-2",
                                    isAnswered && (answer.isCorrect ? "bg-green-200 hover:bg-green-300" : "bg-red-200 hover:bg-red-300")
                                )}
                                onClick={() => handleJumpToQuestion(i)}
                            >
                                {i + 1}
                                {flaggedQuestions.has(q.id) && <Flag className="absolute top-0 right-0 h-3 w-3 text-accent fill-accent" />}
                            </Button>
                        )
                    })}
                </div>
            </SheetContent>
          </Sheet>
          <Progress value={progress} className="w-full" />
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
            isFlagged={flaggedQuestions.has(currentQuestion.id)}
            onFlag={handleToggleFlag}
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
