import type { MetadataRoute } from "next";
import { PUBLIC_CHALLENGES } from "@/lib/challenges";
import { sitePath } from "@/lib/config";

const LAST_MODIFIED = "2026-12-15";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: sitePath("/"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: sitePath("/challenges"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: sitePath("/curriculum"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: sitePath("/interview"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: sitePath("/guides"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: sitePath("/about"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: sitePath("/faq"),
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const challengeRoutes: MetadataRoute.Sitemap = PUBLIC_CHALLENGES.map(
    (challenge) => ({
      url: sitePath(`/challenges/${challenge.slug}`),
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.75,
    }),
  );

  return [...staticRoutes, ...challengeRoutes];
}
