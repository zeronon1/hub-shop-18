import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackPicker } from "@/components/pack-picker";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { getGame } from "@/lib/cms/games";
import { getTopupFormContent } from "@/lib/cms/topup-form";
import { buildPageJsonLd, getSiteSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  return { title: game ? `เติม ${game.name}` : "ไม่พบเกม" };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [game, seo, topupForm] = await Promise.all([getGame(slug), getSiteSeo(), getTopupFormContent()]);
  if (!game) notFound();

  return (
    <section className="relative overflow-hidden">
      <JsonLdScript
        data={buildPageJsonLd(seo, {
          type: "WebPage",
          path: `/topup/${game.slug}`,
          name: `เติม ${game.name}`,
          description: game.blurb,
          breadcrumbs: [
            { name: "หน้าแรก", path: "/" },
            { name: "เติมเกม", path: "/topup" },
            { name: game.name, path: `/topup/${game.slug}` },
          ],
        })}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-8 -left-16 h-[540px] w-40 bg-red-700/45 blur-3xl" />
        <div className="absolute top-16 -right-16 h-[540px] w-40 bg-red-700/40 blur-3xl" />
        <div className="absolute top-0 left-1/3 h-28 w-80 bg-red-600/25 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-[1180px] px-3 py-5 sm:px-5 sm:py-8">
        {game.banner ? (
          // Native img keeps the uploaded banner's own aspect ratio.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={game.banner.src} alt={game.banner.alt} className="mb-4 h-auto w-full rounded-2xl" />
        ) : null}
        <PackPicker key={game.slug} game={game} openIdHint={topupForm.openIdHint} />
      </div>
    </section>
  );
}
