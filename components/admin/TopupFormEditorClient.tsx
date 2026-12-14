"use client";

import Link from "next/link";

export default function TopupFormEditorClient() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">หน้าเติมเกม</h1>
        <p className="mt-1 text-sm text-gray-500">ช่องกรอกรหัสตั้งแยกตามเกม ไม่ใช้คำอธิบายชุดเดียวทั้งร้านอีกต่อไป</p>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm leading-6 text-gray-700">
        <p>สร้างแบบช่องที่เมนูช่องกรอกไอดี ใส่ชื่อช่องกับรายละเอียด แล้วไปเลือกหนึ่งแบบในแต่ละเกม หรือเลือกไม่แสดง</p>
        <Link href="/admin/id-fields" className="mt-4 inline-flex font-semibold text-red hover:underline">
          ไปที่ช่องกรอกไอดี
        </Link>
      </div>
    </div>
  );
}
