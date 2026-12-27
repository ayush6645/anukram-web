import { readFileSync } from "node:fs";
import { expect, test } from "./support/test";

const FILM = "/media/about.mp4";

test("the film is sent in the parts that a player asks for", async ({ request }) => {
  const film = readFileSync(`public${FILM}`);
  const ask = (range: string) => request.get(FILM, { headers: { Range: range } });
  const part = await ask("bytes=100000-100999");
  expect(part.status()).toBe(206);
  expect(part.headers()["content-range"]).toBe(`bytes 100000-100999/${film.length}`);
  expect((await part.body()).equals(film.subarray(100_000, 101_000))).toBe(true);

  const end = await ask(`bytes=${film.length - 500}-`);
  expect((await end.body()).equals(film.subarray(-500))).toBe(true);
  expect((await ask(`bytes=${film.length}-`)).status()).toBe(416);
  expect((await request.head(FILM)).headers()["accept-ranges"]).toBe("bytes");
});

test("every answer carries the rules for the browser", async ({ request }) => {
  for (const address of ["/", "/home", "/plans/sql", "/nothing-here", "/media/favicon.svg", FILM]) {
    const headers = (await request.get(address)).headers();
    expect.soft(headers["content-security-policy"], address).toContain("default-src 'none'");
    expect.soft(headers["x-content-type-options"], address).toBe("nosniff");
  }
});

test("links from the old website still work", async ({ request }) => {
  const answer = await request.get("/lesson.html?plan=sql&lesson=sql-3&at=60", { maxRedirects: 0 });
  expect(answer.status()).toBe(301);
  expect(answer.headers().location).toMatch(/\/plans\/sql\/lessons\/sql-3\?at=60$/);
  expect((await request.get("/index.html")).url()).toMatch(/:\d+\/$/);
});

test("the Worker answers for what no service has", async ({ request }) => {
  expect((await request.get("/api/nothing/x")).status()).toBe(404);
});
