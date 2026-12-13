import Image from "next/image";
import Link from "next/link";
import type { Game } from "@/lib/catalog";

export function GameGrid({
  items,
  note,
}: {
  items: readonly Game[];
  note?: string;
}) {
  return (
    <section className="relative overflow-hidden px-3 pt-6 pb-6 sm:px-5 sm:pt-8" aria-label="รายการเกม">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-red-700/40 to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-red-700/40 to-transparent sm:w-16" />
      {note ? <p className="relative mx-auto mb-4 max-w-[1560px] text-sm text-muted">{note}</p> : null}
      {items.length === 0 ? (
        <p className="relative mx-auto max-w-[1560px] rounded-2xl border border-white/10 bg-black/40 px-5 py-8 text-sm text-muted">
          ไม่พบเกมที่ตรงกับคำค้นนี้ ลองคำว่า RoV หรือ Free Fire
        </p>
      ) : (
        <ul className="relative mx-auto grid max-w-[1560px] grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-5">
        {items.map((game) => (
          <li key={game.slug}>
            <Link
              href={`/topup/${game.slug}`}
              aria-label={`เติมเกม ${game.name}`}
              className="block transition duration-300 hover:-translate-y-0.5 hover:brightness-110"
            >
              <Image
                src={game.card}
                alt=""
                width={1536}
                height={1024}
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw"
                className="h-auto w-full"
              />
            </Link>
          </li>
        ))}
        </ul>
      )}
    </section>
  );
}
