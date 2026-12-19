"use client";

import React from "react";
import { cn, getInitials } from "@/lib/format";
import type { BannerPreset } from "@/types/domain";

interface ProjectBannerProps {
  preset: BannerPreset;
  bannerUrl?: string;
  className?: string;
}

export function ProjectBanner({
  preset,
  bannerUrl,
  className,
}: ProjectBannerProps) {
  if (bannerUrl) {
    return (
      <div
        className={cn(
          "relative overflow-hidden bg-[#0A0A0C] border-b border-[#1F1F24]",
          className
        )}
      >
        <img
          src={bannerUrl}
          alt=""
          className="h-full w-full object-cover opacity-85"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#070709] border-b border-[#1F1F24]",
        className
      )}
    >
      {preset === "grid" && (
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "linear-gradient(to right, #1f1f24 1px, transparent 1px), linear-gradient(to bottom, #1f1f24 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      )}

      {preset === "diagonal" && (
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, #1b1b20 0px, #1b1b20 1px, transparent 1px, transparent 18px)",
          }}
        />
      )}

      {preset === "radial" && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 75% 30%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 34%, transparent 65%), radial-gradient(circle at 20% 80%, rgba(255,255,255,0.06) 0%, transparent 45%)",
          }}
        />
      )}

      {preset === "horizon" && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 48%, #050507 100%)",
          }}
        />
      )}

      {preset === "signal" && (
        <svg
          className="absolute inset-0 h-full w-full opacity-40"
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
        >
          <path
            d="M0 140 L110 115 L195 125 L290 78 L390 92 L495 36 L600 18"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.5"
          />
          <path
            d="M0 160 L140 145 L250 132 L360 110 L470 72 L600 54"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
        </svg>
      )}

      {/* Subtle vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.75) 100%)",
        }}
      />
    </div>
  );
}

interface ProjectLogoProps {
  name: string;
  glyph: string;
  logoUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const LOGO_SIZES = {
  sm: "h-9 w-9 rounded-lg",
  md: "h-12 w-12 rounded-xl",
  lg: "h-16 w-16 rounded-2xl",
};

export function ProjectLogo({
  name,
  glyph,
  logoUrl,
  size = "md",
  className,
}: ProjectLogoProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={name}
        className={cn(
          "shrink-0 border border-[#2E2E36] bg-black object-cover",
          LOGO_SIZES[size],
          className
        )}
      />
    );
  }

  const iconSize =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";

  const renderGlyph = () => {
    switch (glyph) {
      case "formrestore":
        return (
          <svg
            viewBox="0 0 24 24"
            className={cn(iconSize, "text-white")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <path d="M5 6h14M5 12h9M5 18h5" strokeLinecap="square" />
            <circle cx="17.5" cy="15.5" r="2.5" />
          </svg>
        );
      case "pulsetrack":
        return (
          <svg
            viewBox="0 0 24 24"
            className={cn(iconSize, "text-white")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <path
              d="M3 12h4l2.5-6 4 12 2.5-6H21"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "nordicsynth":
        return (
          <svg
            viewBox="0 0 24 24"
            className={cn(iconSize, "text-white")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <path
              d="M5 10v4M9 6v12M13 8v8M17 4v16M21 9v6"
              strokeLinecap="round"
            />
          </svg>
        );
      case "veloclip":
        return (
          <svg
            viewBox="0 0 24 24"
            className={cn(iconSize, "text-white")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <polygon points="7,5 19,12 7,19" strokeLinejoin="round" />
          </svg>
        );
      case "fakturaflow":
        return (
          <svg
            viewBox="0 0 24 24"
            className={cn(iconSize, "text-white")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <rect x="5" y="4" width="14" height="16" rx="2" />
            <path d="M9 9h6M9 13h6M9 17h3" strokeLinecap="round" />
          </svg>
        );
      case "syndicate":
        return (
          <svg
            viewBox="0 0 24 24"
            className={cn(iconSize, "text-white")}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <polygon points="12,3 21,12 12,21 3,12" />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          </svg>
        );
      default:
        return (
          <span
            className={cn(
              "font-display font-extrabold tracking-tight text-white uppercase",
              size === "sm"
                ? "text-sm"
                : size === "lg"
                ? "text-2xl"
                : "text-base"
            )}
          >
            {getInitials(name)}
          </span>
        );
    }
  };

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-[#2E2E36] bg-[#0B0B0E] shadow-none select-none",
        LOGO_SIZES[size],
        className
      )}
    >
      {renderGlyph()}
    </div>
  );
}
