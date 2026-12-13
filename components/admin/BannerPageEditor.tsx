"use client";

import { useEffect, useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import { EditorNotice, SaveButton, fieldClass } from "@/components/admin/editor-fields";

type PageImage = {
  id: string;
  image: string;
  alt: string;
};

type BannerContent = {
  title: string;
  images: PageImage[];
};

const emptyImage = (): PageImage => ({ id: `image-${Date.now()}`, image: "", alt: "" });

export default function BannerPageEditor({
  title,
  description,
  endpoint,
  folder,
}: {
  title: string;
  description: string;
  endpoint: string;
  folder: string;
}) {
  const [content, setContent] = useState<BannerContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch(endpoint)
      .then((response) => response.json())
      .then((data: { content?: BannerContent; error?: string }) => {
        if (data.content) setContent(data.content);
        else setError(data.error ?? "โหลดข้อมูลไม่สำเร็จ");
      });
  }, [endpoint]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await response.json()) as { content?: BannerContent; error?: string };
      if (!response.ok || !data.content) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      setContent(data.content);
      setMessage("บันทึกเรียบร้อยแล้ว");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const updateImage = (index: number, patch: Partial<PageImage>) => {
    if (!content) return;
    setContent({
      ...content,
      images: content.images.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    });
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    if (!content) return;
    const next = index + direction;
    if (next < 0 || next >= content.images.length) return;
    const images = [...content.images];
    const [item] = images.splice(index, 1);
    images.splice(next, 0, item);
    setContent({ ...content, images });
  };

  if (!content) return <p className="text-sm text-gray-500">{error || "กำลังโหลด..."}</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        <button
          type="button"
          onClick={() => setContent({ ...content, images: [...content.images, emptyImage()] })}
          className="shrink-0 text-sm font-semibold text-red"
        >
          + เพิ่มรูป
        </button>
      </div>
      <EditorNotice message={message} error={error} />
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <label className="mb-1 block text-sm font-medium">ชื่อหน้า</label>
          <input
            value={content.title}
            onChange={(event) => setContent({ ...content, title: event.target.value })}
            className={fieldClass}
            required
          />
        </div>
        {content.images.length === 0 ? <p className="text-sm text-gray-500">ยังไม่มีรูป</p> : null}
        {content.images.map((item, index) => (
          <div key={item.id} className="grid gap-4 border-t border-gray-100 pt-4 lg:grid-cols-[280px_1fr]">
            <ImageUpload
              label={`รูปที่ ${index + 1}`}
              value={item.image}
              folder={folder}
              aspectClass="aspect-[1672/855]"
              hint="ขนาดที่พอดี 1672×855 พิกเซล ภาพเต็มความกว้างแล้วต่อลงด้านล่าง"
              onChange={(image) => updateImage(index, { image })}
            />
            <div className="space-y-3">
              <label className="block text-sm font-medium">คำอธิบายรูป</label>
              <textarea
                value={item.alt}
                onChange={(event) => updateImage(index, { alt: event.target.value })}
                className={`${fieldClass} min-h-24`}
              />
              <div className="flex gap-3 text-sm">
                <button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} className="text-gray-600 disabled:opacity-40">
                  ขึ้น
                </button>
                <button
                  type="button"
                  disabled={index === content.images.length - 1}
                  onClick={() => moveImage(index, 1)}
                  className="text-gray-600 disabled:opacity-40"
                >
                  ลง
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setContent({ ...content, images: content.images.filter((_, itemIndex) => itemIndex !== index) })
                  }
                  className="text-red"
                >
                  ลบรูปนี้
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
