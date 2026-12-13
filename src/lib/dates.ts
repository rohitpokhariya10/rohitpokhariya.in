/** Days in a given year (Gregorian). */
export function daysInYear(year: number): number {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
}

/** 1-based day of year for a date, evaluated in the given IANA time zone. */
export function dayOfYear(date: Date, timeZone = "UTC"): { day: number; year: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const year = get("year");
  const start = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, get("month") - 1, get("day"));
  return { day: Math.floor((current - start) / 86_400_000) + 1, year };
}

export interface YearProgress {
  year: number;
  day: number;
  total: number;
  /** Completed days (today counts as in progress). */
  done: number;
  percent: number;
}

export function yearProgress(date: Date, timeZone = "UTC"): YearProgress {
  const { day, year } = dayOfYear(date, timeZone);
  const total = daysInYear(year);
  const done = day - 1;
  return { year, day, total, done, percent: Math.floor((done / total) * 1000) / 10 };
}

export function formatClock(date: Date, timeZone = "Asia/Kolkata"): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone,
  }).format(date);
}
