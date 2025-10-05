'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { QuizResult } from '@/lib/types';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

import { Check, Home, List, X } from 'lucide-react';

export default function ResultsPage() {
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    try {
      const storedResult = sessionStorage.getItem('quizResult');
      if (storedResult) {
        const parsedResult = JSON.parse(storedResult);
        setResult(parsedResult);
      } else {
        router.replace('/');
      }
    } catch (error) {
      console.error('Failed to parse quiz result from session storage', error);
      router.replace('/');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const scorePercentage = useMemo(() => {
    if (!result) return 0;
    return (result.score / result.totalQuestions) * 100;
  }, [result]);

  if (isLoading || !result) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Quiz Results: {result.quizTitle}</CardTitle>
          <CardDescription>
            Here's how you did. Review your performance.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row items-center justify-around gap-8">
            <div className="relative w-48 h-48">
                 <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        className="text-gray-200 dark:text-gray-700"
                        fill="none"
                        strokeWidth="3"
                    />
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        className="text-primary"
                        fill="none"
                        strokeWidth="3"
                        strokeDasharray={`${scorePercentage}, 100`}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold">{result.score}/{result.totalQuestions}</span>
                    <span className="text-muted-foreground">Correct</span>
                </div>
            </div>
          <div className="text-center md:text-left">
            <p className="text-5xl font-bold font-headline">{scorePercentage.toFixed(0)}%</p>
            <p className="text-lg text-muted-foreground">You've aced it!</p>
          </div>
        </CardContent>
        <CardFooter className="flex-wrap gap-2 justify-center md:justify-end">
          <Button variant="outline" onClick={() => router.push('/')}>
            <Home className="mr-2 h-4 w-4" /> New Quiz
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><List className="h-6 w-6 text-primary"/> Answer Details</CardTitle>
          <CardDescription>A breakdown of your answers.</CardDescription>
        </CardHeader>
        <CardContent className="max-h-96 overflow-y-auto">
          <Table>
              <TableHeader>
                  <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Question</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                  {result.answers.map(answer => (
                      <TableRow key={answer.questionId}>
                          <TableCell>
                              {answer.isCorrect ? <Check className="h-5 w-5 text-green-500"/> : <X className="h-5 w-5 text-red-500" />}
                          </TableCell>
                          <TableCell>{answer.questionText}</TableCell>
                      </TableRow>
                  ))}
              </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
