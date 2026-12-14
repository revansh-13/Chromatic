
import type { RGB } from "./types";

export interface ColorCluster {
  color: RGB;
  count: number;
}

function distanceSquared(a: RGB, b: RGB): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;

  return dr * dr + dg * dg + db * db;
}

// Select initial centroids using farthest-point initialization.
function initializeCentroids(
  pixels: RGB[],
  k: number
): RGB[] {
  const centroids: RGB[] = [pixels[0]];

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

    // No additional distinct colour exists.
    if (maxDistance === 0) break;

    centroids.push(farthestPixel);
  }

  return centroids.map((c) => ({ ...c }));
}

export function kMeans(
  pixels: RGB[],
  k: number,
  maxIterations = 30
): ColorCluster[] {
  if (pixels.length === 0) {
    throw new Error("No pixels provided");
  }

  if (!Number.isInteger(k) || k < 1) {
    throw new Error("Cluster count must be a positive integer");
  }

  const clusterCount = Math.min(k, pixels.length);

  let centroids = initializeCentroids(
    pixels,
    clusterCount
  );

  let assignments = new Array<number>(pixels.length).fill(0);

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    const sums = centroids.map(() => ({
      r: 0,
      g: 0,
      b: 0,
    }));

    const counts = new Array<number>(centroids.length).fill(0);

    // Step 1: Assign each pixel to its nearest centroid.
    for (let i = 0; i < pixels.length; i++) {
      let bestCluster = 0;
      let bestDistance = Infinity;

      for (let j = 0; j < centroids.length; j++) {
        const distance = distanceSquared(
          pixels[i],
          centroids[j]
        );

        if (distance < bestDistance) {
          bestDistance = distance;
          bestCluster = j;
        }
      }

      assignments[i] = bestCluster;

      const pixel = pixels[i];
      sums[bestCluster].r += pixel.r;
      sums[bestCluster].g += pixel.g;
      sums[bestCluster].b += pixel.b;
      counts[bestCluster]++;
    }

    // Step 2: Calculate new centroids.
    let maxMovement = 0;

    const newCentroids = centroids.map((old, index) => {
      if (counts[index] === 0) {
        return old;
      }

      const next = {
        r: sums[index].r / counts[index],
        g: sums[index].g / counts[index],
        b: sums[index].b / counts[index],
      };

      maxMovement = Math.max(
        maxMovement,
        Math.sqrt(distanceSquared(old, next))
      );

      return next;
    });

    centroids = newCentroids;

    // Step 3: Check convergence.
    if (maxMovement < 0.5) {
      break;
    }
  }

  // Recalculate counts against the final centroids.
  const finalCounts = new Array<number>(centroids.length).fill(0);

  for (const pixel of pixels) {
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

  return centroids
    .map((color, index) => ({
      color: {
        r: Math.round(color.r),
        g: Math.round(color.g),
        b: Math.round(color.b),
      },
      count: finalCounts[index],
    }))
    .filter((cluster) => cluster.count > 0)
    .sort((a, b) => b.count - a.count);
}
