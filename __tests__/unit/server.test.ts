import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import { newAddress } from "../../server/oldLinks";
import { isPage, openPage } from "../../server/pages";
import { askService } from "../../server/services";

const HERE = "https://anukram.example";

/** Our Worker, with a service that answers everything. */
function makeWorld({ isFast = false } = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const headers = { "Set-Cookie": "session=1", "X-Secret-Header": "no", "Content-Type": "application/json" };
    return new Response("{}", { headers });
  });
  const env = {
    SERVICES: { identity: "https://identity.example" },
    WEBSITE_KEY: "website-key",
    GOOGLE_KEY: "",
    SPEED: { limit: async () => ({ success: !isFast }) },
    ASSETS: { fetch: async () => new Response("<html></html>") }
  } as unknown as Env;
  return { env, calls };
}

afterEach(() => vi.unstubAllGlobals());

test("the Worker knows every address of the website", () => {
  const paths = [...readFileSync("app/routes.ts", "utf8").matchAll(/(?:page\(|path: )"(\/[^"]*)"/g)].map(
    ([, path]) => path
  );
  expect(paths.length).toBeGreaterThan(15);
  expect(paths.filter((path) => !isPage(path.replaceAll(/:\w+/g, "x1")))).toEqual([]);
});

test.each(["/nothing", "/plans/a/b", "/plans/a/lessons", "/home/x", "/plan"])("%s is not a page", async (path) => {
  expect(isPage(path)).toBe(false);
  expect((await openPage(new Request(HERE + path), makeWorld().env)).status).toBe(404);
});

test.each([
  ["/index.html", "/index"],
  ["/home.html", "/home"],
  ["/create.html?topic=C%2B%2B", "/create?topic=C%2B%2B"],
  ["/plan.html?id=7", "/plans/7"],
  ["/lesson.html?plan=7&lesson=8&at=60", "/plans/7/lessons/8?at=60"],
  ["/quiz.html?plan=7&lesson=8", "/plans/7/lessons/8/quiz"],
  ["/plan.html?id=../../evil", "/plans/..%2F..%2Fevil"]
])("the old link %s goes to %s", (old, address) => expect(newAddress(new URL(HERE + old))).toBe(address));

test("a request goes to its service, with our key and the address of the visitor", async () => {
  const { env, calls } = makeWorld();
  const headers = {
    Cookie: "session=1",
    "CF-Connecting-IP": "203.0.113.7",
    "X-Real-IP": "1.1.1.1",
    "X-Website-Key": "guess"
  };
  const answer = await askService(new Request(`${HERE}/api/identity/me?a=1`, { headers }), env);
  expect(calls[0].url).toBe("https://identity.example/me?a=1");
  expect(Object.fromEntries(calls[0].init.headers as Headers)).toEqual({
    cookie: "session=1",
    "x-real-ip": "203.0.113.7",
    "x-website-key": "website-key"
  });
  expect(answer.headers.get("Set-Cookie")).toBe("session=1");
  expect(answer.headers.get("X-Secret-Header")).toBeNull();
  expect(answer.headers.get("Cache-Control")).toBe("no-store");
});

test("what is unknown, too big or too often never reaches a service", async () => {
  const { env, calls } = makeWorld();
  const big = { method: "POST", body: "x", headers: { "Content-Length": "2000000" } };
  expect((await askService(new Request(`${HERE}/api/constructor/x`), env)).status).toBe(404);
  expect((await askService(new Request(`${HERE}/api/identity/x`, big), env)).status).toBe(413);
  const { env: busy } = makeWorld({ isFast: true });
  expect((await askService(new Request(`${HERE}/api/identity/me`), busy)).status).toBe(429);
  expect(calls).toEqual([]);
});
