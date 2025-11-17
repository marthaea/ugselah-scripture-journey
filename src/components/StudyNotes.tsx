import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Trash2, Edit, Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Note {
  id: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  content: string;
  timestamp: number;
}

interface StudyNotesProps {
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
}

export const StudyNotes = ({ bookName, chapter, verse, verseText }: StudyNotesProps) => {
  const [notes, setNotes] = useLocalStorage<Note[]>('study-notes', []);
  const [isEditing, setIsEditing] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const { toast } = useToast();

  const existingNote = notes.find(
    n => n.bookName === bookName && n.chapter === chapter && n.verse === verse
  );

  const handleSave = () => {
    if (!noteContent.trim()) return;

    const newNote: Note = {
      id: `${bookName}-${chapter}-${verse}`,
      bookName,
      chapter,
      verse,
      text: verseText,
      content: noteContent,
      timestamp: Date.now(),
    };

    if (existingNote) {
      setNotes(notes.map(n => n.id === existingNote.id ? newNote : n));
    } else {
      setNotes([...notes, newNote]);
    }

    setIsEditing(false);
    setNoteContent('');
    toast({ title: "Note saved", description: "Your study note has been saved." });
  };

  const handleEdit = () => {
    setNoteContent(existingNote?.content || '');
    setIsEditing(true);
  };

  const handleDelete = () => {
    setNotes(notes.filter(n => n.id !== existingNote?.id));
    toast({ title: "Note deleted", description: "Your study note has been removed." });
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-crimson">Study Notes</CardTitle>
        {existingNote && !isEditing && (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={handleEdit}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {isEditing || !existingNote ? (
          <div className="space-y-4">
            <Textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your study notes here..."
              className="min-h-[120px]"
            />
            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm">
                <Save className="h-4 w-4 mr-2" /> Save
              </Button>
              {existingNote && (
                <Button onClick={() => setIsEditing(false)} size="sm" variant="outline">
                  <X className="h-4 w-4 mr-2" /> Cancel
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="whitespace-pre-wrap">{existingNote.content}</p>
            <p className="text-xs text-muted-foreground mt-4">
              Last updated: {new Date(existingNote.timestamp).toLocaleDateString()}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
