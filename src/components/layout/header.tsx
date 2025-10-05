'use client';

import Link from 'next/link';
import { BookOpenCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <BookOpenCheck className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline text-xl">QuizCard</span>
          </Link>
        </div>

        <nav className="flex items-center space-x-2">
          <Button
            variant="ghost"
            asChild
            className={cn(pathname === '/' && 'bg-accent text-accent-foreground')}
          >
            <Link href="/">New Quiz</Link>
          </Button>
          <Button
            variant="ghost"
            asChild
            className={cn(
              pathname.startsWith('/dashboard') &&
                'bg-accent text-accent-foreground'
            )}
          >
            <Link href="/dashboard">Dashboard</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
