import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Share2, Copy, Download, Heart, BookmarkPlus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VerseCardProps {
  verse: string;
  reference: string;
  version?: string;
  onClose?: () => void;
  onBookmark?: () => void;
}

const backgroundStyles = [
  "bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20",
  "bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100 dark:from-amber-900/30 dark:via-orange-900/20 dark:to-yellow-900/30",
  "bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 dark:from-blue-900/30 dark:via-indigo-900/20 dark:to-purple-900/30",
  "bg-gradient-to-br from-green-100 via-emerald-50 to-teal-100 dark:from-green-900/30 dark:via-emerald-900/20 dark:to-teal-900/30",
  "bg-gradient-to-br from-rose-100 via-pink-50 to-fuchsia-100 dark:from-rose-900/30 dark:via-pink-900/20 dark:to-fuchsia-900/30",
];

export const VerseCard = ({ verse, reference, version = "WEB", onClose, onBookmark }: VerseCardProps) => {
  const { toast } = useToast();
  const [bgIndex, setBgIndex] = useState(0);
  const [liked, setLiked] = useState(false);

  const cycleBackground = () => {
    setBgIndex((prev) => (prev + 1) % backgroundStyles.length);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(`"${verse}" - ${reference} (${version})`);
      toast({
        title: "Copied!",
        description: "Verse copied to clipboard",
      });
    } catch {
      toast({
        title: "Failed to copy",
        description: "Could not copy verse to clipboard",
        variant: "destructive",
      });
    }
  };

  const shareVerse = async () => {
    const shareData = {
      title: `${reference} - SCRIPTURE`,
      text: `"${verse}" - ${reference} (${version})`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyToClipboard();
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        await copyToClipboard();
      }
    }
  };

  const downloadAsImage = async () => {
    // Create a canvas element for the verse card
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1080;
    canvas.height = 1080;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#f3e8ff');
    gradient.addColorStop(0.5, '#fae8ff');
    gradient.addColorStop(1, '#e0e7ff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add decorative border
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    // Verse text
    ctx.fillStyle = '#1f2937';
    ctx.font = '600 36px "Crimson Text", serif';
    ctx.textAlign = 'center';
    
    // Word wrap the verse
    const words = verse.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    const maxWidth = canvas.width - 160;

    words.forEach(word => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });
    if (currentLine) lines.push(currentLine);

    // Draw verse lines
    const startY = (canvas.height - lines.length * 50) / 2 - 40;
    lines.forEach((line, index) => {
      ctx.fillText(`"${index === 0 ? '' : ''}${line}${index === lines.length - 1 ? '"' : ''}`, canvas.width / 2, startY + index * 50);
    });

    // Reference
    ctx.font = '500 28px "Inter", sans-serif';
    ctx.fillStyle = '#6b7280';
    ctx.fillText(`— ${reference} (${version})`, canvas.width / 2, startY + lines.length * 50 + 60);

    // App branding
    ctx.font = '400 20px "Inter", sans-serif';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('SCRIPTURE App', canvas.width / 2, canvas.height - 60);

    // Download
    const link = document.createElement('a');
    link.download = `verse-${reference.replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    toast({
      title: "Downloaded!",
      description: "Verse image saved",
    });
  };

  return (
    <Card className={`relative overflow-hidden ${backgroundStyles[bgIndex]} border-border/30 shadow-elevated transition-all duration-500`}>
      {onClose && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 z-10 h-8 w-8"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
      
      <CardContent className="p-6 sm:p-8 space-y-6">
        {/* Verse Content */}
        <div className="text-center space-y-4 py-4">
          <p className="text-xl sm:text-2xl font-crimson leading-relaxed text-foreground italic">
            "{verse}"
          </p>
          <p className="text-base sm:text-lg font-medium text-muted-foreground">
            — {reference} ({version})
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLiked(!liked)}
            className={liked ? "text-red-500" : ""}
          >
            <Heart className={`h-4 w-4 mr-1 ${liked ? "fill-current" : ""}`} />
            {liked ? "Liked" : "Like"}
          </Button>
          
          <Button variant="ghost" size="sm" onClick={copyToClipboard}>
            <Copy className="h-4 w-4 mr-1" />
            Copy
          </Button>
          
          <Button variant="ghost" size="sm" onClick={shareVerse}>
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
          
          <Button variant="ghost" size="sm" onClick={downloadAsImage}>
            <Download className="h-4 w-4 mr-1" />
            Save
          </Button>
          
          {onBookmark && (
            <Button variant="ghost" size="sm" onClick={onBookmark}>
              <BookmarkPlus className="h-4 w-4 mr-1" />
              Bookmark
            </Button>
          )}
        </div>

        {/* Background Switcher */}
        <div className="flex justify-center">
          <Button variant="outline" size="sm" onClick={cycleBackground}>
            Change Style
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
