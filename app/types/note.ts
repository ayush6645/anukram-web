export interface NewNote {
  lesson_id: string;
  body: string;
  at_second: number | null; // the moment in the video
}

export interface Note extends NewNote {
  note_id: string;
  plan_id: string;
  lesson_title: string;
  module_position: number;
}
