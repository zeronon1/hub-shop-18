import { Chakra_Petch, Inter, Noto_Sans_Thai } from "next/font/google";
import { CustomHeadHtml } from "@/components/seo/custom-head-html";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { TrackingNoscript, TrackingScripts } from "@/components/seo/tracking-scripts";
import { getSiteContactInfo } from "@/lib/cms/contact";
import { buildMetadata, buildSiteJsonLd, getSiteSeo } from "@/lib/seo";
import "./globals.css";

const display = Chakra_Petch({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildMetadata(await getSiteSeo());
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [seo, contact] = await Promise.all([getSiteSeo(), getSiteContactInfo()]);

  return (
    <html lang="th" className={`${display.variable} ${inter.variable} ${notoSansThai.variable}`}>
      <body className="overflow-x-clip bg-ground font-sans text-ink antialiased">
        <TrackingScripts tracking={seo.tracking} />
        <TrackingNoscript tracking={seo.tracking} />
        <CustomHeadHtml html={seo.tracking.customHeadHtml} />
        <JsonLdScript data={buildSiteJsonLd(seo, contact)} />
        {children}
      </body>
    </html>
  );
}
