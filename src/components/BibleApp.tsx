import { useState, useEffect } from "react";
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
import { Settings } from "./Settings";
import { BookmarksView } from "./BookmarksView";
import { ReadingHistoryView } from "./ReadingHistoryView";
import { ReadingStreaks } from "./ReadingStreaks";
import { VerseMemorization } from "./VerseMemorization";
import { PrayerJournal } from "./PrayerJournal";
import { Devotionals } from "./Devotionals";
import { Book, bibleApi, Chapter, BIBLE_BOOKS } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

type View = 'home' | 'books' | 'chapters' | 'verses' | 'search' | 'bookmarks' | 'reading-plan' | 'history' | 'settings' | 'streaks' | 'memorization' | 'prayer' | 'devotionals';

import { HandLoader } from "./HandLoader";

export const BibleApp = () => {
  const [version, setVersion] = useState('web');
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Apply theme on mount from localStorage
  useEffect(() => {
    const storedSettings = localStorage.getItem('scripture-settings');
    if (storedSettings) {
      try {
        const settings = JSON.parse(storedSettings);
        if (settings.darkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } catch (e) {
        console.error('Failed to parse settings:', e);
      }
    }
  }, []);

  // Handle view changes with transition
  const handleViewChange = (view: View) => {
    if (view === currentView) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentView(view);
      setIsTransitioning(false);
    }, 150);
  };

  const { data: chapterData, isLoading: chapterLoading, isError: chapterFailed, refetch: retryChapter, isFetching: chapterRetrying } = useQuery<Chapter>({
    queryKey: ['chapter', selectedBook?.name, selectedChapter, version],
    queryFn: () => bibleApi.getChapter(selectedBook!.name, selectedChapter!, version),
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
    // Use the real chapter count, so the chapter list matches the book.
    const known = BIBLE_BOOKS.find((b) => b.name.toLowerCase() === book.toLowerCase());
    const foundBook = known ?? { name: book, chapters: chapter };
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
            
            {/* Read Bible Button */}
            <div className="text-center">
              <button 
                onClick={() => setCurrentView('books')}
                className="btn-read-bible"
              >
                📖 Read the Bible
              </button>
            </div>
            
            <QuickNavigation 
              onNavigate={handleQuickNavigation}
              currentBook={selectedBook?.name}
              currentChapter={selectedChapter}
            />
            <ReadingPlan onNavigate={handleQuickNavigation} />
            
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-crimson text-primary">
                Welcome to SCRIPTURE
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Explore God's Word with our Bible reading application. 
                Discover verses, search passages, and deepen your sacred knowledge.
              </p>
            </div>
            
            {/* Bible Versions Explanation */}
            <div className="bg-card/50 rounded-lg p-6 space-y-4">
              <h3 className="text-xl font-crimson text-primary text-center">Bible Versions Available</h3>
              <div className="grid gap-3 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-background/50 rounded">
                    <strong>World English Bible (WEB)</strong> - A modern, accurate public domain translation
                  </div>
                  <div className="p-3 bg-background/50 rounded">
                    <strong>King James Version (KJV)</strong> - The classic 1611 translation with traditional language
                  </div>
                  <div className="p-3 bg-background/50 rounded">
                    <strong>American Standard Version (ASV)</strong> - 1901 revision of the King James Version
                  </div>
                  <div className="p-3 bg-background/50 rounded">
                    <strong>Darby Bible</strong> - John Nelson Darby's literal translation
                  </div>
                </div>
                <p className="text-muted-foreground text-center">
                  Choose your preferred version from the header dropdown to enhance your reading experience.
                </p>
              </div>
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
          return <HandLoader message="Loading chapter verses..." />;
        }

        if (chapterFailed && !chapterData) {
          return (
            <div className="max-w-xl mx-auto text-center space-y-4 p-6 rounded-lg bg-card/80 shadow-gentle" role="alert">
              <h2 className="text-2xl font-crimson text-primary">
                {selectedBook?.name} {selectedChapter} isn't available right now
              </h2>
              <p className="text-muted-foreground">
                We couldn't reach the Bible service, and this chapter isn't saved on your device yet.
                Chapters you've read before still open without the internet.
              </p>
              <div className="flex gap-3 justify-center">
                <button className="btn-read-bible" onClick={() => retryChapter()} disabled={chapterRetrying}>
                  {chapterRetrying ? "Trying again..." : "Try again"}
                </button>
                <button className="underline text-primary" onClick={() => handleViewChange('history')}>
                  Open a chapter I've read
                </button>
              </div>
            </div>
          );
        }

        return chapterData && selectedBook && selectedChapter ? (
          <>
            {chapterData.savedCopy && (
              <p className="max-w-3xl mx-auto mb-4 text-sm text-center text-muted-foreground bg-card/60 rounded-md p-2" role="status">
                You're offline, so this is the copy saved on your device.
              </p>
            )}
            <VersesDisplay
              verses={chapterData.verses}
              bookName={selectedBook.name}
              chapterNumber={selectedChapter}
            />
          </>
        ) : null;

      case 'search':
        return <SearchBar />;

      case 'reading-plan':
        return <ReadingPlan onNavigate={handleQuickNavigation} />;

      case 'bookmarks':
        return <BookmarksView onNavigate={handleQuickNavigation} />;

      case 'history':
        return <ReadingHistoryView onNavigate={handleQuickNavigation} />;

      case 'settings':
        return <Settings version={version} onVersionChange={setVersion} />;

      case 'streaks':
        return <ReadingStreaks />;

      case 'memorization':
        return <VerseMemorization />;

      case 'prayer':
        return <PrayerJournal />;

      case 'devotionals':
        return <Devotionals />;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-peaceful transition-colors duration-300">
      <div className="flex w-full">
        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 transform-gpu ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:z-auto will-change-transform`}>
          <Sidebar 
            currentView={currentView}
            onViewChange={(view) => handleViewChange(view as View)}
            onClose={() => setSidebarOpen(false)}
          />
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300" 
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen lg:ml-0 w-full max-w-full">
          <Header
            version={version}
            onVersionChange={setVersion}
            currentView={currentView}
            onViewChange={(view) => handleViewChange(view as View)}
            onBack={handleBack}
            canGoBack={canGoBack}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 p-3 sm:p-4 lg:p-8 overflow-x-hidden w-full">
            <div className={`max-w-4xl mx-auto w-full transition-all duration-300 ${
              isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
            }`}>
              {renderContent()}
            </div>
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
};