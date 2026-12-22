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
  "zinc-900": "bg-slate-200 text-slate-800 dark:bg-zinc-800 dark:text-zinc-100",
  "zinc-800": "bg-slate-200 text-slate-800 dark:bg-zinc-800 dark:text-white",
  "neutral-800": "bg-slate-200 text-slate-800 dark:bg-neutral-800 dark:text-zinc-100",
  "neutral-900": "bg-slate-200 text-slate-800 dark:bg-neutral-900 dark:text-zinc-200",
  "stone-800": "bg-slate-200 text-slate-800 dark:bg-stone-800 dark:text-stone-100",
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
          "shrink-0 rounded-full object-cover ring-1 ring-black/5",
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
        "avatar-monogram inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight select-none",
        SIZE_CLASSES[size],
        toneClass,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
