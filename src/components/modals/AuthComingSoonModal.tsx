"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Mail, Sparkles, UserCheck } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Avatar } from "@/components/ui/Avatar";
import { VerifiedBadge } from "@/components/ui/Badges";
import { Modal } from "@/components/ui/Modal";

type AuthMode = "signin" | "signup";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Fel e-postadress eller lösenord.";
  }
  if (lower.includes("user already registered")) {
    return "Det finns redan ett konto med den e-postadressen.";
  }
  if (lower.includes("email not confirmed")) {
    return "Bekräfta din e-post via länken i din inkorg innan du loggar in.";
  }
  if (lower.includes("rate limit")) {
    return "För många försök just nu — vänta en minut och försök igen.";
  }
  if (lower.includes("password should be at least")) {
    return "Lösenordet måste vara minst 6 tecken.";
  }
  return message;
}

export function AuthComingSoonModal() {
  const router = useRouter();
  const {
    currentUser,
    authEmail,
    isAuthenticated,
    signOut,
    isAuthModalOpen,
    setAuthModalOpen,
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
      setErrorMessage(
        "Inloggningen är tillfälligt otillgänglig. Försök igen om en stund."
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
        setErrorMessage(translateAuthError(error.message));
      } else {
        setStatusMessage("Magic link skickad! Öppna din inkorg och klicka på länken.");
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
        setErrorMessage(translateAuthError(error.message));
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
      setErrorMessage(translateAuthError(error.message));
      return;
    }

    if (data.session) {
      showToast("Konto skapat! Sätt din profil.");
      setAuthModalOpen(false);
      router.push("/onboarding");
    } else {
      setStatusMessage(
        "Konto skapat! Bekräfta din e-post via länken vi precis skickade."
      );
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
        {isAuthenticated && currentUser ? (
          <div className="space-y-4">
            <Link
              href={`/u/${currentUser.handle}`}
              onClick={() => setAuthModalOpen(false)}
              className="flex items-center gap-3 border-b border-[#1F1F24] pb-4 group"
            >
              <Avatar
                name={currentUser.name}
                avatarTone={currentUser.avatarTone}
                avatarUrl={currentUser.avatarUrl}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-white group-hover:underline">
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
            </Link>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/onboarding"
                onClick={() => setAuthModalOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#2E2E36] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Redigera profil</span>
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

            {/* Email Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-3 pt-1">
              {mode === "signup" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">
                    Namn
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ditt namn"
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
                  placeholder="namn@exempel.se"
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

              <div className="flex items-center justify-between gap-2 pt-2">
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
          </>
        )}
      </div>
    </Modal>
  );
}
