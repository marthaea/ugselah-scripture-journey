import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Brain, Plus, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { bibleApi } from "@/lib/api";

interface MemoryVerse {
  id: string;
  reference: string;
  text: string;
  addedDate: number;
  reviewCount: number;
  masteryLevel: number;
}

export const VerseMemorization = () => {
  const [verses, setVerses] = useLocalStorage<MemoryVerse[]>('memory-verses', []);
  const [showingText, setShowingText] = useState<Record<string, boolean>>({});
  const [newReference, setNewReference] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const parseReference = (ref: string): { book: string; chapter: number; verse: number } | null => {
    // Parse references like "John 3:16", "1 Corinthians 13:4", "Psalm 23:1"
    const match = ref.match(/^(.+?)\s+(\d+):(\d+)$/);
    if (match) {
      return {
        book: match[1].trim(),
        chapter: parseInt(match[2]),
        verse: parseInt(match[3])
      };
    }
    return null;
  };

  const addVerse = async () => {
    if (!newReference.trim()) {
      toast({ title: "Error", description: "Please enter a verse reference", variant: "destructive" });
      return;
    }

    const parsed = parseReference(newReference.trim());
    if (!parsed) {
      toast({ 
        title: "Invalid format", 
        description: "Please use format: Book Chapter:Verse (e.g., John 3:16)", 
        variant: "destructive" 
      });
      return;
    }

    setIsLoading(true);
    try {
      const chapter = await bibleApi.getChapter(parsed.book, parsed.chapter);
      const verseData = chapter.verses.find(v => v.verse === parsed.verse);
      
      if (!verseData) {
        toast({ title: "Verse not found", description: "Could not find that verse", variant: "destructive" });
        setIsLoading(false);
        return;
      }

      const newVerse: MemoryVerse = {
        id: `${Date.now()}-${newReference}`,
        reference: `${chapter.reference}:${parsed.verse}`,
        text: verseData.text,
        addedDate: Date.now(),
        reviewCount: 0,
        masteryLevel: 0,
      };
      
      setVerses([...verses, newVerse]);
      setNewReference('');
      toast({ title: "Verse added", description: "Added to your memorization list!" });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: "Could not fetch verse. Check the reference and try again.", 
        variant: "destructive" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const removeVerse = (id: string) => {
    setVerses(verses.filter(v => v.id !== id));
    toast({ title: "Verse removed", description: "Removed from memorization list." });
  };

  const reviewVerse = (id: string, success: boolean) => {
    setVerses(verses.map(v => {
      if (v.id === id) {
        const newReviewCount = v.reviewCount + 1;
        const newMastery = success 
          ? Math.min(100, v.masteryLevel + 10)
          : Math.max(0, v.masteryLevel - 5);
        return { ...v, reviewCount: newReviewCount, masteryLevel: newMastery };
      }
      return v;
    }));
  };

  const toggleText = (id: string) => {
    setShowingText(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-3 sm:p-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-crimson text-primary flex items-center justify-center gap-2">
          <Brain className="h-8 w-8" />
          Verse Memorization
        </h1>
        <p className="text-muted-foreground">Hide the text and practice recalling verses</p>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader>
          <CardTitle className="text-lg font-crimson">Add Verse to Memorize</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter reference (e.g., John 3:16)"
              value={newReference}
              onChange={(e) => setNewReference(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isLoading && addVerse()}
              disabled={isLoading}
            />
            <Button onClick={addVerse} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {verses.length === 0 ? (
          <Card className="bg-card/50 backdrop-blur-sm border-border/20">
            <CardContent className="text-center py-12">
              <Brain className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No verses added yet. Start memorizing!</p>
            </CardContent>
          </Card>
        ) : (
          verses.map((verse) => (
            <Card key={verse.id} className="bg-card/50 backdrop-blur-sm border-border/20">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg font-crimson">{verse.reference}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Reviewed {verse.reviewCount} times
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeVerse(verse.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Mastery Level</span>
                    <span className="font-semibold">{verse.masteryLevel}%</span>
                  </div>
                  <Progress value={verse.masteryLevel} />
                </div>

                <div className="relative min-h-[80px] p-4 rounded-lg bg-muted/30">
                  {showingText[verse.id] ? (
                    <p className="font-crimson text-lg leading-relaxed">{verse.text}</p>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-muted-foreground italic">Text hidden - try to recall!</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleText(verse.id)}
                    className="flex-1"
                  >
                    {showingText[verse.id] ? (
                      <><EyeOff className="h-4 w-4 mr-2" /> Hide</>
                    ) : (
                      <><Eye className="h-4 w-4 mr-2" /> Show</>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => reviewVerse(verse.id, true)}
                    className="flex-1 border-green-500/50"
                  >
                    ✓ Got It
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => reviewVerse(verse.id, false)}
                    className="flex-1 border-red-500/50"
                  >
                    ✗ Missed
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
