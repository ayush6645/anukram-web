import type { ComponentProps } from "react";
import { Link, type LinkProps } from "react-router";
import "./Button.css";

type Look = "main" | "plain" | "bright" | "bad";

interface ButtonProps extends ComponentProps<"button"> {
  look?: Look;
  busy?: boolean;
  busyWords?: string; // shown while it works
}

/** While it is busy, a second click does nothing. */
export function Button({
  look = "main",
  busy = false,
  busyWords,
  type = "button",
  className = "",
  onClick,
  children,
  ...rest
}: Readonly<ButtonProps>) {
  return (
    <button
      {...rest}
      type={type}
      className={`btn ${look} ${className}`}
      aria-busy={busy}
      onClick={busy ? (event) => event.preventDefault() : onClick}
    >
      {busy && busyWords ? busyWords : children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  look?: Look;
}

export function ButtonLink({ look = "main", ...rest }: Readonly<ButtonLinkProps>) {
  return <Link {...rest} className={`btn ${look}`} />;
}

/** A button that looks like words. */
export function TextButton({ busy = false, ...rest }: Readonly<ComponentProps<"button"> & { busy?: boolean }>) {
  return <button type="button" {...rest} className="text-btn" aria-busy={busy} disabled={busy} />;
}
