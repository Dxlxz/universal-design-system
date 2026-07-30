import { expect, test, type Page } from "@playwright/test";

async function gotoReadyPlayground(page: Page) {
  await page.goto("/");
  await expect(page.getByText("API connected", { exact: true })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/items", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ data: [] }),
    }),
  );
});

test("supports landmark navigation and a functional skip link", async ({ page }) => {
  await gotoReadyPlayground(page);

  await expect(page.getByRole("banner")).toBeVisible();
  await expect(
    page.locator("aside").getByRole("navigation", { name: "Primary navigation" }),
  ).toBeVisible();

  const skipLink = page.getByRole("link", { name: "Skip to main content" });
  await skipLink.focus();
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main-content")).toBeFocused();
});

test("keeps ordinary content reflowed at 320 CSS pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await gotoReadyPlayground(page);

  await expect(
    page.locator("header").getByRole("navigation", { name: "Primary navigation" }),
  ).toBeVisible();
  await expect(page.locator("aside")).toBeHidden();

  const hasHorizontalPageOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalPageOverflow).toBe(false);
});

test("opens and closes the invite dialog with keyboard support", async ({ page }) => {
  await gotoReadyPlayground(page);
  await page.getByRole("button", { name: "Invite teammate" }).click();

  const dialog = page.getByRole("dialog", { name: "Invite teammate" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Email")).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Invite teammate" })).toBeFocused();
});
