import { fakeBackend } from "./support/backend";
import { makePlan, studying } from "./support/data";
import { expect, test } from "./support/test";

const PHOTO = makePlan({ plan_id: "photo", title: "Photography", done: 0, firstDay: 1 });

test("the calendar has whole weeks with a lesson on its day", async ({ page }) => {
  await fakeBackend(page, studying(makePlan(), PHOTO));
  await page.goto("/calendar");
  await expect(page.getByRole("link", { name: /: Filtering rows, 25 minutes$/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /: Selecting columns, done$/ })).toBeVisible();
  const cells = await page.getByText("Mon", { exact: true }).locator("..").locator(":scope > *").count();
  expect(cells % 7).toBe(0);
});

test("another plan can be chosen, and it is remembered", async ({ page }) => {
  await fakeBackend(page, studying(makePlan(), PHOTO));
  await page.goto("/calendar");
  await page.getByRole("combobox").selectOption({ label: "Photography" });
  await expect(page.getByRole("link", { name: /: What a database is, 25 minutes$/ })).toHaveAttribute("href", /photo/);
  await page.reload();
  await expect(page.getByRole("combobox")).toHaveValue("photo");
});

test("without a plan the calendar says how to begin", async ({ page }) => {
  await fakeBackend(page, studying());
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { name: "No lessons to show" })).toBeVisible();
});
