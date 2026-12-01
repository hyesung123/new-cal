import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "moa_admin_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;

function config() {
  const userId = String(process.env.MOA_ADMIN_USER_ID || "").trim();
  const secret = String(process.env.MOA_SESSION_SECRET || "");
  if (!userId || secret.length < 32) throw new Error("MOA_ADMIN_USER_ID와 32자 이상의 MOA_SESSION_SECRET 설정이 필요합니다.");
  return { userId, secret };
}

function signature(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function sessionCookie(secure = true) {
  const { userId, secret } = config();
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString("base64url");
  const token = `${payload}.${signature(payload, secret)}`;
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure ? "; Secure" : ""}`;
}

export function clearSessionCookie(secure = true) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
}

export function authenticatedUserId(request) {
  let settings;
  try { settings = config(); } catch { return ""; }
  const rawCookie = request.headers?.get ? request.headers.get("cookie") || "" : String(request.headers?.cookie || "");
  const match = rawCookie.split(";").map(part => part.trim()).find(part => part.startsWith(`${COOKIE}=`));
  if (!match) return "";
  const token = match.slice(COOKIE.length + 1);
  const separator = token.lastIndexOf(".");
  if (separator < 1) return "";
  const payload = token.slice(0, separator);
  const provided = Buffer.from(token.slice(separator + 1));
  const expected = Buffer.from(signature(payload, settings.secret));
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return "";
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (data.sub !== settings.userId || !Number.isFinite(data.exp) || data.exp <= Date.now() / 1000) return "";
    return settings.userId;
  } catch { return ""; }
}

export function checkPassword(candidate) {
  const expected = String(process.env.MOA_ADMIN_PASSWORD || "");
  if (!expected) return false;
  const left = createHmac("sha256", "moa-password-check").update(String(candidate || "")).digest();
  const right = createHmac("sha256", "moa-password-check").update(expected).digest();
  return timingSafeEqual(left, right);
}

export function sessionConfigError() {
  try { config(); return ""; }
  catch (error) { return error.message; }
}
