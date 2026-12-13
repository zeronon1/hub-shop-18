import { loadSiteContent } from "@/lib/cms/store";
import { normalizePageImages, type PageImage } from "@/lib/cms/promotions";

export const HOW_TO_CONTENT_ID = "how-to";

export type HowToContent = {
  title: string;
  images: PageImage[];
};

const defaultImage: PageImage = {
  id: "how-1",
  image: "/how-to/how-to-banner-four-steps-infinity.png",
  alt: "วิธีการเติมเกม เติมง่ายเพียง 4 ขั้นตอน เลือกเกม เลือกแพ็กเกจ กรอกข้อมูล ชำระเงิน เติมเกมกับ Infinity",
};

export const defaultHowToContent: HowToContent = {
  title: "วิธีเติมเกม",
  images: [defaultImage],
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeHowToContent(value: unknown): HowToContent {
  const source = value && typeof value === "object" ? (value as Partial<HowToContent>) : {};
  return {
    title: text(source.title) || defaultHowToContent.title,
    images: normalizePageImages(value, defaultHowToContent.images),
  };
}

export function getHowToContent() {
  return loadSiteContent(HOW_TO_CONTENT_ID, defaultHowToContent, normalizeHowToContent);
}
