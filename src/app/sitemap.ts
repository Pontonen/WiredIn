import type { MetadataRoute } from "next";
import { SEED_STATE } from "@/data/seed";
import { getSiteUrl } from "@/lib/supabase/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/utforska",
    "/projekt",
    "/projekt/ny",
    "/villkor",
    "/integritet",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "hourly" : "daily",
    priority: route === "" ? 1 : 0.7,
  }));

  const projectRoutes: MetadataRoute.Sitemap = SEED_STATE.projects.map(
    (project) => ({
      url: `${siteUrl}/projekt/${project.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  const profileRoutes: MetadataRoute.Sitemap = SEED_STATE.users.map((user) => ({
    url: `${siteUrl}/u/${user.handle}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...projectRoutes, ...profileRoutes];
}
