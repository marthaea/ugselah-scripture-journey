import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { bibleApi, RandomVerse } from "@/lib/api";
import { HandLoader } from "./HandLoader";

interface VerseOfTheDayProps {
  version: string;
}

export const VerseOfTheDay = ({ version }: VerseOfTheDayProps) => {
  const { data: verse, isLoading, error } = useQuery<RandomVerse>({
    queryKey: ['randomVerse', version],
    queryFn: () => bibleApi.getRandomVerse(version),
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  if (isLoading) {
    return <HandLoader message="Loading verse of the day..." />;
  }

  if (error) {
    return (
      <Card className="border-0 shadow-elevated bg-gradient-spiritual text-primary-foreground">
        <CardHeader>
          <CardTitle className="text-center font-crimson text-xl">
            Verse of the Day
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-primary-foreground/80">
            Error loading verse of the day
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-elevated bg-gradient-spiritual text-primary-foreground">
      <CardHeader>
        <CardTitle className="text-center font-crimson text-xl">
          Verse of the Day
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <blockquote className="text-lg font-crimson italic leading-relaxed px-4">
          "{verse?.text}"
        </blockquote>
        <cite className="text-sm font-medium opacity-90">
          {verse?.reference}
        </cite>
      </CardContent>
    </Card>
  );
};