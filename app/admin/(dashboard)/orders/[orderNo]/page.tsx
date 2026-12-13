import OrderDetailClient from "@/components/admin/OrderDetailClient";

export default async function OrderDetailPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  return <OrderDetailClient orderNo={decodeURIComponent(orderNo)} />;
}
