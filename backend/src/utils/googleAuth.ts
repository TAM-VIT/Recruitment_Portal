import crypto from "crypto";
import jwt from "jsonwebtoken";
import { STUDENT_EMAIL_DOMAIN } from "../config";
import { HttpError } from "../errors";

// Checks the "credential" (a signed ID token) that Google gives the website after "Sign in with Google".
// Google signs it with one of its public keys; we fetch those keys (and keep them until Google says they expire),
// check the signature, that it was issued for OUR app, that it hasn't expired, and that the account is a verified
// @vitstudent.ac.in Google Workspace account. Nothing about the student is ever sent to Google.

const CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const ISSUERS: [string, ...string[]] = ["https://accounts.google.com", "accounts.google.com"];

interface Jwk {
  kid?: string;
  kty?: string;
  n?: string;
  e?: string;
}
let cache: { keys: Map<string, crypto.KeyObject>; expiresAt: number } | null = null;

async function loadKeys(force = false): Promise<Map<string, crypto.KeyObject>> {
  if (!force && cache && cache.expiresAt > Date.now()) return cache.keys;
  let res: Response;
  try {
    res = await fetch(CERTS_URL);
  } catch {
    throw new HttpError(503, "Couldn't reach Google to check the sign-in. Please try again.", "GOOGLE_UNAVAILABLE");
  }
  if (!res.ok) throw new HttpError(503, "Couldn't reach Google to check the sign-in. Please try again.", "GOOGLE_UNAVAILABLE");
  const body = (await res.json()) as { keys?: Jwk[] };
  const keys = new Map<string, crypto.KeyObject>();
  for (const k of body.keys ?? []) {
    if (k.kty === "RSA" && k.kid && k.n && k.e) keys.set(k.kid, crypto.createPublicKey({ key: k as any, format: "jwk" }));
  }
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  cache = { keys, expiresAt: Date.now() + Math.min(Math.max(maxAge, 60), 6 * 3600) * 1000 };
  return keys;
}

export interface GoogleProfile {
  email: string;
  name: string;
  picture: string | null;
}

const invalid = () => new HttpError(401, "Google sign-in couldn't be verified. Please try again.", "GOOGLE_INVALID");

export async function verifyGoogleCredential(credential: string, clientId: string): Promise<GoogleProfile> {
  const decoded = jwt.decode(credential, { complete: true });
  const kid = decoded && typeof decoded === "object" ? decoded.header.kid : undefined;
  if (!kid) throw invalid();

  let key = (await loadKeys()).get(kid);
  if (!key) key = (await loadKeys(true)).get(kid); // Google rotates its keys now and then
  if (!key) throw invalid();

  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(credential, key, {
      algorithms: ["RS256"],
      audience: clientId,
      issuer: ISSUERS,
      clockTolerance: 60,
    }) as jwt.JwtPayload;
  } catch {
    throw invalid();
  }

  const email = String(payload.email ?? "").trim().toLowerCase();
  const notAllowed = () =>
    new HttpError(403, `Please sign in with your @${STUDENT_EMAIL_DOMAIN} Google account`, "EMAIL_NOT_ALLOWED");
  if (payload.email_verified !== true) throw notAllowed();
  // the account must be a VIT Google Workspace account (hd), not just an address that ends the same way
  if (!email.endsWith(`@${STUDENT_EMAIL_DOMAIN}`) || String(payload.hd ?? "").toLowerCase() !== STUDENT_EMAIL_DOMAIN) {
    throw notAllowed();
  }

  const name = String(payload.name ?? "").trim() || email.split("@")[0];
  return { email, name: name.slice(0, 100), picture: typeof payload.picture === "string" ? payload.picture : null };
}

// for tests: forget the downloaded keys
export function resetGoogleKeyCache() {
  cache = null;
}
