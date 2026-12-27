import type { Page } from "@playwright/test";
import { Refusal, fakeBackend } from "./support/backend";
import { LESSON, makePlan, VIDEOS, watching } from "./support/data";
import { expect, test } from "./support/test";

const VIDEO = "ai/lessons/sql-3/videos/aaaaaaaaaaa";
const choice = (page: Page, name: string) => page.getByRole("button", { name: new RegExp(`^${name}`) });

test("the lesson opens with the best video and its summary", async ({ page }) => {
  const calls = await fakeBackend(page, watching());
  await page.goto(LESSON);
  await expect(page).toHaveTitle("Filtering rows | anukram");
  await expect(page.getByText("Reading data, day 3 of 6, 25 minutes")).toBeVisible();
  await expect(page.locator("[data-video=aaaaaaaaaaa]")).toBeVisible();
  await expect(page.getByText("Our AI watched the videos with a match %.")).toBeVisible();
  await expect(page.getByText("WHERE keeps only the rows you ask for.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Previous Selecting columns" })).toHaveAttribute("href", /sql-2/);
  await expect(page.getByRole("link", { name: "Next Joining two tables" })).toHaveAttribute("href", /sql-4/);
  const { goal, title } = makePlan().lessons[2];
  const body = { topic: "SQL for a data job", title, goal, level: "new", language: "en" };
  expect(calls).toContainEqual({ address: "POST ai/lessons/sql-3/videos", body });
});

test("another video can be chosen", async ({ page }) => {
  await fakeBackend(page, watching());
  await page.goto(LESSON);
  await expect(choice(page, "Filtering rows, video 1")).toHaveAttribute("aria-pressed", "true");
  await choice(page, "Filtering rows, video 2").click();
  await expect(page.locator("[data-video=bbbbbbbbbbb]")).toBeVisible();
  await expect(choice(page, "Filtering rows, video 2")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: "Quiz" }).click();
  await expect(page.getByRole("link", { name: "Open the quiz" })).toHaveAttribute("href", /quiz.*bbbbbbbbbbb/);
});

test("the AI checks new videos while the first one already plays", async ({ page }) => {
  const [first, second] = VIDEOS;
  let finish = () => {};
  const isChecked = new Promise<void>((done) => (finish = done));
  await fakeBackend(page, {
    ...watching(),
    "POST ai/lessons/sql-3/videos": VIDEOS.map((video) => ({ ...video, match: null })),
    "POST ai/lessons/sql-3/videos/check": async () => {
      await isChecked;
      return [{ ...second, match: 88 }, first];
    }
  });
  await page.goto(LESSON);
  await expect(page.getByText(/Our AI is checking how well these videos teach/)).toBeVisible();
  await expect(page.getByText("Not checked by our AI")).toHaveCount(2);
  await expect(page.locator("[data-video=aaaaaaaaaaa]")).toBeVisible();
  finish();
  await expect(page.getByText('Checked. The best match is "Filtering rows, video 2".')).toBeVisible();
  await expect(page.locator("[data-video=aaaaaaaaaaa]")).toBeVisible();
});

test("another language searches again", async ({ page }) => {
  const replies = watching();
  const calls = await fakeBackend(page, replies);
  await page.goto(LESSON);
  await expect(page.locator("[data-video=aaaaaaaaaaa]")).toBeVisible();
  replies["POST ai/lessons/sql-3/videos"] = [];
  await page.getByLabel("Video in").selectOption({ label: "Tamil" });
  await expect(page.getByText("No Tamil video found for this lesson")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Summary" })).toBeHidden();
  const searches = calls.filter(({ address }) => address === "POST ai/lessons/sql-3/videos");
  expect(searches.map(({ body }) => (body as { language: string }).language)).toEqual(["en", "ta"]);
});

test("a summary that fails can be asked for again", async ({ page }) => {
  const problem = "The AI cannot write this summary right now. Try again in a minute.";
  const replies = watching();
  const { [`POST ${VIDEO}/summary`]: summary } = replies;
  replies[`POST ${VIDEO}/summary`] = new Refusal(503, problem);
  await fakeBackend(page, replies);
  await page.goto(LESSON);
  await expect(page.getByRole("alert")).toContainText(problem);
  replies[`POST ${VIDEO}/summary`] = summary;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Text needs quotes.")).toBeVisible();
});

test("a video can be liked, commented and forgotten again", async ({ page }) => {
  const calls = await fakeBackend(page, {
    ...watching(),
    [`PUT ${VIDEO}/feedback`]: null,
    [`DELETE ${VIDEO}/feedback`]: null
  });
  const like = page.getByRole("button", { name: "Like", exact: true });
  await page.goto(LESSON);
  await page.getByRole("button", { name: "Save comment" }).click();
  await expect(page.getByText("Choose Like or Dislike first.")).toBeVisible();
  await like.click();
  await expect(page.getByText("Thanks, saved")).toBeVisible();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Comment on this video").fill("Clear and short");
  await page.getByRole("button", { name: "Save comment" }).click();
  await expect.poll(() => calls.at(-1)?.body).toEqual({ liked: true, comment: "Clear and short" });
  await like.click();
  await expect(page.getByText("Taken back")).toBeVisible();
  await expect(page.getByLabel("Comment on this video")).toHaveValue("");
});

test("a lesson can be marked as done, and back", async ({ page }) => {
  const done: boolean[] = [];
  const calls = await fakeBackend(page, {
    ...watching(),
    "PATCH learning/plans/sql/lessons/sql-3": (body: { done: boolean }) => {
      done.push(body.done);
      return makePlan({ done: body.done ? 3 : 2 });
    }
  });
  await page.goto(LESSON);
  await page.getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByText("Lesson done. Next: Joining two tables")).toBeVisible();
  await expect(page.getByRole("button", { name: "Done", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Mark as done" })).toBeVisible();
  expect(done).toEqual([true, false]);
  expect(calls.length).toBeGreaterThan(0);
});

test("a lesson that does not exist says so", async ({ page }) => {
  await fakeBackend(page, watching());
  await page.goto("/plans/sql/lessons/nothing");
  await expect(page.getByRole("alert")).toContainText("This lesson does not exist.");
});
