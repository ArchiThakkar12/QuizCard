'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, FileCheck2, Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { QuizQuestion } from '@/lib/types';

const EXPECTED_HEADERS = [
  'Question',
  'Option A',
  'Option B',
  'Option C',
  'Option D',
  'Correct Answer',
  'Explanation',
  'Hint',
];

export default function QuizUploader() {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const processFile = useCallback((file: File) => {
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File Type',
        description: 'Please upload a .csv file.',
      });
      return;
    }

    setIsLoading(true);
    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields;
        const requiredHeaders = ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer'];
        
        if (!headers || !requiredHeaders.every((h) => headers.includes(h))) {
          toast({
            variant: 'destructive',
            title: 'Invalid CSV Format',
            description: `File must contain headers: ${requiredHeaders.join(', ')}. 'Explanation' and 'Hint' are optional.`,
          });
          setIsLoading(false);
          setFileName(null);
          return;
        }
        
        const questions: QuizQuestion[] = results.data
          .map((row: any, index: number) => {
            const correctOption = row['Correct Answer']?.trim().toUpperCase();
            if (
              !row['Question'] ||
              !row['Option A'] ||
              !row['Option B'] ||
              !row['Option C'] ||
              !row['Option D'] ||
              !correctOption ||
              !['A', 'B', 'C', 'D'].includes(correctOption)
            ) {
              return null;
            }
            return {
              id: `q-${index}`,
              question: row['Question'].trim(),
              options: {
                A: row['Option A'].trim(),
                B: row['Option B'].trim(),
                C: row['Option C'].trim(),
                D: row['Option D'].trim(),
              },
              correctOption: correctOption,
              explanation: row['Explanation']?.trim() || undefined,
              hint: row['Hint']?.trim() || undefined,
            };
          })
          .filter((q): q is QuizQuestion => q !== null);

        if (questions.length === 0) {
          toast({
            variant: 'destructive',
            title: 'No Valid Questions',
            description: 'The CSV file does not contain any valid questions.',
          });
          setIsLoading(false);
          setFileName(null);
          return;
        }

        const quizData = {
          title: file.name.replace('.csv', ''),
          questions: questions,
        };

        sessionStorage.setItem('quizData', JSON.stringify(quizData));
        router.push('/quiz');
      },
      error: (error: any) => {
        toast({
          variant: 'destructive',
          title: 'Error Parsing File',
          description: error.message,
        });
        setIsLoading(false);
        setFileName(null);
      },
    });
  }, [router, toast]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };
  
  return (
    <Card className="w-full border-none shadow-none">
      <CardHeader>
        <CardTitle className="font-headline text-3xl text-center">Get Started</CardTitle>
        <CardDescription className="text-center text-lg">Upload a CSV file to generate your flashcards instantly.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={cn(
            'relative group border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-300',
            isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
          )}
        >
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".csv"
            onChange={handleFileChange}
            disabled={isLoading}
          />
          
          <div className="flex flex-col items-center justify-center space-y-4">
             {isLoading ? (
                <>
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    <p className="font-medium">Processing "{fileName}"...</p>
                </>
             ) : fileName ? (
                <>
                    <FileCheck2 className="w-12 h-12 text-green-500" />
                    <p className="font-medium">"{fileName}" is ready!</p>
                </>
             ) : (
                <>
                    <UploadCloud className="w-12 h-12 text-muted-foreground group-hover:text-primary transition-colors" />
                    <p className="font-medium text-muted-foreground">
                        <label htmlFor="file-upload" className="text-primary font-semibold cursor-pointer hover:underline">
                            Click to upload
                        </label> or drag and drop
                    </p>
                    <p className="text-sm text-muted-foreground">CSV files only</p>
                </>
             )}
          </div>
        </div>

        <Card className="bg-secondary">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-headline"><AlertTriangle className="w-5 h-5 text-accent" />CSV File Format</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm mb-4">Your CSV file must include the following headers (Explanation and Hint are optional):</p>
                <code className="font-code text-sm p-4 bg-background rounded-md block overflow-x-auto">
                Question,Option A,Option B,Option C,Option D,Correct Answer,Explanation,Hint
                <br />
                What is 2 + 2?,3,4,5,6,B,"The sum of 2 and 2 is 4.","It's an even number."
                </code>
            </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
