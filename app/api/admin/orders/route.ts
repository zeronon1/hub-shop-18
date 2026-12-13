import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isOrderStatus, listOrders } from "@/lib/orders";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = new URL(request.url).searchParams.get("status") ?? "";
  const orders = await listOrders(isOrderStatus(status) ? status : undefined);
  return NextResponse.json({ orders });
}
