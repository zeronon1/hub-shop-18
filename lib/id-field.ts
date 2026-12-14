export const ID_FIELD_KINDS = ["digits", "text"] as const;

export type IdFieldKind = (typeof ID_FIELD_KINDS)[number];

export type PlayerIdField = {
  label: string;
  hint: string;
  placeholder: string;
  kind: IdFieldKind;
  minLength: number;
  maxLength: number;
};

export const defaultPlayerIdField: PlayerIdField = {
  label: "Open ID",
  hint: "เปิดโปรไฟล์ในเกม แล้วคัดลอก Open ID หรือ UID ที่เป็นตัวเลข",
  placeholder: "กรอก Open ID (ตัวเลขเท่านั้น)",
  kind: "digits",
  minLength: 5,
  maxLength: 15,
};

export function isIdFieldKind(value: string): value is IdFieldKind {
  return (ID_FIELD_KINDS as readonly string[]).includes(value);
}

export function toPlayerIdField(
  field:
    | {
        label: string;
        hint: string;
        placeholder: string;
        kind: string;
        minLength: number;
        maxLength: number;
        isActive?: boolean;
      }
    | null
    | undefined,
): PlayerIdField | null {
  if (!field || field.isActive === false || !isIdFieldKind(field.kind)) return null;
  return {
    label: field.label,
    hint: field.hint,
    placeholder: field.placeholder,
    kind: field.kind,
    minLength: field.minLength,
    maxLength: field.maxLength,
  };
}

export function playerIdError(value: string, field: PlayerIdField) {
  const text = value.trim();
  if (!text) return `กรอก ${field.label}`;
  if (field.kind === "digits") {
    const pattern = new RegExp(`^\\d{${field.minLength},${field.maxLength}}$`);
    if (!pattern.test(text)) {
      return `${field.label} เป็นตัวเลข ${field.minLength} ถึง ${field.maxLength} หลัก`;
    }
    return null;
  }
  if (text.length < field.minLength || text.length > field.maxLength) {
    return `${field.label} ต้องมี ${field.minLength} ถึง ${field.maxLength} ตัวอักษร`;
  }
  return null;
}

export function formatStoredPlayerId(label: string, value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return `${label.trim() || "Open ID"} ${trimmed}`;
}

export function orderIdSummary(order: {
  openId: string;
  idFieldLabel: string;
  items: { openId: string; idFieldLabel: string }[];
}) {
  const filled = order.items.filter((item) => item.openId.trim());
  if (filled.length === 0) return formatStoredPlayerId(order.idFieldLabel, order.openId);
  if (filled.length !== order.items.length) return "หลายรหัส";
  const keys = new Set(filled.map((item) => `${item.idFieldLabel}\0${item.openId}`));
  if (keys.size === 1) return formatStoredPlayerId(filled[0].idFieldLabel, filled[0].openId);
  return "หลายรหัส";
}
