"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import type { ProjectCategory, ProjectStage } from "@/types/domain";
import { ProjectCard } from "./ProjectCard";

const CATEGORIES: Array<"Alla" | ProjectCategory> = [
  "Alla",
  "E-com & Dropshipping",
  "Appar",
  "AI",
  "SaaS",
  "Fintech",
  "Media & Content",
  "Övrigt",
];

const STAGES: Array<"Alla" | ProjectStage> = [
  "Alla",
  "Idé",
  "Bygger",
  "Lanserad",
  "Skalar",
  "Lönsam",
];

type SortKey = "featured" | "revenue" | "followers" | "newest";

export function ProjectDirectoryView() {
  const { state } = usePlatform();
  const [category, setCategory] = useState<"Alla" | ProjectCategory>("Alla");
  const [stage, setStage] = useState<"Alla" | ProjectStage>("Alla");
  const [sort, setSort] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.projects.filter((p) => {
      if (category !== "Alla" && p.category !== category) return false;
      if (stage !== "Alla" && p.stage !== stage) return false;
      if (q) {
        const hay = `${p.name} ${p.tagline} ${p.category} ${p.city} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === "featured") {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (
          b.upvoteBaseCount +
          b.upvotedByIds.length -
          (a.upvoteBaseCount + a.upvotedByIds.length)
        );
      }
      if (sort === "revenue") {
        return (b.monthlyRevenueSek ?? -1) - (a.monthlyRevenueSek ?? -1);
      }
      if (sort === "followers") {
        return (
          b.followerBaseCount +
          b.followedByIds.length -
          (a.followerBaseCount + a.followedByIds.length)
        );
      }
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }, [state.projects, category, stage, sort, query]);

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1F1F24] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
            wired.in · Projektkatalog
          </p>
          <h1 className="font-display mt-1 text-4xl sm:text-5xl font-black tracking-[-0.02em] uppercase leading-[0.95] text-white">
            Projekt & Bolag
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Utforska svenska startups, e-com-butiker, appar och AI-projekt.
            Följ siffror, milstolpar och byggare i realtid.
          </p>
        </div>

        <Link
          href="/projekt/ny"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Lägg upp projekt</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                  active
                    ? "border-white bg-white text-black font-semibold"
                    : "border-[#24242B] bg-[#0A0A0C] text-zinc-400 hover:text-white"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-full border border-[#222228] bg-[#0A0A0C] px-3.5 py-2 sm:w-72">
            <Search className="h-4 w-4 text-zinc-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrera projekt..."
              className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={stage}
              onChange={(e) =>
                setStage(e.target.value as "Alla" | ProjectStage)
              }
              aria-label="Filtrera på fas"
              className="rounded-full border border-[#24242B] bg-[#0A0A0C] px-3.5 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {STAGES.map((st) => (
                <option key={st} value={st} className="bg-zinc-950">
                  Fas: {st}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sortera projekt"
              className="rounded-full border border-[#24242B] bg-[#0A0A0C] px-3.5 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="featured" className="bg-zinc-950">
                Uppmärksammade
              </option>
              <option value="revenue" className="bg-zinc-950">
                Högst intäkt
              </option>
              <option value="followers" className="bg-zinc-950">
                Mest följda
              </option>
              <option value="newest" className="bg-zinc-950">
                Senaste
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="border-t border-[#1F1F24] px-6 py-16 text-center">
          <p className="font-display text-xl font-bold uppercase text-white">
            Inga projekt matchade filtret
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Prova att rensa filtren eller lägg upp ditt eget projekt.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("Alla");
              setStage("Alla");
              setQuery("");
            }}
            className="mt-4 rounded-full border border-zinc-700 px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.06] cursor-pointer"
          >
            Återställ filter
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#1F1F24] border-t border-[#1F1F24]">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
