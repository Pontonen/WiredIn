"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="wired.in"
      className={cn(
        "group inline-flex items-center gap-2.5 select-none focus:outline-none",
        className
      )}
    >
      <svg
        viewBox="0 0 46 38"
        fill="none"
        aria-hidden="true"
        className={cn(
          "shrink-0 text-white transition-transform duration-150 group-hover:scale-[1.04]",
          compact ? "h-8 w-auto" : "h-9 w-auto"
        )}
      >
        {/* Left EarPod silhouette */}
        <g transform="rotate(-14 9.5 9)">
          <ellipse cx="9.2" cy="6.8" rx="4.6" ry="3.9" fill="currentColor" />
          <rect
            x="6.4"
            y="8.6"
            width="2.5"
            height="7.6"
            rx="1.25"
            fill="currentColor"
          />
          <rect
            x="10.6"
            y="5.6"
            width="1.4"
            height="2.6"
            rx="0.7"
            fill="#000000"
          />
        </g>

        {/* Right EarPod silhouette */}
        <g transform="rotate(18 20 10.5)">
          <ellipse cx="20.4" cy="8.2" rx="4.6" ry="3.9" fill="currentColor" />
          <rect
            x="17.8"
            y="10"
            width="2.5"
            height="7.6"
            rx="1.25"
            fill="currentColor"
          />
          <rect
            x="21.7"
            y="7"
            width="1.4"
            height="2.6"
            rx="0.7"
            fill="#000000"
          />
        </g>

        {/* Left & right wires meeting at Y-splitter */}
        <path
          d="M9.6 15.2 C8.5 21 11.8 22.8 14 25.2"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path
          d="M17.5 17 C16.6 20.8 15 22.8 14 25.2"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />

        {/* Inline mic/remote pill on right branch */}
        <rect
          x="15.3"
          y="18.2"
          width="2.1"
          height="4.4"
          rx="1.05"
          transform="rotate(20 16.3 20.4)"
          fill="currentColor"
        />

        {/* Y-splitter collar */}
        <rect x="12.9" y="24.2" width="2.2" height="3.2" rx="1" fill="currentColor" />

        {/* Flowing cord loop to 3.5mm jack */}
        <path
          d="M14 27.2 C13.6 34.2 21.8 36 25 30.8 C27.8 26.2 22.4 22.2 20.8 26.6 C19.1 31.3 27.8 34.4 33.4 27.6 C35.5 25 36.8 22.8 38.2 21"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 3.5mm audio jack silhouette */}
        <g transform="rotate(-48 39.5 19.5)">
          <rect
            x="36.2"
            y="18.1"
            width="4.4"
            height="2.8"
            rx="0.9"
            fill="currentColor"
          />
          <rect x="40.6" y="18.95" width="4.4" height="1.1" rx="0.5" fill="currentColor" />
          <line x1="42.1" y1="18.8" x2="42.1" y2="20.2" stroke="#000000" strokeWidth="0.65" />
          <line x1="43.5" y1="18.8" x2="43.5" y2="20.2" stroke="#000000" strokeWidth="0.65" />
        </g>
      </svg>

      {!compact && (
        <span className="font-display text-2xl font-black tracking-[-0.03em] uppercase leading-none text-white">
          <span className="brand-wordmark-wired">WIRED</span>
          <span className="text-zinc-500">.IN</span>
        </span>
      )}
    </Link>
  );
}
