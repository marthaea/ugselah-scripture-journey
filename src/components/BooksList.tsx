import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Book, bibleApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

interface BooksListProps {
  onBookSelect: (book: Book) => void;
}

export const BooksList = ({ onBookSelect }: BooksListProps) => {
  const { data: books, isLoading, error } = useQuery<Book[]>({
    queryKey: ['books'],
    queryFn: bibleApi.getBooks,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  if (isLoading) {
    return (
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">Bible Books</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">Bible Books</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center">
            Error loading Bible books
          </p>
        </CardContent>
      </Card>
    );
  }

  const oldTestament = books?.slice(0, 39) || [];
  const newTestament = books?.slice(39) || [];

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">Old Testament</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {oldTestament.map((book) => (
              <Button
                key={book.name}
                variant="outline"
                className="h-auto p-3 text-left flex flex-col items-start gap-1 hover:bg-secondary/20 border-border/50"
                onClick={() => onBookSelect(book)}
              >
                <span className="font-medium text-sm">{book.name}</span>
                <span className="text-xs text-muted-foreground">
                  {book.chapters} chapters
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">New Testament</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {newTestament.map((book) => (
              <Button
                key={book.name}
                variant="outline"
                className="h-auto p-3 text-left flex flex-col items-start gap-1 hover:bg-secondary/20 border-border/50"
                onClick={() => onBookSelect(book)}
              >
                <span className="font-medium text-sm">{book.name}</span>
                <span className="text-xs text-muted-foreground">
                  {book.chapters} chapters
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};