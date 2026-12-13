import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { resolveProductPricing } from "@/lib/admin/product-pricing";
import { revalidateCatalog } from "@/lib/admin/revalidate-catalog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const product = await db.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) {
    return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
  }

  return NextResponse.json({ product: normalizeProduct(product) });
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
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

    const existing = await db.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
    }

    let nextCategorySlug = existing.category.slug;
    if (body.categoryId) {
      const category = await db.category.findUnique({ where: { id: body.categoryId } });
      if (!category) {
        return NextResponse.json({ error: "ไม่พบเกม" }, { status: 400 });
      }
      nextCategorySlug = category.slug;
    }

    const image = body.image !== undefined ? body.image.trim() : existing.image;
    if (!image) {
      return NextResponse.json({ error: "กรุณาใส่รูปแพ็ก" }, { status: 400 });
    }

    const images =
      body.images !== undefined
        ? body.images.filter(Boolean).length > 0
          ? body.images.filter(Boolean)
          : [image]
        : existing.images;

    const nextPrice = body.price !== undefined ? Math.round(body.price) : existing.price;
    const nextSalePrice = body.salePrice !== undefined ? body.salePrice : existing.salePrice;
    const pricing = resolveProductPricing(nextPrice, nextSalePrice);
    if ("error" in pricing) return pricing.error;

    const nextAmount = body.amount !== undefined ? Math.round(body.amount) : existing.amount;
    if (!Number.isFinite(nextAmount) || nextAmount < 0) {
      return NextResponse.json({ error: "จำนวนหน่วยในเกมไม่ถูกต้อง" }, { status: 400 });
    }

    const nextStock = body.stock !== undefined ? Math.max(0, Math.round(body.stock)) : existing.stock;

    const product = await db.product.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.amount !== undefined ? { amount: nextAmount } : {}),
        price: pricing.price,
        salePrice: pricing.salePrice,
        ...(body.image !== undefined ? { image } : {}),
        ...(body.images !== undefined ? { images } : {}),
        ...(body.sku !== undefined ? { sku: body.sku?.trim() || null } : {}),
        ...(body.stock !== undefined ? { stock: nextStock } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.isNew !== undefined ? { isNew: body.isNew } : {}),
        ...(body.isRecommend !== undefined ? { isRecommend: body.isRecommend } : {}),
      },
      include: { category: true },
    });

    revalidateCatalog([existing.category.slug, nextCategorySlug]);
    return NextResponse.json({ product: normalizeProduct(product) });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const product = await db.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
    }

    await db.product.delete({ where: { id } });
    revalidateCatalog([product.category.slug]);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
