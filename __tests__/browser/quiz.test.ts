import type { Page } from "@playwright/test";
import { Refusal, fakeBackend } from "./support/backend";
import { dayFromToday, LESSON, makePlan, studying, watching } from "./support/data";
import { expect, test } from "./support/test";

const VIDEO = "aaaaaaaaaaa";
const ANSWERS = { why: "WHERE runs first.", right_choice: 1 };
const NOT_ANSWERED: Record<string, unknown> = { chosen: null, right_choice: null, why: null };
const QUESTIONS = ["Which part filters rows?", "What needs quotes?"].map((question, i) => ({
  id: `q${i + 1}`,
  question,
  choices: ["SELECT", "WHERE", "ORDER BY"],
  at_second: 60 * (i + 1),
  ...NOT_ANSWERED
}));

/** The service that keeps the answers of one quiz. */
async function openQuiz(page: Page, address: string) {
  let questions = QUESTIONS.map((question) => ({ ...question }));
  const answer = (i: number) => (body: { chosen: number }) => (questions[i] = { ...questions[i], ...ANSWERS, ...body });
  await fakeBackend(page, {
    ...watching(),
    [`POST ai/lessons/sql-3/videos/${VIDEO}/quiz`]: () => ({ id: "quiz", questions }),
    "PUT ai/quizzes/questions/q1": answer(0),
    "PUT ai/quizzes/questions/q2": answer(1),
    "DELETE ai/quizzes/quiz/answers": () => {
      questions = QUESTIONS.map((question) => ({ ...question }));
    }
  });
  await page.goto(address);
}

const next = (page: Page, name: string) => page.getByRole("button", { name }).click();

test("a quiz is answered question by question, and can be taken again", async ({ page }) => {
  await openQuiz(page, `${LESSON}/quiz?video=${VIDEO}`);
  await expect(page).toHaveTitle("Quiz: Filtering rows | anukram");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Which part filters rows?");
  await expect(page.getByText("Question 1 of 2")).toBeVisible();
  await page.getByText("WHERE", { exact: true }).click();
  await next(page, "Check answer");
  await expect(page.getByText("Right answer")).toBeVisible();
  await expect(page.getByText("WHERE runs first.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Watch from 01:00" })).toHaveAttribute("href", /sql-3.*at=60/);
  await expect(page.getByRole("radio").first()).toBeDisabled();

  await next(page, "Next question");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What needs quotes?");
  await page.getByText("SELECT", { exact: true }).click();
  await next(page, "Check answer");
  await expect(page.getByText("Your answer")).toBeVisible();
  await next(page, "See result");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("1 of 2 right");
  await expect(page.getByText('You chose "SELECT". The answer is "WHERE".')).toBeVisible();
  await next(page, "Try again");
  await expect(page.getByText("Question 1 of 2")).toBeVisible();
});

test("a quiz without a video takes the best one of the lesson", async ({ page }) => {
  await openQuiz(page, `${LESSON}/quiz`);
  await expect(page.getByText("Question 1 of 2")).toBeVisible();
});

test("a quiz that does not open can be tried again", async ({ page }) => {
  const problem = "The AI cannot write this quiz right now. Try again in a minute.";
  await fakeBackend(page, { ...watching(), [`POST ai/lessons/sql-3/videos/${VIDEO}/quiz`]: new Refusal(503, problem) });
  await page.goto(`${LESSON}/quiz?video=${VIDEO}`);
  await expect(page.getByRole("heading", { name: "We could not open this quiz" })).toBeVisible();
  await expect(page.getByText(problem)).toBeVisible();
  await expect(page.getByText("Try again", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to quizzes" })).toBeVisible();
});

test("the list shows the quiz that waits and the results of the others", async ({ page }) => {
  const created_at = `${dayFromToday(-1)}T10:00:00Z`;
  const quiz = { youtube_id: VIDEO, created_at, questions: 3 };
  const replies = studying(makePlan());
  await fakeBackend(page, replies);
  await page.goto("/quizzes");
  await expect(page.getByRole("heading", { name: "Selecting columns" })).toBeVisible();
  await expect(page.getByText("A short quiz on the video of this lesson")).toBeVisible();

  replies["GET ai/quizzes"] = [
    { ...quiz, lesson_id: "sql-1", answered: 3, right: 2 },
    { ...quiz, lesson_id: "sql-2", answered: 3, right: 3 }
  ];
  await page.reload();
  await expect(page.getByText("2 taken, 5 of 6 answers right.")).toBeVisible();
  await expect(page.getByRole("img", { name: "2 of 3 right" })).toBeVisible();
  await expect(page.getByRole("link", { name: /What a database is/ })).toHaveAttribute(
    "href",
    /sql-1.*video=aaaaaaaaaaa/
  );
});

test("the list is empty before the first lesson is done", async ({ page }) => {
  await fakeBackend(page, studying(makePlan({ done: 0, firstDay: 0 })));
  await page.goto("/quizzes");
  await expect(page.getByRole("heading", { name: "No quizzes yet" })).toBeVisible();
});
