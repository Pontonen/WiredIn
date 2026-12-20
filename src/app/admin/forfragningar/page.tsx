"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Shield, Sparkles } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn, formatRelativeTime } from "@/lib/format";
import type { ProHelpRequest, ProHelpStatus } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";

const STATUS_OPTIONS: { id: ProHelpStatus; label: string }[] = [
  { id: "ny", label: "Ny" },
  { id: "pågår", label: "Pågår" },
  { id: "klar", label: "Klar" },
];

export default function ProHelpAdminPage() {
  const {
    state,
    currentUser,
    isLoading,
    getUserById,
    updateProHelpStatus,
    setAuthModalOpen,
    isSupabaseMode,
  } = usePlatform();

  const [requests, setRequests] = useState<ProHelpRequest[]>(
    state.proHelpRequests
  );
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    setRequests(state.proHelpRequests);
  }, [state.proHelpRequests]);

  useEffect(() => {
    if (!isSupabaseMode || !currentUser) return;
    setFetching(true);
    void fetch("/api/pro-help")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.requests)) {
          setRequests(
            data.requests.map(
              (r: {
                id: string;
                user_id?: string | null;
                topic: string;
                message: string;
                status: ProHelpStatus;
                created_at: string;
              }) => ({
                id: r.id,
                userId: r.user_id || undefined,
                topic: r.topic,
                message: r.message,
                status: r.status,
                createdAt: r.created_at,
              })
            )
          );
        }
      })
      .finally(() => setFetching(false));
  }, [isSupabaseMode, currentUser]);

  if (!isLoading && !currentUser) {
    return (
      <div className="px-6 py-24 text-center space-y-3">
        <Shield className="mx-auto h-7 w-7 text-zinc-600" />
        <h1 className="font-display text-3xl font-black uppercase text-white">
          Logga in krävs
        </h1>
        <p className="text-sm text-zinc-400">
          Logga in för att se dina eller inkomna förfrågningar om proffshjälp.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-2 inline-flex items-center rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
        >
          Logga in
        </button>
      </div>
    );
  }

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
              {currentUser?.isAdmin ? "ADMIN · PROFFSHJÄLP" : "DINA ÄRENDEN"}
            </p>
            <h1 className="font-display mt-1 text-4xl font-black tracking-[-0.02em] uppercase text-white">
              Förfrågningar
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              {currentUser?.isAdmin
                ? "Alla inkomna ärenden från ”Få hjälp från proffs” i högersidebaren."
                : "Dina skickade förfrågningar om hjälp med projekt."}
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-zinc-500">
            {requests.length} st totalt
          </span>
        </div>
      </div>

      {fetching || isLoading ? (
        <div className="py-16 text-center text-sm text-zinc-500">
          Hämtar förfrågningar...
        </div>
      ) : requests.length === 0 ? (
        <div className="py-16 text-center text-sm text-zinc-500">
          Inga förfrågningar ännu.
        </div>
      ) : (
        <div className="divide-y divide-[#1F1F24] border-t border-[#1F1F24]">
          {requests.map((req) => {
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

                  {currentUser?.isAdmin ? (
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
                  ) : (
                    <span className="rounded-full border border-[#24242B] px-2.5 py-0.5 text-[11px] font-medium uppercase text-zinc-300">
                      {req.status}
                    </span>
                  )}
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
