import { loadSiteContent } from "@/lib/cms/store";

export const TOPUP_FORM_CONTENT_ID = "topup-form";

export type TopupFormContent = {
  openIdHint: string;
};

export const defaultOpenIdHint = "เปิดโปรไฟล์ในเกม แล้วคัดลอก Open ID หรือ UID ที่เป็นตัวเลข";

export const defaultTopupFormContent: TopupFormContent = {
  openIdHint: defaultOpenIdHint,
};

function text(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function normalizeTopupFormContent(value: unknown): TopupFormContent {
  const source = value && typeof value === "object" ? (value as Partial<TopupFormContent>) : {};
  return {
    openIdHint: text(source.openIdHint, defaultOpenIdHint),
  };
}

export function getTopupFormContent() {
  return loadSiteContent(TOPUP_FORM_CONTENT_ID, defaultTopupFormContent, normalizeTopupFormContent);
}
