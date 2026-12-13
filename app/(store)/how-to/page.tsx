import type { Metadata } from "next";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { getHowToContent } from "@/lib/cms/how-to";
import { buildPageJsonLd, getSiteSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getHowToContent();
  return { title: content.title };
}

export default async function HowToPage() {
  const [content, seo] = await Promise.all([getHowToContent(), getSiteSeo()]);

  return (
    <section>
      <h1 className="sr-only">{content.title}</h1>
      <JsonLdScript
        data={buildPageJsonLd(seo, {
          type: "WebPage",
          path: "/how-to",
          name: content.title,
          breadcrumbs: [
            { name: "หน้าแรก", path: "/" },
            { name: content.title, path: "/how-to" },
          ],
        })}
      />
      <div className="flex flex-col">
        {content.images.map((item, index) => (
          // Native img keeps each uploaded picture at its own height.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={item.id} src={item.image} alt={item.alt} className="h-auto w-full" fetchPriority={index === 0 ? "high" : "auto"} />
        ))}
      </div>
    </section>
  );
}
