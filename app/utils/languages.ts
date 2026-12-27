import { remembered } from "./storage";

/** The languages of the videos. The website itself is in English. */
export const LANGUAGES = { hi: "Hindi", en: "English", mr: "Marathi", ta: "Tamil", te: "Telugu" };

export type Language = keyof typeof LANGUAGES;

/** The one that was chosen in Settings. */
export function usualLanguage(): Language {
  const chosen = remembered.get("language") ?? "";
  return chosen in LANGUAGES ? (chosen as Language) : "en";
}
