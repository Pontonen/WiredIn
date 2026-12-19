"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  LogOut,
  Mail,
  RotateCcw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/Avatar";
import { RolePill, VerifiedBadge } from "@/components/ui/Badges";
import { Modal } from "@/components/ui/Modal";

type AuthMode = "signin" | "signup";

export function AuthComingSoonModal() {
  const {
    state,
    currentUser,
    isSupabaseMode,
    authEmail,
    isAuthenticated,
    signOut,
    isAuthModalOpen,
    setAuthModalOpen,
    switchUser,
    resetDemoData,
    showToast,
  } = usePlatform();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [useMagicLink, setUseMagicLink] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [demoExpanded, setDemoExpanded] = useState(false);

  const handleOAuth = async (provider: "google" | "apple") => {
    setErrorMessage(null);
    setStatusMessage(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      showToast(
        "Lägg in NEXT_PUBLIC_SUPABASE_URL & ANON_KEY i .env.local för riktig OAuth-inloggning."
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!email.trim()) {
      setErrorMessage("Ange din e-postadress.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      showToast(
        "Supabase är inte konfigurerat ännu — använd demoprofilerna nedan tills .env.local är ifylld."
      );
      return;
    }

    setLoading(true);

    if (useMagicLink) {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setLoading(false);
      if (error) {
        setErrorMessage(error.message);
      } else {
        setStatusMessage("Magic link skickad! Kolla din inkorg.");
      }
      return;
    }

    if (password.length < 6) {
      setLoading(false);
      setErrorMessage("Lösenordet måste vara minst 6 tecken.");
      return;
    }

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (error) {
        setErrorMessage(error.message);
      } else {
        showToast("Välkommen tillbaka!");
        setAuthModalOpen(false);
      }
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim() || email.split("@")[0],
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data.session) {
      showToast("Konto skapat!");
      setAuthModalOpen(false);
    } else {
      setStatusMessage("Konto skapat! Bekräfta din e-post via länken vi skickat.");
    }
  };

  return (
    <Modal
      open={isAuthModalOpen}
      onClose={() => setAuthModalOpen(false)}
      title={isAuthenticated ? "Ditt konto" : "Logga in på wired.in"}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        {isAuthenticated ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b border-[#1F1F24] pb-4">
              <Avatar
                name={currentUser.name}
                avatarTone={currentUser.avatarTone}
                avatarUrl={currentUser.avatarUrl}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-white">
                    {currentUser.name}
                  </p>
                  {currentUser.verified && <VerifiedBadge />}
                </div>
                <p className="truncate text-xs text-zinc-400">
                  @{currentUser.handle}
                </p>
                {authEmail && (
                  <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                    {authEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/onboarding"
                onClick={() => setAuthModalOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#2E2E36] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Redigera profil / Onboarding</span>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  setAuthModalOpen(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logga ut</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex border-b border-[#1F1F24]">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className={cn(
                  "flex-1 py-2.5 text-xs font-semibold transition cursor-pointer border-b-2",
                  mode === "signin"
                    ? "border-white text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                )}
              >
                Logga in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setUseMagicLink(false);
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className={cn(
                  "flex-1 py-2.5 text-xs font-semibold transition cursor-pointer border-b-2",
                  mode === "signup"
                    ? "border-white text-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                )}
              >
                Skapa konto
              </button>
            </div>

            {/* OAuth Providers: Google & Apple */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOAuth("google")}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2E2E36] bg-black px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer disabled:opacity-50"
              >
                <span className="font-bold">G</span>
                <span>Google</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOAuth("apple")}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2E2E36] bg-black px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06] cursor-pointer disabled:opacity-50"
              >
                <span className="text-sm leading-none"></span>
                <span>Apple</span>
              </button>
            </div>

            <div className="relative flex items-center py-0.5">
              <div className="flex-1 border-t border-[#1F1F24]" />
              <span className="px-3 text-[11px] uppercase tracking-wider text-zinc-500">
                eller med e-post
              </span>
              <div className="flex-1 border-t border-[#1F1F24]" />
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {mode === "signup" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">
                    Namn
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="t.ex. Oliver Sjöberg"
                    className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">
                  E-post
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="namn@bolag.se"
                  className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                />
              </div>

              {!useMagicLink && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">
                    Lösenord
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minst 6 tecken"
                    className="w-full rounded-xl border border-[#24242B] bg-black px-3.5 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
                  />
                </div>
              )}

              {errorMessage && (
                <p className="text-xs text-rose-400">{errorMessage}</p>
              )}
              {statusMessage && (
                <p className="text-xs text-emerald-400">{statusMessage}</p>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                {mode === "signin" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setUseMagicLink((v) => !v);
                      setErrorMessage(null);
                      setStatusMessage(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>
                      {useMagicLink
                        ? "Använd lösenord"
                        : "Skicka magic link istället"}
                    </span>
                  </button>
                ) : (
                  <span className="text-[11px] text-zinc-500">
                    Gratis för svenska byggare
                  </span>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {loading
                      ? "Jobbar..."
                      : useMagicLink
                        ? "Skicka länk"
                        : mode === "signin"
                          ? "Logga in"
                          : "Skapa konto"}
                  </span>
                </button>
              </div>
            </form>

            {/* Local Demo Switcher when Supabase isn't configured yet */}
            {!isSupabaseMode && (
              <div className="border-t border-[#1F1F24] pt-3">
                <button
                  type="button"
                  onClick={() => setDemoExpanded((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-medium text-zinc-400 transition hover:text-white cursor-pointer"
                >
                  <span>Demo-läge (lokal förhandsvisning utan .env)</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      demoExpanded && "rotate-180"
                    )}
                  />
                </button>

                {demoExpanded && (
                  <div className="mt-3 space-y-2.5">
                    <div className="max-h-52 divide-y divide-[#16161B] overflow-y-auto pr-1 border-t border-[#1F1F24]">
                      {state.users.map((user) => {
                        const isCurrent = user.id === currentUser.id;
                        return (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => {
                              switchUser(user.id);
                              setAuthModalOpen(false);
                            }}
                            className="flex w-full items-center justify-between gap-2 py-2.5 px-1 text-left transition hover:bg-white/[0.03] cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar
                                name={user.name}
                                avatarTone={user.avatarTone}
                                avatarUrl={user.avatarUrl}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-sm font-semibold text-white">
                                    {user.name}
                                  </span>
                                  {user.verified && <VerifiedBadge />}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs text-zinc-500">
                                    @{user.handle}
                                  </span>
                                  <RolePill role={user.role} />
                                </div>
                              </div>
                            </div>
                            {isCurrent && (
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-black">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoData();
                          setAuthModalOpen(false);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Återställ demodata</span>
                      </button>

                      <Link
                        href="/onboarding"
                        onClick={() => setAuthModalOpen(false)}
                        className="text-xs font-medium text-white hover:underline"
                      >
                        Testa onboarding →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
