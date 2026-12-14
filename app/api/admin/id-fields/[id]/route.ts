import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { revalidateCatalog } from "@/lib/admin/revalidate-catalog";
import { readIdFieldWrite, type IdFieldInput } from "@/lib/admin/id-fields";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const fieldInclude = { _count: { select: { categories: true } } } as const;

async function revalidateFieldGames(id: string) {
  const categories = await db.category.findMany({
    where: { idFieldId: id },
    select: { slug: true },
  });
  revalidateCatalog(categories.map((category) => category.slug));
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const existing = await db.idField.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบช่องกรอกไอดี" }, { status: 404 });
    }

    const body = (await request.json()) as IdFieldInput;
    const parsed = readIdFieldWrite(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const field = await db.idField.update({
      where: { id },
      data: parsed.data,
      include: fieldInclude,
    });

    await revalidateFieldGames(id);
    return NextResponse.json({ field });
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
    const existing = await db.idField.findUnique({
      where: { id },
      include: { _count: { select: { categories: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบช่องกรอกไอดี" }, { status: 404 });
    }
    if (existing._count.categories > 0) {
      return NextResponse.json(
        { error: `มี ${existing._count.categories} เกมใช้ช่องนี้อยู่ เปลี่ยนเกมเหล่านั้นก่อนลบ` },
        { status: 400 },
      );
    }

    await db.idField.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
