import AxeBuilder from "@axe-core/playwright";
import { test, expect, hydrated } from "./fixtures";

const paths = ["/", "/projects", "/projects/bidarena", "/experience", "/contact", "/experiments", "/experiments/vending-machine", "/experiments/rohit-type-motion", "/experiments/404", "/experiments/crowd", "/experiments/year-complete", "/does-not-exist"];

for (const theme of ["light", "dark"] as const) {
  test.describe(`axe (${theme})`, () => {
    for (const path of paths) {
      test(`${path} has no detectable WCAG A/AA violations`, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
        await page.goto(path);
        await hydrated(page);
        // let reveal transitions finish
        await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible")));
        await page.waitForTimeout(800);
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
        expect(summary).toEqual([]);
      });
    }
  });
}
