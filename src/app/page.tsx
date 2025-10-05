import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import QuizUploader from '@/components/quiz-uploader';
import { Card, CardContent } from '@/components/ui/card';
import { FileUp, BrainCircuit, Star } from 'lucide-react';

export default function HomePage() {
  const featureImage1 = PlaceHolderImages.find(img => img.id === 'home-feature-1');
  const featureImage2 = PlaceHolderImages.find(img => img.id === 'home-feature-2');

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <section className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary mb-4">
          QuizCard: Master Your Knowledge
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
          Turn your study materials into interactive quizzes. Upload a CSV, and start learning in a fun, effective way.
        </p>
      </section>

      <section className="mb-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold font-headline">How It Works</h2>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-secondary rounded-full">
                <FileUp className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">1. Upload Your CSV</h3>
                <p className="text-muted-foreground">
                  Easily upload a CSV file with your questions and answers. We'll handle the rest.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-secondary rounded-full">
                <BrainCircuit className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">2. Take the Quiz</h3>
                <p className="text-muted-foreground">
                  Engage with your material through our interactive flashcard-style quizzes.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-secondary rounded-full">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">3. Review & Master</h3>
                <p className="text-muted-foreground">
                  Get instant feedback and review your results to solidify your knowledge.
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {featureImage1 && (
                <Image
                    src={featureImage1.imageUrl}
                    alt={featureImage1.description}
                    width={600}
                    height={400}
                    className="rounded-lg shadow-md transform -rotate-3 hover:rotate-0 hover:scale-105 transition-transform"
                    data-ai-hint={featureImage1.imageHint}
                />
            )}
            {featureImage2 && (
                <Image
                    src={featureImage2.imageUrl}
                    alt={featureImage2.description}
                    width={600}
                    height={400}
                    className="rounded-lg shadow-md transform rotate-3 hover:rotate-0 hover:scale-105 transition-transform mt-8"
                    data-ai-hint={featureImage2.imageHint}
                />
            )}
          </div>
        </div>
      </section>
      
      <section>
        <Card className="w-full max-w-3xl mx-auto shadow-lg">
          <CardContent className="p-0">
             <QuizUploader />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
