import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Trash2, Edit, Save, X, Heart, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface PrayerRequest {
  id: string;
  title: string;
  content: string;
  timestamp: number;
  answered: boolean;
  category: 'personal' | 'family' | 'friends' | 'world' | 'thanksgiving';
}

export const PrayerJournal = () => {
  const [prayers, setPrayers] = useLocalStorage<PrayerRequest[]>('prayer-journal', []);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<PrayerRequest['category']>('personal');
  const { toast } = useToast();

  const handleSave = () => {
    if (!title.trim() || !content.trim()) {
      toast({ title: "Missing information", description: "Please fill in both title and content.", variant: "destructive" });
      return;
    }

    if (editingId) {
      setPrayers(prayers.map(p => 
        p.id === editingId 
          ? { ...p, title, content, category }
          : p
      ));
      toast({ title: "Prayer updated", description: "Your prayer has been updated." });
    } else {
      const newPrayer: PrayerRequest = {
        id: `prayer-${Date.now()}`,
        title,
        content,
        timestamp: Date.now(),
        answered: false,
        category,
      };
      setPrayers([newPrayer, ...prayers]);
      toast({ title: "Prayer added", description: "Your prayer has been saved." });
    }

    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory('personal');
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (prayer: PrayerRequest) => {
    setTitle(prayer.title);
    setContent(prayer.content);
    setCategory(prayer.category);
    setEditingId(prayer.id);
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    setPrayers(prayers.filter(p => p.id !== id));
    toast({ title: "Prayer deleted", description: "Prayer removed from journal." });
  };

  const toggleAnswered = (id: string) => {
    setPrayers(prayers.map(p => 
      p.id === id ? { ...p, answered: !p.answered } : p
    ));
  };

  const categoryColors = {
    personal: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    family: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
    friends: 'bg-green-500/10 text-green-700 dark:text-green-300',
    world: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
    thanksgiving: 'bg-pink-500/10 text-pink-700 dark:text-pink-300',
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-3 sm:p-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-crimson text-primary flex items-center justify-center gap-2">
          <Heart className="h-8 w-8" />
          Prayer Journal
        </h1>
        <p className="text-muted-foreground">Record your prayers and see how God answers</p>
      </div>

      {!isAdding ? (
        <Button onClick={() => setIsAdding(true)} className="w-full" size="lg">
          + Add New Prayer
        </Button>
      ) : (
        <Card className="bg-card/50 backdrop-blur-sm border-border/20">
          <CardHeader>
            <CardTitle className="text-lg font-crimson">
              {editingId ? 'Edit Prayer' : 'New Prayer'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What are you praying for?"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Category</label>
              <div className="flex flex-wrap gap-2">
                {(['personal', 'family', 'friends', 'world', 'thanksgiving'] as const).map((cat) => (
                  <Button
                    key={cat}
                    size="sm"
                    variant={category === cat ? 'default' : 'outline'}
                    onClick={() => setCategory(cat)}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Prayer</label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your prayer here..."
                className="min-h-[150px]"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">
                <Save className="h-4 w-4 mr-2" /> Save
              </Button>
              <Button onClick={resetForm} variant="outline" className="flex-1">
                <X className="h-4 w-4 mr-2" /> Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {prayers.length === 0 ? (
          <Card className="bg-card/50 backdrop-blur-sm border-border/20">
            <CardContent className="text-center py-12">
              <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No prayers yet. Start your journal!</p>
            </CardContent>
          </Card>
        ) : (
          prayers.map((prayer) => (
            <Card key={prayer.id} className="bg-card/50 backdrop-blur-sm border-border/20">
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-lg font-crimson">{prayer.title}</CardTitle>
                    <Badge className={categoryColors[prayer.category]}>
                      {prayer.category}
                    </Badge>
                    {prayer.answered && (
                      <Badge className="bg-green-500/10 text-green-700 dark:text-green-300">
                        <CheckCircle className="h-3 w-3 mr-1" /> Answered
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(prayer.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => handleEdit(prayer)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(prayer.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="whitespace-pre-wrap leading-relaxed">{prayer.content}</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleAnswered(prayer.id)}
                  className="w-full"
                >
                  {prayer.answered ? (
                    <>Mark as Unanswered</>
                  ) : (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Mark as Answered</>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
