import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { experiments, projects } from "@/data/portfolio";
import { crowdSize, sampleShape } from "@/components/experiments/crowdSim";

const LAB = join(process.cwd(), "src/app/(lab)/experiments");

describe("experiment routes", () => {
  it("every listed experiment has its own page folder", () => {
    for (const e of experiments) {
      expect(e.href).toBe(`/experiments/${e.slug}`);
      expect(existsSync(join(LAB, e.slug, "page.tsx")), `missing page for ${e.slug}`).toBe(true);
    }
  });
  it("every experiment page folder is listed (the proxy 404s unlisted slugs)", () => {
    const folders = readdirSync(LAB, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    expect(folders.sort()).toEqual(experiments.map((e) => e.slug).sort());
  });
  it("project slugs are unique", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });
});

describe("crowd", () => {
  it("sizes the crowd between 200 and 430 walkers", () => {
    expect(crowdSize(320, 400)).toBe(200);
    expect(crowdSize(1363, 800)).toBe(430);
    expect(crowdSize(760, 600)).toBe(351);
  });
  it("samples evenly spaced targets inside the ink only", () => {
    const w = 100;
    const h = 50;
    const data = new Uint8ClampedArray(w * h * 4);
    // ink: left half
    for (let y = 0; y < h; y++) for (let x = 0; x < 50; x++) data[(y * w + x) * 4 + 3] = 255;
    const g = { getImageData: () => ({ data }) } as unknown as CanvasRenderingContext2D;
    const pts = sampleShape(g, w, h, 100);
    expect(pts.length).toBeGreaterThan(60);
    expect(pts.length).toBeLessThan(160);
    expect(pts.every(([x]) => x < 50)).toBe(true);
  });
});
