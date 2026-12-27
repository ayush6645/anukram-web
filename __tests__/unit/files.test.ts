import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const MOST = 200; // lines in one file, so that everyone can read it at once

test(`no file has more than ${MOST} lines`, () => {
  const files = ["app", "server", "__tests__"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((name) => /\.(tsx?|css)$/.test(name))
      .map((name) => `${folder}/${name}`)
  );
  const tooLong = files.filter((name) => readFileSync(name, "utf8").split("\n").length > MOST + 1);
  expect(tooLong).toEqual([]);
});
