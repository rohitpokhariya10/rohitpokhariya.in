import { describe, expect, it } from "vitest";
import { buildCalendar, describeDay, parseContributionsHtml, parseGraphqlCalendar } from "@/lib/contributions";

function fixtureHtml(days: number, start = "2025-12-14") {
  const t0 = Date.parse(`${start}T00:00:00Z`);
  let rows = "";
  let tips = "";
  for (let i = 0; i < days; i++) {
    const date = new Date(t0 + i * 86_400_000).toISOString().slice(0, 10);
    const count = i % 5;
    rows += `<td tabindex="0" data-ix="${i}" aria-selected="false" data-date="${date}" id="contribution-day-component-${i}" data-level="${Math.min(count, 4)}" class="ContributionCalendar-day"></td>`;
    tips += `<tool-tip id="tooltip-${i}" for="contribution-day-component-${i}" popover="manual">${count === 0 ? "No contributions" : `${count} contribution${count === 1 ? "" : "s"}`} on ${date}.</tool-tip>`;
  }
  return `<h2 class="f4 text-normal mb-2">\n  1,234\n  contributions\n  in the last year\n</h2><table>${rows}</table>${tips}`;
}

describe("contribution calendar", () => {
  it("parses GitHub's public fragment into Sunday-first weeks", () => {
    const cal = parseContributionsHtml(fixtureHtml(365))!;
    expect(cal.total).toBe(1234);
    expect(cal.source).toBe("html");
    expect(cal.weeks.length).toBeGreaterThanOrEqual(52);
    expect(cal.weeks.length).toBeLessThanOrEqual(54);
    expect(cal.weeks.every((w) => w.length === 7)).toBe(true);
    const first = cal.weeks[0].find(Boolean)!;
    expect(first).toEqual({ date: "2025-12-14", count: 0, level: 0 });
    expect(cal.weeks.flat().filter(Boolean)[3]).toMatchObject({ count: 3, level: 3 });
    expect(cal.months.length).toBeGreaterThanOrEqual(11);
  });
  it("refuses incomplete data instead of inventing cells", () => {
    expect(parseContributionsHtml("<html>rate limited</html>")).toBeNull();
    expect(parseContributionsHtml(fixtureHtml(30))).toBeNull();
    expect(buildCalendar([], 0, "html")).toBeNull();
  });
  it("maps GraphQL quartiles", () => {
    const t0 = Date.parse("2025-12-14T00:00:00Z");
    const weeks = Array.from({ length: 53 }, (_, w) => ({
      contributionDays: Array.from({ length: 7 }, (_, d) => ({
        date: new Date(t0 + (w * 7 + d) * 86_400_000).toISOString().slice(0, 10),
        contributionCount: d,
        contributionLevel: ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE", "FOURTH_QUARTILE", "FOURTH_QUARTILE"][d],
      })),
    }));
    const cal = parseGraphqlCalendar({ totalContributions: 999, weeks })!;
    expect(cal.total).toBe(999);
    expect(cal.weeks[0][2]).toMatchObject({ count: 2, level: 2 });
    expect(parseGraphqlCalendar(null)).toBeNull();
  });
  it("describes days for tooltips", () => {
    expect(describeDay({ date: "2026-03-05", count: 0, level: 0 })).toBe("No contributions on Mar 5, 2026");
    expect(describeDay({ date: "2026-03-05", count: 1, level: 1 })).toBe("1 contribution on Mar 5, 2026");
    expect(describeDay({ date: "2026-03-05", count: 7, level: 3 })).toBe("7 contributions on Mar 5, 2026");
  });
});
