import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidateCatalog } from "@/lib/admin/revalidate-catalog";
import { resolveIdFieldId } from "@/lib/admin/id-fields";
import { slugify } from "@/lib/admin/slug";

function clean(value: string | null | undefined) {
  const text = value?.trim() ?? "";
  return text.length > 0 ? text : null;
}

const categoryInclude = {
  idField: { select: { id: true, label: true, hint: true, isActive: true } },
  _count: { select: { products: true } },
} as const;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    include: categoryInclude,
  });

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

    const label = body.label?.trim();
    if (!label) {
      return NextResponse.json({ error: "กรุณากรอกชื่อเกม" }, { status: 400 });
    }

    const slug = slugify(body.slug?.trim() || label);
    if (!slug) {
      return NextResponse.json({ error: "กรุณากรอก slug ภาษาอังกฤษ เช่น rov" }, { status: 400 });
    }

    const existing = await db.category.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: "slug นี้มีอยู่แล้ว" }, { status: 409 });
    }

    const idField = await resolveIdFieldId(body.idFieldId ?? null);
    if ("error" in idField) {
      return NextResponse.json({ error: idField.error }, { status: 400 });
    }

    const category = await db.category.create({
      data: {
        label,
        slug,
        mark: body.mark?.trim() || label,
        publisher: body.publisher?.trim() || "",
        unit: body.unit?.trim() || "",
        blurb: body.blurb?.trim() || "",
        cardImage: clean(body.cardImage),
        bannerImage: clean(body.bannerImage),
        bannerAlt: clean(body.bannerAlt),
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
        idFieldId: idField.id,
      },
      include: categoryInclude,
    });

    revalidateCatalog([slug]);
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
