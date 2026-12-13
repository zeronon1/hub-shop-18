import { loadSiteContent } from "@/lib/cms/store";

export const SITE_CONTACT_ID = "contact-info";
export const CONTACT_PAGE_ID = "contact";

export type SiteContactInfo = {
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  lineHandle: string;
  lineUrl: string;
  lineQrImage: string;
  facebookHandle: string;
  facebookUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  youtubeHandle: string;
  youtubeUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  headerLogo: string;
  footerLogo: string;
  footerText: string;
  searchPlaceholder: string;
};

export type ContactPageContent = {
  heroImage: string;
  title: string;
  brand: string;
  body: string;
  hoursLabel: string;
  badge: string;
};

export const defaultSiteContactInfo: SiteContactInfo = {
  phoneDisplay: "02-000-0000",
  phoneTel: "020000000",
  email: "support@infinitytopup.center",
  lineHandle: "LINE",
  lineUrl: "https://line.me/",
  lineQrImage: "",
  facebookHandle: "Facebook",
  facebookUrl: "https://www.facebook.com/",
  instagramHandle: "",
  instagramUrl: "",
  youtubeHandle: "",
  youtubeUrl: "",
  tiktokHandle: "",
  tiktokUrl: "",
  headerLogo: "",
  footerLogo: "",
  footerText:
    "Infinity Topup Center เติมเกมในเครือ Garena ราคาบนแพ็กคือราคาที่จ่าย ไม่บวกค่าธรรมเนียม เข้าไอดีภายใน 3 นาทีหลังยืนยันยอด",
  searchPlaceholder: "ค้นหาเกม หรือแพ็กเกจ...",
};

export const defaultContactPageContent: ContactPageContent = {
  heroImage: "/contact/contact-hero-fire-warrior-red-streaks.png",
  title: "ติดต่อเรา",
  brand: "INFINITY TOPUP CENTER",
  body: "สอบถาม เติมเกม แจ้งปัญหา\nหรือขอความช่วยเหลือ\nทีมแอดมินพร้อมดูแลคุณ",
  hoursLabel: "ตลอด 24 ชั่วโมง",
  badge: "24",
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function normalizeSiteContactInfo(value: unknown): SiteContactInfo {
  const source = value && typeof value === "object" ? (value as Partial<SiteContactInfo>) : {};
  return {
    phoneDisplay: text(source.phoneDisplay, defaultSiteContactInfo.phoneDisplay),
    phoneTel: text(source.phoneTel, defaultSiteContactInfo.phoneTel),
    email: text(source.email, defaultSiteContactInfo.email),
    lineHandle: text(source.lineHandle, defaultSiteContactInfo.lineHandle),
    lineUrl: text(source.lineUrl),
    lineQrImage: text(source.lineQrImage),
    facebookHandle: text(source.facebookHandle, defaultSiteContactInfo.facebookHandle),
    facebookUrl: text(source.facebookUrl),
    instagramHandle: text(source.instagramHandle),
    instagramUrl: text(source.instagramUrl),
    youtubeHandle: text(source.youtubeHandle),
    youtubeUrl: text(source.youtubeUrl),
    tiktokHandle: text(source.tiktokHandle),
    tiktokUrl: text(source.tiktokUrl),
    headerLogo: text(source.headerLogo),
    footerLogo: text(source.footerLogo),
    footerText: text(source.footerText, defaultSiteContactInfo.footerText),
    searchPlaceholder: text(source.searchPlaceholder, defaultSiteContactInfo.searchPlaceholder),
  };
}

export function normalizeContactPageContent(value: unknown): ContactPageContent {
  const source = value && typeof value === "object" ? (value as Partial<ContactPageContent>) : {};
  return {
    heroImage: text(source.heroImage, defaultContactPageContent.heroImage),
    title: text(source.title, defaultContactPageContent.title),
    brand: text(source.brand, defaultContactPageContent.brand),
    body: text(source.body, defaultContactPageContent.body),
    hoursLabel: text(source.hoursLabel, defaultContactPageContent.hoursLabel),
    badge: text(source.badge, defaultContactPageContent.badge),
  };
}

export function getSiteContactInfo() {
  return loadSiteContent(SITE_CONTACT_ID, defaultSiteContactInfo, normalizeSiteContactInfo);
}

export function getContactPageContent() {
  return loadSiteContent(CONTACT_PAGE_ID, defaultContactPageContent, normalizeContactPageContent);
}
