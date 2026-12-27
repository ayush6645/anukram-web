import { useState } from "react";
import { Choices } from "~/components/common/Choices";
import { Field } from "~/components/common/Field";
import { LanguageSelect } from "~/components/common/LanguageSelect";
import { toast } from "~/components/common/toast";
import { type Language, usualLanguage } from "~/utils/languages";
import { remembered } from "~/utils/storage";

type Mode = "light" | "dark";

/** Choices that this browser remembers. */
export function StudyChoices() {
  const [language, setLanguage] = useState(usualLanguage);
  const [mode, setMode] = useState(document.documentElement.dataset.mode as Mode);

  function chooseLanguage(chosen: Language) {
    setLanguage(chosen);
    remembered.set("language", chosen);
    toast("Saved");
  }

  function chooseMode(chosen: Mode) {
    setMode(chosen);
    remembered.set("mode", chosen);
    document.documentElement.dataset.mode = chosen;
  }

  return (
    <>
      <Field label="Video language for new plans">
        <LanguageSelect value={language} onChoose={chooseLanguage} />
      </Field>
      <Choices
        legend="Appearance"
        options={[
          ["light", "Light"],
          ["dark", "Dark"]
        ]}
        isChosen={(value) => value === mode}
        onChoose={chooseMode}
      />
    </>
  );
}
