"use client";

import { useEffect, useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import { EditorNotice, SaveButton, fieldClass } from "@/components/admin/editor-fields";
import type { HomeFeature, HomeSlide, HomepageContent } from "@/lib/cms/homepage";

const emptySlide = (): HomeSlide => ({ id: `slide-${Date.now()}`, image: "", alt: "" });
const emptyFeature = (): HomeFeature => ({ image: "", title: "", text: "" });

export default function HomepageEditorClient() {
  const [content, setContent] = useState<HomepageContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/admin/homepage")
      .then((response) => response.json())
      .then((data: { content?: HomepageContent; error?: string }) => {
        if (data.content) setContent(data.content);
        else setError(data.error ?? "โหลดข้อมูลไม่สำเร็จ");
      });
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await response.json()) as { content?: HomepageContent; error?: string };
      if (!response.ok || !data.content) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      setContent(data.content);
      setMessage("บันทึกหน้าแรกเรียบร้อยแล้ว");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (!content) return <p className="text-sm text-gray-500">{error || "กำลังโหลด..."}</p>;

  return (
    <form onSubmit={save} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">หน้าแรก</h1>
        <p className="mt-1 text-sm text-gray-500">แบนเนอร์สไลด์และแถบจุดเด่นใต้แบนเนอร์</p>
      </div>
      <EditorNotice message={message} error={error} />

      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">แบนเนอร์</h2>
          <button
            type="button"
            onClick={() => setContent({ ...content, slides: [...content.slides, emptySlide()] })}
            className="text-sm font-semibold text-red"
          >
            + เพิ่มสไลด์
          </button>
        </div>
        {content.slides.map((slide, index) => (
          <div key={slide.id} className="grid gap-4 border-t border-gray-100 pt-4 lg:grid-cols-[280px_1fr]">
            <ImageUpload
              label={`รูปสไลด์ ${index + 1}`}
              value={slide.image}
              folder="shop-18/homepage"
              aspectClass="aspect-[2171/724]"
              fit="cover"
              hint="ขนาดที่พอดี 2171×724 พิกเซล"
              onChange={(image) => {
                const slides = content.slides.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, image } : item,
                );
                setContent({ ...content, slides });
              }}
            />
            <div className="space-y-3">
              <label className="block text-sm font-medium">คำอธิบายรูป</label>
              <textarea
                value={slide.alt}
                onChange={(event) => {
                  const slides = content.slides.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, alt: event.target.value } : item,
                  );
                  setContent({ ...content, slides });
                }}
                className={`${fieldClass} min-h-24`}
              />
              <div className="flex gap-3 text-sm">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    const slides = [...content.slides];
                    const [item] = slides.splice(index, 1);
                    slides.splice(index - 1, 0, item);
                    setContent({ ...content, slides });
                  }}
                  className="text-gray-600 disabled:opacity-40"
                >
                  ขึ้น
                </button>
                <button
                  type="button"
                  disabled={index === content.slides.length - 1}
                  onClick={() => {
                    const slides = [...content.slides];
                    const [item] = slides.splice(index, 1);
                    slides.splice(index + 1, 0, item);
                    setContent({ ...content, slides });
                  }}
                  className="text-gray-600 disabled:opacity-40"
                >
                  ลง
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setContent({ ...content, slides: content.slides.filter((_, itemIndex) => itemIndex !== index) })
                  }
                  className="text-red"
                >
                  ลบสไลด์
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">จุดเด่น</h2>
          <button
            type="button"
            onClick={() => setContent({ ...content, features: [...content.features, emptyFeature()] })}
            className="text-sm font-semibold text-red"
          >
            + เพิ่มจุดเด่น
          </button>
        </div>
        {content.features.map((feature, index) => (
          <div key={`${feature.title}-${index}`} className="grid gap-4 border-t border-gray-100 pt-4 lg:grid-cols-[220px_1fr]">
            <ImageUpload
              label={`ไอคอน ${index + 1}`}
              value={feature.image}
              folder="shop-18/homepage"
              aspectClass="aspect-square"
              hint="ขนาดที่พอดี 360×360 พิกเซล พื้นหลังโปร่ง"
              onChange={(image) => {
                const features = content.features.map((item, itemIndex) =>
                  itemIndex === index ? { ...item, image } : item,
                );
                setContent({ ...content, features });
              }}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">หัวข้อ</label>
                <input
                  value={feature.title}
                  onChange={(event) => {
                    const features = content.features.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, title: event.target.value } : item,
                    );
                    setContent({ ...content, features });
                  }}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">คำอธิบาย</label>
                <input
                  value={feature.text}
                  onChange={(event) => {
                    const features = content.features.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, text: event.target.value } : item,
                    );
                    setContent({ ...content, features });
                  }}
                  className={fieldClass}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    features: content.features.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
                className="text-left text-sm text-red"
              >
                ลบจุดเด่นนี้
              </button>
            </div>
          </div>
        ))}
      </section>

      <SaveButton saving={saving} />
    </form>
  );
}
