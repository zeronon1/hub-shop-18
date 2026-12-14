import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidateCatalog } from "@/lib/admin/revalidate-catalog";
import { resolveIdFieldId } from "@/lib/admin/id-fields";
import { slugify } from "@/lib/admin/slug";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function clean(value: string | null | undefined) {
  const text = value?.trim() ?? "";
  return text.length > 0 ? text : null;
}

const categoryInclude = {
  idField: { select: { id: true, label: true, hint: true, isActive: true } },
  _count: { select: { products: true } },
} as const;

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const category = await db.category.findUnique({
    where: { id },
    include: categoryInclude,
  });

  if (!category) {
    return NextResponse.json({ error: "ไม่พบหมวดหมู่" }, { status: 404 });
  }

  return NextResponse.json({ category });
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      label?: string;
      slug?: string;
      mark?: string;
      publisher?: string;
      unit?: string;
      blurb?: string;
      cardImage?: string | null;
      bannerImage?: string | null;
      bannerAlt?: string | null;
      sortOrder?: number;
      isActive?: boolean;
      idFieldId?: string | null;
    };

    const category = await db.category.findUnique({ where: { id } });
    if (!category) {
      return NextResponse.json({ error: "ไม่พบหมวดหมู่" }, { status: 404 });
    }

    const nextSlug = body.slug !== undefined ? slugify(body.slug) : category.slug;
    if (!nextSlug) {
      return NextResponse.json({ error: "กรุณากรอก slug ภาษาอังกฤษ เช่น rov" }, { status: 400 });
    }

    if (nextSlug !== category.slug) {
      const duplicate = await db.category.findUnique({ where: { slug: nextSlug } });
      if (duplicate) {
        return NextResponse.json({ error: "slug นี้มีอยู่แล้ว" }, { status: 409 });
      }
    }

    let idFieldId: string | null | undefined;
    if (body.idFieldId !== undefined) {
      const idField = await resolveIdFieldId(body.idFieldId);
      if ("error" in idField) {
        return NextResponse.json({ error: idField.error }, { status: 400 });
      }
      idFieldId = idField.id;
    }

    const updated = await db.category.update({
      where: { id },
      data: {
        ...(body.label !== undefined ? { label: body.label.trim() } : {}),
        ...(body.slug !== undefined ? { slug: nextSlug } : {}),
        ...(body.mark !== undefined ? { mark: body.mark.trim() } : {}),
        ...(body.publisher !== undefined ? { publisher: body.publisher.trim() } : {}),
        ...(body.unit !== undefined ? { unit: body.unit.trim() } : {}),
        ...(body.blurb !== undefined ? { blurb: body.blurb.trim() } : {}),
        ...(body.cardImage !== undefined ? { cardImage: clean(body.cardImage) } : {}),
        ...(body.bannerImage !== undefined ? { bannerImage: clean(body.bannerImage) } : {}),
        ...(body.bannerAlt !== undefined ? { bannerAlt: clean(body.bannerAlt) } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(idFieldId !== undefined ? { idFieldId } : {}),
      },
      include: categoryInclude,
    });

    revalidateCatalog([category.slug, updated.slug]);
    return NextResponse.json({ category: updated });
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
    const category = await db.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) {
      return NextResponse.json({ error: "ไม่พบหมวดหมู่" }, { status: 404 });
    }

    if (category._count.products > 0) {
      return NextResponse.json(
        { error: "ไม่สามารถลบเกมที่ยังมีแพ็กอยู่ได้ ลบแพ็กก่อน" },
        { status: 400 },
      );
    }

    await db.category.delete({ where: { id } });
    revalidateCatalog([category.slug]);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
