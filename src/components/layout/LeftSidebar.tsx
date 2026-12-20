"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BriefcaseBusiness,
  ChevronUp,
  Compass,
  Feather,
  Home,
  MessageSquare,
  User as UserIcon,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { VerifiedBadge } from "@/components/ui/Badges";
import { BrandLogo } from "./BrandLogo";

export function LeftSidebar() {
  const pathname = usePathname();
  const {
    currentUser,
    unreadNotificationsCount,
    unreadMessagesCount,
    openComposer,
    setAuthModalOpen,
  } = usePlatform();

  const navItems = [
    {
      label: "Hem",
      href: "/",
      icon: Home,
      active: pathname === "/",
    },
    {
      label: "Utforska",
      href: "/utforska",
      icon: Compass,
      active: pathname.startsWith("/utforska"),
    },
    {
      label: "Projekt",
      href: "/projekt",
      icon: BriefcaseBusiness,
      active: pathname.startsWith("/projekt"),
    },
    {
      label: "Notiser",
      href: "/notiser",
      icon: Bell,
      active: pathname.startsWith("/notiser"),
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    {
      label: "Meddelanden",
      href: "/meddelanden",
      icon: MessageSquare,
      active: pathname.startsWith("/meddelanden"),
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
    {
      label: "Profil",
      href: currentUser ? `/u/${currentUser.handle}` : "#login",
      icon: UserIcon,
      active: Boolean(currentUser && pathname === `/u/${currentUser.handle}`),
      requiresAuth: true,
    },
  ];

  return (
    <aside className="hidden md:flex md:w-[72px] xl:w-[248px] shrink-0 flex-col justify-between sticky top-0 h-screen border-r border-[#1F1F24] px-2.5 xl:px-4 py-4">
      <div className="space-y-6">
        <div className="flex items-center justify-center xl:justify-start px-1 xl:px-2">
          <span className="xl:hidden">
            <BrandLogo compact />
          </span>
          <span className="hidden xl:inline-flex">
            <BrandLogo />
          </span>
        </div>

        <nav aria-label="Huvudmeny" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const classes = cn(
              "group flex w-full items-center justify-center xl:justify-between rounded-full px-3 py-2.5 transition-colors cursor-pointer",
              item.active
                ? "bg-white/[0.08] text-white font-semibold"
                : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
            );
            const inner = (
              <>
                <span className="flex items-center gap-3.5">
                  <span className="relative">
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        item.active ? "stroke-[2.4]" : "stroke-[1.9]"
                      )}
                    />
                    {item.badge !== undefined && (
                      <span className="xl:hidden absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="hidden xl:inline text-[15px] tracking-tight">
                    {item.label}
                  </span>
                </span>

                {item.badge !== undefined && (
                  <span className="hidden xl:inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 font-mono-tabular text-[11px] font-bold text-black">
                    {item.badge}
                  </span>
                )}
              </>
            );

            if ("requiresAuth" in item && item.requiresAuth && !currentUser) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className={classes}
                >
                  {inner}
                </button>
              );
            }

            return (
              <Link key={item.href} href={item.href} className={classes}>
                {inner}
              </Link>
            );
          })}
        </nav>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => openComposer()}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
          >
            <Feather className="h-4 w-4 xl:hidden" />
            <span className="hidden xl:inline">Publicera</span>
          </button>
        </div>
      </div>

      {currentUser ? (
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="flex w-full items-center justify-center xl:justify-between gap-2.5 rounded-full p-2 text-left transition hover:bg-white/[0.05] cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar
              name={currentUser.name}
              avatarTone={currentUser.avatarTone}
              avatarUrl={currentUser.avatarUrl}
              size="md"
            />
            <div className="hidden xl:block min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-sm font-semibold text-white">
                  {currentUser.name}
                </span>
                {currentUser.verified && <VerifiedBadge />}
              </div>
              <p className="truncate text-xs text-zinc-500">
                @{currentUser.handle}
              </p>
            </div>
          </div>
          <ChevronUp className="hidden xl:block h-4 w-4 shrink-0 text-zinc-500" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#2E2E36] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer"
        >
          <UserIcon className="h-4 w-4 xl:hidden" />
          <span className="hidden xl:inline">Logga in / Skapa konto</span>
        </button>
      )}
    </aside>
  );
}
