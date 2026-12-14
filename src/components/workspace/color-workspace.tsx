
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileImage,
  ImagePlus,
  LoaderCircle,
  Palette,
  RefreshCw,
  Sparkles,
  Upload,
} from "lucide-react";

import { extractPalette } from "@/features/image_processing/extraction";
import type { ExtractedPalette } from "@/features/image_processing/types";

export default function ColorWorkspace() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [palette, setPalette] = useState<ExtractedPalette | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!imageUrl) return;

    return () => URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  async function handleFile(file?: File) {
    if (!file) return;

    setError("");
    setPalette(null);

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError("Image size must be below 15 MB.");
      return;
    }

    setLoading(true);
    setFileName(file.name);

    const url = URL.createObjectURL(file);
    setImageUrl(url);

    try {
      const bitmap = await createImageBitmap(file);

      try {
        const result = extractPalette(bitmap);
        setPalette(result);
      } finally {
        bitmap.close();
      }
    } catch (err) {
      console.error("Image processing failed:", err);
      setError("We couldn't process this image. Please try another one.");
      setImageUrl(null);
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    handleFile(event.dataTransfer.files[0]);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    handleFile(event.target.files?.[0]);
    event.target.value = "";
  }

  async function copyColor(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      window.setTimeout(() => setCopied(""), 1500);
    } catch {
      setError("Could not copy the colour. Check clipboard permissions.");
    }
  }

  function resetWorkspace() {
    setImageUrl(null);
    setPalette(null);
    setFileName("");
    setError("");
    setCopied("");
  }

  return (
    <main className="min-h-screen bg-[#F5F3EE] text-[#20211E]">

      {/* NAVIGATION */}
      <header className="h-[76px] border-b border-[#20211E]/10 px-6 md:px-12 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#20211E] text-[#D5F36A] rounded-full flex items-center justify-center">
            <Palette size={19} />
          </div>
          <span className="text-xl font-black tracking-[-0.06em]">
            chromatic<span className="text-[#A0A094]">.</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[0.15em] font-medium text-[#77776F]">
          <span className="text-[#20211E]">Workspace</span>
          <span>Colour tools</span>
          <span>Collections</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-[10px] uppercase tracking-widest text-[#77776F]">
            Creative utility / 001
          </span>
          <div className="w-2 h-2 rounded-full bg-[#B5D84D]" />
        </div>
      </header>

      {/* INTRO */}
      <section className="px-6 md:px-12 pt-10 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#77776F] mb-4">
              Image to colour / Your creative workspace
            </p>

            <h1 className="text-4xl md:text-6xl font-semibold tracking-[-0.065em] leading-[1.05]">
              Find the colours
              <br />
              <span className="text-[#96968D]">hiding in plain sight.</span>
            </h1>
          </div>

          <p className="max-w-xs text-sm leading-6 text-[#77776F]">
            Extract. Explore. Experiment.
            Turn visual inspiration into colour systems
            ready for your next creative project.
          </p>
        </div>
      </section>

      {/* WORKSPACE */}
      <section className="px-6 md:px-12 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] border border-[#20211E]/15 bg-[#FAF9F6]">

          {/* IMAGE PANEL */}
          <div className="p-5 md:p-7 border-b lg:border-b-0 lg:border-r border-[#20211E]/15">

            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#77776F]">
                  01 / Visual reference
                </p>
                <p className="text-sm font-semibold mt-1">
                  Your image
                </p>
              </div>

              {imageUrl && (
                <button
                  onClick={resetWorkspace}
                  className="text-xs flex items-center gap-2 text-[#77776F] hover:text-black transition"
                >
                  <RefreshCw size={13} />
                  Reset
                </button>
              )}
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => !loading && inputRef.current?.click()}
              className="relative min-h-[360px] md:min-h-[500px] bg-[#EAE8E1] flex items-center justify-center overflow-hidden cursor-pointer group"
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Uploaded visual reference"
                  className="w-full h-full min-h-[360px] md:min-h-[500px] object-contain"
                />
              ) : (
                <div className="text-center px-6 py-12">
                  <div className="w-16 h-16 bg-[#F5F3EE] rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-105 transition-transform">
                    <ImagePlus size={25} />
                  </div>

                  <h2 className="text-xl font-semibold tracking-tight mb-2">
                    Drop something beautiful.
                  </h2>

                  <p className="text-sm text-[#77776F] mb-6">
                    Upload a photograph, artwork or visual reference.
                  </p>

                  <span className="inline-flex items-center gap-2 bg-[#20211E] text-[#F5F3EE] px-5 py-3 text-xs uppercase tracking-wider">
                    <Upload size={14} />
                    Choose image
                  </span>

                  <p className="text-[10px] text-[#929188] mt-5 uppercase tracking-widest">
                    JPG / PNG / WEBP · Max 15 MB
                  </p>
                </div>
              )}

              {loading && (
                <div className="absolute inset-0 bg-[#20211E]/65 flex flex-col items-center justify-center text-white">
                  <LoaderCircle size={34} className="animate-spin mb-4" />
                  <p className="text-sm font-medium">Reading your colours...</p>
                  <p className="text-xs text-white/60 mt-2">
                    Analysing pixels and finding dominant tones
                  </p>
                </div>
              )}
            </div>

            {fileName && (
              <div className="flex items-center gap-2 mt-4 text-xs text-[#77776F]">
                <FileImage size={15} />
                <span className="truncate">{fileName}</span>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleChange}
              className="hidden"
            />

            {error && (
              <p className="mt-4 text-sm text-red-600">{error}</p>
            )}
          </div>

          {/* PALETTE PANEL */}
          <div className="p-5 md:p-7">

            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#77776F]">
                  02 / Colour intelligence
                </p>
                <p className="text-sm font-semibold mt-1">
                  Extracted palette
                </p>
              </div>

              <Sparkles size={18} className="text-[#929188]" />
            </div>

            {palette ? (
              <div className="space-y-7">

                <div className="grid grid-cols-5 gap-1.5">
                  {palette.colors.map((color, index) => (
                    <div
                      key={`${color.hex}-${index}`}
                      className="group"
                    >
                      <button
                        onClick={() => copyColor(color.hex)}
                        title={`Copy ${color.hex}`}
                        className="relative w-full h-32 md:h-44 flex items-end justify-center pb-3 transition-transform hover:-translate-y-1"
                        style={{ backgroundColor: color.hex }}
                      >
                        <span className="bg-black/15 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition">
                          {copied === color.hex ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </span>
                      </button>

                      <div className="mt-2">
                        <p className="text-[10px] font-semibold tracking-wide">
                          {color.hex}
                        </p>
                        <p className="text-[10px] text-[#929188] mt-1">
                          {color.percentage}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#20211E]/10 pt-5">
                  <div className="flex justify-between items-center mb-3">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#77776F]">
                      Colour distribution
                    </p>
                    <span className="text-[10px] text-[#929188]">
                      {palette.colors.length} colours
                    </span>
                  </div>

                  <div className="flex h-4 overflow-hidden rounded-sm">
                    {palette.colors.map((color, index) => (
                      <div
                        key={`${color.hex}-${index}`}
                        style={{
                          backgroundColor: color.hex,
                          width: `${color.percentage}%`,
                        }}
                        title={`${color.hex}: ${color.percentage}%`}
                      />
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#20211E]/10 pt-5">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#77776F] mb-4">
                    Colour breakdown
                  </p>

                  <div className="space-y-3">
                    {palette.colors.map((color, index) => (
                      <div
                        key={`${color.hex}-${index}`}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-5 h-5 rounded-full border border-black/10"
                            style={{ backgroundColor: color.hex }}
                          />
                          <span className="font-medium">{color.hex}</span>
                        </div>

                        <div className="flex gap-4 text-[#929188]">
                          <span>
                            RGB {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
                          </span>
                          <button
                            onClick={() => copyColor(color.hex)}
                            className="hover:text-black"
                          >
                            {copied === color.hex ? (
                              <Check size={14} />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#20211E] text-[#F5F3EE] p-4">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-white/50">
                      Processing report
                    </p>
                    <Check size={15} className="text-[#D5F36A]" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-2xl font-semibold tracking-tight">
                        {palette.totalPixels.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-white/50 mt-1">
                        Sampled pixels
                      </p>
                    </div>

                    <div>
                      <p className="text-2xl font-semibold tracking-tight">
                        {palette.processingTime} ms
                      </p>
                      <p className="text-[10px] text-white/50 mt-1">
                        Processing time
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() =>
                    copyColor(
                      palette.colors.map((color) => color.hex).join(", ")
                    )
                  }
                  className="w-full bg-[#D5F36A] text-[#20211E] py-4 text-xs font-semibold uppercase tracking-[0.13em] flex items-center justify-center gap-2 hover:bg-[#c5e653] transition"
                >
                  {copied === palette.colors.map((c) => c.hex).join(", ") ? (
                    <Check size={15} />
                  ) : (
                    <Copy size={15} />
                  )}
                  Copy entire palette
                  <ArrowUpRight size={15} />
                </button>

              </div>
            ) : (
              <div className="min-h-[400px] flex flex-col items-center justify-center text-center border border-dashed border-[#20211E]/20 px-6">
                <div className="w-14 h-14 bg-[#EAE8E1] rounded-full flex items-center justify-center mb-5">
                  <Palette size={23} className="text-[#77776F]" />
                </div>

                <h3 className="text-lg font-semibold tracking-tight">
                  Your colours will live here.
                </h3>

                <p className="text-sm text-[#929188] max-w-xs mt-2 leading-6">
                  Upload an image and we'll identify its dominant colours,
                  analyse their distribution and build your palette.
                </p>

                <span className="mt-7 text-[10px] uppercase tracking-[0.17em] text-[#929188]">
                  Waiting for your reference
                </span>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 pt-5 text-[10px] uppercase tracking-[0.15em] text-[#929188]">
          <span>Chromatic / A tool for visual thinkers</span>
          <span>Made for designers, by designers.</span>
        </div>
      </section>
    </main>
  );
}
