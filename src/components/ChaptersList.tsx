import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Book } from "@/lib/api";

interface ChaptersListProps {
  book: Book;
  onChapterSelect: (chapterNumber: number) => void;
}

export const ChaptersList = ({ book, onChapterSelect }: ChaptersListProps) => {
  const chapters = Array.from({ length: book.chapters }, (_, i) => i + 1);

  return (
    <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-crimson text-primary">
          {book.name} - Capítulos
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Autor: {book.author} • {book.chapters} capítulos
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2">
          {chapters.map((chapter) => (
            <Button
              key={chapter}
              variant="outline"
              size="sm"
              className="aspect-square p-0 hover:bg-secondary/20 border-border/50"
              onClick={() => onChapterSelect(chapter)}
            >
              {chapter}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};