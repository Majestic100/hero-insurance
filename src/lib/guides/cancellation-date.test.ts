import { describe, expect, it } from "vitest";

import { danishDate } from "@/lib/text/danish-date";

import {
  cancelAtDueDate,
  cancelWithShortNotice,
  isDayOfYear,
  localToday,
  type Cancellation,
} from "./cancellation-date";

const TODAY = { year: 2026, month: 12, day: 28 };

const text = ({ latest, end }: Cancellation) => [danishDate(latest), danishDate(end)];

describe("cancelling to the main due date", () => {
  it.each([
    [{ day: 1, month: 1 }, "1. december 2027", "1. januar 2028"],
    [{ day: 1, month: 3 }, "1. februar 2027", "1. marts 2027"],
    [{ day: 31, month: 12 }, "30. november 2027", "31. december 2027"],
    [{ day: 30, month: 4 }, "30. marts 2027", "30. april 2027"],
  ])("%o from 28 December 2026", (due, latest, end) => {
    expect(text(cancelAtDueDate(due, TODAY))).toEqual([latest, end]);
  });

  it("uses the last day of a shorter month", () => {
    expect(text(cancelAtDueDate({ day: 31, month: 3 }, TODAY))).toEqual(["28. februar 2027", "31. marts 2027"]);
    expect(text(cancelAtDueDate({ day: 31, month: 3 }, { year: 2028, month: 1, day: 5 }))).toEqual([
      "29. februar 2028",
      "31. marts 2028",
    ]);
  });

  it("reads 29 February as the 28th outside leap years", () => {
    expect(text(cancelAtDueDate({ day: 29, month: 2 }, TODAY))).toEqual(["28. januar 2027", "28. februar 2027"]);
    expect(text(cancelAtDueDate({ day: 29, month: 2 }, { year: 2028, month: 1, day: 5 }))).toEqual([
      "29. januar 2028",
      "29. februar 2028",
    ]);
  });

  it("still counts on the last day, and moves a year on the day after", () => {
    const due = { day: 1, month: 3 };
    expect(cancelAtDueDate(due, { year: 2027, month: 2, day: 1 }).end.year).toBe(2027);
    expect(cancelAtDueDate(due, { year: 2027, month: 2, day: 2 }).end.year).toBe(2028);
  });

  it("never gives a day that has passed, or more than 13 months away", () => {
    const from = Date.UTC(2026, 0, 1);
    for (let offset = 0; offset < 1500; offset += 7) {
      const now = new Date(from + offset * 86_400_000);
      const today = { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, day: now.getUTCDate() };
      for (let month = 1; month <= 12; month++) {
        const { latest } = cancelAtDueDate({ day: 31, month }, today);
        const days = (Date.UTC(latest.year, latest.month - 1, latest.day) - now.getTime()) / 86_400_000;
        expect(days).toBeGreaterThanOrEqual(0);
        expect(days).toBeLessThan(400);
      }
    }
  });
});

describe("cancelling with 30 days' notice", () => {
  it("stops on the first of a month, at least 30 days ahead", () => {
    expect(text(cancelWithShortNotice(TODAY))).toEqual(["2. januar 2027", "1. februar 2027"]);
    expect(text(cancelWithShortNotice({ year: 2027, month: 1, day: 2 }))).toEqual([
      "2. januar 2027",
      "1. februar 2027",
    ]);
    expect(text(cancelWithShortNotice({ year: 2027, month: 1, day: 3 }))).toEqual([
      "30. januar 2027",
      "1. marts 2027",
    ]);
    expect(text(cancelWithShortNotice({ year: 2027, month: 11, day: 20 }))).toEqual([
      "2. december 2027",
      "1. januar 2028",
    ]);
  });
});

it("knows which days exist", () => {
  expect(isDayOfYear(29, 2)).toBe(true);
  expect(isDayOfYear(30, 2)).toBe(false);
  expect(isDayOfYear(31, 4)).toBe(false);
  expect(isDayOfYear(31, 12)).toBe(true);
});

it("takes the visitor's own calendar day, also just after midnight", () => {
  expect(localToday(new Date(2026, 11, 28, 0, 5))).toEqual(TODAY);
  expect(localToday(new Date(2026, 11, 28, 23, 55))).toEqual(TODAY);
});
