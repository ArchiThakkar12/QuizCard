'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  saveQuizResults,
} from '@/lib/actions';
import {
  analyzeUserPerformance,
  type AnalyzeUserPerformanceOutput,
} from '@/ai/flows/analyze-user-performance';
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
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { BarChart, BrainCircuit, Check, Home, List, Loader2, Save, X } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { useToast } from '@/hooks/use-toast';

export default function ResultsPage() {
  const [result, setResult] = useState<QuizResult | null>(null);
  const [aiAnalysis, setAiAnalysis] =
    useState<AnalyzeUserPerformanceOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(true);
  const [savedQuizId, setSavedQuizId] = useState<string | null>(null);

  const router = useRouter();
  const { toast } = useToast();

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

  useEffect(() => {
    if (result) {
      const runAnalysis = async () => {
        setIsAiLoading(true);
        try {
          const quizDataForAI = result.questions.map((q) => {
            const userAnswer = result.answers.find((a) => a.questionId === q.id);
            return {
              question: q.question,
              options: Object.values(q.options),
              correctAnswer: q.options[q.correctOption],
              userAnswer: userAnswer?.selectedOption ? q.options[userAnswer.selectedOption] : undefined,
              isCorrect: userAnswer?.isCorrect,
            };
          });
          const analysis = await analyzeUserPerformance({ quizData: quizDataForAI });
          setAiAnalysis(analysis);
        } catch (error) {
          console.error('AI performance analysis failed:', error);
          toast({
            variant: 'destructive',
            title: 'AI Analysis Failed',
            description: 'Could not generate performance insights.',
          });
        } finally {
          setIsAiLoading(false);
        }
      };
      runAnalysis();
    }
  }, [result, toast]);

  const handleSave = async () => {
    if (!result) return;
    setIsSaving(true);
    try {
      const id = await saveQuizResults(result);
      setSavedQuizId(id);
      toast({
        title: 'Quiz Saved!',
        description: 'Your quiz results have been saved to your dashboard.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'There was a problem saving your quiz.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const scorePercentage = useMemo(() => {
    if (!result) return 0;
    return (result.score / result.totalQuestions) * 100;
  }, [result]);

  if (isLoading || !result) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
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
            Here's how you did. Review your performance and save your results.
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
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            <BarChart className="mr-2 h-4 w-4" /> Dashboard
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !!savedQuizId} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {savedQuizId ? 'Saved!' : 'Save to Dashboard'}
          </Button>
        </CardFooter>
      </Card>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><BrainCircuit className="h-6 w-6 text-primary"/> AI Performance Analysis</CardTitle>
            <CardDescription>Questions to focus on for your next study session.</CardDescription>
          </CardHeader>
          <CardContent>
            {isAiLoading ? (
                 <div className="space-y-4">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                 </div>
            ) : aiAnalysis?.reviewQuestions && aiAnalysis.reviewQuestions.length > 0 ? (
                <Alert>
                    <AlertTitle className="font-bold">Recommended for Review</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                            {aiAnalysis.reviewQuestions.map((q, i) => <li key={i}>{q}</li>)}
                        </ul>
                    </AlertDescription>
                </Alert>
            ) : (
                <p className="text-sm text-muted-foreground">No specific review recommendations at this time. Great job!</p>
            )}
          </CardContent>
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
    </div>
  );
}
