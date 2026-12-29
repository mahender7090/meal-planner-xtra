import { shortWeekday, todayBrussels, weekRange } from "./dates";

describe("dates", () => {
  it("reads today in Europe/Brussels, not UTC", () => {
    // 23:30 UTC on 5 Jan is already 6 Jan in Brussels (UTC+1)
    expect(todayBrussels(new Date("2027-01-05T23:30:00Z"))).toBe("2027-01-06");
    expect(todayBrussels(new Date("2027-01-05T12:00:00Z"))).toBe("2027-01-05");
  });
  it("labels weekdays Monday-based", () => {
    expect(shortWeekday("2027-01-03")).toBe("Su");
    expect(shortWeekday("2027-01-04")).toBe("Mo");
  });
  it("formats ranges across months and years", () => {
    expect(weekRange("2026-12-28", "2027-01-03")).toBe("28 Dec – 3 Jan 2027");
    expect(weekRange("2027-01-04", "2027-01-10")).toBe("4 – 10 Jan 2027");
  });
});
