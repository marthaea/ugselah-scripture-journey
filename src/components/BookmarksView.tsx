import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Book } from "lucide-react";

interface BookmarksViewProps {
  onNavigate: (book: string, chapter: number, verse?: number) => void;
}

export const BookmarksView = ({ onNavigate }: BookmarksViewProps) => {
  const [bookmarkedVerses] = useLocalStorage<{[key: string]: number[]}>('scripture-bookmarks', {});

  const bookmarkEntries = Object.entries(bookmarkedVerses).flatMap(([chapterKey, verses]) => {
    const [bookName, chapterStr] = chapterKey.split('-');
    const chapter = parseInt(chapterStr);
    
    return verses.map(verse => ({
      book: bookName,
      chapter,
      verse,
      reference: `${bookName} ${chapter}:${verse}`
    }));
  });

  if (bookmarkEntries.length === 0) {
    return (
      <div className="text-center space-y-4 py-12">
        <Book className="h-16 w-16 text-muted-foreground mx-auto" />
        <h2 className="text-2xl font-crimson text-primary">Your Bookmarks</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Start reading and bookmark verses that speak to you. They'll appear here for easy access.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-crimson text-primary text-center">Your Bookmarks</h2>
      <div className="grid gap-3">
        {bookmarkEntries.map((bookmark, index) => (
          <Card key={index} className="p-4 hover:shadow-gentle transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-primary">{bookmark.reference}</h3>
                <p className="text-sm text-muted-foreground">
                  Bookmarked verse in {bookmark.book}
                </p>
              </div>
              <Button
                onClick={() => onNavigate(bookmark.book, bookmark.chapter, bookmark.verse)}
                variant="outline"
                size="sm"
                className="ml-4"
              >
                Read
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};