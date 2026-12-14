"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { baht } from "@/lib/catalog";
import { formatStoredPlayerId, orderIdSummary } from "@/lib/id-field";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";

function formatDate(iso?: string) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
}

export default function OrderDetailClient({ orderNo }: { orderNo: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadOrder = async () => {
      setLoading(true);
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderNo)}`);
      const data = (await response.json()) as { order?: Order; error?: string };
      if (cancelled) return;
      if (response.ok && data.order) {
        setOrder(data.order);
        setError("");
      } else {
        setError(data.error ?? "ไม่พบคำสั่งซื้อ");
      }
      setLoading(false);
    };
    void loadOrder();
    return () => {
      cancelled = true;
    };
  }, [orderNo]);

  const changeStatus = async (status: OrderStatus) => {
    if (!order) return;
    setSaving(true);
    setMessage("");
    setError("");
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.orderNo)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await response.json()) as { order?: Order; error?: string };
    if (response.ok && data.order) {
      setOrder(data.order);
      setMessage("อัปเดตสถานะเรียบร้อยแล้ว");
    } else {
      setError(data.error ?? "อัปเดตสถานะไม่สำเร็จ");
    }
    setSaving(false);
  };

  if (loading) return <p className="text-sm text-gray-500">กำลังโหลด...</p>;

  const idSummary = order ? orderIdSummary(order) : "";

  if (!order) {
    return (
      <div>
        <p className="text-sm text-red">{error || "ไม่พบคำสั่งซื้อ"}</p>
        <Link href="/admin/orders" className="mt-4 inline-block text-sm font-semibold text-red hover:underline">
          ← กลับรายการคำสั่งซื้อ
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/admin/orders" className="text-sm font-semibold text-gray-600 hover:text-red">
        ← กลับรายการคำสั่งซื้อ
      </Link>
      <div className="mt-4 mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">คำสั่งซื้อ {order.orderNo}</h1>
          <p className="mt-1 text-sm text-gray-500">สร้างเมื่อ {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-medium text-gray-700">สถานะ</label>
          <select
            value={order.status}
            disabled={saving}
            onChange={(event) => void changeStatus(event.target.value as OrderStatus)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red disabled:opacity-60"
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {message ? <p className="mb-4 text-sm text-green-600">{message}</p> : null}
      {error ? <p className="mb-4 text-sm text-red">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-base font-bold">ข้อมูลลูกค้า</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-gray-500">ชื่อผู้เล่น</dt>
              <dd className="font-medium">{order.playerName}</dd>
            </div>
            <div>
              <dt className="text-gray-500">รหัสผู้เล่น</dt>
              <dd className="font-medium">{idSummary === "หลายรหัส" ? "ดูในรายการสินค้า" : idSummary || "ไม่ใช้รหัส"}</dd>
            </div>
            <div>
              <dt className="text-gray-500">หมายเหตุ</dt>
              <dd className="whitespace-pre-wrap font-medium">{order.note || "-"}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-base font-bold">การชำระเงิน</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-gray-500">ยอดชำระ</dt>
              <dd className="text-xl font-bold">{baht(order.totalBaht)}</dd>
            </div>
            <div>
              <dt className="text-gray-500">สถานะเงิน</dt>
              <dd className="font-medium">ปิดระบบชำระเงินไว้ ออเดอร์นี้สำเร็จทันทีเพื่อทดสอบรายการ</dd>
            </div>
            <div>
              <dt className="text-gray-500">บันทึกเมื่อ</dt>
              <dd className="font-medium">{formatDate(order.paidAt)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
        <h2 className="border-b border-gray-100 px-6 py-4 text-base font-bold">สินค้า</h2>
        <ul className="divide-y divide-gray-100">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.playerName}-${item.openId}`} className="flex items-center justify-between gap-4 px-6 py-4 text-sm">
              <div>
                <p className="font-medium">
                  {item.gameName} · {item.name}
                </p>
                <p className="text-gray-500">
                  {item.openId
                    ? `${item.playerName} · ${formatStoredPlayerId(item.idFieldLabel, item.openId)}`
                    : item.playerName}
                </p>
                <p className="text-gray-500">
                  {baht(item.priceBaht)} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold">{baht(item.priceBaht * item.quantity)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
