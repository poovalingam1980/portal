/**
 * ============================================================================
 * CEOSVG Cloudflare Worker — Server-Side Class Teacher Login (v2.9)
 * Endpoint: POST /auth/ct-login  (also accepts POST /__auth/ct-login)
 * ============================================================================
 *
 * SECURITY UPGRADE:
 * - Eliminates unauthenticated "PRELOGIN" tokens and client-side reads of
 *   `ceosvg_live/class_teacher_auth/{emis}`.
 * - Verifies SHA-256(`${emisId}::${password}`) on the Worker using
 *   constant-time comparison (`timingSafeHexEqual`).
 * - Enforces per-EMIS + IP rate limiting (max 5 failed attempts / 10 min).
 * - Never returns `passHash` to the browser; returns only safe teacher
 *   profile + a signed Worker session token scoped to `uNo` / `emisId`.
 *
 * INTEGRATION STEPS IN YOUR EXISTING WORKER (`ceosvg-fb-cache`):
 * 1. Paste the helpers + `handleCtServerLogin(request, env, corsHeaders, issueSessionToken)`
 *    into your Worker script.
 * 2. Inside your main `fetch(request, env, ctx)` router (BEFORE `/__d1/` & `/*.json`):
 *
 *    if ((url.pathname === "/auth/ct-login" || url.pathname === "/__auth/ct-login") && request.method === "POST") {
 *      return handleCtServerLogin(request, env, corsHeaders, issueSessionToken);
 *    }
 *
 * 3. Lock down `class_teacher_auth` & reject `"PRELOGIN"` in `/__auth/session`,
 *    `/__d1/node`, and `/*.json` (see `isBlockedPreloginOrAuthRead` below):
 *
 *    // In `/__auth/session`:
 *    if (String(body.uNo || "").trim().toUpperCase() === "PRELOGIN") {
 *      return jsonResp({ ok: false, error: "PRELOGIN_DISABLED" }, 403, corsHeaders);
 *    }
 *
 *    // In `/__d1/node` & `/*.json` GET handlers:
 *    if (isBlockedClassTeacherAuthRead(key, authClaims)) {
 *      return jsonResp({ ok: false, error: "FORBIDDEN_AUTH_NODE" }, 403, corsHeaders);
 *    }
 * ============================================================================
 */

const CT_LOGIN_MAX_FAILS = 5;
const CT_LOGIN_WINDOW_SEC = 600; // 10 minutes
const _ctRateLimitMem = new Map(); // Fallback if KV binding is absent

function jsonResp(payload, status, corsHeaders) {
  return new Response(JSON.stringify(payload), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(corsHeaders || {})
    }
  });
}

