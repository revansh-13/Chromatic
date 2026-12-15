
import type { RGB } from "./types";
import {
  rgbToLab,
  labToRgb,
} from "../../lib/color/lab";

import type { Lab } from "../../lib/color/lab";

export interface LabColorCluster {
  color: RGB;
  lab: Lab;
  count: number;
}

function distanceSquared(a: Lab, b: Lab): number {
  const dL = a.L - b.L;
  const da = a.a - b.a;
  const db = a.b - b.b;

  return dL * dL + da * da + db * db;
}

// Deterministic farthest-point initialization.
function initializeCentroids(
  pixels: Lab[],
  k: number
): Lab[] {
  const centroids: Lab[] = [{ ...pixels[0] }];

  while (centroids.length < k) {
    let farthestPixel = pixels[0];
    let maxDistance = -1;

    for (const pixel of pixels) {
      let nearestDistance = Infinity;

      for (const centroid of centroids) {
        const distance = distanceSquared(pixel, centroid);

        nearestDistance = Math.min(
          nearestDistance,
          distance
        );
      }

      if (nearestDistance > maxDistance) {
        maxDistance = nearestDistance;
        farthestPixel = pixel;
      }
    }

    if (maxDistance === 0) break;

    centroids.push({ ...farthestPixel });
  }

  return centroids;
}

export function kMeansLab(
  pixels: RGB[],
  k: number,
  maxIterations = 30
): LabColorCluster[] {
  if (pixels.length === 0) {
    throw new Error("No pixels provided");
  }

  if (!Number.isInteger(k) || k < 1) {
    throw new Error("Cluster count must be a positive integer");
  }

  const labPixels = pixels.map(rgbToLab);

  const clusterCount = Math.min(k, labPixels.length);

  let centroids = initializeCentroids(
    labPixels,
    clusterCount
  );

  for (
    let iteration = 0;
    iteration < maxIterations;
    iteration++
  ) {
    const sums = centroids.map(() => ({
      L: 0,
      a: 0,
      b: 0,
    }));

    const counts = new Array<number>(
      centroids.length
    ).fill(0);

    // STEP 1: Assign pixels to nearest Lab centroid.
    for (const pixel of labPixels) {
      let bestCluster = 0;
      let bestDistance = Infinity;

      for (let j = 0; j < centroids.length; j++) {
        const distance = distanceSquared(
          pixel,
          centroids[j]
        );

        if (distance < bestDistance) {
          bestDistance = distance;
          bestCluster = j;
        }
      }

      sums[bestCluster].L += pixel.L;
      sums[bestCluster].a += pixel.a;
      sums[bestCluster].b += pixel.b;

      counts[bestCluster]++;
    }

    // STEP 2: Calculate new centroids.
    let maxMovement = 0;

    const newCentroids = centroids.map(
      (oldCentroid, index) => {
        if (counts[index] === 0) {
          return oldCentroid;
        }

        const nextCentroid: Lab = {
          L: sums[index].L / counts[index],
          a: sums[index].a / counts[index],
          b: sums[index].b / counts[index],
        };

        maxMovement = Math.max(
          maxMovement,
          Math.sqrt(
            distanceSquared(oldCentroid, nextCentroid)
          )
        );

        return nextCentroid;
      }
    );

    centroids = newCentroids;

    // STEP 3: Stop when centroids converge.
    if (maxMovement < 0.01) {
      break;
    }
  }

  // STEP 4: Reassign pixels to final centroids.
  const finalCounts = new Array<number>(
    centroids.length
  ).fill(0);

  for (const pixel of labPixels) {
    let bestCluster = 0;
    let bestDistance = Infinity;

    for (let j = 0; j < centroids.length; j++) {
      const distance = distanceSquared(
        pixel,
        centroids[j]
      );

      if (distance < bestDistance) {
        bestDistance = distance;
        bestCluster = j;
      }
    }

    finalCounts[bestCluster]++;
  }

  // STEP 5: Convert Lab centroids back to sRGB.
  return centroids
    .map((lab, index) => ({
      lab,
      color: labToRgb(lab),
      count: finalCounts[index],
    }))
    .filter((cluster) => cluster.count > 0)
    .sort((a, b) => b.count - a.count);
}
