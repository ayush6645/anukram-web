import { fakeBackend } from "./support/backend";
import { LESSON, makePlan, watching } from "./support/data";
import { expect, test } from "./support/test";

test.use({ viewport: { width: 390, height: 844 } });

const PAGES = ["/", "/sample", "/help", "/about", "/privacy", "/sign-in", "/sign-up"];
const PAGES_INSIDE = [
  "/home",
  "/plans",
  "/plans/sql",
  "/calendar",
  "/quizzes",
  "/notes",
  "/create",
  "/settings",
  LESSON
];

test("no page is wider than a phone", async ({ page }) => {
  test.slow();
  await fakeBackend(page, watching(makePlan()));
  for (const address of [...PAGES, ...PAGES_INSIDE]) {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const spare = await page.evaluate(() => innerWidth - document.documentElement.scrollWidth);
    expect(spare, address).toBeGreaterThanOrEqual(0);
  }
});

test("on a phone the menu floats at the bottom", async ({ page }) => {
  await fakeBackend(page, watching(makePlan()));
  await page.goto("/home");
  const menu = page.getByRole("navigation", { name: "Main" });
  await expect(menu).toBeInViewport({ ratio: 1 });
  const { y = 0 } = (await menu.boundingBox()) ?? {};
  expect(y).toBeGreaterThan(700);
  await menu.getByRole("link", { name: "Plans" }).click();
  await expect(menu.getByRole("link", { name: "Plans" })).toHaveAttribute("aria-current", "page");
});
