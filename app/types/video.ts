import type { Language } from "~/utils/languages";
import type { Level } from "./plan";

/** What the AI needs to know to find the videos of a lesson. */
export interface LessonTopic {
  topic: string;
  title: string;
  goal: string;
  level: Level;
  language: Language;
}

export interface Feedback {
  liked: boolean | null;
  comment: string | null;
}

export interface Video extends Feedback {
  youtube_id: string;
  title: string;
  match: number | null; // how well it teaches the lesson, from 0 to 100. Null until the AI has watched it
}

export interface Summary {
  paragraphs: string[];
  points: { point: string; at_second: number }[];
}

export interface Answer {
  answer: string | null; // null when the video does not cover the question
  moments: number[]; // seconds in the video where it is said
}

export interface AskedQuestion extends Answer {
  youtube_id: string;
  question: string;
}
