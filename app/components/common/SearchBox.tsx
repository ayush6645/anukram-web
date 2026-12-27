import { placeOf, type Search } from "~/hooks/useSearch";
import { Icon } from "./Icon";
import "./SearchBox.css";

interface SearchBoxProps {
  label: string;
  search: Search;
}

export function SearchBox({ label, search }: Readonly<SearchBoxProps>) {
  return (
    <span className="search-box">
      <input
        id={search.id}
        type="search"
        placeholder={label}
        aria-label={label}
        value={search.typed}
        onChange={(event) => search.setTyped(event.target.value)}
      />
      {search.word && (
        <button type="button" aria-label="Clear search" onClick={search.clear}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}

/** How many were found. */
export function SearchResult({ search, found }: Readonly<{ search: Search; found: number }>) {
  return (
    <p className="search-result" role="status">
      {search.word && found > 0 && `${found} found`}
      {search.word && !found && (
        <>
          Nothing found for "{search.word}".{" "}
          <button className="text-btn" type="button" onClick={search.clear}>
            Clear search
          </button>
        </>
      )}
    </p>
  );
}

/** The text, with the word that was searched marked in it. */
export function Highlight({ text, word }: Readonly<{ text: string; word: string }>) {
  const at = placeOf(word, text);
  if (at < 0) return text;
  const end = at + word.length;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, end)}</mark>
      {text.slice(end)}
    </>
  );
}
