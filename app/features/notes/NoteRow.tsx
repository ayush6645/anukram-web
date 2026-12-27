import { type FormEvent, useState } from "react";
import { Link } from "react-router";
import { TextButton } from "~/components/common/Button";
import { Highlight } from "~/components/common/SearchBox";
import { toast } from "~/components/common/toast";
import { useAddNote, useChangeNote, useRemoveNote } from "~/hooks/useNotes";
import type { Note } from "~/types/note";
import { momentPage } from "~/utils/addresses";
import { clock } from "~/utils/words";
import "./NoteRow.css";

interface NoteRowProps {
  note: Note;
  lessonLink: string;
  word: string; // from the search
}

/** One note: it can be changed in its place, and deleted with a way back. */
export function NoteRow({ note, lessonLink, word }: Readonly<NoteRowProps>) {
  const { note_id: id, lesson_id, body, at_second } = note;
  const [isOpen, setOpen] = useState(false);
  const change = useChangeNote();
  const remove = useRemoveNote();
  const add = useAddNote();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = String(new FormData(event.currentTarget).get("body")).trim();
    const onSuccess = () => {
      setOpen(false);
      toast("Note saved");
    };
    change.mutate({ id, body: typed }, { onSuccess });
  }

  const removeWithUndo = () =>
    remove.mutate(id, { onSuccess: () => toast("Note deleted", () => add.mutate({ lesson_id, body, at_second })) });

  return (
    <li>
      <form className="note-row" onSubmit={save}>
        <Link className="digits" to={at_second ? momentPage(lessonLink, at_second) : lessonLink}>
          {at_second === null ? "Note" : clock(at_second)}
        </Link>
        {isOpen ? (
          <textarea
            name="body"
            aria-label="Your note"
            rows={1}
            maxLength={5000}
            defaultValue={body}
            autoFocus
            required
          />
        ) : (
          <span>
            <Highlight text={body} word={word} />
          </span>
        )}
        <span>
          {isOpen ? (
            <TextButton key="save" type="submit" busy={change.isPending}>
              Save
            </TextButton>
          ) : (
            <TextButton key="edit" onClick={() => setOpen(true)}>
              Edit
            </TextButton>
          )}
          <TextButton busy={remove.isPending} onClick={removeWithUndo}>
            Delete
          </TextButton>
        </span>
      </form>
    </li>
  );
}
