import type { Metadata } from "next";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa";
import { SiLine } from "react-icons/si";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { getContactPageContent, getSiteContactInfo } from "@/lib/cms/contact";
import { buildPageJsonLd, getSiteSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContactPageContent();
  return { title: page.title };
}

export default async function ContactPage() {
  const [page, info, seo] = await Promise.all([getContactPageContent(), getSiteContactInfo(), getSiteSeo()]);
  const lines = page.body.split("\n");

  return (
    <section className="relative isolate min-h-[calc(100dvh-5.25rem)] overflow-hidden">
      <JsonLdScript
        data={buildPageJsonLd(seo, {
          type: "ContactPage",
          path: "/contact",
          name: page.title,
          description: page.body.replace(/\n/g, " "),
          breadcrumbs: [
            { name: "หน้าแรก", path: "/" },
            { name: page.title, path: "/contact" },
          ],
        })}
      />
      {page.heroImage ? (
        <Image
          src={page.heroImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[28%_center] xl:object-left"
          unoptimized={page.heroImage.startsWith("http")}
        />
      ) : null}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/15 lg:bg-[linear-gradient(90deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.02)_36%,rgba(0,0,0,0.42)_58%,rgba(0,0,0,0.62)_100%)]"
      />

      <div className="relative flex min-h-[calc(100dvh-5.25rem)] flex-col px-3 pt-6 pb-[5.75rem] sm:px-6 md:pb-6 lg:px-8">
        <div className="flex flex-1 items-end lg:items-center lg:justify-end">
          <div className="w-full max-w-[22rem] sm:max-w-[28rem] lg:mr-[3vw] lg:max-w-[34rem]">
            <div className="flex flex-col items-center">
              <img
                src="/icons/icon-feature-headset-neon.png"
                alt=""
                width={360}
                height={353}
                className="pointer-events-none h-[4.25rem] w-[4.25rem] sm:h-20 sm:w-20 lg:h-24 lg:w-24"
              />
              <h1
                id="contact-title"
                className="-mt-2 text-center text-[2.7rem] leading-none font-bold tracking-wide text-white italic sm:-mt-3 sm:text-6xl lg:text-7xl xl:text-8xl [text-shadow:0_0_14px_rgba(255,36,48,0.95),0_0_36px_rgba(255,0,24,0.6)]"
              >
                {page.title}
              </h1>
            </div>

            <p className="mt-3 bg-gradient-to-b from-[#ff454c] via-[#e10f18] to-[#9d0810] py-1.5 text-center text-sm font-bold tracking-[0.18em] text-white italic shadow-[0_0_22px_rgba(255,28,40,0.6)] sm:mt-4 sm:py-2 sm:text-xl sm:tracking-[0.26em]">
              {page.brand}
            </p>

            <p className="mt-4 text-center text-[0.95rem] leading-7 font-medium text-white sm:mt-5 sm:text-xl sm:leading-9 [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]">
              {lines.map((line, index) => (
                <span key={`${line}-${index}`}>
                  {index > 0 ? <br /> : null}
                  {line}
                </span>
              ))}
            </p>

            <div className="relative mx-auto mt-5 w-fit sm:mt-6">
              <p className="rounded-full border-2 border-[#ff2d35] bg-black/55 py-2 pr-[4.4rem] pl-5 text-sm font-bold text-white shadow-[0_0_16px_rgba(255,40,48,0.75),inset_0_0_14px_rgba(255,40,48,0.22)] sm:py-2.5 sm:pr-[5.2rem] sm:pl-7 sm:text-xl">
                {page.hoursLabel}
              </p>
              <HoursBadge badge={page.badge} />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6 sm:gap-4" role="group" aria-label="ช่องทางติดต่อ">
              {info.facebookUrl ? (
                <a
                  href={info.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={info.facebookHandle || "Facebook"}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-[#1877F2] text-white shadow-[0_0_14px_rgba(24,119,242,0.45)] transition hover:brightness-110 sm:h-14 sm:w-14"
                >
                  <FaFacebookF className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                </a>
              ) : null}
              {info.lineUrl ? (
                <a
                  href={info.lineUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={info.lineHandle || "LINE"}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-[#06C755] text-white shadow-[0_0_14px_rgba(6,199,85,0.4)] transition hover:brightness-110 sm:h-14 sm:w-14"
                >
                  <SiLine className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden />
                </a>
              ) : null}
              {info.instagramUrl ? (
                <a
                  href={info.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={info.instagramHandle || "Instagram"}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-[#E1306C] text-white shadow-[0_0_14px_rgba(225,48,108,0.4)] transition hover:brightness-110 sm:h-14 sm:w-14"
                >
                  <FaInstagram className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                </a>
              ) : null}
              {info.youtubeUrl ? (
                <a
                  href={info.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={info.youtubeHandle || "YouTube"}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-[#FF0000] text-white shadow-[0_0_14px_rgba(255,0,0,0.4)] transition hover:brightness-110 sm:h-14 sm:w-14"
                >
                  <FaYoutube className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                </a>
              ) : null}
              {info.tiktokUrl ? (
                <a
                  href={info.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={info.tiktokHandle || "TikTok"}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-black text-white shadow-[0_0_14px_rgba(255,255,255,0.25)] transition hover:brightness-110 sm:h-14 sm:w-14"
                >
                  <FaTiktok className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                </a>
              ) : null}
              {info.email ? (
                <a
                  href={`mailto:${info.email}`}
                  aria-label={`ส่งอีเมลถึง ${info.email}`}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-b from-[#ff3d44] to-[#d10e16] text-white shadow-[0_0_14px_rgba(255,30,40,0.55)] transition hover:brightness-110 sm:h-14 sm:w-14"
                >
                  <MailMark />
                </a>
              ) : null}
              {info.phoneTel ? (
                <a
                  href={`tel:${info.phoneTel}`}
                  aria-label={`โทร ${info.phoneDisplay || info.phoneTel}`}
                  className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#ff2d35] bg-black/50 text-white shadow-[0_0_14px_rgba(255,40,48,0.45)] transition hover:bg-[#ff2d35]/15 sm:h-14 sm:w-14"
                >
                  <PhoneMark />
                </a>
              ) : null}
            </div>
            {info.lineQrImage ? (
              <a href={info.lineUrl || undefined} target={info.lineUrl ? "_blank" : undefined} rel="noreferrer" className="mx-auto mt-5 block w-fit">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={info.lineQrImage} alt={info.lineHandle || "LINE"} className="h-28 w-28 rounded-lg bg-white p-1" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function HoursBadge({ badge }: { badge: string }) {
  const numeric = /^\d+$/.test(badge.trim());
  return (
    <span className="absolute top-1/2 -right-2 grid h-[4.5rem] w-[4.5rem] -translate-y-1/2 place-items-center sm:-right-3 sm:h-[5.25rem] sm:w-[5.25rem]">
      <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full drop-shadow-[0_0_6px_rgba(255,40,48,0.95)]" aria-hidden>
        <g fill="none" stroke="#ff2d35" strokeWidth="3.1" strokeLinecap="round">
          <path d="M29.4 69.13 A 31 31 0 0 1 34.62 9.47" />
          <path d="M50.6 10.87 A 31 31 0 0 1 45.38 70.53" />
        </g>
        <g fill="#ff2d35">
          <path d="M28.39 14.48 L 35.65 9.29 L 27.06 6.89 Z" />
          <path d="M51.61 65.52 L 44.35 70.71 L 52.94 73.11 Z" />
        </g>
      </svg>
      <span className="relative text-[1.55rem] leading-none font-bold text-white italic drop-shadow-[0_0_8px_rgba(255,40,48,0.9)] sm:text-[1.85rem]">
        {numeric ? (
          <>
            {badge.trim()}
            <span className="text-[0.68em]">h</span>
          </>
        ) : (
          badge
        )}
      </span>
    </span>
  );
}

function MailMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M4 7.5 12 13l8-5.5" strokeLinejoin="round" />
    </svg>
  );
}

function PhoneMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden fill="currentColor">
      <path d="M7.1 3.4h2.1c.4 0 .8.3.8.7l.5 2.5a.9.9 0 0 1-.4.9L8.6 8.7a12.2 12.2 0 0 0 6.7 6.7l1.2-1.5a.9.9 0 0 1 .9-.4l2.5.5c.4.1.7.4.7.8v2.1a1.6 1.6 0 0 1-1.7 1.6A16.2 16.2 0 0 1 5.5 5.1a1.6 1.6 0 0 1 1.6-1.7z" />
    </svg>
  );
}
