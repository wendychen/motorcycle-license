/**
 * Admin sign-in (server only). One account, configured with environment variables:
 *   ADMIN_USERNAME (default "admin"), ADMIN_PASSWORD, SESSION_SECRET.
 * A successful sign-in sets a signed, HttpOnly session cookie valid for 30 days.
 * Guests never sign in; their progress stays on their own device.
 */
import { createHash, timingSafeEqual } from "node:crypto";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { jwtVerify, SignJWT } from "jose";

const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export function authConfigured() {
  return !!process.env.ADMIN_PASSWORD && !!process.env.SESSION_SECRET;
}

function secret() {
  return new TextEncoder().encode(process.env.SESSION_SECRET);
}

/** Constant-time comparison of hashes, so response time doesn't leak how much matched. */
function same(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(username: string, password: string) {
  if (!authConfigured()) return false;
  const userOk = same(username.trim(), process.env.ADMIN_USERNAME || "admin");
  const passOk = same(password, process.env.ADMIN_PASSWORD!);
  return userOk && passOk;
}

export async function startSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  setCookie(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function endSession() {
  deleteCookie(COOKIE, { path: "/" });
}

export async function isAdmin() {
  const token = getCookie(COOKIE);
  if (!token || !authConfigured()) return false;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/** Best-effort brute-force brake: per-instance counter of recent failures by IP. */
const failures = new Map<string, { count: number; until: number }>();

export function tooManyAttempts(ip: string) {
  const f = failures.get(ip);
  return !!f && f.count >= 5 && Date.now() < f.until;
}

export function noteFailure(ip: string) {
  const f = failures.get(ip);
  const count = f && Date.now() < f.until ? f.count + 1 : 1;
  failures.set(ip, { count, until: Date.now() + 15 * 60 * 1000 });
}

export function clearFailures(ip: string) {
  failures.delete(ip);
}
