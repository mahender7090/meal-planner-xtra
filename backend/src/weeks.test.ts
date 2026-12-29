import { describe, expect, it } from "vitest";
import { weekById, weekContaining } from "./weeks.js";

describe("weeks", () => {
  it("puts 3 Jan 2027 in 2026-W53 as Sunday", () => {
    expect(weekContaining("2027-01-03")).toEqual({
      id: "2026-W53", startDate: "2026-12-28", endDate: "2027-01-03",
      previousWeekId: "2026-W52", nextWeekId: "2027-W01",
    });
  });
  it("week of Wed 6 Jan 2027 is Mon 4 to Sun 10 Jan", () => {
    const w = weekContaining("2027-01-06")!;
    expect([w.id, w.startDate, w.endDate]).toEqual(["2027-W01", "2027-01-04", "2027-01-10"]);
  });
  it("resolves ids both ways and rejects invalid ones", () => {
    expect(weekById("2026-W53")?.startDate).toBe("2026-12-28");
    expect(weekById("2027-W01")?.previousWeekId).toBe("2026-W53");
    expect(weekById("2027-W53")).toBeNull();
    expect(weekById("2026-W00")).toBeNull();
    expect(weekById("nonsense")).toBeNull();
    expect(weekContaining("2027-02-30")).toBeNull();
  });
});
