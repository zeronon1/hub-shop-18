import { db } from "@/lib/db";
import { isIdFieldKind } from "@/lib/id-field";

export type IdFieldInput = {
  label?: string;
  hint?: string;
  placeholder?: string;
  kind?: string;
  minLength?: number;
  maxLength?: number;
  sortOrder?: number;
  isActive?: boolean;
};

export async function resolveIdFieldId(value: unknown): Promise<{ id: string | null } | { error: string }> {
  if (value == null || value === "") return { id: null };
  if (typeof value !== "string") return { error: "ช่องกรอกไอดีไม่ถูกต้อง" };
  const field = await db.idField.findUnique({ where: { id: value }, select: { id: true } });
  if (!field) return { error: "ไม่พบช่องกรอกไอดีที่เลือก" };
  return { id: field.id };
}

export function readIdFieldWrite(body: IdFieldInput) {
  const label = body.label?.trim() ?? "";
  if (!label) return { error: "กรุณากรอกชื่อช่อง" as const };
  if (label.length > 40) return { error: "ชื่อช่องยาวเกิน 40 ตัวอักษร" as const };

  const hint = body.hint?.trim() ?? "";
  if (hint.length > 400) return { error: "รายละเอียดยาวเกิน 400 ตัวอักษร" as const };

  const placeholder = body.placeholder?.trim() ?? "";
  if (placeholder.length > 80) return { error: "ข้อความในช่องยาวเกิน 80 ตัวอักษร" as const };

  const kind = body.kind ?? "digits";
  if (!isIdFieldKind(kind)) return { error: "รูปแบบช่องไม่ถูกต้อง" as const };

  const minLength = Math.floor(Number(body.minLength));
  const maxLength = Math.floor(Number(body.maxLength));
  if (!Number.isFinite(minLength) || minLength < 1 || minLength > 64) {
    return { error: "ความยาวต่ำสุดต้องอยู่ระหว่าง 1 ถึง 64" as const };
  }
  if (!Number.isFinite(maxLength) || maxLength < minLength || maxLength > 64) {
    return { error: "ความยาวสูงสุดต้องไม่น้อยกว่าความยาวต่ำสุด และไม่เกิน 64" as const };
  }

  const sortOrder = Math.floor(Number(body.sortOrder ?? 0));
  if (!Number.isFinite(sortOrder)) return { error: "ลำดับไม่ถูกต้อง" as const };

  return {
    data: {
      label,
      hint,
      placeholder: placeholder || `กรอก ${label}`,
      kind,
      minLength,
      maxLength,
      sortOrder,
      isActive: body.isActive !== false,
    },
  };
}
