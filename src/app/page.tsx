import QuizUploader from '@/components/quiz-uploader';

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 flex-1 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        <QuizUploader />
      </div>
    </div>
  );
}
