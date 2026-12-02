import { createR2Bucket } from "../lib/_r2.js";
import { authenticatedUserId } from "../lib/_session.js";
import worker from "../dist/server/index.js";

export const config = { api: { bodyParser: false } };
const MAX_BODY_BYTES = 4 * 1024 * 1024;

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("요청 데이터가 너무 큽니다."), { status: 413 });
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

function jsonResponse(response, status, data) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(data));
}

export default async function handler(request, response) {
  const method = String(request.method || "GET").toUpperCase();
  const protocol = request.headers["x-forwarded-proto"] || "https";
  const host = request.headers.host || process.env.VERCEL_URL;
  if (!host) return jsonResponse(response, 500, { error: "사이트 주소를 확인할 수 없습니다." });
  const url = new URL(request.url || "/", `${protocol}://${host}`);
  const isCallback = url.pathname === "/api/instagram/callback" && method === "GET";
  const isPublicFeed = url.pathname === "/api/public-feed" && method === "GET";
  const isMcp = url.pathname === "/mcp";
  const adminId = String(process.env.MOA_ADMIN_USER_ID || process.env.MOA_PUBLIC_FEED_USER_ID || "").trim();
  const userId = isCallback || isPublicFeed
    ? ""
    : isMcp
      ? (authenticatedUserId(request) || adminId)
      : authenticatedUserId(request);
  if (!isCallback && !isPublicFeed && !userId) return jsonResponse(response, 401, { error: "로그인이 필요합니다." });

  try {
    const body = ["GET", "HEAD"].includes(method) ? null : await readBody(request);
    const headers = new Headers();
    for (const [key, value] of Object.entries(request.headers)) {
      if (value === undefined || key.toLowerCase() === "oai-authenticated-user-id") continue;
      headers.set(key, Array.isArray(value) ? value.join(", ") : String(value));
    }
    if (userId) headers.set("oai-authenticated-user-id", userId);
    const webRequest = new Request(url, { method, headers, body: body?.length ? body : undefined, duplex: "half" });
    const runtime = {
      BUCKET: createR2Bucket(),
      META_APP_ID: process.env.META_APP_ID,
      META_APP_SECRET: process.env.META_APP_SECRET,
      META_CONFIG_ID: process.env.META_CONFIG_ID,
      META_OAUTH_REDIRECT_URI: process.env.META_OAUTH_REDIRECT_URI,
      MOA_ADMIN_USER_ID: adminId,
      MOA_PUBLIC_FEED_USER_ID: process.env.MOA_PUBLIC_FEED_USER_ID || adminId,
    };
    const result = await worker.fetch(webRequest, runtime);
    response.statusCode = result.status;
    result.headers.forEach((value, key) => response.setHeader(key, value));
    response.end(Buffer.from(await result.arrayBuffer()));
  } catch (error) {
    jsonResponse(response, error?.status || 500, { error: error?.message || "요청을 처리하지 못했습니다." });
  }
}
