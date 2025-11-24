import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { LandingPage } from './components/LandingPage';
import { CalendarEvent } from './types';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const Root = () => {
  const [showApp, setShowApp] = useState(false);
  const [hasVisited, setHasVisited] = useState(false);

  useEffect(() => {
    // Check if user has data in local storage
    try {
      const storedEvents = window.localStorage.getItem('localcal_events');
      if (storedEvents) {
        const events: CalendarEvent[] = JSON.parse(storedEvents);
        if (events.length > 0) {
          // If user has events, they are a returning user. 
          // We can set a flag, or auto-open app. 
          // For now, let's keep the landing page but maybe auto-redirect if they visited recently?
          // To keep it simple and SEO friendly, we default to Landing, 
          // but if we wanted "App Mode" persistence, we could store a flag 'prefer_app_view'
          const preferApp = window.localStorage.getItem('localcal_prefer_app');
          if (preferApp === 'true') {
             setShowApp(true);
          }
          setHasVisited(true);
        }
      }
    } catch (e) {
      console.warn("Could not read local storage", e);
    }
  }, []);

  const handleLaunch = () => {
    setShowApp(true);
    window.localStorage.setItem('localcal_prefer_app', 'true');
  };

  if (showApp) {
    return <App />;
  }

  return <LandingPage onLaunch={handleLaunch} />;
};

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);