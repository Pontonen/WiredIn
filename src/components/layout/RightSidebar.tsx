"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { MetricDelta, VerifiedBadge } from "@/components/ui/Badges";
import { Modal } from "@/components/ui/Modal";
import { ProjectLogo } from "@/components/ui/ProjectVisuals";

const HELP_TOPICS = [
  "Tillväxt & Ads",
  "Kod & Produkt",
  "Design & UX",
  "Kapital & Pitch",
] as const;

const QR_DATA_MODULES: Array<[number, number]> = [
  [8, 6], [10, 6], [12, 6],
  [6, 8], [6, 10], [6, 12],
  [9, 0], [11, 0], [8, 1], [10, 1], [12, 1], [9, 2], [11, 2],
  [8, 3], [12, 3], [10, 4], [11, 4], [9, 5], [12, 5],
  [0, 8], [2, 8], [4, 8], [5, 8],
  [1, 9], [3, 9], [4, 9],
  [0, 10], [2, 10], [5, 10],
  [1, 11], [2, 11], [4, 11],
  [0, 12], [3, 12], [5, 12],
  [8, 8], [9, 8], [11, 8], [13, 8], [15, 8], [17, 8], [19, 8], [20, 8],
  [9, 9], [10, 9], [12, 9], [14, 9], [16, 9], [18, 9], [20, 9],
  [8, 10], [11, 10], [13, 10], [15, 10], [17, 10], [19, 10],
  [9, 11], [10, 11], [12, 11], [14, 11], [16, 11], [18, 11], [20, 11],
  [8, 12], [10, 12], [11, 12], [13, 12], [16, 12], [19, 12],
  [9, 13], [12, 13], [14, 13], [15, 13], [17, 13], [20, 13],
  [8, 14], [10, 14], [11, 14], [13, 14], [16, 14], [18, 14], [19, 14],
  [8, 15], [9, 15], [12, 15], [14, 15], [15, 15], [17, 15], [20, 15],
  [9, 16], [11, 16], [13, 16], [16, 16], [18, 16], [19, 16],
  [8, 17], [10, 17], [12, 17], [14, 17], [15, 17], [17, 17], [20, 17],
  [9, 18], [11, 18], [13, 18], [15, 18], [16, 18], [18, 18],
  [8, 19], [10, 19], [12, 19], [14, 19], [17, 19], [19, 19], [20, 19],
  [9, 20], [11, 20], [13, 20], [15, 20], [16, 20], [18, 20], [20, 20],
];

function FinderPattern({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width={7} height={7} fill="#000000" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#FFFFFF" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="#000000" />
    </g>
  );
}

function AppQrPlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative rounded-md bg-white/90 p-1.5 shadow-sm ring-1 ring-white/10 overflow-hidden",
        className
      )}
      aria-label="iOS-app QR-kod kommer snart"
    >
      <svg
        viewBox="0 0 21 21"
        shapeRendering="crispEdges"
        className="h-full w-full opacity-25"
        role="img"
        aria-hidden="true"
      >
        <rect width="21" height="21" fill="#FFFFFF" />
        <FinderPattern x={0} y={0} />
        <FinderPattern x={14} y={0} />
        <FinderPattern x={0} y={14} />
        {QR_DATA_MODULES.map(([mx, my]) => (
          <rect
            key={`${mx}-${my}`}
            x={mx}
            y={my}
            width={1}
            height={1}
            fill="#000000"
          />
        ))}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center px-1 text-center text-[9px] font-black uppercase leading-tight tracking-wider text-black">
        Kommer
        <br />
        snart
      </span>
    </div>
  );
}

