"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Search, X } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { searchPlatform } from "@/lib/search";
import { Avatar } from "@/components/ui/Avatar";
import { VerifiedBadge } from "@/components/ui/Badges";
import { ProjectLogo } from "@/components/ui/ProjectVisuals";

export function CommandPalette() {
  const router = useRouter();
  const { state, isCommandOpen, setCommandOpen, openComposer } = usePlatform();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isCommandOpen) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCommandOpen, setCommandOpen]);

  const results = useMemo(
    () => searchPlatform(state, query),
    [state, query]
  );

  if (!isCommandOpen) return null;

  const navigateTo = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 sm:pt-24 backdrop-blur-sm"
      onClick={() => setCommandOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#2A2A32] bg-[#0A0A0C]"
      >
        <div className="flex items-center gap-2.5 border-b border-[#1F1F24] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && query.trim()) {
                navigateTo(`/utforska?q=${encodeURIComponent(query.trim())}`);
              }
            }}
            placeholder="Sök projekt, grundare eller skriv kommando..."
            className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="rounded-full p-1 text-zinc-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto divide-y divide-[#1A1A1F]">
          <div className="p-2">
            <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Snabbval
            </p>
            <button
              type="button"
              onClick={() => {
                setCommandOpen(false);
                openComposer();
              }}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-zinc-400" />
                Publicera nytt inlägg
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo("/projekt/ny")}
              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-zinc-400" />
                Skapa ny projektprofil
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
            </button>
          </div>

          {results.projects.length > 0 && (
            <div className="p-2">
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Projekt
              </p>
              {results.projects.slice(0, 4).map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => navigateTo(`/projekt/${proj.slug}`)}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProjectLogo
                      name={proj.name}
                      glyph={proj.logoGlyph}
                      logoUrl={proj.logoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {proj.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {proj.category} · {proj.stage}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular shrink-0 text-xs text-zinc-300">
                    {proj.revenueLabel}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.users.length > 0 && (
            <div className="p-2">
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Personer
              </p>
              {results.users.slice(0, 4).map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => navigateTo(`/u/${user.handle}`)}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      name={user.name}
                      avatarTone={user.avatarTone}
                      avatarUrl={user.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="truncate text-sm font-semibold text-white">
                          {user.name}
                        </span>
                        {user.verified && <VerifiedBadge />}
                      </div>
                      <p className="truncate text-xs text-zinc-500">
                        @{user.handle} · {user.role}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-500">{user.city}</span>
                </button>
              ))}
            </div>
          )}

          {query.trim() && (
            <button
              type="button"
              onClick={() =>
                navigateTo(`/utforska?q=${encodeURIComponent(query.trim())}`)
              }
              className="flex w-full items-center justify-between px-4 py-3 text-xs font-medium text-white hover:bg-white/[0.04] cursor-pointer"
            >
              <span>Sök efter &ldquo;{query.trim()}&rdquo; i hela nätverket</span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
