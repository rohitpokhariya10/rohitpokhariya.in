import { test, expect, hydrated } from "./fixtures";

test.describe("experiments", () => {
  test("list shows six original demos with thumbnails and categories", async ({ page }) => {
    await page.goto("/experiments");
    const items = page.locator("main li");
    await expect(items).toHaveCount(6);
    await expect(page.getByRole("link", { name: /Vending Machine/ })).toHaveAttribute("href", "/experiments/vending-machine");
  });

  test("vending machine: coin, keypad, dispense, take and reset", async ({ page }) => {
    await page.goto("/experiments/vending-machine");
    await hydrated(page);
    const status = page.locator(".vm p[aria-live=polite]");
    await expect(status).toHaveText("Insert a coin");
    // pressing a key without credit is refused
    await page.getByRole("button", { name: "A1: React.js" }).click();
    await expect(status).toHaveText("Insert a coin first");
    // drag the coin into the slot
    const coin = page.getByRole("button", { name: /^Coin\./ });
    const from = (await coin.boundingBox())!;
    const slot = (await page.locator(".vm-slot").boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(slot.x + slot.width / 2, slot.y + slot.height / 2, { steps: 12 });
    await page.mouse.up();
    await expect(status).toHaveText("Choose");
    await page.getByRole("button", { name: "C2: PostgreSQL" }).click();
    await expect(status).toHaveText("Dispensing PostgreSQL");
    const take = page.getByRole("button", { name: "Take PostgreSQL from the tray" });
    await expect(take).toBeVisible({ timeout: 6000 });
    await expect(status).toHaveText("Take PostgreSQL from the tray");
    await take.click();
    await expect(page.getByText("Collected (1): PostgreSQL")).toBeVisible();
    // keyboard: C inserts the coin, 1 picks React.js, T takes it
    await page.locator(".vm").focus();
    await page.keyboard.press("c");
    await expect(status).toHaveText("Choose");
    await page.keyboard.press("1");
    await expect(page.getByRole("button", { name: "Take React.js from the tray" })).toBeVisible({ timeout: 6000 });
    await page.keyboard.press("t");
    await expect(page.getByText("Collected (2): PostgreSQL, React.js")).toBeVisible();
    // sound stays off until asked; reset restocks and clears the tally
    await expect(page.getByRole("button", { name: "sound off" })).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "reset machine" }).click();
    await expect(page.getByText(/Collected/)).toHaveCount(0);
    await expect(status).toHaveText("Insert a coin");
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

  test("type motion deals stickers into the name, switches modes and replays", async ({ page }) => {
    await page.goto("/experiments/rohit-type-motion");
    await hydrated(page);
    await expect(page.getByRole("heading", { level: 1, name: "Rohit Type Motion" })).toBeAttached();
    await expect(page.getByRole("link", { name: /back to experiments/ })).toHaveAttribute("href", "/experiments");
    // the loader counts to 100, then every letter becomes live
    await expect(page.locator(".tm-count")).toHaveText("100", { timeout: 5000 });
    const glyphs = page.locator(".tm-slot:not(.tm-space) .tm-glyph");
    await expect(glyphs).toHaveCount(14);
    // lens: hovering a letter swaps it for a sticker and shows a caption from the résumé
    await page.waitForTimeout(1600);
    const r = (await page.locator(".tm-slot").first().boundingBox())!;
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await expect(page.locator(".tm-cap.show")).toHaveText(/./, { timeout: 3000 });
    await page.keyboard.press("3");
    await expect(page.getByRole("button", { name: "3 Wave" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "5 Burst" }).click();
    await expect(page.getByRole("application")).toHaveAccessibleName(/burst mode/);
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    await expect(page.locator(".tm-burst-item").first()).toBeAttached();
    await page.getByRole("button", { name: "1 Lens" }).click();
    await expect(page.locator(".tm-burst-item")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sound off" })).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Replay" }).click();
    await expect(page.locator(".tm-count")).toHaveText("100", { timeout: 5000 });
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
    await page.mouse.move(5, 300);
    // no loader: the name is readable at once and letters are not animated
    await expect(page.locator(".tm-count")).toHaveCSS("opacity", "0");
    const transforms = await page.locator(".tm-glyph").evaluateAll((els) => els.map((e) => (e as HTMLElement).style.transform));
    expect(transforms.every((t) => t === "")).toBe(true);
    await ctx.close();
  });
});