export function RightSidebar() {
  const { state, currentUser, submitProHelpRequest } = usePlatform();
  const [proModalOpen, setProModalOpen] = useState(false);
  const [helpTopic, setHelpTopic] = useState<string>(HELP_TOPICS[0]);
  const [helpMessage, setHelpMessage] = useState("");

  const featuredProjects = useMemo(() => {
    const featured = state.projects.filter((p) => p.featured);
    if (featured.length > 0) return featured.slice(0, 4);
    return state.projects.slice(0, 4);
  }, [state.projects]);

  function handleProHelpSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitProHelpRequest(helpTopic, helpMessage);
    setProModalOpen(false);
    setHelpMessage("");
  }

  return (
    <aside className="hidden lg:flex w-[336px] shrink-0 sticky top-0 h-screen overflow-y-auto px-5 py-5 pb-8 flex-col gap-6">
      {/* Section 1: Uppmärksammade projekt */}
      <section>
        <div className="flex items-center justify-between border-b border-[#1F1F24] pb-2.5">
          <h2 className="font-display text-lg font-extrabold tracking-tight uppercase text-white">
            Uppmärksammade projekt
          </h2>
          <Sparkles className="h-3.5 w-3.5 text-zinc-500" />
        </div>

        {featuredProjects.length === 0 ? (
          <p className="py-5 text-xs leading-relaxed text-zinc-500">
            Inga projekt ännu — bli först att lägga upp ditt.
          </p>
        ) : (
          <div className="divide-y divide-[#16161B]">
            {featuredProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projekt/${project.slug}`}
                className="block py-3.5 transition hover:bg-white/[0.02] -mx-2 px-2 rounded-lg"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <ProjectLogo
                    name={project.name}
                    glyph={project.logoGlyph}
                    logoUrl={project.logoUrl}
                    size="sm"
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-white">
                        {project.name}
                      </span>
                      {project.verifiedRevenue && (
                        <VerifiedBadge className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <p className="line-clamp-1 text-xs text-zinc-400">
                      {project.tagline}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {project.revenueLabel.trim().toLowerCase() ===
                        "pre-revenue" && !project.monthlyRevenueSek ? (
                        <span className="text-xs text-zinc-500">
                          {project.stage} · {project.category}
                        </span>
                      ) : (
                        <span className="font-mono-tabular text-xs font-semibold text-white">
                          {project.revenueLabel}
                        </span>
                      )}
                      {project.revenueDelta && (
                        <MetricDelta delta={project.revenueDelta} />
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Link
          href="/projekt"
          className="mt-1 flex items-center justify-between border-t border-[#1F1F24] pt-3 text-xs font-medium text-zinc-400 transition hover:text-white"
        >
          <span>Visa alla projekt</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Section 2: Create Project CTA */}
      <section className="border-t border-[#1F1F24] pt-5">
        <p className="font-display text-lg font-extrabold tracking-tight uppercase text-white">
          Bygger du något?
        </p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
          Lägg upp ditt företag eller projekt, visa dina resultat och anslut
          till andra svenska byggare.
        </p>
        <Link
          href="/projekt/ny"
          className="mt-3.5 inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200"
        >
          Skapa projektprofil
        </Link>
      </section>

      {/* Section 3: Pro Help CTA */}
      <section className="border-t border-[#1F1F24] pt-5">
        <p className="font-display text-lg font-extrabold tracking-tight uppercase text-white">
          Få hjälp från proffs
        </p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
          Fastnat med kod, design, ads eller tillväxt? Få direkt sparring från
          erfarna byggare och specialister.
        </p>
        <button
          type="button"
          onClick={() => setProModalOpen(true)}
          className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#2E2E36] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer"
        >
          <span>Få hjälp med projektet</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Section 4: Download App (Coming Soon) */}
      <section className="border-t border-[#1F1F24] pt-5">
        <div className="flex items-start gap-3.5">
          <AppQrPlaceholder className="h-[76px] w-[76px] shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              iOS-APP · KOMMER SNART
            </p>
            <p className="font-display mt-0.5 text-lg font-extrabold tracking-tight uppercase leading-tight text-white">
              Ladda ned appen
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              iOS-appen för wired.in är under utveckling. Snart får du flödet,
              milstolpar och DM i fickan.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#1F1F24] pt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-zinc-500">
        <Link href="/villkor" className="hover:text-zinc-300 transition">
          Villkor
        </Link>
        <span>·</span>
        <Link href="/integritet" className="hover:text-zinc-300 transition">
          Integritet
        </Link>
        {currentUser?.isAdmin && (
          <>
            <span>·</span>
            <Link
              href="/admin/forfragningar"
              className="hover:text-zinc-300 transition"
            >
              Förfrågningar
            </Link>
          </>
        )}
        <span>·</span>
        <span>wired.in © 2026</span>
      </footer>

      <Modal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        title="Få hjälp från proffs"
      >
        <form onSubmit={handleProHelpSubmit} className="space-y-4">
          <p className="text-xs leading-relaxed text-zinc-400">
            Välj område och beskriv kort vad du vill lösa. Vi kopplar ihop dig
            med erfarna grundare och specialister på wired.in.
          </p>

          <div>
            <p className="mb-2 text-xs font-medium text-zinc-300">Område</p>
            <div className="flex flex-wrap gap-2">
              {HELP_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setHelpTopic(topic)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                    helpTopic === topic
                      ? "bg-white text-black"
                      : "border border-[#24242B] text-zinc-400 hover:border-[#3A3A44] hover:text-white"
                  )}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="pro-help-message"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Vad behöver du hjälp med?
            </label>
            <textarea
              id="pro-help-message"
              rows={4}
              value={helpMessage}
              onChange={(e) => setHelpMessage(e.target.value)}
              placeholder={`T.ex. "Vi vill skala ${helpTopic.toLowerCase()} inför nästa lansering..."`}
              className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setProModalOpen(false)}
              className="rounded-full border border-[#24242B] px-4 py-2 text-xs font-medium text-zinc-400 transition hover:text-white cursor-pointer"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
            >
              Skicka förfrågan
            </button>
          </div>
        </form>
      </Modal>
    </aside>
  );
}
