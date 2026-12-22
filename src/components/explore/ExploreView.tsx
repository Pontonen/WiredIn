"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, Plus, Search, X } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { searchPlatform } from "@/lib/search";
import type { UserRole } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";
import { RolePill, VerifiedBadge } from "@/components/ui/Badges";
import { PostCard } from "@/components/feed/PostCard";
import { ProjectCard } from "@/components/projects/ProjectCard";

type ExploreTab = "all" | "projects" | "people" | "posts";

const ROLE_FILTERS: Array<"Alla roller" | UserRole> = [
  "Alla roller",
  "E-com",
  "Appskapare",
  "AI & Tech",
  "Investerare",
  "SaaS",
  "Media",
  "Bygger",
];

const TRENDING_TAGS = [
  "E-com",
  "Framsteg",
  "AI",
  "App",
  "SaaS",
  "Investering",
  "UGC",
];

export function ExploreView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const { state, currentUser, isLoading, toggleFollowUser } = usePlatform();
  const [query, setQuery] = useState(initialQ);
  const [tab, setTab] = useState<ExploreTab>("all");
  const [roleFilter, setRoleFilter] = useState<"Alla roller" | UserRole>("Alla roller");

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  const updateQuery = (next: string) => {
    setQuery(next);
    const trimmed = next.trim();
    if (trimmed) {
      router.replace(`/utforska?q=${encodeURIComponent(trimmed)}`, {
        scroll: false,
      });
    } else {
      router.replace("/utforska", { scroll: false });
    }
  };

  const results = useMemo(() => {
    const base = searchPlatform(state, query);
    const filteredUsers =
      roleFilter === "Alla roller"
        ? base.users
        : base.users.filter((u) => u.role === roleFilter);
    return {
      ...base,
      users: filteredUsers,
    };
  }, [state, query, roleFilter]);

  const hasQuery = query.trim().length > 0;
  const totalMatches =
    results.projects.length + results.users.length + results.posts.length;

  return (
    <div className="px-4 sm:px-6 py-5 space-y-4">
      {/* Header & Search */}
      <div className="space-y-3 pb-1">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
            Sök & Upptäck
          </p>
          <h1 className="font-display mt-1 text-4xl sm:text-5xl font-black tracking-[-0.02em] uppercase leading-[0.95] text-white">
            Utforska nätverket
          </h1>
        </div>

        <div className="flex items-center gap-2.5 rounded-full border border-[#282830] bg-[#0A0A0C] px-4 py-2.5 focus-within:border-zinc-500 transition-colors">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Sök på personer, projekt, stad eller #tagg..."
            className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery("")}
              className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Rensa sökning"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Subtle inline trending links (no competing pill row) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Trendar:
          </span>
          {TRENDING_TAGS.map((tag) => {
            const active = query.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => updateQuery(tag)}
                className={cn(
                  "transition cursor-pointer hover:underline",
                  active
                    ? "font-semibold text-white"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Underline Tab Bar (matches Home feed) */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-[#1F1F24]">
        {[
          { id: "all" as const, label: `Alla (${totalMatches})` },
          {
            id: "projects" as const,
            label: `Projekt (${results.projects.length})`,
          },
          {
            id: "people" as const,
            label: `Personer (${results.users.length})`,
          },
          { id: "posts" as const, label: `Inlägg (${results.posts.length})` },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="relative shrink-0 pb-2.5 text-sm font-medium transition hover:text-white cursor-pointer"
            >
              <span className={cn(active ? "text-white font-semibold" : "text-zinc-500")}>
                {item.label}
              </span>
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* Role filter pills shown only inside the Personer tab */}
      {tab === "people" && (
        <div className="flex flex-wrap gap-1.5">
          {ROLE_FILTERS.map((r) => {
            const active = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] transition cursor-pointer",
                  active
                    ? "border-white bg-white text-black font-semibold"
                    : "border-[#24242B] bg-black text-zinc-400 hover:text-white"
                )}
              >
                {r}
              </button>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <div className="border-t border-[#1F1F24] py-16 text-center text-sm text-zinc-500">
          Laddar nätverket...
        </div>
      ) : hasQuery && totalMatches === 0 ? (
        <div className="border-t border-[#1F1F24] py-16 text-center space-y-2">
          <p className="font-display text-2xl font-bold uppercase text-white">
            Inga träffar för &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-zinc-400">
            Testa ett annat sökord, en stad eller ett taggfilter.
          </p>
        </div>
      ) : totalMatches === 0 ? (
        <div className="border-t border-[#1F1F24] py-16 text-center space-y-2">
          <p className="font-display text-2xl font-bold uppercase text-white">
            Nätverket växer fram just nu
          </p>
          <p className="text-sm text-zinc-400">
            Inga projekt eller medlemmar matchar ännu. Skapa konto och bli en av
            de första på wired.in!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Projects Section */}
          {(tab === "all" || tab === "projects") &&
            results.projects.length > 0 && (
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                    Projekt
                  </h2>
                  <Link
                    href="/projekt"
                    className="text-xs text-zinc-400 hover:text-white"
                  >
                    Alla projekt →
                  </Link>
                </div>
                <div className="divide-y divide-[#1F1F24] border-t border-[#1F1F24]">
                  {(tab === "all"
                    ? results.projects.slice(0, 4)
                    : results.projects
                  ).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </section>
            )}

          {/* People Section */}
          {(tab === "all" || tab === "people") && results.users.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                {hasQuery ? "Personer" : "Byggare & Investerare"}
              </h2>
              <div className="divide-y divide-[#1A1A1F] border-t border-[#1F1F24]">
                {results.users.map((person) => {
                  const isSelf = Boolean(currentUser && person.id === currentUser.id);
                  const following = Boolean(
                    currentUser && currentUser.followingUserIds.includes(person.id)
                  );
                  return (
                    <div
                      key={person.id}
                      className="flex flex-col gap-2.5 py-3 px-2 -mx-2 rounded-lg transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 min-w-0">
                          <Link
                            href={`/u/${person.handle}`}
                            className="flex items-center gap-3 min-w-0"
                          >
                            <Avatar
                              name={person.name}
                              avatarTone={person.avatarTone}
                              avatarUrl={person.avatarUrl}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="truncate text-sm font-semibold text-white hover:underline">
                                  {person.name}
                                </span>
                                {person.verified && <VerifiedBadge />}
                                <span className="truncate text-xs text-zinc-500">
                                  @{person.handle}
                                </span>
                              </div>
                              <p className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-zinc-300">
                                {person.headline}
                              </p>
                            </div>
                          </Link>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        <div className="flex items-center gap-2.5 text-[11px] text-zinc-500">
                          <RolePill role={person.role} />
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {person.city}
                          </span>
                        </div>

                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => toggleFollowUser(person.id)}
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                              following
                                ? "border border-[#2E2E36] text-white hover:bg-white/[0.06]"
                                : "bg-white text-black hover:bg-zinc-200"
                            )}
                          >
                            {!following && (
                              <Plus className="h-3 w-3 stroke-[2.5]" />
                            )}
                            <span>{following ? "Följer" : "Följ"}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Posts Section */}
          {(tab === "all" || tab === "posts") && results.posts.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                Inlägg
              </h2>
              <div className="divide-y divide-[#1F1F24] border-t border-[#1F1F24]">
                {(tab === "all" ? results.posts.slice(0, 5) : results.posts).map(
                  (post) => (
                    <PostCard key={post.id} post={post} />
                  )
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
