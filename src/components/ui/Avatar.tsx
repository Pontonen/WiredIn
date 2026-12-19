"use client";

import React from "react";
import { cn, getInitials } from "@/lib/format";

interface AvatarProps {
  name: string;
  avatarTone?: string;
  avatarUrl?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-20 w-20 text-xl",
};

const TONE_MAP: Record<string, string> = {
  "zinc-900": "bg-zinc-900 text-zinc-100 border-zinc-700",
  "zinc-800": "bg-zinc-800 text-white border-zinc-600",
  "neutral-800": "bg-neutral-800 text-zinc-100 border-neutral-600",
  "neutral-900": "bg-neutral-900 text-zinc-200 border-neutral-700",
  "stone-800": "bg-stone-800 text-stone-100 border-stone-600",
};

export function Avatar({
  name,
  avatarTone = "zinc-900",
  avatarUrl,
  size = "md",
  className,
}: AvatarProps) {
  const toneClass = TONE_MAP[avatarTone] ?? TONE_MAP["zinc-900"];

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={cn(
          "shrink-0 rounded-full object-cover border border-zinc-700",
          SIZE_CLASSES[size],
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-tight select-none",
        SIZE_CLASSES[size],
        toneClass,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
