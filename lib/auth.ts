import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { COOKIE_NAME, verifyToken } from "@/lib/auth-token";

export { COOKIE_NAME, COOKIE_OPTIONS, createToken } from "@/lib/auth-token";

const BCRYPT_ROUNDS = 12;

export type SessionAdmin = {
  id: string;
  username: string;
  displayName: string | null;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function getSession(): Promise<SessionAdmin | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  const admin = await db.admin.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      username: true,
      displayName: true,
      isActive: true,
    },
  });

  if (!admin || !admin.isActive) return null;

  return {
    id: admin.id,
    username: admin.username,
    displayName: admin.displayName,
  };
}

export async function authenticateAdmin(username: string, password: string) {
  const admin = await db.admin.findUnique({ where: { username } });
  if (!admin || !admin.isActive) return null;

  const valid = await verifyPassword(password, admin.passwordHash);
  if (!valid) return null;

  return {
    id: admin.id,
    username: admin.username,
    displayName: admin.displayName,
  } satisfies SessionAdmin;
}
