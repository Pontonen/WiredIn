"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUp,
  Bell,
  CheckCheck,
  Heart,
  MessageCircle,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn, formatRelativeTime } from "@/lib/format";
import type { NotificationItem } from "@/types/domain";
import { Avatar } from "@/components/ui/Avatar";

function NotifIcon({ kind }: { kind: NotificationItem["kind"] }) {
  switch (kind) {
    case "like":
      return <Heart className="h-4 w-4 text-rose-500 fill-current" />;
    case "comment":
      return <MessageCircle className="h-4 w-4 text-white" />;
    case "follow":
      return <UserPlus className="h-4 w-4 text-white" />;
    case "upvote":
      return <ArrowUp className="h-4 w-4 text-emerald-400" />;
    default:
      return <Sparkles className="h-4 w-4 text-white" />;
  }
}

export function NotificationsView() {
  const {
    state,
    currentUser,
    isLoading,
    unreadNotificationsCount,
    getUserById,
    markAllNotificationsRead,
    setAuthModalOpen,
  } = usePlatform();

  if (!isLoading && !currentUser) {
    return (
      <div className="px-6 py-24 text-center space-y-3">
        <Bell className="mx-auto h-7 w-7 text-zinc-600" />
        <h1 className="font-display text-3xl font-black uppercase text-white">
          Logga in för notiser
        </h1>
        <p className="text-sm text-zinc-400">
          Se när någon gillar dina inlägg, följer dig eller kommenterar dina
          projekt.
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

  return (
    <div>
      <div className="sticky top-12 md:top-0 z-20 flex items-center justify-between border-b border-[#1F1F24] bg-black/85 px-4 py-3.5 backdrop-blur-md">
        <div>
          <h1 className="font-display text-2xl font-black uppercase tracking-tight text-white">
            Notiser
          </h1>
          <p className="text-xs text-zinc-500">
            {unreadNotificationsCount > 0
              ? `${unreadNotificationsCount} olästa händelser`
              : "Allt läst"}
          </p>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#24242B] px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Markera alla som lästa</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="px-6 py-16 text-center text-sm text-zinc-500">
          Laddar notiser...
        </div>
      ) : state.notifications.length === 0 ? (
        <div className="px-6 py-16 text-center space-y-2">
          <Bell className="mx-auto h-6 w-6 text-zinc-600" />
          <p className="text-sm text-zinc-400">Inga notiser ännu.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#1F1F24]">
          {state.notifications.map((notif) => {
            const actor = notif.actorId ? getUserById(notif.actorId) : undefined;
            return (
              <Link
                key={notif.id}
                href={notif.href}
                className={cn(
                  "flex items-start gap-3 px-4 py-4 transition hover:bg-white/[0.03]",
                  !notif.read && "bg-white/[0.025]"
                )}
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#24242B] bg-[#0A0A0C]">
                  <NotifIcon kind={notif.kind} />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  {actor && (
                    <Avatar
                      name={actor.name}
                      avatarTone={actor.avatarTone}
                      avatarUrl={actor.avatarUrl}
                      size="xs"
                    />
                  )}
                  <p className="text-sm text-zinc-100">{notif.message}</p>
                  <p className="text-xs text-zinc-500">
                    {formatRelativeTime(notif.createdAt)}
                  </p>
                </div>

                {!notif.read && (
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
