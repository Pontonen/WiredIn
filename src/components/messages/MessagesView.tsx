"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Send } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn, formatRelativeTime } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { RolePill, VerifiedBadge } from "@/components/ui/Badges";

export function MessagesView() {
  const {
    state,
    currentUser,
    getUserById,
    sendDirectMessage,
    markConversationRead,
  } = usePlatform();

  const otherUsers = useMemo(
    () => state.users.filter((u) => u.id !== currentUser.id),
    [state.users, currentUser.id]
  );

  // Build conversations sorted by most recent activity
  const conversations = useMemo(() => {
    return otherUsers
      .map((user) => {
        const thread = state.directMessages
          .filter(
            (m) =>
              (m.senderId === currentUser.id && m.recipientId === user.id) ||
              (m.senderId === user.id && m.recipientId === currentUser.id)
          )
          .sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        const lastMsg = thread[thread.length - 1];
        const unread = thread.filter(
          (m) => m.senderId === user.id && m.recipientId === currentUser.id && !m.read
        ).length;

        return {
          user,
          thread,
          lastMsg,
          unread,
          lastTs: lastMsg ? new Date(lastMsg.createdAt).getTime() : 0,
        };
      })
      .sort((a, b) => b.lastTs - a.lastTs);
  }, [otherUsers, state.directMessages, currentUser.id]);

  const [selectedUserId, setSelectedUserId] = useState<string>(() => {
    const withMessages = conversations.find((c) => c.thread.length > 0);
    return withMessages?.user.id ?? otherUsers[0]?.id ?? "";
  });
  const [draft, setDraft] = useState("");
  const [showNewPicker, setShowNewPicker] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeUser = useMemo(
    () => getUserById(selectedUserId) ?? otherUsers[0],
    [getUserById, selectedUserId, otherUsers]
  );

  const activeThread = useMemo(() => {
    if (!activeUser) return [];
    return state.directMessages
      .filter(
        (m) =>
          (m.senderId === currentUser.id && m.recipientId === activeUser.id) ||
          (m.senderId === activeUser.id && m.recipientId === currentUser.id)
      )
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [state.directMessages, currentUser.id, activeUser]);

  useEffect(() => {
    if (activeUser) {
      markConversationRead(activeUser.id);
    }
  }, [activeUser, activeThread.length, markConversationRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread.length, activeUser?.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser || !draft.trim()) return;
    sendDirectMessage(activeUser.id, draft);
    setDraft("");
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-57px)] md:h-screen">
      {/* Left pane: conversations */}
      <aside className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-[#1F1F24] flex flex-col max-h-64 md:max-h-none">
        <div className="flex items-center justify-between border-b border-[#1F1F24] px-4 py-3.5">
          <div>
            <h1 className="font-display text-2xl font-black tracking-[-0.02em] uppercase text-white">
              Meddelanden
            </h1>
            <p className="text-[11px] text-zinc-500">
              Direktchatt mellan byggare på wired.in
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewPicker((v) => !v)}
            title="Ny konversation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2E2E36] text-white transition hover:bg-white/[0.06] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showNewPicker && (
          <div className="border-b border-[#1F1F24] px-4 py-3 space-y-2 bg-white/[0.02]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Starta chatt med
            </p>
            <div className="flex flex-wrap gap-1.5">
              {otherUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setSelectedUserId(u.id);
                    setShowNewPicker(false);
                  }}
                  className="rounded-full border border-[#2E2E36] px-2.5 py-1 text-xs text-zinc-200 transition hover:border-white hover:text-white cursor-pointer"
                >
                  {u.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 divide-y divide-[#16161B] overflow-y-auto">
          {conversations.map(({ user, lastMsg, unread }) => {
            const isActive = activeUser?.id === user.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => setSelectedUserId(user.id)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3.5 text-left transition cursor-pointer",
                  isActive ? "bg-white/[0.05]" : "hover:bg-white/[0.02]"
                )}
              >
                <Avatar
                  name={user.name}
                  avatarTone={user.avatarTone}
                  avatarUrl={user.avatarUrl}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="truncate text-sm font-semibold text-white">
                        {user.name}
                      </span>
                      {user.verified && <VerifiedBadge />}
                    </div>
                    {lastMsg && (
                      <span className="shrink-0 text-[11px] text-zinc-500">
                        {formatRelativeTime(lastMsg.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-zinc-400">
                      {lastMsg
                        ? `${lastMsg.senderId === currentUser.id ? "Du: " : ""}${lastMsg.content}`
                        : user.headline}
                    </p>
                    {unread > 0 && (
                      <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">
                        {unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right pane: active thread */}
      <section className="flex-1 flex flex-col min-h-0">
        {activeUser ? (
          <>
            <header className="flex items-center justify-between border-b border-[#1F1F24] px-5 py-3.5">
              <Link
                href={`/u/${activeUser.handle}`}
                className="flex items-center gap-3 min-w-0 group"
              >
                <Avatar
                  name={activeUser.name}
                  avatarTone={activeUser.avatarTone}
                  avatarUrl={activeUser.avatarUrl}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-semibold text-white group-hover:underline">
                      {activeUser.name}
                    </span>
                    {activeUser.verified && <VerifiedBadge />}
                    <RolePill role={activeUser.role} />
                  </div>
                  <p className="truncate text-xs text-zinc-500">
                    @{activeUser.handle} · {activeUser.city}
                  </p>
                </div>
              </Link>
              <Link
                href={`/u/${activeUser.handle}`}
                className="text-xs font-medium text-zinc-400 transition hover:text-white"
              >
                Visa profil →
              </Link>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3">
              {activeThread.length === 0 ? (
                <div className="py-16 text-center space-y-1">
                  <p className="text-sm font-medium text-zinc-300">
                    Inga meddelanden med {activeUser.name} ännu
                  </p>
                  <p className="text-xs text-zinc-500">
                    Skicka det första meddelandet nedan för att ta kontakt.
                  </p>
                </div>
              ) : (
                activeThread.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col max-w-[78%]",
                        isMine ? "ml-auto items-end" : "mr-auto items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          isMine
                            ? "bg-white text-black"
                            : "border border-[#24242B] bg-black text-zinc-100"
                        )}
                      >
                        {msg.content}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-zinc-500">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={handleSend}
              className="border-t border-[#1F1F24] px-5 py-3.5 flex items-center gap-2.5"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Skriv ett meddelande till ${activeUser.name}...`}
                className="flex-1 rounded-full border border-[#24242B] bg-black px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Skicka meddelande"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-black transition hover:bg-zinc-200 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-zinc-500">
            Välj en person till vänster för att börja chatta.
          </div>
        )}
      </section>
    </div>
  );
}
