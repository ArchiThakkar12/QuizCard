import { getQuizzes } from '@/lib/actions';
import QuizList from './quiz-list';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { ListChecks } from 'lucide-react';

export default async function DashboardPage() {
  const quizzes = await getQuizzes();

  if (quizzes.length > 0) {
    return <QuizList quizzes={quizzes} />;
  }
  
  return (
    <div className="flex items-center justify-center h-full">
      <Card className="w-full max-w-md text-center border-dashed">
        <CardHeader className="p-10">
          <div className="mx-auto bg-secondary p-4 rounded-full mb-4">
            <ListChecks className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="font-headline text-2xl">
            No Quizzes Yet
          </CardTitle>
          <CardDescription>
            You have not saved any quiz results. Once you complete a quiz, you can save it to view your performance here.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
