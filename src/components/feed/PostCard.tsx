"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
  Trash2,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  cn,
  formatCompactCount,
  formatRelativeTime,
} from "@/lib/format";
import type { Post } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";
import { MetricDelta, RolePill, VerifiedBadge } from "@/components/ui/Badges";
import { ProjectLogo } from "@/components/ui/ProjectVisuals";

function renderRichText(text: string) {
  const parts = text.split(/(#[a-zA-ZåäöÅÄÖ0-9_-]+|@[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("#")) {
      const q = part.slice(1);
      return (
        <Link
          key={idx}
          href={`/utforska?q=${encodeURIComponent(q)}`}
          className="text-zinc-200 underline decoration-zinc-700 underline-offset-2 hover:text-white hover:decoration-white"
        >
          {part}
        </Link>
      );
    }
    if (part.startsWith("@")) {
      const handle = part.slice(1);
      return (
        <Link
          key={idx}
          href={`/u/${handle}`}
          className="text-white font-medium hover:underline"
        >
          {part}
        </Link>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function PostCard({ post }: { post: Post }) {
  const {
    currentUser,
    getUserById,
    getProjectById,
    toggleLikePost,
    toggleRepost,
    toggleBookmarkPost,
    addPostReply,
    deletePostReply,
    deletePost,
  } = usePlatform();

  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const author = getUserById(post.authorId);
  const project = post.projectId ? getProjectById(post.projectId) : undefined;

  if (!author) return null;

  const isOwnPost = Boolean(currentUser && author.id === currentUser.id);
  const isLiked = Boolean(currentUser && post.likedByIds.includes(currentUser.id));
  const isReposted = Boolean(
    currentUser && post.repostedByIds.includes(currentUser.id)
  );
  const isBookmarked = Boolean(
    currentUser && post.bookmarkedByIds.includes(currentUser.id)
  );

  const likeCount = post.likeBaseCount + post.likedByIds.length;
  const repostCount = post.repostBaseCount + post.repostedByIds.length;
  const replyCount = post.replies.length;

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    addPostReply(post.id, replyText);
    setReplyText("");
    setRepliesOpen(true);
  };

  return (
    <article className="border-b border-[#1F1F24] px-4 py-3.5 transition-colors hover:bg-white/[0.015]">
      <div className="flex gap-3">
        <Link href={`/u/${author.handle}`} className="shrink-0">
          <Avatar
            name={author.name}
            avatarTone={author.avatarTone}
            avatarUrl={author.avatarUrl}
            size="md"
          />
        </Link>

        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
              <Link
                href={`/u/${author.handle}`}
                className="truncate text-sm font-semibold text-white hover:underline"
              >
                {author.name}
              </Link>
              {author.verified && <VerifiedBadge />}
              <RolePill role={author.role} className="hidden sm:inline-flex" />
              <Link
                href={`/u/${author.handle}`}
                className="truncate text-xs text-zinc-500"
              >
                @{author.handle}
              </Link>
              <span className="text-xs text-zinc-600">·</span>
              <time className="text-xs text-zinc-500">
                {formatRelativeTime(post.createdAt)}
              </time>
            </div>

            {isOwnPost && (
              <div className="flex items-center gap-1 shrink-0">
                {confirmDelete ? (
                  <>
                    <button
                      type="button"
                      onClick={() => deletePost(post.id)}
                      className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-rose-500 cursor-pointer"
                    >
                      Radera
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300 hover:bg-white/[0.05] cursor-pointer"
                    >
                      Avbryt
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    title="Radera inlägg"
                    className="rounded-full p-1 text-zinc-600 hover:bg-white/[0.06] hover:text-zinc-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-zinc-100">
            {renderRichText(post.content)}
          </div>

          {/* Optional Milestone Callout (suppress redundant Pre-revenue callouts when a project is attached) */}
          {post.milestone &&
            !(
              project &&
              post.milestone.value.trim().toLowerCase() === "pre-revenue"
            ) && (
              <div className="my-2.5 border-l-2 border-emerald-500/80 pl-3.5 py-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {post.milestone.label}
                  </span>
                  {post.milestone.delta && (
                    <MetricDelta delta={post.milestone.delta} />
                  )}
                </div>
                <p className="mt-0.5 text-base font-bold tracking-tight text-white">
                  {post.milestone.value}
                </p>
              </div>
            )}

          {/* Optional Embedded Project Strip */}
          {project && (
            <Link
              href={`/projekt/${project.slug}`}
              className="my-2.5 flex items-center justify-between gap-3 border-y border-[#1F1F24] py-2.5 transition hover:bg-white/[0.02]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ProjectLogo
                  name={project.name}
                  glyph={project.logoGlyph}
                  logoUrl={project.logoUrl}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-white">
                      {project.name}
                    </span>
                    {project.verifiedRevenue && (
                      <VerifiedBadge variant="revenue" />
                    )}
                  </div>
                  <p className="line-clamp-1 text-xs text-zinc-400">
                    {project.tagline}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {project.revenueLabel.trim().toLowerCase() === "pre-revenue" ? (
                  <span className="hidden sm:inline text-xs font-medium text-zinc-500">
                    {project.stage}
                  </span>
                ) : (
                  <span className="font-mono-tabular hidden sm:inline text-xs font-semibold text-zinc-200">
                    {project.revenueLabel}
                  </span>
                )}
                <ArrowUpRight className="h-4 w-4 text-zinc-500" />
              </div>
            </Link>
          )}

          {/* Action Bar */}
          <div className="mt-3 flex items-center justify-between max-w-md text-zinc-500">
            <button
              type="button"
              onClick={() => setRepliesOpen((v) => !v)}
              className={cn(
                "group inline-flex items-center gap-1.5 text-xs transition hover:text-white cursor-pointer",
                repliesOpen && "text-white"
              )}
            >
              <MessageCircle className="h-4 w-4" />
              <span className="font-mono-tabular">
                {replyCount > 0 ? formatCompactCount(replyCount) : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleRepost(post.id)}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs transition cursor-pointer",
                isReposted
                  ? "text-emerald-400"
                  : "hover:text-emerald-400"
              )}
            >
              <Repeat2 className="h-4 w-4" />
              <span className="font-mono-tabular">
                {repostCount > 0 ? formatCompactCount(repostCount) : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleLikePost(post.id)}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs transition cursor-pointer",
                isLiked ? "text-rose-500" : "hover:text-rose-400"
              )}
            >
              <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />
              <span className="font-mono-tabular">
                {likeCount > 0 ? formatCompactCount(likeCount) : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmarkPost(post.id)}
              aria-label="Spara inlägg"
              className={cn(
                "inline-flex items-center gap-1 text-xs transition cursor-pointer",
                isBookmarked ? "text-white" : "hover:text-white"
              )}
            >
              <Bookmark
                className={cn("h-4 w-4", isBookmarked && "fill-current")}
              />
            </button>
          </div>

          {/* Expandable Replies */}
          {repliesOpen && (
            <div className="mt-3 space-y-2.5 border-t border-[#1A1A1F] pt-3">
              {post.replies.map((reply) => {
                const replyAuthor = getUserById(reply.authorId);
                if (!replyAuthor) return null;
                return (
                  <div
                    key={reply.id}
                    className="flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <Link href={`/u/${replyAuthor.handle}`}>
                        <Avatar
                          name={replyAuthor.name}
                          avatarTone={replyAuthor.avatarTone}
                          avatarUrl={replyAuthor.avatarUrl}
                          size="xs"
                        />
                      </Link>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/u/${replyAuthor.handle}`}
                            className="font-semibold text-white hover:underline"
                          >
                            {replyAuthor.name}
                          </Link>
                          <span className="text-zinc-500">
                            @{replyAuthor.handle} ·{" "}
                            {formatRelativeTime(reply.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-zinc-200 leading-relaxed">
                          {reply.content}
                        </p>
                      </div>
                    </div>
                    {currentUser && reply.authorId === currentUser.id && (
                      <button
                        type="button"
                        onClick={() => deletePostReply(post.id, reply.id)}
                        className="text-zinc-600 hover:text-zinc-300 p-1"
                        title="Ta bort svar"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              <form onSubmit={handleReplySubmit} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={
                    currentUser
                      ? "Skriv ett svar..."
                      : "Logga in för att svara..."
                  }
                  className="flex-1 rounded-full border border-[#24242B] bg-black px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 cursor-pointer"
                >
                  Svara
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
