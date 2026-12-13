import { test, expect } from "./fixtures";

const pages = [
  ["/", "Rohit Singh Pokhariya | Full Stack Developer"],
  ["/projects", "Projects | Rohit Singh Pokhariya"],
  ["/projects/bidarena", "BidArena"],
  ["/projects/studynotion", "StudyNotion"],
  ["/experience", "Experience and education | Rohit Singh Pokhariya"],
  ["/contact", "Contact | Rohit Singh Pokhariya"],
  ["/experiments", "Experiments | Rohit Singh Pokhariya"],
] as const;

test.describe("routes and metadata", () => {
  for (const [path, title] of pages) {
    test(`${path} renders with one h1, a canonical and a unique title`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page).toHaveTitle(new RegExp(title.replace(/[|]/g, "\\|")));
      await expect(page.locator("h1")).toHaveCount(1);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe(`https://rohitpokhariya.in${path === "/" ? "" : path}`);
      expect(await page.locator('meta[property="og:image"]').first().getAttribute("content")).toContain("https://rohitpokhariya.in/opengraph-image");
      // local builds are not production: noindex
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    });
  }

  for (const slug of ["memory-box", "vending-machine", "404", "rohit-type-motion", "crowd", "year-complete"]) {
    test(`/experiments/${slug} loads with a back link`, async ({ page }) => {
      const res = await page.goto(`/experiments/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("link", { name: "Experiments" })).toHaveAttribute("href", "/experiments");
    });
  }

  for (const path of ["/does-not-exist", "/projects/unknown", "/projects/bidarena/extra", "/experiments/nope"]) {
    test(`${path} returns a real 404 with a home link`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeAttached();
      await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
    });
  }

  test("robots, sitemap, icons and résumé are served", async ({ request }) => {
    expect((await request.get("/robots.txt")).status()).toBe(200);
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    for (const p of ["/icon", "/apple-icon", "/opengraph-image", "/twitter-image"]) {
      const r = await request.get(p);
      expect(r.status(), p).toBe(200);
      expect(r.headers()["content-type"]).toBe("image/png");
    }
  });

  test("the résumé link works with or without the PDF, and no page shows a phone number", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.locator("#contact").getByRole("link", { name: /^Resume/ }).getAttribute("href");
    expect(href === "/resume.pdf" || href === "/resume").toBe(true);
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    if (href === "/resume.pdf") expect(res.headers()["content-type"]).toBe("application/pdf");
    // the printable page is always available as the fallback
    await page.goto("/resume");
    await expect(page.locator("h1")).toHaveText("Rohit Singh Pokhariya");
    await expect(page.getByRole("button", { name: "Print / Save PDF" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    for (const path of ["/", "/resume", "/contact", "/experience"]) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toMatch(/9012464329|90124 64329|tel:/);
    }
  });

  test("home JSON-LD is valid ProfilePage with Person", async ({ page }) => {
    await page.goto("/");
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw!);
    expect(data["@type"]).toBe("ProfilePage");
    expect(data.mainEntity).toMatchObject({ "@type": "Person", name: "Rohit Singh Pokhariya", jobTitle: "Full Stack Developer" });
    expect(raw).not.toMatch(/\+91|telephone/);
  });

  test("project detail has breadcrumb and source code schema", async ({ page }) => {
    await page.goto("/projects/studynotion");
    const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent!)["@type"]));
    expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "SoftwareSourceCode"]));
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("home content is in the server HTML", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(/Rohit Singh Pokhariya/);
    await expect(page.getByText("I’m Rohit Singh Pokhariya, a full stack developer in Noida.", { exact: false })).toBeVisible();
    await expect(page.getByRole("heading", { name: "BidArena" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "StudyNotion" })).toBeVisible();
    await expect(page.getByText("Head Field Solutions Pvt. Ltd.").first()).toBeVisible();
    await expect(page.getByText("FreshFolks Private Limited").first()).toBeVisible();
    await expect(page.getByTestId("blueprint-intro")).toHaveCount(0);
  });
  test("project detail and experience render fully", async ({ page }) => {
    await page.goto("/projects/bidarena");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("BidArena");
    await page.goto("/experience");
    await expect(page.getByText("Graphic Era Hill University")).toBeVisible();
    await expect(page.getByRole("link", { name: /LeetCode/ }).first()).toBeVisible();
  });
});
