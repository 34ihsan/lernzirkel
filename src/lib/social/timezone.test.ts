import { describe, it, expect } from "vitest";
import { berlinWallClockToUtc, utcToBerlinWallClock } from "./timezone";

describe("berlinWallClockToUtc", () => {
  it("kış saati (CET, UTC+1): 2026-01-15 09:00 Berlin -> 08:00 UTC", () => {
    expect(berlinWallClockToUtc("2026-01-15", "09:00").toISOString()).toBe("2026-01-15T08:00:00.000Z");
  });
  it("yaz saati (CEST, UTC+2): 2026-07-15 09:00 Berlin -> 07:00 UTC", () => {
    expect(berlinWallClockToUtc("2026-07-15", "09:00").toISOString()).toBe("2026-07-15T07:00:00.000Z");
  });
  it("bahar saat değişimi günü (2026-03-29, 02:00->03:00 atlanır) çökmez, bir UTC değeri üretir", () => {
    expect(() => berlinWallClockToUtc("2026-03-29", "09:00")).not.toThrow();
  });
});

describe("utcToBerlinWallClock", () => {
  it("round-trip: kış saati", () => {
    const utc = berlinWallClockToUtc("2026-01-15", "09:00");
    expect(utcToBerlinWallClock(utc)).toEqual({ date: "2026-01-15", time: "09:00" });
  });
  it("round-trip: yaz saati", () => {
    const utc = berlinWallClockToUtc("2026-07-15", "09:00");
    expect(utcToBerlinWallClock(utc)).toEqual({ date: "2026-07-15", time: "09:00" });
  });
});
