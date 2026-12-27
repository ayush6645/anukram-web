import { readdirSync, readFileSync, statSync } from "node:fs";
import { expect, test } from "vitest";
import { LENGTH } from "~/features/film/filmWords";

const MOST = 200; // lines in one file, so that everyone can read it at once
const SLOW = 1.5; // Mbit/s: a connection like this plays the film without a stop

test(`no file has more than ${MOST} lines`, () => {
  const files = ["app", "server", "__tests__"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((name) => /\.(tsx?|css)$/.test(name))
      .map((name) => `${folder}/${name}`)
  );
  const tooLong = files.filter((name) => readFileSync(name, "utf8").split("\n").length > MOST + 1);
  expect(tooLong).toEqual([]);
});

test("the film is light enough for a slow connection", () => {
  const megabits = (statSync("public/media/about.mp4").size * 8) / 1e6;
  expect(megabits / LENGTH).toBeLessThan(SLOW);
});
