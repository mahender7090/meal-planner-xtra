import { expect, test } from "vitest";
import { dateOfMoment, datesOfWeek, InvalidWeekError, weekAfter, weekOfMoment } from "../src/index.ts";

test.each([
  ["2027-01-07T11:00:00Z", "2027-W01", "a Thursday in the demo week"],
  ["2027-01-01T11:00:00Z", "2026-W53", "New Year's Day belongs to the last week of 2026"],
  ["2027-01-02T11:00:00Z", "2026-W53", "2 January belongs to the last week of 2026"],
  ["2027-01-03T11:00:00Z", "2026-W53", "3 January belongs to the last week of 2026"],
  ["2027-01-03T22:59:59Z", "2026-W53", "one second before midnight in Brussels"],
  ["2027-01-03T23:30:00Z", "2027-W01", "already Monday in Brussels, still Sunday in UTC"],
  ["2024-12-30T11:00:00Z", "2025-W01", "the end of December can belong to the next year"],
  ["2027-03-28T21:59:59Z", "2027-W12", "last second of the Sunday on which summer time starts"],
  ["2027-03-28T22:00:00Z", "2027-W13", "first second of the Monday after summer time starts"],
  ["2027-10-31T22:59:59Z", "2027-W43", "last second of the Sunday on which summer time ends"],
  ["2027-10-31T23:00:00Z", "2027-W44", "first second of the Monday after summer time ends"],
])("the moment %s is in week %s: %s", (moment: string, week: string) => {
  expect(weekOfMoment(new Date(moment))).toBe(week);
});

test("a week has seven dates from Monday to Sunday", () => {
  expect(datesOfWeek("2027-W01")).toEqual([
    "2027-01-04",
    "2027-01-05",
    "2027-01-06",
    "2027-01-07",
    "2027-01-08",
    "2027-01-09",
    "2027-01-10",
  ]);
});

test("week 53 of 2026 runs into January 2027", () => {
  const dates = datesOfWeek("2026-W53");
  expect(dates[0]).toBe("2026-12-28");
  expect(dates[6]).toBe("2027-01-03");
});

test("a week with a change of the clock still has seven different dates", () => {
  expect(datesOfWeek("2027-W12")).toEqual([
    "2027-03-22",
    "2027-03-23",
    "2027-03-24",
    "2027-03-25",
    "2027-03-26",
    "2027-03-27",
    "2027-03-28",
  ]);
});

test.each(["2027-W53", "2027-W00", "2027-W1", "2027-w01", "2027W01", "2027-W011", " 2027-W01", "2027-W01\n", "0000-W01", ""])(
  "the text %j is rejected as a week",
  (week: string) => {
    expect(() => datesOfWeek(week)).toThrow(InvalidWeekError);
  },
);

test("the date of a moment is the date in Brussels", () => {
  expect(dateOfMoment(new Date("2027-01-03T22:59:00Z"))).toBe("2027-01-03");
  expect(dateOfMoment(new Date("2027-01-03T23:00:00Z"))).toBe("2027-01-04");
});

test("the next and the previous week are correct around New Year and around summer time", () => {
  expect(weekAfter("2026-W53", 1)).toBe("2027-W01");
  expect(weekAfter("2027-W01", -1)).toBe("2026-W53");
  expect(weekAfter("2027-W12", 1)).toBe("2027-W13");
  expect(weekAfter("2027-W43", 1)).toBe("2027-W44");
});
