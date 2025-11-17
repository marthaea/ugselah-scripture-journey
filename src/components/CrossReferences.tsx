import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface CrossReference {
  reference: string;
  preview: string;
}

interface CrossReferencesProps {
  bookName: string;
  chapter: number;
  verse: number;
}

// Simplified cross-reference database - in a real app, this would be comprehensive
const crossReferenceDb: Record<string, CrossReference[]> = {
  "John-3-16": [
    { reference: "Romans 5:8", preview: "But God demonstrates his own love for us..." },
    { reference: "1 John 4:9-10", preview: "This is how God showed his love among us..." },
    { reference: "Romans 8:32", preview: "He who did not spare his own Son..." },
  ],
  "Genesis-1-1": [
    { reference: "John 1:1", preview: "In the beginning was the Word..." },
    { reference: "Hebrews 11:3", preview: "By faith we understand that the universe was formed..." },
  ],
  "Psalm-23-1": [
    { reference: "John 10:11", preview: "I am the good shepherd..." },
    { reference: "Ezekiel 34:11", preview: "For this is what the Sovereign Lord says..." },
  ],
};

export const CrossReferences = ({ bookName, chapter, verse }: CrossReferencesProps) => {
  const key = `${bookName}-${chapter}-${verse}`;
  const references = crossReferenceDb[key] || [];

  if (references.length === 0) {
    return null;
  }

  const handleNavigate = (ref: string) => {
    // This would integrate with the main navigation system
    console.log("Navigate to:", ref);
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/20">
      <CardHeader>
        <CardTitle className="text-lg font-crimson">Cross References</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {references.map((ref, index) => (
          <div key={index} className="flex items-start justify-between gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
            <div className="flex-1">
              <p className="font-semibold text-primary mb-1">{ref.reference}</p>
              <p className="text-sm text-muted-foreground">{ref.preview}</p>
            </div>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => handleNavigate(ref.reference)}
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
