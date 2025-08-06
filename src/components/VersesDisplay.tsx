import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Verse } from "@/lib/api";
import { useState } from "react";
import { Highlighter, Type, Volume2, Bookmark, Share } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VersesDisplayProps {
  verses: Verse[];
  bookName: string;
  chapterNumber: number;
}

export const VersesDisplay = ({ verses, bookName, chapterNumber }: VersesDisplayProps) => {
  const [highlightedVerses, setHighlightedVerses] = useState<Record<number, string>>({});
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [bookmarkedVerses, setBookmarkedVerses] = useState<Set<number>>(new Set());
  const { toast } = useToast();

  const highlightColors = [
    { name: 'Yellow', class: 'bg-yellow-200/50 border-yellow-300', color: 'yellow' },
    { name: 'Blue', class: 'bg-blue-200/50 border-blue-300', color: 'blue' },
    { name: 'Green', class: 'bg-green-200/50 border-green-300', color: 'green' },
    { name: 'Pink', class: 'bg-pink-200/50 border-pink-300', color: 'pink' },
  ];

  const fontSizes = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-lg', 
    xl: 'text-xl'
  };

  const handleHighlight = (verseNumber: number, color: string) => {
    setHighlightedVerses(prev => ({
      ...prev,
      [verseNumber]: prev[verseNumber] === color ? '' : color
    }));
    toast({
      title: "Verse highlighted",
      description: `${bookName} ${chapterNumber}:${verseNumber}`
    });
  };

  const handleBookmark = (verseNumber: number) => {
    setBookmarkedVerses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(verseNumber)) {
        newSet.delete(verseNumber);
        toast({ title: "Bookmark removed" });
      } else {
        newSet.add(verseNumber);
        toast({ title: "Verse bookmarked" });
      }
      return newSet;
    });
  };

  const handleShare = (verse: Verse, index: number) => {
    const text = `"${verse.text}" - ${bookName} ${chapterNumber}:${verse.verse || index + 1}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Verse copied to clipboard" });
  };

  const speakVerse = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  const getHighlightClass = (verseNumber: number) => {
    const highlight = highlightedVerses[verseNumber];
    if (!highlight) return '';
    return highlightColors.find(c => c.color === highlight)?.class || '';
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Type className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Font Size:</span>
              <div className="flex gap-1 flex-wrap">
                {Object.entries(fontSizes).map(([size, _]) => (
                  <Button
                    key={size}
                    variant={fontSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFontSize(size as any)}
                    className="h-9 min-w-[44px] px-3 text-xs touch-manipulation"
                  >
                    {size.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Highlighter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Highlight Colors:</span>
              <div className="flex gap-2 flex-wrap">
                {highlightColors.map((color) => (
                  <div
                    key={color.color}
                    className={`w-8 h-8 rounded-lg cursor-pointer border-2 ${color.class} transform-gpu will-change-transform transition-transform duration-200 hover:scale-105 active:scale-95`}
                    title={`Highlight in ${color.name}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chapter Content */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader className="pb-3 sm:pb-4 px-3 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <CardTitle className="text-lg sm:text-2xl font-crimson text-primary leading-tight">
              {bookName} - Chapter {chapterNumber}
            </CardTitle>
            <Badge variant="secondary" className="text-xs self-start sm:self-auto">
              {verses.length} verses
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 px-3 sm:px-6 pb-6">
          {verses.map((verse, index) => {
            const verseNumber = verse.verse || index + 1;
            const isHighlighted = highlightedVerses[verseNumber];
            const isBookmarked = bookmarkedVerses.has(verseNumber);
            
            return (
              <div
                key={verseNumber}
                className={`group flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all duration-200 hover:bg-accent/20 active:bg-accent/30 ${
                  isHighlighted ? getHighlightClass(verseNumber) + ' border-l-4' : ''
                }`}
              >
                <span className="verse-number flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-secondary/20 flex items-center justify-center text-xs sm:text-sm font-semibold touch-manipulation">
                  {verseNumber}
                </span>
                <div className="flex-1 min-w-0">
                  <p className={`verse-text leading-relaxed sm:leading-loose ${fontSizes[fontSize]} text-foreground selection:bg-primary/20`}>
                    {verse.text}
                  </p>
                  
                  {/* Mobile-first Verse Actions */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <div className="flex gap-1 flex-wrap">
                      {highlightColors.map((color) => (
                        <Button
                          key={color.color}
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 transform-gpu will-change-transform transition-transform duration-200 hover:scale-105 active:scale-95"
                          onClick={() => handleHighlight(verseNumber, color.color)}
                          title={`Highlight in ${color.name}`}
                        >
                          <div className={`w-4 h-4 rounded ${color.class}`} />
                        </Button>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-3 touch-manipulation"
                        onClick={() => handleBookmark(verseNumber)}
                        title="Bookmark verse"
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-primary' : ''}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-3 touch-manipulation"
                        onClick={() => speakVerse(verse.text)}
                        title="Listen to verse"
                      >
                        <Volume2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-3 touch-manipulation"
                        onClick={() => handleShare(verse, index)}
                        title="Share verse"
                      >
                        <Share className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};