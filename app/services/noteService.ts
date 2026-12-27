import type { NewNote, Note } from "~/types/note";
import apiClient, { address } from "./apiClient";

const noteService = {
  all: () => apiClient.get<Note[]>("learning/notes"),
  ofLesson: (lessonId: string) => apiClient.get<Note[]>(address`learning/notes?lesson_id=${lessonId}`),
  add: (note: NewNote) => apiClient.post("learning/notes", note),
  change: (noteId: string, body: string) => apiClient.patch(address`learning/notes/${noteId}`, { body }),
  remove: (noteId: string) => apiClient.delete(address`learning/notes/${noteId}`)
};

export default noteService;
