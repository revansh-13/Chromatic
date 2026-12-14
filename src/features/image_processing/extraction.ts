
import type {
  ExtractedPalette,
  ImageProcessingOptions,
} from "./types";

import { preprocessImage } from "./preprocess";
import { kMeans } from "./clustering";

import {
  rgbToHex,
  rgbToHsl,
} from "@/lib/color/conversions";

const DEFAULT_OPTIONS: ImageProcessingOptions = {
  colorCount: 5,
  maxDimension: 400,
  sampleRate: 4,
};

export function extractPalette(
  image: ImageBitmap,
  options: ImageProcessingOptions = DEFAULT_OPTIONS
): ExtractedPalette {
  const startTime = performance.now();

  const pixels = preprocessImage(image, options);

  if (pixels.length === 0) {
    throw new Error("Image contains no usable pixels");
  }

  const clusters = kMeans(
    pixels,
    options.colorCount
  );

  const colors = clusters.map((cluster) => ({
    hex: rgbToHex(cluster.color),
    rgb: cluster.color,
    hsl: rgbToHsl(cluster.color),
    percentage: Number(
      ((cluster.count / pixels.length) * 100).toFixed(2)
    ),
  }));

  return {
    colors,
    totalPixels: pixels.length,
    processingTime: Number(
      (performance.now() - startTime).toFixed(2)
    ),
  };
}
