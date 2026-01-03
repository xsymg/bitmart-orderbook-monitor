import { describe, it, expect } from "vitest";
import { calculateMidAndSpread, movingAverage } from "../src/core/calculator";

describe("calculateMidAndSpread", () => {
  it("calculates mid and spread correctly for normal values", () => {
    const { mid, spread } = calculateMidAndSpread(100, 102);

    expect(mid).toBe(101);
    expect(spread).toBeCloseTo(1.980198, 5);
  });

  it("returns zero spread when bid equals ask", () => {
    const { mid, spread } = calculateMidAndSpread(50, 50);

    expect(mid).toBe(50);
    expect(spread).toBe(0);
  });
});

describe("movingAverage", () => {
  it("calculates average correctly", () => {
    expect(movingAverage([1, 2, 3, 4])).toBe(2.5);
  });

  it("returns 0 for empty array", () => {
    expect(movingAverage([])).toBe(0);
  });
});
