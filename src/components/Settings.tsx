import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { BIBLE_VERSIONS } from "@/lib/api";

interface SettingsProps {
  version: string;
  onVersionChange: (version: string) => void;
}

export const Settings = ({ version, onVersionChange }: SettingsProps) => {
  const { toast } = useToast();
  const [settings, setSettings] = useLocalStorage('scripture-settings', {
    fontSize: 16,
    darkMode: false,
    audioSpeed: 1.0,
    notifications: true,
    autoBookmark: false,
    readingReminders: true,
  });

  // Apply dark mode on mount
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const updateSetting = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Apply dark mode immediately
    if (key === 'darkMode') {
      if (value) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    
    toast({
      title: "Setting updated",
      description: `${key.replace(/([A-Z])/g, ' $1').toLowerCase()} has been updated.`,
    });
  };

  const resetSettings = () => {
    setSettings({
      fontSize: 16,
      darkMode: false,
      audioSpeed: 1.0,
      notifications: true,
      autoBookmark: false,
      readingReminders: true,
    });
    onVersionChange('web');
    toast({
      title: "Settings reset",
      description: "All settings have been reset to default values.",
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-3 sm:p-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-crimson text-primary">Settings</h1>
        <p className="text-muted-foreground">Customize your reading experience</p>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader><CardTitle className="text-lg font-crimson text-primary">Bible Version</CardTitle></CardHeader>
        <CardContent>
          <Select value={version} onValueChange={onVersionChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select version" />
            </SelectTrigger>
            <SelectContent>
              {BIBLE_VERSIONS.map((v) => (
                <SelectItem key={v.code} value={v.code}>{v.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader><CardTitle className="text-lg font-crimson text-primary">Reading Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label>Font Size: {settings.fontSize}px</Label>
            <Slider value={[settings.fontSize]} onValueChange={(value) => updateSetting('fontSize', value[0])} max={24} min={12} step={1} />
          </div>
          <div className="flex items-center justify-between">
            <div><Label>Dark Mode</Label><p className="text-sm text-muted-foreground">Toggle dark theme</p></div>
            <Switch checked={settings.darkMode} onCheckedChange={(value) => updateSetting('darkMode', value)} />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader><CardTitle className="text-lg font-crimson text-primary">Audio Settings</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Label>Audio Speed: {settings.audioSpeed}x</Label>
            <Slider value={[settings.audioSpeed]} onValueChange={(value) => updateSetting('audioSpeed', value[0])} max={2.0} min={0.5} step={0.1} />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/20">
        <CardHeader><CardTitle className="text-lg font-crimson text-primary">App Information</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Version</Label>
            <span className="text-sm font-mono text-muted-foreground">1.0.0</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Last updated: December 17, 2024
          </p>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button onClick={resetSettings} variant="outline" className="w-full sm:w-auto px-8">Reset All Settings</Button>
      </div>
    </div>
  );
};