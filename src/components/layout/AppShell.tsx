"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BriefcaseBusiness,
  Compass,
  Feather,
  Home,
  Search,
  User as UserIcon,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { Toast } from "@/components/ui/Toast";
import { AuthComingSoonModal } from "@/components/modals/AuthComingSoonModal";
import { CommandPalette } from "@/components/modals/CommandPalette";
import { ComposerModal } from "@/components/modals/ComposerModal";
import { NewsModal } from "@/components/modals/NewsModal";
import { ProjectPromptModal } from "@/components/modals/ProjectPromptModal";
import { BrandLogo } from "./BrandLogo";
import { LeftSidebar } from "./LeftSidebar";
import { RightSidebar } from "./RightSidebar";
import { ThemeLab } from "./ThemeLab";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    currentUser,
    unreadNotificationsCount,
    openComposer,
    setCommandOpen,
    setAuthModalOpen,
  } = usePlatform();

  const hideRightSidebar =
    pathname === "/projekt" ||
    pathname === "/projekt/ny" ||
    pathname.startsWith("/utforska") ||
    pathname.startsWith("/meddelanden") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/admin");

  const mobileTabs = [
    { label: "Hem", href: "/", icon: Home, active: pathname === "/" },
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
      label: "Profil",
      href: currentUser ? `/u/${currentUser.handle}` : "#login",
      icon: UserIcon,
      active: Boolean(currentUser && pathname === `/u/${currentUser.handle}`),
      requiresAuth: true,
    },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#1F1F24] bg-black/85 px-4 py-2.5 backdrop-blur-md md:hidden">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Sök"
            className="rounded-full border border-[#24242B] p-2 text-zinc-300 hover:bg-white/[0.06]"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openComposer()}
            aria-label="Nytt inlägg"
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black"
          >
            <Feather className="h-3.5 w-3.5" />
            <span>Inlägg</span>
          </button>
          {currentUser ? (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label="Konto"
              className="cursor-pointer"
            >
              <Avatar
                name={currentUser.name}
                avatarTone={currentUser.avatarTone}
                avatarUrl={currentUser.avatarUrl}
                size="sm"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="rounded-full border border-[#2E2E36] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Logga in
            </button>
          )}
        </div>
      </header>

      {/* Main 3-Column Shell (fixed 1224px total so LeftSidebar never jumps horizontally) */}
      <div className="mx-auto flex w-full max-w-[1224px]">
        <LeftSidebar />

        <main
          className={cn(
            "min-h-screen w-full min-w-0 border-r border-[#1F1F24] pb-20 md:pb-8",
            hideRightSidebar ? "max-w-[976px]" : "max-w-[640px]"
          )}
        >
          {children}
        </main>

        {!hideRightSidebar && <RightSidebar />}
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobilnavigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#1F1F24] bg-black/95 py-2 backdrop-blur-md md:hidden"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const classes = cn(
            "relative flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] cursor-pointer",
            tab.active ? "text-white font-semibold" : "text-zinc-500"
          );
          const inner = (
            <>
              <span className="relative">
                <Icon className="h-5 w-5" />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1 -right-1.5 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold text-black">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
            </>
          );

          if ("requiresAuth" in tab && tab.requiresAuth && !currentUser) {
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className={classes}
              >
                {inner}
              </button>
            );
          }

          return (
            <Link key={tab.href} href={tab.href} className={classes}>
              {inner}
            </Link>
          );
        })}
      </nav>

      {/* Global Overlays */}
      <ComposerModal />
      <CommandPalette />
      <NewsModal />
      <AuthComingSoonModal />
      <ProjectPromptModal />
      <Toast />
      <ThemeLab />
    </div>
  );
}
