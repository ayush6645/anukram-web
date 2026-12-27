import type { Page } from "@playwright/test";

/** An answer that is not 200, with the words our services send. */
export class Refusal {
  constructor(
    readonly status: number,
    readonly detail: string
  ) {}
}

interface Call {
  address: string;
  body: unknown;
}

/** A value to send back, or a function that gets the body and makes one. */
type Replies = Record<string, unknown>;

/**
 * Takes the place of our three services. A key is a method and an address, such as "GET learning/plans".
 * Change the replies during a test to change what the services know. Gives back every call that was made.
 */
export async function fakeBackend(page: Page, replies: Replies): Promise<Call[]> {
  const calls: Call[] = [];
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const address = `${request.method()} ${url.pathname.replace("/api/", "")}${url.search}`;
    const body = request.postDataJSON();
    calls.push({ address, body });

    const reply = address in replies ? replies[address] : new Refusal(404, `The test has no answer for ${address}`);
    const answer = typeof reply === "function" ? await reply(body) : reply;
    if (answer instanceof Refusal) await route.fulfill({ status: answer.status, json: { detail: answer.detail } });
    else await route.fulfill({ json: answer ?? null });
  });
  return calls;
}
