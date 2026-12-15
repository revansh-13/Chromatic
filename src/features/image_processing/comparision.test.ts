
import { describe, it, expect } from "vitest";
import { compareColorEngines } from "./comparision";

import type { RGB } from "./types";

const samplePixels: RGB[] = [
  { r: 255, g: 0, b: 0 },
  { r: 250, g: 10, b: 10 },
  { r: 0, g: 0, b: 255 },
  { r: 10, g: 10, b: 250 },
  { r: 0, g: 255, b: 0 },
  { r: 10, g: 250, b: 10 },
];

describe("Color engine comparison", () => {
  it("returns results for both engines", () => {
    const result = compareColorEngines(samplePixels, 3, 3);

    expect(result.rgb.clusters.length).toBeGreaterThan(0);
    expect(result.lab.clusters.length).toBeGreaterThan(0);
  });

  it("preserves the total pixel count", () => {
    const result = compareColorEngines(samplePixels, 3, 3);

    expect(result.totalPixels).toBe(samplePixels.length);

    const rgbTotal = result.rgb.clusters.reduce(
      (sum, cluster) => sum + cluster.count,
      0
    );

    const labTotal = result.lab.clusters.reduce(
      (sum, cluster) => sum + cluster.count,
      0
    );

    expect(rgbTotal).toBe(samplePixels.length);
    expect(labTotal).toBe(samplePixels.length);
  });

  it("calculates population percentages correctly", () => {
    const result = compareColorEngines(samplePixels, 3, 3);

    const rgbPercentage = result.rgb.clusters.reduce(
      (sum, cluster) => sum + cluster.percentage,
      0
    );

    const labPercentage = result.lab.clusters.reduce(
      (sum, cluster) => sum + cluster.percentage,
      0
    );

    expect(rgbPercentage).toBeCloseTo(100, 5);
    expect(labPercentage).toBeCloseTo(100, 5);
  });

  it("returns valid runtime measurements", () => {
    const result = compareColorEngines(samplePixels, 3, 3);

    expect(result.rgb.medianTimeMs).toBeGreaterThanOrEqual(0);
    expect(result.lab.medianTimeMs).toBeGreaterThanOrEqual(0);

    expect(Number.isFinite(result.rgb.medianTimeMs)).toBe(true);
    expect(Number.isFinite(result.lab.medianTimeMs)).toBe(true);
  });

  it("returns finite palette difference measurements", () => {
    const result = compareColorEngines(samplePixels, 3, 3);

    expect(
      Number.isFinite(result.difference.symmetricMeanDeltaE)
    ).toBe(true);

    expect(
      result.difference.symmetricMeanDeltaE
    ).toBeGreaterThanOrEqual(0);
  });

  it("rejects empty pixel input", () => {
    expect(() => compareColorEngines([], 3)).toThrow(
      "No pixels provided"
    );
  });

  it("rejects invalid cluster counts", () => {
    expect(() => compareColorEngines(samplePixels, 0)).toThrow();
  });

  it("rejects invalid repetition counts", () => {
    expect(() => compareColorEngines(samplePixels, 3, 0)).toThrow();
  });
});
