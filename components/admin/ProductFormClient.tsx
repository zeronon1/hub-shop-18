"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";

type CategoryOption = {
  id: string;
  label: string;
  unit: string;
};

type ProductRecord = {
  id: string;
  name: string;
  amount: number;
  price: number;
  salePrice: number | null;
  image: string;
  images: string[];
  sku: string | null;
  stock: number;
  description: string;
  categoryId: string;
  sortOrder: number;
  isActive: boolean;
  isNew: boolean;
  isRecommend: boolean;
};

const fieldClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red focus:ring-2 focus:ring-red/20";

const emptyForm = {
  name: "",
  amount: "",
  price: "",
  salePrice: "",
  image: "",
  images: [] as string[],
  sku: "",
  stock: "999",
  description: "",
  categoryId: "",
  sortOrder: "0",
  isActive: true,
  isNew: false,
  isRecommend: false,
};

export default function ProductFormClient({
  productId,
  initialCategoryId,
  returnToAll = false,
}: {
  productId?: string;
  initialCategoryId?: string;
  returnToAll?: boolean;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const categoriesRes = await fetch("/api/admin/categories");
      const categoriesData = (await categoriesRes.json()) as { categories?: CategoryOption[] };
      const nextCategories = categoriesData.categories ?? [];
      setCategories(nextCategories);

      if (!productId) {
        const preferred = nextCategories.some((category) => category.id === initialCategoryId)
          ? initialCategoryId
          : nextCategories[0]?.id || "";
        setForm((current) => ({
          ...current,
          categoryId: current.categoryId || preferred || "",
        }));
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`);
      const data = (await response.json()) as { product?: ProductRecord; error?: string };
      if (!response.ok || !data.product) {
        setError(data.error ?? "ไม่พบสินค้า");
        setLoading(false);
        return;
      }

      const product = data.product;
      setForm({
        name: product.name,
        amount: String(product.amount),
        price: String(product.price),
        salePrice: product.salePrice == null ? "" : String(product.salePrice),
        image: product.image,
        images: product.images ?? [],
        sku: product.sku ?? "",
        stock: String(product.stock),
        description: product.description ?? "",
        categoryId: product.categoryId,
        sortOrder: String(product.sortOrder),
        isActive: Boolean(product.isActive),
        isNew: Boolean(product.isNew),
        isRecommend: Boolean(product.isRecommend),
      });
      setLoading(false);
    };

    void load();
  }, [initialCategoryId, productId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name,
      amount: Number(form.amount),
      price: Number(form.price),
      salePrice: form.salePrice.trim() === "" ? null : Number(form.salePrice),
      image: form.image,
      images: form.images,
      sku: form.sku || null,
      stock: Number(form.stock),
      description: form.description,
      categoryId: form.categoryId,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
      isNew: form.isNew,
      isRecommend: form.isRecommend,
    };

    try {
      const response = await fetch(
        productId ? `/api/admin/products/${encodeURIComponent(productId)}` : "/api/admin/products",
        {
          method: productId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      const categoryId = payload.categoryId;
      router.push(
        returnToAll || !categoryId ? "/admin/products?view=all" : `/admin/products?category=${categoryId}`,
      );
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "เกิดข้อผิดพลาด");
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">กำลังโหลด...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{productId ? "แก้ไขสินค้า" : "เพิ่มสินค้า"}</h1>
          <p className="mt-1 text-sm text-gray-500">แพ็กเติมเกม ราคาลดเว้นว่างถ้าไม่ลดราคา</p>
        </div>
        <Link href="/admin/products" className="text-sm text-gray-500 hover:text-red">
          กลับไปรายการ
        </Link>
      </div>

      {error ? <p className="text-sm text-red">{error}</p> : null}

      <div className="grid gap-6 rounded-xl border border-gray-200 bg-white p-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">ชื่อแพ็ก</label>
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={fieldClass}
                placeholder="เช่น 60 เพชร"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">เกม</label>
              <select
                value={form.categoryId}
                onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
                className={fieldClass}
                required
              >
                <option value="">เลือกเกม</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                    {category.unit ? ` · ${category.unit}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">จำนวนหน่วยในเกม</label>
              <input
                type="number"
                min={0}
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">สต็อก</label>
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(event) => setForm({ ...form, stock: event.target.value })}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ราคาปกติ (บาท)</label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ราคาลด (บาท)</label>
              <input
                type="number"
                min={0}
                value={form.salePrice}
                onChange={(event) => setForm({ ...form, salePrice: event.target.value })}
                className={fieldClass}
                placeholder="เว้นว่างถ้าไม่ลด"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">SKU</label>
              <input
                value={form.sku}
                onChange={(event) => setForm({ ...form, sku: event.target.value })}
                className={fieldClass}
              />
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
            <label className="mb-1 block text-sm font-medium">รายละเอียด</label>
            <textarea
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={`${fieldClass} min-h-28`}
            />
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              />
              เปิดขาย
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isNew}
                onChange={(event) => setForm({ ...form, isNew: event.target.checked })}
              />
              สินค้าใหม่
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isRecommend}
                onChange={(event) => setForm({ ...form, isRecommend: event.target.checked })}
              />
              สินค้าแนะนำ
            </label>
          </div>
        </div>
        <div className="space-y-6">
          <ImageUpload
            label="รูปหลัก"
            value={form.image}
            onChange={(image) => setForm({ ...form, image })}
            folder="shop-18/products"
            aspectClass="aspect-[138/90]"
            hint="ขนาดที่พอดี 690×450 พิกเซล"
          />
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <MultiImageUpload
          label="แกลเลอรี"
          values={form.images}
          onChange={(images) => setForm({ ...form, images })}
          folder="shop-18/products/gallery"
          hint="ขนาดที่พอดี 690×450 พิกเซล เท่ากับรูปหลัก"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-dark disabled:opacity-60"
      >
        {saving ? "กำลังบันทึก..." : "บันทึกสินค้า"}
      </button>
    </form>
  );
}
