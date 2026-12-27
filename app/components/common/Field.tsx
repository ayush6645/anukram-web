import type { ReactNode } from "react";
import "./Field.css";
import { Icon } from "./Icon";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | false;
  children: ReactNode; // one input, select or textarea
}

export function Field({ label, hint, error, children }: Readonly<FieldProps>) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
      {error && (
        <small className="error">
          <Icon name="warning" />
          {error}
        </small>
      )}
    </label>
  );
}
