import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readIdFieldWrite, type IdFieldInput } from "@/lib/admin/id-fields";

const fieldInclude = { _count: { select: { categories: true } } } as const;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const fields = await db.idField.findMany({
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
    include: fieldInclude,
  });

  return NextResponse.json({ fields });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as IdFieldInput;
    const parsed = readIdFieldWrite(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const field = await db.idField.create({
      data: parsed.data,
      include: fieldInclude,
    });

    return NextResponse.json({ field }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
