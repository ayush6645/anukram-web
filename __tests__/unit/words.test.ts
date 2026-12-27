import { expect, test } from "vitest";
import { pageAfterSignIn, signInPage } from "~/utils/addresses";
import { clock, count } from "~/utils/words";

test.each([
  [0, "00:00"],
  [134, "02:14"],
  [59.9, "00:59"],
  [3734, "1:02:14"]
])("%d seconds are %s", (seconds, words) => expect(clock(seconds)).toBe(words));

test("only one is without an s", () => {
  expect([0, 1, 2].map((number) => count(number, "lesson"))).toEqual(["0 lessons", "1 lesson", "2 lessons"]);
});

test("signing in leads back to the page that asked for it", () => {
  const [, search] = signInPage("/create?topic=C++ & SQL").split("?");
  expect(pageAfterSignIn(search)).toBe("/create?topic=C++ & SQL");
});

test.each([
  "",
  "?next=//evil.example",
  "?next=/%5Cevil.example",
  "?next=https://evil.example",
  "?next=javascript:alert(1)"
])("signing in never leads to another website: %s", (search) => expect(pageAfterSignIn(search)).toBe("/home"));
