import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE_NAME = "wit_admin_token";
const ISSUER = "wit-insider-club";
const AUDIENCE = "club-admin";
const HOURS = 8;
export const cookieOptions = {
  httpOnly: true, sameSite: "lax", path: "/",
  secure: process.env.NODE_ENV === "production", maxAge: HOURS * 3600,
};

function adminEmail() {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase();
}

function key() {
  if (!process.env.JWT_SECRET) throw new Error("Admin signing is unavailable.");
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

export function loginConfigured() {
  return Boolean(adminEmail() && process.env.ADMIN_PASSWORD && process.env.JWT_SECRET);
}

function digest(value) {
  return createHash("sha256").update(value, "utf8").digest();
}

export function credentialsMatch(email, password) {
  if (!loginConfigured() || typeof email !== "string" || typeof password !== "string") return false;
  const sameEmail = timingSafeEqual(digest(email.trim().toLowerCase()), digest(adminEmail()));
  const samePassword = timingSafeEqual(digest(password), digest(process.env.ADMIN_PASSWORD));
  return sameEmail && samePassword;
}

export function signSession() {
  return new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(adminEmail()).setIssuer(ISSUER).setAudience(AUDIENCE)
    .setIssuedAt().setExpirationTime(`${HOURS}h`).sign(key());
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token || !loginConfigured()) return false;
  try {
    const { payload } = await jwtVerify(token, key(), {
      algorithms: ["HS256"], issuer: ISSUER, audience: AUDIENCE, requiredClaims: ["exp", "iat", "sub"],
    });
    return payload.role === "admin" && payload.sub === adminEmail();
  } catch {
    return false;
  }
}
