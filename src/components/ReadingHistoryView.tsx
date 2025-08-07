import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Clock } from "lucide-react";

interface ReadingHistoryViewProps {
  onNavigate: (book: string, chapter: number, verse?: number) => void;
}

export const ReadingHistoryView = ({ onNavigate }: ReadingHistoryViewProps) => {
  const [readingHistory] = useLocalStorage<{bookName: string, chapter: number, timestamp: number}[]>('scripture-history', []);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  if (readingHistory.length === 0) {
    return (
      <div className="text-center space-y-4 py-12">
        <Clock className="h-16 w-16 text-muted-foreground mx-auto" />
        <h2 className="text-2xl font-crimson text-primary">Reading History</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Your recently read chapters will appear here. Start reading to build your history.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-crimson text-primary text-center">Reading History</h2>
      <div className="grid gap-3">
        {readingHistory.map((entry, index) => (
          <Card key={index} className="p-4 hover:shadow-gentle transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-primary">
                  {entry.bookName} Chapter {entry.chapter}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Read {formatDate(entry.timestamp)}
                </p>
              </div>
              <Button
                onClick={() => onNavigate(entry.bookName, entry.chapter)}
                variant="outline"
                size="sm"
                className="ml-4"
              >
                Read Again
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};