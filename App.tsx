import React, { useState, useEffect } from 'react';
import { addHours } from 'date-fns';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MonthView } from './components/MonthView';
import { WeekView } from './components/WeekView';
import { DayView } from './components/DayView';
import { EventModal } from './components/EventModal';
import { useLocalStorage } from './utils/storage';
import { CalendarEvent, ViewMode } from './types';
import { getDefaultTimezone, fromWallTime } from './utils/timezone';
import { Plus } from 'lucide-react';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  
  // Sidebar logic: Hidden by default on mobile, visible on desktop
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Initialize sidebar based on screen width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    handleResize(); // Set initial state
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Persistence
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>('localcal_events', []);
  const [timezone, setTimezone] = useLocalStorage<string>('localcal_timezone', getDefaultTimezone());
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('localcal_theme', 'light');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [modalDate, setModalDate] = useState<Date | undefined>(undefined);

  // Apply Theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // CRUD Operations
  const addEvent = (event: CalendarEvent) => {
    setEvents((prev) => [...prev, event]);
  };

  const updateEvent = (updatedEvent: CalendarEvent) => {
    setEvents((prev) => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter(e => e.id !== id));
  };
  
  const importEvents = (newEvents: CalendarEvent[]) => {
      const existingIds = new Set(events.map(e => e.id));
      const uniqueNewEvents = newEvents.filter(e => !existingIds.has(e.id));
      setEvents(prev => [...prev, ...uniqueNewEvents]);
  };

  // Handlers
  const handleDateClick = (date: Date) => {
    setModalDate(date);
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setModalDate(undefined);
    setIsModalOpen(true);
  };

  const handleSaveEvent = (event: CalendarEvent) => {
    if (selectedEvent) {
      updateEvent(event);
    } else {
      addEvent(event);
    }
  };
  
  const openCreateModal = () => {
    setSelectedEvent(null);
    setModalDate(new Date());
    setIsModalOpen(true);
  };

  // Calculate Draft Event for visual feedback
  const draftEvent: CalendarEvent | null = isModalOpen
    ? selectedEvent || (modalDate ? {
        id: 'draft-new-event',
        title: '(New Event)',
        description: '',
        start: fromWallTime(modalDate, timezone).toISOString(),
        end: fromWallTime(addHours(modalDate, 1), timezone).toISOString(),
        color: 'bg-blue-600 opacity-60 border-2 border-dashed border-white ring-2 ring-blue-300' 
      } : null)
    : null;

  return (
    <div className="flex flex-col h-screen h-[100dvh] bg-white dark:bg-gray-900 transition-colors duration-200">
      <Header
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        viewMode={viewMode}
        setViewMode={setViewMode}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
            currentDate={currentDate}
            setCurrentDate={setCurrentDate}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onCreateEvent={openCreateModal}
            events={events}
            onImportEvents={importEvents}
            timezone={timezone}
            onTimezoneChange={setTimezone}
        />

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-900 relative transition-colors duration-200">
          {viewMode === 'month' && (
            <MonthView
              currentDate={currentDate}
              events={events}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onEventUpdate={updateEvent}
              timezone={timezone}
              draftEvent={draftEvent}
            />
          )}
          {viewMode === 'week' && (
            <WeekView
              currentDate={currentDate}
              events={events}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onEventUpdate={updateEvent}
              timezone={timezone}
              draftEvent={draftEvent}
            />
          )}
          {viewMode === 'day' && (
            <DayView
              currentDate={currentDate}
              events={events}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onEventUpdate={updateEvent}
              timezone={timezone}
              draftEvent={draftEvent}
            />
          )}
        </main>
      </div>

      {/* Mobile Floating Action Button */}
      <button
        onClick={openCreateModal}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 rounded-2xl shadow-lg flex items-center justify-center z-40 border border-gray-100 dark:border-gray-700 active:scale-95 transition-transform"
        aria-label="Create Event"
      >
        <Plus size={32} strokeWidth={2.5} />
      </button>

      <EventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
        onDelete={deleteEvent}
        existingEvent={selectedEvent}
        initialDate={modalDate}
        timezone={timezone}
      />
    </div>
  );
};

export default App;