import { Refusal, fakeBackend } from "./support/backend";
import { LESSON, watching } from "./support/data";
import { expect, test } from "./support/test";

const QUESTIONS = "ai/lessons/sql-3/videos/aaaaaaaaaaa/questions";

test("our own controls move through the video, and the place is remembered", async ({ page }) => {
  await fakeBackend(page, watching());
  await page.goto(`${LESSON}?at=65`);
  const controls = page.getByRole("group", { name: "Video controls" });
  const time = controls.getByRole("status");
  await expect(time).toHaveText("01:05 / 10:00");
  await controls.getByRole("button", { name: "Forward 10 seconds" }).click();
  await expect(time).toHaveText("01:15 / 10:00");
  await controls.getByRole("button", { name: "Back 10 seconds" }).click();
  await expect(time).toHaveText("01:05 / 10:00");
  await controls.getByLabel("Speed").selectOption("1.5");
  await controls.getByRole("button", { name: "Play" }).click();
  await expect(controls.getByRole("button", { name: "Pause" })).toBeVisible();
  await controls.getByRole("button", { name: "Pause" }).click();

  await page.goto(LESSON);
  await expect(time).toHaveText("01:05 / 10:00");
});

test("a note keeps the moment of the video", async ({ page }) => {
  const notes: object[] = [];
  const replies = watching();
  Object.assign(replies, {
    "GET learning/notes?lesson_id=sql-3": () => notes,
    "POST learning/notes": (body: object) => void notes.unshift({ ...body, note_id: `note-${notes.length + 1}` }),
    "DELETE learning/notes/note-1": () => void notes.pop()
  });
  const calls = await fakeBackend(page, replies);
  await page.goto(`${LESSON}?at=134`);
  await expect(page.getByText("You can write notes here as you watch.")).toBeVisible();
  await expect(page.getByText("02:14 / 10:00")).toBeVisible();
  await page.getByRole("textbox", { name: "Add a note" }).fill("Text needs quotes");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("Text needs quotes", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Add a note" })).toHaveValue("");
  const body = { lesson_id: "sql-3", body: "Text needs quotes", at_second: 134 };
  expect(calls).toContainEqual({ address: "POST learning/notes", body });

  await page.getByRole("button", { name: "Forward 10 seconds" }).click();
  await page.getByLabel("Watch from 02:14").click();
  await expect(page.getByText("02:14 / 10:00")).toBeVisible();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("You can write notes here as you watch.")).toBeVisible();
});

test("a question is answered with moments of the video", async ({ page }) => {
  const calls = await fakeBackend(page, {
    ...watching(),
    [`POST ${QUESTIONS}`]: { answer: "WHERE comes before GROUP BY.", moments: [90] }
  });
  await page.goto(LESSON);
  await page.getByRole("tab", { name: "Ask AI" }).click();
  await page.getByRole("button", { name: "Explain it with a simple example" }).click();
  await expect(page.getByText("WHERE comes before GROUP BY.")).toBeVisible();
  await expect(page.getByRole("button", { name: "What do people get wrong here?" })).toBeHidden();
  await page.getByText("Watch from 01:30").click();
  await expect(page.getByText("01:30 / 10:00")).toBeVisible();

  await page.getByRole("textbox", { name: "Ask a question" }).fill("And HAVING?");
  await page.keyboard.press("Enter");
  await expect(page.getByText("And HAVING?")).toBeVisible();
  const asked = calls.filter(({ address }) => address === `POST ${QUESTIONS}`).map(({ body }) => body);
  expect(asked).toEqual([{ question: "Explain it with a simple example" }, { question: "And HAVING?" }]);
});

test("a question that fails can be sent again", async ({ page }) => {
  const problem = "The AI cannot answer right now. Try again in a minute.";
  await fakeBackend(page, { ...watching(), [`POST ${QUESTIONS}`]: new Refusal(503, problem) });
  await page.goto(LESSON);
  await page.getByRole("tab", { name: "Ask AI" }).click();
  await page.getByRole("textbox", { name: "Ask a question" }).fill("Why quotes?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(problem)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Ask a question" })).toHaveValue("Why quotes?");
});

test("earlier questions are still there, and belong to their video", async ({ page }) => {
  const past = { question: "What is NULL?", answer: "An empty value.", moments: [30], youtube_id: "bbbbbbbbbbb" };
  await fakeBackend(page, { ...watching(), "GET ai/lessons/sql-3/questions": [past] });
  await page.goto(LESSON);
  await page.getByRole("tab", { name: "Ask AI" }).click();
  await expect(page.getByText("What is NULL?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Explain it with a simple example" })).toBeHidden();
  await page.getByText("Watch from 00:30").click();
  await expect(page.getByText("This answer is about another video. Choose that one first.")).toBeVisible();
});
