import {
  addDays,
  formatShortDay,
  formatWeekRange,
  isValidDate,
  shiftWeek,
  todayInBrussels,
  weekDays,
  weekId,
} from "./dates";

describe("weekId (INV-4)", () => {
  it("puts Sun 3 Jan 2027 in 2026-W53", () => {
    expect(weekId("2027-01-03")).toBe("2026-W53");
  });
  it("puts Fri 1 Jan 2027 in 2026-W53", () => {
    expect(weekId("2027-01-01")).toBe("2026-W53");
  });
  it("starts 2027-W01 on Mon 4 Jan", () => {
    expect(weekId("2027-01-04")).toBe("2027-W01");
    expect(weekId("2027-01-10")).toBe("2027-W01");
    expect(weekId("2027-01-11")).toBe("2027-W02");
  });
  it("handles a 52-week year boundary", () => {
    expect(weekId("2026-12-28")).toBe("2026-W53");
    expect(weekId("2025-12-29")).toBe("2026-W01");
  });
});

describe("weekDays", () => {
  it("lists Mon 4 to Sun 10 Jan 2027 from any day in it", () => {
    const expected = [
      "2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07",
      "2027-01-08", "2027-01-09", "2027-01-10",
    ];
    expect(weekDays("2027-01-04")).toEqual(expected);
    expect(weekDays("2027-01-07")).toEqual(expected);
    expect(weekDays("2027-01-10")).toEqual(expected);
  });
  it("crosses the year for 2026-W53", () => {
    expect(weekDays("2027-01-03")[0]).toBe("2026-12-28");
    expect(weekDays("2027-01-03")[6]).toBe("2027-01-03");
  });
});

describe("shiftWeek", () => {
  it("steps to the adjacent weeks", () => {
    expect(weekId(shiftWeek("2027-01-05", 1))).toBe("2027-W02");
    expect(weekId(shiftWeek("2027-01-05", -1))).toBe("2026-W53");
  });
});

describe("todayInBrussels", () => {
  const at = (iso: string) => () => new Date(iso);
  it("reads the New Year weekend in Brussels (CET, +1)", () => {
    expect(todayInBrussels(at("2027-01-03T12:00:00Z"))).toBe("2027-01-03");
    expect(weekId(todayInBrussels(at("2027-01-03T12:00:00Z")))).toBe("2026-W53");
  });
  it("rolls to the next Brussels day after 23:00 UTC in winter", () => {
    expect(todayInBrussels(at("2027-01-03T23:30:00Z"))).toBe("2027-01-04");
  });
  it("uses +2 in summer", () => {
    expect(todayInBrussels(at("2027-07-01T22:30:00Z"))).toBe("2027-07-02");
    expect(todayInBrussels(at("2027-07-01T21:30:00Z"))).toBe("2027-07-01");
  });
  it("switches to summer time on the last Sunday of March 2027 (28 Mar, 01:00 UTC)", () => {
    expect(todayInBrussels(at("2027-03-27T22:30:00Z"))).toBe("2027-03-27"); // still +1
    expect(todayInBrussels(at("2027-03-28T22:30:00Z"))).toBe("2027-03-29"); // +2
  });
  it("switches back on the last Sunday of October 2027 (31 Oct, 01:00 UTC)", () => {
    expect(todayInBrussels(at("2027-10-30T21:30:00Z"))).toBe("2027-10-30"); // +2
    expect(todayInBrussels(at("2027-10-31T23:30:00Z"))).toBe("2027-11-01"); // +1
  });
});

describe("isValidDate", () => {
  it("accepts real dates only, in exact format", () => {
    expect(isValidDate("2027-01-05")).toBe(true);
    expect(isValidDate("2027-02-30")).toBe(false);
    expect(isValidDate("2027-1-5")).toBe(false);
    expect(isValidDate("2027-01-05T00:00:00Z")).toBe(false);
    expect(isValidDate("")).toBe(false);
  });
});

describe("formatting", () => {
  it("formats a short day and the week range", () => {
    expect(formatShortDay("2027-01-05")).toBe("Tue 5 Jan");
    expect(formatWeekRange("2027-01-05")).toBe("4 Jan – 10 Jan");
  });
  it("addDays crosses months", () => {
    expect(addDays("2027-01-31", 1)).toBe("2027-02-01");
  });
});
