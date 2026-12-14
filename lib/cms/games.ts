import { unstable_noStore as noStore } from "next/cache";
import { db } from "@/lib/db";
import { defaultPackImage, findGame, games, type Game, type Pack } from "@/lib/catalog";
import { toPlayerIdField } from "@/lib/id-field";
import { getProductEffectivePrice, isProductOnSale } from "@/lib/pricing";

type ProductRow = {
  id: string;
  name: string;
  amount: number;
  price: number;
  salePrice: number | null;
  image: string;
  sortOrder: number;
};

type CategoryRow = {
  slug: string;
  label: string;
  mark: string;
  publisher: string;
  unit: string;
  blurb: string;
  cardImage: string | null;
  bannerImage: string | null;
  bannerAlt: string | null;
  isActive: boolean;
  idField: {
    label: string;
    hint: string;
    placeholder: string;
    kind: string;
    minLength: number;
    maxLength: number;
    isActive: boolean;
  } | null;
  products: ProductRow[];
};

function mapPack(product: ProductRow, unit: string): Pack {
  const onSale = isProductOnSale(product.price, product.salePrice);
  return {
    id: product.id,
    name: product.name || `${product.amount.toLocaleString("th-TH")} ${unit}`,
    amount: product.amount,
    price: getProductEffectivePrice(product.price, product.salePrice),
    listPrice: product.price,
    salePrice: onSale ? product.salePrice : null,
    image: product.image || defaultPackImage,
  };
}

function mapGame(row: CategoryRow): Game {
  const bannerSrc = row.bannerImage?.trim();
  return {
    slug: row.slug,
    name: row.label,
    mark: row.mark || row.label,
    publisher: row.publisher,
    unit: row.unit || "หน่วย",
    blurb: row.blurb,
    image: row.cardImage || defaultPackImage,
    card: row.cardImage || defaultPackImage,
    banner: bannerSrc
      ? {
          src: bannerSrc,
          width: 2192,
          height: 257,
          alt: row.bannerAlt || `เติม${row.label}`,
        }
      : undefined,
    idField: toPlayerIdField(row.idField),
    packs: row.products.map((product) => mapPack(product, row.unit)),
  };
}

const productOrder = [{ sortOrder: "asc" as const }, { amount: "asc" as const }, { name: "asc" as const }];

export async function listGames() {
  noStore();

  try {
    const rows = await db.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
      include: {
        idField: true,
        products: {
          where: { isActive: true },
          orderBy: productOrder,
        },
      },
    });

    if (rows.length === 0) return games;
    return rows.map(mapGame);
  } catch {
    return games;
  }
}

export async function getGame(slug: string) {
  noStore();

  try {
    const total = await db.category.count();
    if (total === 0) return findGame(slug) ?? null;

    const row = await db.category.findUnique({
      where: { slug },
      include: {
        idField: true,
        products: {
          where: { isActive: true },
          orderBy: productOrder,
        },
      },
    });

    if (!row || !row.isActive) return null;
    return mapGame(row);
  } catch {
    return findGame(slug) ?? null;
  }
}
