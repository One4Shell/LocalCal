import { CalendarEvent } from '../types';

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  // Ensure we are outputting valid UTC iCalendar format
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

const formatRRuleDate = (dateString: string): string => {
  const date = new Date(dateString);
  // RRULE UNTIL usually wants just the date or date-time in UTC
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

export const generateICS = (event: CalendarEvent) => {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LocalCal//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}`,
    `DTSTAMP:${formatDate(new Date().toISOString())}`,
    `DTSTART:${formatDate(event.start)}`,
    `DTEND:${formatDate(event.end)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${event.description || ''}`,
  ];

  if (event.recurrence) {
    const { frequency, interval, until } = event.recurrence;
    let rrule = `RRULE:FREQ=${frequency.toUpperCase()};INTERVAL=${interval}`;
    if (until) {
      rrule += `;UNTIL=${formatRRuleDate(until)}`;
    }
    lines.push(rrule);
  }

  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return lines.join('\r\n');
};

export const downloadICS = (event: CalendarEvent) => {
  const icsContent = generateICS(event);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadDatabase = (events: CalendarEvent[]) => {
  const jsonContent = JSON.stringify(events, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `localcal_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};