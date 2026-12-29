import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidWeek, weekInfo, weekOfDate } from "./week.ts";

test("3 Jan 2027 is the Sunday of 2026-W53; 4 Jan 2027 starts 2027-W01", () => {
  assert.equal(weekOfDate("2027-01-03"), "2026-W53");
  assert.equal(weekOfDate("2027-01-04"), "2027-W01");
  assert.equal(weekOfDate("2026-12-28"), "2026-W53");
});

test("2026-W53 runs Mon 28 Dec to Sun 3 Jan and links to W52 and 2027-W01", () => {
  const w = weekInfo("2026-W53");
  assert.deepEqual(w.dates, [
    "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03",
  ]);
  assert.equal(w.previousWeek, "2026-W52");
  assert.equal(w.nextWeek, "2027-W01");
});

test("2027-W01 steps back to 2026-W53", () => {
  const w = weekInfo("2027-W01");
  assert.equal(w.dates[0], "2027-01-04");
  assert.equal(w.previousWeek, "2026-W53");
});

test("year starting in the previous ISO year: 2025-12-29 is 2026-W01", () => {
  assert.equal(weekOfDate("2025-12-29"), "2026-W01");
  assert.equal(weekInfo("2026-W01").dates[0], "2025-12-29");
});

test("rejects non-existent weeks and malformed input", () => {
  assert.equal(isValidWeek("2026-W54"), false);
  assert.equal(isValidWeek("2027-W53"), false); // 2027 has 52 weeks
  assert.equal(isValidWeek("2026-W00"), false);
  assert.equal(isValidWeek("2026-53"), false);
  assert.equal(isValidWeek("2026-W53"), true);
});
