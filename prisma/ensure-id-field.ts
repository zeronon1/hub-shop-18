import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PrismaClient } from "@prisma/client";
import { defaultPlayerIdField } from "../lib/id-field";

export const DEFAULT_ID_FIELD_ID = "field-open-id";

function loadEnvFile() {
  if (process.env.DATABASE_URL) return;
  try {
    const text = readFileSync(resolve(process.cwd(), ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // prisma db seed injects env before this script runs
  }
}

export async function ensureDefaultIdField(prisma: PrismaClient) {
  const existing = await prisma.idField.findUnique({ where: { id: DEFAULT_ID_FIELD_ID } });
  if (existing) return existing.id;

  await prisma.idField.create({
    data: {
      id: DEFAULT_ID_FIELD_ID,
      label: defaultPlayerIdField.label,
      hint: defaultPlayerIdField.hint,
      placeholder: defaultPlayerIdField.placeholder,
      kind: defaultPlayerIdField.kind,
      minLength: defaultPlayerIdField.minLength,
      maxLength: defaultPlayerIdField.maxLength,
      sortOrder: 0,
      isActive: true,
    },
  });

  await prisma.category.updateMany({
    where: { idFieldId: null },
    data: { idFieldId: DEFAULT_ID_FIELD_ID },
  });

  return DEFAULT_ID_FIELD_ID;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;

if (isDirect) {
  loadEnvFile();
  const prisma = new PrismaClient();
  ensureDefaultIdField(prisma)
    .then(async (id) => {
      console.log(`Default id field ready: ${id}`);
      await prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error(error);
      await prisma.$disconnect();
      process.exit(1);
    });
}
