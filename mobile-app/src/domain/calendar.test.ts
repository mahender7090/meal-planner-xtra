import { brusselsToday, createCalendar, dayParts, isIsoDate, shift, weekOf } from "./calendar";

describe("weekOf (ISO week, Monday to Sunday)", () => {
  it("puts Tue 29 Dec 2026 in week 2026-W53, Mon 28 Dec to Sun 3 Jan", () => {
    const week = weekOf("2026-12-29");
    expect(week.id).toBe("2026-W53");
    expect(week.start).toBe("2026-12-28");
    expect(week.end).toBe("2027-01-03");
    expect(week.days).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });

  it("keeps Sun 3 Jan 2027 in 2026-W53, not in 2027-W01 (REQ-06 edge)", () => {
    expect(weekOf("2027-01-03").id).toBe("2026-W53");
    expect(weekOf("2027-01-01").id).toBe("2026-W53");
  });

  it("starts the demo week on Mon 4 Jan 2027 and ends it on Sun 10 Jan", () => {
    const week = weekOf("2027-01-06");
    expect(week.id).toBe("2027-W01");
    expect(week.start).toBe("2027-01-04");
    expect(week.end).toBe("2027-01-10");
    expect(week.days).toHaveLength(7);
  });

  it("puts Mon 11 Jan 2027 in the next week, 2027-W02", () => {
    const week = weekOf("2027-01-11");
    expect(week.id).toBe("2027-W02");
    expect(weekOf("2027-01-04").days).not.toContain("2027-01-11");
  });

  it("gives the same week for every day of that week", () => {
    const ids = weekOf("2027-01-04").days.map((day) => weekOf(day).id);
    expect(new Set(ids)).toEqual(new Set(["2027-W01"]));
  });

  it("follows the ISO rule that week 1 contains 4 January (2021: 1 Jan is in 2020-W53)", () => {
    expect(weekOf("2021-01-01").id).toBe("2020-W53");
    expect(weekOf("2021-01-04").id).toBe("2021-W01");
    expect(weekOf("2024-12-30").id).toBe("2025-W01"); // Mon 30 Dec 2024 already belongs to 2025
  });

  it("rejects text that is not a real calendar date", () => {
    expect(() => weekOf("2027-02-30")).toThrow();
    expect(() => weekOf("5 January 2027")).toThrow();
  });
});

describe("shift", () => {
  it("moves one week forward from 2026-W53 to the demo week", () => {
    const next = shift(weekOf("2026-12-29"), 1);
    expect(next.id).toBe("2027-W01");
    expect(next.start).toBe("2027-01-04");
  });

  it("moves one week back across the year boundary", () => {
    expect(shift(weekOf("2027-01-04"), -1).id).toBe("2026-W53");
  });
});

describe("isIsoDate", () => {
  it("accepts real dates only", () => {
    expect(isIsoDate("2027-01-05")).toBe(true);
    expect(isIsoDate("2027-1-5")).toBe(false);
    expect(isIsoDate("2027-13-01")).toBe(false);
    expect(isIsoDate("2027-02-29")).toBe(false);
    expect(isIsoDate("2024-02-29")).toBe(true);
  });
});

describe("dayParts", () => {
  it("reports Tue 5 Jan 2027 as weekday index 1", () => {
    expect(dayParts("2027-01-05")).toEqual({ weekday: 1, day: 5, month: 1, year: 2027 });
  });
});

describe("today in Europe/Brussels (INV-2)", () => {
  it("reads the Brussels date, not the UTC date, late in the evening", () => {
    // 23:30 UTC on 29 Dec is 00:30 on 30 Dec in Brussels (UTC+1 in winter).
    expect(brusselsToday(new Date("2026-12-29T23:30:00Z"))).toBe("2026-12-30");
  });

  it("reads the Brussels date just before midnight Brussels time", () => {
    expect(brusselsToday(new Date("2026-12-29T22:30:00Z"))).toBe("2026-12-29");
  });

  it("uses the injected clock", () => {
    const calendar = createCalendar(() => new Date("2026-12-29T10:00:00Z"));
    expect(calendar.today()).toBe("2026-12-29");
    expect(calendar.weekOf(calendar.today()).id).toBe("2026-W53");
  });
});
