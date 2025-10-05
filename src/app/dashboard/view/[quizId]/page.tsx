import { notFound } from 'next/navigation';
import { getQuiz } from '@/lib/actions';
import {
  analyzeUserPerformance,
  type AnalyzeUserPerformanceOutput,
} from '@/ai/flows/analyze-user-performance';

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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { BarChart, BrainCircuit, Check, Home, List, X } from 'lucide-react';
import { format } from 'date-fns';

type Props = {
  params: { quizId: string };
};

export default async function ViewQuizPage({ params }: Props) {
  const result = await getQuiz(params.quizId);

  if (!result) {
    notFound();
  }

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
  
  let aiAnalysis: AnalyzeUserPerformanceOutput | null = null;
  try {
    aiAnalysis = await analyzeUserPerformance({ quizData: quizDataForAI });
  } catch (e) {
    console.error("AI analysis failed for saved quiz", e);
  }
  
  const scorePercentage = (result.score / result.totalQuestions) * 100;

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Quiz Results: {result.quizTitle}</CardTitle>
          <CardDescription>
            Completed on {format(new Date(result.createdAt), "MMMM d, yyyy 'at' h:mm a")}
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
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><BrainCircuit className="h-6 w-6 text-primary"/> AI Performance Analysis</CardTitle>
            <CardDescription>Questions to focus on for your next study session.</CardDescription>
          </CardHeader>
          <CardContent>
            {aiAnalysis?.reviewQuestions && aiAnalysis.reviewQuestions.length > 0 ? (
                <Alert>
                    <AlertTitle className="font-bold">Recommended for Review</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                            {aiAnalysis.reviewQuestions.map((q, i) => <li key={i}>{q}</li>)}
                        </ul>
                    </AlertDescription>
                </Alert>
            ) : (
                <p className="text-sm text-muted-foreground">No specific review recommendations from this session.</p>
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
