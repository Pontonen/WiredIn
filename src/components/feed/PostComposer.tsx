"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Briefcase, Hash, X } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";

const FIRST_POST_NUDGE_PREFIX = "wiredin_first_post_project_nudge_";

const QUICK_TAGS = [
  "Framsteg",
  "Lansering",
  "E-com",
  "App",
  "AI",
  "SaaS",
  "Investering",
  "Fråga",
  "Idé",
];

interface PostComposerProps {
  defaultProjectId?: string;
  onSuccess?: () => void;
  autoFocus?: boolean;
  compact?: boolean;
}

export function PostComposer({
  defaultProjectId,
  onSuccess,
  autoFocus = false,
  compact = false,
}: PostComposerProps) {
  const { state, currentUser, createPost, setAuthModalOpen } = usePlatform();
  const [content, setContent] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [projectId, setProjectId] = useState<string>(defaultProjectId ?? "");
  const [showTags, setShowTags] = useState(false);
  const [showProjectPicker, setShowProjectPicker] = useState(
    Boolean(defaultProjectId)
  );
  const [showMilestone, setShowMilestone] = useState(false);
  const [msLabel, setMsLabel] = useState("");
  const [msValue, setMsValue] = useState("");
  const [msDelta, setMsDelta] = useState("");
  const [engaged, setEngaged] = useState(autoFocus);
  const [nudgeDismissed, setNudgeDismissed] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      setNudgeDismissed(true);
      return;
    }
    try {
      const dismissed = window.localStorage.getItem(
        `${FIRST_POST_NUDGE_PREFIX}${currentUser.id}`
      );
      setNudgeDismissed(Boolean(dismissed));
    } catch {
      setNudgeDismissed(false);
    }
  }, [currentUser]);

  const userHasProject = Boolean(
    currentUser &&
      state.projects.some((p) =>
        p.founderIds.some((f) => f.userId === currentUser.id)
      )
  );
  const userHasPosted = Boolean(
    currentUser && state.posts.some((p) => p.authorId === currentUser.id)
  );
  const showFirstPostProjectNudge = Boolean(
    currentUser &&
      !userHasProject &&
      !userHasPosted &&
      !nudgeDismissed &&
      (engaged || content.length > 0 || autoFocus)
  );

  const dismissNudge = () => {
    setNudgeDismissed(true);
    if (currentUser) {
      try {
        window.localStorage.setItem(
          `${FIRST_POST_NUDGE_PREFIX}${currentUser.id}`,
          "1"
        );
      } catch {
        // Ignore storage errors
      }
    }
  };

  const maxChars = 500;
  const remaining = maxChars - content.length;
  const canSubmit = content.trim().length > 0 && remaining >= 0;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 3
        ? [...prev, tag]
        : prev
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const milestone =
      showMilestone && msLabel.trim() && msValue.trim()
        ? {
            label: msLabel.trim(),
            value: msValue.trim(),
            delta: msDelta.trim() || undefined,
          }
        : undefined;

    createPost({
      content,
      tags: selectedTags,
      projectId: projectId || undefined,
      milestone,
    });

    setContent("");
    setSelectedTags([]);
    if (!defaultProjectId) setProjectId("");
    setShowMilestone(false);
    setMsLabel("");
    setMsValue("");
    setMsDelta("");
    onSuccess?.();
  };

  if (!currentUser) {
    return (
      <div
        className={cn(
          "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1F1F24]",
          compact ? "p-0 border-b-0" : "px-4 py-4"
        )}
      >
        <p className="text-sm text-zinc-400">
          Logga in för att dela dina framsteg, projekt och idéer.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
        >
          Logga in
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex gap-3 border-b border-[#1F1F24]",
        compact ? "p-0 border-b-0" : "px-4 py-3.5"
      )}
    >
      <Avatar
        name={currentUser.name}
        avatarTone={currentUser.avatarTone}
        avatarUrl={currentUser.avatarUrl}
        size="md"
      />
      <div className="min-w-0 flex-1 space-y-2.5">
        <textarea
          value={content}
          onFocus={() => setEngaged(true)}
          onChange={(e) => {
            setEngaged(true);
            setContent(e.target.value);
          }}
          autoFocus={autoFocus}
          maxLength={maxChars + 40}
          rows={compact ? 4 : 3}
          placeholder="Vad bygger du idag? Dela ett resultat, en idé eller en fråga..."
          className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-white placeholder:text-zinc-500 focus:outline-none"
        />

        {showFirstPostProjectNudge && (
          <div className="flex items-start justify-between gap-3 border-l-2 border-emerald-500/80 pl-3 py-1 text-xs leading-relaxed">
            <div className="space-y-1 text-zinc-300">
              <p>
                Ska du visa upp din egen verksamhet eller ditt projekt? Skapa en
                projektprofil först så kan du koppla inlägget dit — har du inget
                eget projekt kan du bara posta som vanligt.
              </p>
              <Link
                href="/projekt/ny"
                onClick={() => onSuccess?.()}
                className="inline-flex items-center font-semibold text-white hover:underline"
              >
                Skapa projektprofil →
              </Link>
            </div>
            <button
              type="button"
              onClick={dismissNudge}
              aria-label="Stäng påminnelse"
              className="shrink-0 rounded-full p-0.5 text-zinc-500 transition hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-xs text-zinc-200 hover:border-zinc-500"
              >
                <span>#{tag}</span>
                <X className="h-3 w-3 text-zinc-400" />
              </button>
            ))}
          </div>
        )}

        {showTags && (
          <div className="border-t border-[#1A1A1F] pt-2.5">
            <p className="mb-1.5 text-[11px] font-medium text-zinc-500">
              Välj upp till 3 taggar
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs transition cursor-pointer",
                      active
                        ? "border-white bg-white text-black font-semibold"
                        : "border-[#24242B] bg-black text-zinc-400 hover:text-white"
                    )}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {showProjectPicker && (
          <div className="flex items-center gap-2 border-t border-[#1A1A1F] pt-2.5">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full bg-transparent text-xs text-zinc-200 focus:outline-none"
            >
              <option value="" className="bg-zinc-950">
                Koppla projekt (valfritt)
              </option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-zinc-950">
                  {p.name} — {p.revenueLabel}
                </option>
              ))}
            </select>
          </div>
        )}

        {showMilestone && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-[#1A1A1F] pt-2.5">
            <input
              type="text"
              value={msLabel}
              onChange={(e) => setMsLabel(e.target.value)}
              placeholder="Nyckeltal (t.ex. MRR)"
              className="border-b border-[#24242B] bg-transparent px-1 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            />
            <input
              type="text"
              value={msValue}
              onChange={(e) => setMsValue(e.target.value)}
              placeholder="Värde (t.ex. 42 000 kr)"
              className="border-b border-[#24242B] bg-transparent px-1 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            />
            <input
              type="text"
              value={msDelta}
              onChange={(e) => setMsDelta(e.target.value)}
              placeholder="Förändring (t.ex. +28%)"
              className="border-b border-[#24242B] bg-transparent px-1 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowTags((v) => !v)}
              title="Lägg till taggar"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs transition cursor-pointer",
                showTags || selectedTags.length > 0
                  ? "bg-white/[0.08] text-white"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
              )}
            >
              <Hash className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tagg</span>
            </button>

            <button
              type="button"
              onClick={() => setShowProjectPicker((v) => !v)}
              title="Koppla projekt"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs transition cursor-pointer",
                showProjectPicker || projectId
                  ? "bg-white/[0.08] text-white"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
              )}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Projekt</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMilestone((v) => !v)}
              title="Lägg till milstolpe"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs transition cursor-pointer",
                showMilestone
                  ? "bg-white/[0.08] text-white"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
              )}
            >
              <Award className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Milstolpe</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {content.length > 0 && (
              <span
                className={cn(
                  "font-mono-tabular text-xs",
                  remaining < 0
                    ? "text-rose-400"
                    : remaining < 50
                    ? "text-zinc-300"
                    : "text-zinc-500"
                )}
              >
                {remaining}
              </span>
            )}
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Publicera
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
