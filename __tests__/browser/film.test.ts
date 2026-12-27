import type { Page } from "@playwright/test";
import { expect, test } from "./support/test";

/** Starts the film on the front page. */
async function playFilm(page: Page) {
  await page.goto("/");
  const film = page.getByRole("group", { name: "Video: what anukram is" });
  const video = film.locator("video");
  const second = () => video.evaluate((el: HTMLVideoElement) => el.currentTime);
  await film.getByRole("button", { name: /See what anukram is/ }).click();
  await expect.poll(second, { timeout: 15_000 }).toBeGreaterThan(0.2);
  return { film, video, second, isBig: () => film.evaluate((el) => el.closest("dialog:modal") !== null) };
}

test("the film plays in its place, and only the zoom button makes it big", async ({ page }) => {
  const { film, video, isBig } = await playFilm(page);
  expect(await isBig()).toBe(false);

  await film.getByRole("button", { name: "Make the video bigger" }).click();
  expect(await isBig()).toBe(true);
  expect(await video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(false);

  await page.keyboard.press("Escape");
  await expect.poll(isBig).toBe(false);
  await expect(film.getByRole("button", { name: "Make the video bigger" })).toBeFocused();

  await film.getByRole("button", { name: "Make the video bigger" }).click();
  await page.getByRole("button", { name: "Close the big video" }).click();
  await expect.poll(isBig).toBe(false);
});

test("the film is ready before the click", async ({ page }) => {
  await page.goto("/");
  const video = page.locator("video");
  const secondsLoaded = () =>
    video.evaluate(({ buffered }: HTMLVideoElement) => (buffered.length ? buffered.end(0) : 0));
  await expect.poll(secondsLoaded, { timeout: 15_000 }).toBeGreaterThan(10);
});

test("a film that is still on its way says so", async ({ page }) => {
  let letItCome = () => {};
  const hasCome = new Promise<void>((resolve) => (letItCome = resolve));
  await page.route("/media/about.mp4", async (route) => {
    await hasCome;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("button", { name: /See what anukram is/ }).click();
  const sign = page.getByRole("img", { name: "The video is loading" });
  await expect(sign).toBeVisible();
  letItCome();
  await expect(sign).toBeHidden({ timeout: 15_000 });
});

test("the keys of the film work", async ({ page }) => {
  const { film, second } = await playFilm(page);
  await page.keyboard.press("k");
  await expect(film.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  const before = await second();
  await page.keyboard.press("ArrowRight");
  await expect.poll(second).toBeCloseTo(before + 5, 0);
  await page.keyboard.press("m");
  await expect(film.getByRole("button", { name: "Sound on" })).toBeVisible();
});

test("captions can be switched off, and it is remembered", async ({ page }) => {
  const { film, video } = await playFilm(page);
  const words = film.getByText("You sat down to learn SQL.");
  const goTo = (at: number) => video.evaluate((el: HTMLVideoElement, second) => (el.currentTime = second), at);
  await page.keyboard.press("k");
  await goTo(9.5);
  await expect(words).toBeVisible();
  await film.getByRole("button", { name: "Captions" }).click();
  await expect(words).toBeHidden();
  await playFilm(page);
  await expect(film.getByRole("button", { name: "Captions" })).toHaveAttribute("aria-pressed", "false");
});

test("the words of the film can be read instead", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "Read the words instead" }).click();
  await expect(page.getByText("You don't need more videos. You need them... in order.")).toBeVisible();
  await page.getByRole("button", { name: "Hide the words" }).click();
  await expect(page.getByText("You don't need more videos. You need them... in order.")).toBeHidden();
});
