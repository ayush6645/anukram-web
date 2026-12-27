import { useState } from "react";
import { Field } from "~/components/common/Field";

/** Checks the address when the student leaves the field, and is quiet again when they come back. */
export function EmailField({ autoComplete }: Readonly<{ autoComplete: "username" | "email" }>) {
  const [isWrong, setWrong] = useState(false);
  return (
    <Field label="Email" error={isWrong && "Write the full address, such as asha@example.com."}>
      <input
        name="email"
        type="email"
        autoComplete={autoComplete}
        required
        aria-invalid={isWrong}
        onBlur={({ target }) => setWrong(target.value !== "" && !target.validity.valid)}
        onFocus={() => setWrong(false)}
      />
    </Field>
  );
}
