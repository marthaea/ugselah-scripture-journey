import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, BookOpen, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";

interface DailyReading {
  date: string;
  readings: Array<{
    book: string;
    chapter: number;
    title: string;
  }>;
  completed: boolean;
}

export const ReadingPlan = () => {
  const [todaysReading, setTodaysReading] = useState<DailyReading | null>(null);

  useEffect(() => {
    // Generate today's reading plan
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    // Simple reading plan: cycle through popular books
    const readingCycle = [
      { book: "Psalms", chapter: (dayOfYear % 150) + 1, title: "Praise and Worship" },
      { book: "Proverbs", chapter: (dayOfYear % 31) + 1, title: "Daily Wisdom" },
      { book: "Matthew", chapter: (dayOfYear % 28) + 1, title: "Gospel Reading" },
    ];

    setTodaysReading({
      date: today.toLocaleDateString(),
      readings: readingCycle,
      completed: false
    });
  }, []);

  const markAsCompleted = () => {
    if (todaysReading) {
      setTodaysReading({ ...todaysReading, completed: true });
    }
  };

  if (!todaysReading) return null;

  return (
    <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl font-crimson text-primary">
          <Calendar className="w-5 h-5" />
          Today's Reading Plan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          {todaysReading.date}
        </div>
        
        {todaysReading.readings.map((reading, index) => (
          <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors">
            <BookOpen className="w-4 h-4 text-primary" />
            <div className="flex-1">
              <div className="font-medium">{reading.book} {reading.chapter}</div>
              <div className="text-sm text-muted-foreground">{reading.title}</div>
            </div>
            <Button variant="outline" size="sm">
              Read
            </Button>
          </div>
        ))}
        
        <div className="pt-4 border-t">
          {todaysReading.completed ? (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Today's reading completed!</span>
            </div>
          ) : (
            <Button onClick={markAsCompleted} className="w-full">
              Mark as Completed
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};