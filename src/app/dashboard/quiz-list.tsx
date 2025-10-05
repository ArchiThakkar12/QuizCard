'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart, Clock } from 'lucide-react';
import type { QuizResult } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function QuizList({ quizzes }: { quizzes: QuizResult[] }) {
  const pathname = usePathname();

  if (quizzes.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        <p>You haven't saved any quizzes yet.</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Quizzes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {quizzes.map((quiz) => {
          const isActive = pathname === `/dashboard/view/${quiz.id}`;
          return (
            <Link
              key={quiz.id}
              href={`/dashboard/view/${quiz.id}`}
              className={cn(
                'block p-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'hover:bg-muted/50'
              )}
            >
              <div className="flex items-center gap-3">
                <BarChart className="h-5 w-5" />
                <div className="flex-1">
                  <p className="font-medium truncate">{quiz.quizTitle}</p>
                  <div className="flex items-center justify-between w-full text-xs text-muted-foreground mt-1">
                    <span>
                      {quiz.score}/{quiz.totalQuestions} correct
                    </span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatDistanceToNow(new Date(quiz.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
