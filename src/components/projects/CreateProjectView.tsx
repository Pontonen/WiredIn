"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Upload } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { uploadMediaFile } from "@/lib/supabase/media";
import type {
  BannerPreset,
  ProjectCategory,
  ProjectStage,
} from "@/types/domain";
import { StagePill } from "@/components/ui/Badges";
import { ProjectBanner, ProjectLogo } from "@/components/ui/ProjectVisuals";

const CATEGORIES: ProjectCategory[] = [
  "E-com & Dropshipping",
  "Appar",
  "AI",
  "SaaS",
  "Fintech",
  "Media & Content",
  "Övrigt",
];

const STAGES: ProjectStage[] = [
  "Idé",
  "Bygger",
  "Lanserad",
  "Skalar",
  "Lönsam",
];

const BANNERS: { id: BannerPreset; label: string }[] = [
  { id: "diagonal", label: "Diagonal" },
  { id: "grid", label: "Grid" },
  { id: "signal", label: "Signal" },
  { id: "radial", label: "Radial" },
  { id: "horizon", label: "Horizon" },
];

export function CreateProjectView() {
  const router = useRouter();
  const { currentUser, isLoading, createProject, setAuthModalOpen, showToast } =
    usePlatform();

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [tagline, setTagline] = useState("");
  const [category, setCategory] = useState<ProjectCategory>(
    "E-com & Dropshipping"
  );
  const [stage, setStage] = useState<ProjectStage>("Bygger");
  const [city, setCity] = useState("Stockholm");
  const [website, setWebsite] = useState("");
  const [founderTitle, setFounderTitle] = useState("Grundare");
  const [description, setDescription] = useState("");
  const [businessModel, setBusinessModel] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [monthlyRevenueRaw, setMonthlyRevenueRaw] = useState("");
  const [revenueLabel, setRevenueLabel] = useState("");
  const [revenueDelta, setRevenueDelta] = useState("");
  const [tagsRaw, setTagsRaw] = useState("Sverige, Startup");
  const [bannerPreset, setBannerPreset] = useState<BannerPreset>("diagonal");
  const [firstMilestoneTitle, setFirstMilestoneTitle] = useState("");
  const [firstMilestoneDescription, setFirstMilestoneDescription] =
    useState("");
  const [shareLaunchPost, setShareLaunchPost] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !tagline.trim() || !description.trim()) {
      setError("Fyll i projektnamn, kort beskrivning (tagline) och om-text.");
      return;
    }

    const parsedMonthly = monthlyRevenueRaw.trim()
      ? Number(monthlyRevenueRaw.replace(/\s+/g, ""))
      : null;
    const validMonthly =
      parsedMonthly !== null && !Number.isNaN(parsedMonthly)
        ? parsedMonthly
        : null;

    const computedLabel =
      revenueLabel.trim() ||
      (validMonthly !== null
        ? `${validMonthly.toLocaleString("sv-SE")} kr/mån`
        : "Pre-revenue");

    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean)
      .slice(0, 6);

    const created = createProject({
      name,
      tagline,
      category,
      stage,
      city,
      website,
      founderTitle,
      description,
      businessModel,
      lookingFor,
      monthlyRevenueSek: validMonthly,
      revenueLabel: computedLabel,
      revenueDelta,
      tags,
      bannerPreset,
      logoUrl,
      firstMilestoneTitle,
      firstMilestoneDescription,
      shareLaunchPost,
    });

    if (!created) return;
    router.push(`/projekt/${created.slug}`);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    setUploadingLogo(true);
    try {
      const url = await uploadMediaFile("project-media", file, currentUser.id);
      setLogoUrl(url);
      showToast("Projektlogga uppladdad");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Kunde inte ladda upp logga.");
    } finally {
      setUploadingLogo(false);
    }
  };

  if (!isLoading && !currentUser) {
    return (
      <div className="px-6 py-24 text-center space-y-3">
        <h1 className="font-display text-3xl font-black uppercase text-white">
          Logga in för att skapa projekt
        </h1>
        <p className="text-sm text-zinc-400">
          Skapa ett konto eller logga in för att lägga upp ditt företag eller
          projekt på wired.in.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-2 inline-flex items-center rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
        >
          Logga in / Skapa konto
        </button>
      </div>
    );
  }

  const previewName = name.trim() || "Ditt Projekt";
  const previewTagline =
    tagline.trim() || "Kort beskrivning av vad ni bygger och varför det växer.";

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      <div className="flex items-center justify-between border-b border-[#1F1F24] pb-4">
        <div>
          <Link
            href="/projekt"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Tillbaka till projekt</span>
          </Link>
          <h1 className="font-display mt-2 text-3xl sm:text-4xl font-black tracking-[-0.02em] uppercase text-white">
            Skapa projektprofil
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Core Identity */}
          <div className="border-b border-[#1F1F24] pb-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold uppercase text-white">
              1. Grundinformation
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Projektnamn *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="t.ex. ditt bolag eller din app"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Din roll
                </label>
                <input
                  type="text"
                  value={founderTitle}
                  onChange={(e) => setFounderTitle(e.target.value)}
                  placeholder="t.ex. Grundare & VD"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Tagline (1 mening) *
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                maxLength={140}
                placeholder="t.ex. Ergonomiska återhämtningsprodukter som skalar via TikTok i Norden."
                className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ProjectCategory)
                  }
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-zinc-950">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Fas
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as ProjectStage)}
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s} className="bg-zinc-950">
                      {s}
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
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Webbplats / Länk (valfritt)
              </label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://dittbolag.se"
                className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <ProjectLogo
                name={previewName}
                glyph="monogram"
                logoUrl={logoUrl}
                size="sm"
              />
              <label className="inline-flex items-center gap-1.5 rounded-full border border-[#2E2E36] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingLogo
                    ? "Laddar upp logga..."
                    : logoUrl
                      ? "Byt projektlogga"
                      : "Ladda upp projektlogga (valfritt)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Story & Business Model */}
          <div className="border-b border-[#1F1F24] pb-6 space-y-4">
            <h2 className="font-display text-lg font-extrabold uppercase text-white">
              2. Beskrivning & Affärsmodell
            </h2>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Om projektet *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Berätta vad ni bygger, varför det vinner och hur ni skaffar kunder..."
                className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Affärsmodell
                </label>
                <input
                  type="text"
                  value={businessModel}
                  onChange={(e) => setBusinessModel(e.target.value)}
                  placeholder="t.ex. D2C Shopify, 65% marginal"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Vad söker ni?
                </label>
                <input
                  type="text"
                  value={lookingFor}
                  onChange={(e) => setLookingFor(e.target.value)}
                  placeholder="t.ex. UGC-kreatörer, medgrundare, feedback"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Numbers & Visuals */}
          <div className="border-b border-[#1F1F24] pb-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold uppercase text-white">
                3. Siffror, Milstolpe & Stil
              </h2>
              <span className="rounded-full border border-[#24242B] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                Intäktsverifiering (Stripe/Shopify) · Kommer snart
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Månadsintäkt i kr (valfritt)
                </label>
                <input
                  type="number"
                  min={0}
                  value={monthlyRevenueRaw}
                  onChange={(e) => setMonthlyRevenueRaw(e.target.value)}
                  placeholder="t.ex. 50000"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Visningstext (valfritt)
                </label>
                <input
                  type="text"
                  value={revenueLabel}
                  onChange={(e) => setRevenueLabel(e.target.value)}
                  placeholder="t.ex. 50 000 kr/mån"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Tillväxt (valfritt)
                </label>
                <input
                  type="text"
                  value={revenueDelta}
                  onChange={(e) => setRevenueDelta(e.target.value)}
                  placeholder="t.ex. +35%"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm font-mono-tabular text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Första milstolpe (valfritt)
                </label>
                <input
                  type="text"
                  value={firstMilestoneTitle}
                  onChange={(e) => setFirstMilestoneTitle(e.target.value)}
                  placeholder="t.ex. Första 10 betalande kunderna"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Kort notering om milstolpen
                </label>
                <input
                  type="text"
                  value={firstMilestoneDescription}
                  onChange={(e) => setFirstMilestoneDescription(e.target.value)}
                  placeholder="t.ex. Stängdes via kall DM på 4 dagar."
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Taggar (kommaseparerade)
              </label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white focus:border-zinc-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-300">
                Bannerstil
              </label>
              <div className="grid grid-cols-5 gap-2">
                {BANNERS.map((b) => {
                  const active = bannerPreset === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBannerPreset(b.id)}
                      className={cn(
                        "overflow-hidden rounded-xl border text-left transition cursor-pointer",
                        active ? "border-white" : "border-[#24242B] opacity-75 hover:opacity-100"
                      )}
                    >
                      <ProjectBanner preset={b.id} className="h-10" />
                      <div className="flex items-center justify-between bg-black px-2 py-1 text-[10px] text-zinc-300">
                        <span>{b.label}</span>
                        {active && <Check className="h-3 w-3 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={shareLaunchPost}
                onChange={(e) => setShareLaunchPost(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-700 bg-black accent-white"
              />
              <span>Dela automatiskt ett lanseringsinlägg i flödet</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/projekt"
              className="rounded-full border border-[#24242B] px-5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.05]"
            >
              Avbryt
            </Link>
            <button
              type="submit"
              className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
            >
              Publicera projekt
            </button>
          </div>
        </form>

        {/* Live Preview */}
        <aside className="sticky top-6 space-y-4 lg:border-l lg:border-[#1F1F24] lg:pl-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Förhandsvisning
          </p>
          <div>
            <ProjectBanner preset={bannerPreset} className="h-20 rounded-xl" />
            <div className="pt-0">
              <div className="-mt-6 mb-3 pl-3">
                <ProjectLogo
                  name={previewName}
                  glyph="monogram"
                  logoUrl={logoUrl}
                  size="md"
                  className="ring-4 ring-black"
                />
              </div>
              <h3 className="font-display text-xl font-extrabold uppercase text-white">
                {previewName}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                {previewTagline}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <StagePill stage={stage} />
                <span className="text-[11px] text-zinc-500">·</span>
                <span className="text-[11px] text-zinc-400">
                  {category}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#1F1F24] pt-3">
                <span className="font-mono-tabular text-sm font-semibold text-white">
                  {revenueLabel.trim() ||
                    (monthlyRevenueRaw
                      ? `${Number(monthlyRevenueRaw).toLocaleString("sv-SE")} kr/mån`
                      : "Pre-revenue")}
                </span>
                {revenueDelta && (
                  <span className="font-mono-tabular text-xs font-medium text-emerald-400">
                    {revenueDelta}
                  </span>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
