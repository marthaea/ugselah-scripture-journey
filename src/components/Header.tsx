import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Menu } from "lucide-react";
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
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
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

          <div className="flex items-center gap-4">
            <Select value={version} onValueChange={onVersionChange}>
              <SelectTrigger className="w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BIBLE_VERSIONS.map((v) => (
                  <SelectItem key={v.code} value={v.code}>
                    {v.code.toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </header>
  );
};