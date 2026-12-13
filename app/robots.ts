import type { MetadataRoute } from "next";
import { getSiteSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSiteSeo();
  return {
    rules: {
      userAgent: "*",
      allow: seo.robots.index ? "/" : undefined,
      disallow: seo.robots.index ? undefined : "/",
    },
    sitemap: `${seo.siteUrl}/sitemap.xml`,
    host: seo.siteUrl,
  };
}
