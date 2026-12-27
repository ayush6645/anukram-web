import { Link, useLocation } from "react-router";
import { Icon, type IconName } from "~/components/common/Icon";
import type { User } from "~/types/user";
import "./MainMenu.css";

const PARTS: [name: string, address: string, icon: IconName][] = [
  ["Home", "/home", "home"],
  ["Plans", "/plans", "plans"],
  ["Calendar", "/calendar", "calendar"],
  ["Quizzes", "/quizzes", "quizzes"],
  ["Notes", "/notes", "notes"]
];

/** The part of the menu that a page belongs to. */
function partOf(pathname: string) {
  if (pathname.endsWith("/quiz")) return "/quizzes";
  const isAboutPlans = ["/plans", "/create", "/building", "/review"].some((start) => pathname.startsWith(start));
  return isAboutPlans ? "/plans" : pathname;
}

/** The menu of the app. On a phone it floats at the bottom of the screen. */
export function MainMenu({ user }: Readonly<{ user?: User }>) {
  const here = partOf(useLocation().pathname);
  const current = (address: string) => (address === here ? "page" : undefined);
  const firstLetter = user && [...user.name][0].toUpperCase();
  return (
    <>
      <nav className="main-menu" aria-label="Main">
        {PARTS.map(([name, address, icon]) => (
          <Link key={name} to={address} aria-current={current(address)}>
            <Icon name={icon} />
            <span>{name}</span>
          </Link>
        ))}
      </nav>
      <Link
        className="me"
        to="/settings"
        aria-current={current("/settings")}
        aria-label={user ? `Settings for ${user.name}` : "Settings"}
      >
        {firstLetter}
      </Link>
    </>
  );
}
