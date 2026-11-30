import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { withDbRetry } from "./db-retry";

export const SESSION_COOKIE = "va_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 heures

function authSecret(): string {
  const secret = process.env["AUTH_SECRET"];
  if (!secret) {
    throw new Error(
      "AUTH_SECRET manquant dans .env : impossible de signer les sessions.",
    );
  }
  return secret;
}

/** Format : scrypt:<sel hex>:<hash hex> */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;

  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");

  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}

function sign(payload: string): string {
  return createHmac("sha256", authSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, exp: Date.now() + SESSION_MAX_AGE * 1000 }),
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

function readSessionToken(token: string): { sub: string } | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      sub?: unknown;
      exp?: unknown;
    };
    if (typeof data.sub !== "string" || typeof data.exp !== "number") return null;
    if (data.exp < Date.now()) return null;
    return { sub: data.sub };
  } catch {
    return null;
  }
}

export const SESSION_USER_FIELDS = ["id", "email", "name", "role"] as const;

export async function getSessionUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = readSessionToken(token);
  if (!session) return null;

  return withDbRetry(async () =>
    db.orm.public.User.where({ id: session.sub })
      .select(...SESSION_USER_FIELDS)
      .first(),
  );
}

/** À appeler au début de chaque action admin. */
export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    throw new Error("Accès refusé");
  }
  return user;
}
