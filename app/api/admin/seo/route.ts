import { contentRoutes } from "@/lib/admin/content-route";
import { getSiteSeo, normalizeSiteSeo, SITE_SEO_ID } from "@/lib/seo";

export const { GET, PUT } = contentRoutes({
  id: SITE_SEO_ID,
  read: getSiteSeo,
  normalize: normalizeSiteSeo,
  paths: ["/", "/topup", "/promotions", "/how-to", "/contact", "/cart", "/robots.txt", "/sitemap.xml"],
});
