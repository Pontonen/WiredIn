"use client";

import React from "react";
import { Check, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/format";
import type { ProjectStage, UserRole } from "@/types/domain";

export function VerifiedBadge({
  variant = "user",
  className,
}: {
  variant?: "user" | "revenue";
  className?: string;
}) {
  if (variant === "revenue") {
    return (
      <span
        title="Verifierad intäkt"
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400",
          className
        )}
      >
        <ShieldCheck className="h-3 w-3" />
        Verifierad
      </span>
    );
  }

  return (
    <span
      title="Verifierad byggare"
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white text-black",
        className
      )}
    >
      <Check className="h-2.5 w-2.5 stroke-[3]" />
    </span>
  );
}

export function RolePill({
  role,
  className,
}: {
  role: UserRole;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-[#24242B] bg-[#111114] px-2 py-0.5 text-[11px] font-medium text-zinc-300",
        className
      )}
    >
      {role}
    </span>
  );
}

export function StagePill({
  stage,
  className,
}: {
  stage: ProjectStage;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-[#2A2A32] bg-black px-2.5 py-0.5 text-[11px] font-medium text-zinc-300",
        className
      )}
    >
      {stage}
    </span>
  );
}

export function MetricDelta({
  delta,
  positive = true,
  className,
}: {
  delta?: string;
  positive?: boolean;
  className?: string;
}) {
  if (!delta) return null;
  const isPos = positive && !delta.trim().startsWith("-");
  return (
    <span
      className={cn(
        "font-mono-tabular inline-flex items-center text-xs font-medium",
        isPos ? "text-emerald-400" : "text-zinc-400",
        className
      )}
    >
      {delta}
    </span>
  );
}
