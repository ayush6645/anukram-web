/** The server sends the right choice and the reason only after the student has chosen. */
export interface QuizQuestion {
  id: string;
  question: string;
  choices: string[];
  at_second: number;
  chosen: number | null;
  right_choice: number | null;
  why: string | null;
}

export interface Quiz {
  id: string;
  questions: QuizQuestion[];
}

export interface QuizScore {
  lesson_id: string;
  youtube_id: string;
  created_at: string;
  questions: number;
  answered: number;
  right: number;
}
