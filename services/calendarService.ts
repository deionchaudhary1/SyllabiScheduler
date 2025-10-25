import { CalendarEvent } from '../types';

// Helper to format date array to iCal format (YYYYMMDDTHHMMSSZ)
const formatDate = (date: [number, number, number, number, number]): string => {
  const [year, month, day, hour, minute] = date;
  const d = new Date(Date.UTC(year, month - 1, day, hour, minute));
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

// Generates a unique ID
const generateUid = () => {
    return 'uid-' + Date.now() + Math.random().toString(16).substring(2);
}

export const createIcsFile = (events: CalendarEvent[]): string => {
  let icsString = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SyllabusToCalendarAI//EN',
    'CALSCALE:GREGORIAN',
  ].join('\r\n');

  events.forEach(event => {
    const eventLines = [
      'BEGIN:VEVENT',
      `UID:${generateUid()}`,
      `DTSTAMP:${formatDate([new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate(), new Date().getHours(), new Date().getMinutes()])}`,
      `DTSTART:${formatDate(event.start)}`,
      `DTEND:${formatDate(event.end)}`,
      `SUMMARY:${event.summary}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
    ];

    if (event.recurrenceRule) {
      eventLines.push(`RRULE:${event.recurrenceRule}`);
    }

    eventLines.push('END:VEVENT');
    icsString += '\r\n' + eventLines.join('\r\n');
  });

  icsString += '\r\nEND:VCALENDAR';
  return icsString;
};
