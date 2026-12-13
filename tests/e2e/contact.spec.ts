import { test, expect, hydrated } from "./fixtures";

async function fill(page: import("@playwright/test").Page, message = "Hello Rohit, I would like to discuss a SaaS project.") {
  await page.getByLabel("Your Name").fill("Asha Test");
  await page.getByRole("textbox", { name: "Email Address" }).fill("asha@example.test");
  await page.getByLabel("Message").fill(message);
}

test.describe("contact (mail provider mocked)", () => {
  test("shows validation errors and focuses the first invalid field", async ({ page }) => {
    await page.goto("/contact");
    await hydrated(page);
    await page.getByRole("textbox", { name: "Email Address" }).fill("not-an-email");
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByText("Enter your name.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByLabel("Your Name")).toBeFocused();
    await expect(page.getByLabel("Your Name")).toHaveAttribute("aria-invalid", "true");
  });

  test("reports success from the server action", async ({ page }) => {
    await page.goto("/contact");
    await hydrated(page);
    await fill(page);
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
  });

  test("reports provider failure without claiming delivery", async ({ page }) => {
    await page.goto("/contact");
    await hydrated(page);
    await fill(page, "Please fail this one [mock-fail] for the test.");
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByText("The message could not be sent. Nothing was delivered.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Message sent" })).toHaveCount(0);
  });

  test("copies the email address and shows the India clock", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/contact");
    await hydrated(page);
    await page.getByRole("button", { name: "Copy email address" }).click();
    await expect(page.getByText("Email copied.")).toBeAttached();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("rohit.pokhariya123@gmail.com");
    await expect(page.getByText(/Noida, India · \d{2}:\d{2}:\d{2} (AM|PM) IST/)).toBeVisible();
  });
});

test.describe("contact (no mail configuration)", () => {
  test.use({ baseURL: "http://localhost:3201" });
  test("falls back to an encoded mailto draft and copy, never claiming delivery", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/contact");
    await hydrated(page);
    await fill(page, "Line one & more\nLine two");
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByText("Nothing has been sent.")).toBeVisible();
    const href = await page.getByRole("link", { name: "Open email app" }).getAttribute("href");
    expect(href).toMatch(/^mailto:rohit\.pokhariya123@gmail\.com\?subject=/);
    expect(href).toContain("Line%20one%20%26%20more%0ALine%20two");
    await page.getByRole("button", { name: "Copy message" }).click();
    await expect(page.getByText("Message copied.")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Line one & more");
    await expect(page.getByRole("heading", { name: "Message sent" })).toHaveCount(0);
  });
});
