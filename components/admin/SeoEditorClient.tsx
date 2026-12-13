"use client";

import { useEffect, useState } from "react";
import ImageUpload from "@/components/admin/ImageUpload";
import { EditorNotice, SaveButton, fieldClass } from "@/components/admin/editor-fields";
import type { SiteSeoSettings } from "@/lib/seo";

const tabs = [
  { id: "basic", label: "พื้นฐาน" },
  { id: "social", label: "Social / OG" },
  { id: "robots", label: "Robots และยืนยันไซต์" },
  { id: "schema", label: "Structured Data" },
  { id: "tracking", label: "Tracking / Ads" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function SeoEditorClient() {
  const [tab, setTab] = useState<TabId>("basic");
  const [seo, setSeo] = useState<SiteSeoSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/admin/seo")
      .then((response) => response.json())
      .then((data: { content?: SiteSeoSettings; error?: string }) => {
        if (data.content) setSeo(data.content);
        else setError(data.error ?? "โหลดข้อมูลไม่สำเร็จ");
      });
  }, []);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!seo) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seo),
      });
      const data = (await response.json()) as { content?: SiteSeoSettings; error?: string };
      if (!response.ok || !data.content) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      setSeo(data.content);
      setMessage("บันทึกการตั้งค่า SEO เรียบร้อยแล้ว");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (!seo) return <p className="text-sm text-gray-500">{error || "กำลังโหลด..."}</p>;

  return (
    <form onSubmit={save} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ตั้งค่า SEO</h1>
        <p className="mt-1 text-sm text-gray-500">
          ชื่อเว็บ รูปแชร์ แท็กโฆษณา และข้อมูลโครงสร้าง ระบบสร้าง /robots.txt กับ /sitemap.xml ให้อัตโนมัติ
        </p>
      </div>
      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`border-b-2 px-3 py-2 text-sm font-semibold ${
              tab === item.id ? "border-red text-red" : "border-transparent text-gray-500"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <EditorNotice message={message} error={error} />

      {tab === "basic" ? (
        <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-2">
          <Field label="ที่อยู่เว็บไซต์" value={seo.siteUrl} onChange={(siteUrl) => setSeo({ ...seo, siteUrl })} />
          <Field label="คำต่อท้ายชื่อหน้า" value={seo.titleSuffix} onChange={(titleSuffix) => setSeo({ ...seo, titleSuffix })} />
          <Field label="ชื่อเว็บ" value={seo.title} onChange={(title) => setSeo({ ...seo, title })} />
          <Field label="เส้นทาง canonical" value={seo.canonicalPath} onChange={(canonicalPath) => setSeo({ ...seo, canonicalPath })} />
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">คำอธิบาย</label>
            <textarea
              value={seo.description}
              onChange={(event) => setSeo({ ...seo, description: event.target.value })}
              className={`${fieldClass} min-h-24`}
            />
          </div>
          <div className="sm:col-span-2">
            <Field label="คำค้น ขั้นด้วยจุลภาค" value={seo.keywords} onChange={(keywords) => setSeo({ ...seo, keywords })} />
          </div>
        </div>
      ) : null}

      {tab === "social" ? (
        <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 lg:grid-cols-2">
          <Field label="หัวข้อ Open Graph" value={seo.og.title} onChange={(title) => setSeo({ ...seo, og: { ...seo.og, title } })} />
          <Field label="หัวข้อ Twitter" value={seo.twitter.title} onChange={(title) => setSeo({ ...seo, twitter: { ...seo.twitter, title } })} />
          <div>
            <label className="mb-1 block text-sm font-medium">คำอธิบาย Open Graph</label>
            <textarea value={seo.og.description} onChange={(event) => setSeo({ ...seo, og: { ...seo.og, description: event.target.value } })} className={`${fieldClass} min-h-24`} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">คำอธิบาย Twitter</label>
            <textarea value={seo.twitter.description} onChange={(event) => setSeo({ ...seo, twitter: { ...seo.twitter, description: event.target.value } })} className={`${fieldClass} min-h-24`} />
          </div>
          <Field label="คำอธิบายรูป Open Graph" value={seo.og.imageAlt} onChange={(imageAlt) => setSeo({ ...seo, og: { ...seo.og, imageAlt } })} />
          <Field label="ภาษา Open Graph" value={seo.og.locale} onChange={(locale) => setSeo({ ...seo, og: { ...seo.og, locale } })} />
          <ImageUpload label="รูป Open Graph" value={seo.og.image} folder="shop-18/seo" aspectClass="aspect-[1200/630]" fit="cover" onChange={(image) => setSeo({ ...seo, og: { ...seo.og, image } })} hint="ขนาดที่พอดี 1200×630 พิกเซล" />
          <ImageUpload label="รูป Twitter" value={seo.twitter.image} folder="shop-18/seo" aspectClass="aspect-[1200/630]" fit="cover" onChange={(image) => setSeo({ ...seo, twitter: { ...seo.twitter, image } })} hint="ขนาดที่พอดี 1200×630 พิกเซล" />
        </div>
      ) : null}

      {tab === "robots" ? (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={seo.robots.index} onChange={(event) => setSeo({ ...seo, robots: { ...seo.robots, index: event.target.checked } })} />
            อนุญาตให้ค้นหาเจอ
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={seo.robots.follow} onChange={(event) => setSeo({ ...seo, robots: { ...seo.robots, follow: event.target.checked } })} />
            ให้ติดตามลิงก์ในเว็บ
          </label>
          <Field label="รหัสยืนยัน Google" value={seo.verification.google} onChange={(google) => setSeo({ ...seo, verification: { ...seo.verification, google } })} />
          <Field label="รหัสยืนยัน Bing" value={seo.verification.bing} onChange={(bing) => setSeo({ ...seo, verification: { ...seo.verification, bing } })} />
        </div>
      ) : null}

      {tab === "schema" ? (
        <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={seo.structuredData.enabled}
              onChange={(event) => setSeo({ ...seo, structuredData: { ...seo.structuredData, enabled: event.target.checked } })}
            />
            แสดงข้อมูลโครงสร้างบนเว็บ
          </label>
          <Field label="ชื่อธุรกิจ" value={seo.structuredData.businessName} onChange={(businessName) => setSeo({ ...seo, structuredData: { ...seo.structuredData, businessName } })} />
          <div>
            <label className="mb-1 block text-sm font-medium">ประเภท</label>
            <select
              value={seo.structuredData.businessType}
              onChange={(event) =>
                setSeo({
                  ...seo,
                  structuredData: {
                    ...seo.structuredData,
                    businessType: event.target.value === "LocalBusiness" ? "LocalBusiness" : "Organization",
                  },
                })
              }
              className={fieldClass}
            >
              <option value="Organization">องค์กรออนไลน์</option>
              <option value="LocalBusiness">ร้านที่มีที่อยู่</option>
            </select>
          </div>
          <Field label="โทรศัพท์ในข้อมูลโครงสร้าง" value={seo.structuredData.phone} onChange={(phone) => setSeo({ ...seo, structuredData: { ...seo.structuredData, phone } })} />
          <Field label="อีเมลในข้อมูลโครงสร้าง" value={seo.structuredData.email} onChange={(email) => setSeo({ ...seo, structuredData: { ...seo.structuredData, email } })} />
          <Field label="พื้นที่ให้บริการ" value={seo.structuredData.areaServed} onChange={(areaServed) => setSeo({ ...seo, structuredData: { ...seo.structuredData, areaServed } })} />
          <Field label="ช่วงราคา" value={seo.structuredData.priceRange} onChange={(priceRange) => setSeo({ ...seo, structuredData: { ...seo.structuredData, priceRange } })} />
          <div className="sm:col-span-2">
            <Field label="ที่อยู่" value={seo.structuredData.address} onChange={(address) => setSeo({ ...seo, structuredData: { ...seo.structuredData, address } })} />
          </div>
          <ImageUpload label="รูปธุรกิจ" value={seo.structuredData.image} folder="shop-18/seo" aspectClass="aspect-[1200/630]" fit="cover" onChange={(image) => setSeo({ ...seo, structuredData: { ...seo.structuredData, image } })} hint="ขนาดที่พอดี 1200×630 พิกเซล" />
        </div>
      ) : null}

      {tab === "tracking" ? (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">ใส่เฉพาะรหัส ถ้าใส่แท็กไว้ใน Google Tag Manager แล้ว ไม่ต้องใส่รหัสพิกเซลซ้ำ</p>
          <Field label="Google Tag Manager" value={seo.tracking.googleTagManagerId} onChange={(googleTagManagerId) => setSeo({ ...seo, tracking: { ...seo.tracking, googleTagManagerId } })} />
          <Field label="Google Analytics" value={seo.tracking.googleAnalyticsId} onChange={(googleAnalyticsId) => setSeo({ ...seo, tracking: { ...seo.tracking, googleAnalyticsId } })} />
          <Field label="Google Ads" value={seo.tracking.googleAdsId} onChange={(googleAdsId) => setSeo({ ...seo, tracking: { ...seo.tracking, googleAdsId } })} />
          <Field label="Meta Pixel" value={seo.tracking.facebookPixelId} onChange={(facebookPixelId) => setSeo({ ...seo, tracking: { ...seo.tracking, facebookPixelId } })} />
          <Field label="TikTok Pixel" value={seo.tracking.tiktokPixelId} onChange={(tiktokPixelId) => setSeo({ ...seo, tracking: { ...seo.tracking, tiktokPixelId } })} />
          <div>
            <label className="mb-1 block text-sm font-medium">โค้ดเพิ่มเติมในหัวเว็บ</label>
            <textarea
              value={seo.tracking.customHeadHtml}
              onChange={(event) => setSeo({ ...seo, tracking: { ...seo.tracking, customHeadHtml: event.target.value } })}
              className={`${fieldClass} min-h-28 font-mono`}
            />
          </div>
        </div>
      ) : null}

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
