import type { Metadata } from "next";
import { GameGrid } from "@/components/game-grid";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { listGames } from "@/lib/cms/games";
import { buildPageJsonLd, getSiteSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "เติมเกม",
};

export default async function TopupPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();
  const [games, seo] = await Promise.all([listGames(), getSiteSeo()]);
  const list = games.filter((game) => {
    if (!query) return true;
    const haystack = [game.name, game.publisher, game.unit, game.blurb, ...game.packs.map((pack) => pack.name)]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  return (
    <>
      <JsonLdScript
        data={buildPageJsonLd(seo, {
          type: "CollectionPage",
          path: "/topup",
          name: "เติมเกม",
          breadcrumbs: [
            { name: "หน้าแรก", path: "/" },
            { name: "เติมเกม", path: "/topup" },
          ],
          itemList: games.map((game) => ({ name: game.name, path: `/topup/${game.slug}` })),
        })}
      />
      <GameGrid
        items={list}
        note={query ? `ผลค้นหา “${q.trim()}” พบ ${list.length} เกม` : undefined}
      />
    </>
  );
}
