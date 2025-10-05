'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Lightbulb, HelpCircle, Flag } from 'lucide-react';
import type { QuizQuestion } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type FlashcardProps = {
  question: QuizQuestion;
  onAnswer: (selectedOption: string) => void;
  isStudyMode: boolean;
  questionNumber: number;
  totalQuestions: number;
  isFlagged: boolean;
  onFlag: () => void;
};

export function Flashcard({
  question,
  onAnswer,
  isStudyMode,
  questionNumber,
  totalQuestions,
  isFlagged,
  onFlag,
}: FlashcardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const { toast } = useToast();

  const handleOptionClick = (option: string) => {
    if (selectedOption) return;

    setSelectedOption(option);
    onAnswer(option);

    if (option !== question.correctOption) {
      if (question.explanation) {
        toast({
          variant: 'destructive',
          title: 'Not quite...',
          description: question.explanation,
        });
      }
    }
  };

  const handleShowHint = () => {
    if (question.hint) {
      toast({
        title: 'Hint',
        description: question.hint,
      });
    } else {
      toast({
        title: 'No hint available',
        description: 'Sorry, there is no hint for this question.',
      });
    }
  };

  const handleShowAnswer = () => {
    setShowAnswer(true);
  };

  const isCorrect = selectedOption === question.correctOption;
  const optionKeys = Object.keys(question.options);

  return (
    <div className="w-full max-w-2xl">
      <Card className="w-full h-full flex flex-col">
        <CardHeader>
          <div className="flex justify-between items-start gap-4">
            <CardTitle className="font-headline text-xl md:text-2xl leading-tight">
              {question.question}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={onFlag} className="w-8 h-8">
                 <Flag className={cn("h-5 w-5", isFlagged ? "text-accent fill-accent" : "text-muted-foreground")} />
              </Button>
              <div className="text-sm font-medium text-muted-foreground shrink-0">
                {questionNumber}/{totalQuestions}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {optionKeys.map((key) => {
              const isSelected = selectedOption === key;
              const isIncorrectSelection = selectedOption !== null && selectedOption !== question.correctOption && isSelected;
              const isCorrectSelection = selectedOption !== null && selectedOption === question.correctOption && isSelected;
              const shouldReveal = showAnswer && key === question.correctOption;

              return (
                <Button
                  key={key}
                  variant="outline"
                  size="lg"
                  className={cn(
                    'h-full text-base whitespace-normal justify-center p-4 items-center text-center transition-all duration-300',
                    isCorrectSelection && 'bg-green-500 hover:bg-green-600 text-white border-green-500',
                    isIncorrectSelection && 'bg-red-500 hover:bg-red-600 text-white border-red-500',
                    shouldReveal && !isSelected && 'bg-yellow-400 border-yellow-500 text-black',
                    isStudyMode && key === question.correctOption && !isSelected && 'border-blue-500 border-2'
                  )}
                  onClick={() => handleOptionClick(key)}
                  disabled={selectedOption !== null}
                >
                  <span className="font-bold mr-3">{key}.</span>
                  <span className="text-center flex-1">{question.options[key]}</span>
                  {isCorrectSelection && <CheckCircle className="ml-2 w-5 h-5" />}
                  {isIncorrectSelection && <XCircle className="ml-2 w-5 h-5" />}
                </Button>
              );
            })}
          </div>
          <div className="flex justify-center gap-2 mt-4">
            <Button variant="ghost" size="sm" onClick={handleShowHint}>
              <Lightbulb className="mr-2 h-4 w-4" /> Show Hint
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShowAnswer} disabled={showAnswer || selectedOption !== null}>
              <HelpCircle className="mr-2 h-4 w-4" /> Show Answer
            </Button>
          </div>
          {selectedOption && question.explanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-left p-4 bg-secondary rounded-lg"
            >
              <h3 className="font-bold mb-2 text-lg">Explanation</h3>
              <p className="text-sm">{question.explanation}</p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
