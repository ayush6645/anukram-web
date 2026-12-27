import { fakeBackend } from "./support/backend";
import { dayFromToday, makePlan, studying } from "./support/data";
import { expect, test } from "./support/test";

test("home shows the lesson for today", async ({ page }) => {
  await fakeBackend(page, studying(makePlan()));
  await page.goto("/home");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Filtering rows");
  await expect(page.getByText("After this you know: Filtering rows.")).toBeVisible();
  await expect(page.getByText("2 of 6 lessons done")).toBeVisible();
  await expect(page.getByRole("list").getByRole("listitem")).toHaveCount(6);
  await expect(page.getByRole("link", { name: "Settings for Asha" })).toHaveText("A");
  await expect(page.getByRole("link", { name: "See the whole route" })).toHaveAttribute("href", /sql/);
  await expect(page.getByRole("link", { name: "Start today's lesson" })).toHaveAttribute("href", /sql.*sql-3/);
});

test("home counts missed lessons and goes on from the first one", async ({ page }) => {
  await fakeBackend(page, studying(makePlan({ firstDay: -4 })));
  await page.goto("/home");
  await expect(page.getByText("You missed 2 lessons. No problem: go on from here.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Catch up" })).toBeVisible();
});

test("home rests when today is done", async ({ page }) => {
  await fakeBackend(page, studying(makePlan({ done: 3 })));
  await page.goto("/home");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Done for today");
  await expect(page.getByText("Next is Joining two tables")).toBeVisible();
  await expect(page.getByRole("link", { name: "Do it now" })).toBeVisible();
});

test("home shows a quiz that waits", async ({ page }) => {
  const quiz = { lesson_id: "sql-2", youtube_id: "aaaaaaaaaaa", created_at: `${dayFromToday(-1)}T10:00:00Z` };
  await fakeBackend(page, {
    ...studying(makePlan()),
    "GET ai/quizzes": [{ ...quiz, questions: 3, answered: 1, right: 1 }]
  });
  await page.goto("/home");
  await expect(page.getByText("Selecting columns. 1 of 3 questions answered.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go on" })).toHaveAttribute("href", /quiz.*aaaaaaaaaaa/);
});

test("home welcomes someone without a plan", async ({ page }) => {
  await fakeBackend(page, studying());
  await page.goto("/home");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome, Asha. Where to first?");
  await expect(page.getByRole("link", { name: "Look at a sample plan" })).toBeVisible();
  await page.getByRole("textbox", { name: "Topic" }).fill("Photography");
  await page.getByRole("button", { name: "Make my plan" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What do you want to learn?");
  await expect(page.getByRole("textbox", { name: "Topic" })).toHaveValue("Photography");
});

test("home knows a plan that has not started, and one that is finished", async ({ page }) => {
  const replies = studying(makePlan({ status: "draft", done: 0 }));
  await fakeBackend(page, replies);
  await page.goto("/home");
  await expect(page.getByText("You have a plan that has not started.")).toBeVisible();

  Object.assign(replies, studying(makePlan({ status: "finished", done: 6, firstDay: -9 })));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("You reached the last stop");
  await expect(page.getByText("SQL for a data job: all 6 lessons done.")).toBeVisible();
});
