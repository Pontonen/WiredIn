"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Upload } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { slugify } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadMediaFile } from "@/lib/supabase/media";
import type { UserRole } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";

const ROLES: UserRole[] = [
  "Appskapare",
  "E-com",
  "AI & Tech",
  "SaaS",
  "Investerare",
  "Media",
  "Bygger",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { currentUser, updateCurrentUser, showToast } = usePlatform();

  const [name, setName] = useState(currentUser.name);
  const [handle, setHandle] = useState(currentUser.handle);
  const [role, setRole] = useState<UserRole>(currentUser.role);
  const [city, setCity] = useState(currentUser.city);
  const [headline, setHeadline] = useState(currentUser.headline);
  const [bio, setBio] = useState(currentUser.bio);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    currentUser.avatarUrl
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(currentUser.name);
    setHandle(currentUser.handle);
    setRole(currentUser.role);
    setCity(currentUser.city);
    setHeadline(currentUser.headline);
    setBio(currentUser.bio);
    setAvatarUrl(currentUser.avatarUrl);
  }, [currentUser]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile("avatars", file, currentUser.id);
      setAvatarUrl(url);
      showToast("Profilbild uppladdad");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Kunde inte ladda upp bild.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const cleanHandle =
      slugify(handle.trim()).replace(/-/g, "") || currentUser.handle;

    updateCurrentUser({
      name,
      handle: cleanHandle,
      role,
      city,
      headline,
      bio,
      avatarUrl,
      ambitionTags: currentUser.ambitionTags,
      website: currentUser.website,
    });

    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from("profiles").upsert({
          id: user.id,
          name: name.trim() || currentUser.name,
          handle: cleanHandle,
          role,
          city: city.trim() || "Stockholm",
          headline: headline.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl ?? null,
          onboarded: true,
        });
      }
    }

    setSaving(false);
    router.push("/");
  };

  return (
    <div className="px-4 sm:px-6 py-8 max-w-xl mx-auto space-y-6">
      <div className="border-b border-[#1F1F24] pb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Tillbaka till flödet</span>
        </Link>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          ONBOARDING · WIRED.IN
        </p>
        <h1 className="font-display mt-1 text-4xl font-black tracking-[-0.02em] uppercase text-white">
          Sätt din byggarprofil
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Visa vem du är, vad du bygger och vilken stad du kör från.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Avatar Upload */}
        <div className="flex items-center gap-4 border-b border-[#1F1F24] pb-5">
          <Avatar
            name={name || currentUser.name}
            avatarTone={currentUser.avatarTone}
            avatarUrl={avatarUrl}
            size="lg"
          />
          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-1.5 rounded-full border border-[#2E2E36] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Laddar upp..." : "Ladda upp profilbild"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            <p className="text-[11px] text-zinc-500">PNG, JPG eller WebP, max 3 MB.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Namn *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Användarnamn *
            </label>
            <input
              type="text"
              required
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="dittnamn"
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Roll
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r} value={r} className="bg-zinc-950">
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Stad
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Stockholm"
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Rubrik / vad du bygger
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="t.ex. Bygger iOS-appar & E-com i Göteborg"
            className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
            Kort bio
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Berätta om dina mål, projekt eller vad du letar efter..."
            className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#1F1F24] pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
          >
            <span>{saving ? "Sparar..." : "Slutför och öppna wired.in"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
