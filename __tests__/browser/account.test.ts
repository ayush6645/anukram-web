import type { Page } from "@playwright/test";
import { Refusal, fakeBackend } from "./support/backend";
import { ASHA, makePlan, studying } from "./support/data";
import { expect, test } from "./support/test";

const SIGNED_OUT = new Refusal(401, "Sign in first.");

/** Nobody is signed in, until the form is sent. */
async function beforeSignIn(page: Page, address: string) {
  const replies: Record<string, unknown> = { "GET identity/me": SIGNED_OUT, "GET learning/plans": SIGNED_OUT };
  replies[address] = () => {
    Object.assign(replies, studying(makePlan()));
  };
  return fakeBackend(page, replies);
}

async function signIn(page: Page) {
  await page.getByLabel("Email").fill("asha@example.com");
  await page.getByLabel("Password", { exact: true }).fill("a long password");
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("asks to sign in, and then opens the page that was wanted", async ({ page }) => {
  const calls = await beforeSignIn(page, "POST identity/sign-in");
  await page.goto("/plans");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plans");
  const body = { email: "asha@example.com", password: "a long password" };
  expect(calls).toContainEqual({ address: "POST identity/sign-in", body });
});

test("a link never leads to another website after signing in", async ({ page }) => {
  await beforeSignIn(page, "POST identity/sign-in");
  for (const next of ["https://example.com/", "//example.com/plans", "javascript:alert(1)"]) {
    await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
    await signIn(page);
    await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/home/);
  }
});

test("says why signing in did not work", async ({ page }) => {
  await fakeBackend(page, { "POST identity/sign-in": new Refusal(401, "This email or password is not right.") });
  await page.goto("/sign-in");
  await signIn(page);
  await expect(page.getByRole("alert")).toHaveText("This email or password is not right.");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
});

test("creates an account, with help for the password", async ({ page }) => {
  const calls = await beforeSignIn(page, "POST identity/sign-up");
  await page.goto("/sign-up");
  const password = page.getByLabel("Password", { exact: true });
  await expect(page.getByText("At least 10 characters")).toBeVisible();
  await password.fill("x".repeat(3));
  await expect(page.getByText("7 more characters needed")).toBeVisible();
  await password.fill("x".repeat(9));
  await expect(page.getByText("1 more character needed")).toBeVisible();
  await password.fill("x".repeat(10));
  await expect(page.getByText("Long enough")).toBeVisible();

  await page.getByRole("button", { name: "Show" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide" }).click();
  await expect(password).toHaveAttribute("type", "password");

  await page.getByLabel("Name").fill("Asha");
  await page.getByLabel("Email").fill("asha@example.com");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Filtering rows");
  const body = { name: "Asha", email: "asha@example.com", password: "x".repeat(10) };
  expect(calls).toContainEqual({ address: "POST identity/sign-up", body });
});

test("a wrong email address is explained when you leave the field", async ({ page }) => {
  await page.goto("/sign-in");
  const email = page.getByLabel("Email");
  const help = page.getByText("Write the full address, such as asha@example.com.");
  await email.fill("asha@");
  await page.getByLabel("Password", { exact: true }).focus();
  await expect(help).toBeVisible();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await email.focus();
  await expect(help).toBeHidden();
});

test("the way to the wanted page is kept between signing in and creating an account", async ({ page }) => {
  await beforeSignIn(page, "POST identity/sign-up");
  await page.goto("/notes");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Create an account");
  await expect(page).toHaveURL(/next=.*notes/);
});

test("settings show the account and keep choices", async ({ page }) => {
  await fakeBackend(page, studying());
  await page.goto("/settings");
  await expect(page.getByText(ASHA.email)).toBeVisible();
  await page.getByLabel("Video language for new plans").selectOption({ label: "Hindi" });
  await expect(page.getByText("Saved")).toBeVisible();
  await page.getByText("Dark", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");

  await page.goto("/create");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  await expect(page.getByLabel(/^Video language/)).toHaveValue("hi");
});

test("help and privacy, opened from the settings, keep the menu of the app", async ({ page }) => {
  await fakeBackend(page, studying());
  for (const [link, heading] of [
    ["Common questions", "Help"],
    ["Privacy and terms", "Privacy and terms"]
  ]) {
    await page.goto("/settings");
    await page.getByRole("link", { name: link }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Plans" })).toBeVisible();
  }
});

test("signing out leads to the front page", async ({ page }) => {
  const calls = await fakeBackend(page, { ...studying(), "POST identity/sign-out": null });
  await page.goto("/settings");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Type a topic/);
  expect(calls.map(({ address }) => address)).toContain("POST identity/sign-out");
});

test("without a connection a page says so, and can try again", async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("/plans");
  await expect(page.getByRole("alert")).toContainText("We cannot reach anukram. Check your connection and try again.");
  await page.unroute("**/api/**");
  await fakeBackend(page, studying(makePlan()));
  await page
    .getByRole("link", { name: "Try again" })
    .or(page.getByRole("button", { name: "Try again" }))
    .click();
  await expect(page.getByRole("link", { name: "SQL for a data job" })).toBeVisible();
});
