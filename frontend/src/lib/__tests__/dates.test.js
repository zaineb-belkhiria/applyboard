import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { daysUntil, formatDate, relativeDays, toInputDate } from "../dates";

// "Today" is frozen, so the tests give the same result every day
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 13, 15, 30)); // 13 Dec 2026, 15:30
});
afterEach(() => vi.useRealTimers());

const day = (d) => new Date(2026, 11, d, 9, 0).toISOString();

describe("dates", () => {
  it("counts whole days, whatever the hour", () => {
    expect(daysUntil(day(13))).toBe(0);
    expect(daysUntil(day(16))).toBe(3);
    expect(daysUntil(day(11))).toBe(-2);
    expect(daysUntil(null)).toBeNull();
  });

  it("says it in words", () => {
    expect(relativeDays(day(13))).toBe("today");
    expect(relativeDays(day(14))).toBe("tomorrow");
    expect(relativeDays(day(12))).toBe("yesterday");
    expect(relativeDays(day(20))).toBe("in 7 days");
    expect(relativeDays(day(10))).toBe("3 days ago");
    expect(relativeDays(null)).toBe("");
  });

  it("formats dates for people and for date inputs", () => {
    expect(formatDate("2026-12-20T00:00:00.000Z")).toMatch(/Dec 2026/);
    expect(formatDate(null)).toBe("—");
    expect(toInputDate("2026-12-20T00:00:00.000Z")).toBe("2026-12-20");
    expect(toInputDate(null)).toBe("");
  });
});
