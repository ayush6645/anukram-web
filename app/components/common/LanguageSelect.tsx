import { type Language, LANGUAGES } from "~/utils/languages";

interface LanguageSelectProps {
  value: Language;
  onChoose: (language: Language) => void;
}

export function LanguageSelect({ value, onChoose }: Readonly<LanguageSelectProps>) {
  return (
    <select value={value} onChange={(event) => onChoose(event.target.value as Language)}>
      {Object.entries(LANGUAGES).map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