async function sha256HexWorker(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(str)));
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time hex string comparison to prevent timing side-channels */
function timingSafeHexEqual(a, b) {
  const sa = String(a || "").trim().toLowerCase();
  const sb = String(b || "").trim().toLowerCase();
  if (!sa || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

/** Rate-limit check & recorder (uses env.CEOSVG_KV if bound, else isolate memory) */
async function checkCtRateLimit(env, rlKey) {
  const now = Date.now();
  const kv = env && (env.CEOSVG_KV || env.KV || env.CACHE_KV);
  if (kv && typeof kv.get === "function") {
    try {
      const raw = await kv.get(rlKey);
      const count = raw ? Number(raw) : 0;
      return { blocked: count >= CT_LOGIN_MAX_FAILS, count };
    } catch (_) {}
  }
  const entry = _ctRateLimitMem.get(rlKey);
  if (entry && entry.expiresAt > now) {
    return { blocked: entry.count >= CT_LOGIN_MAX_FAILS, count: entry.count };
  }
  return { blocked: false, count: 0 };
}

async function recordCtFailedAttempt(env, rlKey) {
  const now = Date.now();
  const kv = env && (env.CEOSVG_KV || env.KV || env.CACHE_KV);
  if (kv && typeof kv.get === "function" && typeof kv.put === "function") {
    try {
      const raw = await kv.get(rlKey);
      const next = (raw ? Number(raw) : 0) + 1;
      await kv.put(rlKey, String(next), { expirationTtl: CT_LOGIN_WINDOW_SEC });
      return next;
    } catch (_) {}
  }
  const prev = _ctRateLimitMem.get(rlKey);
  const next = (prev && prev.expiresAt > now) ? prev.count + 1 : 1;
  _ctRateLimitMem.set(rlKey, { count: next, expiresAt: now + CT_LOGIN_WINDOW_SEC * 1000 });
  return next;
}

async function clearCtFailedAttempts(env, rlKey) {
  const kv = env && (env.CEOSVG_KV || env.KV || env.CACHE_KV);
  if (kv && typeof kv.delete === "function") {
    try { await kv.delete(rlKey); } catch (_) {}
  }
  _ctRateLimitMem.delete(rlKey);
}

/**
 * Reads `ceosvg_live/class_teacher_auth/{emis}` from D1 (adapt table/column
 * names if your D1 schema differs — default matches kv_nodes(k, v) / d1_nodes).
 */
async function readCtAuthRecordFromD1(env, emisId) {
  const db = env && (env.DB || env.CEOSVG_DB || env.D1_DB);
  const key = `ceosvg_live/class_teacher_auth/${emisId}`;
  if (db && typeof db.prepare === "function") {
    // Try common table names used in CEOSVG D1 Worker
    const queries = [
      "SELECT v AS val FROM portal_nodes WHERE k = ?1 LIMIT 1",
      "SELECT val AS val FROM kv_store WHERE k = ?1 LIMIT 1",
      "SELECT value AS val FROM nodes WHERE key = ?1 LIMIT 1"
    ];
    for (const sql of queries) {
      try {
        const row = await db.prepare(sql).bind(key).first();
        if (row && row.val) {
          return typeof row.val === "string" ? JSON.parse(row.val) : row.val;
        }
      } catch (_) {}
    }
  }
  // Optional server-side Firebase fallback (uses Worker secret, never exposed to client)
  const fbBase = (env && env.FIREBASE_DB_URL) || "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";
  const fbAuth = (env && env.FIREBASE_DB_SECRET) ? `?auth=${encodeURIComponent(env.FIREBASE_DB_SECRET)}` : "";
  try {
    const r = await fetch(`${fbBase.replace(/\/+$/, "")}/${key}.json${fbAuth}`);
    if (r && r.ok) {
      const data = await r.json().catch(() => null);
      if (data && typeof data === "object") return data;
    }
  } catch (_) {}
  return null;
}

/**
 * Main POST /auth/ct-login handler
 * @param {Request} request
 * @param {object} env - Cloudflare Worker env bindings (DB, KV, SESSION_SECRET, etc.)
 * @param {object} corsHeaders - Existing CORS headers object from your Worker
 * @param {Function} [issueSessionToken] - Optional existing token signer: async ({ role, uNo, emisId }) => tokenString
 */
export async function handleCtServerLogin(request, env, corsHeaders, issueSessionToken) {
  let body = null;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResp({ ok: false, code: "BAD_JSON", message: "Invalid JSON payload." }, 400, corsHeaders);
  }

  const emisId = String((body && (body.emisId || body.emis)) || "").trim();
  const password = String((body && (body.password || body.pass)) || "").trim();

  if (!emisId || !password || emisId.length > 32 || password.length > 64) {
    return jsonResp({
      ok: false,
      code: "MISSING_CREDENTIALS",
      message: "EMIS ID மற்றும் கடவுச்சொல்லை உள்ளிடவும்."
    }, 400, corsHeaders);
  }

  const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
  const rlKey = `ct_rl:${emisId}:${clientIp}`;
  const rl = await checkCtRateLimit(env, rlKey);
  if (rl.blocked) {
    return jsonResp({
      ok: false,
      code: "RATE_LIMITED",
      message: "அதிக தவறான முயற்சிகள். 10 நிமிடங்கள் கழித்து மீண்டும் முயற்சிக்கவும்."
    }, 429, corsHeaders);
  }

  const rec = await readCtAuthRecordFromD1(env, emisId);
  if (!rec || !rec.passHash || !rec.uNo) {
    await recordCtFailedAttempt(env, rlKey);
    return jsonResp({
      ok: false,
      code: "NOT_MAPPED",
      message: "இந்த EMIS ID வகுப்பாசிரியராகப் பதிவு செய்யப்படவில்லை / Not mapped as Class Teacher."
    }, 404, corsHeaders);
  }

  const computedHash = await sha256HexWorker(`${emisId}::${password}`);
  if (!timingSafeHexEqual(computedHash, rec.passHash)) {
    await recordCtFailedAttempt(env, rlKey);
    return jsonResp({
      ok: false,
      code: "INVALID_PASSWORD",
      message: "கடவுச்சொல் தவறானது / Invalid Password (எ.கா / Ex: 9626@1980)"
    }, 401, corsHeaders);
  }

  await clearCtFailedAttempts(env, rlKey);

  // Build sanitized session object (NEVER include passHash!)
  const assignments = Array.isArray(rec.assignments) && rec.assignments.length > 0
    ? rec.assignments
    : [{ uNo: String(rec.uNo), std: String(rec.std || "10"), secId: String(rec.secId || "A"), schoolNameTa: rec.schoolNameTa || "", schoolNameEn: rec.schoolNameEn || "" }];

  const curStd = String(rec.std || assignments[0].std || "10");
  const curSec = String(rec.secId || assignments[0].secId || "A").trim();
  const allowedSecIds = Array.from(new Set(
    assignments
      .filter(a => a && String(a.std || curStd) === curStd)
      .map(a => String(a.secId || a.sectionId || "").trim())
      .filter(Boolean)
  ));
  if (curSec && !allowedSecIds.includes(curSec)) allowedSecIds.push(curSec);

  const safeSession = {
    emisId: String(rec.emisId || emisId),
    nameTa: String(rec.nameTa || rec.nameEn || emisId),
    nameEn: String(rec.nameEn || ""),
    desig: String(rec.desig || ""),
    uNo: String(rec.uNo),
    std: curStd,
    secId: curSec,
    schoolNameTa: String(rec.schoolNameTa || (assignments[0] && assignments[0].schoolNameTa) || ""),
    schoolNameEn: String(rec.schoolNameEn || (assignments[0] && assignments[0].schoolNameEn) || ""),
    assignments,
    allowedSecIds
  };

  // Issue signed Worker session token using your existing signer
  let token = "";
  if (typeof issueSessionToken === "function") {
    token = await issueSessionToken({
      role: "school",
      subRole: "class_teacher",
      uNo: safeSession.uNo,
      emisId: safeSession.emisId,
      allowedSecIds: safeSession.allowedSecIds
    });
  }

  return jsonResp({
    ok: true,
    token,
    session: safeSession
  }, 200, corsHeaders);
}

/**
 * Guard helper for `/__d1/node` and `/*.json` GET routes:
 * Prevents any non-admin client from reading `class_teacher_auth/*` hashes.
 */
export function isBlockedClassTeacherAuthRead(key, authClaims) {
  const k = String(key || "").replace(/^\/+/, "").toLowerCase();
  if (!k.startsWith("ceosvg_live/class_teacher_auth")) return false;
  const role = String((authClaims && authClaims.role) || "").toLowerCase();
  // Only authenticated Admin / Super Admin may inspect class_teacher_auth nodes
  return role !== "admin" && role !== "superadmin";
}