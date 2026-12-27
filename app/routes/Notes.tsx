import { ButtonLink } from "~/components/common/Button";
import { EmptyState } from "~/components/common/EmptyState";
import { Loaded } from "~/components/common/Loaded";
import { SearchBox } from "~/components/common/SearchBox";
import { Page } from "~/components/layout/Page";
import { NoteList } from "~/features/notes/NoteList";
import { useAllNotes } from "~/hooks/useNotes";
import { useSearch } from "~/hooks/useSearch";

export default function Notes() {
  const query = useAllNotes();
  const search = useSearch();
  const hasNotes = !!query.data?.length;
  return (
    <Page narrow title="Notes">
      <div className="head">
        <h1>Notes</h1>
        {hasNotes && <SearchBox label="Search your notes" search={search} />}
      </div>
      <Loaded query={query}>{(notes) => (hasNotes ? <NoteList notes={notes} search={search} /> : <NoNotes />)}</Loaded>
    </Page>
  );
}

function NoNotes() {
  return (
    <EmptyState
      title="No notes yet"
      text="Write a note while a lesson plays. It is saved with the moment in the video."
    >
      <ButtonLink to="/home">Go to Home</ButtonLink>
    </EmptyState>
  );
}
