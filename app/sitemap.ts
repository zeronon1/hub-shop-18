import type { MetadataRoute } from "next";
import { listGames } from "@/lib/cms/games";
import { getSiteSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seo = await getSiteSeo();
  const games = await listGames();
  const paths = ["/", "/topup", "/promotions", "/how-to", "/contact", ...games.map((game) => `/topup/${game.slug}`)];

  return paths.map((path) => ({
    url: `${seo.siteUrl}${path}`,
    lastModified: new Date(),
  }));
}
