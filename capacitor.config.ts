import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.dcc060be86874fe2b4e0a699cb403207',
  appName: 'Scripture',
  webDir: 'dist',
  server: {
    url: 'https://dcc060be-8687-4fe2-b4e0-a699cb403207.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#1a1a2e',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true
    },
    StatusBar: {
      backgroundColor: '#1a1a2e',
      style: 'DARK'
    }
  },
  android: {
    backgroundColor: '#1a1a2e'
  }
};

export default config;
