import { expect, hydrated, test } from "./fixtures";

test.describe("hero decorations", () => {
  test("memory folder opens the board, closes on outside click and Escape, and returns focus", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const folder = page.getByRole("button", { name: "Open the memory board" });
    await folder.scrollIntoViewIfNeeded();
    await folder.click();
    const dialog = page.getByRole("dialog", { name: "Memory board" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close memory board" })).toBeFocused();
    await expect(dialog.getByText("the board", { exact: true })).toBeVisible();
    await page.mouse.click(8, 8);
    await expect(dialog).toBeHidden();
    await folder.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(folder).toBeFocused();
  });

  test("folder and floating messages are hidden on small screens @mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await hydrated(page);
    await expect(page.locator('[data-slot="folder"]')).toBeHidden();
    await expect(page.locator('[data-cursor="Have a good day!"]')).toBeHidden();
  });
});
