import { Suspense } from "react";
import ProductsClient from "@/components/admin/ProductsClient";

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">กำลังโหลด...</p>}>
      <ProductsClient />
    </Suspense>
  );
}
