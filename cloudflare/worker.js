import { passFor } from "./google.js";

// Cloudflare sends our files by itself. This runs only for what it cannot do.
const FILM = "/media/about.mp4";
const PASSED_ON = ["Cookie", "Origin", "Content-Type"];
const LARGEST = 1_000_000; // bytes; the biggest plan is far smaller
const PASSED_BACK = ["Content-Type", "Set-Cookie"];

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const file = (path) => env.ASSETS.fetch(new URL(path, request.url));

    if (pathname.startsWith("/api/")) return ask(request, env);
    if (pathname === FILM) return part(await file(FILM), env.FILM_SIZE, request.headers.get("Range"));
    if (pathname === "/") return file("/index.html");
    const page = await file("/not-found.html");
    return new Response(page.body, { status: 404, headers: page.headers });
  },
};

/** Passes a request on to one of our services: /api/learning/plans becomes /plans of learning-service. */
async function ask(request, { SERVICES, WEBSITE_KEY, GOOGLE_KEY, SPEED }) {
  const visitor = request.headers.get("CF-Connecting-IP"); // from Cloudflare, never from the visitor
  if (!(await SPEED.limit({ key: visitor })).success) return refuse(429, "Too many requests. Try again in a minute.");
  if (request.body && !(Number(request.headers.get("Content-Length") ?? NaN) <= LARGEST)) return refuse(413, "This is too big.");

  const { pathname, search } = new URL(request.url);
  const [, name, path] = /^\/api\/(\w+)(\/.*)$/.exec(pathname) ?? [];
  if (!Object.hasOwn(SERVICES, name)) return refuse(404, "This does not exist.");

  const headers = copy(request.headers, PASSED_ON);
  headers.set("X-Website-Key", WEBSITE_KEY); // the services refuse everyone else
  headers.set("X-Real-IP", visitor);
  if (GOOGLE_KEY) headers.set("Authorization", `Bearer ${await passFor(SERVICES[name], GOOGLE_KEY)}`); // empty on a laptop
  const answer = await fetch(SERVICES[name] + path + search, { method: request.method, headers, body: request.body, redirect: "manual" });

  const back = copy(answer.headers, PASSED_BACK);
  back.set("Cache-Control", "no-store");
  back.set("X-Content-Type-Options", "nosniff");
  return new Response(answer.body, { status: answer.status, headers: back });
}

const refuse = (status, detail) => Response.json({ detail }, { status });
const copy = (headers, names) => new Headers(names.filter((name) => headers.has(name)).map((name) => [name, headers.get(name)]));

/** Only the bytes that the player asked for. Safari plays no film without this. */
function part(film, size, range) {
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range ?? "") ?? [];
  const headers = new Headers(film.headers);
  headers.set("Accept-Ranges", "bytes");
  if (!from) return new Response(film.body, { headers });

  const start = Number(from), end = Math.min(to ? Number(to) : size - 1, size - 1);
  if (start > end) {
    film.body.cancel();
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const length = end - start + 1;
  const body = length === size ? film.body : film.body.pipeThrough(cut(start, end));
  return new Response(body.pipeThrough(new FixedLengthStream(length)), { status: 206, headers }); // tells the player the length
}

function cut(start, end) {
  let at = 0;
  return new TransformStream({
    transform(chunk, out) {
      const piece = chunk.subarray(Math.max(0, start - at), Math.max(0, end + 1 - at));
      if (piece.length) out.enqueue(piece);
      at += chunk.length;
      if (at > end) out.terminate();
    },
  });
}
