import { contentRoutes } from "@/lib/admin/content-route";
import { getHowToContent, HOW_TO_CONTENT_ID, normalizeHowToContent } from "@/lib/cms/how-to";

export const { GET, PUT } = contentRoutes({
  id: HOW_TO_CONTENT_ID,
  read: getHowToContent,
  normalize: normalizeHowToContent,
  paths: ["/how-to"],
});
