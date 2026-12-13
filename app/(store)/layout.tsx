import { CartProvider } from "@/components/cart-provider";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSiteContactInfo } from "@/lib/cms/contact";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const contact = await getSiteContactInfo();

  return (
    <CartProvider>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[80] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-black"
      >
        ข้ามไปเนื้อหา
      </a>
      <SiteHeader searchPlaceholder={contact.searchPlaceholder} headerLogo={contact.headerLogo} />
      <main id="content">{children}</main>
      <SiteFooter
        footerText={contact.footerText}
        footerLogo={contact.footerLogo}
        lineQrImage={contact.lineQrImage}
        lineUrl={contact.lineUrl}
        lineHandle={contact.lineHandle}
      />
      <MobileTabBar />
    </CartProvider>
  );
}
