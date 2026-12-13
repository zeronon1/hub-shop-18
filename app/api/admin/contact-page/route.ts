import { contentRoutes } from "@/lib/admin/content-route";
import { CONTACT_PAGE_ID, getContactPageContent, normalizeContactPageContent } from "@/lib/cms/contact";

export const { GET, PUT } = contentRoutes({
  id: CONTACT_PAGE_ID,
  read: getContactPageContent,
  normalize: normalizeContactPageContent,
  paths: ["/contact"],
});
