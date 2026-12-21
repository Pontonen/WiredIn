"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Palette,
  RotateCcw,
  X,
} from "lucide-react";

const STORAGE_KEY = "wiredin_theme_lab_v1";

interface ThemePreset {
  name: string;
  colorA: string; // Base / Background
  colorB: string; // Text / Accent
}

const PRESETS: ThemePreset[] = [
  { name: "Obsidian (Original)", colorA: "#000000", colorB: "#FFFFFF" },
  { name: "Swiss Paper", colorA: "#F6F5F0", colorB: "#0B0B0D" },
  { name: "Acid Terminal", colorA: "#060806", colorB: "#B8FF00" },
  { name: "Bloomberg Amber", colorA: "#090806", colorB: "#FF9F1C" },
  { name: "Cobalt Tech", colorA: "#050816", colorB: "#3B82F6" },
  { name: "Brutalist Red", colorA: "#0A0A0B", colorB: "#FF2E2E" },
  { name: "Emerald Capital", colorA: "#040B08", colorB: "#10B981" },
  { name: "Ultraviolet AI", colorA: "#080510", colorB: "#A855F7" },
  { name: "Sand & Charcoal", colorA: "#EEEAE2", colorB: "#141413" },
  { name: "Midnight Ice", colorA: "#060B10", colorB: "#38BDF8" },
  { name: "Editorial Crimson", colorA: "#FBF8F3", colorB: "#B91C1C" },
  { name: "Venture Gold", colorA: "#06110D", colorB: "#EAB308" },
  { name: "Klein Blue", colorA: "#002FA7", colorB: "#FFFFFF" },
  { name: "Signal Orange", colorA: "#0B0A09", colorB: "#FF5500" },
];

interface ThemeLabState {
  active: boolean;
  colorA: string;
  colorB: string;
  dominance: number; // 0..100 (higher = colorB tints surfaces/borders more)
  contrast: number; // 0..100 (higher = sharper borders & secondary text)
}

const DEFAULT_STATE: ThemeLabState = {
  active: false,
  colorA: "#000000",
  colorB: "#FFFFFF",
  dominance: 35,
  contrast: 65,
};

