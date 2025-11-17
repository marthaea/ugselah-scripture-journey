import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Book, 
  Search, 
  Home, 
  Bookmark, 
  Calendar,
  History,
  Settings,
  ChevronRight,
  Flame,
  Brain,
  Heart
} from "lucide-react";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onClose?: () => void;
}

export const Sidebar = ({ currentView, onViewChange, onClose }: SidebarProps) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'books', label: 'Read the Bible', icon: Book },
    { id: 'devotionals', label: 'Daily Devotionals', icon: Book },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
    { id: 'reading-plan', label: 'Reading Plans', icon: Calendar },
    { id: 'history', label: 'Reading History', icon: History },
    { id: 'streaks', label: 'Reading Streaks', icon: Flame },
    { id: 'memorization', label: 'Memorization', icon: Brain },
    { id: 'prayer', label: 'Prayer Journal', icon: Heart },
  ];

  const handleItemClick = (viewId: string) => {
    onViewChange(viewId);
    onClose?.();
  };

  return (
    <div className="w-64 h-full bg-background border-r border-border">
      <div className="p-4">
        <h2 className="text-lg font-crimson font-semibold text-primary">SCRIPTURE</h2>
        <p className="text-sm text-muted-foreground">Bible Study App</p>
      </div>
      
      <Separator />
      
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1 py-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className="w-full justify-start h-10"
                onClick={() => handleItemClick(item.id)}
              >
                <Icon className="w-4 h-4 mr-3" />
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </Button>
            );
          })}
        </div>
        
        <Separator className="my-4" />
        
        <div className="space-y-1 py-2">
          <Button
            variant="ghost"
            className="w-full justify-start h-10"
            onClick={() => handleItemClick('settings')}
          >
            <Settings className="w-4 h-4 mr-3" />
            <span className="flex-1 text-left">Settings</span>
          </Button>
        </div>
      </ScrollArea>
    </div>
  );
};