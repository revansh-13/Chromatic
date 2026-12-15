
import { describe, it, expect } from "vitest";

import { kMeansLab } from "./clustering-lab";

describe("Lab K-means clustering", () => {
  it("should separate perceptually distinct colours", () => {
    const pixels = [
      { r: 255, g: 0, b: 0 },
      { r: 250, g: 5, b: 5 },
      { r: 0, g: 0, b: 255 },
      { r: 5, g: 5, b: 250 },
    ];

    const result = kMeansLab(pixels, 2);

    expect(result).toHaveLength(2);

    expect(
      result.reduce((sum, cluster) => sum + cluster.count, 0)
    ).toBe(4);
  });

  it("should handle identical colours", () => {
    const pixels = Array(10).fill({
      r: 255,
      g: 0,
      b: 0,
    });

    const result = kMeansLab(pixels, 5);

    expect(result).toHaveLength(1);
    expect(result[0].count).toBe(10);
  });

  it("should reject an invalid cluster count", () => {
    const pixels = [{ r: 255, g: 0, b: 0 }];

    expect(() => kMeansLab(pixels, 0)).toThrow();
  });

  it("should return valid RGB channel values", () => {
    const pixels = [
      { r: 255, g: 0, b: 0 },
      { r: 0, g: 255, b: 0 },
      { r: 0, g: 0, b: 255 },
    ];

    const result = kMeansLab(pixels, 3);

    for (const cluster of result) {
      expect(cluster.color.r).toBeGreaterThanOrEqual(0);
      expect(cluster.color.r).toBeLessThanOrEqual(255);

      expect(cluster.color.g).toBeGreaterThanOrEqual(0);
      expect(cluster.color.g).toBeLessThanOrEqual(255);

      expect(cluster.color.b).toBeGreaterThanOrEqual(0);
      expect(cluster.color.b).toBeLessThanOrEqual(255);
    }
  });

  it("should return clusters in descending population order", () => {
    const pixels = [
      ...Array(10).fill({ r: 255, g: 0, b: 0 }),
      ...Array(5).fill({ r: 0, g: 255, b: 0 }),
      ...Array(2).fill({ r: 0, g: 0, b: 255 }),
    ];

    const result = kMeansLab(pixels, 3);

    expect(result[0].count).toBeGreaterThanOrEqual(
      result[1].count
    );

    expect(result[1].count).toBeGreaterThanOrEqual(
      result[2].count
    );
  });
});
