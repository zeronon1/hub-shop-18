"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { UiIcon } from "@/components/ui-icon";
import { useCart } from "@/components/cart-provider";
import { nav } from "@/lib/catalog";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  searchPlaceholder,
  headerLogo,
}: {
  searchPlaceholder: string;
  headerLogo: string;
}) {
  const pathname = usePathname();
  const { count } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-black shadow-[0_10px_28px_rgba(0,0,0,0.55)]">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[340px] overflow-hidden">
        <div className="absolute top-1/2 -left-16 h-8 w-[340px] -translate-y-1/2 -rotate-6 bg-gradient-to-r from-[#ff1a22] via-[#ff2d35]/80 to-transparent blur-md" />
        <div className="absolute top-1/2 -left-8 h-2 w-[260px] -translate-y-1/2 -rotate-3 bg-gradient-to-r from-white via-[#ff5a60] to-transparent opacity-80 blur-[1px]" />
      </div>

      <div className="relative mx-auto flex h-[84px] max-w-[1280px] items-center px-3 sm:px-5">
        <Logo imageSrc={headerLogo} />

        <nav className="ml-2 hidden h-full min-w-0 flex-1 items-center md:flex lg:ml-4" aria-label="หลัก">
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-center text-[11px] leading-none font-medium text-white lg:text-xs"
              >
                <span className="relative isolate flex flex-col items-center gap-1 px-2 py-1">
                  {active ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -inset-x-3 -top-3 -bottom-1 -z-10"
                      style={{
                        background:
                          "linear-gradient(to top, #ff2028 0%, #c40c14 18%, #3a0608 50%, #000 78%)",
                        WebkitMaskImage:
                          "linear-gradient(to top, transparent 0%, #000 16%, #000 100%), linear-gradient(to right, transparent 0%, #000 22%, #000 78%, transparent 100%)",
                        maskImage:
                          "linear-gradient(to top, transparent 0%, #000 16%, #000 100%), linear-gradient(to right, transparent 0%, #000 22%, #000 78%, transparent 100%)",
                        WebkitMaskComposite: "source-in",
                        maskComposite: "intersect",
                      }}
                    />
                  ) : null}
                  <span className="grid h-10 w-11 place-items-center">
                    <UiIcon name={item.icon} className="h-6 w-6" />
                  </span>
                  <span className="whitespace-nowrap">{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-3 flex shrink-0 items-center gap-3 sm:ml-5 lg:ml-8">
          <span aria-hidden className="hidden h-14 w-px shrink-0 bg-white/75 md:block" />
          <form action="/topup" className="relative hidden w-44 md:block lg:w-64 xl:w-[19.5rem]">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2">
              <UiIcon name="search" className="h-[18px] w-[18px]" />
            </span>
            <input
              type="search"
              name="q"
              placeholder={searchPlaceholder}
              className="h-11 w-full rounded-full border border-[#a3a3a3] bg-black pr-4 pl-10 text-sm text-white outline-none placeholder:text-white/55 focus:border-white"
            />
          </form>

          <button
            type="button"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full md:hidden"
            aria-expanded={searchOpen}
            aria-label={searchOpen ? "ปิดช่องค้นหา" : "เปิดช่องค้นหา"}
            onClick={() => setSearchOpen((open) => !open)}
          >
            <UiIcon name="search" className="h-5 w-5" />
          </button>

          <Link
            href="/cart"
            className="relative grid h-11 w-11 shrink-0 place-items-center"
            aria-label={`ตะกร้า ${count} รายการ`}
          >
            <UiIcon name="cart" className="h-7 w-7" />
            <span className="absolute top-0.5 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#ff2028] px-1 text-[10px] leading-none font-bold text-white shadow-[0_0_8px_rgba(255,32,40,0.85)]">
              {count > 99 ? "99" : count}
            </span>
          </Link>
        </div>
      </div>

      {searchOpen ? (
        <form action="/topup" className="relative border-t border-white/10 px-3 py-3 md:hidden">
          <label className="sr-only" htmlFor="mobile-search">
            ค้นหาเกม หรือแพ็กเกจ
          </label>
          <input
            id="mobile-search"
            type="search"
            name="q"
            autoFocus
            placeholder={searchPlaceholder}
            className="h-11 w-full rounded-full border border-[#ff2a32] bg-black/80 px-4 text-sm text-white placeholder:text-white/40"
          />
        </form>
      ) : null}
    </header>
  );
}
