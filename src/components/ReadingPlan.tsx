import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface ReadingPlanProps {
  onNavigate?: (book: string, chapter: number, verse?: number) => void;
}

interface DailyReading {
  date: string;
  readings: Array<{
    book: string;
    chapter: number;
    title: string;
  }>;
  completed: boolean;
}

export const ReadingPlan = ({ onNavigate }: ReadingPlanProps) => {
  const [todaysReading, setTodaysReading] = useState<DailyReading | null>(null);
  const [completedPlans, setCompletedPlans] = useLocalStorage<{[key: string]: boolean}>('reading-plans-completed', {});

  useEffect(() => {
    // Generate or fetch today's reading plan
    const today = new Date().toDateString();
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    // Simple rotation through popular books
    const books = [
      { name: "Psalms", chapters: 150, title: "Songs of Praise" },
      { name: "Proverbs", chapters: 31, title: "Wisdom Literature" },
      { name: "Matthew", chapters: 28, title: "Gospel of Matthew" },
      { name: "John", chapters: 21, title: "Gospel of John" },
      { name: "Romans", chapters: 16, title: "Paul's Letter" },
      { name: "1 Corinthians", chapters: 16, title: "Paul's Teaching" },
    ];
    
    const selectedBook = books[dayOfYear % books.length];
    const chapter = (dayOfYear % selectedBook.chapters) + 1;
    
    const reading: DailyReading = {
      date: today,
      readings: [
        {
          book: selectedBook.name,
          chapter: chapter,
          title: selectedBook.title
        }
      ],
      completed: completedPlans[today] || false
    };
    
    setTodaysReading(reading);
  }, [completedPlans]);

  const markAsCompleted = () => {
    if (todaysReading) {
      const today = new Date().toDateString();
      setCompletedPlans(prev => ({
        ...prev,
        [today]: true
      }));
      setTodaysReading(prev => prev ? { ...prev, completed: true } : null);
    }
  };

  if (!todaysReading) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground text-center">Loading today's reading plan...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/20 shadow-gentle">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-crimson text-primary">
            Today's Reading Plan
          </CardTitle>
          {todaysReading.completed && (
            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
              ✓ Completed
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {todaysReading.readings.map((reading, index) => (
            <div 
              key={index} 
              className="p-4 bg-background/30 rounded-lg cursor-pointer hover:bg-background/50 transition-all duration-200 transform-gpu hover:scale-[1.02] active:scale-[0.98] touch-manipulation"
              onClick={() => onNavigate?.(reading.book, reading.chapter)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-primary text-base">
                    {reading.book} - Chapter {reading.chapter}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {reading.title}
                  </p>
                </div>
                <div className="ml-4 text-xs text-accent font-medium">
                  Tap to read →
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {!todaysReading.completed ? (
          <Button 
            onClick={markAsCompleted}
            className="w-full bg-gradient-spiritual text-primary-foreground hover:opacity-90 transition-opacity"
          >
            Mark as Completed
          </Button>
        ) : (
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-green-700 dark:text-green-400 font-medium">
              🎉 Well done! You've completed today's reading.
            </p>
            <p className="text-sm text-green-600 dark:text-green-500 mt-1">
              Come back tomorrow for your next reading plan.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};