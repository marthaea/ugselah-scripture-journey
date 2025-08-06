import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { BIBLE_VERSIONS } from "@/lib/api";
import { Monitor, Moon, Sun, Type, Volume2, Bookmark, Bell } from "lucide-react";

interface SettingsProps {
  version: string;
  onVersionChange: (version: string) => void;
}

export const Settings = ({ version, onVersionChange }: SettingsProps) => {
  const [fontSize, setFontSize] = useState(16);
  const [darkMode, setDarkMode] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1);
  const [notifications, setNotifications] = useState(true);
  const [autoBookmark, setAutoBookmark] = useState(false);
  const [readingReminders, setReadingReminders] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('scripture-settings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setFontSize(settings.fontSize || 16);
      setDarkMode(settings.darkMode || false);
      setAudioSpeed(settings.audioSpeed || 1);
      setNotifications(settings.notifications ?? true);
      setAutoBookmark(settings.autoBookmark || false);
      setReadingReminders(settings.readingReminders || false);
    }
  }, []);

  const saveSettings = () => {
    const settings = {
      fontSize,
      darkMode,
      audioSpeed,
      notifications,
      autoBookmark,
      readingReminders,
      version
    };
    localStorage.setItem('scripture-settings', JSON.stringify(settings));
    toast({
      title: "Settings saved",
      description: "Your preferences have been saved successfully."
    });
  };

  const resetSettings = () => {
    setFontSize(16);
    setDarkMode(false);
    setAudioSpeed(1);
    setNotifications(true);
    setAutoBookmark(false);
    setReadingReminders(false);
    onVersionChange('kjv');
    localStorage.removeItem('scripture-settings');
    toast({
      title: "Settings reset",
      description: "All settings have been reset to defaults."
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-crimson text-primary">Settings</h2>
        <p className="text-muted-foreground">Customize your Scripture reading experience</p>
      </div>

      {/* Bible Version */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-crimson">
            <Bookmark className="w-5 h-5" />
            Bible Translation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="version">Select Bible Version</Label>
            <Select value={version} onValueChange={onVersionChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BIBLE_VERSIONS.map((v) => (
                  <SelectItem key={v.code} value={v.code}>
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{v.code.toUpperCase()}</span>
                      <span className="text-sm text-muted-foreground">{v.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reading Preferences */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-crimson">
            <Type className="w-5 h-5" />
            Reading Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="fontSize">Font Size: {fontSize}px</Label>
            <Slider
              id="fontSize"
              min={12}
              max={24}
              step={1}
              value={[fontSize]}
              onValueChange={(value) => setFontSize(value[0])}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="darkMode" className="text-base">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Use dark theme for better readability</p>
            </div>
            <Switch
              id="darkMode"
              checked={darkMode}
              onCheckedChange={setDarkMode}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="autoBookmark" className="text-base">Auto Bookmark</Label>
              <p className="text-sm text-muted-foreground">Automatically bookmark your reading progress</p>
            </div>
            <Switch
              id="autoBookmark"
              checked={autoBookmark}
              onCheckedChange={setAutoBookmark}
            />
          </div>
        </CardContent>
      </Card>

      {/* Audio Settings */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-crimson">
            <Volume2 className="w-5 h-5" />
            Audio Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="audioSpeed">Audio Speed: {audioSpeed}x</Label>
            <Slider
              id="audioSpeed"
              min={0.5}
              max={2}
              step={0.1}
              value={[audioSpeed]}
              onValueChange={(value) => setAudioSpeed(value[0])}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl font-crimson">
            <Bell className="w-5 h-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notifications" className="text-base">Enable Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive notifications for daily verses and reminders</p>
            </div>
            <Switch
              id="notifications"
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="readingReminders" className="text-base">Reading Reminders</Label>
              <p className="text-sm text-muted-foreground">Daily reminders to read Scripture</p>
            </div>
            <Switch
              id="readingReminders"
              checked={readingReminders}
              onCheckedChange={setReadingReminders}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card className="border-0 shadow-gentle bg-card/80 backdrop-blur-sm">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={saveSettings} className="flex-1">
              Save Settings
            </Button>
            <Button variant="outline" onClick={resetSettings} className="flex-1">
              Reset to Defaults
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};