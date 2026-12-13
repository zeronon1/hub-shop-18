import ProductFormClient from "@/components/admin/ProductFormClient";

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; from?: string }>;
}) {
  const { category, from } = await searchParams;
  return <ProductFormClient initialCategoryId={category} returnToAll={from === "all"} />;
}
