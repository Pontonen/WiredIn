"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn, formatRelativeTime } from "@/lib/format";
import type { ProHelpStatus } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";

const STATUS_OPTIONS: { id: ProHelpStatus; label: string }[] = [
  { id: "ny", label: "Ny" },
  { id: "pågår", label: "Pågår" },
  { id: "klar", label: "Klar" },
];

export default function ProHelpAdminPage() {
  const { state, getUserById, updateProHelpStatus, isSupabaseMode } =
    usePlatform();

  return (
    <div className="px-4 sm:px-6 py-8 max-w-3xl mx-auto space-y-6">
      <div className="border-b border-[#1F1F24] pb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Tillbaka till flödet</span>
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              ADMIN · PROFFSHJÄLP
            </p>
            <h1 className="font-display mt-1 text-4xl font-black tracking-[-0.02em] uppercase text-white">
              Inkomna förfrågningar
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Alla ärenden från &ldquo;Få hjälp från proffs&rdquo; i
              högersidebaren.{" "}
              {isSupabaseMode
                ? "Synkad mot Supabase (pro_help_requests)."
                : "Körs lokalt tills Supabase-nycklar läggs till."}
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-zinc-500">
            {state.proHelpRequests.length} st totalt
          </span>
        </div>
      </div>

      {state.proHelpRequests.length === 0 ? (
        <div className="py-16 text-center text-sm text-zinc-500">
          Inga förfrågningar ännu. Testa att skicka en från högersidebaren!
        </div>
      ) : (
        <div className="divide-y divide-[#1F1F24] border-t border-[#1F1F24]">
          {state.proHelpRequests.map((req) => {
            const requester = req.userId ? getUserById(req.userId) : undefined;
            return (
              <div key={req.id} className="py-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {requester ? (
                      <Link
                        href={`/u/${requester.handle}`}
                        className="flex items-center gap-2 group"
                      >
                        <Avatar
                          name={requester.name}
                          avatarTone={requester.avatarTone}
                          avatarUrl={requester.avatarUrl}
                          size="sm"
                        />
                        <span className="text-sm font-semibold text-white group-hover:underline">
                          {requester.name}
                        </span>
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-zinc-300">
                        Besökare
                      </span>
                    )}
                    <span className="text-zinc-600">·</span>
                    <span className="rounded-full border border-[#24242B] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                      {req.topic}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {formatRelativeTime(req.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {STATUS_OPTIONS.map((opt) => {
                      const active = req.status === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateProHelpStatus(req.id, opt.id)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer",
                            active
                              ? "bg-white text-black"
                              : "border border-[#24242B] text-zinc-400 hover:border-zinc-500 hover:text-white"
                          )}
                        >
                          {opt.id === "ny" && <Sparkles className="h-3 w-3" />}
                          {opt.id === "pågår" && <Clock className="h-3 w-3" />}
                          {opt.id === "klar" && (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-zinc-300">
                  {req.message}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
