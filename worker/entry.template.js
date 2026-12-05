const PAGE = __PAGE_JSON__;
const DEFAULT_DATA = () => ({ brands: [], events: [], runs: [], dismissedNotice: false });
const MAX_JSON_BYTES = 4 * 1024 * 1024;
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const GRAPH_VERSION = "v27.0";
const IG_AUTH_SUFFIX = "/instagram-auth.enc";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function actorId(request) {
  return request.headers.get("oai-authenticated-user-id") || "";
}
function userPrefix(userId) {
  return `users/${encodeURIComponent(userId)}`;
}
function dataKey(userId) {
  return `${userPrefix(userId)}/data.json`;
}
function instagramAuthKey(userId) { return `${userPrefix(userId)}${IG_AUTH_SUFFIX}`; }
function bytesToBase64Url(bytes) {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlToBytes(value) {
  const normalized = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}
async function instagramCryptoKey(env, userId) {
  if (!env.META_APP_SECRET) throw new Error("Meta 앱 시크릿 설정이 필요합니다.");
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.META_APP_SECRET), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new TextEncoder().encode("moa-instagram-token-v1"), info: new TextEncoder().encode(userId) }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function saveInstagramAuth(env, userId, value) {
  const key = await instagramCryptoKey(env, userId);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(value)));
  await env.BUCKET.put(instagramAuthKey(userId), JSON.stringify({ version: 1, iv: bytesToBase64Url(iv), ciphertext: bytesToBase64Url(new Uint8Array(encrypted)) }), { httpMetadata: { contentType: "application/json; charset=utf-8" } });
}
async function readInstagramAuth(env, userId) {
  const object = await env.BUCKET.get(instagramAuthKey(userId));
  if (!object) return null;
  const stored = await object.json();
  if (stored?.version !== 1 || !stored.iv || !stored.ciphertext) throw new Error("Instagram 연결 정보를 읽을 수 없습니다. 다시 연결해 주세요.");
  try {
    const key = await instagramCryptoKey(env, userId);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64UrlToBytes(stored.iv) }, key, base64UrlToBytes(stored.ciphertext));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch { throw new Error("Instagram 연결 정보를 복호화할 수 없습니다. 앱 시크릿이 변경되었다면 다시 연결해 주세요."); }
}
async function graphGet(path, params = {}) {
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${path.replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  const response = await fetch(url, { headers: { accept: "application/json" }, redirect: "error" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.error) {
    const error = new Error(result.error?.message || `Meta Graph API 요청에 실패했습니다 (${response.status}).`);
    error.meta = result.error ? { type: result.error.type || "", code: result.error.code ?? null, subcode: result.error.error_subcode ?? null, fbtraceId: result.error.fbtrace_id || "" } : { httpStatus: response.status };
    throw error;
  }
  return result;
}
function callbackUrl(request, env) {
  return env.META_OAUTH_REDIRECT_URI || `${new URL(request.url).origin}/api/instagram/callback`;
}
async function instagramStatus(env, userId) {
  if (!env.BUCKET) throw new Error("저장소 연결을 찾을 수 없습니다.");
  const configured = Boolean(env.META_APP_ID && env.META_APP_SECRET && env.META_CONFIG_ID);
  const auth = env.META_APP_SECRET ? await readInstagramAuth(env, userId) : null;
  return json({ configured, connected: Boolean(auth), accounts: auth?.accounts || [], expiresAt: auth?.expiresAt || null, message: !env.META_APP_ID ? "Meta 앱 ID 설정이 필요합니다." : !env.META_CONFIG_ID ? "Unified Login 구성의 config_id를 등록해야 합니다." : !env.META_APP_SECRET ? "Meta 앱 시크릿을 사이트의 비밀 환경 변수 META_APP_SECRET에 등록해야 합니다." : auth ? "Instagram 프로 계정이 연결되어 있습니다." : "Unified Login 승인을 완료하면 연결됩니다." });
}
async function instagramConnect(request, env, userId) {
  if (!env.META_APP_ID || !env.META_CONFIG_ID || !env.META_APP_SECRET) return json({ error: "Meta 앱 ID, Unified Login config_id, 비밀 환경 변수 META_APP_SECRET 설정이 필요합니다." }, 503);
  if (!env.BUCKET) return json({ error: "저장소 연결을 찾을 수 없습니다." }, 500);
  const redirectUri = callbackUrl(request, env);
  if (new URL(redirectUri).origin !== new URL(request.url).origin || new URL(redirectUri).pathname !== "/api/instagram/callback") return json({ error: "OAuth 콜백 주소 설정이 올바르지 않습니다." }, 500);
  const random = crypto.getRandomValues(new Uint8Array(32));
  const state = bytesToBase64Url(random);
  const stateHash = bytesToBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(state))));
  await env.BUCKET.put(`oauth-states/${stateHash}.json`, JSON.stringify({ userId, createdAt: Date.now(), redirectUri }), { httpMetadata: { contentType: "application/json; charset=utf-8" } });
  const authorize = new URL("https://www.facebook.com/dialog/oauth");
  authorize.searchParams.set("client_id", env.META_APP_ID);
  authorize.searchParams.set("config_id", env.META_CONFIG_ID);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("display", "popup");
  return json({ authorizeUrl: authorize.toString() });
}
function redirectToSite(request, result, stage = "") {
  const url = new URL("/", new URL(request.url).origin);
  url.searchParams.set("instagram", result);
  if (stage) url.searchParams.set("instagram_stage", stage);
  return Response.redirect(url.toString(), 303);
}
async function instagramCallback(request, env) {
  if (!env.BUCKET || !env.META_APP_ID || !env.META_APP_SECRET || !env.META_CONFIG_ID) return new Response("Instagram Unified Login 설정이 완료되지 않았습니다.", { status: 503 });
  const url = new URL(request.url);
  const state = url.searchParams.get("state") || "";
  if (!state || state.length > 256) return redirectToSite(request, "state_error");
  const stateHash = bytesToBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(state))));
  const stateKey = `oauth-states/${stateHash}.json`;
  const stateObject = await env.BUCKET.get(stateKey);
  if (!stateObject) return redirectToSite(request, "state_expired");
  await env.BUCKET.delete(stateKey);
  const savedState = await stateObject.json();
  if (!savedState.userId || Date.now() - savedState.createdAt > 10 * 60 * 1000) return redirectToSite(request, "state_expired");
  if (url.searchParams.has("error")) return redirectToSite(request, "denied");
  const code = url.searchParams.get("code");
  if (!code) return redirectToSite(request, "oauth_error", "token_exchange");
  let stage = "token_exchange";
  try {
    const token = await graphGet("oauth/access_token", { client_id: env.META_APP_ID, client_secret: env.META_APP_SECRET, redirect_uri: savedState.redirectUri || callbackUrl(request, env), code });    if (!token.access_token) throw new Error("Meta에서 액세스 토큰을 받지 못했습니다.");
    stage = "business_lookup";
    const profile = await graphGet("me", { fields: "client_business_id", access_token: token.access_token });
    stage = "account_lookup";
    const accountList = await graphGet("me/assigned_instagram_accounts", { fields: "id,username", limit: 100, access_token: token.access_token });
    const accounts = (Array.isArray(accountList.data) ? accountList.data : []).filter(account => account.id).map(account => ({ id: String(account.id), username: String(account.username || "Instagram 프로 계정") })).slice(0, 100);
    if (!accounts.length) return redirectToSite(request, "account_required");
    const expiresIn = Number(token.expires_in) || 0;
    stage = "save_connection";
    await saveInstagramAuth(env, savedState.userId, { accessToken: token.access_token, clientBusinessId: String(profile.client_business_id || ""), configId: String(env.META_CONFIG_ID), accounts, connectedAt: new Date().toISOString(), expiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null });
    return redirectToSite(request, "connected");
  } catch (error) {
    console.error("Instagram Unified Login callback failed", { stage, meta: error?.meta || null });
    const code = /permission|access|scope/i.test(error.message || "") ? "permission_error" : "oauth_error";
    return redirectToSite(request, code, stage);
  }
}
async function disconnectInstagram(env, userId) {
  await env.BUCKET.delete(instagramAuthKey(userId));
  return json({ disconnected: true });
}
async function recentBrandPosts(env, userId, brandId) {
  const data = await readData(env, userId);
  const brand = data.brands.find(item => item.id === brandId);
  if (!brand) throw new Error("등록된 브랜드를 찾을 수 없습니다.");
  const runDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  let activeRun = data.runs.find(item => item.title === "인스타그램 정기 확인" && item.status === "running" && new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(item.at)) === runDay);
  if (!activeRun) {
    activeRun = { id: crypto.randomUUID(), title: "인스타그램 정기 확인", detail: "등록된 브랜드의 공개 콘텐츠 확인을 시작했습니다.", kind: "info", status: "running", brandsChecked: [], inaccessible: [], at: new Date().toISOString() };
    data.runs.unshift(activeRun);
  }
  if (!activeRun.brandsChecked.includes(brand.id)) activeRun.brandsChecked.push(brand.id);
  activeRun.lastActivityAt = new Date().toISOString();
  data.runs = data.runs.slice(0, 100);
  await writeData(env, userId, data);
  const username = String(brand.handle || "").replace(/^@/, "");
  if (!/^[a-zA-Z0-9._]{1,30}$/.test(username)) throw new Error("브랜드 계정명이 올바르지 않습니다.");
  let auth = await readInstagramAuth(env, userId);
  if (!auth?.accessToken || !auth.accounts?.length) throw new Error("Instagram 프로 계정을 먼저 연결해야 합니다.");
  if (auth.expiresAt && Date.parse(auth.expiresAt) <= Date.now()) throw new Error("Meta 연결이 만료되었습니다. 설정에서 다시 연결해 주세요.");
  const account = auth.accounts[0];
  const fields = `business_discovery.username(${username}){id,username,media.limit(20){id,caption,media_type,media_url,permalink,timestamp,thumbnail_url}}`;
  const result = await graphGet(account.id, { fields, access_token: auth.accessToken });
  const discovery = result.business_discovery;
  const posts = Array.isArray(discovery?.media?.data) ? discovery.media.data.slice(0, 20).map(post => ({ id: String(post.id || ""), caption: String(post.caption || "").slice(0, 5000), type: String(post.media_type || ""), permalink: isHttpUrl(post.permalink) ? post.permalink : "", timestamp: String(post.timestamp || ""), mediaUrl: isHttpUrl(post.media_url) ? post.media_url : "", thumbnailUrl: isHttpUrl(post.thumbnail_url) ? post.thumbnail_url : "" })) : [];
  return { brandId: brand.id, handle: username, connectedAccount: account.username, posts };
}
function isHttpUrl(value) {
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; }
  catch { return false; }
}
async function readData(env, userId) {
  if (!env.BUCKET) throw new Error("저장소 연결을 찾을 수 없습니다.");
  const object = await env.BUCKET.get(dataKey(userId));
  if (!object) return DEFAULT_DATA();
  const data = await object.json();
  return {
    brands: Array.isArray(data.brands) ? data.brands : [],
    events: Array.isArray(data.events) ? data.events : [],
    runs: Array.isArray(data.runs) ? data.runs : [],
    dismissedNotice: Boolean(data.dismissedNotice),
  };
}
function validDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
  const d = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+d) && d.toISOString().slice(0,10) === value;
}
function eventPeriod(event) {
  if (!validDay(event.date)) return null;
  if (validDay(event.endDate) && event.endDate >= event.date) return { start:event.date, end:event.endDate };
  if (event.endDate === event.date) return { start:event.date, end:event.date };
  const match = String(event.note || '').match(/(\d{4}-\d{2}-\d{2})(?:[ T]\d{2}:\d{2})?\s*(?:~|～|–|—|부터)\s*(\d{4}-\d{2}-\d{2})(?!\d)/);
  if (match && validDay(match[1]) && validDay(match[2]) && match[1] <= match[2] && (event.date === match[1] || event.date === match[2])) {
    return { start:match[1], end:match[2] };
  }
  return { start:event.date, end:event.date };
}
function publicFeedEvent(event, brandsById) {
  if (!event || event.status !== "confirmed") return null;
  const period = eventPeriod(event);
  if (!period) return null;
  const sourceUrl = isHttpUrl(event.link) ? event.link : "";
  return {
    title: String(event.title || "").slice(0, 160),
    date: period.start,
    endDate: period.end,
    endTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(event.endTime || "")) ? event.endTime : "",
    type: event.type === "popup" ? "popup" : "event",
    discount: Number.isFinite(Number(event.discount)) ? Number(event.discount) : 0,
    couponDiscount: Number.isFinite(Number(event.couponDiscount)) ? Number(event.couponDiscount) : 0,
    brandName: brandsById.get(String(event.brandId || "")) || "브랜드 미지정",
    sourceUrl,
  };
}
async function publicFeed(env) {
  const userId = String(env.MOA_PUBLIC_FEED_USER_ID || "").trim();
  if (!userId) return json({ error: "공개 피드용 MOA_PUBLIC_FEED_USER_ID 설정이 필요합니다." }, 503);
  const data = await readData(env, userId);
  const brands = data.brands.map(brand => {
    const handle = String(brand.handle || "").replace(/^@/, "").slice(0, 30);
    return {
      name: String(brand.name || "이름 미등록").slice(0, 120),
      handle,
      instagramUrl: /^[a-zA-Z0-9._]{1,30}$/.test(handle) ? `https://www.instagram.com/${encodeURIComponent(handle)}/` : "",
    };
  });
  const brandsById = new Map(data.brands.map(brand => [String(brand.id), String(brand.name || "브랜드 미지정").slice(0, 120)]));
  const events = data.events.map(event => publicFeedEvent(event, brandsById)).filter(Boolean);
  return json({ brands, events, updatedAt: new Date().toISOString() });
}
function decodeImage(value) {
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([a-z0-9+/=]+)$/i.exec(value || "");
  if (!match) return null;
  const bytes = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
  if (bytes.byteLength > 1_200_000) throw new Error("근거 사진은 1.2MB 이하만 저장할 수 있습니다.");
  return { mime: match[1].toLowerCase(), bytes };
}
function safeId(value) {
  const str = String(value || "");
  return /^[a-zA-Z0-9_-]{1,100}$/.test(str) ? str : crypto.randomUUID();
}
async function writeData(env, userId, input) {
  if (!env.BUCKET) throw new Error("저장소 연결을 찾을 수 없습니다.");
  const oldData = await readData(env, userId);
  const brands = Array.isArray(input.brands) ? input.brands.slice(0, 500).filter(item => item && typeof item === "object").map(raw => {
    const brand = { ...raw, id: safeId(raw.id) };
    const photo = typeof raw.avatarPhoto === "string" && raw.avatarPhoto.length <= 240_000 && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(raw.avatarPhoto);
    if (!photo) delete brand.avatarPhoto;
    return brand;
  }) : [];
  const runs = Array.isArray(input.runs) ? input.runs.slice(0, 100) : [];
  const events = Array.isArray(input.events) ? input.events.slice(0, 2000) : [];
  const cleanEvents = [];
  for (const raw of events) {
    if (!raw || typeof raw !== "object") continue;
    const event = { ...raw, id: safeId(raw.id) };
    const image = decodeImage(raw.image);
    if (image) {
      const ext = image.mime.split("/")[1].replace("jpeg", "jpg");
      event.evidenceKey = `${userPrefix(userId)}/evidence/${event.id}.${ext}`;
      event.image = `/api/evidence/${encodeURIComponent(event.id)}`;
      await env.BUCKET.put(event.evidenceKey, image.bytes, { httpMetadata: { contentType: image.mime } });
    }
    cleanEvents.push(event);
  }
  const retainedKeys = new Set(cleanEvents.map(event => event.evidenceKey).filter(Boolean));
  const removedKeys = oldData.events.map(event => event.evidenceKey).filter(key => key && !retainedKeys.has(key));
  if (removedKeys.length) await Promise.all(removedKeys.map(key => env.BUCKET.delete(key)));
  const data = { brands, events: cleanEvents, runs, dismissedNotice: Boolean(input.dismissedNotice) };
  const serialized = JSON.stringify(data);
  if (new TextEncoder().encode(serialized).byteLength > MAX_JSON_BYTES) throw new Error("저장 데이터가 너무 큽니다. 근거 사진을 줄여 주세요.");
  await env.BUCKET.put(dataKey(userId), serialized, { httpMetadata: { contentType: "application/json; charset=utf-8" } });
  return data;
}
async function evidenceResponse(request, env, userId, eventId) {
  const data = await readData(env, userId);
  const event = data.events.find(item => item.id === eventId && item.evidenceKey);
  if (!event) return new Response("Not found", { status: 404 });
  const object = await env.BUCKET.get(event.evidenceKey);
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, { headers: { "content-type": object.httpMetadata?.contentType || "image/jpeg", "cache-control": "private, max-age=300", "x-content-type-options": "nosniff" } });
}

