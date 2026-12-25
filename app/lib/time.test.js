import { afterEach, describe, expect, it, vi } from "vitest";
import { parseIST, getElapsed, getDramaColor, isValidIST } from "./time";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseIST", () => {
  it("converts IST to UTC timestamp correctly", () => {
    const result = parseIST("2026-12-19 12:00:00");

    expect(result).toBe(Date.UTC(2026, 11, 19, 6, 30, 0));
  });
});

describe("isValidIST", () => {
  it.each([
    "2026-12-19 12:00:00",
    "2024-02-29 00:00:00",
    "2000-02-29 23:59:59",
    "2026-12-31 23:59:59",
  ])("accepts %s", (value) => {
    expect(isValidIST(value)).toBe(true);
  });

  it.each([
    "2024-02-30 12:00:00",
    "2023-02-29 12:00:00",
    "1900-02-29 12:00:00",
    "2026-04-31 12:00:00",
    "2026-13-01 12:00:00",
    "2026-00-10 12:00:00",
    "2026-01-00 12:00:00",
    "2026-01-01 24:00:00",
    "2026-01-01 12:60:00",
    "2026-01-01 12:00:60",
  ])("rejects the impossible date %s", (value) => {
    expect(isValidIST(value)).toBe(false);
  });

  it.each([
    "2026-12-19",
    "2026-12-19 12:00",
    "2026-12-19T12:00:00",
    "2026-12-19  12:00:00",
    "2026-2-3 1:00:00",
    "2026-12-19 12:00:00Z",
    "2026-12-19 12:00:00+05:30",
    " 2026-12-19 12:00:00",
    "2026-12-19 12:00:00\n",
    "",
    "not a date",
    undefined,
    null,
    1766125800000,
    ["2026-12-19 12:00:00"],
  ])("rejects the wrong format %j", (value) => {
    expect(isValidIST(value)).toBe(false);
  });
});

describe("getElapsed", () => {
  it("calculates weeks, days, hours, minutes and seconds", () => {
    const start = parseIST("2026-12-01 00:00:00");
    const elapsedMs =
      1 * 7 * 24 * 60 * 60 * 1000 +
      2 * 24 * 60 * 60 * 1000 +
      3 * 60 * 60 * 1000 +
      4 * 60 * 1000 +
      5 * 1000;

    vi.spyOn(Date, "now").mockReturnValue(start + elapsedMs);

    expect(getElapsed("2026-12-01 00:00:00")).toEqual({
      weeks: 1,
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      totalMs: elapsedMs,
    });
  });

  it("clamps future timestamps to zero elapsed time", () => {
    const now = parseIST("2026-12-19 12:00:00");

    vi.spyOn(Date, "now").mockReturnValue(now);

    const result = getElapsed("2026-12-20 12:00:00");

    expect(result).toEqual({
      weeks: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
    });

    expect(getDramaColor(result.totalMs)).toBe("red");
  });
});

describe("getDramaColor", () => {
  const DAY = 24 * 60 * 60 * 1000;

  it("returns red just below 24 hours", () => {
    expect(getDramaColor(DAY - 1)).toBe("red");
  });

  it("returns green at exactly 24 hours", () => {
    expect(getDramaColor(DAY)).toBe("green");
  });

  it("returns green above 24 hours", () => {
    expect(getDramaColor(DAY + 1)).toBe("green");
  });
});
