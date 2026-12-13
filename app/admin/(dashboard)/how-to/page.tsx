import BannerPageEditor from "@/components/admin/BannerPageEditor";

export default function AdminHowToPage() {
  return (
    <BannerPageEditor
      title="วิธีเติมเกม"
      description="ใส่ได้หลายรูป เรียงต่อกันจากบนลงล่าง"
      endpoint="/api/admin/how-to"
      folder="shop-18/pages"
    />
  );
}
