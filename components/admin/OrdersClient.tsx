"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { baht } from "@/lib/catalog";
import { orderIdSummary } from "@/lib/id-field";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" });
}

function statusClass(status: OrderStatus) {
  if (status === "paid") return "bg-green-50 text-green-700";
  if (status === "shipped") return "bg-blue-50 text-blue-700";
  if (status === "failed" || status === "cancelled") return "bg-red-light text-red";
  return "bg-amber-50 text-amber-800";
}

export default function OrdersClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadOrders = async () => {
      setLoading(true);
      const query = statusFilter ? `?status=${statusFilter}` : "";
      const response = await fetch(`/api/admin/orders${query}`);
      const data = (await response.json()) as { orders?: Order[]; error?: string };
      if (cancelled) return;
      if (response.ok) {
        setOrders(data.orders ?? []);
        setError("");
      } else {
        setError(data.error ?? "โหลดคำสั่งซื้อไม่สำเร็จ");
      }
      setLoading(false);
    };
    void loadOrders();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter((order) =>
      [order.orderNo, order.playerName, order.openId, order.idFieldLabel, ...order.items.flatMap((item) => [item.playerName, item.openId, item.idFieldLabel, item.gameName, item.name])]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [orders, search]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">จัดการคำสั่งซื้อ</h1>
        <p className="mt-1 text-sm text-gray-500">ดูรายการออเดอร์และอัปเดตสถานะ ระบบชำระเงินยังปิดอยู่ ออเดอร์ใหม่จะถูกบันทึกเป็นสำเร็จทันที</p>
      </div>

      {error ? <p className="mb-4 text-sm text-red">{error}</p> : null}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-gray-700">ค้นหา</label>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="เลขคำสั่งซื้อ, ชื่อผู้เล่น, รหัสไอดี..."
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red focus:ring-2 focus:ring-red/20"
          />
        </div>
        <div className="w-full lg:w-56">
          <label className="mb-1 block text-sm font-medium text-gray-700">สถานะ</label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red"
          >
            <option value="">ทุกสถานะ</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">กำลังโหลด...</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">ยังไม่มีคำสั่งซื้อ</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">คำสั่งซื้อ</th>
                  <th className="px-4 py-3">ลูกค้า</th>
                  <th className="px-4 py-3">ยอดชำระ</th>
                  <th className="px-4 py-3">สถานะ</th>
                  <th className="px-4 py-3">วันที่</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.orderNo} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-900">{order.orderNo}</td>
                    <td className="px-4 py-3">
                      <div>{order.playerName}</div>
                      <div className="text-xs text-gray-500">{orderIdSummary(order) || "ไม่ใช้รหัส"}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{baht(order.totalBaht)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(order.status)}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/orders/${encodeURIComponent(order.orderNo)}`} className="text-sm font-semibold text-red hover:underline">
                        ดูรายละเอียด
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
