import { isDemo } from "./demo/demoMode";

/** Something went wrong, in words for the student. */
export class ApiError extends Error {
  constructor(
    words: string,
    readonly status?: number
  ) {
    super(words);
  }
}

export const isSignedOut = (error: Error | null) => error instanceof ApiError && error.status === 401;

/** An address where every value is made safe: address`learning/plans/${planId}` */
export const address = (words: TemplateStringsArray, ...values: string[]) =>
  String.raw({ raw: words }, ...values.map((value) => encodeURIComponent(value)));

/** The only place that talks to the backend. The browser sends the sign-in cookie by itself. */
async function send<Reply>(method: string, path: string, body?: object): Promise<Reply> {
  if (isDemo()) {
    const { answerInDemo } = await import("./demo/demoBackend");
    return answerInDemo(method, path, body) as Reply;
  }
  const answer = await fetch(`/api/${path}`, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body)
  }).catch(() => {
    throw new ApiError("We cannot reach anukram. Check your connection and try again.");
  });
  const reply: unknown = await answer.json().catch(() => null);
  if (answer.ok) return reply as Reply;
  const { detail } = (reply ?? {}) as { detail?: unknown };
  const words = typeof detail === "string" ? detail : "Something is missing or too long. Check it and try again.";
  throw new ApiError(words, answer.status);
}

const apiClient = {
  get: <Reply>(path: string) => send<Reply>("GET", path),
  post: <Reply = void>(path: string, body?: object) => send<Reply>("POST", path, body),
  put: <Reply = void>(path: string, body: object) => send<Reply>("PUT", path, body),
  patch: <Reply = void>(path: string, body: object) => send<Reply>("PATCH", path, body),
  delete: (path: string) => send<void>("DELETE", path)
};

export default apiClient;
