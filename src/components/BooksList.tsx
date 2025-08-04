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
          <CardTitle className="font-crimson text-primary">Livros da Bíblia</CardTitle>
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
          <CardTitle className="font-crimson text-primary">Livros da Bíblia</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center">
            Erro ao carregar os livros da Bíblia
          </p>
        </CardContent>
      </Card>
    );
  }

  const oldTestament = books?.filter(book => book.testament === 'VT') || [];
  const newTestament = books?.filter(book => book.testament === 'NT') || [];

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">Antigo Testamento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {oldTestament.map((book) => (
              <Button
                key={book.abbrev.pt}
                variant="outline"
                className="h-auto p-3 text-left flex flex-col items-start gap-1 hover:bg-secondary/20 border-border/50"
                onClick={() => onBookSelect(book)}
              >
                <span className="font-medium text-sm">{book.name}</span>
                <span className="text-xs text-muted-foreground">
                  {book.chapters} capítulos
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-crimson text-primary">Novo Testamento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {newTestament.map((book) => (
              <Button
                key={book.abbrev.pt}
                variant="outline"
                className="h-auto p-3 text-left flex flex-col items-start gap-1 hover:bg-secondary/20 border-border/50"
                onClick={() => onBookSelect(book)}
              >
                <span className="font-medium text-sm">{book.name}</span>
                <span className="text-xs text-muted-foreground">
                  {book.chapters} capítulos
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};