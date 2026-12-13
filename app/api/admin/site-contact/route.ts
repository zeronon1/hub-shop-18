import { contentRoutes } from "@/lib/admin/content-route";
import { getSiteContactInfo, normalizeSiteContactInfo, SITE_CONTACT_ID } from "@/lib/cms/contact";

const paths = ["/", "/topup", "/promotions", "/how-to", "/contact", "/cart"];

export const { GET, PUT } = contentRoutes({
  id: SITE_CONTACT_ID,
  read: getSiteContactInfo,
  normalize: normalizeSiteContactInfo,
  paths,
});
