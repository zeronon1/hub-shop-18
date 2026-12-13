"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type ImageUploadProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  hint?: string;
  aspectClass?: string;
  fit?: "contain" | "cover";
};

export default function ImageUpload({
  label,
  value,
  onChange,
  folder = "shop-18/uploads",
  hint,
  aspectClass = "aspect-[3/2]",
  fit = "contain",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.error ?? "อัปโหลดไม่สำเร็จ");
      }

      onChange(data.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {value ? (
        <div className={`relative ${aspectClass} w-full max-w-xs overflow-hidden rounded-lg border border-gray-200 bg-gray-50`}>
          <Image
            src={value}
            alt="ตัวอย่างรูป"
            fill
            className={fit === "cover" ? "object-cover" : "object-contain p-2"}
            unoptimized={value.startsWith("http")}
          />
        </div>
      ) : (
        <div className={`flex ${aspectClass} w-full max-w-xs items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 text-center text-sm text-gray-400`}>
          ยังไม่มีรูปภาพ
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="rounded-lg bg-red px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-dark disabled:opacity-60"
        >
          {uploading ? "กำลังอัปโหลด..." : "อัปโหลดรูป"}
        </button>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            ลบรูป
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleUpload(file);
          event.target.value = "";
        }}
      />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="หรือวาง URL รูปภาพ"
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-red focus:ring-2 focus:ring-red/20"
      />
      {hint ? <p className="text-xs text-gray-500">{hint}</p> : null}
      {error ? <p className="text-xs text-red">{error}</p> : null}
    </div>
  );
}
