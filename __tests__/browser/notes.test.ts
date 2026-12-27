import type { Page } from "@playwright/test";
import { fakeBackend } from "./support/backend";
import { makePlan, studying } from "./support/data";
import { expect, test } from "./support/test";

const about = (lesson: number, title: string, module_position: number) => ({
  plan_id: "sql",
  lesson_id: `sql-${lesson}`,
  lesson_title: title,
  day_number: lesson,
  module_position
});

/** Two notes for one lesson and one for another, kept like our service keeps them. */
async function openNotes(page: Page) {
  let notes = [
    { note_id: "n1", body: "Text needs quotes", at_second: 134, ...about(3, "Filtering rows", 1) },
    { note_id: "n2", body: "Ask about dates", at_second: null, ...about(3, "Filtering rows", 1) },
    { note_id: "n3", body: "Both tables share a key", at_second: 60, ...about(4, "Joining two tables", 2) }
  ];
  const [first] = notes;
  const calls = await fakeBackend(page, {
    ...studying(makePlan()),
    "GET learning/notes": () => notes,
    "PATCH learning/notes/n1": (change: { body: string }) => void Object.assign(first, change),
    "POST learning/notes": () => void notes.unshift(first),
    "DELETE learning/notes/n1": () => void (notes = notes.slice(1))
  });
  await page.goto("/notes");
  return calls;
}

test("notes are grouped by lesson and lead to their moment", async ({ page }) => {
  await openNotes(page);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Filtering rows", "Joining two tables"]);
  await expect(page.getByRole("link", { name: "02:14" })).toHaveAttribute("href", /sql-3.*at=134/);
  await expect(page.getByRole("link", { name: "Note", exact: true })).toHaveAttribute("href", /sql-3$/);
});

test("a note can be changed in its place", async ({ page }) => {
  const calls = await openNotes(page);
  await page.getByRole("button", { name: "Edit" }).first().click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type("Text needs single quotes");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Note saved")).toBeVisible();
  await expect(page.getByText("Text needs single quotes")).toBeVisible();
  const body = { body: "Text needs single quotes" };
  expect(calls).toContainEqual({ address: "PATCH learning/notes/n1", body });
});

test("a deleted note can come back", async ({ page }) => {
  const calls = await openNotes(page);
  await page.getByRole("button", { name: "Delete" }).first().click();
  await expect(page.getByText("Note deleted")).toBeVisible();
  await expect(page.getByText("Text needs quotes")).toBeHidden();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Text needs quotes")).toBeVisible();
  const body = { lesson_id: "sql-3", body: "Text needs quotes", at_second: 134 };
  expect(calls).toContainEqual({ address: "POST learning/notes", body });
});

test("search shows only the notes with the word", async ({ page }) => {
  await openNotes(page);
  const search = page.getByRole("searchbox", { name: "Search your notes" });
  await search.fill("table");
  await expect(page.getByText("1 found")).toBeVisible();
  await expect(page.locator("mark")).toHaveText(["table"]);
  await expect(page.getByText("Ask about dates")).toBeHidden();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByText("Ask about dates")).toBeVisible();
});

test("without notes the page says how to begin", async ({ page }) => {
  await fakeBackend(page, studying(makePlan()));
  await page.goto("/notes");
  await expect(page.getByRole("heading", { name: "No notes yet" })).toBeVisible();
  await expect(page.getByRole("searchbox")).toBeHidden();
});
