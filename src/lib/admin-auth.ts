import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const scryptAsync = promisify(scrypt);
export const ADMIN_SESSION_COOKIE = "enqodex_admin_session";
const sessionLifetimeSeconds = 8 * 60 * 60;

export type AdminSession = { email: string; expiresAt: number };

function sessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) return null;
  return secret;
}

export async function verifyAdminPassword(password: string, encodedHash: string) {
  const [algorithm, salt, encodedKey, extra] = encodedHash.split(":");
  if (algorithm !== "scrypt" || !salt || !encodedKey || extra !== undefined) return false;

  let expected: Buffer;
  try {
    expected = Buffer.from(encodedKey, "base64url");
  } catch {
    return false;
  }
  if (expected.length !== 64) return false;

  const actual = await scryptAsync(password, Buffer.from(salt, "base64url"), 64) as Buffer;
  return timingSafeEqual(actual, expected);
}

export function createAdminSessionToken(email: string) {
  const secret = sessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET must contain at least 32 bytes.");
  const expiresAt = Date.now() + sessionLifetimeSeconds * 1000;
  const payload = Buffer.from(JSON.stringify({ email, expiresAt })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifyToken(token: string): AdminSession | null {
  const secret = sessionSecret();
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!secret || !configuredEmail) return null;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expected = createHmac("sha256", secret).update(payload).digest();
  const received = Buffer.from(signature, "base64url");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<AdminSession>;
    if (session.email !== configuredEmail || typeof session.expiresAt !== "number" || session.expiresAt <= Date.now()) return null;
    return { email: configuredEmail, expiresAt: session.expiresAt };
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return token ? verifyToken(token) : null;
}

export function getAdminSessionLifetime() {
  return sessionLifetimeSeconds;
}
