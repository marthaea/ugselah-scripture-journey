import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { VerseOfTheDay } from "./VerseOfTheDay";
import { BooksList } from "./BooksList";
import { ChaptersList } from "./ChaptersList";
import { VersesDisplay } from "./VersesDisplay";
import { SearchBar } from "./SearchBar";
import { Book, bibleApi, Chapter } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

type View = 'home' | 'books' | 'chapters' | 'verses' | 'search';

export const BibleApp = () => {
  const [version, setVersion] = useState('nvi');
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);

  const { data: chapterData, isLoading: chapterLoading } = useQuery<Chapter>({
    queryKey: ['chapter', version, selectedBook?.abbrev.pt, selectedChapter],
    queryFn: () => bibleApi.getChapter(version, selectedBook!.abbrev.pt, selectedChapter!),
    enabled: currentView === 'verses' && selectedBook && selectedChapter !== null,
  });

  const handleBookSelect = (book: Book) => {
    setSelectedBook(book);
    setSelectedChapter(null);
    setCurrentView('chapters');
  };

  const handleChapterSelect = (chapterNumber: number) => {
    setSelectedChapter(chapterNumber);
    setCurrentView('verses');
  };

  const handleBack = () => {
    if (currentView === 'verses') {
      setCurrentView('chapters');
      setSelectedChapter(null);
    } else if (currentView === 'chapters') {
      setCurrentView('books');
      setSelectedBook(null);
    }
  };

  const canGoBack = currentView === 'verses' || currentView === 'chapters';

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <div className="space-y-8">
            <VerseOfTheDay version={version} />
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-crimson text-primary">
                Bem-vindo ao UGSelah
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Explore a Palavra de Deus com nossa aplicação de leitura bíblica. 
                Descubra versículos, busque passagens e aprofunde-se no conhecimento sagrado.
              </p>
            </div>
          </div>
        );

      case 'books':
        return <BooksList onBookSelect={handleBookSelect} />;

      case 'chapters':
        return selectedBook ? (
          <ChaptersList book={selectedBook} onChapterSelect={handleChapterSelect} />
        ) : null;

      case 'verses':
        if (chapterLoading) {
          return (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/3" />
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex gap-3 p-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-16 flex-1" />
                </div>
              ))}
            </div>
          );
        }

        return chapterData && selectedBook && selectedChapter ? (
          <VersesDisplay
            verses={chapterData.verses}
            bookName={selectedBook.name}
            chapterNumber={selectedChapter}
          />
        ) : null;

      case 'search':
        return <SearchBar version={version} />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-peaceful">
      <Header
        version={version}
        onVersionChange={setVersion}
        currentView={currentView}
        onViewChange={setCurrentView}
        onBack={handleBack}
        canGoBack={canGoBack}
      />

      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>

      <Footer />
    </div>
  );
};