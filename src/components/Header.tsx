import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Menu } from "lucide-react";
import { BIBLE_VERSIONS } from "@/lib/api";

interface HeaderProps {
  version: string;
  onVersionChange: (version: string) => void;
  currentView: string;
  onViewChange: (view: string) => void;
  onBack?: () => void;
  canGoBack?: boolean;
  onMenuClick?: () => void;
}

const handleDownloadApp = () => {
  if ('serviceWorker' in navigator) {
    // For PWA installation
    window.dispatchEvent(new Event('beforeinstallprompt'));
  } else {
    // Fallback - show instructions
    alert('To install this app:\n\n📱 On mobile: Use "Add to Home Screen" from your browser menu\n💻 On desktop: Look for the install icon in your browser address bar');
  }
};

export const Header = ({ 
  version, 
  onVersionChange, 
  currentView, 
  onViewChange, 
  onBack, 
  canGoBack,
  onMenuClick
}: HeaderProps) => {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b border-border/20 sticky top-0 z-40">
      <div className="px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onMenuClick}
              className="lg:hidden"
            >
              <Menu className="w-4 h-4" />
            </Button>

            {canGoBack && (
              <button
                onClick={onBack}
                className="btn-back-animated"
                title="Go back"
              >
                <div className="button-box">
                  <span className="button-elem">
                    <svg viewBox="0 0 46 40" xmlns="http://www.w3.org/2000/svg">
                      <path d="M46 20.038c0-.7-.3-1.5-.8-2.1l-16-17c-1.1-1-3.2-1.4-4.4-.3-1.2 1.1-1.2 3.3 0 4.4l11.3 11.9H3c-1.7 0-3 1.3-3 3s1.3 3 3 3h33.1l-11.3 11.9c-1 1-1.2 3.3 0 4.4 1.2 1.1 3.3.8 4.4-.3l16-17c.5-.5.8-1.1.8-1.9z" />
                    </svg>
                  </span>
                  <span className="button-elem">
                    <svg viewBox="0 0 46 40">
                      <path d="M46 20.038c0-.7-.3-1.5-.8-2.1l-16-17c-1.1-1-3.2-1.4-4.4-.3-1.2 1.1-1.2 3.3 0 4.4l11.3 11.9H3c-1.7 0-3 1.3-3 3s1.3 3 3 3h33.1l-11.3 11.9c-1 1-1.2 3.3 0 4.4 1.2 1.1 3.3.8 4.4-.3l16-17c.5-.5.8-1.1.8-1.9z" />
                    </svg>
                  </span>
                </div>
              </button>
            )}
            
            <div className="flex items-center gap-3">
              <img 
                src="/lovable-uploads/816f67fa-77b7-4336-969e-19ae98a848b0.png" 
                alt="SCRIPTURE Logo" 
                className="w-8 h-8"
              />
              <h1 className="text-xl font-crimson font-bold text-primary">
                SCRIPTURE
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Select value={version} onValueChange={onVersionChange}>
              <SelectTrigger className="w-[100px] sm:w-[140px] text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BIBLE_VERSIONS.map((v) => (
                  <SelectItem key={v.code} value={v.code}>
                    <span className="hidden sm:inline">{v.name}</span>
                    <span className="sm:hidden">{v.code.toUpperCase()}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {/* Download App Button */}
            <Button 
              onClick={handleDownloadApp}
              variant="outline"
              size="sm"
              className="hidden sm:flex bg-card/50 border-primary/20 hover:bg-primary/10 text-primary font-medium text-xs"
            >
              📱 Download
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};