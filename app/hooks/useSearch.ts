import { useId, useState } from "react";

/** What a student types in a search field. */
export function useSearch() {
  const id = useId(); // of the field
  const [typed, setTyped] = useState("");

  function clear() {
    setTyped("");
    document.getElementById(id)?.focus();
  }

  return { id, typed, word: typed.trim(), setTyped, clear };
}

export type Search = ReturnType<typeof useSearch>;

/** Where the word is in the text, big or small letters. -1 when it is not there. */
export const placeOf = (word: string, text: string) => (word ? text.toLowerCase().indexOf(word.toLowerCase()) : -1);
