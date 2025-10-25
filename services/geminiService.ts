import { GoogleGenAI, Type } from "@google/genai";
import { CalendarEvent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: 'A concise title for the event (e.g., "Assignment 1 Due", "Midterm Exam", "Weekly Lecture").'
        },
        description: {
          type: Type.STRING,
          description: 'A brief description of the event, including the course name or any relevant details.'
        },
        start: {
          type: Type.ARRAY,
          description: 'The start time as an array of numbers: [YYYY, MM, DD, HH, MM]. Use 24-hour format for HH.',
          items: { type: Type.NUMBER }
        },
        end: {
          type: Type.ARRAY,
          description: 'The end time as an array of numbers: [YYYY, MM, DD, HH, MM]. Use 24-hour format for HH.',
          items: { type: Type.NUMBER }
        },
        recurrenceRule: {
          type: Type.STRING,
          description: "Optional. An iCalendar (RFC 5545) RRULE string if the event is recurring (e.g., 'FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20241220T235959Z'). Only for recurring classes or labs."
        }
      },
      required: ['summary', 'description', 'start', 'end']
    }
};

export const analyzeSyllabi = async (syllabiText: string): Promise<CalendarEvent[]> => {
  
  const systemInstruction = `You are an expert assistant specialized in parsing academic syllabi. Your task is to meticulously extract all important dates and transform them into a structured JSON format suitable for creating calendar events.

    You must identify three types of events:
    1.  **One-time events:** Assignments, homework, project due dates, quizzes, midterms, and final exams.
    2.  **Recurring events:** Regularly scheduled lectures, labs, or tutorials.
    3.  **Holidays or breaks:** University-wide holidays mentioned in the syllabus.

    Guidelines for extraction:
    -   Assume the current year is ${new Date().getFullYear()} unless a different year is explicitly mentioned.
    -   For recurring classes, find the start date, end date, and days of the week. Construct a valid iCalendar RRULE string. For example, a class on Tuesdays and Thursdays ending on Dec 20, 2024, would be 'FREQ=WEEKLY;BYDAY=TU,TH;UNTIL=20241220T235959Z'.
    -   For due dates, often given without a time, assume they are due at 23:59 (11:59 PM) on that day. Create a one-hour event ending at 23:59. For example, an assignment due on Oct 5th would have a start time of [YYYY, 10, 5, 23, 0] and end time of [YYYY, 10, 5, 23, 59].
    -   For exams or specific timed events, use the exact times provided.
    -   The 'summary' should be clear and concise (e.g., "HW 2 Due: Intro to AI", "Midterm 1: Organic Chemistry").
    -   The 'description' should add context, like the full course name.
    -   All date and time values must be numbers.
    -   Carefully analyze all provided text from multiple syllabi and consolidate all events into a single list.
    -   Return an empty array if no events can be found.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: `Here is the combined text from one or more syllabi:\n\n---\n\n${syllabiText}\n\n---\n\nPlease extract all calendar events based on these documents.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
      }
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      return [];
    }

    const events = JSON.parse(jsonText);
    return events as CalendarEvent[];

  } catch (error) {
    console.error("Error analyzing syllabi with Gemini:", error);
    throw new Error("The AI failed to process the syllabus text. The content might be in an unsupported format or too complex.");
  }
};
