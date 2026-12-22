"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, MapPin, Plus, Users } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn, formatCompactCount } from "@/lib/format";
import type { Project } from "@/types/domain";
import { MetricDelta, StagePill, VerifiedBadge } from "@/components/ui/Badges";
import { ProjectLogo } from "@/components/ui/ProjectVisuals";

export function ProjectCard({ project }: { project: Project }) {
  const { currentUser, toggleFollowProject, toggleUpvoteProject } =
    usePlatform();

  const isFollowing = Boolean(
    currentUser && project.followedByIds.includes(currentUser.id)
  );
  const isUpvoted = Boolean(
    currentUser && project.upvotedByIds.includes(currentUser.id)
  );
  const followerCount =
    project.followerBaseCount + project.followedByIds.length;
  const upvoteCount = project.upvoteBaseCount + project.upvotedByIds.length;

  const isPreRevenue =
    project.revenueLabel.trim().toLowerCase() === "pre-revenue" &&
    !project.monthlyRevenueSek;

  return (
    <div className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-2 -mx-2 rounded-lg transition hover:bg-white/[0.02]">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <Link href={`/projekt/${project.slug}`} className="shrink-0 mt-0.5">
          <ProjectLogo
            name={project.name}
            glyph={project.logoGlyph}
            logoUrl={project.logoUrl}
            size="md"
          />
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          <Link href={`/projekt/${project.slug}`} className="block space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold tracking-tight leading-snug text-white group-hover:underline">
                {project.name}
              </h3>
              {project.verifiedRevenue && <VerifiedBadge variant="revenue" />}
            </div>

            <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400">
              {project.tagline}
            </p>
          </Link>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs text-zinc-500">
            <StagePill stage={project.stage} />
            <span className="text-zinc-400">{project.category}</span>
            <span className="text-zinc-700">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {project.city}
            </span>
            <span className="text-zinc-700">·</span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span className="font-mono-tabular">
                {formatCompactCount(followerCount)}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pl-15 sm:pl-0">
        <div className="flex sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0.5">
          {isPreRevenue ? (
            <span className="text-xs font-medium text-zinc-500">
              {project.revenueLabel}
            </span>
          ) : (
            <span className="font-mono-tabular text-sm font-semibold text-white">
              {project.revenueLabel}
            </span>
          )}
          {project.revenueDelta && (
            <MetricDelta delta={project.revenueDelta} />
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleUpvoteProject(project.id)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer",
              isUpvoted
                ? "border-white bg-white text-black"
                : "border-[#282830] bg-transparent text-zinc-300 hover:border-zinc-500"
            )}
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span className="font-mono-tabular">
              {formatCompactCount(upvoteCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleFollowProject(project.id)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
              isFollowing
                ? "border border-[#2E2E36] bg-transparent text-white hover:bg-white/[0.06]"
                : "bg-white text-black hover:bg-zinc-200"
            )}
          >
            {!isFollowing && <Plus className="h-3 w-3 stroke-[2.5]" />}
            <span>{isFollowing ? "Följer" : "Följ"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