function normalizeHex(hex: string, fallback: string): string {
  const cleaned = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const [r, g, b] = cleaned.split("");
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHex(hex, "#000000").slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function mixHex(c1: string, c2: string, weight2: number): string {
  const [r1, g1, b1] = hexToRgb(c1);
  const [r2, g2, b2] = hexToRgb(c2);
  const w = Math.max(0, Math.min(1, weight2));
  return rgbToHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function bestContrastText(bgHex: string, colorA: string, colorB: string): string {
  const lumBg = relativeLuminance(bgHex);
  const lumA = relativeLuminance(colorA);
  const lumB = relativeLuminance(colorB);
  const contrastA = (Math.max(lumBg, lumA) + 0.05) / (Math.min(lumBg, lumA) + 0.05);
  const contrastB = (Math.max(lumBg, lumB) + 0.05) / (Math.min(lumBg, lumB) + 0.05);
  if (contrastA >= contrastB && contrastA >= 3.2) return colorA;
  if (contrastB >= 3.2) return colorB;
  return lumBg > 0.45 ? "#0B0B0D" : "#FFFFFF";
}

function applyThemeVars(state: ThemeLabState) {
  const root = document.documentElement;
  if (!state.active) {
    root.removeAttribute("data-theme-lab");
    const vars = [
      "--tl-bg",
      "--tl-bg-translucent",
      "--tl-surface",
      "--tl-surface-hover",
      "--tl-fg",
      "--tl-fg-secondary",
      "--tl-fg-muted",
      "--tl-border",
      "--tl-border-strong",
      "--tl-cta-bg",
      "--tl-cta-fg",
      "--tl-accent",
    ];
    for (const v of vars) root.style.removeProperty(v);
    return;
  }

  const a = normalizeHex(state.colorA, "#000000");
  const b = normalizeHex(state.colorB, "#FFFFFF");
  const dom = state.dominance / 100; // 0..1
  const con = state.contrast / 100; // 0..1

  // Dominance shifts how strongly color B blends into canvas/surfaces/borders
  const bg = mixHex(a, b, dom * 0.14);
  const surface = mixHex(a, b, 0.05 + dom * 0.18);
  const surfaceHover = hexToRgba(b, 0.05 + dom * 0.08);
  const border = mixHex(bg, b, 0.12 + con * 0.2 + dom * 0.15);
  const borderStrong = mixHex(bg, b, 0.25 + con * 0.3 + dom * 0.15);

  const fg = mixHex(b, a, (1 - con) * 0.12);
  const fgSecondary = mixHex(bg, b, 0.62 + con * 0.24);
  const fgMuted = mixHex(bg, b, 0.38 + con * 0.26);

  const ctaBg = b;
  const ctaFg = bestContrastText(ctaBg, a, b);

  root.setAttribute("data-theme-lab", "active");
  root.style.setProperty("--tl-bg", bg);
  root.style.setProperty("--tl-bg-translucent", hexToRgba(bg, 0.88));
  root.style.setProperty("--tl-surface", surface);
  root.style.setProperty("--tl-surface-hover", surfaceHover);
  root.style.setProperty("--tl-fg", fg);
  root.style.setProperty("--tl-fg-secondary", fgSecondary);
  root.style.setProperty("--tl-fg-muted", fgMuted);
  root.style.setProperty("--tl-border", border);
  root.style.setProperty("--tl-border-strong", borderStrong);
  root.style.setProperty("--tl-cta-bg", ctaBg);
  root.style.setProperty("--tl-cta-fg", ctaFg);
  root.style.setProperty("--tl-accent", b);
}

export function ThemeLab() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ThemeLabState>(DEFAULT_STATE);
  const [hexAInput, setHexAInput] = useState(DEFAULT_STATE.colorA);
  const [hexBInput, setHexBInput] = useState(DEFAULT_STATE.colorB);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ThemeLabState>;
        const next: ThemeLabState = {
          active: Boolean(parsed.active),
          colorA: normalizeHex(parsed.colorA ?? DEFAULT_STATE.colorA, "#000000"),
          colorB: normalizeHex(parsed.colorB ?? DEFAULT_STATE.colorB, "#FFFFFF"),
          dominance:
            typeof parsed.dominance === "number"
              ? Math.max(0, Math.min(100, parsed.dominance))
              : DEFAULT_STATE.dominance,
          contrast:
            typeof parsed.contrast === "number"
              ? Math.max(0, Math.min(100, parsed.contrast))
              : DEFAULT_STATE.contrast,
        };
        setState(next);
        setHexAInput(next.colorA);
        setHexBInput(next.colorB);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    applyThemeVars(state);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, mounted]);

  if (!mounted) return null;

  const updateTheme = (patch: Partial<ThemeLabState>) => {
    setState((prev) => ({
      ...prev,
      active: true,
      ...patch,
    }));
  };

  const applyPreset = (preset: ThemePreset) => {
    setHexAInput(preset.colorA);
    setHexBInput(preset.colorB);
    updateTheme({
      colorA: preset.colorA,
      colorB: preset.colorB,
      active: !(
        preset.colorA === "#000000" &&
        preset.colorB === "#FFFFFF" &&
        state.dominance === DEFAULT_STATE.dominance &&
        state.contrast === DEFAULT_STATE.contrast
      ),
    });
  };

  const handleInvert = () => {
    const nextA = state.colorB;
    const nextB = state.colorA;
    setHexAInput(nextA);
    setHexBInput(nextB);
    updateTheme({ colorA: nextA, colorB: nextB });
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    setHexAInput(DEFAULT_STATE.colorA);
    setHexBInput(DEFAULT_STATE.colorB);
  };

  const handleCopy = async () => {
    const summary = `wired.in tema:\nFärg 1 (Bas): ${state.colorA}\nFärg 2 (Accent): ${state.colorB}\nDominans: ${state.dominance}%\nKontrast: ${state.contrast}%`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        type="button"
        data-theme-lab-panel="true"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-20 md:bottom-5 right-4 md:right-5 z-40 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-zinc-400 cursor-pointer"
      >
        <span className="inline-flex -space-x-1">
          <span
            className="h-3 w-3 rounded-full border border-white/40"
            style={{ backgroundColor: state.colorA }}
          />
          <span
            className="h-3 w-3 rounded-full border border-white/40"
            style={{ backgroundColor: state.colorB }}
          />
        </span>
        <Palette className="h-3.5 w-3.5 text-zinc-300" />
        <span>Temalabb</span>
      </button>

      {/* Control Panel */}
      {open && (
        <div
          data-theme-lab-panel="true"
          role="dialog"
          aria-label="Temalabb"
          className="fixed bottom-32 md:bottom-16 right-4 md:right-5 z-50 w-[340px] max-w-[calc(100vw-2rem)] max-h-[75vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950/98 p-4 text-zinc-100 shadow-2xl backdrop-blur-xl space-y-4"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 border-b border-zinc-800 pb-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                Temporärt verktyg
              </p>
              <h2 className="text-sm font-bold text-white">
                Temalabb · 2 färger
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Stäng temalabb"
              className="rounded-full p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Two Color Pickers + Invert */}
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label className="block text-[11px] font-medium text-zinc-400">
                Färg 1 (Bas)
              </label>
              <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-2 py-1.5">
                <input
                  type="color"
                  value={state.colorA}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setHexAInput(next);
                    updateTheme({ colorA: next });
                  }}
                  className="h-6 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={hexAInput}
                  onChange={(e) => {
                    setHexAInput(e.target.value);
                    if (/^#?[0-9a-fA-F]{6}$/.test(e.target.value.trim())) {
                      updateTheme({
                        colorA: normalizeHex(e.target.value, state.colorA),
                      });
                    }
                  }}
                  className="w-full bg-transparent font-mono text-xs uppercase text-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleInvert}
              title="Invertera färger (byt plats)"
              aria-label="Invertera färger"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-white transition hover:border-white hover:bg-zinc-800 cursor-pointer"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <div className="flex-1 space-y-1">
              <label className="block text-[11px] font-medium text-zinc-400">
                Färg 2 (Accent)
              </label>
              <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-2 py-1.5">
                <input
                  type="color"
                  value={state.colorB}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setHexBInput(next);
                    updateTheme({ colorB: next });
                  }}
                  className="h-6 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={hexBInput}
                  onChange={(e) => {
                    setHexBInput(e.target.value);
                    if (/^#?[0-9a-fA-F]{6}$/.test(e.target.value.trim())) {
                      updateTheme({
                        colorB: normalizeHex(e.target.value, state.colorB),
                      });
                    }
                  }}
                  className="w-full bg-transparent font-mono text-xs uppercase text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-3 border-t border-zinc-800 pt-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">Dominans (Färg 1 ↔ Färg 2)</span>
                <span className="font-mono text-white">{state.dominance}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={state.dominance}
                onChange={(e) =>
                  updateTheme({ dominance: Number(e.target.value) })
                }
                className="w-full accent-white cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">Kontrast & linjer (Mjuk ↔ Skarp)</span>
                <span className="font-mono text-white">{state.contrast}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={state.contrast}
                onChange={(e) =>
                  updateTheme({ contrast: Number(e.target.value) })
                }
                className="w-full accent-white cursor-pointer"
              />
            </div>
          </div>

          {/* Presets Grid */}
          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <p className="text-[11px] font-medium text-zinc-400">
              Inspiration ({PRESETS.length} presets)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESETS.map((preset) => {
                const isSelected =
                  state.colorA.toUpperCase() === preset.colorA.toUpperCase() &&
                  state.colorB.toUpperCase() === preset.colorB.toUpperCase();
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[11px] transition cursor-pointer ${
                      isSelected
                        ? "border-white bg-zinc-800 text-white font-semibold"
                        : "border-zinc-800 bg-black text-zinc-300 hover:border-zinc-600"
                    }`}
                  >
                    <span className="inline-flex shrink-0 -space-x-1">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: preset.colorA }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: preset.colorB }}
                      />
                    </span>
                    <span className="truncate">{preset.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-2 border-t border-zinc-800 pt-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Återställ</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Kopierat!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Kopiera tema</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
