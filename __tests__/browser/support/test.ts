import { test as base, expect } from "@playwright/test";
import { YOUTUBE } from "./youtube";

/** Every test runs without Google and YouTube, and fails when the page reports an error of its own. */
export const test = base.extend<{ watch: void }>({
  watch: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        const isAnswer = message.location().url.includes("/api/"); // Chrome also reports the refusals that a test asks for
        if (message.type() === "error" && !isAnswer) problems.push(message.text());
      });
      await page.route("https://fonts.googleapis.com/**", (route) =>
        route.fulfill({ contentType: "text/css", body: "" })
      );
      await page.route("https://www.youtube.com/iframe_api", (route) =>
        route.fulfill({ contentType: "text/javascript", body: YOUTUBE })
      );
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true }
  ]
});

export { expect };
