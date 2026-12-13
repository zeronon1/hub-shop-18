import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getOrder, isOrderStatus, updateOrderStatus } from "@/lib/orders";

type RouteContext = { params: Promise<{ orderNo: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderNo } = await context.params;
  const order = await getOrder(decodeURIComponent(orderNo));
  if (!order) return NextResponse.json({ error: "ไม่พบคำสั่งซื้อ" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderNo } = await context.params;
  const body = (await request.json()) as { status?: string };
  if (!body.status || !isOrderStatus(body.status)) {
    return NextResponse.json({ error: "สถานะไม่ถูกต้อง" }, { status: 400 });
  }

  const order = await updateOrderStatus(decodeURIComponent(orderNo), body.status);
  if (!order) return NextResponse.json({ error: "ไม่พบคำสั่งซื้อ" }, { status: 404 });
  return NextResponse.json({ order });
}
