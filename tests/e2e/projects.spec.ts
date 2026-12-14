import { test, expect, hydrated } from "./fixtures";

test.describe("projects", () => {
  test("home filter shows a helpful empty state and resets", async ({ page }) => {
    await page.goto("/#projects");
    await hydrated(page);
    const section = page.locator("#projects");
    await expect(section.getByRole("article")).toHaveCount(2);
    await section.getByRole("button", { name: "Frontend" }).click();
    await expect(section.getByRole("article")).toHaveCount(0);
    await expect(section.getByText("No frontend projects yet.")).toBeVisible();
    await expect(section.getByRole("status")).toContainText("0 projects shown in Frontend");
    await section.getByRole("button", { name: "Show all projects" }).click();
    await expect(section.getByRole("article")).toHaveCount(2);
    await section.getByRole("button", { name: "Fullstack" }).click();
    await expect(section.getByRole("article")).toHaveCount(2);
  });

  test("card hover shows the camera frame without an ISO label", async ({ page }) => {
    await page.goto("/#projects");
    await hydrated(page);
    const card = page.locator("#projects").getByRole("article").first();
    await card.hover();
    await expect(card.getByText("REC")).toBeVisible();
    await expect(card.getByText(/ISO\s*\d+/)).toHaveCount(0);
  });

  test("source and demo links are independent and safe", async ({ page }) => {
    await page.goto("/");
    const demo = page.getByRole("link", { name: "BidArena live demo (opens in a new tab)" }).first();
    await expect(demo).toHaveAttribute("href", "https://bidarena-indol.vercel.app/");
    await expect(demo).toHaveAttribute("rel", /noopener/);
    await expect(page.getByRole("link", { name: "BidArena source code on GitHub (opens in a new tab)" }).first()).toHaveAttribute("href", "https://github.com/Subham3008/bidarena");
    // StudyNotion demo did not resolve: no live link is shown
    await expect(page.getByRole("link", { name: "StudyNotion live demo (opens in a new tab)" })).toHaveCount(0);
    // no nested anchors anywhere
    expect(await page.locator("a a").count()).toBe(0);
  });

  test("card opens a modal with a shareable URL; Back closes it", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await page.locator("#projects").getByRole("link", { name: /^BidArena\s?: / }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/\/projects\/bidarena$/);
    await expect(dialog.getByRole("heading", { name: /BidArena/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Close project details" })).toBeFocused();
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL("/");
  });

  test("modal closes with Escape", async ({ page }) => {
    await page.goto("/projects");
    await hydrated(page);
    await page.getByRole("link", { name: /^StudyNotion\s?: / }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page).toHaveURL("/projects");
  });

  test("direct load and refresh of a project show the full page", async ({ page }) => {
    await page.goto("/projects/bidarena");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("BidArena");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("BidArena");
  });

  test("search combines query and filter, announces results and resets", async ({ page }) => {
    await page.goto("/projects");
    await hydrated(page);
    const search = page.getByRole("searchbox", { name: "Search projects by title, description or technology" });
    const status = page.getByRole("status").filter({ hasText: /project/ });
    await search.fill("auction");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(status).toContainText("1 project matching “auction”");
    await expect(page).toHaveURL(/q=auction/);
    await search.fill("aws");
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(page.getByRole("article").getByRole("heading")).toContainText("StudyNotion");
    await page.getByRole("button", { name: "Backend" }).click();
    await expect(page.getByRole("article")).toHaveCount(0);
    await expect(page.getByText("No projects match “aws” in Backend.")).toBeVisible();
    await page.getByRole("button", { name: "Show all projects" }).click();
    await expect(search).toHaveValue("");
    await expect(page.getByRole("article")).toHaveCount(2);
  });

  test("search state is read from the URL", async ({ page }) => {
    await page.goto("/projects?q=razorpay&category=Fullstack");
    await hydrated(page);
    await expect(page.getByRole("searchbox")).toHaveValue("razorpay");
    await expect(page.getByRole("article")).toHaveCount(1);
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(page.getByRole("article")).toHaveCount(2);
  });
});
