import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { Search, ArrowRight } from "lucide-react";

interface QuickNavigationProps {
  onNavigate: (book: string, chapter: number, verse?: number) => void;
  currentBook?: string;
  currentChapter?: number;
}

export const QuickNavigation = ({ onNavigate, currentBook, currentChapter }: QuickNavigationProps) => {
  const [reference, setReference] = useState('');

  const parseReference = (ref: string) => {
    // Parse references like "John 3:16" or "Genesis 1:1-3"
    const match = ref.match(/^(\d?\s*\w+)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/i);
    if (match) {
      const [, book, chapter, verse] = match;
      return { book: book.trim(), chapter: parseInt(chapter), verse: verse ? parseInt(verse) : undefined };
    }
    return null;
  };

  const handleGo = () => {
    const parsed = parseReference(reference);
    if (parsed) {
      onNavigate(parsed.book, parsed.chapter, parsed.verse);
      setReference('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGo();
    }
  };

  return (
    <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Go to verse (e.g., John 3:16)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button onClick={handleGo} size="sm">
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
        
        {currentBook && currentChapter && (
          <div className="mt-3 text-sm text-muted-foreground">
            Currently reading: <span className="font-medium">{currentBook} {currentChapter}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};