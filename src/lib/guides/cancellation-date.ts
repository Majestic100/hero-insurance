/**
 * When an insurance can be cancelled at the latest, for the calculator on
 * /guide/hvornaar-skifte-forsikring. The common Danish terms (source:
 * Forsikringsoplysningen): at least one month before the policy's main due
 * date (hovedforfald), or 30 days' notice to the first of a month for a fee.
 *
 * Plain calendar dates, never a moment in time, so no timezone can move a
 * result to the day before.
 */
export type CalendarDate = { year: number; month: number; day: number };

export type Cancellation = {
  /** The last day the cancellation can reach the insurer. */
  latest: CalendarDate;
  /** The day the insurance stops. */
  end: CalendarDate;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The date, or the month's last day when the month is shorter (31. in April, 29. February). */
function clamped(year: number, month: number, day: number): CalendarDate {
  return { year, month, day: Math.min(day, daysInMonth(year, month)) };
}

function addDays({ year, month, day }: CalendarDate, days: number): CalendarDate {
  const date = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

function isBefore(a: CalendarDate, b: CalendarDate): boolean {
  return (a.year - b.year || a.month - b.month || a.day - b.day) < 0;
}

/** Today where the visitor is. */
export function localToday(now = new Date()): CalendarDate {
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

/** Whether the day exists in the month in some year: 29 February does, 30 February does not. */
export function isDayOfYear(day: number, month: number): boolean {
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(2028, month);
}

/** To the next main due date that can still be reached with one month's notice. */
export function cancelAtDueDate(due: { day: number; month: number }, today: CalendarDate): Cancellation {
  for (let year = today.year; ; year++) {
    const end = clamped(year, due.month, due.day);
    const latest =
      end.month === 1 ? clamped(year - 1, 12, end.day) : clamped(year, end.month - 1, end.day);
    if (!isBefore(latest, today)) return { latest, end };
  }
}

/** With 30 days' notice to the first of a month. */
export function cancelWithShortNotice(today: CalendarDate): Cancellation {
  const earliest = addDays(today, 30);
  const end =
    earliest.day === 1
      ? earliest
      : earliest.month === 12
        ? { year: earliest.year + 1, month: 1, day: 1 }
        : { year: earliest.year, month: earliest.month + 1, day: 1 };
  return { latest: addDays(end, -30), end };
}
