"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUp,
  Award,
  Calendar,
  ExternalLink,
  Heart,
  MapPin,
  Pencil,
  Plus,
  Rocket,
  Share2,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import {
  cn,
  formatCompactCount,
  formatRelativeTime,
} from "@/lib/format";
import type { Milestone, ProjectStage } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";
import {
  MetricDelta,
  RolePill,
  StagePill,
  VerifiedBadge,
} from "@/components/ui/Badges";
import { Modal } from "@/components/ui/Modal";
import { ProjectBanner, ProjectLogo } from "@/components/ui/ProjectVisuals";
import { RevenueChart } from "@/components/ui/RevenueChart";
import { PostCard } from "@/components/feed/PostCard";
import { PostComposer } from "@/components/feed/PostComposer";

type ProjectTab = "overview" | "updates" | "comments";

const STAGES: ProjectStage[] = [
  "Idé",
  "Bygger",
  "Lanserad",
  "Skalar",
  "Lönsam",
];

function MilestoneIcon({ kind }: { kind: Milestone["kind"] }) {
  switch (kind) {
    case "revenue":
      return <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />;
    case "launch":
      return <Rocket className="h-3.5 w-3.5 text-white" />;
    case "team":
      return <Users className="h-3.5 w-3.5 text-zinc-200" />;
    default:
      return <Award className="h-3.5 w-3.5 text-white" />;
  }
}

