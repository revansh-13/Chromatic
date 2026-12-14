
export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface PaletteColor {
  hex: string;
  rgb: RGB;
  hsl: HSL;
  percentage: number;
}

export interface ExtractedPalette {
  colors: PaletteColor[];
  totalPixels: number;
  processingTime: number;
}

export interface ImageProcessingOptions {
  colorCount: number;
  maxDimension: number;
  sampleRate: number;
}
