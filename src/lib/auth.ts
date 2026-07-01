import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { getDb, hasDatabase } from "@/lib/db";

const cookieName = "stone_leads_session";

function secretKey() {
  return new TextEncoder().encode(process.env.AUTH_SECRET || "local-development-secret-change-me");
}

export async function createSession(user: { id: string; email: string; role: string }) {
  const token = await new SignJWT({ email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;

  try {
    const verified = await jwtVerify(token, secretKey());
    return {
      id: verified.payload.sub || "",
      email: String(verified.payload.email || ""),
      role: String(verified.payload.role || "admin"),
    };
  } catch {
    return null;
  }
}

export async function validateLogin(email: string, password: string) {
  if (hasDatabase()) {
    const db = getDb();
    const user = await db.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      return { id: user.id, email: user.email, role: user.role };
    }
  }

  const envEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const envPassword = process.env.ADMIN_PASSWORD || "change-me";
  if (email === envEmail && password === envPassword) {
    return { id: "env-admin", email, role: "admin" };
  }

  return null;
}
