import { toZonedTime, fromZonedTime } from 'date-fns-tz';

// Get the system timezone as default
export const getDefaultTimezone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

// Convert a UTC ISO string (or Date) to a Date object representing the time in the target timezone
// The returned Date object's 'local' getters (getHours, etc) will return the values for the target timezone
export const toWallTime = (date: Date | string, timezone: string): Date => {
  return toZonedTime(date, timezone);
};

// Convert a "Wall Time" Date (where local getters represent the desired time) back to a UTC Date
// used for storing the event
export const fromWallTime = (date: Date | string, timezone: string): Date => {
  return fromZonedTime(date, timezone);
};
