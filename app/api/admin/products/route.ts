import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { resolveProductPricing } from "@/lib/admin/product-pricing";
import { revalidateCatalog } from "@/lib/admin/revalidate-catalog";

function generateProductId() {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `p-${Date.now().toString(36)}-${suffix}`;
}

function normalizeProduct<T extends { isNew: boolean; isRecommend: boolean; isActive: boolean; salePrice: number | null }>(
  product: T,
) {
  return {
    ...product,
    isNew: product.isNew ?? false,
    isRecommend: product.isRecommend ?? false,
    isActive: product.isActive ?? true,
    salePrice: product.salePrice ?? null,
  };
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await db.product.findMany({
    include: { category: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ products: products.map(normalizeProduct) });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      amount?: number;
      price?: number;
      salePrice?: number | null;
      image?: string;
      images?: string[];
      sku?: string | null;
      stock?: number;
      description?: string;
      categoryId?: string;
      sortOrder?: number;
      isActive?: boolean;
      isNew?: boolean;
      isRecommend?: boolean;
    };

    const name = body.name?.trim();
    const image = body.image?.trim();
    const categoryId = body.categoryId;

    if (!name || !image || !categoryId) {
      return NextResponse.json({ error: "กรุณากรอกชื่อแพ็ก รูปภาพ และเกม" }, { status: 400 });
    }

    const amount = Math.round(body.amount ?? 0);
    if (!Number.isFinite(amount) || amount < 0) {
      return NextResponse.json({ error: "จำนวนหน่วยในเกมไม่ถูกต้อง" }, { status: 400 });
    }

    const category = await db.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return NextResponse.json({ error: "ไม่พบเกม" }, { status: 400 });
    }

    const id = body.id?.trim() || generateProductId();
    const duplicate = await db.product.findUnique({ where: { id } });
    if (duplicate) {
      return NextResponse.json({ error: "รหัสแพ็กนี้มีอยู่แล้ว" }, { status: 409 });
    }

    const filteredImages = (body.images ?? []).filter((item) => Boolean(item));
    const images = filteredImages.length > 0 ? filteredImages : [image];
    const listPrice = Math.round(body.price ?? 0);
    if (!Number.isFinite(listPrice) || listPrice < 0) {
      return NextResponse.json({ error: "ราคาไม่ถูกต้อง" }, { status: 400 });
    }

    const pricing = resolveProductPricing(listPrice, body.salePrice);
    if ("error" in pricing) return pricing.error;

    const stock = Math.max(0, Math.round(body.stock ?? 0));

    const product = await db.product.create({
      data: {
        id,
        name,
        amount,
        price: pricing.price,
        salePrice: pricing.salePrice,
        image,
        images,
        sku: body.sku?.trim() || null,
        stock,
        description: body.description?.trim() || "",
        categoryId,
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
        isNew: body.isNew ?? false,
        isRecommend: body.isRecommend ?? false,
      },
      include: { category: true },
    });

    revalidateCatalog([category.slug]);
    return NextResponse.json({ product: normalizeProduct(product) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
