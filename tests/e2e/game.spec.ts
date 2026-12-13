import { test, expect, hydrated } from "./fixtures";

test.describe("football mini-game", () => {
  test("opens, starts, accepts controls, pauses and exits with focus return", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const trigger = page.getByRole("button", { name: "Play me" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: /Football/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("First to 3 goals wins")).toBeVisible();
    const kickoff = dialog.getByRole("button", { name: "Kick off" });
    await expect(kickoff).toBeFocused();
    await kickoff.click();
    await expect(kickoff).toBeHidden();
    await expect(dialog.getByLabel("Score: you 0, Rohit 0")).toBeVisible();
    // movement, jump, kick: the canvas keeps running and nothing throws
    for (const key of ["ArrowRight", "d", "ArrowUp", "Space", "x", "a"]) {
      await page.keyboard.down(key);
      await page.waitForTimeout(60);
      await page.keyboard.up(key);
    }
    await dialog.getByRole("button", { name: "Pause match" }).click();
    await expect(dialog.getByRole("button", { name: "Paused — resume" })).toBeVisible();
    await page.keyboard.press("p");
    await expect(dialog.getByRole("button", { name: "Paused — resume" })).toBeHidden();
    await dialog.getByRole("button", { name: "Exit game" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("Escape closes the game and focus stays inside while open", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await page.getByRole("button", { name: "Play me" }).click();
    const dialog = page.getByRole("dialog", { name: /Football/ });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("touch controls are offered on touch screens @mobile", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.addInitScript(() => sessionStorage.setItem("bp-seen", "1"));
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Play me" }).click();
    for (const name of ["Move left", "Move right", "Jump", "Kick"]) await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
    await ctx.close();
  });
});

test.describe("blueprint intro", () => {
  test.use({ intro: true });
  test("plays once per session, can be skipped and leaves content readable", async ({ page }) => {
    await page.goto("/");
    const intro = page.getByTestId("blueprint-intro");
    await expect(intro).toBeVisible();
    await expect(page.locator("h1")).toHaveText(/Rohit Singh Pokhariya/);
    await page.keyboard.press("Escape");
    await expect(intro).toHaveCount(0, { timeout: 5000 });
    await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(intro).toHaveCount(0);
  });
  test("finishes on its own", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("blueprint-intro")).toHaveCount(0, { timeout: 9000 });
    await expect(page.locator("html")).not.toHaveClass(/bp-pending/);
  });
  test("is skipped for reduced motion and on other routes", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("blueprint-intro")).toHaveCount(0);
    await ctx.close();
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await p2.goto("/projects");
    await p2.waitForLoadState("networkidle");
    await expect(p2.getByTestId("blueprint-intro")).toHaveCount(0);
    await ctx2.close();
  });
});
