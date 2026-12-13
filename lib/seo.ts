import type { Metadata } from "next";
import { loadSiteContent } from "@/lib/cms/store";
import type { SiteContactInfo } from "@/lib/cms/contact";

export const SITE_SEO_ID = "site-seo";

export type SiteSeoSettings = {
  siteUrl: string;
  title: string;
  titleSuffix: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  og: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    locale: string;
    type: string;
  };
  twitter: {
    card: "summary" | "summary_large_image";
    title: string;
    description: string;
    image: string;
  };
  robots: {
    index: boolean;
    follow: boolean;
  };
  verification: {
    google: string;
    bing: string;
  };
  structuredData: {
    enabled: boolean;
    businessName: string;
    businessType: "Organization" | "LocalBusiness";
    phone: string;
    email: string;
    address: string;
    areaServed: string;
    priceRange: string;
    image: string;
  };
  tracking: {
    googleTagManagerId: string;
    googleAnalyticsId: string;
    googleAdsId: string;
    facebookPixelId: string;
    tiktokPixelId: string;
    customHeadHtml: string;
  };
};

export const defaultSiteSeo: SiteSeoSettings = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  title: "Infinity Topup Center | เติมเกมออนไลน์",
  titleSuffix: "Infinity Topup Center",
  description: "เติมเกมในเครือ Garena เข้าไอดีภายใน 3 นาที ราคาแพ็กไม่บวกเพิ่ม แอดมินดูแล 24 ชั่วโมง",
  keywords: "เติมเกม, RoV, Free Fire, เติมคูปอง, Infinity Topup",
  canonicalPath: "/",
  og: {
    title: "Infinity Topup Center | เติมเกมออนไลน์",
    description: "เติมเกมในเครือ Garena เข้าไอดีภายใน 3 นาที ราคาแพ็กไม่บวกเพิ่ม",
    image: "/banner/banner-hero-garena-fire-warrior.png",
    imageAlt: "Infinity Topup Center บริการเติมเกมออนไลน์",
    locale: "th_TH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Infinity Topup Center | เติมเกมออนไลน์",
    description: "เติมเกมในเครือ Garena เข้าไอดีภายใน 3 นาที ราคาแพ็กไม่บวกเพิ่ม",
    image: "/banner/banner-hero-garena-fire-warrior.png",
  },
  robots: { index: true, follow: true },
  verification: { google: "", bing: "" },
  structuredData: {
    enabled: true,
    businessName: "Infinity Topup Center",
    businessType: "Organization",
    phone: "",
    email: "",
    address: "",
    areaServed: "TH",
    priceRange: "",
    image: "/banner/banner-hero-garena-fire-warrior.png",
  },
  tracking: {
    googleTagManagerId: "",
    googleAnalyticsId: "",
    googleAdsId: "",
    facebookPixelId: "",
    tiktokPixelId: "",
    customHeadHtml: "",
  },
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function flag(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export function normalizeSiteSeo(value: unknown): SiteSeoSettings {
  const source = record(value);
  const og = record(source.og);
  const twitter = record(source.twitter);
  const robots = record(source.robots);
  const verification = record(source.verification);
  const structuredData = record(source.structuredData);
  const tracking = record(source.tracking);
  const card = twitter.card === "summary" ? "summary" : "summary_large_image";
  const businessType = structuredData.businessType === "LocalBusiness" ? "LocalBusiness" : "Organization";

  return {
    siteUrl: text(source.siteUrl, defaultSiteSeo.siteUrl).replace(/\/$/, ""),
    title: text(source.title, defaultSiteSeo.title),
    titleSuffix: text(source.titleSuffix, defaultSiteSeo.titleSuffix),
    description: text(source.description, defaultSiteSeo.description),
    keywords: text(source.keywords, defaultSiteSeo.keywords),
    canonicalPath: text(source.canonicalPath, "/"),
    og: {
      title: text(og.title, defaultSiteSeo.og.title),
      description: text(og.description, defaultSiteSeo.og.description),
      image: text(og.image, defaultSiteSeo.og.image),
      imageAlt: text(og.imageAlt, defaultSiteSeo.og.imageAlt),
      locale: text(og.locale, defaultSiteSeo.og.locale),
      type: text(og.type, defaultSiteSeo.og.type),
    },
    twitter: {
      card,
      title: text(twitter.title, defaultSiteSeo.twitter.title),
      description: text(twitter.description, defaultSiteSeo.twitter.description),
      image: text(twitter.image, defaultSiteSeo.twitter.image),
    },
    robots: {
      index: flag(robots.index, true),
      follow: flag(robots.follow, true),
    },
    verification: {
      google: text(verification.google),
      bing: text(verification.bing),
    },
    structuredData: {
      enabled: flag(structuredData.enabled, true),
      businessName: text(structuredData.businessName, defaultSiteSeo.structuredData.businessName),
      businessType,
      phone: text(structuredData.phone),
      email: text(structuredData.email),
      address: text(structuredData.address),
      areaServed: text(structuredData.areaServed, "TH"),
      priceRange: text(structuredData.priceRange),
      image: text(structuredData.image, defaultSiteSeo.structuredData.image),
    },
    tracking: {
      googleTagManagerId: text(tracking.googleTagManagerId).trim(),
      googleAnalyticsId: text(tracking.googleAnalyticsId).trim(),
      googleAdsId: text(tracking.googleAdsId).trim(),
      facebookPixelId: text(tracking.facebookPixelId).trim(),
      tiktokPixelId: text(tracking.tiktokPixelId).trim(),
      customHeadHtml: text(tracking.customHeadHtml),
    },
  };
}

export function getSiteSeo() {
  return loadSiteContent(SITE_SEO_ID, defaultSiteSeo, normalizeSiteSeo);
}

function absoluteUrl(siteUrl: string, path: string) {
  if (!path) return siteUrl;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildMetadata(seo: SiteSeoSettings): Metadata {
  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(seo.siteUrl);
  } catch {
    metadataBase = undefined;
  }
  const keywords = seo.keywords
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    metadataBase,
    title: {
      default: seo.title,
      template: `%s | ${seo.titleSuffix}`,
    },
    description: seo.description,
    keywords,
    robots: { index: seo.robots.index, follow: seo.robots.follow },
    alternates: { canonical: seo.canonicalPath || "/" },
    openGraph: {
      title: seo.og.title,
      description: seo.og.description,
      url: seo.canonicalPath || "/",
      siteName: seo.titleSuffix,
      locale: seo.og.locale,
      type: "website",
      images: seo.og.image ? [{ url: seo.og.image, alt: seo.og.imageAlt }] : undefined,
    },
    twitter: {
      card: seo.twitter.card,
      title: seo.twitter.title,
      description: seo.twitter.description,
      images: seo.twitter.image ? [seo.twitter.image] : undefined,
    },
    verification: {
      google: seo.verification.google || undefined,
      other: seo.verification.bing ? { "msvalidate.01": seo.verification.bing } : undefined,
    },
  };
}

