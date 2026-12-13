import { contentRoutes } from "@/lib/admin/content-route";
import { getPromotionsContent, normalizePromotionsContent, PROMOTIONS_CONTENT_ID } from "@/lib/cms/promotions";

export const { GET, PUT } = contentRoutes({
  id: PROMOTIONS_CONTENT_ID,
  read: getPromotionsContent,
  normalize: normalizePromotionsContent,
  paths: ["/promotions"],
});
