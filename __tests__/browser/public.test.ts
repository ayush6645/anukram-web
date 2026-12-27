import { Refusal, fakeBackend } from "./support/backend";
import { expect, test } from "./support/test";

test("the front page takes a topic and leads to a plan", async ({ page }) => {
  await fakeBackend(page, { "GET identity/me": new Refusal(401, "Sign in first.") });
  await page.goto("/");
  await expect(page).toHaveTitle("Day-by-day study plans | anukram");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Type a topic. Get a day-by-day route to learn it.");
  await page.getByRole("textbox", { name: "What do you want to learn?" }).fill("SQL");
  await page.getByRole("button", { name: "Make my plan" }).first().click();
  await expect(page).toHaveURL(/\/sign-in.*next=.*create.*topic/);
});

test("the front page shows the sample plan as a map", async ({ page }) => {
  await page.goto("/");
  const map = page.getByRole("group", { name: "Sample plan" });
  await expect(map.getByRole("link")).toHaveCount(30);
  await expect(map).toContainText("You are here: Joining two tables");
  await map.getByRole("link", { name: "Day 3: Filtering rows" }).hover();
  await expect(page.locator(".tip")).toContainText("Filtering rows");
  await expect(page.locator(".tip")).toContainText("25 minutes");
});

test("questions open and close", async ({ page }) => {
  await page.goto("/help");
  await expect(page.locator("details")).toHaveCount(7);
  await expect(page.getByText("Yes.", { exact: true })).toBeHidden();
  await page.getByText("Is it free?").click();
  await expect(page.getByText("Yes.", { exact: true })).toBeVisible();
});

test("the sample plan has four modules and thirty lessons", async ({ page }) => {
  await page.goto("/sample");
  await expect(page).toHaveTitle("Sample plan | anukram");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "Reading data",
    "Combining tables",
    "Summaries and reports",
    "Interview practice",
    "Start",
    "Help",
    "About"
  ]);
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(30);
});

test("the footer leads to every public page", async ({ page }) => {
  await fakeBackend(page, { "GET identity/me": new Refusal(401, "Sign in first.") });
  const pages = [
    ["Sample plan", "Get job-ready with SQL"],
    ["Sign in", "Sign in"],
    ["Create an account", "Create an account"],
    ["Common questions", "Help"],
    ["About this project", "About this project"],
    ["Privacy", "Privacy and terms"]
  ];
  for (const [link, heading] of pages) {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: link, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test("help is open to everyone", async ({ page }) => {
  await fakeBackend(page, { "GET identity/me": new Refusal(401, "Sign in first.") });
  await page.goto("/help");
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Help");
});

test("a link to a part of a page goes to that part", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Terms" }).click();
  await expect(page.getByRole("heading", { name: "Terms", exact: true })).toBeInViewport();
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("an unknown address says so", async ({ page }) => {
  const answer = await page.request.get("/nothing-here");
  expect(answer.status()).toBe(404);
  await page.route("**/nothing-here", async (route) => {
    const page404 = await route.fetch();
    await route.fulfill({ response: page404, status: 200 }); // Chrome reports a page with 404 as an error
  });
  await page.goto("/nothing-here");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The line ends here");
  await expect(page.getByRole("link", { name: "Go to Home" })).toBeVisible();
});

test("the keyboard can skip the menu", async ({ page }) => {
  await page.goto("/help");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeInViewport();
});
