import type { MetadataRoute } from "next";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/utforska",
    "/projekt",
    "/villkor",
    "/integritet",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "hourly" : "daily",
    priority: route === "" ? 1 : 0.7,
  }));

  if (!isSupabaseConfigured()) {
    return staticRoutes;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return staticRoutes;

    const [projectsRes, profilesRes] = await Promise.all([
      supabase.from("projects").select("slug, created_at"),
      supabase.from("profiles").select("handle, created_at"),
    ]);

    const projectRoutes: MetadataRoute.Sitemap = (projectsRes.data ?? []).map(
      (project: { slug: string; created_at?: string }) => ({
        url: `${siteUrl}/projekt/${project.slug}`,
        lastModified: project.created_at ? new Date(project.created_at) : now,
        changeFrequency: "daily",
        priority: 0.8,
      })
    );

    const profileRoutes: MetadataRoute.Sitemap = (profilesRes.data ?? []).map(
      (user: { handle: string; created_at?: string }) => ({
        url: `${siteUrl}/u/${user.handle}`,
        lastModified: user.created_at ? new Date(user.created_at) : now,
        changeFrequency: "weekly",
        priority: 0.6,
      })
    );

    return [...staticRoutes, ...projectRoutes, ...profileRoutes];
  } catch {
    return staticRoutes;
  }
}
