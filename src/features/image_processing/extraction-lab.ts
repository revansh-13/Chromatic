import type { ExtractedPalette, ImageProcessingOptions } from "./types";

import { preprocessImage } from "./preprocess";
import { kMeansLab } from "./clustering-lab";

import { rgbToHex, rgbToHsl } from "../../lib/color/conversions";

const DEFAULT_OPTIONS: ImageProcessingOptions = {
  colorCount: 5,
  maxDimension: 400,
  sampleRate: 4,
};

export async function extractPaletteLab(
  image: ImageBitmap,
  options: ImageProcessingOptions = DEFAULT_OPTIONS
): Promise<ExtractedPalette> {
  const startTime = performance.now();

  const pixels = await preprocessImage(image, options);

  const clusters = kMeansLab(
    pixels,
    options.colorCount
  );

  const totalPixels = clusters.reduce(
    (sum, cluster) => sum + cluster.count,
    0
  );

  const colors = clusters.map((cluster) => ({
    hex: rgbToHex(cluster.color),
    rgb: cluster.color,
    hsl: rgbToHsl(cluster.color),
    percentage:
      totalPixels > 0
        ? (cluster.count / totalPixels) * 100
        : 0,
  }));

  return {
    colors,
    totalPixels,
    processingTime: performance.now() - startTime,
  };
}