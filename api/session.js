import { authenticatedUserId, checkPassword, clearSessionCookie, sessionConfigError, sessionCookie } from "../lib/_session.js";

export const config = { api: { bodyParser: { sizeLimit: "16kb" } } };

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  const secure = process.env.NODE_ENV === "production";

  if (request.method === "GET") {
    const setupError = sessionConfigError();
    if (setupError) return response.status(503).json({ authenticated: false, error: setupError });
    return response.status(200).json({ authenticated: Boolean(authenticatedUserId(request)) });
  }
  if (request.method === "DELETE") {
    response.setHeader("Set-Cookie", clearSessionCookie(secure));
    return response.status(200).json({ authenticated: false });
  }
  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST, DELETE");
    return response.status(405).json({ error: "Method not allowed" });
  }

  if (sessionConfigError()) return response.status(503).json({ error: sessionConfigError() });
  if (!process.env.MOA_ADMIN_PASSWORD) return response.status(503).json({ error: "MOA_ADMIN_PASSWORD 설정이 필요합니다." });
  if (!checkPassword(request.body?.password)) return response.status(401).json({ error: "비밀번호가 맞지 않습니다." });

  try {
    response.setHeader("Set-Cookie", sessionCookie(secure));
    return response.status(200).json({ authenticated: true });
  } catch (error) {
    return response.status(503).json({ error: error.message || "로그인 설정을 확인해 주세요." });
  }
}
