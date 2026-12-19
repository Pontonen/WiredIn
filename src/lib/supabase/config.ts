export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) return false;
  if (url.includes("your-project") || anonKey.includes("your-anon-key")) {
    return false;
  }

  return url.startsWith("http://") || url.startsWith("https://");
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://wiredin.se";
  return raw.replace(/\/+$/, "");
}
