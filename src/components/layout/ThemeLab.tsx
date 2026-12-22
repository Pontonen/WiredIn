"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  X,
} from "lucide-react";

const STORAGE_KEY = "wiredin_theme_lab_v4";

type BaseMode = "dark" | "light";

interface ThemePreset {
  name: string;
  baseMode: BaseMode;
  accent: string; // Lighter bright accent (hover washes, milestone bars, active underlines, pills)
  accentDeep?: string; // Sharp sky-cyan/accent for primary CTAs & logo wordmark
  dominance: number;
}

const PRESETS: ThemePreset[] = [
  {
    name: "Isak och Pontus preset",
    baseMode: "light",
    accent: "#75E3FF",
    accentDeep: "#08B2D6",
    dominance: 49,
  },
  { name: "Obsidian (Original)", baseMode: "dark", accent: "#FFFFFF", dominance: 0 },
  { name: "Swiss Paper", baseMode: "light", accent: "#0B0B0D", dominance: 0 },
  { name: "Signal Orange", baseMode: "dark", accent: "#FF5500", dominance: 40 },
  { name: "Emerald Capital", baseMode: "dark", accent: "#10B981", dominance: 40 },
  { name: "Cobalt Founder", baseMode: "dark", accent: "#3B82F6", dominance: 45 },
  { name: "Acid Acceleration", baseMode: "dark", accent: "#B8FF00", dominance: 38 },
  { name: "Bloomberg Amber", baseMode: "dark", accent: "#F59E0B", dominance: 40 },
  { name: "Brutalist Red", baseMode: "dark", accent: "#EF4444", dominance: 42 },
  { name: "Klein Blue Light", baseMode: "light", accent: "#0047FF", dominance: 45 },
  { name: "Editorial Crimson", baseMode: "light", accent: "#DC2626", dominance: 40 },
  { name: "Forest Light", baseMode: "light", accent: "#059669", dominance: 40 },
  { name: "Ultraviolet AI", baseMode: "dark", accent: "#A855F7", dominance: 45 },
];

interface ThemeLabState {
  active: boolean;
  baseMode: BaseMode;
  accent: string;
  accentDeep?: string;
  dominance: number; // 0..100 (controls how many UI elements use the accent colors)
}

const DEFAULT_STATE: ThemeLabState = {
  active: true,
  baseMode: "light",
  accent: "#75E3FF",
  accentDeep: "#08B2D6",
  dominance: 49,
};

function getDominanceLabel(dominance: number): string {
  if (dominance <= 10) return "Monokrom (svart & vit)";
  if (dominance <= 28) return "Detaljer & accenter";
  if (dominance <= 50) return "Knappar & CTA";
  if (dominance <= 72) return "Rubriker & linjer";
  if (dominance <= 88) return "Ytor & sidebars";
  return "Accent-bakgrund";
}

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

/** Always returns crisp black or crisp white for maximum readability */
function crispBwOn(bgHex: string): string {
  return relativeLuminance(bgHex) > 0.46 ? "#0A0A0C" : "#FFFFFF";
}

/**
 * Derive a sharper, slightly deeper shade of a bright accent for primary buttons & logo
 * while keeping the exact same sky-cyan hue family.
 */
function resolveAccentDeep(
  accent: string,
  baseMode: BaseMode,
  explicitDeep?: string
): string {
  if (explicitDeep) {
    return normalizeHex(explicitDeep, accent);
  }
  if (baseMode === "light" && relativeLuminance(accent) > 0.35) {
    return mixHex(accent, "#003B4A", 0.28);
  }
  return accent;
}

