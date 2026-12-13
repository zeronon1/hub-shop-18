import { loadSiteContent } from "@/lib/cms/store";

export const PROMOTIONS_CONTENT_ID = "promotions";

export type PageImage = {
  id: string;
  image: string;
  alt: string;
};

export type PromotionsContent = {
  title: string;
  images: PageImage[];
};

const defaultImage: PageImage = {
  id: "promo-1",
  image: "/promotions/promotions-banner-infinity-monthly-spaylater-credit.png",
  alt: "โปรโมชันประจำเดือน Infinity Topup Center เติมเกมสุดคุ้ม จ่ายสะดวกกว่าเดิม ไม่บวกค่าคูปองเพิ่ม เติมผ่าน SpayLater และบัตรเครดิต",
};

export const defaultPromotionsContent: PromotionsContent = {
  title: "โปรโมชั่น",
  images: [defaultImage],
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

export function normalizePageImages(value: unknown, fallback: PageImage[]): PageImage[] {
  const source = value && typeof value === "object" ? (value as { images?: unknown; image?: unknown; alt?: unknown }) : {};

  if (Array.isArray(source.images)) {
    return source.images
      .map((item, index) => {
        const row = item && typeof item === "object" ? (item as Partial<PageImage>) : {};
        return {
          id: text(row.id) || `image-${index + 1}`,
          image: text(row.image),
          alt: text(row.alt),
        };
      })
      .filter((item) => item.image);
  }

  const legacyImage = text(source.image);
  if (legacyImage) {
    return [{ id: fallback[0]?.id || "image-1", image: legacyImage, alt: text(source.alt, fallback[0]?.alt ?? "") }];
  }

  return fallback;
}

export function normalizePromotionsContent(value: unknown): PromotionsContent {
  const source = value && typeof value === "object" ? (value as Partial<PromotionsContent>) : {};
  return {
    title: text(source.title) || defaultPromotionsContent.title,
    images: normalizePageImages(value, defaultPromotionsContent.images),
  };
}

export function getPromotionsContent() {
  return loadSiteContent(PROMOTIONS_CONTENT_ID, defaultPromotionsContent, normalizePromotionsContent);
}
