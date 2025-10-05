'use client';

import { usePathname } from 'next/navigation';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { BarChart, Clock } from 'lucide-react';
import type { QuizResult } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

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
    <SidebarMenu>
      {quizzes.map((quiz) => {
        const isActive = pathname === `/dashboard/view/${quiz.id}`;
        return (
          <SidebarMenuItem key={quiz.id}>
            <SidebarMenuButton
              href={`/dashboard/view/${quiz.id}`}
              isActive={isActive}
              className="h-auto flex-col items-start p-2"
              asChild
            >
              <div>
                <div className="flex items-center gap-2">
                    <BarChart className="h-4 w-4" />
                    <span className="flex-1 truncate font-medium">{quiz.quizTitle}</span>
                </div>
                <div className="flex items-center justify-between w-full text-xs text-muted-foreground mt-1 pl-6">
                    <span>{quiz.score}/{quiz.totalQuestions} correct</span>
                    <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{formatDistanceToNow(new Date(quiz.createdAt), { addSuffix: true })}</span>
                    </div>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
