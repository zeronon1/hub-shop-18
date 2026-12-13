"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { isProductOnSale } from "@/lib/pricing";

type CategoryRecord = {
  id: string;
  slug: string;
  label: string;
  unit: string;
  cardImage: string | null;
  isActive: boolean;
};

type ProductRecord = {
  id: string;
  name: string;
  amount: number;
  price: number;
  salePrice: number | null;
  image: string;
  stock: number;
  isActive: boolean;
  isNew: boolean;
  isRecommend: boolean;
  category: { id: string; slug: string; label: string };
};

function baht(amount: number) {
  return `${amount.toLocaleString("th-TH")} บาท`;
}

export default function ProductsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get("view") === "all" ? "all" : "categories";
  const selectedCategoryId = view === "categories" ? (searchParams.get("category") ?? "") : "";

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  const loadData = async () => {
    setLoading(true);
    const [productsRes, categoriesRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/categories"),
    ]);

    const productsData = (await productsRes.json()) as { products?: ProductRecord[]; error?: string };
    const categoriesData = (await categoriesRes.json()) as { categories?: CategoryRecord[] };

    if (productsRes.ok) {
      setProducts(
        (productsData.products ?? []).map((product) => ({
          ...product,
          isNew: product.isNew ?? false,
          isRecommend: product.isRecommend ?? false,
          isActive: product.isActive ?? true,
          salePrice: product.salePrice ?? null,
          stock: product.stock ?? 0,
        })),
      );
    } else {
      setError(productsData.error ?? "โหลดสินค้าไม่สำเร็จ");
    }

    setCategories(categoriesData.categories ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const selectedCategory = categories.find((category) => category.id === selectedCategoryId) ?? null;

  const productCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category.id, (counts.get(product.category.id) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter((category) =>
      [category.label, category.slug, category.unit].join(" ").toLowerCase().includes(query),
    );
  }, [categories, search]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        query.length === 0 ||
        product.name.toLowerCase().includes(query) ||
        product.id.toLowerCase().includes(query) ||
        product.category.label.toLowerCase().includes(query);
      const matchesCategory =
        view === "categories"
          ? product.category.id === selectedCategoryId
          : !categoryFilter || product.category.id === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter, view, selectedCategoryId]);

  const openCategories = () => {
    setSearch("");
    router.push("/admin/products");
  };

  const openAll = () => {
    setSearch("");
    router.push("/admin/products?view=all");
  };

  const openCategory = (categoryId: string) => {
    setSearch("");
    router.push(`/admin/products?category=${categoryId}`);
  };

  const patchProduct = async (
    product: ProductRecord,
    body: Partial<Pick<ProductRecord, "isNew" | "isRecommend" | "stock">>,
    rollback: ProductRecord,
  ) => {
    const saveKey = product.id;
    setSavingIds((current) => new Set(current).add(saveKey));
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
    } catch (patchError) {
      setProducts((current) => current.map((item) => (item.id === product.id ? rollback : item)));
      setError(patchError instanceof Error ? patchError.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSavingIds((current) => {
        const next = new Set(current);
        next.delete(saveKey);
        return next;
      });
    }
  };

  const handleToggleFlag = (product: ProductRecord, field: "isNew" | "isRecommend", checked: boolean) => {
    setProducts((current) =>
      current.map((item) => (item.id === product.id ? { ...item, [field]: checked } : item)),
    );
    void patchProduct(product, { [field]: checked }, product);
  };

  const handleStock = (product: ProductRecord, delta: number) => {
    const stock = Math.max(0, product.stock + delta);
    if (stock === product.stock) return;
    setProducts((current) => current.map((item) => (item.id === product.id ? { ...item, stock } : item)));
    void patchProduct(product, { stock }, product);
  };

  const handleDelete = async (product: ProductRecord) => {
    if (!confirm(`ยืนยันการลบแพ็ก "${product.name}"?`)) return;
    const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "ลบไม่สำเร็จ");
      return;
    }
    setMessage("ลบสินค้าเรียบร้อยแล้ว");
    await loadData();
  };

  const showingProducts = view === "all" || Boolean(selectedCategoryId && (loading || selectedCategory));
  const newProductHref = selectedCategory
    ? `/admin/products/new?category=${selectedCategory.id}`
    : "/admin/products/new?from=all";

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">จัดการสินค้า</h1>
          <p className="mt-1 text-sm text-gray-500">
            {selectedCategory
              ? `แพ็กในหมวด ${selectedCategory.label}`
              : "เลือกหมวดหมู่เพื่อดูสินค้า หรือเปิดรายการทั้งหมด"}
          </p>
        </div>
        {showingProducts ? (
          <Link
            href={newProductHref}
            className="inline-flex justify-center rounded-lg bg-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-dark"
          >
            + เพิ่มสินค้า
          </Link>
        ) : null}
      </div>

      <div className="mb-6 flex gap-2 border-b border-gray-200">
        <button
          type="button"
          onClick={openCategories}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${
            view === "categories" ? "border-red text-red" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          ตามหมวดหมู่
        </button>
        <button
          type="button"
          onClick={openAll}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold ${
            view === "all" ? "border-red text-red" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          รายการทั้งหมด
        </button>
      </div>

      {message ? <p className="mb-4 text-sm text-green-600">{message}</p> : null}
      {error ? <p className="mb-4 text-sm text-red">{error}</p> : null}

      {selectedCategory ? (
        <button
          type="button"
          onClick={openCategories}
          className="mb-4 text-sm font-medium text-gray-600 hover:text-red"
        >
          ← หมวดหมู่ทั้งหมด
        </button>
      ) : null}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-gray-700">ค้นหา</label>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={showingProducts ? "ค้นหาชื่อแพ็ก, รหัส หรือเกม..." : "ค้นหาชื่อเกม..."}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red focus:ring-2 focus:ring-red/20"
          />
        </div>
        {view === "all" ? (
          <div className="w-full lg:w-56">
            <label className="mb-1 block text-sm font-medium text-gray-700">หมวดหมู่</label>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red"
            >
              <option value="">ทุกเกม</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {showingProducts ? (
        <ProductTable
          products={filteredProducts}
          loading={loading}
          showCategory={view === "all"}
          editFrom={view === "all" ? "all" : undefined}
          savingIds={savingIds}
          onToggleFlag={handleToggleFlag}
          onStock={handleStock}
          onDelete={handleDelete}
        />
      ) : (
        <CategoryList
          categories={filteredCategories}
          counts={productCounts}
          loading={loading}
          onOpen={openCategory}
        />
      )}

      {!loading && categories.length === 0 ? (
        <p className="mt-4 text-sm text-amber-600">กรุณาเพิ่มหมวดหมู่ก่อนจึงจะสามารถเพิ่มสินค้าได้</p>
      ) : null}
    </div>
  );
}

function CategoryList({
  categories,
  counts,
  loading,
  onOpen,
}: {
  categories: CategoryRecord[];
  counts: Map<string, number>;
  loading: boolean;
  onOpen: (categoryId: string) => void;
}) {
  if (loading) {
    return <p className="text-sm text-gray-500">กำลังโหลด...</p>;
  }

  if (categories.length === 0) {
    return (
      <p className="rounded-xl border border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-500">
        ไม่พบหมวดหมู่
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {categories.map((category) => {
        const thumb = category.cardImage || "";
        const count = counts.get(category.id) ?? 0;
        return (
          <li key={category.id}>
            <button
              type="button"
              onClick={() => onOpen(category.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left transition-colors hover:border-red hover:bg-red-light/40"
            >
              <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                {thumb ? (
                  <Image
                    src={thumb}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized={thumb.startsWith("http")}
                  />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-gray-900">{category.label}</span>
                <span className="mt-1 block text-sm text-gray-500">
                  {category.unit || "ไม่มีหน่วย"} · {count.toLocaleString("th-TH")} รายการ
                </span>
              </span>
              <span
                className={`rounded-full px-2 py-1 text-xs font-medium ${
                  category.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                }`}
              >
                {category.isActive ? "แสดง" : "ปิด"}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ProductTable({
  products,
  loading,
  showCategory,
  editFrom,
  savingIds,
  onToggleFlag,
  onStock,
  onDelete,
}: {
  products: ProductRecord[];
  loading: boolean;
  showCategory: boolean;
  editFrom?: string;
  savingIds: Set<string>;
  onToggleFlag: (product: ProductRecord, field: "isNew" | "isRecommend", checked: boolean) => void;
  onStock: (product: ProductRecord, delta: number) => void;
  onDelete: (product: ProductRecord) => void;
}) {
  const columns = showCategory ? 9 : 8;

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>
            <th className="px-4 py-3 font-medium">รูป</th>
            <th className="px-4 py-3 font-medium">ชื่อสินค้า</th>
            {showCategory ? <th className="px-4 py-3 font-medium">หมวดหมู่</th> : null}
            <th className="px-4 py-3 font-medium text-center">ใหม่</th>
            <th className="px-4 py-3 font-medium text-center">แนะนำ</th>
            <th className="px-4 py-3 font-medium">ราคา</th>
            <th className="px-4 py-3 font-medium">สต็อก</th>
            <th className="px-4 py-3 font-medium">สถานะ</th>
            <th className="px-4 py-3 font-medium">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns} className="px-4 py-8 text-center text-gray-500">
                กำลังโหลด...
              </td>
            </tr>
          ) : products.length === 0 ? (
            <tr>
              <td colSpan={columns} className="px-4 py-8 text-center text-gray-500">
                ไม่พบสินค้า
              </td>
            </tr>
          ) : (
            products.map((product) => {
              const onSale = isProductOnSale(product.price, product.salePrice);
              const busy = savingIds.has(product.id);
              const editHref = editFrom
                ? `/admin/products/${product.id}?from=${editFrom}`
                : `/admin/products/${product.id}`;
              return (
                <tr key={product.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="relative h-14 w-14 overflow-hidden rounded border border-gray-100 bg-gray-50">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-contain p-1"
                        unoptimized={product.image.startsWith("http")}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-gray-400">
                      {product.amount.toLocaleString("th-TH")} · {product.id}
                    </p>
                  </td>
                  {showCategory ? <td className="px-4 py-3">{product.category.label}</td> : null}
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={Boolean(product.isNew)}
                      disabled={busy}
                      onChange={(event) => onToggleFlag(product, "isNew", event.target.checked)}
                      aria-label={`ตั้ง ${product.name} เป็นสินค้าใหม่`}
                      className="h-4 w-4"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={Boolean(product.isRecommend)}
                      disabled={busy}
                      onChange={(event) => onToggleFlag(product, "isRecommend", event.target.checked)}
                      aria-label={`ตั้ง ${product.name} เป็นสินค้าแนะนำ`}
                      className="h-4 w-4"
                    />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {onSale ? (
                      <span>
                        <span className="mr-2 text-gray-400 line-through">{baht(product.price)}</span>
                        <span className="font-semibold text-red">{baht(product.salePrice ?? 0)}</span>
                      </span>
                    ) : (
                      baht(product.price)
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`ลดสต็อก ${product.name}`}
                        disabled={busy || product.stock <= 0}
                        onClick={() => onStock(product, -1)}
                        className="grid h-8 w-8 place-items-center rounded border border-gray-200 disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-10 text-center font-medium">{product.stock}</span>
                      <button
                        type="button"
                        aria-label={`เพิ่มสต็อก ${product.name}`}
                        disabled={busy}
                        onClick={() => onStock(product, 1)}
                        className="grid h-8 w-8 place-items-center rounded border border-gray-200 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        product.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {product.isActive ? "ขาย" : "ปิด"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link href={editHref} className="text-red hover:underline">
                        แก้ไข
                      </Link>
                      <button type="button" onClick={() => onDelete(product)} className="text-gray-500 hover:text-red">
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
  );
}
