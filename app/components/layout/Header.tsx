import type { ReactNode } from "react";
import { Link } from "react-router";
import "./Header.css";
import { Logo } from "./Logo";

interface HeaderProps {
  home: string; // where the logo leads
  children: ReactNode; // the menu
}

export function Header({ home, children }: Readonly<HeaderProps>) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="header">
        <Link to={home} aria-label="anukram">
          <Logo />
        </Link>
        {children}
      </header>
    </>
  );
}
