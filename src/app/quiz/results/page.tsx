'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { QuizResult } from '@/lib/types';
import Confetti from 'react-confetti';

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

import { Check, Home, List, X, BrainCircuit, Repeat, Star, Award, Flag } from 'lucide-react';
import { analyzeUserPerformance, type AnalyzeUserPerformanceOutput } from '@/ai/flows/analyze-user-performance';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const motivationalQuotes = [
  "Believe you can and you're halfway there.",
  "The secret of getting ahead is getting started.",
  "It does not matter how slowly you go as long as you do not stop.",
  "The expert in anything was once a beginner.",
  "Strive for progress, not perfection."
];

export default function ResultsPage() {
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [analysis, setAnalysis] = useState<AnalyzeUserPerformanceOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [motivationalQuote, setMotivationalQuote] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState<{width: number, height: number}>({width: 0, height: 0});

  const router = useRouter();

  useEffect(() => {
    const handleResize = () => {
        setWindowSize({
            width: window.innerWidth,
            height: window.innerHeight,
        });
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  useEffect(() => {
    try {
      const storedResult = sessionStorage.getItem('quizResult');
      if (storedResult) {
        const parsedResult: QuizResult = JSON.parse(storedResult);
        setResult(parsedResult);
        
        const scorePercentage = (parsedResult.score / parsedResult.totalQuestions) * 100;
        if (scorePercentage >= 50) {
          setShowConfetti(true);
        } else {
          setMotivationalQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
        }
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
  
  const handleRetakeQuiz = () => {
    if (result) {
      const quizData = {
        title: result.quizTitle,
        questions: result.questions,
      };
      sessionStorage.setItem('quizData', JSON.stringify(quizData));
      router.push('/quiz');
    }
  };
  
  const handleAnalyzePerformance = async () => {
    if (!result) return;
    setIsAnalyzing(true);
    try {
      const quizData = result.answers.map(answer => ({
        question: answer.questionText,
        options: result.questions.find(q => q.id === answer.questionId)?.options ? Object.values(result.questions.find(q => q.id === answer.questionId)!.options) : [],
        correctAnswer: answer.correctOption,
        userAnswer: answer.selectedOption,
        isCorrect: answer.isCorrect,
      }));
      const analysisResult = await analyzeUserPerformance({ quizData });
      setAnalysis(analysisResult);
    } catch (error) {
      console.error('Error analyzing performance:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const scorePercentage = useMemo(() => {
    if (!result) return 0;
    return (result.score / result.totalQuestions) * 100;
  }, [result]);
  
  const isPass = scorePercentage >= 50;

  if (isLoading || !result) {
    return (
      <div className="container mx-auto px-4 py-8 grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-8">
              <Skeleton className="h-80 w-full" />
          </div>
          <div className="md:col-span-2 space-y-8">
              <Skeleton className="h-96 w-full" />
          </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 relative">
      {showConfetti && <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={500} />}
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 flex flex-col gap-8">
          <Card className="text-center">
            <CardHeader className="pb-2">
              {isPass ? (
                <div className="flex flex-col items-center gap-2">
                    <Star className="w-16 h-16 text-yellow-400 fill-yellow-400" />
                    <CardTitle className="font-headline text-4xl text-primary">Congratulations!</CardTitle>
                    <CardDescription className="text-lg">You passed the quiz!</CardDescription>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                    <Award className="w-16 h-16 text-muted-foreground" />
                    <CardTitle className="font-headline text-4xl">Keep Going!</CardTitle>
                    <CardDescription className="text-lg italic">"{motivationalQuote}"</CardDescription>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-around gap-4">
                <div className="relative w-48 h-48 my-4">
                    <svg className="w-full h-full" viewBox="0 0 36 36">
                        <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            className="text-gray-200 dark:text-gray-700"
                            fill="none"
                            strokeWidth="3"
                        />
                        <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            className={cn("transition-all duration-1000 ease-out", isPass ? "text-green-500" : "text-red-500")}
                            fill="none"
                            strokeWidth="3"
                            strokeDasharray={`${scorePercentage}, 100`}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold">{result.score * 10}</span>
                        <span className="text-muted-foreground">Points</span>
                    </div>
                </div>
              <div className="text-center">
                <p className="text-5xl font-bold font-headline">{scorePercentage.toFixed(0)}%</p>
                <p className="text-lg text-muted-foreground">
                  {result.score} out of {result.totalQuestions} correct
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-2 justify-center">
              <div className="flex flex-wrap gap-2 justify-center">
                <Button variant="outline" onClick={() => router.push('/')}>
                  <Home className="mr-2 h-4 w-4" /> New Quiz
                </Button>
                <Button onClick={handleRetakeQuiz}>
                  <Repeat className="mr-2 h-4 w-4" /> Retake Quiz
                </Button>
              </div>
              <Button onClick={handleAnalyzePerformance} disabled={isAnalyzing} className="mt-2" variant="secondary">
                <BrainCircuit className="mr-2 h-4 w-4" /> 
                {isAnalyzing ? 'Analyzing...' : 'Analyze Performance'}
              </Button>
            </CardFooter>
          </Card>
        </div>
        
        <div className="lg:col-span-2 flex flex-col gap-8">
          {analysis && (
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2"><BrainCircuit className="h-6 w-6 text-primary"/>Performance Analysis</CardTitle>
                <CardDescription>AI-powered insights into your performance.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold mb-2">Questions to Review</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      {analysis.reviewQuestions.map((q, i) => <li key={i}>{q}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-bold mb-2">Lowest Performance</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      {analysis.lowestCorrectRateQuestions.map((q, i) => (
                        <li key={i}>{q.question} <span className="font-semibold">({Math.round(q.percentageCorrect * 100)}% correct)</span></li>
                      ))}
                    </ul>
                  </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline"><List className="h-6 w-6 text-primary"/> Answer Review</CardTitle>
              <CardDescription>A breakdown of your answers. Flagged questions are marked for review.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[40rem]">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]">Status</TableHead>
                            <TableHead>Question</TableHead>
                            <TableHead>Your Answer</TableHead>
                            <TableHead>Correct Answer</TableHead>
                            <TableHead className="text-right w-[50px]">Review</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {result.answers.map(answer => {
                          const question = result.questions.find(q => q.id === answer.questionId);
                          return (
                            <TableRow key={answer.questionId} className={cn(!answer.isCorrect && "bg-red-500/10 dark:bg-red-900/20")}>
                                <TableCell>
                                    {answer.isCorrect ? <Check className="h-5 w-5 text-green-500"/> : <X className="h-5 w-5 text-red-500" />}
                                </TableCell>
                                <TableCell className="font-medium">{answer.questionText}</TableCell>
                                <TableCell className={cn(!answer.isCorrect && "text-red-500 font-semibold")}>
                                  {question?.options[answer.selectedOption] ?? 'N/A'}
                                </TableCell>
                                <TableCell className="text-green-500 font-semibold">
                                  {question?.options[answer.correctOption] ?? 'N_A'}
                                </TableCell>
                                <TableCell className="text-right">
                                  {answer.isFlagged && <Flag className="h-5 w-5 text-accent fill-accent" />}
                                </TableCell>
                            </TableRow>
                          )
                        })}
                    </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

    