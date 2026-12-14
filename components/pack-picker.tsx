"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { UiIcon } from "@/components/ui-icon";
import { bahtMark, type Game } from "@/lib/catalog";
import { playerIdError } from "@/lib/id-field";

function PackArt({ src, large = false }: { src: string; large?: boolean }) {
  return (
    <Image
      src={src}
      alt=""
      width={320}
      height={240}
      className={
        large
          ? "h-14 w-[4.75rem] object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)] sm:h-16 sm:w-[5.25rem]"
          : "h-11 w-14 object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
      }
    />
  );
}

function StepNo({ n }: { n: number }) {
  return (
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#ff1e26] text-sm font-bold text-white shadow-[0_0_12px_rgba(255,30,38,0.75)]">
      {n}
    </span>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
      <circle cx="12" cy="8" r="3.1" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5.5 19.2c1.2-3 3.5-4.4 6.5-4.4s5.3 1.4 6.5 4.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function GamepadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
      <path
        d="M7.2 9.2h9.6a4.2 4.2 0 0 1 4.1 5l-.7 2.4a2.4 2.4 0 0 1-3.3 1.5L15 17H9l-1.9 1.1a2.4 2.4 0 0 1-3.3-1.5l-.7-2.4a4.2 4.2 0 0 1 4.1-5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M8.2 12.2v2.6M6.9 13.5h2.6M15.6 12.6h.1M17.6 14.2h.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const panel =
  "rounded-2xl border border-[#ff2d36]/75 bg-[#070709]/92 shadow-[0_0_28px_rgba(255,20,32,0.16),inset_0_0_48px_rgba(90,0,12,0.28)]";

const fieldClass =
  "h-11 w-full rounded-lg border border-white/12 bg-black/75 pr-3 pl-10 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#ff2d36]";

export function PackPicker({ game }: { game: Game }) {
  const router = useRouter();
  const { add } = useCart();
  const [packId, setPackId] = useState(game.packs.at(-1)?.id ?? "");
  const [qty, setQty] = useState(1);
  const [player, setPlayer] = useState("");
  const [uid, setUid] = useState("");
  const [message, setMessage] = useState("");
  const field = game.idField;
  const selected = game.packs.find((pack) => pack.id === packId) ?? null;
  const line = selected ? selected.price * qty : 0;
  const discount = selected ? Math.max(0, selected.listPrice - selected.price) * qty : 0;

  return (
    <form
      className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.72fr)_minmax(300px,0.82fr)]"
      onSubmit={(event) => {
        event.preventDefault();
        if (!selected) {
          setMessage("เลือกแพ็กเกจก่อนยืนยันการสั่งซื้อ");
          return;
        }
        const name = player.trim();
        if (name.length < 2) {
          setMessage("กรอกชื่อผู้เล่นอย่างน้อย 2 ตัวอักษร");
          return;
        }
        const openId = field ? uid.trim() : "";
        if (field) {
          const problem = playerIdError(openId, field);
          if (problem) {
            setMessage(problem);
            return;
          }
        }
        add({
          id: selected.id,
          game: game.name,
          slug: game.slug,
          name: selected.name,
          price: selected.price,
          player: name,
          uid: openId,
          idLabel: field?.label ?? "",
          qty,
        });
        router.push("/cart");
      }}
    >
      <section className={`${panel} p-3 sm:p-4`}>
        <div className="flex items-start gap-3 px-1 pb-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#ff1e26] shadow-[0_0_14px_rgba(255,30,38,0.75)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              <path
                fill="#fff"
                d="M6.2 6.5h11.6A2.2 2.2 0 0 1 20 8.7v1.5a1.7 1.7 0 0 0 0 3.2v1.9a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 15.3v-1.9a1.7 1.7 0 0 0 0-3.2V8.7a2.2 2.2 0 0 1 2.2-2.2Z"
              />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold sm:text-xl">
                เลือกแพ็กเกจ
                <span className="sr-only"> {game.name}</span>
              </h1>
              <span className="rounded-full border border-[#ff2d36]/70 bg-black/60 px-3 py-1 text-xs font-bold">
                {game.name}
              </span>
            </div>
            <p className="mt-1 text-xs text-white/55 sm:text-sm">เลือกได้ครั้งละ 1 แพ็กเกจ ต่อ 1 ชุดข้อมูลลูกค้า</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1.5 sm:grid-cols-4 sm:gap-3.5">
          {game.packs.map((pack) => {
            const active = pack.id === selected?.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => {
                  setPackId(pack.id);
                  setMessage("");
                }}
                aria-pressed={active}
                className={`relative flex min-h-[158px] flex-col items-center justify-between rounded-2xl border-2 px-2 pt-3 pb-3 sm:min-h-[176px] ${
                  active
                    ? "z-10 border-[#ff2430] bg-[radial-gradient(circle_at_50%_24%,#7a1822_0%,#22060c_52%,#070407_100%)] shadow-[0_0_0_4px_rgba(255,36,48,0.55),0_0_28px_rgba(255,24,36,0.95),inset_0_0_26px_rgba(255,48,56,0.4)]"
                    : "border-[#5c1218] bg-[radial-gradient(circle_at_50%_18%,#16080c_0%,#070607_72%)] shadow-none"
                }`}
              >
                {active ? (
                  <span className="absolute -top-2.5 -right-2.5 grid h-7 w-7 place-items-center rounded-full border-2 border-[#3a0008] bg-[#ff1a22] shadow-[0_0_14px_rgba(255,26,34,1)]">
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                      <path
                        d="M3.2 8.3 6.4 11.5 12.8 4.7"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                ) : null}
                <PackArt src={pack.image} large />
                <span className="text-center text-sm font-bold tracking-tight sm:text-[15px]">{pack.name}</span>
                {pack.salePrice != null ? (
                  <span className="text-[11px] text-white/55 line-through">{bahtMark(pack.listPrice)}</span>
                ) : null}
                <span className="inline-flex h-8 min-w-[4.6rem] items-center justify-center rounded-full bg-gradient-to-b from-[#ff4d54] to-[#c40c16] px-3 text-sm font-bold shadow-[0_0_12px_rgba(255,30,40,0.7)]">
                  {bahtMark(pack.price)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col gap-3">
        <section className={`${panel} p-4`}>
          <div className="mb-3 flex items-center gap-2">
            <StepNo n={1} />
            <h2 className="font-bold">ข้อมูลลูกค้า</h2>
          </div>
          <label className="block text-sm" htmlFor="player-name">
            ชื่อผู้เล่น (ชื่อในเกม)
            <span className="relative mt-1.5 block">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-white/70">
                <PersonIcon />
              </span>
              <input
                id="player-name"
                autoComplete="nickname"
                maxLength={40}
                value={player}
                onChange={(event) => {
                  setPlayer(event.target.value);
                  setMessage("");
                }}
                placeholder="กรอกชื่อผู้เล่น / ชื่อเกม"
                className={fieldClass}
              />
            </span>
          </label>
          {field ? (
            <label className="mt-3 block text-sm" htmlFor="player-id">
              <span className="flex items-center gap-1.5">
                {field.label}
                {field.hint ? (
                  <button
                    type="button"
                    className="group relative grid h-5 w-5 place-items-center rounded-full border border-white/25 text-[11px] text-white/80"
                    aria-label={field.hint}
                  >
                    i
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute top-7 left-1/2 z-10 hidden w-52 -translate-x-1/2 rounded-lg bg-black px-3 py-2 text-left text-xs leading-5 font-normal text-white shadow-lg group-hover:block group-focus:block"
                    >
                      {field.hint}
                    </span>
                  </button>
                ) : null}
              </span>
              <span className="relative mt-1.5 block">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-white/70">
                  <GamepadIcon />
                </span>
                <input
                  id="player-id"
                  inputMode={field.kind === "digits" ? "numeric" : "text"}
                  autoComplete="off"
                  maxLength={field.maxLength}
                  value={uid}
                  onChange={(event) => {
                    const next =
                      field.kind === "digits"
                        ? event.target.value.replace(/\D/g, "").slice(0, field.maxLength)
                        : event.target.value.slice(0, field.maxLength);
                    setUid(next);
                    setMessage("");
                  }}
                  placeholder={field.placeholder || `กรอก ${field.label}`}
                  className={fieldClass}
                />
              </span>
            </label>
          ) : null}
        </section>

        <section className={`${panel} p-4`}>
          <div className="mb-3 flex items-center gap-2">
            <StepNo n={2} />
            <h2 className="font-bold">รายการสั่งซื้อ</h2>
          </div>
          {selected ? (
            <div className="flex gap-3">
              <PackArt src={selected.image} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold">{selected.name}</p>
                  <button
                    type="button"
                    aria-label="เอาแพ็กออก"
                    onClick={() => {
                      setPackId("");
                      setQty(1);
                    }}
                    className="grid h-7 w-7 place-items-center text-lg leading-none text-white/70 hover:text-white"
                  >
                    ×
                  </button>
                </div>
                <p className="text-xs text-white/55">{bahtMark(selected.price, 2)} / แพ็ก</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-md border border-white/15 bg-black">
                    <button
                      type="button"
                      aria-label="ลดจำนวน"
                      onClick={() => setQty((value) => Math.max(1, value - 1))}
                      className="grid h-8 w-8 place-items-center text-lg"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                    <button
                      type="button"
                      aria-label="เพิ่มจำนวน"
                      onClick={() => setQty((value) => Math.min(99, value + 1))}
                      className="grid h-8 w-8 place-items-center text-lg"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm font-bold text-[#ff3b44]">{bahtMark(line, 2)}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-white/50">เลือกแพ็กเกจทางซ้าย</p>
          )}
        </section>

        <section className={`${panel} p-4`}>
          <div className="mb-3 flex items-center gap-2">
            <StepNo n={3} />
            <h2 className="font-bold">สรุปยอดชำระ</h2>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-white/80">ราคาสินค้า ({selected ? 1 : 0} รายการ)</dt>
              <dd>{bahtMark(line, 2)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-white/80">ส่วนลด</dt>
              <dd className="text-[#3dff86]">- {bahtMark(discount, 2)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-white/80">ค่าธรรมเนียม</dt>
              <dd>+ {bahtMark(0, 2)}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-3">
            <p className="font-bold">ราคาสุทธิ</p>
            <p className="text-2xl font-bold text-[#ff2f38]">{bahtMark(line, 2)}</p>
          </div>
          <button
            type="submit"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff454c] to-[#d10c16] text-base font-bold shadow-[0_0_18px_rgba(255,30,40,0.55)]"
          >
            <UiIcon name="cart" className="h-5 w-5" />
            ยืนยันการสั่งซื้อ
          </button>
          {message ? (
            <p className="mt-2 text-sm text-[#ffb4b6]" role="alert">
              {message}
            </p>
          ) : null}
        </section>
      </div>
    </form>
  );
}
