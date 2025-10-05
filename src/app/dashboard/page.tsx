import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { ListChecks } from 'lucide-react';

export default async function DashboardPage() {
  return (
    <div className="flex items-center justify-center h-full">
      <Card className="w-full max-w-md text-center border-dashed">
        <CardHeader className="p-10">
          <div className="mx-auto bg-secondary p-4 rounded-full mb-4">
            <ListChecks className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="font-headline text-2xl">
            No Saved Quizzes
          </CardTitle>
          <CardDescription>
            This feature is not enabled. Quizzes are only stored in memory for the current session.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
