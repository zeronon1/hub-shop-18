import BannerPageEditor from "@/components/admin/BannerPageEditor";

export default function AdminPromotionsPage() {
  return (
    <BannerPageEditor
      title="โปรโมชั่น"
      description="ใส่ได้หลายรูป เรียงต่อกันจากบนลงล่าง"
      endpoint="/api/admin/promotions"
      folder="shop-18/pages"
    />
  );
}
