import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { bibleApi, RandomVerse } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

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
    return (
      <Card className="border-0 shadow-elevated bg-gradient-spiritual text-primary-foreground">
        <CardHeader>
          <CardTitle className="text-center font-crimson text-xl">
            Verso do Dia
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full bg-primary-foreground/20" />
          <Skeleton className="h-4 w-1/2 mx-auto bg-primary-foreground/20" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-elevated bg-gradient-spiritual text-primary-foreground">
        <CardHeader>
          <CardTitle className="text-center font-crimson text-xl">
            Verso do Dia
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-primary-foreground/80">
            Erro ao carregar o verso do dia
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-elevated bg-gradient-spiritual text-primary-foreground">
      <CardHeader>
        <CardTitle className="text-center font-crimson text-xl">
          Verso do Dia
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <blockquote className="text-lg font-crimson italic leading-relaxed px-4">
          "{verse?.text}"
        </blockquote>
        <cite className="text-sm font-medium opacity-90">
          {verse?.book.name} {verse?.chapter}:{verse?.number}
        </cite>
      </CardContent>
    </Card>
  );
};