function applyThemeVars(state: ThemeLabState) {
  const root = document.documentElement;
  const vars = [
    "--tl-bg",
    "--tl-bg-translucent",
    "--tl-surface",
    "--tl-surface-hover",
    "--tl-sidebar-bg",
    "--tl-fg",
    "--tl-fg-secondary",
    "--tl-fg-muted",
    "--tl-heading",
    "--tl-border",
    "--tl-border-strong",
    "--tl-cta-bg",
    "--tl-cta-fg",
    "--tl-accent",
    "--tl-accent-light",
    "--tl-accent-deep",
    "--tl-pill-bg",
    "--tl-avatar-bg",
    "--tl-avatar-fg",
  ];

  if (!state.active) {
    root.removeAttribute("data-theme-lab");
    for (const v of vars) root.style.removeProperty(v);
    return;
  }

  const isDark = state.baseMode === "dark";
  const accentLight = normalizeHex(state.accent, isDark ? "#FFFFFF" : "#0B0B0D");
  const accentDeep = resolveAccentDeep(
    accentLight,
    state.baseMode,
    state.accentDeep
  );
  const d = state.dominance;

  // Guaranteed crisp black & white anchors
  const baseBg = isDark ? "#000000" : "#F8F8F6";
  const baseSurface = isDark ? "#0A0A0C" : "#EFEFED";
  const baseFg = isDark ? "#FAFAFA" : "#0B0B0D";
  const baseFgSecondary = isDark ? "#D4D4D8" : "#27272A";
  const baseFgMuted = isDark ? "#8A8A96" : "#52525B";
  const baseBorder = isDark ? "#1F1F24" : "#E2E4E8";
  const baseBorderStrong = isDark ? "#2E2E36" : "#CBD2D9";

  // Soft filled monogram avatars (no harsh wireframe border)
  const avatarBg = isDark ? "#22252D" : "#E2E8F0";
  const avatarFg = isDark ? "#F4F4F5" : "#1E293B";

  // Default: pure monochrome (Tier 0: 0..10)
  let bg = baseBg;
  let surface = baseSurface;
  let sidebarBg = "transparent";
  let surfaceHover = isDark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.04)";
  let fg = baseFg;
  let fgSecondary = baseFgSecondary;
  let fgMuted = baseFgMuted;
  let heading = baseFg;
  let border = baseBorder;
  let borderStrong = baseBorderStrong;
  let ctaBg = isDark ? "#FFFFFF" : "#0B0B0D";
  let ctaFg = isDark ? "#000000" : "#FFFFFF";
  let effectiveAccentDeep = baseFg;
  let effectiveAccentLight = baseFgMuted;
  let pillBg = baseSurface;

  // Tier 1 (11..28): small details, deltas, active tab indicators, soft hover, pill whisper
  if (d > 10) {
    effectiveAccentDeep = accentDeep;
    effectiveAccentLight = accentLight;
    surfaceHover = hexToRgba(accentLight, isDark ? 0.1 : 0.22);
    pillBg = hexToRgba(accentLight, isDark ? 0.12 : 0.24);
  }

  // Tier 2 (29..50): primary buttons & CTAs use deeper crisp accent with white text
  if (d > 28) {
    ctaBg = accentDeep;
    ctaFg = crispBwOn(accentDeep);
  }

  // Tier 3 (51..72): display headings & borders pick up accent; body text stays pure B/W
  if (d > 50) {
    heading = accentDeep;
    border = mixHex(baseBg, accentLight, isDark ? 0.28 : 0.34);
    borderStrong = mixHex(baseBg, accentDeep, isDark ? 0.55 : 0.45);
  }

  // Tier 4 (73..88): sidebars & surfaces adopt soft light-accent tint; body text stays crisp B/W
  if (d > 72) {
    surface = mixHex(baseBg, accentLight, isDark ? 0.16 : 0.2);
    sidebarBg = mixHex(baseBg, accentLight, isDark ? 0.12 : 0.14);
    bg = mixHex(baseBg, accentLight, isDark ? 0.06 : 0.08);
    border = mixHex(bg, accentDeep, 0.32);
    borderStrong = mixHex(bg, accentDeep, 0.55);
  }

  // Tier 5 (89..100): full accent canvas, anchored by crisp black & white for text/buttons
  if (d > 88) {
    bg = accentLight;
    const onAccent = crispBwOn(accentLight);
    const onAccentDark = onAccent === "#0A0A0C";
    surface = mixHex(accentLight, onAccentDark ? "#FFFFFF" : "#000000", 0.16);
    sidebarBg = mixHex(accentLight, onAccentDark ? "#FFFFFF" : "#000000", 0.1);
    surfaceHover = hexToRgba(onAccent, 0.1);
    fg = onAccent;
    fgSecondary = mixHex(accentLight, onAccent, 0.85);
    fgMuted = mixHex(accentLight, onAccent, 0.65);
    heading = onAccent;
    border = hexToRgba(onAccent, 0.22);
    borderStrong = hexToRgba(onAccent, 0.45);
    ctaBg = accentDeep;
    ctaFg = crispBwOn(accentDeep);
    effectiveAccentDeep = onAccent;
    effectiveAccentLight = onAccent;
  }

  root.setAttribute("data-theme-lab", "active");
  root.style.setProperty("--tl-bg", bg);
  root.style.setProperty("--tl-bg-translucent", hexToRgba(bg, 0.88));
  root.style.setProperty("--tl-surface", surface);
  root.style.setProperty("--tl-surface-hover", surfaceHover);
  root.style.setProperty("--tl-sidebar-bg", sidebarBg);
  root.style.setProperty("--tl-fg", fg);
  root.style.setProperty("--tl-fg-secondary", fgSecondary);
  root.style.setProperty("--tl-fg-muted", fgMuted);
  root.style.setProperty("--tl-heading", heading);
  root.style.setProperty("--tl-border", border);
  root.style.setProperty("--tl-border-strong", borderStrong);
  root.style.setProperty("--tl-cta-bg", ctaBg);
  root.style.setProperty("--tl-cta-fg", ctaFg);
  root.style.setProperty("--tl-accent", effectiveAccentDeep);
  root.style.setProperty("--tl-accent-light", effectiveAccentLight);
  root.style.setProperty("--tl-accent-deep", effectiveAccentDeep);
  root.style.setProperty("--tl-pill-bg", pillBg);
  root.style.setProperty("--tl-avatar-bg", avatarBg);
  root.style.setProperty("--tl-avatar-fg", avatarFg);
}

