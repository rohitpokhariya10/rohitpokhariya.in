import { test, expect, hydrated } from "./fixtures";

test.describe("experiments", () => {
  test("list shows six original demos with thumbnails and categories", async ({ page }) => {
    await page.goto("/experiments");
    const items = page.locator("main li");
    await expect(items).toHaveCount(6);
    await expect(page.getByRole("link", { name: /Vending Machine/ })).toHaveAttribute("href", "/experiments/vending-machine");
  });

  test("vending machine dispenses a skill tile and resets", async ({ page }) => {
    await page.goto("/experiments/vending-machine");
    await hydrated(page);
    await page.getByRole("button", { name: /^React\.js\s*A1$/ }).click();
    await expect(page.getByRole("status")).toHaveText("Insert a coin first.");
    await page.getByRole("button", { name: "Insert coin" }).click();
    const keypad = page.getByRole("group", { name: "Keypad" });
    await keypad.getByRole("button", { name: "C" }).click();
    await keypad.getByRole("button", { name: "2" }).click();
    const take = page.getByRole("button", { name: "Take PostgreSQL" });
    await expect(take).toBeVisible();
    await take.click();
    await expect(page.getByText("Collected (1)")).toBeVisible();
    await page.getByRole("button", { name: "Reset machine" }).click();
    await expect(page.getByText("Collected (0)")).toBeVisible();
  });

  test("year complete computes progress from the date", async ({ page }) => {
    await page.goto("/experiments/year-complete");
    await hydrated(page);
    const date = page.getByLabel("Date");
    await date.fill("2026-07-02");
    await expect(page.getByText("49.8%")).toBeVisible();
    await expect(page.getByText("182 of 365 days of 2026 are complete")).toBeVisible();
    await page.getByRole("button", { name: "Today" }).click();
    const today = await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    });
    await expect(date).toHaveValue(today);
  });

  test("crowd walks into a smile, scatters from the car, returns, and spells a typed word", async ({ page }) => {
    await page.goto("/experiments/crowd");
    await hydrated(page);
    const canvas = page.locator("[data-crowd-canvas]");
    await expect(page.getByRole("heading", { level: 1, name: "The crowd" })).toBeVisible();
    await expect(canvas).toHaveAttribute("data-walkers", /^(2\d\d|3\d\d|4[0-3]\d)$/);
    // opens with a smile, and most of the crowd reaches its spot
    await expect(page.getByRole("button", { name: "Smile" })).toHaveAttribute("aria-pressed", "true");
    const walkers = Number(await canvas.getAttribute("data-walkers"));
    await expect.poll(async () => Number(await canvas.getAttribute("data-placed")), { timeout: 15000 }).toBeGreaterThan(walkers * 0.6);
    // wait until arrivals level off
    let settled = 0;
    await expect
      .poll(async () => {
        const prev = settled;
        settled = Number(await canvas.getAttribute("data-placed"));
        return settled > walkers * 0.7 && settled - prev <= 3;
      }, { timeout: 20000, intervals: [800] })
      .toBe(true);
    // drive the car through the face: people get pushed off their spots
    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    for (let i = 0; i <= 20; i++) await page.mouse.move(box.x + box.width * (0.3 + i * 0.02), box.y + box.height * (0.5 + Math.sin(i / 3) * 0.15));
    await expect(canvas).toHaveAttribute("data-car", "on");
    await expect.poll(async () => Number(await canvas.getAttribute("data-placed"))).toBeLessThan(settled);
    // car leaves; everyone walks back
    await page.mouse.move(box.x + box.width / 2, box.y - 30);
    await expect(canvas).toHaveAttribute("data-car", "off");
    await expect.poll(async () => Number(await canvas.getAttribute("data-placed")), { timeout: 15000 }).toBeGreaterThan(walkers * 0.6);
    for (const mood of ["Angry", "Sad", "Scatter"]) {
      await page.getByRole("button", { name: mood }).click();
      await expect(page.getByRole("button", { name: mood })).toHaveAttribute("aria-pressed", "true");
    }
    await expect(canvas).toHaveAccessibleName(/scattered/);
    await page.getByRole("textbox", { name: "Type a word" }).fill("rohit");
    await expect(canvas).toHaveAccessibleName(/spelling “ROHIT”/);
    // keyboard driving
    await canvas.focus();
    await page.keyboard.press("ArrowRight");
    await expect(canvas).toHaveAttribute("data-car", "on");
  });

  test("crowd is reachable from the experiments list and survives a refresh", async ({ page }) => {
    await page.goto("/experiments");
    await hydrated(page);
    await page.getByRole("link", { name: /The Crowd/ }).click();
    await expect(page).toHaveURL(/\/experiments\/crowd$/);
    await expect(page.getByRole("heading", { level: 1, name: "The crowd" })).toBeVisible();
    const res = await page.reload();
    expect(res?.status()).toBe(200);
    await expect(page.locator("[data-crowd-canvas]")).toBeVisible();
  });

  test("type motion switches modes from keys and buttons, and resets", async ({ page }) => {
    await page.goto("/experiments/rohit-type-motion");
    await hydrated(page);
    await page.keyboard.press("3");
    await expect(page.getByRole("button", { name: "3 Scatter" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "2 Wave" }).click();
    await expect(page.getByRole("application")).toHaveAccessibleName(/wave mode/);
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByRole("button", { name: "1 Lens" })).toHaveAttribute("aria-pressed", "true");
  });

  test("memory board puts a photo in the frame, ejects it and resets", async ({ page }) => {
    await page.goto("/experiments/memory-box");
    await hydrated(page);
    const photo = page.getByRole("button", { name: /^graduation, JUN 26/ });
    await photo.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("img", { name: /graduation/i }).first()).toBeVisible();
    await expect(page.getByText("no song linked yet — tap 🎵 on the photo to add one")).toBeVisible();
    await page.getByRole("button", { name: "Put the memory back" }).click();
    await expect(page.getByText("drop a memory here")).toBeVisible();
    // drag a photo onto the frame
    const box = (await page.getByRole("button", { name: /^bidarena live/ }).boundingBox())!;
    const frame = (await page.getByText("drop a memory here").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(frame.x + frame.width / 2, frame.y + frame.height / 2, { steps: 12 });
    await page.mouse.up();
    await expect(page.getByRole("status").filter({ hasText: "bidarena live is in the frame" })).toBeAttached();
    await page.getByRole("button", { name: "Remove first line of code" }).click({ force: true });
    await expect(page.getByRole("button", { name: /^first line of code/ })).toHaveCount(0);
    await page.getByRole("button", { name: "reset board" }).click();
    await expect(page.getByRole("button", { name: /^first line of code/ })).toHaveCount(1);
  });

  test("404 sign digits are physics bodies that can be thrown and reset", async ({ page }) => {
    await page.goto("/experiments/404");
    await hydrated(page);
    const area = page.getByRole("application");
    await expect(area).toHaveAccessibleName(/digits 4, 0 and 4 can be dragged/);
    const digit = page.locator("[role=application] > div.will-change-transform").nth(1);
    await expect.poll(async () => (await digit.getAttribute("style")) ?? "").toContain("translate3d");
    const before = (await digit.boundingBox())!;
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
    await page.mouse.down();
    await page.mouse.move(before.x - 200, before.y - 40, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    const after = (await digit.boundingBox())!;
    expect(Math.abs(after.x - before.x) + Math.abs(after.y - before.y)).toBeGreaterThan(40);
    await page.getByRole("button", { name: /Digit 4, number 1 of 3/ }).focus();
    await page.keyboard.press("ArrowUp");
    await page.getByRole("button", { name: "Reset" }).click();
  });

  test("demos show a static state under reduced motion", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/experiments/rohit-type-motion");
    await page.waitForLoadState("networkidle");
    const box = page.getByRole("application");
    await box.hover();
    await page.mouse.move(400, 300);
    const transforms = await page.locator("main p[aria-hidden] span").evaluateAll((els) => els.map((e) => (e as HTMLElement).style.transform));
    expect(transforms.every((t) => t === "")).toBe(true);
    await ctx.close();
  });
});
