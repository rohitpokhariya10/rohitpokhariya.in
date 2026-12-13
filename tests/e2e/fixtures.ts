import { test as base, expect, type Page } from "@playwright/test";

/** Skip the once-per-session blueprint intro unless a test opts in. */
export const test = base.extend<{ intro: boolean }>({
  intro: [false, { option: true }],
  page: async ({ page, intro }, provide) => {
    if (!intro) await page.addInitScript(() => sessionStorage.setItem("bp-seen", "1"));
    await provide(page);
  },
});
export { expect };

export async function hydrated(page: Page) {
  await page.waitForLoadState("networkidle");
}
