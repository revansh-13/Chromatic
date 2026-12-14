
import type { RGB, ImageProcessingOptions } from "./types";

export function preprocessImage(
  image: ImageBitmap,
  options: ImageProcessingOptions
): RGB[] {
  const { maxDimension, sampleRate } = options;

  const scale = Math.min(
    1,
    maxDimension / Math.max(image.width, image.height)
  );

  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) {
    throw new Error("Could not initialize canvas context");
  }

  // Composite transparent pixels over white.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);

  context.drawImage(image, 0, 0, width, height);

  const imageData = context.getImageData(
    0,
    0,
    width,
    height
  );

  const data = imageData.data;
  const pixels: RGB[] = [];

  const step = Math.max(1, Math.floor(sampleRate));

  // Each pixel occupies four array positions: R, G, B, A.
  for (let i = 0; i < data.length; i += 4 * step) {
    pixels.push({
      r: data[i],
      g: data[i + 1],
      b: data[i + 2],
    });
  }

  return pixels;
}
