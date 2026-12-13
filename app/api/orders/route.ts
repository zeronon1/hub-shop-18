import { NextResponse } from "next/server";
import { createTestOrder, type CheckoutLine } from "@/lib/orders";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { items?: CheckoutLine[] };
    const order = await createTestOrder(body.items ?? []);
    return NextResponse.json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : "สั่งซื้อไม่สำเร็จ";
    const status = message.includes("คงเหลือ") || message.includes("กรอก") || message.includes("ไม่มี") || message.includes("ไม่พบ") || message.includes("ไม่ถูกต้อง") || message.includes("Open ID")
      ? 400
      : 500;
    if (status === 500) console.error("Failed to create order:", error);
    return NextResponse.json({ error: status === 500 ? "สั่งซื้อไม่สำเร็จ" : message }, { status });
  }
}
