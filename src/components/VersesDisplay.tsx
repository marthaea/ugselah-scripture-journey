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
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Type className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Font Size:</span>
              <div className="flex gap-1">
                {Object.entries(fontSizes).map(([size, _]) => (
                  <Button
                    key={size}
                    variant={fontSize === size ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFontSize(size as any)}
                    className="h-8 w-12 p-0 text-xs"
                  >
                    {size.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Highlighter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Highlight:</span>
              <div className="flex gap-1">
                {highlightColors.map((color) => (
                  <div
                    key={color.color}
                    className={`w-6 h-6 rounded cursor-pointer border-2 ${color.class}`}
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
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-crimson text-primary">
              {bookName} - Chapter {chapterNumber}
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              {verses.length} verses
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-1">
          {verses.map((verse, index) => {
            const verseNumber = verse.verse || index + 1;
            const isHighlighted = highlightedVerses[verseNumber];
            const isBookmarked = bookmarkedVerses.has(verseNumber);
            
            return (
              <div
                key={verseNumber}
                className={`group flex gap-3 p-3 rounded-lg transition-all duration-200 hover:bg-accent/20 ${
                  isHighlighted ? getHighlightClass(verseNumber) + ' border-l-4' : ''
                }`}
              >
                <span className="verse-number flex-shrink-0 w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-semibold">
                  {verseNumber}
                </span>
                <div className="flex-1">
                  <p className={`verse-text leading-relaxed ${fontSizes[fontSize]}`}>
                    {verse.text}
                  </p>
                  
                  {/* Verse Actions */}
                  <div className="flex flex-wrap items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex gap-1">
                      {highlightColors.map((color) => (
                        <Button
                          key={color.color}
                          variant="ghost"
                          size="sm"
                          className="h-6 px-1 text-xs"
                          onClick={() => handleHighlight(verseNumber, color.color)}
                        >
                          <div className={`w-3 h-3 rounded ${color.class}`} />
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2"
                      onClick={() => handleBookmark(verseNumber)}
                    >
                      <Bookmark className={`w-3 h-3 ${isBookmarked ? 'fill-current' : ''}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2"
                      onClick={() => speakVerse(verse.text)}
                    >
                      <Volume2 className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2"
                      onClick={() => handleShare(verse, index)}
                    >
                      <Share className="w-3 h-3" />
                    </Button>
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