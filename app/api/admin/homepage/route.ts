import { contentRoutes } from "@/lib/admin/content-route";
import { getHomepageContent, HOMEPAGE_CONTENT_ID, normalizeHomepageContent } from "@/lib/cms/homepage";

export const { GET, PUT } = contentRoutes({
  id: HOMEPAGE_CONTENT_ID,
  read: getHomepageContent,
  normalize: normalizeHomepageContent,
  paths: ["/"],
});
