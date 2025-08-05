import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { VerseOfTheDay } from "./VerseOfTheDay";
import { BooksList } from "./BooksList";
import { ChaptersList } from "./ChaptersList";
import { VersesDisplay } from "./VersesDisplay";
import { SearchBar } from "./SearchBar";
import { QuickNavigation } from "./QuickNavigation";
import { ReadingPlan } from "./ReadingPlan";
import { Sidebar } from "./Sidebar";
import { Book, bibleApi, Chapter } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

type View = 'home' | 'books' | 'chapters' | 'verses' | 'search' | 'bookmarks' | 'reading-plan' | 'history' | 'settings';

export const BibleApp = () => {
  const [version, setVersion] = useState('kjv');
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: chapterData, isLoading: chapterLoading } = useQuery<Chapter>({
    queryKey: ['chapter', selectedBook?.name, selectedChapter],
    queryFn: () => bibleApi.getChapter(selectedBook!.name, selectedChapter!),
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

  const handleQuickNavigation = (book: string, chapter: number, verse?: number) => {
    // Find the book in our list
    const foundBook = { name: book, chapters: 50 }; // Simplified for demo
    setSelectedBook(foundBook);
    setSelectedChapter(chapter);
    setCurrentView('verses');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return (
          <div className="space-y-8">
            <VerseOfTheDay version={version} />
            <QuickNavigation 
              onNavigate={handleQuickNavigation}
              currentBook={selectedBook?.name}
              currentChapter={selectedChapter}
            />
            <ReadingPlan />
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-crimson text-primary">
                Welcome to UGSelah
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Explore God's Word with our Bible reading application. 
                Discover verses, search passages, and deepen your sacred knowledge.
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
        return <SearchBar />;

      case 'reading-plan':
        return <ReadingPlan />;

      case 'bookmarks':
        return (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-crimson text-primary">Your Bookmarks</h2>
            <p className="text-muted-foreground">Your saved verses will appear here.</p>
          </div>
        );

      case 'history':
        return (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-crimson text-primary">Reading History</h2>
            <p className="text-muted-foreground">Your recently read chapters will appear here.</p>
          </div>
        );

      case 'settings':
        return (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-crimson text-primary">Settings</h2>
            <p className="text-muted-foreground">App settings and preferences.</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-peaceful">
      <div className="flex">
        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:z-auto`}>
          <Sidebar 
            currentView={currentView}
            onViewChange={(view) => setCurrentView(view as View)}
            onClose={() => setSidebarOpen(false)}
          />
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen">
          <Header
            version={version}
            onVersionChange={setVersion}
            currentView={currentView}
            onViewChange={(view) => setCurrentView(view as View)}
            onBack={handleBack}
            canGoBack={canGoBack}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 p-4 lg:p-8 ml-0 lg:ml-0">
            <div className="max-w-4xl mx-auto">
              {renderContent()}
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
};