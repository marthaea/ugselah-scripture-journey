import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Verse } from "@/lib/api";

interface VersesDisplayProps {
  verses: Verse[];
  bookName: string;
  chapterNumber: number;
}

export const VersesDisplay = ({ verses, bookName, chapterNumber }: VersesDisplayProps) => {
  return (
    <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-crimson text-primary">
          {bookName} - Chapter {chapterNumber}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {verses.map((verse, index) => (
          <div
            key={verse.verse || index}
            className="flex gap-3 p-3 rounded-lg hover:bg-accent/20 transition-colors"
          >
            <span className="verse-number flex-shrink-0 w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-semibold">
              {verse.verse || index + 1}
            </span>
            <p className="verse-text flex-1">{verse.text}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};