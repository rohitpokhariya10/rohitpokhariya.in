import { describe, expect, it } from "vitest";
import { dayOfYear, daysInYear, formatClock, yearProgress } from "@/lib/dates";

describe("dates", () => {
  it("knows leap years", () => {
    expect(daysInYear(2024)).toBe(366);
    expect(daysInYear(2026)).toBe(365);
    expect(daysInYear(1900)).toBe(365);
    expect(daysInYear(2000)).toBe(366);
  });
  it("computes day of year in a time zone", () => {
    expect(dayOfYear(new Date("2026-01-01T00:00:00Z")).day).toBe(1);
    expect(dayOfYear(new Date("2026-12-31T12:00:00Z")).day).toBe(365);
    // 20:00 UTC on Dec 31 is already Jan 1 in India
    expect(dayOfYear(new Date("2026-12-31T20:00:00Z"), "Asia/Kolkata")).toEqual({ day: 1, year: 2027 });
  });
  it("computes year progress from the date", () => {
    expect(yearProgress(new Date("2026-01-01T12:00:00Z"))).toMatchObject({ day: 1, done: 0, percent: 0 });
    const mid = yearProgress(new Date("2026-07-02T12:00:00Z"));
    expect(mid.done).toBe(182);
    expect(mid.percent).toBe(49.8);
    expect(yearProgress(new Date("2024-12-31T12:00:00Z"))).toMatchObject({ total: 366, done: 365, percent: 99.7 });
  });
  it("formats the India clock", () => {
    expect(formatClock(new Date("2026-12-13T06:30:05Z"), "Asia/Kolkata")).toBe("12:00:05 PM");
  });
});
