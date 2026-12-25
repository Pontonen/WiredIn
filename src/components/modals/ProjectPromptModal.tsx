"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Link2, Sparkles } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { Modal } from "@/components/ui/Modal";

const STORAGE_PREFIX = "wiredin_project_prompt_seen_";

export function ProjectPromptModal() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, currentUser, isLoading, isAuthModalOpen } = usePlatform();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isLoading || !currentUser || isAuthModalOpen) {
      setOpen(false);
      return;
    }

    if (
      pathname.startsWith("/onboarding") ||
      pathname.startsWith("/projekt/ny")
    ) {
      setOpen(false);
      return;
    }

    const hasProject = state.projects.some((p) =>
      p.founderIds.some((f) => f.userId === currentUser.id)
    );
    if (hasProject) {
      setOpen(false);
      return;
    }

    try {
      const seen = window.localStorage.getItem(
        `${STORAGE_PREFIX}${currentUser.id}`
      );
      if (!seen) {
        setOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [isLoading, currentUser, isAuthModalOpen, pathname, state.projects]);

  const markSeenAndClose = () => {
    if (currentUser) {
      try {
        window.localStorage.setItem(`${STORAGE_PREFIX}${currentUser.id}`, "1");
      } catch {
        // Ignore storage errors
      }
    }
    setOpen(false);
  };

  const handleCreateProject = () => {
    markSeenAndClose();
    router.push("/projekt/ny");
  };

  return (
    <Modal
      open={open}
      onClose={markSeenAndClose}
      title="Bygger du något eget?"
      maxWidthClass="max-w-md"
    >
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-zinc-300">
          Projektprofiler är kärnan på wired.in. Istället för att bara skriva
          enstaka inlägg samlar du din verksamhet på ett ställe så att andra kan
          hitta, följa och stötta din resa.
        </p>

        <div className="space-y-3 border-l-2 border-emerald-500/80 pl-3.5 text-xs leading-relaxed text-zinc-300">
          <div className="flex items-start gap-2.5">
            <BriefcaseBusiness className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
            <p>
              <span className="font-semibold text-white">
                Visa vad du bygger
              </span>{" "}
              — beskrivning, fas, resultat och milstolpar för ditt företag, din
              app eller ditt projekt.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
            <p>
              <span className="font-semibold text-white">
                Koppla dina inlägg
              </span>{" "}
              — när du har en projektprofil länkas dina uppdateringar i flödet
              direkt dit.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
            <p>
              <span className="font-semibold text-white">
                Endast om du har en egen verksamhet
              </span>{" "}
              — är du här för att följa, nätverka eller investera hoppar du bara
              över detta steg.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-2.5 border-t border-[#1F1F24] pt-4">
          <button
            type="button"
            onClick={markSeenAndClose}
            className="inline-flex items-center justify-center rounded-full border border-[#2E2E36] px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            Inget eget projekt just nu
          </button>
          <button
            type="button"
            onClick={handleCreateProject}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
          >
            <span>Skapa projektprofil</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
