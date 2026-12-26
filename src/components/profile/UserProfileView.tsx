"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Upload,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn, formatCompactCount } from "@/lib/format";
import { uploadMediaFile } from "@/lib/supabase/media";
import type { UserRole } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";
import { RolePill, VerifiedBadge } from "@/components/ui/Badges";
import { Modal } from "@/components/ui/Modal";
import { ProjectBanner } from "@/components/ui/ProjectVisuals";
import { PostCard } from "@/components/feed/PostCard";
import { ProjectCard } from "@/components/projects/ProjectCard";

type ProfileTab = "posts" | "projects" | "saved";

const ROLES: UserRole[] = [
  "Appskapare",
  "E-com",
  "AI & Tech",
  "Investerare",
  "SaaS",
  "Media",
  "Bygger",
];

export function UserProfileView({ handle }: { handle: string }) {
  const {
    state,
    currentUser,
    isLoading,
    getUserByHandle,
    toggleFollowUser,
    updateCurrentUser,
    showToast,
  } = usePlatform();

  const user = getUserByHandle(handle);
  const [tab, setTab] = useState<ProfileTab>("posts");
  const [editOpen, setEditOpen] = useState(false);

  const [editName, setEditName] = useState("");
  const [editHeadline, setEditHeadline] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editWebsite, setEditWebsite] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState<string | undefined>(undefined);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [editRole, setEditRole] = useState<UserRole>("Appskapare");
  const [editTags, setEditTags] = useState("");

  const userPosts = useMemo(() => {
    if (!user) return [];
    return state.posts
      .filter((p) => p.authorId === user.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [state.posts, user]);

  const userProjects = useMemo(() => {
    if (!user) return [];
    return state.projects.filter((p) =>
      p.founderIds.some((f) => f.userId === user.id)
    );
  }, [state.projects, user]);

  const savedPosts = useMemo(() => {
    if (!user) return [];
    return state.posts.filter((p) => p.bookmarkedByIds.includes(user.id));
  }, [state.posts, user]);

  if (!user && isLoading) {
    return (
      <div className="px-6 py-20 text-center text-sm text-zinc-500">
        Laddar profil...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="px-6 py-20 text-center space-y-3">
        <h1 className="font-display text-3xl font-black uppercase text-white">
          Användaren hittades inte
        </h1>
        <p className="text-sm text-zinc-400">
          Kunde inte hitta @{handle} på wired.in.
        </p>
        <Link
          href="/utforska"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Utforska nätverket</span>
        </Link>
      </div>
    );
  }

  const isOwnProfile = Boolean(currentUser && user.id === currentUser.id);
  const isFollowing = Boolean(
    currentUser && currentUser.followingUserIds.includes(user.id)
  );
  const followerCount =
    user.followerBaseCount +
    state.users.filter((u) => u.followingUserIds.includes(user.id)).length;

  const openEdit = () => {
    setEditName(user.name);
    setEditHeadline(user.headline);
    setEditBio(user.bio);
    setEditCity(user.city);
    setEditWebsite(user.website ?? "");
    setEditAvatarUrl(user.avatarUrl);
    setEditRole(user.role);
    setEditTags(user.ambitionTags.join(", "));
    setEditOpen(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadMediaFile("avatars", file, currentUser.id);
      setEditAvatarUrl(url);
      showToast("Profilbild uppladdad");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Kunde inte ladda upp bild.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name: editName,
      headline: editHeadline,
      bio: editBio,
      city: editCity,
      website: editWebsite,
      avatarUrl: editAvatarUrl,
      role: editRole,
      ambitionTags: editTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 6),
    });
    setEditOpen(false);
  };

  const joinedLabel = new Date(user.joinedAt).toLocaleDateString("sv-SE", {
    month: "short",
    year: "numeric",
  });

  return (
    <div>
      {/* Sticky Top Header */}
      <div className="sticky top-12 md:top-0 z-20 flex items-center gap-3 border-b border-[#1F1F24] bg-black/85 px-4 py-3 backdrop-blur-md">
        <Link
          href="/"
          className="rounded-full p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
          aria-label="Tillbaka"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate font-display text-lg font-extrabold uppercase text-white">
              {user.name}
            </h2>
            {user.verified && <VerifiedBadge />}
          </div>
          <p className="font-mono-tabular text-[11px] text-zinc-500">
            {userPosts.length} inlägg · {userProjects.length} projekt
          </p>
        </div>
      </div>

      {/* Hero */}
      <div className="border-b border-[#1F1F24]">
        <ProjectBanner preset="grid" className="h-32 sm:h-40" />

        <div className="px-4 sm:px-6 pb-5">
          <div className="relative z-10 -mt-10 mb-3 flex items-end justify-between gap-3">
            <Avatar
              name={user.name}
              avatarTone={user.avatarTone}
              avatarUrl={user.avatarUrl}
              size="xl"
              className="ring-2 ring-black"
            />

            <div className="flex items-center gap-2 pt-3">
              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={openEdit}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A32] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Redigera profil</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleFollowUser(user.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer",
                    isFollowing
                      ? "border border-[#2E2E36] text-white hover:bg-white/[0.06]"
                      : "bg-white text-black hover:bg-zinc-200"
                  )}
                >
                  {!isFollowing && <Plus className="h-3.5 w-3.5 stroke-[2.5]" />}
                  <span>{isFollowing ? "Följer" : "Följ"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-black tracking-[-0.02em] uppercase leading-none text-white">
                {user.name}
              </h1>
              {user.verified && <VerifiedBadge />}
              <RolePill role={user.role} />
            </div>

            <p className="text-xs text-zinc-500">@{user.handle}</p>

            <p className="text-sm font-medium text-zinc-200">{user.headline}</p>

            <p className="text-sm leading-relaxed text-zinc-400">{user.bio}</p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {user.city}
              </span>
              {user.website && (
                <a
                  href={
                    user.website.startsWith("http")
                      ? user.website
                      : `https://${user.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-300 hover:text-white hover:underline"
                >
                  <span>{user.website.replace(/^https?:\/\//, "")}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Gick med {joinedLabel}
              </span>
            </div>

            {user.ambitionTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {user.ambitionTags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/utforska?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-[#24242B] bg-[#0A0A0C] px-2.5 py-0.5 text-[11px] text-zinc-300 hover:border-zinc-500"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex items-center gap-5 pt-2 text-xs">
              <span>
                <strong className="font-mono-tabular text-white">
                  {user.followingUserIds.length}
                </strong>{" "}
                <span className="text-zinc-500">Följer</span>
              </span>
              <span>
                <strong className="font-mono-tabular text-white">
                  {formatCompactCount(followerCount)}
                </strong>{" "}
                <span className="text-zinc-500">Följare</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        className={cn(
          "grid border-b border-[#1F1F24]",
          isOwnProfile ? "grid-cols-3" : "grid-cols-2"
        )}
      >
        {[
          { id: "posts" as const, label: `Inlägg (${userPosts.length})` },
          {
            id: "projects" as const,
            label: `Projekt (${userProjects.length})`,
          },
          ...(isOwnProfile
            ? [{ id: "saved" as const, label: `Sparade (${savedPosts.length})` }]
            : []),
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

      {/* Tab Body */}
      {tab === "posts" && (
        <div>
          {userPosts.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-zinc-500">
              Inga publicerade inlägg ännu.
            </div>
          ) : (
            userPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {tab === "projects" && (
        <div>
          {userProjects.length === 0 ? (
            <div className="px-6 py-14 text-center space-y-3">
              <p className="text-sm text-zinc-400">
                Inga länkade projekt ännu.
              </p>
              {isOwnProfile && (
                <Link
                  href="/projekt/ny"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Lägg upp projekt</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#1F1F24] px-4 sm:px-6">
              {userProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "saved" && isOwnProfile && (
        <div>
          {savedPosts.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-zinc-500">
              Du har inte bokmärkt några inlägg ännu.
            </div>
          ) : (
            savedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {/* Edit Profile Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Redigera profil"
      >
        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          <div className="flex items-center gap-3 pb-2 border-b border-[#1F1F24]">
            <Avatar
              name={editName || user.name}
              avatarTone={user.avatarTone}
              avatarUrl={editAvatarUrl}
              size="md"
            />
            <label className="inline-flex items-center gap-1.5 rounded-full border border-[#2E2E36] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingAvatar ? "Laddar upp..." : "Byt profilbild"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="sr-only"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Namn
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Roll
              </label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r} className="bg-zinc-950">
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Rubrik
            </label>
            <input
              type="text"
              value={editHeadline}
              onChange={(e) => setEditHeadline(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Bio
            </label>
            <textarea
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Stad
              </label>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2 text-sm text-white focus:outline-none"
              />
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

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Fokusområden (kommaseparerade)
            </label>
            <input
              type="text"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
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
              Spara profil
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
