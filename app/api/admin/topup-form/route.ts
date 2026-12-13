import { contentRoutes } from "@/lib/admin/content-route";
import { getTopupFormContent, normalizeTopupFormContent, TOPUP_FORM_CONTENT_ID } from "@/lib/cms/topup-form";

export const { GET, PUT } = contentRoutes({
  id: TOPUP_FORM_CONTENT_ID,
  read: getTopupFormContent,
  normalize: normalizeTopupFormContent,
  paths: ["/topup/[slug]"],
});
