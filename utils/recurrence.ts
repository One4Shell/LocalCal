import { 
  addDays, 
  addWeeks, 
  addMonths, 
  addYears, 
  isBefore, 
  isAfter, 
  differenceInMinutes, 
  addMinutes 
} from 'date-fns';
import { CalendarEvent, RecurrenceFrequency } from '../types';
import { toWallTime, fromWallTime } from './timezone';

// Helper to add time based on frequency
const addTime = (date: Date, freq: RecurrenceFrequency, interval: number): Date => {
  switch (freq) {
    case 'daily': return addDays(date, interval);
    case 'weekly': return addWeeks(date, interval);
    case 'monthly': return addMonths(date, interval);
    case 'yearly': return addYears(date, interval);
    default: return date;
  }
};

/**
 * Expands recurring events into individual instances within a specific date range.
 * 
 * @param events All calendar events
 * @param start Range start (e.g., start of month)
 * @param end Range end (e.g., end of month)
 * @param timezone Current selected timezone
 * @returns Array of events including generated instances
 */
export const getEventsForRange = (
  events: CalendarEvent[],
  rangeStart: Date,
  rangeEnd: Date,
  timezone: string
): CalendarEvent[] => {
  const result: CalendarEvent[] = [];

  events.forEach(event => {
    // If no recurrence, just check if it falls loosely in range (handled by views usually, but good to filter)
    // Views usually filter by date, but we pass all through here.
    if (!event.recurrence) {
      const eventStart = new Date(event.start);
      // Simple check: if event starts before range end. 
      // (Views usually do precise filtering, we just need to ensure we don't exclude valid ones)
      if (isBefore(eventStart, rangeEnd)) {
        result.push(event);
      }
      return;
    }

    // Handle Recurrence
    const { frequency, interval, until } = event.recurrence;
    
    // We calculate recurrence in Wall Time to ensure 9:00 AM stays 9:00 AM across DST changes
    const originalZonedStart = toWallTime(event.start, timezone);
    const durationMinutes = differenceInMinutes(new Date(event.end), new Date(event.start));
    
    let currentInstanceStart = originalZonedStart;
    
    // Safety break for infinite loops
    let count = 0;
    const maxInstances = 365 * 5; // Limit to 5 years of daily events for performance safety

    const untilDate = until ? toWallTime(until, timezone) : null;

    while (count < maxInstances) {
      // If current instance is beyond the recurrence end date, stop
      if (untilDate && isAfter(currentInstanceStart, untilDate)) break;

      // If current instance is beyond the view range, stop (optimization)
      if (isAfter(currentInstanceStart, rangeEnd)) break;

      const currentInstanceEnd = addMinutes(currentInstanceStart, durationMinutes);

      // If current instance ends after the range starts, it's visible. Add it.
      if (isAfter(currentInstanceEnd, rangeStart)) {
        // Create a transient event instance
        // We keep the SAME ID so editing it opens the main event (updating the series)
        // In a full app, you might handle "exceptions" (single instance changes), but for MVP we update series.
        const instance: CalendarEvent = {
          ...event,
          // We intentionally do NOT change the ID here so drag/drop/click works on the parent.
          // However, React needs keys. Views should use a composite key or we add a transient property.
          start: fromWallTime(currentInstanceStart, timezone).toISOString(),
          end: fromWallTime(currentInstanceEnd, timezone).toISOString(),
        };
        result.push(instance);
      }

      // Move to next instance
      currentInstanceStart = addTime(currentInstanceStart, frequency, interval);
      count++;
    }
  });

  return result;
};