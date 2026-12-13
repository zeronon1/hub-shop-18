"use client";

import { useState } from "react";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <p className="rounded-3xl border border-red-500/40 bg-ground-2 px-6 py-8 text-sm leading-6" role="status">
        รับข้อความแล้ว แอดมินตอบกลับภายใน 2 นาที
      </p>
    );
  }

  return (
    <form
      className="rounded-3xl border border-white/10 bg-ground-2 p-6"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          ชื่อ
          <input
            required
            name="name"
            className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold">
          เกม
          <input
            required
            name="game"
            placeholder="เช่น RoV"
            className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 font-normal"
          />
        </label>
      </div>
      <label className="mt-4 block text-sm font-semibold">
        UID
        <input
          name="uid"
          inputMode="numeric"
          className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 font-normal"
        />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        ข้อความ
        <textarea
          required
          name="message"
          rows={4}
          className="mt-2 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 font-normal"
        />
      </label>
      <button
        type="submit"
        className="mt-5 inline-flex h-11 items-center rounded-full bg-gradient-to-b from-[#ff4747] to-[#c40d16] px-5 text-sm font-semibold"
      >
        ส่งข้อความ
      </button>
    </form>
  );
}
