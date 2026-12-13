import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Prisma, PrismaClient } from "@prisma/client";

function loadEnvFile() {
  if (process.env.DATABASE_URL) return;
  try {
    const text = readFileSync(resolve(process.cwd(), ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // prisma db seed injects env before this script runs
  }
}

async function upsert(prisma: PrismaClient, id: string, content: unknown) {
  await prisma.siteContent.upsert({
    where: { id },
    create: { id, content: content as Prisma.InputJsonValue },
    update: {},
  });
}

export async function seedPageContent(prisma: PrismaClient) {
  const homepage = await import("../lib/cms/homepage");
  const promotions = await import("../lib/cms/promotions");
  const howTo = await import("../lib/cms/how-to");
  const contact = await import("../lib/cms/contact");
  const seo = await import("../lib/seo");
  const topupForm = await import("../lib/cms/topup-form");

  await upsert(prisma, homepage.HOMEPAGE_CONTENT_ID, homepage.defaultHomepageContent);
  await upsert(prisma, promotions.PROMOTIONS_CONTENT_ID, promotions.defaultPromotionsContent);
  await upsert(prisma, howTo.HOW_TO_CONTENT_ID, howTo.defaultHowToContent);
  await upsert(prisma, contact.SITE_CONTACT_ID, contact.defaultSiteContactInfo);
  await upsert(prisma, contact.CONTACT_PAGE_ID, contact.defaultContactPageContent);
  await upsert(prisma, seo.SITE_SEO_ID, seo.defaultSiteSeo);
  await upsert(prisma, topupForm.TOPUP_FORM_CONTENT_ID, topupForm.defaultTopupFormContent);
  console.log("seeded page content");
}

const direct = process.argv.some((arg) => arg.replace(/\\/g, "/").includes("prisma/seed-pages"));

if (direct) {
  loadEnvFile();
  const prisma = new PrismaClient();
  seedPageContent(prisma)
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error(error);
      await prisma.$disconnect();
      process.exit(1);
    });
}
