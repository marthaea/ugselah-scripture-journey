import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Book, Search, Home } from "lucide-react";
import { BIBLE_VERSIONS } from "@/lib/api";

interface HeaderProps {
  version: string;
  onVersionChange: (version: string) => void;
  currentView: 'home' | 'books' | 'chapters' | 'verses' | 'search';
  onViewChange: (view: 'home' | 'books' | 'chapters' | 'verses' | 'search') => void;
  onBack?: () => void;
  canGoBack?: boolean;
}

export const Header = ({ 
  version, 
  onVersionChange, 
  currentView, 
  onViewChange, 
  onBack, 
  canGoBack 
}: HeaderProps) => {
  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border/50 shadow-gentle">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {canGoBack && (
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <div className="flex items-center gap-2">
              <img 
                src="/lovable-uploads/816f67fa-77b7-4336-969e-19ae98a848b0.png" 
                alt="UGSelah"
                className="h-8 w-auto"
              />
              <h1 className="font-crimson text-2xl font-bold text-primary">UGSelah</h1>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={currentView === 'home' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('home')}
            >
              <Home className="h-4 w-4 mr-2" />
              Início
            </Button>
            <Button
              variant={currentView === 'books' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('books')}
            >
              <Book className="h-4 w-4 mr-2" />
              Livros
            </Button>
            <Button
              variant={currentView === 'search' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => onViewChange('search')}
            >
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </Button>
          </nav>

          <Select value={version} onValueChange={onVersionChange}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Versão da Bíblia" />
            </SelectTrigger>
            <SelectContent>
              {BIBLE_VERSIONS.map((v) => (
                <SelectItem key={v.code} value={v.code}>
                  {v.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Mobile Navigation */}
        <nav className="md:hidden flex items-center justify-center gap-2 mt-4 pt-4 border-t border-border/50">
          <Button
            variant={currentView === 'home' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewChange('home')}
          >
            <Home className="h-4 w-4 mr-1" />
            Início
          </Button>
          <Button
            variant={currentView === 'books' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewChange('books')}
          >
            <Book className="h-4 w-4 mr-1" />
            Livros
          </Button>
          <Button
            variant={currentView === 'search' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewChange('search')}
          >
            <Search className="h-4 w-4 mr-1" />
            Buscar
          </Button>
        </nav>
      </div>
    </header>
  );
};