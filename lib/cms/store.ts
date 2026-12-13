import { unstable_noStore as noStore } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function loadSiteContent<T>(
  id: string,
  fallback: T,
  normalize: (value: unknown) => T,
): Promise<T> {
  noStore();
  try {
    const row = await db.siteContent.findUnique({ where: { id } });
    if (!row) return fallback;
    return normalize(row.content);
  } catch {
    return fallback;
  }
}

export async function saveSiteContent(id: string, content: unknown) {
  const json = content as Prisma.InputJsonValue;
  await db.siteContent.upsert({
    where: { id },
    update: { content: json },
    create: { id, content: json },
  });
}
