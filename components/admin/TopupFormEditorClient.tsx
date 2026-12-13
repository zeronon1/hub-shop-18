"use client";

import { useEffect, useState } from "react";
import { EditorNotice, SaveButton, fieldClass } from "@/components/admin/editor-fields";
import type { TopupFormContent } from "@/lib/cms/topup-form";

export default function TopupFormEditorClient() {
  const [content, setContent] = useState<TopupFormContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/admin/topup-form")
      .then((response) => response.json())
      .then((data: { content?: TopupFormContent; error?: string }) => {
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
      const response = await fetch("/api/admin/topup-form", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await response.json()) as { content?: TopupFormContent; error?: string };
      if (!response.ok || !data.content) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      setContent(data.content);
      setMessage("บันทึกเรียบร้อยแล้ว");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  if (!content) return <p className="text-sm text-gray-500">{error || "กำลังโหลด..."}</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">หน้าเติมเกม</h1>
        <p className="mt-1 text-sm text-gray-500">คำอธิบายนี้แสดงเมื่อชี้ไอคอน i ข้างช่อง Open ID ทุกเกม</p>
      </div>
      <EditorNotice message={message} error={error} />
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <label className="mb-1 block text-sm font-medium" htmlFor="open-id-hint">
          คำอธิบาย Open ID
        </label>
        <textarea
          id="open-id-hint"
          value={content.openIdHint}
          onChange={(event) => setContent({ ...content, openIdHint: event.target.value })}
          className={`${fieldClass} min-h-28`}
          required
        />
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