export type BreadcrumbItem = { name: string; path: string };

export function buildSiteJsonLd(seo: SiteSeoSettings, contact: SiteContactInfo) {
  if (!seo.structuredData.enabled) return null;
  const siteUrl = seo.siteUrl;
  const sameAs = [contact.facebookUrl, contact.lineUrl, contact.instagramUrl, contact.youtubeUrl, contact.tiktokUrl]
    .map((url) => url.trim())
    .filter(Boolean);
  const phone = seo.structuredData.phone || contact.phoneTel;
  const email = seo.structuredData.email || contact.email;
  const business = {
    "@type": seo.structuredData.businessType,
    name: seo.structuredData.businessName || seo.titleSuffix,
    url: siteUrl,
    image: absoluteUrl(siteUrl, seo.structuredData.image),
    telephone: phone || undefined,
    email: email || undefined,
    address: seo.structuredData.address
      ? { "@type": "PostalAddress", streetAddress: seo.structuredData.address, addressCountry: "TH" }
      : undefined,
    areaServed: seo.structuredData.areaServed || undefined,
    priceRange: seo.structuredData.priceRange || undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  };

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: seo.structuredData.businessName || seo.titleSuffix,
      url: siteUrl,
      description: seo.description,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/topup?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    { "@context": "https://schema.org", ...business },
  ];
}

export function buildPageJsonLd(
  seo: SiteSeoSettings,
  page: {
    type: "WebPage" | "ContactPage" | "CollectionPage";
    path: string;
    name: string;
    description?: string;
    breadcrumbs: BreadcrumbItem[];
    itemList?: { name: string; path: string }[];
  },
) {
  if (!seo.structuredData.enabled) return null;
  const siteUrl = seo.siteUrl;
  const pageUrl = absoluteUrl(siteUrl, page.path);
  const graph: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: page.breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absoluteUrl(siteUrl, item.path),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": page.type,
      name: page.name,
      description: page.description,
      url: pageUrl,
    },
  ];

  if (page.itemList && page.itemList.length > 0) {
    graph.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: page.itemList.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(siteUrl, item.path),
      })),
    });
  }

  return graph;
}
