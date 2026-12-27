import { type FormEvent, useState } from "react";
import { Button, TextButton } from "~/components/common/Button";
import { useAddNote, useLessonNotes, useRemoveNote } from "~/hooks/useNotes";
import { MomentButton } from "../MomentButton";
import "./LessonNotes.css";

interface LessonNotesProps {
  lessonId: string;
  secondNow: () => number | null;
  onMoment: (second: number) => void;
}

/** A note keeps the moment of the video. */
export function LessonNotes({ lessonId, secondNow, onMoment }: Readonly<LessonNotesProps>) {
  const { data: notes, error } = useLessonNotes(lessonId);
  const [typed, setTyped] = useState("");
  const add = useAddNote();
  const remove = useRemoveNote();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (add.isPending) return;
    add.mutate({ lesson_id: lessonId, body: typed, at_second: secondNow() }, { onSuccess: () => setTyped("") });
  }

  return (
    <>
      <div className="newest-last">
        <div>
          {error && <p role="alert">{error.message}</p>}
          {notes?.length === 0 && <p>You can write notes here as you watch.</p>}
          {notes?.map(({ note_id, at_second, body }) => (
            <div key={note_id} className="lesson-note">
              <b>{at_second === null ? "Note" : <MomentButton short second={at_second} onOpen={onMoment} />}</b>
              <div>
                <p>{body}</p>
                <TextButton
                  busy={remove.isPending && remove.variables === note_id}
                  onClick={() => remove.mutate(note_id)}
                >
                  Delete
                </TextButton>
              </div>
            </div>
          ))}
        </div>
      </div>
      <form onSubmit={submit}>
        <input
          aria-label="Add a note"
          placeholder="Add a note"
          maxLength={5000}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          required
        />
        <Button type="submit" look="bright" busy={add.isPending}>
          Add
        </Button>
      </form>
    </>
  );
}
