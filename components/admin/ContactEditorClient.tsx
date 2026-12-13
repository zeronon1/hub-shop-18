"use client";

import { useEffect, useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import { EditorNotice, SaveButton, fieldClass } from "@/components/admin/editor-fields";
import type { ContactPageContent, SiteContactInfo } from "@/lib/cms/contact";

const linkFields: { name: keyof SiteContactInfo; url: keyof SiteContactInfo; label: string }[] = [
  { name: "lineHandle", url: "lineUrl", label: "LINE" },
  { name: "facebookHandle", url: "facebookUrl", label: "Facebook" },
  { name: "instagramHandle", url: "instagramUrl", label: "Instagram" },
  { name: "youtubeHandle", url: "youtubeUrl", label: "YouTube" },
  { name: "tiktokHandle", url: "tiktokUrl", label: "TikTok" },
];

export default function ContactEditorClient() {
  const [tab, setTab] = useState<"shared" | "page">("shared");
  const [info, setInfo] = useState<SiteContactInfo | null>(null);
  const [page, setPage] = useState<ContactPageContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void Promise.all([
      fetch("/api/admin/site-contact").then((response) => response.json()),
      fetch("/api/admin/contact-page").then((response) => response.json()),
    ]).then(([infoData, pageData]: [{ content?: SiteContactInfo; error?: string }, { content?: ContactPageContent; error?: string }]) => {
      if (infoData.content) setInfo(infoData.content);
      if (pageData.content) setPage(pageData.content);
      if (!infoData.content || !pageData.content) setError(infoData.error || pageData.error || "โหลดข้อมูลไม่สำเร็จ");
    });
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!info || !page) return;
    setSaving(true);
    setMessage("");
    setError("");
    const endpoint = tab === "shared" ? "/api/admin/site-contact" : "/api/admin/contact-page";
    const body = tab === "shared" ? info : page;
    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { content?: SiteContactInfo & ContactPageContent; error?: string };
      if (!response.ok || !data.content) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      if (tab === "shared") setInfo(data.content as SiteContactInfo);
      else setPage(data.content as ContactPageContent);
      setMessage(tab === "shared" ? "บันทึกข้อมูลติดต่อเรียบร้อยแล้ว" : "บันทึกหน้าติดต่อเรียบร้อยแล้ว");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (!info || !page) return <p className="text-sm text-gray-500">{error || "กำลังโหลด..."}</p>;

  return (
    <form onSubmit={save} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ติดต่อเรา</h1>
        <p className="mt-1 text-sm text-gray-500">ข้อมูลติดต่อใช้ร่วมทั้งเว็บ ส่วนเนื้อหาหน้าใช้เฉพาะหน้าติดต่อเรา</p>
      </div>
      <div className="flex gap-2 border-b border-gray-200">
        <button
          type="button"
          onClick={() => {
            setTab("shared");
            setMessage("");
            setError("");
          }}
          className={`border-b-2 px-4 py-2 text-sm font-semibold ${tab === "shared" ? "border-red text-red" : "border-transparent text-gray-500"}`}
        >
          ข้อมูลติดต่อทั่วไป
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("page");
            setMessage("");
            setError("");
          }}
          className={`border-b-2 px-4 py-2 text-sm font-semibold ${tab === "page" ? "border-red text-red" : "border-transparent text-gray-500"}`}
        >
          เนื้อหาหน้าติดต่อ
        </button>
      </div>
      <EditorNotice message={message} error={error} />

      {tab === "shared" ? (
        <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="เบอร์ที่แสดง" value={info.phoneDisplay} onChange={(phoneDisplay) => setInfo({ ...info, phoneDisplay })} />
            <Field label="เบอร์สำหรับโทร" value={info.phoneTel} onChange={(phoneTel) => setInfo({ ...info, phoneTel })} />
            <Field label="อีเมล" value={info.email} onChange={(email) => setInfo({ ...info, email })} />
            <Field
              label="ข้อความช่องค้นหา"
              value={info.searchPlaceholder}
              onChange={(searchPlaceholder) => setInfo({ ...info, searchPlaceholder })}
            />
          </div>
          {linkFields.map((field) => (
            <div key={field.label} className="grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
              <Field
                label={`ชื่อ ${field.label}`}
                value={info[field.name]}
                onChange={(value) => setInfo({ ...info, [field.name]: value })}
              />
              <Field
                label={`ลิงก์ ${field.label}`}
                value={info[field.url]}
                onChange={(value) => setInfo({ ...info, [field.url]: value })}
              />
            </div>
          ))}
          <div>
            <label className="mb-1 block text-sm font-medium">คำโปรยท้ายเว็บ</label>
            <textarea
              value={info.footerText}
              onChange={(event) => setInfo({ ...info, footerText: event.target.value })}
              className={`${fieldClass} min-h-24`}
            />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <ImageUpload label="โลโก้ Header" value={info.headerLogo} folder="shop-18/contact" aspectClass="aspect-[10/3]" onChange={(headerLogo) => setInfo({ ...info, headerLogo })} hint="ขนาดที่พอดี 480×144 พิกเซล พื้นหลังโปร่ง ว่างไว้จะใช้โลโก้ INFINITY เริ่มต้น" />
            <ImageUpload label="โลโก้ Footer" value={info.footerLogo} folder="shop-18/contact" aspectClass="aspect-[10/3]" onChange={(footerLogo) => setInfo({ ...info, footerLogo })} hint="ขนาดที่พอดี 480×144 พิกเซล พื้นหลังโปร่ง ว่างไว้จะใช้โลโก้ INFINITY เริ่มต้น" />
            <ImageUpload label="รูป QR LINE" value={info.lineQrImage} folder="shop-18/contact" aspectClass="aspect-square" onChange={(lineQrImage) => setInfo({ ...info, lineQrImage })} hint="ขนาดที่พอดี 600×600 พิกเซล แสดงบนหน้าติดต่อและท้ายเว็บ" />
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <Field label="หัวข้อ" value={page.title} onChange={(title) => setPage({ ...page, title })} />
          <Field label="ชื่อแบรนด์บนแถบ" value={page.brand} onChange={(brand) => setPage({ ...page, brand })} />
          <div>
            <label className="mb-1 block text-sm font-medium">ข้อความแนะนำ</label>
            <textarea
              value={page.body}
              onChange={(event) => setPage({ ...page, body: event.target.value })}
              className={`${fieldClass} min-h-28`}
            />
            <p className="mt-1 text-xs text-gray-500">ขึ้นบรรทัดใหม่เมื่อต้องการแบ่งบรรทัดบนหน้าเว็บ</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ข้อความเวลาทำการ" value={page.hoursLabel} onChange={(hoursLabel) => setPage({ ...page, hoursLabel })} />
            <Field label="ตัวเลขในป้าย" value={page.badge} onChange={(badge) => setPage({ ...page, badge })} />
          </div>
          <ImageUpload label="รูปพื้นหลัง" value={page.heroImage} folder="shop-18/contact" aspectClass="aspect-video" fit="cover" onChange={(heroImage) => setPage({ ...page, heroImage })} hint="ขนาดที่พอดี 1920×1080 พิกเซล ภาพพื้นเต็มหน้า" />
        </div>
      )}

      <SaveButton saving={saving} />
    </form>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
    </div>
  );
}
