export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionCalendar {
  total: number;
  /** Weeks of 7 slots (Sunday first); null pads days outside the range. */
  weeks: (ContributionDay | null)[][];
  months: { label: string; week: number }[];
  source: "graphql" | "html";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function clampLevel(n: number): ContributionDay["level"] {
  return Math.max(0, Math.min(4, Math.round(n))) as ContributionDay["level"];
}

/** Group sorted days into Sunday-first weeks and derive month labels. */
export function buildCalendar(
  input: ContributionDay[],
  total: number,
  source: ContributionCalendar["source"],
): ContributionCalendar | null {
  const days = [...input].sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 7 * 40) return null; // not a credible year of data
  const weeks: (ContributionDay | null)[][] = [];
  let week: (ContributionDay | null)[] = [];
  const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  for (let i = 0; i < firstDow; i++) week.push(null);
  for (const d of days) {
    week.push(d);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  const months: ContributionCalendar["months"] = [];
  let lastMonth = -1;
  weeks.forEach((w, i) => {
    const first = w.find((d) => d && d.date.slice(8) <= "07");
    if (!first) return;
    const m = Number(first.date.slice(5, 7)) - 1;
    if (m !== lastMonth) {
      // skip a label if it would collide with the previous one
      if (!months.length || i - months[months.length - 1].week >= 3) months.push({ label: MONTHS[m], week: i });
      lastMonth = m;
    }
  });
  return { total, weeks, months, source };
}

/** Parse GitHub's public contributions fragment (github.com/users/:user/contributions). */
export function parseContributionsHtml(html: string): ContributionCalendar | null {
  const cells = new Map<string, { date: string; level: number }>();
  const tdRe = /<td\b[^>]*>/g;
  for (const m of html.matchAll(tdRe)) {
    const tag = m[0];
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = /data-level="(\d)"/.exec(tag)?.[1];
    if (date && id && level !== undefined) cells.set(id, { date, level: Number(level) });
  }
  if (!cells.size) return null;
  const counts = new Map<string, number>();
  const tipRe = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  for (const m of html.matchAll(tipRe)) {
    const text = m[2].trim();
    const n = /^(\d[\d,]*) contributions?/.exec(text)?.[1];
    counts.set(m[1], n ? Number(n.replace(/,/g, "")) : 0);
  }
  const days: ContributionDay[] = [];
  for (const [id, c] of cells) days.push({ date: c.date, level: clampLevel(c.level), count: counts.get(id) ?? 0 });
  const totalMatch = /([\d,]+)\s+contributions?\s+in the last year/.exec(html.replace(/\s+/g, " "));
  const total = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : days.reduce((a, d) => a + d.count, 0);
  return buildCalendar(days, total, "html");
}

const GQL_LEVEL: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

interface GqlCalendar {
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
}

export function parseGraphqlCalendar(cal: GqlCalendar | undefined | null): ContributionCalendar | null {
  if (!cal?.weeks?.length) return null;
  const days = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: GQL_LEVEL[d.contributionLevel] ?? 0,
    })),
  );
  return buildCalendar(days, cal.totalContributions, "graphql");
}

export function describeDay(d: ContributionDay): string {
  const date = new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return d.count === 0 ? `No contributions on ${date}` : `${d.count} contribution${d.count === 1 ? "" : "s"} on ${date}`;
}
