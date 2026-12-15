
import type { RGB } from "@/features/image_processing/types";

export interface Lab {
  L: number;
  a: number;
  b: number;
}

// Convert sRGB channel to linear RGB.
function gammaDecode(value: number): number {
  const normalized = value / 255;

  if (normalized <= 0.04045) {
    return normalized / 12.92;
  }

  return Math.pow(
    (normalized + 0.055) / 1.055,
    2.4
  );
}

// Convert linear RGB to sRGB channel.
function gammaEncode(value: number): number {
  if (value <= 0.0031308) {
    return 12.92 * value;
  }

  return 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
}

// Convert sRGB to CIE XYZ using D65.
function rgbToXyz(rgb: RGB) {
  const r = gammaDecode(rgb.r);
  const g = gammaDecode(rgb.g);
  const b = gammaDecode(rgb.b);

  return {
    x: (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047,
    y: 0.2126729 * r + 0.7151522 * g + 0.0721750 * b,
    z: (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883,
  };
}

const DELTA = 6 / 29;

// CIE Lab transformation function.
function labF(value: number): number {
  const threshold = DELTA ** 3;

  if (value > threshold) {
    return Math.cbrt(value);
  }

  return value / (3 * DELTA ** 2) + 4 / 29;
}

// RGB -> Lab
export function rgbToLab(rgb: RGB): Lab {
  const xyz = rgbToXyz(rgb);

  const fx = labF(xyz.x);
  const fy = labF(xyz.y);
  const fz = labF(xyz.z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

// Inverse Lab transformation.
function inverseLabF(value: number): number {
  if (value > DELTA) {
    return value ** 3;
  }

  return 3 * DELTA ** 2 * (value - 4 / 29);
}

// Convert Lab -> RGB.
export function labToRgb(lab: Lab): RGB {
  const fy = (lab.L + 16) / 116;
  const fx = fy + lab.a / 500;
  const fz = fy - lab.b / 200;

  const x = inverseLabF(fx) * 0.95047;
  const y = inverseLabF(fy);
  const z = inverseLabF(fz) * 1.08883;

  // XYZ -> linear RGB.
  const linearR =
    3.2404542 * x -
    1.5371385 * y -
    0.4985314 * z;

  const linearG =
    -0.9692660 * x +
    1.8760108 * y +
    0.0415560 * z;

  const linearB =
    0.0556434 * x -
    0.2040259 * y +
    1.0572252 * z;

  // Convert to sRGB and clamp to displayable gamut.
  const clamp = (value: number) =>
    Math.max(0, Math.min(255, Math.round(
      gammaEncode(value) * 255
    )));

  return {
    r: clamp(linearR),
    g: clamp(linearG),
    b: clamp(linearB),
  };
}

// Delta E 76 perceptual distance.
export function deltaE76(a: Lab, b: Lab): number {
  const dL = a.L - b.L;
  const da = a.a - b.a;
  const db = a.b - b.b;

  return Math.sqrt(dL * dL + da * da + db * db);
}
