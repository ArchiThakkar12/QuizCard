'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle } from 'lucide-react';
import type { QuizQuestion } from '@/lib/types';
import { cn } from '@/lib/utils';

type FlashcardProps = {
  question: QuizQuestion;
  onAnswer: (selectedOption: string) => void;
  isStudyMode: boolean;
  questionNumber: number;
  totalQuestions: number;
};

export function Flashcard({
  question,
  onAnswer,
  isStudyMode,
  questionNumber,
  totalQuestions,
}: FlashcardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleOptionClick = (option: string) => {
    if (selectedOption) return;
    setSelectedOption(option);
    onAnswer(option);
    setIsFlipped(true);
  };

  const isCorrect = selectedOption === question.correctOption;

  const optionKeys = Object.keys(question.options);

  return (
    <div className="w-full max-w-2xl perspective-1000">
      <motion.div
        className="relative w-full h-[28rem] md:h-[32rem] transition-transform duration-700 preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full backface-hidden">
          <Card className="w-full h-full flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="font-headline text-xl md:text-2xl leading-tight">
                  {question.question}
                </CardTitle>
                <div className="text-sm font-medium text-muted-foreground">
                  {questionNumber}/{totalQuestions}
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              {optionKeys.map((key) => (
                <Button
                  key={key}
                  variant="outline"
                  size="lg"
                  className={cn(
                    'h-full text-base whitespace-normal justify-center p-4 items-center text-center',
                    isStudyMode &&
                      key === question.correctOption &&
                      'border-green-500 border-2'
                  )}
                  onClick={() => handleOptionClick(key)}
                >
                  <span className="font-bold mr-3">{key}.</span>
                  <span className="text-center flex-1">{question.options[key]}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Back of the card */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180">
          <Card
            className={cn(
              'w-full h-full flex flex-col items-center justify-center p-6',
              isCorrect
                ? 'bg-green-100 dark:bg-green-900/50'
                : 'bg-red-100 dark:bg-red-900/50'
            )}
          >
            <CardContent className="text-center">
              <AnimatePresence>
                {isFlipped && (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: 'spring' }}
                  >
                    {isCorrect ? (
                      <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                    ) : (
                      <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
                    )}
                    <h2 className="text-3xl font-bold font-headline mb-2">
                      {isCorrect ? 'Correct!' : 'Incorrect'}
                    </h2>
                    {!isCorrect && (
                      <p className="text-lg mb-4">
                        The correct answer was{' '}
                        <span className="font-bold">
                          {question.correctOption}.{' '}
                          {question.options[question.correctOption]}
                        </span>
                      </p>
                    )}
                    {question.explanation && (
                      <div className="mt-4 text-left p-4 bg-background/50 rounded-lg">
                        <h3 className="font-bold mb-2 text-lg">Explanation</h3>
                        <p className="text-sm">{question.explanation}</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}
