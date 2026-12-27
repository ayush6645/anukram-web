import { Refusal, fakeBackend } from "./support/backend";
import { dayFromToday, makePlan, studying } from "./support/data";
import { expect, test } from "./support/test";

const WRITTEN = {
  title: "Photography basics",
  modules: [
    { title: "The camera", lessons: [{ title: "Light", goal: "You see light." }] },
    {
      title: "The picture",
      lessons: [
        { title: "Lines", goal: "You see lines." },
        { title: "Faces", goal: "You can photograph a face." }
      ]
    }
  ]
};

test("the choices show how long the plan takes", async ({ page }) => {
  await fakeBackend(page, studying());
  await page.goto("/create");
  await expect(page.getByText("24 lessons over 4 weeks.")).toBeVisible();
  await page.getByText("2 weeks", { exact: true }).click();
  await expect(page.getByText("12 lessons over 2 weeks.")).toBeVisible();
  await page.getByText("Sat", { exact: true }).click();
  await expect(page.getByText("10 lessons over 2 weeks.")).toBeVisible();
  for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri"]) await page.getByText(day, { exact: true }).click();
  await expect(page.getByText("Pick at least one study day.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Make my plan" })).toBeDisabled();
  await page.getByRole("button", { name: "Python basics" }).click();
  await expect(page.getByRole("textbox", { name: "Topic" })).toHaveValue("Python basics");
});

test("a plan is written by the AI, checked by the person and saved", async ({ page }) => {
  const saved = makePlan({ plan_id: "photo", title: "Photography basics", done: 0, firstDay: 0 });
  const calls = await fakeBackend(page, {
    ...studying(),
    "POST ai/plans": WRITTEN,
    "POST learning/plans": { plan_id: "photo" },
    "POST learning/plans/photo/start": saved,
    "GET learning/plans/photo": saved
  });
  await page.goto("/create?topic=Photography");
  await page.getByText("2 weeks", { exact: true }).click();
  await page.getByText("15 minutes", { exact: true }).click();
  await page.getByRole("button", { name: "Make my plan" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Check your plan");
  await expect(page.getByText("3 lessons")).toBeVisible();
  await page.getByRole("textbox", { name: "Lesson name" }).nth(1).fill("Lines and shapes");
  await page.getByRole("button", { name: "Remove Light" }).click();
  await expect(page.getByText("2 lessons")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("3 lessons")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Lesson name" }).first()).toHaveValue("Light");
  await page.getByRole("button", { name: "Remove Faces" }).click();
  await expect(page.getByText("Lesson removed")).toBeVisible();
  await page.getByRole("button", { name: "Save and start" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Photography basics");
  await expect(page.getByText("Lesson removed")).toBeHidden({ timeout: 1000 }); // its Undo belongs to the page before

  const bodyOf = (address: string) => calls.find((call) => call.address === address)?.body;
  expect(bodyOf("POST ai/plans")).toEqual({ topic: "Photography", level: "new", lessons: 12, minutes: 15 });
  expect(bodyOf("POST learning/plans")).toEqual({
    topic: "Photography",
    level: "new",
    weeks: 2,
    minutes_per_day: 15,
    study_days: [1, 2, 3, 4, 5, 6],
    start_date: dayFromToday(0),
    video_language: "en",
    title: "Photography basics",
    request_key: expect.stringMatching(/^[0-9a-f-]{36}$/),
    modules: [
      { title: "The camera", lessons: [{ title: "Light", goal: "You see light.", minutes: 15 }] },
      { title: "The picture", lessons: [{ title: "Lines and shapes", goal: "Lines and shapes", minutes: 15 }] }
    ]
  });
  expect(bodyOf("POST learning/plans/photo/start")).toEqual({ start_date: dayFromToday(0) });
});

test("when the AI cannot write a plan, the answers are kept", async ({ page }) => {
  const problem = "We cannot make a plan for this topic. Try other words.";
  await fakeBackend(page, { ...studying(), "POST ai/plans": new Refusal(422, problem) });
  await page.goto("/create?topic=Nothing");
  await page.getByText("8 weeks", { exact: true }).click();
  await page.getByRole("button", { name: "Make my plan" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your plan is not ready");
  await expect(page.getByText(problem)).toBeVisible();
  await expect(page.getByText("Try again", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Change my answers" }).click();
  await expect(page.getByRole("textbox", { name: "Topic" })).toHaveValue("Nothing");
  await expect(page.getByRole("radio", { name: "8 weeks" })).toBeChecked();
});

test("the later steps lead back when there is nothing to make", async ({ page }) => {
  await fakeBackend(page, studying());
  for (const step of ["/building", "/review"]) {
    await page.goto(step);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("What do you want to learn?");
  }
});
