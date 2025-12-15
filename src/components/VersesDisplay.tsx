import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Bookmark, BookmarkCheck, Volume2, Share2, Palette, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Verse } from "@/lib/api";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { VerseCard } from "./VerseCard";

interface VersesDisplayProps {
  verses: Verse[];
  bookName: string;
  chapterNumber: number;
}

export const VersesDisplay = ({ verses, bookName, chapterNumber }: VersesDisplayProps) => {
  const { toast } = useToast();
  const [highlightedVerses, setHighlightedVerses] = useState<{ [key: number]: string }>({});
  const [fontSize, setFontSize] = useState(18);
  const [bookmarkedVerses, setBookmarkedVerses] = useLocalStorage<{[key: string]: number[]}>('scripture-bookmarks', {});
  const [readingHistory, setReadingHistory] = useLocalStorage<{bookName: string, chapter: number, timestamp: number}[]>('scripture-history', []);
  const [readingStreakHistory, setReadingStreakHistory] = useLocalStorage<{date: string, chaptersRead: number}[]>('reading-history-streak', []);
  
  const chapterKey = `${bookName}-${chapterNumber}`;
  const currentBookmarks = bookmarkedVerses[chapterKey] || [];

  // Save to reading history and update streak when component mounts
  useEffect(() => {
    const newEntry = { bookName, chapter: chapterNumber, timestamp: Date.now() };
    setReadingHistory(prev => {
      const filtered = prev.filter(entry => !(entry.bookName === bookName && entry.chapter === chapterNumber));
      return [newEntry, ...filtered].slice(0, 50); // Keep last 50 entries
    });

    // Update reading streak
    const today = new Date().toISOString().split('T')[0];
    setReadingStreakHistory(prev => {
      const existingToday = prev.find(day => day.date === today);
      if (existingToday) {
        return prev.map(day => 
          day.date === today 
            ? { ...day, chaptersRead: day.chaptersRead + 1 }
            : day
        );
      } else {
        return [...prev, { date: today, chaptersRead: 1 }];
      }
    });
  }, [bookName, chapterNumber, setReadingHistory, setReadingStreakHistory]);

  const highlightColors = [
    { name: 'Yellow', class: 'bg-yellow-200/70 dark:bg-yellow-900/30', color: 'yellow' },
    { name: 'Blue', class: 'bg-blue-200/70 dark:bg-blue-900/30', color: 'blue' },
    { name: 'Green', class: 'bg-green-200/70 dark:bg-green-900/30', color: 'green' },
    { name: 'Pink', class: 'bg-pink-200/70 dark:bg-pink-900/30', color: 'pink' },
  ];

  const handleHighlight = (verseNumber: number, color: string) => {
    setHighlightedVerses(prev => ({
      ...prev,
      [verseNumber]: prev[verseNumber] === color ? '' : color
    }));
    
    toast({
      title: highlightedVerses[verseNumber] === color ? "Highlight removed" : "Verse highlighted",
      description: `${bookName} ${chapterNumber}:${verseNumber}`,
    });
  };

  const handleBookmark = (verseNumber: number) => {
    const isCurrentlyBookmarked = currentBookmarks.includes(verseNumber);
    
    setBookmarkedVerses(prev => ({
      ...prev,
      [chapterKey]: isCurrentlyBookmarked
        ? currentBookmarks.filter(v => v !== verseNumber)
        : [...currentBookmarks, verseNumber]
    }));
    
    toast({
      title: isCurrentlyBookmarked ? "Bookmark removed" : "Verse bookmarked",
      description: `${bookName} ${chapterNumber}:${verseNumber}`,
    });
  };

  const handleShare = (verse: Verse, index: number) => {
    const verseNumber = verse.verse || index + 1;
    const text = `"${verse.text}" - ${bookName} ${chapterNumber}:${verseNumber}`;
    
    if (navigator.share) {
      navigator.share({
        title: `${bookName} ${chapterNumber}:${verseNumber}`,
        text: text,
      });
    } else {
      navigator.clipboard.writeText(text);
      toast({
        title: "Verse copied to clipboard",
        description: `${bookName} ${chapterNumber}:${verseNumber}`,
      });
    }
  };

  const speakVerse = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    } else {
      toast({
        title: "Speech not supported",
        description: "Your browser doesn't support text-to-speech",
      });
    }
  };

  const getHighlightClass = (verseNumber: number) => {
    const color = highlightedVerses[verseNumber];
    if (!color) return '';
    
    const colorConfig = highlightColors.find(c => c.color === color);
    return colorConfig ? colorConfig.class : '';
  };

  return (
    <div className="space-y-6 w-full max-w-full">
      {/* Reading Controls */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <div className="p-3 sm:p-4">
          <div className="space-y-4">
            {/* Font Size Control */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm font-medium text-foreground whitespace-nowrap">Font Size:</span>
                <span className="text-xs text-muted-foreground">{fontSize}px</span>
              </div>
              <div className="flex-1 max-w-xs">
                <Slider
                  value={[fontSize]}
                  onValueChange={(value) => setFontSize(value[0])}
                  max={24}
                  min={14}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>

            {/* Highlight Colors */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Highlight:</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {highlightColors.map((color) => (
                  <div
                    key={color.color}
                    className={`w-8 h-8 rounded-lg cursor-pointer border-2 border-border/30 ${color.class} transform-gpu transition-transform duration-200 hover:scale-110 active:scale-95 touch-manipulation`}
                    title={`Highlight in ${color.name}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Chapter Header & Content */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <div className="px-3 sm:px-6 py-4 border-b border-border/20">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-crimson text-primary">
            {bookName} - Chapter {chapterNumber}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {verses.length} verses
          </p>
        </div>
        
        <div className="p-3 sm:p-6 space-y-1">
          {verses.map((verse, index) => {
            const verseNumber = verse.verse || index + 1;
            const isHighlighted = highlightedVerses[verseNumber];
            const isBookmarked = currentBookmarks.includes(verseNumber);
            
            return (
              <div
                key={verseNumber}
                className={`group flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all duration-200 hover:bg-background/50 transform-gpu ${
                  isHighlighted ? `${getHighlightClass(verseNumber)} border-l-4 border-primary/50` : ''
                }`}
              >
                {/* Verse Number */}
                <div className="flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                  <span className="verse-number text-xs sm:text-sm font-semibold text-primary">
                    {verseNumber}
                  </span>
                </div>

                {/* Verse Content */}
                <div className="flex-1 min-w-0">
                  <p 
                    className="verse-text leading-relaxed text-foreground selection:bg-primary/20 break-words"
                    style={{ fontSize: `${fontSize}px`, lineHeight: fontSize > 18 ? '1.6' : '1.5' }}
                  >
                    {verse.text}
                  </p>
                  
                  {/* Verse Actions - Always visible on mobile, hover on desktop */}
                  <div className="flex items-center gap-1 mt-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                    {/* Highlight Buttons */}
                    <div className="flex gap-1 mr-2">
                      {highlightColors.map((color) => (
                        <Button
                          key={color.color}
                          variant="ghost"
                          size="sm"
                          onClick={() => handleHighlight(verseNumber, color.color)}
                          className="h-8 w-8 p-0 hover:bg-accent/20 transform-gpu transition-transform duration-200 hover:scale-105 active:scale-95 touch-manipulation"
                          title={`Highlight in ${color.name}`}
                        >
                          <div className={`w-4 h-4 rounded border ${color.class}`} />
                        </Button>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleBookmark(verseNumber)}
                      className="h-8 w-8 p-0 hover:bg-accent/20 touch-manipulation"
                      title={isBookmarked ? "Remove bookmark" : "Bookmark verse"}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4 text-accent" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakVerse(verse.text)}
                      className="h-8 w-8 p-0 hover:bg-accent/20 touch-manipulation"
                      title="Listen to verse"
                    >
                      <Volume2 className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleShare(verse, index)}
                      className="h-8 w-8 p-0 hover:bg-accent/20 touch-manipulation"
                      title="Share verse"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>

                    {/* Verse Card Button */}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-accent/20 touch-manipulation"
                          title="Create verse card"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg p-0 border-none bg-transparent">
                        <VerseCard
                          verse={verse.text}
                          reference={`${bookName} ${chapterNumber}:${verseNumber}`}
                          onBookmark={() => handleBookmark(verseNumber)}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};