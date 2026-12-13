import ProductFormClient from "@/components/admin/ProductFormClient";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
};

export default async function EditProductPage({ params, searchParams }: EditProductPageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  return <ProductFormClient productId={id} returnToAll={from === "all"} />;
}
