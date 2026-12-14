"use client";

import { useEffect, useState } from "react";

type IdFieldRecord = {
  id: string;
  label: string;
  hint: string;
  placeholder: string;
  kind: "digits" | "text";
  minLength: number;
  maxLength: number;
  sortOrder: number;
  isActive: boolean;
  _count?: { categories: number };
};

type FormState = {
  label: string;
  hint: string;
  placeholder: string;
  kind: "digits" | "text";
  minLength: string;
  maxLength: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  label: "",
  hint: "",
  placeholder: "",
  kind: "digits",
  minLength: "5",
  maxLength: "15",
  sortOrder: "0",
  isActive: true,
};

const fieldClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-red focus:ring-2 focus:ring-red/20";

function toForm(field: IdFieldRecord): FormState {
  return {
    label: field.label,
    hint: field.hint,
    placeholder: field.placeholder,
    kind: field.kind,
    minLength: String(field.minLength),
    maxLength: String(field.maxLength),
    sortOrder: String(field.sortOrder),
    isActive: field.isActive,
  };
}

export default function IdFieldsClient() {
  const [fields, setFields] = useState<IdFieldRecord[]>([]);
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadFields = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/id-fields");
    const data = (await response.json()) as { fields?: IdFieldRecord[]; error?: string };
    if (response.ok) setFields(data.fields ?? []);
    else setError(data.error ?? "โหลดช่องกรอกไอดีไม่สำเร็จ");
    setLoading(false);
  };

  useEffect(() => {
    void loadFields();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      label: form.label,
      hint: form.hint,
      placeholder: form.placeholder,
      kind: form.kind,
      minLength: Number(form.minLength),
      maxLength: Number(form.maxLength),
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    };

    try {
      const isCreate = mode === "create";
      const response = await fetch(isCreate ? "/api/admin/id-fields" : `/api/admin/id-fields/${editingId}`, {
        method: isCreate ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "บันทึกไม่สำเร็จ");
      setMessage(isCreate ? "เพิ่มช่องกรอกไอดีเรียบร้อยแล้ว" : "อัปเดตช่องกรอกไอดีเรียบร้อยแล้ว");
      setMode(null);
      setEditingId(null);
      setForm(emptyForm);
      await loadFields();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (field: IdFieldRecord) => {
    if (!confirm(`ยืนยันการลบช่อง "${field.label}"?`)) return;
    const response = await fetch(`/api/admin/id-fields/${field.id}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "ลบไม่สำเร็จ");
      return;
    }
    setMessage("ลบช่องกรอกไอดีเรียบร้อยแล้ว");
    await loadFields();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ช่องกรอกไอดี</h1>
          <p className="mt-1 text-sm text-gray-500">
            สร้างแบบช่องไว้ใช้ซ้ำ แล้วไปเลือกหนึ่งแบบในแต่ละเกม หรือเลือกไม่แสดง ชื่อช่องจะถูกจำไว้ในคำสั่งซื้อตอนที่ลูกค้าสั่ง
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMode("create");
            setEditingId(null);
            setForm(emptyForm);
            setError("");
            setMessage("");
          }}
          className="rounded-lg bg-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-dark"
        >
          + เพิ่มแบบช่อง
        </button>
      </div>

      {message ? <p className="mb-4 text-sm text-green-600">{message}</p> : null}
      {error ? <p className="mb-4 text-sm text-red">{error}</p> : null}

      {mode ? (
        <form onSubmit={handleSubmit} className="mb-8 space-y-5 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">{mode === "create" ? "เพิ่มแบบช่อง" : "แก้ไขแบบช่อง"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">ชื่อช่อง</label>
              <input
                value={form.label}
                onChange={(event) => setForm({ ...form, label: event.target.value })}
                className={fieldClass}
                placeholder="Open ID, UID, Player ID"
                maxLength={40}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ข้อความในช่อง</label>
              <input
                value={form.placeholder}
                onChange={(event) => setForm({ ...form, placeholder: event.target.value })}
                className={fieldClass}
                placeholder="กรอก Open ID"
                maxLength={80}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">รูปแบบ</label>
              <select
                value={form.kind}
                onChange={(event) => setForm({ ...form, kind: event.target.value === "text" ? "text" : "digits" })}
                className={fieldClass}
              >
                <option value="digits">ตัวเลขเท่านั้น</option>
                <option value="text">ข้อความ</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ลำดับ</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ความยาวต่ำสุด</label>
              <input
                type="number"
                min={1}
                max={64}
                value={form.minLength}
                onChange={(event) => setForm({ ...form, minLength: event.target.value })}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">ความยาวสูงสุด</label>
              <input
                type="number"
                min={1}
                max={64}
                value={form.maxLength}
                onChange={(event) => setForm({ ...form, maxLength: event.target.value })}
                className={fieldClass}
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">รายละเอียด</label>
            <textarea
              value={form.hint}
              onChange={(event) => setForm({ ...form, hint: event.target.value })}
              className={`${fieldClass} min-h-24`}
              placeholder="คำอธิบายที่ลูกค้าเห็นเมื่อชี้ไอคอน i"
              maxLength={400}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
            />
            ใช้งาน ถ้าปิด เกมที่เลือกแบบนี้จะไม่แสดงช่องกรอก
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-red px-4 py-2 text-sm font-semibold text-white hover:bg-red-dark disabled:opacity-60"
            >
              {saving ? "กำลังบันทึก..." : "บันทึก"}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode(null);
                setForm(emptyForm);
              }}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3 font-medium">ชื่อช่อง</th>
              <th className="px-4 py-3 font-medium">รูปแบบ</th>
              <th className="px-4 py-3 font-medium">เกมที่ใช้</th>
              <th className="px-4 py-3 font-medium">สถานะ</th>
              <th className="px-4 py-3 font-medium">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  กำลังโหลด...
                </td>
              </tr>
            ) : fields.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  ยังไม่มีแบบช่อง
                </td>
              </tr>
            ) : (
              fields.map((field) => (
                <tr key={field.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <p className="font-medium">{field.label}</p>
                    <p className="max-w-sm text-xs text-gray-400">{field.hint || field.placeholder || "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    {field.kind === "digits" ? "ตัวเลข" : "ข้อความ"} {field.minLength}-{field.maxLength}
                  </td>
                  <td className="px-4 py-3">{field._count?.categories ?? 0}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        field.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {field.isActive ? "ใช้งาน" : "ปิด"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setMode("edit");
                          setEditingId(field.id);
                          setForm(toForm(field));
                          setError("");
                          setMessage("");
                        }}
                        className="text-red hover:underline"
                      >
                        แก้ไข
                      </button>
                      <button type="button" onClick={() => void handleDelete(field)} className="text-gray-500 hover:text-red">
                        ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
