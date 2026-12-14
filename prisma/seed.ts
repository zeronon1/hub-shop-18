import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { games } from "../lib/catalog";
import { ensureDefaultIdField } from "./ensure-id-field";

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

loadEnvFile();

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("12345678", 12);

  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {
      passwordHash,
      displayName: "ผู้ดูแลระบบ",
      isActive: true,
    },
    create: {
      username: "admin",
      passwordHash,
      displayName: "ผู้ดูแลระบบ",
      isActive: true,
    },
  });

  const idFieldId = await ensureDefaultIdField(prisma);

  for (const [index, game] of games.entries()) {
    const category = await prisma.category.upsert({
      where: { slug: game.slug },
      update: {
        label: game.name,
        mark: game.mark,
        publisher: game.publisher,
        unit: game.unit,
        blurb: game.blurb,
        cardImage: game.card,
        bannerImage: game.banner?.src ?? null,
        bannerAlt: game.banner?.alt ?? null,
        sortOrder: index,
        isActive: true,
      },
      create: {
        slug: game.slug,
        label: game.name,
        mark: game.mark,
        publisher: game.publisher,
        unit: game.unit,
        blurb: game.blurb,
        cardImage: game.card,
        bannerImage: game.banner?.src ?? null,
        bannerAlt: game.banner?.alt ?? null,
        sortOrder: index,
        isActive: true,
        idFieldId,
      },
    });

    for (const [packIndex, pack] of game.packs.entries()) {
      const data = {
        name: pack.name,
        amount: pack.amount,
        price: pack.listPrice,
        image: pack.image,
        images: [pack.image],
        categoryId: category.id,
        sortOrder: packIndex,
        isActive: true,
        description: game.blurb,
      };

      await prisma.product.upsert({
        where: { id: pack.id },
        update: data,
        create: {
          id: pack.id,
          ...data,
          salePrice: null,
          stock: 999,
          isNew: false,
          isRecommend: packIndex === 0,
        },
      });
    }
  }

  const { seedPageContent } = await import("./seed-pages");
  await seedPageContent(prisma);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
