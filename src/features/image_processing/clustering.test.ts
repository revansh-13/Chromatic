
import { describe, it, expect } from "vitest";
import { kMeans } from "./clustering";

describe("K-means colour clustering", () => {
  it("should separate distinct colours", () => {
    const pixels = [
      { r: 255, g: 0, b: 0 },
      { r: 250, g: 5, b: 5 },
      { r: 0, g: 0, b: 255 },
      { r: 5, g: 5, b: 250 },
    ];

    const result = kMeans(pixels, 2);

    expect(result).toHaveLength(2);
    expect(result[0].count + result[1].count).toBe(4);
  });

  it("should handle identical pixels", () => {
    const pixels = Array(10).fill({
      r: 255,
      g: 0,
      b: 0,
    });

    const result = kMeans(pixels, 5);

    expect(result).toHaveLength(1);
    expect(result[0].count).toBe(10);
  });

  it("should reject an invalid cluster count", () => {
    const pixels = [{ r: 255, g: 0, b: 0 }];

    expect(() => kMeans(pixels, 0)).toThrow();
  });
});
