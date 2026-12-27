import type { Page } from "@playwright/test";
import { Refusal, fakeBackend } from "./support/backend";
import { expect, test } from "./support/test";

const TOPIC = "SQL for a data job";

/** From the demo's first page to its plan. */
async function makeDemoPlan(page: Page) {
  await page.goto("/demo");
  await expect(page.getByRole("textbox", { name: "Topic" })).toHaveValue(TOPIC);
  await page.getByRole("button", { name: "Make my plan" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(12);
  await page.getByRole("button", { name: "Save and start" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TOPIC);
}

test("the demo leads through the whole product without an account", async ({ page }) => {
  const calls = await fakeBackend(page, {});
  const guide = page.getByRole("complementary", { name: "Demo guide" });
  const title = page.getByRole("heading", { level: 1 });
  await makeDemoPlan(page);
  await expect(guide).toContainText("Step 3 of 5");
  await page.getByRole("link", { name: "Continue day 2" }).click();

  await expect(title).toHaveText("Select basic columns");
  await expect(guide).toContainText("Step 4 of 5");
  await expect(page.locator("[data-video=kbKty5ZVKMY]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Remember" })).toBeVisible();
  await page.getByRole("textbox", { name: "Add a note" }).fill("SELECT comes first");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("SELECT comes first")).toBeVisible();
  await page.getByRole("tab", { name: "Ask AI" }).click();
  await page.getByRole("button", { name: "What are the most important points?" }).click();
  await expect(page.getByText(/running it returns all rows/)).toBeVisible();
  await page.getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByText(/^Lesson done\. Next:/)).toBeVisible();

  await page.getByRole("tab", { name: "Quiz" }).click();
  await page.getByRole("link", { name: "Open the quiz" }).click();
  await expect(guide).toContainText("Step 5 of 5");
  for (const button of ["Next question", "Next question", "See result"]) {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: button }).click();
  }
  await expect(title).toHaveText(/^[0-3] of 3 right$/);

  const menu = page.getByRole("navigation", { name: "Main" });
  await menu.getByRole("link", { name: "Quizzes" }).click();
  await expect(page.getByText(/^1 taken/)).toBeVisible();
  await menu.getByRole("link", { name: "Notes" }).click();
  await expect(page.getByText("SELECT comes first")).toBeVisible();
  await menu.getByRole("link", { name: "Calendar" }).click();
  await expect(page.getByRole("link", { name: /: Select basic columns, done$/ })).toBeVisible();
  await menu.getByRole("link", { name: "Home" }).click();
  await expect(page.getByText("2 of 12 lessons done")).toBeVisible();
  expect(calls).toEqual([]);
});

test("the demo says what it cannot do", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("textbox", { name: "Topic" }).fill("Cooking");
  await page.getByRole("button", { name: "Make my plan" }).click();
  await expect(page.getByText(/The demo has one plan ready: "SQL for a data job"/)).toBeVisible();
  await expect(page.getByText(/Please sign up to explore more\./)).toBeVisible();
});

test("what you do in the demo stays when the page is loaded again", async ({ page }) => {
  await makeDemoPlan(page);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TOPIC);
  await expect(page.getByRole("complementary", { name: "Demo guide" })).toBeVisible();
});

test("leaving the demo ends it", async ({ page }) => {
  await fakeBackend(page, { "GET identity/me": new Refusal(401, "Sign in first.") });
  await makeDemoPlan(page);
  await page.getByRole("link", { name: "Leave the demo" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Type a topic/);
  await expect(page.getByRole("complementary", { name: "Demo guide" })).toBeHidden();
  await page.goto("/home");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in");
});
