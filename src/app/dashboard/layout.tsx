import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
} from '@/components/ui/sidebar';
import QuizList from './quiz-list';
import { getQuizzes } from '@/lib/actions';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const quizzes = await getQuizzes();

  return (
    <SidebarProvider>
      <div className="flex flex-1">
        <Sidebar>
          <SidebarHeader>
            <h2 className="text-lg font-semibold font-headline px-2">
              My Quizzes
            </h2>
          </SidebarHeader>
          <SidebarContent>
            <QuizList quizzes={quizzes} />
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="p-4 md:p-6 h-full">{children}</div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
