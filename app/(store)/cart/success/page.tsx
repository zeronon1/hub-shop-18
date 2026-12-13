import Link from "next/link";
import { ClearCart } from "@/components/clear-cart";

export const dynamic = "force-dynamic";

export default async function CartSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;

  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <ClearCart />
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-[#12351c] text-[#3dff86]">
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4.5 12.75 10.5 18.75 19.5 6.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold">สั่งซื้อสำเร็จ</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        ระบบชำระเงินยังปิดอยู่ รายการนี้ถูกบันทึกเป็นสำเร็จทันทีเพื่อทดสอบรายการออเดอร์
      </p>
      {order ? (
        <p className="mt-4 text-sm font-semibold">
          หมายเลขคำสั่งซื้อ <span className="text-gold">{order}</span>
        </p>
      ) : null}
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/topup"
          className="inline-flex h-11 items-center rounded-full bg-gradient-to-b from-[#ff4747] to-[#c40d16] px-5 text-sm font-semibold"
        >
          เติมเกมต่อ
        </Link>
        <Link href="/" className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-sm font-semibold">
          กลับหน้าแรก
        </Link>
      </div>
    </section>
  );
}
