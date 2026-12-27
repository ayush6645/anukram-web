import { fakeBackend } from "./support/backend";
import { dayFromToday, makePlan, studying } from "./support/data";
import { expect, test } from "./support/test";

const TWO_PLANS = [makePlan(), makePlan({ plan_id: "photo", title: "Photography", status: "draft", done: 0 })];

test("the list shows where each plan is", async ({ page }) => {
  await fakeBackend(page, studying(...TWO_PLANS));
  await page.goto("/plans");
  const [sql, photo] = [0, 1].map((at) => page.getByRole("article").nth(at));
  await expect(sql).toContainText("Next: Filtering rows, today");
  await expect(sql).toContainText("2 of 6 lessons");
  await expect(photo).toContainText("Not started yet");
  await expect(photo.getByRole("link", { name: "Open" })).toBeVisible();
});

test("search finds plans and lessons", async ({ page }) => {
  await fakeBackend(page, studying(...TWO_PLANS));
  await page.goto("/plans");
  const search = page.getByRole("searchbox", { name: "Search plans and lessons" });
  await search.fill("photo");
  await expect(page.getByText("1 found")).toBeVisible();
  await expect(page.getByRole("article").filter({ visible: true })).toHaveCount(1);
  await search.fill("left");
  await expect(page.getByText("2 found")).toBeVisible();
  await expect(page.locator("mark").first()).toHaveText("Left");
  await search.fill("zebra");
  await expect(page.getByText('Nothing found for "zebra".')).toBeVisible();
  await page.getByRole("status").getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  await expect(page.getByRole("article").filter({ visible: true })).toHaveCount(2);
});

test("a plan can get another name", async ({ page }) => {
  const replies = studying(makePlan());
  replies["PATCH learning/plans/sql"] = ({ title }: { title: string }) => {
    Object.assign(replies, studying(makePlan({ title })));
  };
  await fakeBackend(page, replies);
  await page.goto("/plans");
  await page.getByLabel("More for SQL for a data job").click();
  await page.getByRole("button", { name: "Rename" }).click();
  const box = page.getByRole("dialog");
  await expect(box.getByLabel("Plan name")).toHaveValue("SQL for a data job");
  await box.getByLabel("Plan name").fill("SQL in a week");
  await box.getByRole("button", { name: "Save name" }).click();
  await expect(page.getByText("Name saved")).toBeVisible();
  await expect(page.getByRole("link", { name: "SQL in a week" })).toBeVisible();
});

test("a plan is deleted only after a second click", async ({ page }) => {
  const replies = studying(makePlan());
  replies["DELETE learning/plans/sql"] = () => {
    Object.assign(replies, studying());
  };
  const calls = await fakeBackend(page, replies);
  const remove = async () => {
    await page.getByLabel("More for SQL for a data job").click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
  };
  await page.goto("/plans");
  await remove();
  await page.getByRole("dialog").getByRole("button", { name: "Keep it" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(calls.filter(({ address }) => address.startsWith("DELETE"))).toEqual([]);

  await remove();
  await page.getByRole("dialog").getByRole("button", { name: "Delete plan" }).click();
  await expect(page.getByText("Plan deleted")).toBeVisible();
  await expect(page.getByRole("heading", { name: "You have no plans yet" })).toBeVisible();
  await expect(page.getByRole("searchbox")).toBeHidden();
});

test("a plan shows its route and where you are", async ({ page }) => {
  await fakeBackend(page, studying(makePlan()));
  await page.goto("/plans/sql");
  await expect(page).toHaveTitle("SQL for a data job | anukram");
  await expect(page.getByText(/2 of 6 lessons done\. You arrive on \d+ \w+\./)).toBeVisible();
  const map = page.getByRole("group", { name: "Your plan as a route map" });
  await expect(map.getByRole("link")).toHaveCount(6);
  await expect(map).toContainText("You are here: Filtering rows");
  await expect(page.getByRole("link", { name: "Continue day 3" })).toHaveAttribute("href", /sql.*sql-3/);
  await expect(page.getByRole("main").getByRole("listitem").nth(2)).toContainText("Today");
});

test("a plan that waits can start today", async ({ page }) => {
  const replies = studying(makePlan({ status: "draft", done: 0 }));
  replies["POST learning/plans/sql/start"] = makePlan({ done: 0, firstDay: 0 });
  const calls = await fakeBackend(page, replies);
  await page.goto("/plans/sql");
  await expect(page.getByText("6 lessons. Not started yet.")).toBeVisible();
  await page.getByRole("button", { name: "Start today" }).click();
  await expect(page.getByRole("link", { name: "Continue day 1" })).toBeVisible();
  expect(calls).toContainEqual({
    address: "POST learning/plans/sql/start",
    body: { start_date: dayFromToday(0) }
  });
});
