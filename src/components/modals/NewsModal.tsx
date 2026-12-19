"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { formatRelativeTime } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";

export function NewsModal() {
  const { state, activeNewsId, setActiveNewsId } = usePlatform();
  const item = state.news.find((n) => n.id === activeNewsId);

  return (
    <Modal
      open={Boolean(item)}
      onClose={() => setActiveNewsId(null)}
      title={item ? item.category : "Nyhet"}
      maxWidthClass="max-w-lg"
    >
      {item && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="font-medium text-zinc-300">{item.source}</span>
            <span>·</span>
            <span>{formatRelativeTime(item.publishedAt)}</span>
            <span>·</span>
            <span>{item.postCountLabel}</span>
          </div>

          <h3 className="font-display text-2xl font-extrabold leading-tight uppercase text-white">
            {item.title}
          </h3>

          <p className="text-sm leading-relaxed text-zinc-300">
            {item.summary}
          </p>

          <div className="rounded-xl border border-[#1F1F24] bg-black p-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Viktigaste insikterna
            </p>
            <ul className="space-y-1.5 text-sm text-zinc-200">
              {item.takeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveNewsId(null)}
              className="rounded-full border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.05] cursor-pointer"
            >
              Stäng
            </button>
            <Link
              href={`/utforska?q=${encodeURIComponent(item.relatedTag)}`}
              onClick={() => setActiveNewsId(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200"
            >
              <span>Utforska #{item.relatedTag}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
