"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";

type IdFieldOption = {
  id: string;
  label: string;
  hint: string;
  isActive: boolean;
};

type CategoryRecord = {
  id: string;
  slug: string;
  label: string;
  mark: string;
  publisher: string;
  unit: string;
  blurb: string;
  cardImage: string | null;
  bannerImage: string | null;
  bannerAlt: string | null;
  sortOrder: number;
  isActive: boolean;
  idFieldId: string | null;
  idField?: { id: string; label: string; hint: string; isActive: boolean } | null;
  _count?: { products: number };
};

type FormState = {
  label: string;
  slug: string;
  mark: string;
  publisher: string;
  unit: string;
  blurb: string;
  cardImage: string;
  bannerImage: string;
  bannerAlt: string;
  sortOrder: string;
  isActive: boolean;
  idFieldId: string;
};

const emptyForm: FormState = {
  label: "",
  slug: "",
  mark: "",
  publisher: "",
  unit: "",
  blurb: "",
  cardImage: "",
  bannerImage: "",
  bannerAlt: "",
  sortOrder: "0",
  isActive: true,
  idFieldId: "",
};

const fieldClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-red focus:ring-2 focus:ring-red/20";

function toForm(category: CategoryRecord): FormState {
  return {
    label: category.label,
    slug: category.slug,
    mark: category.mark,
    publisher: category.publisher,
    unit: category.unit,
    blurb: category.blurb,
    cardImage: category.cardImage ?? "",
    bannerImage: category.bannerImage ?? "",
    bannerAlt: category.bannerAlt ?? "",
    sortOrder: String(category.sortOrder),
    isActive: category.isActive,
    idFieldId: category.idFieldId ?? "",
  };
}

function defaultFieldId(fields: IdFieldOption[]) {
  return fields.find((field) => field.isActive && field.label === "Open ID")?.id ?? "";
}

