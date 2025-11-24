export type ViewMode = 'month' | 'week' | 'day';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
  until?: string; // ISO 8601 string
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  start: string; // ISO 8601 string
  end: string;   // ISO 8601 string
  color: string; // Tailwind color class or hex
  recurrence?: RecurrenceRule;
}

export interface CalendarContextType {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  events: CalendarEvent[];
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string) => void;
  importEvents: (events: CalendarEvent[]) => void;
}