import { useId, useState } from "react";
import { Button } from "~/components/common/Button";
import { count } from "~/utils/words";
import "./PasswordField.css";

const SHORTEST = 10;
const LONGEST = 200;

/** A new password also says how many characters are still needed. */
export function PasswordField({ isNew = false }: Readonly<{ isNew?: boolean }>) {
  const [typed, setTyped] = useState("");
  const [isShown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="field password-field">
      <label htmlFor={id}>Password</label>
      <div>
        <input
          id={id}
          name="password"
          type={isShown ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? SHORTEST : undefined}
          maxLength={LONGEST}
          required
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <Button look="plain" onClick={() => setShown(!isShown)}>
          {isShown ? "Hide" : "Show"}
        </Button>
      </div>
      {isNew && <LengthHint length={typed.length} />}
    </div>
  );
}

function LengthHint({ length }: Readonly<{ length: number }>) {
  const missing = SHORTEST - length;
  const isEnough = missing <= 0;
  const words = isEnough ? "Long enough" : length ? `${count(missing, "more character")} needed` : null;
  return (
    <small role="status" className={isEnough ? "enough" : ""}>
      {words ?? `At least ${SHORTEST} characters`}
    </small>
  );
}
