import Link from "next/link";
import { Logo } from "@/components/logo";
import { nav } from "@/lib/catalog";

export function SiteFooter({
  footerText,
  footerLogo,
  lineQrImage = "",
  lineUrl = "",
  lineHandle = "LINE",
}: {
  footerText: string;
  footerLogo: string;
  lineQrImage?: string;
  lineUrl?: string;
  lineHandle?: string;
}) {
  return (
    <footer className="mt-8 border-t border-white/10 pb-24 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.2fr_1fr]">
        <div>
          <Logo imageSrc={footerLogo} />
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">{footerText}</p>
          {lineQrImage ? (
            <a href={lineUrl || undefined} target={lineUrl ? "_blank" : undefined} rel="noreferrer" className="mt-4 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lineQrImage} alt={lineHandle || "LINE"} className="h-28 w-28 rounded-lg bg-white p-1" />
            </a>
          ) : null}
        </div>
        <div>
          <p className="text-sm font-semibold text-gold">เมนู</p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cart" className="text-white/80 hover:text-white">
                ตะกร้า
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
