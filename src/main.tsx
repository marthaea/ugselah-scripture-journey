import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Apply dark mode before render to prevent flash
const storedSettings = localStorage.getItem('scripture-settings');
if (storedSettings) {
  try {
    const settings = JSON.parse(storedSettings);
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    // Ignore parsing errors
  }
}

createRoot(document.getElementById("root")!).render(<App />);
