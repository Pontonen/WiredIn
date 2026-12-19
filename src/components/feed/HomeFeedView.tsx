"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { PostCard } from "./PostCard";
import { PostComposer } from "./PostComposer";

type FeedTab = "for-you" | "following" | "milestones";

export function HomeFeedView() {
  const { state, currentUser } = usePlatform();
  const [tab, setTab] = useState<FeedTab>("for-you");

  const filteredPosts = useMemo(() => {
    const sorted = [...state.posts].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (tab === "following") {
      return sorted.filter(
        (p) =>
          p.authorId === currentUser.id ||
          currentUser.followingUserIds.includes(p.authorId)
      );
    }

    if (tab === "milestones") {
      return sorted.filter(
        (p) =>
          Boolean(p.milestone) ||
          p.tags.some((t) => t.toLowerCase() === "framsteg")
      );
    }

    return sorted;
  }, [state.posts, tab, currentUser]);

  return (
    <div>
      {/* Sticky Top Feed Tabs */}
      <div className="sticky top-12 md:top-0 z-20 border-b border-[#1F1F24] bg-black/85 backdrop-blur-md">
        <div className="grid grid-cols-3">
          {[
            { id: "for-you" as const, label: "För dig" },
            { id: "following" as const, label: "Följer" },
            { id: "milestones" as const, label: "Milstolpar" },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="relative flex items-center justify-center py-3.5 text-sm font-medium transition hover:bg-white/[0.03] cursor-pointer"
              >
                <span className={cn(active ? "text-white font-semibold" : "text-zinc-500")}>
                  {item.label}
                </span>
                {active && (
                  <span className="absolute bottom-0 h-[2.5px] w-14 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Compact Highlight Strip */}
      <div className="flex items-center justify-between border-b border-[#1F1F24] bg-[#070709] px-4 py-2.5 lg:hidden">
        <div className="text-xs text-zinc-400">
          <span className="font-semibold text-white">FormRestore</span> · 384 000 kr/mån{" "}
          <span className="font-mono-tabular text-emerald-400">+44%</span>
        </div>
        <Link
          href="/projekt/formrestore"
          className="inline-flex items-center gap-1 text-xs font-medium text-white"
        >
          Öppna <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Inline Post Composer */}
      <PostComposer />

      {/* Feed Items */}
      {filteredPosts.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="font-display text-xl font-bold uppercase text-white">
            Inga inlägg här ännu
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Följ fler svenska byggare på Utforska eller publicera ditt första
            inlägg ovan.
          </p>
          <Link
            href="/utforska"
            className="mt-4 inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200"
          >
            Utforska nätverket
          </Link>
        </div>
      ) : (
        <div>
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
