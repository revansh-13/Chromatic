
import { kMeans } from "./clustering";
import { kMeansLab } from "./clustering-lab";

import type { RGB } from "./types";
import type { ColorCluster } from "./clustering";
import type { LabColorCluster } from "./clustering-lab";

import { rgbToLab, deltaE76 } from "../../lib/color/lab";

export interface BenchmarkCluster {
  color: RGB;
  count: number;
  percentage: number;
}

export interface EngineBenchmark {
  clusters: BenchmarkCluster[];
  medianTimeMs: number;
}

export interface PaletteDifference {
  rgbToLabMeanDeltaE: number;
  labToRgbMeanDeltaE: number;
  symmetricMeanDeltaE: number;
}

export interface ColorEngineComparison {
  totalPixels: number;
  requestedColors: number;
  repetitions: number;
  rgb: EngineBenchmark;
  lab: EngineBenchmark;
  difference: PaletteDifference;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
}

function toBenchmarkClusters(
  clusters: Array<ColorCluster | LabColorCluster>,
  totalPixels: number
): BenchmarkCluster[] {
  return clusters.map((cluster) => ({
    color: cluster.color,
    count: cluster.count,
    percentage:
      totalPixels > 0
        ? (cluster.count / totalPixels) * 100
        : 0,
  }));
}

function meanNearestDeltaE(
  source: RGB[],
  target: RGB[]
): number {
  if (source.length === 0 || target.length === 0) {
    return 0;
  }

  const targetLab = target.map(rgbToLab);

  const distances = source.map((sourceColor) => {
    const sourceLab = rgbToLab(sourceColor);

    const nearestDistance = Math.min(
      ...targetLab.map((targetColor) =>
        deltaE76(sourceLab, targetColor)
      )
    );

    return nearestDistance;
  });

  return (
    distances.reduce((sum, distance) => sum + distance, 0) /
    distances.length
  );
}

export function compareColorEngines(
  pixels: RGB[],
  k: number,
  repetitions = 5
): ColorEngineComparison {
  if (pixels.length === 0) {
    throw new Error("No pixels provided");
  }

  if (!Number.isInteger(k) || k < 1) {
    throw new Error("Cluster count must be a positive integer");
  }

  if (!Number.isInteger(repetitions) || repetitions < 1) {
    throw new Error("Repetitions must be a positive integer");
  }

  // Warm up both algorithms before measuring.
  kMeans(pixels, k);
  kMeansLab(pixels, k);

  const rgbTimes: number[] = [];
  const labTimes: number[] = [];

  let rgbClusters: ColorCluster[] = [];
  let labClusters: LabColorCluster[] = [];

  // Alternate execution order to reduce order-related timing bias.
  for (let i = 0; i < repetitions; i++) {
    if (i % 2 === 0) {
      let start = performance.now();
      rgbClusters = kMeans(pixels, k);
      rgbTimes.push(performance.now() - start);

      start = performance.now();
      labClusters = kMeansLab(pixels, k);
      labTimes.push(performance.now() - start);
    } else {
      let start = performance.now();
      labClusters = kMeansLab(pixels, k);
      labTimes.push(performance.now() - start);

      start = performance.now();
      rgbClusters = kMeans(pixels, k);
      rgbTimes.push(performance.now() - start);
    }
  }

  const rgbColors = rgbClusters.map((cluster) => cluster.color);
  const labColors = labClusters.map((cluster) => cluster.color);

  const rgbToLabMeanDeltaE = meanNearestDeltaE(
    rgbColors,
    labColors
  );

  const labToRgbMeanDeltaE = meanNearestDeltaE(
    labColors,
    rgbColors
  );

  return {
    totalPixels: pixels.length,
    requestedColors: k,
    repetitions,

    rgb: {
      clusters: toBenchmarkClusters(
        rgbClusters,
        pixels.length
      ),
      medianTimeMs: median(rgbTimes),
    },

    lab: {
      clusters: toBenchmarkClusters(
        labClusters,
        pixels.length
      ),
      medianTimeMs: median(labTimes),
    },

    difference: {
      rgbToLabMeanDeltaE,
      labToRgbMeanDeltaE,
      symmetricMeanDeltaE:
        (rgbToLabMeanDeltaE + labToRgbMeanDeltaE) / 2,
    },
  };
}
