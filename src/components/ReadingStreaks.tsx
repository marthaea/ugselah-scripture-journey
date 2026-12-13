import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { calculateStreaks as calculateStreaks_, localDateKey } from "@/lib/readingLogic";
import { Flame, Trophy, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ReadingDay {
  date: string;
  chaptersRead: number;
}

interface ReadingStreaksProps {
  onReadingComplete?: () => void;
}

export const ReadingStreaks = ({ onReadingComplete }: ReadingStreaksProps) => {
  const [readingHistory, setReadingHistory] = useLocalStorage<ReadingDay[]>('reading-history-streak', []);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalDays, setTotalDays] = useState(0);

  useEffect(() => {
    calculateStreaks();
  }, [readingHistory]);

  const calculateStreaks = () => {
    const summary = calculateStreaks_(readingHistory, localDateKey());
    setCurrentStreak(summary.current);
    setLongestStreak(summary.longest);
    setTotalDays(summary.totalDays);
  };

  const achievements = [
    { name: "First Steps", icon: "🎯", unlocked: totalDays >= 1, requirement: "Read 1 day" },
    { name: "Consistent Reader", icon: "📚", unlocked: currentStreak >= 7, requirement: "7-day streak" },
    { name: "Dedicated Scholar", icon: "🎓", unlocked: currentStreak >= 30, requirement: "30-day streak" },
    { name: "Scripture Master", icon: "👑", unlocked: totalDays >= 100, requirement: "Read 100 days" },
    { name: "Year of Faith", icon: "⭐", unlocked: currentStreak >= 365, requirement: "365-day streak" },
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader>
          <CardTitle className="text-lg font-crimson flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            Reading Streaks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <Flame className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <p className="text-3xl font-bold text-primary">{currentStreak}</p>
              <p className="text-sm text-muted-foreground">Current Streak</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
              <p className="text-3xl font-bold text-primary">{longestStreak}</p>
              <p className="text-sm text-muted-foreground">Longest Streak</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/30">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="text-3xl font-bold text-primary">{totalDays}</p>
              <p className="text-sm text-muted-foreground">Total Days</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader>
          <CardTitle className="text-lg font-crimson">Achievements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {achievements.map((achievement, index) => (
            <div 
              key={index}
              className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                achievement.unlocked 
                  ? 'bg-muted/50 border border-primary/20' 
                  : 'bg-muted/20 opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{achievement.icon}</span>
                <div>
                  <p className="font-semibold">{achievement.name}</p>
                  <p className="text-xs text-muted-foreground">{achievement.requirement}</p>
                </div>
              </div>
              {achievement.unlocked && (
                <Badge variant="outline" className="bg-primary/10">
                  Unlocked
                </Badge>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
