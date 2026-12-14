"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { baht } from "@/lib/catalog";

export default function CartPage() {
  const router = useRouter();
  const { items, total, setQty, remove } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const placeOrder = async () => {
    setPlacing(true);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.qty,
            playerName: item.player ?? "",
            openId: item.uid,
          })),
        }),
      });
      const data = (await response.json()) as { order?: { orderNo: string }; error?: string };
      if (!response.ok || !data.order) throw new Error(data.error ?? "สั่งซื้อไม่สำเร็จ");
      router.push(`/cart/success?order=${encodeURIComponent(data.order.orderNo)}`);
    } catch (orderError) {
      setError(orderError instanceof Error ? orderError.message : "สั่งซื้อไม่สำเร็จ");
      setPlacing(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">ตะกร้า</h1>
      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-white/10 bg-ground-2 px-6 py-10 text-center">
          <p className="text-lg font-semibold">ยังไม่มีแพ็กในตะกร้า</p>
          <p className="mt-2 text-sm text-muted">เลือกเกมแล้วใส่แพ็ก ระบบจะจำรายการไว้ในเบราว์เซอร์นี้</p>
          <Link
            href="/topup"
            className="mt-5 inline-flex h-11 items-center rounded-full bg-gradient-to-b from-[#ff4747] to-[#c40d16] px-5 text-sm font-semibold"
          >
            ไปเติมเกม
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={`${item.id}-${item.uid}-${item.player ?? ""}`}
                className="rounded-2xl border border-white/10 bg-ground-2 px-4 py-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">
                      {item.game} · {item.name}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {[item.player, item.uid ? `${item.idLabel || "Open ID"} ${item.uid}` : null].filter(Boolean).join(" · ")}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gold">{baht(item.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id, item.uid, item.player)}
                    className="text-sm text-white/70 underline-offset-4 hover:underline"
                  >
                    ลบ
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="ลดจำนวน"
                    onClick={() => setQty(item.id, item.uid, item.qty - 1, item.player)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    aria-label="เพิ่มจำนวน"
                    onClick={() => setQty(item.id, item.uid, item.qty + 1, item.player)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15"
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between rounded-2xl border border-red-500/40 px-4 py-4">
            <span className="text-sm text-muted">รวมที่ต้องจ่าย</span>
            <span className="text-xl font-bold text-gold">{baht(total)}</span>
          </div>
          {error ? (
            <p className="text-sm text-[#ffb4b6]" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void placeOrder()}
            disabled={placing}
            className="inline-flex h-11 items-center rounded-full bg-gradient-to-b from-[#ff4747] to-[#c40d16] px-5 text-sm font-semibold disabled:opacity-60"
          >
            {placing ? "กำลังสั่งซื้อ..." : "สั่งซื้อ"}
          </button>
        </div>
      )}
    </section>
  );
}
