import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Book, Calendar } from "lucide-react";

interface Devotional {
  id: string;
  date: string;
  title: string;
  scripture: string;
  content: string;
  author: string;
}

const sampleDevotionals: Devotional[] = [
  {
    id: '1',
    date: new Date().toDateString(),
    title: 'The Power of God\'s Love',
    scripture: 'John 3:16',
    content: 'For God so loved the world that He gave His one and only Son, that whoever believes in Him shall not perish but have eternal life. This verse encapsulates the entire gospel message - God\'s immense love for humanity, demonstrated through the ultimate sacrifice of His Son. It reminds us that salvation is a gift, freely offered to all who believe. Today, reflect on the depth of God\'s love for you personally. How does knowing this love change your perspective on life?',
    author: 'Daily Scripture Team'
  },
  {
    id: '2',
    date: new Date(Date.now() - 86400000).toDateString(),
    title: 'Walking in Faith',
    scripture: 'Hebrews 11:1',
    content: 'Now faith is confidence in what we hope for and assurance about what we do not see. Faith is not blind belief, but a confident trust in God based on His character and promises. Like Abraham, who set out not knowing where he was going, we are called to step forward in faith, trusting God even when the path ahead is unclear. What area of your life requires a step of faith today?',
    author: 'Daily Scripture Team'
  },
  {
    id: '3',
    date: new Date(Date.now() - 172800000).toDateString(),
    title: 'The Good Shepherd',
    scripture: 'Psalm 23:1',
    content: 'The Lord is my shepherd, I lack nothing. This psalm, written by David who was himself a shepherd, paints a beautiful picture of God\'s care for His people. A good shepherd knows each sheep by name, protects them from danger, leads them to green pastures, and guides them beside still waters. In the same way, God knows you intimately and cares for your every need. You are not alone in your journey.',
    author: 'Daily Scripture Team'
  },
];

export const Devotionals = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 p-3 sm:p-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-crimson text-primary flex items-center justify-center gap-2">
          <Book className="h-8 w-8" />
          Daily Devotionals
        </h1>
        <p className="text-muted-foreground">Reflections and insights on God's Word</p>
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="space-y-6">
          {sampleDevotionals.map((devotional, index) => (
            <Card 
              key={devotional.id} 
              className={`bg-card/50 backdrop-blur-sm border-border/20 ${
                index === 0 ? 'border-2 border-primary/30' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {devotional.date}
                  </div>
                  {index === 0 && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold">
                      Today
                    </span>
                  )}
                </div>
                <CardTitle className="text-2xl font-crimson text-primary">
                  {devotional.title}
                </CardTitle>
                <p className="text-sm font-semibold text-secondary">
                  {devotional.scripture}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {devotional.content}
                  </p>
                </div>
                <div className="pt-4 border-t border-border/50">
                  <p className="text-xs text-muted-foreground italic">
                    By {devotional.author}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
