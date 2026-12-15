
import { describe, it, expect } from "vitest";

import {
  rgbToLab,
  labToRgb,
  deltaE76,
} from "./lab";

describe("CIELAB conversion engine", () => {
  it("should convert white correctly", () => {
    const result = rgbToLab({
      r: 255,
      g: 255,
      b: 255,
    });

    expect(result.L).toBeCloseTo(100, 1);
    expect(result.a).toBeCloseTo(0, 1);
    expect(result.b).toBeCloseTo(0, 1);
  });

  it("should convert black correctly", () => {
    const result = rgbToLab({
      r: 0,
      g: 0,
      b: 0,
    });

    expect(result.L).toBeCloseTo(0, 3);
    expect(result.a).toBeCloseTo(0, 3);
    expect(result.b).toBeCloseTo(0, 3);
  });

  it("should convert pure red correctly", () => {
    const result = rgbToLab({
      r: 255,
      g: 0,
      b: 0,
    });

    expect(result.L).toBeCloseTo(53.24, 1);
    expect(result.a).toBeCloseTo(80.09, 1);
    expect(result.b).toBeCloseTo(67.20, 1);
  });

  it("should round-trip RGB and Lab values", () => {
    const original = {
      r: 120,
      g: 80,
      b: 200,
    };

    const lab = rgbToLab(original);
    const restored = labToRgb(lab);

    expect(restored.r).toBeCloseTo(original.r, 0);
    expect(restored.g).toBeCloseTo(original.g, 0);
    expect(restored.b).toBeCloseTo(original.b, 0);
  });

  it("should return zero distance for identical colours", () => {
    const color = rgbToLab({
      r: 255,
      g: 0,
      b: 0,
    });

    expect(deltaE76(color, color)).toBe(0);
  });

  it("should calculate symmetric colour distances", () => {
    const red = rgbToLab({ r: 255, g: 0, b: 0 });
    const blue = rgbToLab({ r: 0, g: 0, b: 255 });

    expect(deltaE76(red, blue)).toBeCloseTo(
      deltaE76(blue, red),
      8
    );
  });
});
