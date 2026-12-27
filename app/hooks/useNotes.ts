import { useMutation, useQuery } from "@tanstack/react-query";
import noteService from "~/services/noteService";
import { NOTES, queryClient } from "./queryClient";

/** All notes, the newest first. */
export const useAllNotes = () => useQuery({ queryKey: NOTES, queryFn: noteService.all });

/** The notes of one lesson, the oldest first. */
export const useLessonNotes = (lessonId: string) =>
  useQuery({
    queryKey: [...NOTES, lessonId],
    queryFn: () => noteService.ofLesson(lessonId),
    select: (notes) => notes.toReversed()
  });

const onSuccess = () => queryClient.invalidateQueries({ queryKey: NOTES });

export const useAddNote = () => useMutation({ mutationFn: noteService.add, onSuccess });

export const useRemoveNote = () => useMutation({ mutationFn: noteService.remove, onSuccess });

export const useChangeNote = () =>
  useMutation({ mutationFn: ({ id, body }: { id: string; body: string }) => noteService.change(id, body), onSuccess });