export function ProjectDetailView({ slug }: { slug: string }) {
  const {
    state,
    currentUser,
    isLoading,
    getProjectBySlug,
    getUserById,
    toggleFollowProject,
    toggleUpvoteProject,
    addMilestone,
    addProjectComment,
    deleteProjectComment,
    toggleLikeProjectComment,
    toggleFollowUser,
    updateProject,
    setAuthModalOpen,
    showToast,
  } = usePlatform();

  const project = getProjectBySlug(slug);

  const [tab, setTab] = useState<ProjectTab>("overview");
  const [commentText, setCommentText] = useState("");
  const [commentSort, setCommentSort] = useState<"newest" | "top">("newest");

  // Milestone Modal
  const [msModalOpen, setMsModalOpen] = useState(false);
  const [msTitle, setMsTitle] = useState("");
  const [msDate, setMsDate] = useState("Dec 2026");
  const [msDesc, setMsDesc] = useState("");
  const [msBadge, setMsBadge] = useState("");
  const [msKind, setMsKind] = useState<Milestone["kind"]>("revenue");

  // Edit Project Modal
  const [editOpen, setEditOpen] = useState(false);
  const [editTagline, setEditTagline] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editBusinessModel, setEditBusinessModel] = useState("");
  const [editLookingFor, setEditLookingFor] = useState("");
  const [editStage, setEditStage] = useState<ProjectStage>("Bygger");
  const [editWebsite, setEditWebsite] = useState("");
  const [editRevenueLabel, setEditRevenueLabel] = useState("");
  const [editRevenueDelta, setEditRevenueDelta] = useState("");

  const projectPosts = useMemo(() => {
    if (!project) return [];
    return state.posts
      .filter((p) => p.projectId === project.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [state.posts, project]);

  const comments = useMemo(() => {
    if (!project) return [];
    const list = state.projectComments.filter(
      (c) => c.projectId === project.id
    );
    if (commentSort === "top") {
      return [...list].sort(
        (a, b) =>
          b.likeBaseCount +
          b.likedByIds.length -
          (a.likeBaseCount + a.likedByIds.length)
      );
    }
    return [...list].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [state.projectComments, project, commentSort]);

  if (!project && isLoading) {
    return (
      <div className="px-6 py-20 text-center text-sm text-zinc-500">
        Laddar projekt...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="px-6 py-20 text-center space-y-3">
        <h1 className="font-display text-3xl font-black uppercase text-white">
          Projektet hittades inte
        </h1>
        <p className="text-sm text-zinc-400">
          Det kan ha tagits bort eller så stämmer inte länken.
        </p>
        <Link
          href="/projekt"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Till projektkatalogen</span>
        </Link>
      </div>
    );
  }

  const isFounder = Boolean(
    currentUser && project.founderIds.some((f) => f.userId === currentUser.id)
  );
  const isFollowing = Boolean(
    currentUser && project.followedByIds.includes(currentUser.id)
  );
  const isUpvoted = Boolean(
    currentUser && project.upvotedByIds.includes(currentUser.id)
  );
  const followerCount =
    project.followerBaseCount + project.followedByIds.length;
  const upvoteCount = project.upvoteBaseCount + project.upvotedByIds.length;

  const openEditModal = () => {
    setEditTagline(project.tagline);
    setEditDescription(project.description);
    setEditBusinessModel(project.businessModel);
    setEditLookingFor(project.lookingFor);
    setEditStage(project.stage);
    setEditWebsite(project.website ?? "");
    setEditRevenueLabel(project.revenueLabel);
    setEditRevenueDelta(project.revenueDelta ?? "");
    setEditOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProject(project.id, {
      tagline: editTagline,
      description: editDescription,
      businessModel: editBusinessModel,
      lookingFor: editLookingFor,
      stage: editStage,
      website: editWebsite,
      revenueLabel: editRevenueLabel,
      revenueDelta: editRevenueDelta,
      monthlyRevenueSek: project.monthlyRevenueSek,
    });
    setEditOpen(false);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim() || !msDesc.trim()) return;
    addMilestone(project.id, {
      title: msTitle.trim(),
      date: msDate.trim() || "Dec 2026",
      description: msDesc.trim(),
      metricBadge: msBadge.trim() || undefined,
      kind: msKind,
    });
    setMsTitle("");
    setMsDesc("");
    setMsBadge("");
    setMsModalOpen(false);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addProjectComment(project.id, commentText);
    setCommentText("");
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
      }
      showToast("Projektlänk kopierad");
    } catch {
      showToast("Länk redo att delas");
    }
  };

  const renderCommentsBlock = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl font-extrabold uppercase text-white">
          Kommentarer & Feedback ({comments.length})
        </h3>
        <div className="flex items-center gap-1 text-xs">
          <button
            type="button"
            onClick={() => setCommentSort("newest")}
            className={cn(
              "rounded-full px-3 py-1 transition cursor-pointer",
              commentSort === "newest"
                ? "bg-white text-black font-semibold"
                : "text-zinc-400 hover:text-white"
            )}
          >
            Senaste
          </button>
          <button
            type="button"
            onClick={() => setCommentSort("top")}
            className={cn(
              "rounded-full px-3 py-1 transition cursor-pointer",
              commentSort === "top"
                ? "bg-white text-black font-semibold"
                : "text-zinc-400 hover:text-white"
            )}
          >
            Mest gillade
          </button>
        </div>
      </div>

      {currentUser ? (
        <form
          onSubmit={handleCommentSubmit}
          className="flex items-start gap-3 border-y border-[#1F1F24] py-3.5"
        >
          <Avatar
            name={currentUser.name}
            avatarTone={currentUser.avatarTone}
            avatarUrl={currentUser.avatarUrl}
            size="sm"
          />
          <div className="flex-1 space-y-2.5">
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={`Lämna feedback eller ställ en fråga till ${project.name}...`}
              className="w-full resize-none bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                Kommentera
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-[#1F1F24] py-4">
          <p className="text-sm text-zinc-400">
            Logga in för att lämna feedback eller ställa frågor till {project.name}.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
          >
            Logga in
          </button>
        </div>
      )}

      <div className="divide-y divide-[#1A1A1F]">
        {comments.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            Inga kommentarer ännu. Bli den första att ge feedback!
          </p>
        ) : (
          comments.map((comment) => {
            const author = getUserById(comment.authorId);
            if (!author) return null;
            const liked = Boolean(
              currentUser && comment.likedByIds.includes(currentUser.id)
            );
            const likeCount =
              comment.likeBaseCount + comment.likedByIds.length;
            const isOwn = Boolean(currentUser && author.id === currentUser.id);

            return (
              <div key={comment.id} className="py-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Link href={`/u/${author.handle}`}>
                      <Avatar
                        name={author.name}
                        avatarTone={author.avatarTone}
                        avatarUrl={author.avatarUrl}
                        size="sm"
                      />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          href={`/u/${author.handle}`}
                          className="text-sm font-semibold text-white hover:underline"
                        >
                          {author.name}
                        </Link>
                        {author.verified && <VerifiedBadge />}
                        <RolePill role={author.role} />
                      </div>
                      <p className="text-xs text-zinc-500">
                        @{author.handle} · {formatRelativeTime(comment.createdAt)}
                      </p>
                    </div>
                  </div>

                  {isOwn && (
                    <button
                      type="button"
                      onClick={() => deleteProjectComment(comment.id)}
                      title="Ta bort kommentar"
                      className="rounded-full p-1 text-zinc-600 hover:text-zinc-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <p className="mt-2.5 pl-10 text-sm leading-relaxed text-zinc-200">
                  {comment.content}
                </p>

                <div className="mt-2.5 pl-10 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleLikeProjectComment(comment.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs transition cursor-pointer",
                      liked ? "text-rose-500" : "text-zinc-500 hover:text-rose-400"
                    )}
                  >
                    <Heart
                      className={cn("h-3.5 w-3.5", liked && "fill-current")}
                    />
                    <span className="font-mono-tabular">{likeCount}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div>
      {/* Sticky Top Header */}
      <div className="sticky top-12 md:top-0 z-20 flex items-center justify-between border-b border-[#1F1F24] bg-black/85 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/projekt"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            aria-label="Tillbaka"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate font-display text-lg font-extrabold uppercase text-white">
                {project.name}
              </h2>
              {project.verifiedRevenue && (
                <VerifiedBadge variant="revenue" />
              )}
            </div>
            <p className="font-mono-tabular text-[11px] text-zinc-500">
              {formatCompactCount(followerCount)} följare ·{" "}
              {project.milestones.length} milstolpar
            </p>
          </div>
        </div>
      </div>

      {/* LinkedIn-style Hero */}
      <div className="border-b border-[#1F1F24]">
        <ProjectBanner
          preset={project.bannerPreset}
          bannerUrl={project.bannerUrl}
          className="h-36 sm:h-44"
        />

        <div className="px-4 sm:px-6 pb-5">
          <div className="-mt-9 mb-4 flex flex-wrap items-end justify-between gap-3">
            <ProjectLogo
              name={project.name}
              glyph={project.logoGlyph}
              logoUrl={project.logoUrl}
              size="lg"
              className="ring-4 ring-black"
            />

            <div className="flex flex-wrap items-center gap-2 pt-3">
              {isFounder && (
                <button
                  type="button"
                  onClick={openEditModal}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A32] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Redigera</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A32] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Dela</span>
              </button>

              {project.website && (
                <a
                  href={
                    project.website.startsWith("http")
                      ? project.website
                      : `https://${project.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A32] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.06]"
                >
                  <span>Sajt</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={() => toggleUpvoteProject(project.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition cursor-pointer",
                  isUpvoted
                    ? "border-white bg-white text-black"
                    : "border-[#2A2A32] bg-[#0A0A0C] text-zinc-200 hover:border-zinc-500"
                )}
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Stöd</span>
                <span className="font-mono-tabular">
                  {formatCompactCount(upvoteCount)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleFollowProject(project.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer",
                  isFollowing
                    ? "border border-[#2E2E36] bg-transparent text-white hover:bg-white/[0.06]"
                    : "bg-white text-black hover:bg-zinc-200"
                )}
              >
                {!isFollowing && <Plus className="h-3.5 w-3.5 stroke-[2.5]" />}
                <span>{isFollowing ? "Följer" : "Följ projekt"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-[-0.02em] uppercase leading-none text-white">
                {project.name}
              </h1>
              {project.verifiedRevenue ? (
                <VerifiedBadge variant="revenue" />
              ) : (
                <span className="rounded-full border border-[#24242B] px-2.5 py-0.5 text-[11px] text-zinc-500">
                  Egenrapporterat
                </span>
              )}
            </div>

            <p className="text-[15px] leading-relaxed text-zinc-200">
              {project.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs text-zinc-400">
              <StagePill stage={project.stage} />
              <span>{project.category}</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                {project.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                Grundat {project.founded}
              </span>
              <span>{project.teamSize}</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPIs & Revenue Chart */}
      <section className="border-b border-[#1F1F24] px-4 sm:px-6 py-5 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1F1F24]">
          {project.metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className={cn(
                "py-2.5 sm:py-0",
                idx % 2 === 0 ? "pr-3" : "pl-3",
                idx > 0 && "sm:pl-4",
                idx < project.metrics.length - 1 && "sm:pr-4"
              )}
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                {metric.label}
              </p>
              <p className="font-mono-tabular mt-1 text-lg sm:text-xl font-bold text-white">
                {metric.value}
              </p>
              <div className="mt-1 flex items-center justify-between gap-1">
                {metric.delta ? (
                  <MetricDelta
                    delta={metric.delta}
                    positive={metric.positive !== false}
                  />
                ) : (
                  <span />
                )}
                {metric.sublabel && (
                  <span className="truncate text-[10px] text-zinc-500">
                    {metric.sublabel}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {project.revenueHistory.length > 0 && (
          <RevenueChart data={project.revenueHistory} />
        )}
      </section>

      {/* Profile Sub-Tabs */}
      <div className="grid grid-cols-3 border-b border-[#1F1F24]">
        {[
          { id: "overview" as const, label: "Översikt" },
          {
            id: "updates" as const,
            label: `Uppdateringar (${projectPosts.length})`,
          },
          {
            id: "comments" as const,
            label: `Kommentarer (${comments.length})`,
          },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="relative py-3 text-xs sm:text-sm font-medium transition hover:bg-white/[0.03] cursor-pointer"
            >
              <span className={active ? "text-white font-semibold" : "text-zinc-500"}>
                {item.label}
              </span>
              {active && (
                <span className="absolute bottom-0 left-1/2 h-[2.5px] w-14 -translate-x-1/2 rounded-full bg-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === "overview" && (
        <div className="px-4 sm:px-6 divide-y divide-[#1F1F24]">
          {/* Om projektet */}
          <section className="py-6 space-y-4">
            <h3 className="font-display text-xl font-extrabold uppercase text-white">
              Om projektet
            </h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
              {project.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#1A1A1F] pt-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Affärsmodell
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                  {project.businessModel}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Vad vi söker just nu
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                  {project.lookingFor}
                </p>
              </div>
            </div>

            {project.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/utforska?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-[#24242B] bg-black px-2.5 py-1 text-xs text-zinc-300 hover:border-zinc-500 hover:text-white"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Achievements & Milstolpar */}
          <section className="py-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-extrabold uppercase text-white">
                Achievements & Milstolpar
              </h3>
              {isFounder && (
                <button
                  type="button"
                  onClick={() => setMsModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Lägg till milstolpe</span>
                </button>
              )}
            </div>

            <div className="relative space-y-5 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#24242B]">
              {project.milestones.map((ms) => (
                <div key={ms.id} className="relative">
                  <span className="absolute -left-6 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#2E2E36] bg-black">
                    <MilestoneIcon kind={ms.kind} />
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">
                      {ms.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      {ms.metricBadge && (
                        <span className="font-mono-tabular rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                          {ms.metricBadge}
                        </span>
                      )}
                      <span className="font-mono-tabular text-xs text-zinc-500">
                        {ms.date}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {ms.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Grundare & Team */}
          <section className="py-6 space-y-3">
            <h3 className="font-display text-xl font-extrabold uppercase text-white">
              Grundare & Team
            </h3>
            <div className="divide-y divide-[#1A1A1F]">
              {project.founderIds.map((entry) => {
                const member = getUserById(entry.userId);
                if (!member) return null;
                const isSelf = Boolean(currentUser && member.id === currentUser.id);
                const followingUser = Boolean(
                  currentUser && currentUser.followingUserIds.includes(member.id)
                );

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <Link
                      href={`/u/${member.handle}`}
                      className="flex items-center gap-2.5 min-w-0"
                    >
                      <Avatar
                        name={member.name}
                        avatarTone={member.avatarTone}
                        avatarUrl={member.avatarUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="truncate text-sm font-semibold text-white hover:underline">
                            {member.name}
                          </span>
                          {member.verified && <VerifiedBadge />}
                        </div>
                        <p className="truncate text-xs text-zinc-400">
                          {entry.title}
                        </p>
                      </div>
                    </Link>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => toggleFollowUser(member.id)}
                        className={cn(
                          "shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                          followingUser
                            ? "border border-[#2E2E36] text-white hover:bg-white/[0.06]"
                            : "bg-white text-black hover:bg-zinc-200"
                        )}
                      >
                        {followingUser ? "Följer" : "Följ"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Inline Comments */}
          <div className="py-6">{renderCommentsBlock()}</div>
        </div>
      )}

      {tab === "updates" && (
        <div>
          {isFounder && <PostComposer defaultProjectId={project.id} />}
          {projectPosts.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-zinc-500">
              Inga länkade inlägg ännu för {project.name}.
            </div>
          ) : (
            projectPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {tab === "comments" && (
        <div className="px-4 sm:px-6 py-6">{renderCommentsBlock()}</div>
      )}

      {/* Add Milestone Modal */}
      <Modal
        open={msModalOpen}
        onClose={() => setMsModalOpen(false)}
        title="Ny milstolpe"
      >
        <form onSubmit={handleAddMilestone} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Titel *
            </label>
            <input
              type="text"
              required
              value={msTitle}
              onChange={(e) => setMsTitle(e.target.value)}
              placeholder="t.ex. Passerade 50 000 kr MRR"
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Datum
              </label>
              <input
                type="text"
                value={msDate}
                onChange={(e) => setMsDate(e.target.value)}
                placeholder="Dec 2026"
                className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Typ
              </label>
              <select
                value={msKind}
                onChange={(e) => setMsKind(e.target.value as Milestone["kind"])}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
              >
                <option value="revenue" className="bg-zinc-950">
                  Intäkt
                </option>
                <option value="growth" className="bg-zinc-950">
                  Tillväxt
                </option>
                <option value="launch" className="bg-zinc-950">
                  Lansering
                </option>
                <option value="award" className="bg-zinc-950">
                  Utmärkelse
                </option>
                <option value="team" className="bg-zinc-950">
                  Team & Kapital
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Sifferbadge (valfritt)
            </label>
            <input
              type="text"
              value={msBadge}
              onChange={(e) => setMsBadge(e.target.value)}
              placeholder="t.ex. 50k MRR"
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Beskrivning *
            </label>
            <textarea
              rows={3}
              required
              value={msDesc}
              onChange={(e) => setMsDesc(e.target.value)}
              placeholder="Vad gjorde ni för att nå hit?"
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMsModalOpen(false)}
              className="rounded-full border border-zinc-700 px-4 py-2 text-xs text-zinc-300 cursor-pointer"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
            >
              Spara milstolpe
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Project Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Redigera projektprofil"
      >
        <form onSubmit={handleSaveEdit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Tagline
            </label>
            <input
              type="text"
              required
              value={editTagline}
              onChange={(e) => setEditTagline(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Fas
              </label>
              <select
                value={editStage}
                onChange={(e) => setEditStage(e.target.value as ProjectStage)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s} className="bg-zinc-950">
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Webbplats
              </label>
              <input
                type="text"
                value={editWebsite}
                onChange={(e) => setEditWebsite(e.target.value)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Intäkt / Status
              </label>
              <input
                type="text"
                value={editRevenueLabel}
                onChange={(e) => setEditRevenueLabel(e.target.value)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Tillväxt
              </label>
              <input
                type="text"
                value={editRevenueDelta}
                onChange={(e) => setEditRevenueDelta(e.target.value)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Om projektet
            </label>
            <textarea
              rows={3}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Affärsmodell
            </label>
            <input
              type="text"
              value={editBusinessModel}
              onChange={(e) => setEditBusinessModel(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Vad vi söker
            </label>
            <input
              type="text"
              value={editLookingFor}
              onChange={(e) => setEditLookingFor(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="rounded-full border border-zinc-700 px-4 py-2 text-xs text-zinc-300 cursor-pointer"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
            >
              Spara ändringar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
