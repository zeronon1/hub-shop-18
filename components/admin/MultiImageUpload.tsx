"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type MultiImageUploadProps = {
  label: string;
  values: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
  hint?: string;
};

async function uploadFile(file: File, folder: string) {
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

  return data.url;
}

export default function MultiImageUpload({
  label,
  values,
  onChange,
  folder = "shop-18/products/gallery",
  hint,
}: MultiImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        uploaded.push(await uploadFile(file, folder));
      }
      onChange([...values, ...uploaded]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {values.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {values.map((url, index) => (
            <li key={`${url}-${index}`} className="space-y-2">
              <div className="relative aspect-[138/90] overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                <Image
                  src={url}
                  alt={`แกลเลอรี ${index + 1}`}
                  fill
                  className="object-contain p-2"
                  unoptimized={url.startsWith("http")}
                />
              </div>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    const next = [...values];
                    const [item] = next.splice(index, 1);
                    next.splice(index - 1, 0, item);
                    onChange(next);
                  }}
                  className="text-gray-600 disabled:opacity-40"
                >
                  ขึ้น
                </button>
                <button
                  type="button"
                  disabled={index === values.length - 1}
                  onClick={() => {
                    const next = [...values];
                    const [item] = next.splice(index, 1);
                    next.splice(index + 1, 0, item);
                    onChange(next);
                  }}
                  className="text-gray-600 disabled:opacity-40"
                >
                  ลง
                </button>
                <button
                  type="button"
                  onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
                  className="text-red"
                >
                  ลบ
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400">
          ยังไม่มีรูปในแกลเลอรี
        </div>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="rounded-lg bg-red px-4 py-2 text-sm font-semibold text-white hover:bg-red-dark disabled:opacity-60"
      >
        {uploading ? "กำลังอัปโหลด..." : "เพิ่มรูปแกลเลอรี"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = event.target.files;
          if (files && files.length > 0) void handleFiles(files);
          event.target.value = "";
        }}
      />
      {hint ? <p className="text-xs text-gray-500">{hint}</p> : null}
      {error ? <p className="text-xs text-red">{error}</p> : null}
    </div>
  );
}