function decodeHtmlAttribute(value) {
  return String(value || "").replace(/&amp;/gi, "&").replace(/&quot;/gi, "\"").replace(/&#39;/gi, "'").replace(/&#x2f;/gi, "/").replace(/\\u0026/gi, "&").replace(/\\\//g, "/");
}
function instagramImageHost(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host.endsWith(".cdninstagram.com") || host.endsWith(".fbcdn.net");
  } catch { return false; }
}
function findInstagramProfileImage(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const property = /\bproperty\s*=\s*(["'])(.*?)\1/i.exec(tag)?.[2]?.toLowerCase();
    if (property !== "og:image") continue;
    const content = /\bcontent\s*=\s*(["'])(.*?)\1/i.exec(tag)?.[2];
    if (content) return decodeHtmlAttribute(content);
  }
  return "";
}
async function profilePhotoResponse(request, env, userId) {
  const data = await readData(env, userId);
  const input = await request.json().catch(() => ({}));
  const brand = data.brands.find(item => item.id === input.brandId);
  if (!brand) return json({ error: "등록된 브랜드를 찾을 수 없습니다." }, 404);
  const handle = String(brand.handle || "").replace(/^@/, "");
  if (!/^[a-zA-Z0-9._]{1,30}$/.test(handle)) return json({ error: "인스타그램 계정명이 올바르지 않습니다." }, 400);
  let imageUrl = "";
  let metaError = "";
  try {
    const auth = await readInstagramAuth(env, userId);
    if (!auth?.accessToken || !auth.accounts?.length) metaError = "moa 설정에서 Meta 계정 연결을 완료해 주세요.";
    else if (auth.expiresAt && Date.parse(auth.expiresAt) <= Date.now()) metaError = "Meta 연결이 만료되어 다시 연결해야 합니다.";
    else {
      const fields = `business_discovery.username(${handle}){username,profile_picture_url}`;
      for (const account of auth.accounts.slice(0, 5)) {
        if (!account?.id) continue;
        try {
          const result = await graphGet(account.id, { fields, access_token: auth.accessToken });
          const profile = result.business_discovery;
          if (String(profile?.username || "").toLowerCase() === handle.toLowerCase() && instagramImageHost(profile.profile_picture_url)) { imageUrl = profile.profile_picture_url; break; }
          metaError = `@${handle} 프로필을 Meta에서 찾지 못했습니다. 공개 비즈니스 또는 크리에이터 계정인지 확인해 주세요.`;
        } catch (error) { metaError = String(error?.message || "Meta Business Discovery 요청에 실패했습니다.").slice(0, 240); }
      }
    }
  } catch (error) { metaError = String(error?.message || "Meta 연결 정보를 읽지 못했습니다.").slice(0, 240); }
  if (!imageUrl) {
    const page = await fetch(`https://www.instagram.com/${encodeURIComponent(handle)}/`, {
      headers: { accept: "text/html,application/xhtml+xml", "accept-language": "ko-KR,ko;q=0.9,en-US;q=0.8", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" },
      redirect: "follow",
    });
    if (!page.ok) return json({ error: `인스타그램 공개 프로필을 가져오지 못했습니다 (${page.status}).${metaError ? ` Meta 조회: ${metaError}` : ""}` }, 502);
    const html = await page.text();
    if (html.length > 5_000_000) return json({ error: "프로필 페이지가 너무 큽니다." }, 502);
    imageUrl = findInstagramProfileImage(html);
  }
  if (!imageUrl || !instagramImageHost(imageUrl)) return json({ error: `인스타그램 페이지에서 프로필 사진을 제공하지 않았습니다.${metaError ? ` Meta 조회: ${metaError}` : ""}` }, 404);
  const imageResponse = await fetch(imageUrl, { headers: { accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8", referer: "https://www.instagram.com/" }, redirect: "follow" });
  if (!imageResponse.ok || !instagramImageHost(imageResponse.url || imageUrl)) return json({ error: "프로필 사진을 불러오지 못했습니다." }, 502);
  let mime = (imageResponse.headers.get("content-type") || "").split(";")[0].toLowerCase();
  if (mime === "image/jpg") mime = "image/jpeg";
  if (!/^image\/(?:jpeg|png|webp)$/.test(mime)) return json({ error: "지원하지 않는 프로필 사진 형식입니다." }, 415);
  const bytes = new Uint8Array(await imageResponse.arrayBuffer());
  if (!bytes.length || bytes.length > 160_000) return json({ error: "프로필 사진 크기가 허용 범위를 벗어났습니다." }, 413);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  return json({ imageDataUrl: `data:${mime};base64,${btoa(binary)}` });
}

const tools = [
  { name: "list_tracked_brands", description: "Read the user's approved brand accounts. Use these accounts as the complete set for each scheduled daily check.", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "get_recent_brand_posts", description: "Read the latest public posts for one tracked brand using Meta Business Discovery. Only Business or Creator accounts are supported. Stories and personal accounts are not available. Report inaccessible accounts instead of guessing.", inputSchema: { type: "object", properties: { brandId: { type: "string" } }, required: ["brandId"], additionalProperties: false } },
  { name: "list_calendar_events", description: "Read confirmed and review-pending events currently stored in the calendar.", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
  { name: "record_event", description: "Save an event found in a source. Use date for the first day and endDate for the last day of a confirmed period. Record exact endTime (24-hour HH:MM) and couponDiscount when the source states them. Use status pending if date or terms are uncertain. Include a direct source URL and screenshot evidence when available; never invent missing details.", inputSchema: { type: "object", properties: { title: { type: "string" }, brandId: { type: "string" }, date: { type: "string", description: "Start date (YYYY-MM-DD), or empty when unknown" }, endDate: { type: "string", description: "Inclusive last day (YYYY-MM-DD), only when explicitly known" }, endTime: { type: "string", pattern: "^(?:[01]\\d|2[0-3]):[0-5]\\d$", description: "End time in Korea local time, 24-hour HH:MM" }, couponDiscount: { type: "number", minimum: 0, maximum: 100 }, type: { type: "string", enum: ["popup", "event"] }, discount: { type: "number", minimum: 0, maximum: 100 }, sourceUrl: { type: "string" }, note: { type: "string" }, evidenceBase64: { type: "string", description: "Optional image data URL for a screenshot of the source" }, status: { type: "string", enum: ["confirmed", "pending"] } }, required: ["title", "brandId", "type", "sourceUrl", "status"], additionalProperties: false } },
  { name: "record_check_run", description: "Record the scheduled or requested brand check, including inaccessible or unverified information. Include every brandId you attempted in brandsChecked; that clears its pending first/manual check request. Do not record success if a source could not be read.", inputSchema: { type: "object", properties: { status: { type: "string", enum: ["success", "partial", "blocked", "failed"] }, detail: { type: "string" }, brandsChecked: { type: "array", items: { type: "string" } }, inaccessible: { type: "array", items: { type: "string" } } }, required: ["status", "detail"], additionalProperties: false } },
];
function toolResult(value, isError = false) {
  return { content: [{ type: "text", text: JSON.stringify(value) }], isError };
}
async function callTool(name, args, env, userId) {
  const data = await readData(env, userId);
  if (name === "list_tracked_brands") return toolResult({ brands: data.brands });
  if (name === "get_recent_brand_posts") return toolResult(await recentBrandPosts(env, userId, String(args.brandId || "")));
  if (name === "list_calendar_events") return toolResult({ events: data.events });
  if (name === "record_event") {
    const title = String(args.title || "").trim();
    const brand = data.brands.find(item => item.id === args.brandId);
    if (!title || !brand || !isHttpUrl(args.sourceUrl)) return toolResult({ error: "행사명, 등록된 브랜드, 유효한 출처 링크가 필요합니다." }, true);
    const duplicate = data.events.find(item => item.link === args.sourceUrl);
    if (duplicate) return toolResult({ saved: false, duplicate: true, event: duplicate, message: "같은 원문 링크의 행사가 이미 등록되어 있습니다." });
    const eventDate = validDay(args.date) ? args.date : "";
    if (args.endDate && (!eventDate || !validDay(args.endDate) || args.endDate < eventDate)) {
      return toolResult({ error: "종료일은 시작일과 같거나 그 이후의 유효한 날짜여야 합니다." }, true);
    }
    const rawDiscount = Number(args.discount);
    const discount = Number.isFinite(rawDiscount) ? Math.max(0, Math.min(100, rawDiscount)) : 0;
    const endTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(String(args.endTime || "")) ? args.endTime : "";
    const rawCoupon = Number(args.couponDiscount);
    const couponDiscount = Number.isFinite(rawCoupon) ? Math.max(0, Math.min(100, rawCoupon)) : 0;
    const event = { id: crypto.randomUUID(), title: title.slice(0, 160), brandId: brand.id, date: eventDate, endDate: args.endDate || "", endTime, couponDiscount, type: args.type === "popup" ? "popup" : "event", discount, link: args.sourceUrl, image: typeof args.evidenceBase64 === "string" ? args.evidenceBase64 : "", note: String(args.note || "").slice(0, 1000), status: args.status === "pending" || !eventDate ? "pending" : "confirmed", createdAt: new Date().toISOString() };
    data.events.push(event);
    const saved = await writeData(env, userId, data);
    return toolResult({ saved: true, event: saved.events.find(item => item.id === event.id), message: event.status === "pending" ? "확인 대기 목록에 저장했습니다." : "캘린더에 저장했습니다." });
  }
  if (name === "record_check_run") {
    const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const run = data.runs.find(item => item.title === "인스타그램 정기 확인" && item.status === "running" && new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(item.at)) === dayKey) || { id: crypto.randomUUID(), title: "인스타그램 정기 확인", at: new Date().toISOString() };
    run.detail = String(args.detail || "").slice(0, 2000);
    run.kind = args.status === "success" ? "success" : args.status === "partial" ? "info" : "warning";
    run.status = args.status || "failed";
    run.brandsChecked = [...new Set([...(run.brandsChecked || []), ...(Array.isArray(args.brandsChecked) ? args.brandsChecked.slice(0,100) : [])])].slice(0,100);
    run.inaccessible = [...new Set([...(run.inaccessible || []), ...(Array.isArray(args.inaccessible) ? args.inaccessible.slice(0,100) : [])])].slice(0,100);
    run.finishedAt = new Date().toISOString();
    run.lastActivityAt = run.finishedAt;
    const existingRunIndex = data.runs.findIndex(item => item.id === run.id);
    if (existingRunIndex >= 0) data.runs[existingRunIndex] = run;
    else data.runs.unshift(run);
    const checked = new Set(run.brandsChecked);
    for (const brand of data.brands) if (checked.has(brand.id)) delete brand.checkRequestedAt;
    data.runs.unshift(run); data.runs = data.runs.slice(0,100);
    await writeData(env, userId, data);
    return toolResult({ saved: true, run });
  }
  return toolResult({ error: `Unknown tool: ${name}` }, true);
}
async function mcp(request, env, userId) {
  let body;
  try { body = await request.json(); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400); }
  const id = body.id ?? null;
  if (body.method === "server/discover") return json({ jsonrpc: "2.0", id, result: { supportedVersions: ["2026-07-28"], capabilities: { tools: {} } } });
  if (body.method === "initialize") return json({ jsonrpc: "2.0", id, result: { protocolVersion: body.params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "moa", version: "1.0.0" } } });
  if (body.method === "tools/list") return json({ jsonrpc: "2.0", id, result: { tools } });
  if (body.method === "tools/call") {
    try { const result = await callTool(body.params?.name, body.params?.arguments || {}, env, userId); return json({ jsonrpc: "2.0", id, result }); }
    catch (error) { return json({ jsonrpc: "2.0", id, result: toolResult({ error: error.message || "저장 실패" }, true) }); }
  }
  if (body.method?.startsWith("notifications/")) return new Response(null, { status: 202 });
  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const userId = String(request.headers.get("oai-authenticated-user-id") || "").trim();

    if (url.pathname === "/mcp") {
      if (request.method === "GET") return new Response(null, { status: 405 });
      if (request.method === "POST") {
        const mcpUserId = userId || String(env.MOA_ADMIN_USER_ID || env.MOA_PUBLIC_FEED_USER_ID || "").trim();
        if (!mcpUserId) return json({ error: "인증이 필요합니다." }, 401);
        return mcp(request, env, mcpUserId);
      }
      return new Response(null, { status: 405 });
    }
    if (url.pathname === "/api/public-feed" && request.method === "GET") {
      const publicUserId = String(env.MOA_PUBLIC_FEED_USER_ID || env.MOA_ADMIN_USER_ID || "").trim();
      if (!publicUserId) return json({ error: "공개 피드 설정이 필요합니다." }, 503);
      const data = await readData(env, publicUserId);
      return json({
        data: {
          brands: data.brands || [],
          events: (data.events || []).filter((item) => item.status !== "pending"),
          runs: data.runs || [],
        },
      });
    }

    if (url.pathname.startsWith("/api/")) {
      if (!userId) return json({ error: "인증이 필요합니다." }, 401);
      try {
        if (url.pathname === "/api/data" && request.method === "GET") return json({ data: await readData(env, userId) });
        if (url.pathname === "/api/data" && request.method === "PUT") {
          const raw = await request.text();
          if (new TextEncoder().encode(raw).byteLength > MAX_JSON_BYTES) return json({ error: "요청 데이터가 너무 큽니다." }, 413);
          const input = JSON.parse(raw);
          return json({ data: await writeData(env, userId, input) });
        }
        if (url.pathname === "/api/instagram/status" && request.method === "GET") return await instagramStatus(env, userId);
        if (url.pathname === "/api/instagram/connect" && request.method === "POST") return await instagramConnect(request, env, userId);
        if (url.pathname === "/api/instagram/connection" && request.method === "DELETE") return await disconnectInstagram(env, userId);
        if (url.pathname === "/api/profile-photo" && request.method === "POST") return await profilePhotoResponse(request, env, userId);
        const evidence = /^\/api\/evidence\/([a-zA-Z0-9_-]{1,100})$/.exec(url.pathname);
        if (evidence && request.method === "GET") return evidenceResponse(request, env, userId, evidence[1]);
        return json({ error: "요청을 찾을 수 없습니다." }, 404);
      } catch (error) { return json({ error: error.message || "저장 처리에 실패했습니다." }, 500); }
    }
    return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
  },
};
