"use client";

import React, { useState } from "react";
import { cn, formatCompactSek, formatSek } from "@/lib/format";
import type { RevenuePoint } from "@/types/domain";

interface RevenueChartProps {
  data: RevenuePoint[];
  className?: string;
}

export function RevenueChart({ data, className }: RevenueChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) return null;

  const maxAmount = Math.max(...data.map((d) => d.amount), 1);
  const activeIdx = hoveredIdx ?? data.length - 1;
  const activePoint = data[activeIdx];

  return (
    <div className={cn("pt-1", className)}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Intäktsutveckling ({data.length} mån)
          </p>
          <p className="font-mono-tabular mt-0.5 text-xl font-semibold text-white">
            {formatSek(activePoint.amount)}
            <span className="ml-2 text-xs font-normal text-zinc-400">
              i {activePoint.month}
            </span>
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-emerald-400">
          Topp: {formatCompactSek(maxAmount)}
        </span>
      </div>

      <div className="flex h-36 items-end gap-2 sm:gap-3 border-b border-[#1F1F24] pb-2 pt-2">
        {data.map((point, idx) => {
          const pct = Math.max(8, Math.round((point.amount / maxAmount) * 100));
          const isActive = idx === activeIdx;
          const isLatest = idx === data.length - 1;

          return (
            <button
              key={point.month}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
            >
              <div className="flex w-full flex-1 items-end">
                <div
                  style={{ height: `${pct}%` }}
                  className={cn(
                    "w-full rounded-t-md border-t transition-all duration-150",
                    isActive
                      ? "border-emerald-300 bg-emerald-500/80"
                      : isLatest
                      ? "border-white/70 bg-white/85"
                      : "border-zinc-600 bg-zinc-800/85 group-hover:bg-zinc-700"
                  )}
                />
              </div>
              <span
                className={cn(
                  "font-mono-tabular text-[11px] transition-colors",
                  isActive ? "text-white font-semibold" : "text-zinc-500"
                )}
              >
                {point.month}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
