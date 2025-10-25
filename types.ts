
export interface CalendarEvent {
  summary: string;
  description: string;
  start: [number, number, number, number, number]; // [YYYY, MM, DD, HH, MM]
  end: [number, number, number, number, number]; // [YYYY, MM, DD, HH, MM]
  recurrenceRule?: string; // e.g., 'FREQ=WEEKLY;BYDAY=MO,WE,FR;UNTIL=20241220T235959Z'
}

export enum AppStatus {
    IDLE = 'IDLE',
    PARSING = 'PARSING_PDFS',
    ANALYZING = 'ANALYZING_WITH_AI',
    GENERATING = 'GENERATING_CALENDAR',
    SUCCESS = 'SUCCESS',
    ERROR = 'ERROR'
}
