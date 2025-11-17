import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { bibleApi, RandomVerse } from "@/lib/api";
import { HandLoader } from "./HandLoader";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useEffect } from "react";

interface VerseOfTheDayProps {
  version: string;
}

interface DailyVerse {
  verse: RandomVerse;
  date: string;
}

export const VerseOfTheDay = ({ version }: VerseOfTheDayProps) => {
  const today = new Date().toDateString();
  const [dailyVerse, setDailyVerse] = useLocalStorage<DailyVerse | null>('daily-verse', null);
  
  const { data: verse, isLoading, error } = useQuery<RandomVerse>({
    queryKey: ['randomVerse', version, today],
    queryFn: () => bibleApi.getRandomVerse(version),
    staleTime: Infinity, // Never refetch once loaded
    enabled: !dailyVerse || dailyVerse.date !== today,
  });

  useEffect(() => {
    if (verse && (!dailyVerse || dailyVerse.date !== today)) {
      setDailyVerse({ verse, date: today });
    }
  }, [verse, dailyVerse, today, setDailyVerse]);

  const displayVerse = dailyVerse?.date === today ? dailyVerse.verse : verse;

  if (isLoading) {
    return <HandLoader message="Loading verse of the day..." />;
  }

  if (error && !displayVerse) {
    return (
      <Card className="border-0 shadow-elevated bg-secondary dark:bg-secondary text-secondary-foreground">
        <CardHeader>
          <CardTitle className="text-center font-crimson text-xl">
            Verse of the Day
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center opacity-80">
            Error loading verse of the day
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-elevated bg-secondary dark:bg-secondary text-secondary-foreground">
      <CardHeader>
        <CardTitle className="text-center font-crimson text-xl">
          Verse of the Day
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <blockquote className="text-lg font-crimson italic leading-relaxed px-4">
          "{displayVerse?.text}"
        </blockquote>
        <cite className="text-sm font-medium opacity-90">
          {displayVerse?.reference}
        </cite>
      </CardContent>
    </Card>
  );
};