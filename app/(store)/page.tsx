import { GameGrid } from "@/components/game-grid";
import { HeroCarousel } from "@/components/hero-carousel";
import { listGames } from "@/lib/cms/games";
import { getHomepageContent } from "@/lib/cms/homepage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [items, homepage] = await Promise.all([listGames(), getHomepageContent()]);

  return (
    <>
      <HeroCarousel slides={homepage.slides} features={homepage.features} />
      <GameGrid items={items} />
    </>
  );
}
