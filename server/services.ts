import { passFor } from "./google";

const PASSED_ON = ["Cookie", "Origin", "Content-Type"];
const PASSED_BACK = ["Content-Type", "Set-Cookie"];
const LARGEST = 1_000_000; // bytes; the biggest plan is far smaller

const refuse = (status: number, detail: string) => Response.json({ detail }, { status });

function copy(headers: Headers, names: string[]) {
  const copied = new Headers();
  for (const name of names) {
    const value = headers.get(name);
    if (value !== null) copied.set(name, value);
  }
  return copied;
}

/** Passes a request on to one of our services: /api/learning/plans becomes /plans of learning-service. */
export async function askService(request: Request, { SERVICES, WEBSITE_KEY, GOOGLE_KEY, SPEED }: Env) {
  const visitor = request.headers.get("CF-Connecting-IP") ?? ""; // from Cloudflare, never from the visitor
  const { success } = await SPEED.limit({ key: visitor });
  if (!success) return refuse(429, "Too many requests. Try again in a minute.");

  const length = request.headers.get("Content-Length");
  if (request.body && (length === null || Number(length) > LARGEST)) return refuse(413, "This is too big.");

  const { pathname, search } = new URL(request.url);
  const [, name, path] = /^\/api\/(\w+)(\/.*)$/.exec(pathname) ?? [];
  const service = Object.entries(SERVICES).find(([known]) => known === name)?.[1];
  if (!service) return refuse(404, "This does not exist.");

  const headers = copy(request.headers, PASSED_ON);
  headers.set("X-Website-Key", WEBSITE_KEY); // the services refuse everyone else
  headers.set("X-Real-IP", visitor);
  if (GOOGLE_KEY) headers.set("Authorization", `Bearer ${await passFor(service, GOOGLE_KEY)}`); // empty on a laptop
  const { method, body } = request;
  const answer = await fetch(service + path + search, { method, headers, body, redirect: "manual" });

  const back = copy(answer.headers, PASSED_BACK);
  back.set("Cache-Control", "no-store");
  back.set("X-Content-Type-Options", "nosniff");
  return new Response(answer.body, { status: answer.status, headers: back });
}
