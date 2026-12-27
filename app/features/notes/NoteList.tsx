import { Link } from "react-router";
import { SearchResult } from "~/components/common/SearchBox";
import { placeOf, type Search } from "~/hooks/useSearch";
import type { Note } from "~/types/note";
import { lessonPage } from "~/utils/addresses";
import { lineOf } from "~/utils/studyPlan";
import "./NoteList.css";
import { NoteRow } from "./NoteRow";

interface NoteListProps {
  notes: Note[];
  search: Search;
}

/** The notes of each lesson, with the name of the lesson above them. */
export function NoteList({ notes, search }: Readonly<NoteListProps>) {
  const { word } = search;
  const shown = word ? notes.filter((note) => placeOf(word, note.body) >= 0) : notes;
  const groups = [...Map.groupBy(shown, (note) => note.lesson_id).values()];
  return (
    <div className="note-list">
      <SearchResult search={search} found={shown.length} />
      {groups.map((group) => {
        const [{ plan_id, lesson_id, lesson_title, module_position }] = group;
        const link = lessonPage(plan_id, lesson_id);
        return (
          <section key={lesson_id} className={`line-${lineOf(module_position)}`}>
            <h2 className="plate">
              <Link to={link}>{lesson_title}</Link>
            </h2>
            <ul className="list">
              {group.map((note) => (
                <NoteRow key={note.note_id} note={note} lessonLink={link} word={word} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
