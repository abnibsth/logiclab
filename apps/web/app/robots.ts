import type { MetadataRoute } from "next";
import { sitePath } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/app/",
        "/admin/",
        "/onboarding",
        "/login",
        "/register",
        "/api/",
      ],
    },
    sitemap: sitePath("/sitemap.xml"),
  };
}
