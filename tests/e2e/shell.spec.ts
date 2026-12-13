import { test, expect, hydrated } from "./fixtures";

test.describe("shell", () => {
  test("defaults to light and persists the theme across reloads", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await expect(page.locator("html")).toHaveClass(/light/);
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.goto("/projects");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveClass(/light/);
  });

  test("header links go to real routes with an active state", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const [name, path] of [["Projects", "/projects"], ["Experiments", "/experiments"], ["Experience", "/experience"], ["Contact", "/contact"]]) {
      await nav.getByRole("link", { name }).click();
      await expect(page).toHaveURL(path);
      await expect(nav.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    }
    await page.getByRole("link", { name: "Rohit Singh Pokhariya, home" }).click();
    await expect(page).toHaveURL("/");
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/experience");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("command palette opens with the keyboard, filters, navigates and returns focus", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const trigger = page.getByRole("button", { name: "Open command menu" }).first();
    await trigger.focus();
    await page.keyboard.press("ControlOrMeta+k");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const input = page.getByRole("combobox", { name: "Search pages, projects and actions" });
    await expect(input).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await input.fill("studynotion");
    await expect(page.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects\/studynotion$/);
  });

  test("palette finds nothing honestly and can toggle the theme", async ({ page }) => {
    await page.goto("/experience");
    await hydrated(page);
    await page.getByRole("button", { name: "Open command menu" }).first().click();
    const input = page.getByRole("combobox");
    await input.fill("zzzz-nothing");
    await expect(page.getByRole("dialog").getByText(/No commands match/)).toBeVisible();
    await input.fill("theme");
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("copy email from the palette reports success", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await hydrated(page);
    await page.getByRole("button", { name: "Open command menu" }).first().click();
    await page.getByRole("combobox").fill("copy email");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("option", { name: /Email copied/ })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("rohit.pokhariya123@gmail.com");
  });

  test("copy email reports failure honestly when the clipboard is blocked", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) }, configurable: true });
    });
    await page.goto("/");
    await hydrated(page);
    await page.getByRole("button", { name: "Open command menu" }).first().click();
    await page.getByRole("combobox").fill("copy email");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("option", { name: /Copy failed/ })).toBeVisible();
  });

  test("side rail tracks sections and supports direct hashes", async ({ page }) => {
    await page.goto("/#experience");
    await hydrated(page);
    await expect(page.getByTestId("blueprint-intro")).toHaveCount(0);
    const rail = page.getByRole("complementary", { name: "On this page" });
    await expect(rail.getByRole("link", { name: /Experience/ })).toHaveAttribute("aria-current", "location");
    await rail.getByRole("link", { name: /Skills/ }).click();
    await expect(page).toHaveURL(/#skills$/);
    const top = await page.locator("#skills").evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(40);
    expect(top).toBeLessThan(140);
    await page.goBack();
    await expect(page).toHaveURL(/#experience$/);
  });

  test("tech stack tabs filter skills @mobile", async ({ page }) => {
    await page.goto("/#skills");
    await hydrated(page);
    const tabs = page.getByRole("group", { name: "Filter skills by category" });
    await tabs.getByRole("button", { name: "Databases" }).click();
    const list = page.getByRole("list", { name: "Skills" });
    await expect(list.getByText("PostgreSQL")).toBeVisible();
    await expect(list.getByText("Docker", { exact: true })).toBeHidden();
    await tabs.getByRole("button", { name: "All" }).click();
    await expect(list.getByText("Docker", { exact: true })).toBeVisible();
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("menu opens, traps nothing it should not, closes on Escape and route change @mobile", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    const menu = page.getByRole("navigation", { name: "Mobile" });
    await expect(menu).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    await menu.getByRole("link", { name: "Experience" }).click();
    await expect(page).toHaveURL("/experience");
    await expect(menu).toBeHidden();
  });
  test("no horizontal overflow at 390 and 320 @mobile", async ({ page }) => {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ["/", "/projects", "/contact", "/experience", "/experiments", "/projects/bidarena"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} at ${width}`).toBeLessThanOrEqual(0);
      }
    }
  });
});
