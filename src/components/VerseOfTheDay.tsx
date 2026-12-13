import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { bibleApi, RandomVerse } from "@/lib/api";
import { HandLoader } from "./HandLoader";
import { VerseCard } from "./VerseCard";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useEffect, useState } from "react";
import { ImageIcon, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
  const [showCard, setShowCard] = useState(false);
  const { toast } = useToast();
  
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

  const handleShare = async () => {
    const shareData = {
      title: 'Verse of the Day - SCRIPTURE',
      text: `"${displayVerse?.text}" - ${displayVerse?.reference}`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.text);
        toast({
          title: "Copied!",
          description: "Verse copied to clipboard",
        });
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        await navigator.clipboard.writeText(shareData.text || '');
        toast({
          title: "Copied!",
          description: "Verse copied to clipboard",
        });
      }
    }
  };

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
            We couldn't reach the Bible service just now. Today's verse will show once you're back online.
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
        
        {/* Action Buttons */}
        <div className="flex justify-center gap-2 pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="text-secondary-foreground/80 hover:text-secondary-foreground hover:bg-secondary-foreground/10"
          >
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
          
          <Dialog open={showCard} onOpenChange={setShowCard}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-secondary-foreground/80 hover:text-secondary-foreground hover:bg-secondary-foreground/10"
              >
                <ImageIcon className="h-4 w-4 mr-1" />
                Create Card
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg p-0 border-none bg-transparent">
              {displayVerse && (
                <VerseCard
                  verse={displayVerse.text}
                  reference={displayVerse.reference}
                  onClose={() => setShowCard(false)}
                />
              )}
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
};
