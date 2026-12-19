"use client";

import React from "react";
import { Check } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";

export function Toast() {
  const { toastMessage } = usePlatform();

  if (!toastMessage) return null;

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 md:bottom-6">
      <div className="flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-medium text-white">
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-black">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