export default function CategoriesClient() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [idFields, setIdFields] = useState<IdFieldOption[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    const [categoryResponse, fieldResponse] = await Promise.all([
      fetch("/api/admin/categories"),
      fetch("/api/admin/id-fields"),
    ]);
    const data = (await categoryResponse.json()) as { categories?: CategoryRecord[]; error?: string };
    const fieldData = (await fieldResponse.json()) as { fields?: IdFieldOption[]; error?: string };
    if (categoryResponse.ok) setCategories(data.categories ?? []);
    else setError(data.error ?? "โหลดหมวดหมู่ไม่สำเร็จ");
    if (fieldResponse.ok) setIdFields(fieldData.fields ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      label: form.label,
      slug: form.slug,
      mark: form.mark,
      publisher: form.publisher,
      unit: form.unit,
      blurb: form.blurb,
      cardImage: form.cardImage || null,
      bannerImage: form.bannerImage || null,
      bannerAlt: form.bannerAlt || null,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
      idFieldId: form.idFieldId || null,
    };

    try {
      const isCreate = mode === "create";
      const response = await fetch(
        isCreate ? "/api/admin/categories" : `/api/admin/categories/${editingId}`,
        {
          method: isCreate ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      setMessage(isCreate ? "เพิ่มเกมเรียบร้อยแล้ว" : "อัปเดตเกมเรียบร้อยแล้ว");
      setMode(null);
      setEditingId(null);
      setForm(emptyForm);
      await loadCategories();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: CategoryRecord) => {
    if (!confirm(`ยืนยันการลบเกม "${category.label}"?`)) return;
    const response = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "ลบไม่สำเร็จ");
      return;
    }
    setMessage("ลบเกมเรียบร้อยแล้ว");
    await loadCategories();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">จัดการหมวดหมู่</h1>
          <p className="mt-1 text-sm text-gray-500">
            แต่ละหมวดหมู่คือหนึ่งเกม เลือกช่องกรอกไอดีได้หนึ่งแบบ หรือไม่แสดงช่องนั้น
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMode("create");
            setEditingId(null);
            setForm({ ...emptyForm, idFieldId: defaultFieldId(idFields) });
            setError("");
            setMessage("");
          }}
          className="rounded-lg bg-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-dark"
        >
          + เพิ่มเกม
        </button>
      </div>

      {message ? <p className="mb-4 text-sm text-green-600">{message}</p> : null}
      {error ? <p className="mb-4 text-sm text-red">{error}</p> : null}

      {mode ? (
        <form onSubmit={handleSubmit} className="mb-8 space-y-5 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">{mode === "create" ? "เพิ่มเกม" : "แก้ไขเกม"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">ชื่อเกม</label>
              <input
                value={form.label}
                onChange={(event) => setForm({ ...form, label: event.target.value })}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Slug</label>
              <input
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                className={fieldClass}
                placeholder="rov"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ชื่อย่อ</label>
              <input
                value={form.mark}
                onChange={(event) => setForm({ ...form, mark: event.target.value })}
                className={fieldClass}
                placeholder="ROV"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ผู้ให้บริการ</label>
              <input
                value={form.publisher}
                onChange={(event) => setForm({ ...form, publisher: event.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">หน่วยในเกม</label>
              <input
                value={form.unit}
                onChange={(event) => setForm({ ...form, unit: event.target.value })}
                className={fieldClass}
                placeholder="คูปอง, เพชร, UC"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">ช่องกรอกไอดี</label>
              <select
                value={form.idFieldId}
                onChange={(event) => setForm({ ...form, idFieldId: event.target.value })}
                className={fieldClass}
              >
                <option value="">ไม่แสดง</option>
                {idFields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.label}
                    {field.isActive ? "" : " (ปิดใช้งาน)"}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {idFields.find((field) => field.id === form.idFieldId)?.hint ||
                  "ลูกค้าจะไม่เห็นช่องกรอกรหัสในเกมนี้"}
              </p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ลำดับ</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
                className={fieldClass}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">คำโปรย</label>
            <textarea
              value={form.blurb}
              onChange={(event) => setForm({ ...form, blurb: event.target.value })}
              className={`${fieldClass} min-h-24`}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">คำอธิบายแบนเนอร์</label>
            <input
              value={form.bannerAlt}
              onChange={(event) => setForm({ ...form, bannerAlt: event.target.value })}
              className={fieldClass}
            />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <ImageUpload
              label="รูปการ์ดหน้าแรก"
              value={form.cardImage}
              onChange={(cardImage) => setForm({ ...form, cardImage })}
              folder="shop-18/categories"
              aspectClass="aspect-[3/2]"
              hint="ขนาดที่พอดี 1536×1024 พิกเซล ใช้บนหน้ารายการเกม"
            />
            <ImageUpload
              label="แบนเนอร์หน้าเติม"
              value={form.bannerImage}
              onChange={(bannerImage) => setForm({ ...form, bannerImage })}
              folder="shop-18/categories"
              aspectClass="aspect-[2192/257]"
              hint="ขนาดที่พอดี 2192×257 พิกเซล แถบบนหน้าเติมเกม"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
            />
            แสดงบนเว็บ
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-red px-4 py-2 text-sm font-semibold text-white hover:bg-red-dark disabled:opacity-60"
            >
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode(null);
                setForm(emptyForm);
              }}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3 font-medium">รูป</th>
              <th className="px-4 py-3 font-medium">เกม</th>
              <th className="px-4 py-3 font-medium">หน่วย</th>
              <th className="px-4 py-3 font-medium">ช่องไอดี</th>
              <th className="px-4 py-3 font-medium">แพ็ก</th>
              <th className="px-4 py-3 font-medium">สถานะ</th>
              <th className="px-4 py-3 font-medium">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  กำลังโหลด...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  ยังไม่มีหมวดหมู่
                </td>
              </tr>
            ) : (
              categories.map((category) => {
                const thumb = category.cardImage || "";
                return (
                  <tr key={category.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <div className="relative h-14 w-20 overflow-hidden rounded border border-gray-100 bg-gray-50">
                        {thumb ? (
                          <Image
                            src={thumb}
                            alt=""
                            fill
                            className="object-cover"
                            unoptimized={thumb.startsWith("http")}
                          />
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{category.label}</p>
                      <p className="text-xs text-gray-400">{category.slug}</p>
                    </td>
                    <td className="px-4 py-3">{category.unit || "-"}</td>
                    <td className="px-4 py-3">{category.idField?.label || "ไม่แสดง"}</td>
                    <td className="px-4 py-3">{category._count?.products ?? 0}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          category.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {category.isActive ? "แสดง" : "ปิด"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setMode("edit");
                            setEditingId(category.id);
                            setForm(toForm(category));
                            setError("");
                            setMessage("");
                          }}
                          className="text-red hover:underline"
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(category)}
                          className="text-gray-500 hover:text-red"
                        >
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