export function ThemeLab() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ThemeLabState>(DEFAULT_STATE);
  const [hexInput, setHexInput] = useState(DEFAULT_STATE.accent);
  const [hexDeepInput, setHexDeepInput] = useState(
    DEFAULT_STATE.accentDeep ?? "#08B2D6"
  );
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ThemeLabState>;
        const next: ThemeLabState = {
          active:
            typeof parsed.active === "boolean"
              ? parsed.active
              : DEFAULT_STATE.active,
          baseMode: parsed.baseMode === "dark" ? "dark" : "light",
          accent: normalizeHex(
            parsed.accent ?? DEFAULT_STATE.accent,
            DEFAULT_STATE.accent
          ),
          accentDeep: parsed.accentDeep
            ? normalizeHex(parsed.accentDeep, DEFAULT_STATE.accentDeep!)
            : undefined,
          dominance:
            typeof parsed.dominance === "number"
              ? Math.max(0, Math.min(100, parsed.dominance))
              : DEFAULT_STATE.dominance,
        };
        setState(next);
        setHexInput(next.accent);
        setHexDeepInput(
          resolveAccentDeep(next.accent, next.baseMode, next.accentDeep)
        );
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

  const resolvedDeep = resolveAccentDeep(
    state.accent,
    state.baseMode,
    state.accentDeep
  );

  const updateTheme = (patch: Partial<ThemeLabState>) => {
    setState((prev) => ({
      ...prev,
      active: true,
      ...patch,
    }));
  };

  const applyPreset = (preset: ThemePreset) => {
    setHexInput(preset.accent);
    setHexDeepInput(
      resolveAccentDeep(preset.accent, preset.baseMode, preset.accentDeep)
    );
    setState({
      active: !(preset.baseMode === "dark" && preset.dominance === 0),
      baseMode: preset.baseMode,
      accent: preset.accent,
      accentDeep: preset.accentDeep,
      dominance: preset.dominance,
    });
  };

  const handleInvertBase = () => {
    updateTheme({
      baseMode: state.baseMode === "dark" ? "light" : "dark",
    });
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    setHexInput(DEFAULT_STATE.accent);
    setHexDeepInput(DEFAULT_STATE.accentDeep ?? "#08B2D6");
  };

  const handleCopy = async () => {
    const label = getDominanceLabel(state.dominance);
    const summary = `wired.in tema:\nBas: ${state.baseMode === "dark" ? "Mörk (svart & vit)" : "Ljus (vit & svart)"}\nLjus accent: ${state.accent}\nDjup accent (knappar/logga): ${resolvedDeep}\nDominans: ${state.dominance}% (${label})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const dotBase = state.baseMode === "dark" ? "#000000" : "#FFFFFF";
  const dominanceLabel = getDominanceLabel(state.dominance);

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
            className="h-3 w-3 rounded-full border border-zinc-400"
            style={{ backgroundColor: dotBase }}
          />
          <span
            className="h-3 w-3 rounded-full border border-zinc-400"
            style={{ backgroundColor: resolvedDeep }}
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
                Temalabb · Svart/Vit + Accent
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

          {/* Base Mode Toggle + Complementary Color */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-[11px] font-medium text-zinc-300">
                  Bas (svart & vit)
                </p>
                <p className="text-[10px] text-zinc-500">
                  Brödtext hålls alltid svart eller vit
                </p>
              </div>
              <button
                type="button"
                onClick={handleInvertBase}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:border-white cursor-pointer"
              >
                {state.baseMode === "dark" ? (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>Mörk</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>Ljus</span>
                  </>
                )}
                <ArrowLeftRight className="h-3 w-3 text-zinc-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-zinc-300">
                  Skarp (knappar & logga)
                </label>
                <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-2 py-1.5">
                  <input
                    type="color"
                    value={resolvedDeep}
                    onChange={(e) => {
                      const next = e.target.value.toUpperCase();
                      setHexDeepInput(next);
                      updateTheme({
                        accentDeep: next,
                        dominance: state.dominance === 0 ? 40 : state.dominance,
                      });
                    }}
                    className="h-5 w-5 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={hexDeepInput}
                    onChange={(e) => {
                      setHexDeepInput(e.target.value);
                      if (/^#?[0-9a-fA-F]{6}$/.test(e.target.value.trim())) {
                        updateTheme({
                          accentDeep: normalizeHex(e.target.value, resolvedDeep),
                          dominance: state.dominance === 0 ? 40 : state.dominance,
                        });
                      }
                    }}
                    className="w-full bg-transparent font-mono text-[11px] uppercase text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-medium text-zinc-300">
                  Ljus (övriga detaljer)
                </label>
                <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-2 py-1.5">
                  <input
                    type="color"
                    value={state.accent}
                    onChange={(e) => {
                      const next = e.target.value.toUpperCase();
                      setHexInput(next);
                      updateTheme({
                        accent: next,
                        dominance: state.dominance === 0 ? 40 : state.dominance,
                      });
                    }}
                    className="h-5 w-5 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={hexInput}
                    onChange={(e) => {
                      setHexInput(e.target.value);
                      if (/^#?[0-9a-fA-F]{6}$/.test(e.target.value.trim())) {
                        updateTheme({
                          accent: normalizeHex(e.target.value, state.accent),
                          dominance: state.dominance === 0 ? 40 : state.dominance,
                        });
                      }
                    }}
                    className="w-full bg-transparent font-mono text-[11px] uppercase text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Single Dominance Slider */}
          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-zinc-300">Dominering</span>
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
            <div className="flex items-center justify-between text-[10px] text-zinc-500">
              <span>Svart / Vit</span>
              <span className="font-medium text-zinc-300">{dominanceLabel}</span>
              <span>Accent</span>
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
                  state.baseMode === preset.baseMode &&
                  state.accent.toUpperCase() === preset.accent.toUpperCase() &&
                  state.dominance === preset.dominance;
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
                        className="h-3.5 w-3.5 rounded-full border border-zinc-400"
                        style={{
                          backgroundColor:
                            preset.baseMode === "dark" ? "#000000" : "#FFFFFF",
                        }}
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-zinc-400"
                        style={{
                          backgroundColor: preset.accentDeep ?? preset.accent,
                        }}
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
