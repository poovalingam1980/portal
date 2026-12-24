// Cloudflare Worker: ceosvg-fb-cache (v10.57 — D1 Exemption Certificate Vault + Auto-Extract Bloat Guard + 1-Click District Cleanup + — EBS Anti-Rollback Server-Side Deep Merge + 5-Slot Snapshot History & 1-Click Restore + — Field-Level Delta Merge for ra_merge_section + EMIS Staffs Bank Lookup API + — Auto-Clean Stale #__chunk_ Rows + — Dynamic *.ceosvg.in CORS + Daily D1 Cron Backup + Server-Side Immutable Audit Log + SSO + D1 Primary)
// Bindings required: CEOSVG_CACHE_KV (KV Namespace), CEOSVG_D1 (D1 Database: ceosvg-portal-db)
// Optional Secret for Auth Enforcement: SESSION_SECRET (Settings -> Variables & Secrets -> Add Secret)
const FIREBASE_BASE = "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";

// v10.46 Dynamic *.ceosvg.in CORS Allowlist (auto-allows all *.ceosvg.in subdomains + optional ALLOWED_ORIGINS env)
const CEOSVG_ORIGIN_RE_V1046 = /^https:\/\/([a-z0-9-]+\.)?ceosvg\.in$/i;

function isAllowedCeosvgOriginV1046(origin, env) {
  const o = String(origin || "").trim();
  if (!o) return false;
  if (CEOSVG_ORIGIN_RE_V1046.test(o)) return true;
  const extra = env && env.ALLOWED_ORIGINS ? String(env.ALLOWED_ORIGINS) : "";
  if (extra) {
    const list = extra.split(",").map(s => s.trim()).filter(Boolean);
    if (list.includes(o)) return true;
  }
  if (env && String(env.ALLOW_LOCALHOST_CORS || "").trim() === "1") {
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(o)) return true;
  }
  return false;
}

function buildCorsHeadersV1046(request, env) {
  const reqOrigin = request && request.headers ? (request.headers.get("Origin") || "").trim() : "";
  const allowed = isAllowedCeosvgOriginV1046(reqOrigin, env);
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CEOSVG-Token",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
  if (allowed) {
    headers["Access-Control-Allow-Origin"] = reqOrigin;
  }
  return { headers, origin: reqOrigin, allowed };
}

function applyCorsToResponseV1046(response, corsInfo) {
  const res = new Response(response.body, response);
  res.headers.delete("Access-Control-Allow-Origin");
  for (const [k, v] of Object.entries(corsInfo.headers)) {
    res.headers.set(k, v);
  }
  return res;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CEOSVG-Token",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};

const CACHE_RULES = [
  { prefix: "ceosvg_live/master_schools_by_uno", ttl: 3600 },
  { prefix: "ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS", ttl: 3600 },
  { prefix: "ceosvg_live/exam_centres_10", ttl: 3600 },
  { prefix: "ceosvg_live/exam_centres_12", ttl: 3600 },
  { prefix: "ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1", ttl: 3600 },
  { prefix: "ceosvg_live/school_auth", ttl: 600 },
  { prefix: "ceosvg_live/stores/CEOSVG_SCHOOL_AUTH", ttl: 600 },
  { prefix: "ceosvg_live/school_summary_index", ttl: 300 },
  { prefix: "ceosvg_live/verified_otp_vault", ttl: 300 },
  { prefix: "ceosvg_live/site_maintenance", ttl: 120 },
  { prefix: "ceosvg_live/stores/CEOSVG_PORTAL_CFG", ttl: 300 },
  { prefix: "ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES", ttl: 300 },
  { prefix: "ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1", ttl: 300 },
  { prefix: "ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", ttl: 300 },
  { prefix: "ceosvg_live/stores/CEOSVG_CIRCULARS", ttl: 300 },
  { prefix: "ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT", ttl: 600 }
];

function getTtlForPath(cleanPath) {
  for (const r of CACHE_RULES) { if (cleanPath.startsWith(r.prefix)) return r.ttl; }
  return 180;
}

function getParentCacheKeys(cleanPath) {
  const parts = String(cleanPath || "").split("/").filter(Boolean);
  const keys = new Set();
  let cur = "";
  for (const p of parts) { cur = cur ? (cur + "/" + p) : p; keys.add(cur); }
  return Array.from(keys);
}

    // v10.43 B-Tree Prefix Range Helper (uses PRIMARY KEY index directly; cuts D1 Rows Read by 90%+)
    function d1PrefixEnd(prefix) {
      const p = String(prefix || "");
      if (!p) return " ";
      return p.slice(0, -1) + String.fromCharCode(p.charCodeAt(p.length - 1) + 1);
    }
async function ensureD1Table(env) {
  if (!env || !env.CEOSVG_D1) return;
  await env.CEOSVG_D1.prepare("CREATE TABLE IF NOT EXISTS portal_kv_store (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at INTEGER NOT NULL)").run();
}

function b64UrlEncode(str) {
  return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecode(b64) {
  const norm = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 ? norm + "=".repeat(4 - (norm.length % 4)) : norm;
  return decodeURIComponent(escape(atob(pad)));
}

async function hmacSign(secret, data) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function issueSessionToken(secret, payload) {
  const bodyB64 = b64UrlEncode(JSON.stringify(payload));
  const sig = await hmacSign(secret, bodyB64);
  return bodyB64 + "." + sig;
}

async function verifySessionToken(request, env) {
  const secret = env && env.SESSION_SECRET ? String(env.SESSION_SECRET).trim() : "";
  if (!secret) return { ok: true, enforced: false, role: "open", uNo: "ALL" };
  const authHdr = request.headers.get("Authorization") || "";
  const tok = authHdr.startsWith("Bearer ") ? authHdr.slice(7).trim() : (request.headers.get("X-CEOSVG-Token") || "").trim();
  if (!tok || !tok.includes(".")) return { ok: false, enforced: true, error: "Missing Bearer token" };
  const parts = tok.split(".");
  if (parts.length !== 2) return { ok: false, enforced: true, error: "Malformed token" };
  const expected = await hmacSign(secret, parts[0]);
  if (expected !== parts[1]) return { ok: false, enforced: true, error: "Invalid token signature" };
  try {
    const payload = JSON.parse(b64UrlDecode(parts[0]));
    if (!payload.exp || Date.now() > Number(payload.exp)) return { ok: false, enforced: true, error: "Token expired" };
    return { ok: true, enforced: true, role: String(payload.role || "school"), uNo: String(payload.uNo || "") };
  } catch (e) {
    return { ok: false, enforced: true, error: "Corrupt token payload" };
  }
}

function jsonResp(obj, status, extraHeaders) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", ...(extraHeaders || {}) }
  });
}


// v10.44: Constant-time hex comparison & per-EMIS/IP rate limiting for POST /auth/ct-login
const CT_LOGIN_MAX_FAILS = 5;
const CT_LOGIN_WINDOW_SEC = 600; // 10 minutes
const _ctRateLimitMem = new Map();

function timingSafeHexEqual(a, b) {
  const sa = String(a || "").trim().toLowerCase();
  const sb = String(b || "").trim().toLowerCase();
  if (!sa || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

async function checkCtRateLimit(env, rlKey) {
  const now = Date.now();
  if (env && env.CEOSVG_CACHE_KV) {
    try {
      const raw = await env.CEOSVG_CACHE_KV.get(rlKey);
      const count = raw ? Number(raw) : 0;
      return { blocked: count >= CT_LOGIN_MAX_FAILS, count };
    } catch (e) {}
  }
  const entry = _ctRateLimitMem.get(rlKey);
  if (entry && entry.expiresAt > now) return { blocked: entry.count >= CT_LOGIN_MAX_FAILS, count: entry.count };
  return { blocked: false, count: 0 };
}

async function recordCtFailedAttempt(env, rlKey) {
  const now = Date.now();
  if (env && env.CEOSVG_CACHE_KV) {
    try {
      const raw = await env.CEOSVG_CACHE_KV.get(rlKey);
      const next = (raw ? Number(raw) : 0) + 1;
      await env.CEOSVG_CACHE_KV.put(rlKey, String(next), { expirationTtl: CT_LOGIN_WINDOW_SEC });
      return next;
    } catch (e) {}
  }
  const prev = _ctRateLimitMem.get(rlKey);
  const next = (prev && prev.expiresAt > now) ? prev.count + 1 : 1;
  _ctRateLimitMem.set(rlKey, { count: next, expiresAt: now + CT_LOGIN_WINDOW_SEC * 1000 });
  return next;
}

async function clearCtFailedAttempts(env, rlKey) {
  if (env && env.CEOSVG_CACHE_KV) {
    try { await env.CEOSVG_CACHE_KV.delete(rlKey); } catch (e) {}
  }
  _ctRateLimitMem.delete(rlKey);
}

function isClassTeacherAuthKey(key) {
  return String(key || "").replace(/^\/+/, "").toLowerCase().startsWith("ceosvg_live/class_teacher_auth");
}


// === v10.46 Server-Side Immutable Audit Log & Automated Daily D1 Cron Backup Helpers ===
const AUDIT_LOG_RETENTION_DAYS_V1046 = 90;
const BACKUP_RETENTION_COUNT_V1046 = 7;
const BACKUP_CHUNK_MAX_BYTES_V1046 = 450000; // ~450 KB per D1 row (safe under 1 MB D1 limit)

const AUDITED_WRITE_PATHS_V1046 = new Set([
  "__d1/upsert",
  "__d1/ra_merge_section",
  "__d1/migrate_ra_split",
  "__purge",
  "__invalidate",
  "__auth/login",
  "__auth/sso-issue",
  "__auth/sso-exchange",
  "__auth/session",
  "auth/ct-login",
  "__auth/ct-login",
  "__d1/backups/run",
  "__d1/ebs_snapshots/restore",
  "__d1/exemption_cert/upload",
  "__d1/exemption_cert/cleanup_all",
  "__r2/circular/upload",
  "__r2/migrate_d1_certs",
  "__r2/migrate_drive_certs"
]);

async function ensureAuditLogTableV1046(env) {
  if (!env || !env.CEOSVG_D1) return;
  await env.CEOSVG_D1.prepare(
    "CREATE TABLE IF NOT EXISTS server_audit_log (" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
    "ts INTEGER NOT NULL, " +
    "ts_iso TEXT NOT NULL, " +
    "actor_role TEXT NOT NULL, " +
    "actor_id TEXT NOT NULL, " +
    "method TEXT NOT NULL, " +
    "path TEXT NOT NULL, " +
    "status INTEGER NOT NULL, " +
    "ip_hash TEXT, " +
    "origin TEXT, " +
    "summary TEXT)"
  ).run();
  await env.CEOSVG_D1.prepare("CREATE INDEX IF NOT EXISTS idx_server_audit_log_ts ON server_audit_log(ts DESC)").run();
}

async function hashIpShortV1046(ip) {
  const raw = String(ip || "").trim();
  if (!raw) return "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ceosvg-ip:" + raw));
  return Array.from(new Uint8Array(buf)).slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function writeServerAuditLogV1046(env, entry) {
  if (!env || !env.CEOSVG_D1) return;
  try {
    await ensureAuditLogTableV1046(env);
    const now = Date.now();
    await env.CEOSVG_D1.prepare(
      "INSERT INTO server_audit_log (ts, ts_iso, actor_role, actor_id, method, path, status, ip_hash, origin, summary) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(
      now,
      new Date(now).toISOString(),
      String(entry.actorRole || "anonymous").slice(0, 40),
      String(entry.actorId || "-").slice(0, 64),
      String(entry.method || "POST").slice(0, 12),
      String(entry.path || "").slice(0, 180),
      Number(entry.status || 0),
      String(entry.ipHash || "").slice(0, 24),
      String(entry.origin || "").slice(0, 120),
      String(entry.summary || "").slice(0, 300)
    ).run();
  } catch (err) {
    console.warn("[v10.46 audit-log write failed]", String(err && err.message ? err.message : err));
  }
}

async function ensureBackupTablesV1046(env) {
  if (!env || !env.CEOSVG_D1) return;
  await env.CEOSVG_D1.prepare(
    "CREATE TABLE IF NOT EXISTS d1_auto_backups (" +
    "backup_id TEXT PRIMARY KEY, " +
    "created_at INTEGER NOT NULL, " +
    "created_iso TEXT NOT NULL, " +
    "trigger_type TEXT NOT NULL, " +
    "row_count INTEGER NOT NULL, " +
    "total_bytes INTEGER NOT NULL, " +
    "chunk_count INTEGER NOT NULL, " +
    "status TEXT NOT NULL)"
  ).run();
  await env.CEOSVG_D1.prepare(
    "CREATE TABLE IF NOT EXISTS d1_auto_backup_chunks (" +
    "backup_id TEXT NOT NULL, " +
    "chunk_idx INTEGER NOT NULL, " +
    "payload TEXT NOT NULL, " +
    "PRIMARY KEY (backup_id, chunk_idx))"
  ).run();
}

async function runD1SnapshotBackupV1046(env, triggerType) {
  if (!env || !env.CEOSVG_D1) return { ok: false, error: "CEOSVG_D1 not bound" };
  await ensureD1Table(env);
  await ensureBackupTablesV1046(env);

  const now = Date.now();
  const iso = new Date(now).toISOString();
  const backupId = "bk_" + iso.replace(/[-:TZ.]/g, "").slice(0, 14) + "_" + Math.random().toString(36).slice(2, 6);

  // v10.57 RAM-Safe Cron Backup: small PAGE_SIZE=25 + exclude redundant/binary/legacy buckets so Worker stays well under 128 MB RAM & D1 limits
  const PAGE_SIZE = 25;
  const MAX_SINGLE_ROW_BYTES_V1054 = 850000;
  const EXCLUDE_FILTER_SQL =
    "k NOT LIKE 'ceosvg_live/backup_prev/%' " +
    "AND k NOT LIKE 'ceosvg_live/backup_hist/%' " +
    "AND k NOT LIKE 'ceosvg_live/exemption_certificates/%' " +
    "AND k NOT LIKE 'ceosvg_live/ebs_2026_27/%' " +
    "AND k NOT LIKE '__sso_code/%'";

  let lastKey = "";
  let totalRows = 0;
  let totalBytes = 0;
  let skippedLarge = 0;
  let chunkIdx = 0;
  let currentChunkItems = [];
  let currentChunkBytes = 2;

  async function flushChunk() {
    if (!currentChunkItems.length) return;
    const payload = JSON.stringify(currentChunkItems);
    await env.CEOSVG_D1.prepare(
      "INSERT OR REPLACE INTO d1_auto_backup_chunks (backup_id, chunk_idx, payload) VALUES (?, ?, ?)"
    ).bind(backupId, chunkIdx, payload).run();
    chunkIdx++;
    currentChunkItems = [];
    currentChunkBytes = 2;
  }

  try {
    while (true) {
      const res = lastKey
        ? await env.CEOSVG_D1.prepare("SELECT k, v, updated_at FROM portal_kv_store WHERE k > ? AND " + EXCLUDE_FILTER_SQL + " ORDER BY k ASC LIMIT ?").bind(lastKey, PAGE_SIZE).all()
        : await env.CEOSVG_D1.prepare("SELECT k, v, updated_at FROM portal_kv_store WHERE " + EXCLUDE_FILTER_SQL + " ORDER BY k ASC LIMIT ?").bind(PAGE_SIZE).all();
      const rows = (res && res.results) ? res.results : [];
      if (!rows.length) break;

      for (const r of rows) {
        const k = String(r.k || "");
        const v = String(r.v || "");
        lastKey = k;
        const recBytes = k.length + v.length + 24;
        if (recBytes > MAX_SINGLE_ROW_BYTES_V1054) {
          skippedLarge++;
          continue;
        }
        const rec = { k, v, u: Number(r.updated_at || 0) };
        if (currentChunkItems.length > 0 && (currentChunkBytes + recBytes) > BACKUP_CHUNK_MAX_BYTES_V1046) {
          await flushChunk();
        }
        currentChunkItems.push(rec);
        currentChunkBytes += recBytes;
        totalRows++;
        totalBytes += v.length;
        if (currentChunkBytes >= BACKUP_CHUNK_MAX_BYTES_V1046) {
          await flushChunk();
        }
      }
      if (rows.length < PAGE_SIZE) break;
    }
    await flushChunk();

    const statusStr = skippedLarge > 0 ? ("COMPLETED_SKIPPED_" + skippedLarge) : "COMPLETED";
    await env.CEOSVG_D1.prepare(
      "INSERT INTO d1_auto_backups (backup_id, created_at, created_iso, trigger_type, row_count, total_bytes, chunk_count, status) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(backupId, now, iso, String(triggerType || "cron"), totalRows, totalBytes, chunkIdx, statusStr).run();
  } catch (err) {
    try {
      await env.CEOSVG_D1.prepare("DELETE FROM d1_auto_backup_chunks WHERE backup_id = ?").bind(backupId).run();
    } catch (_ce) {}
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }

  // Retention: keep latest BACKUP_RETENTION_COUNT_V1046 snapshots
  const oldList = await env.CEOSVG_D1.prepare(
    "SELECT backup_id FROM d1_auto_backups ORDER BY created_at DESC LIMIT -1 OFFSET ?"
  ).bind(BACKUP_RETENTION_COUNT_V1046).all();
  const toDelete = (oldList && oldList.results) ? oldList.results.map(r => r.backup_id) : [];
  for (const oldId of toDelete) {
    await env.CEOSVG_D1.prepare("DELETE FROM d1_auto_backup_chunks WHERE backup_id = ?").bind(oldId).run();
    await env.CEOSVG_D1.prepare("DELETE FROM d1_auto_backups WHERE backup_id = ?").bind(oldId).run();
  }

  // Prune server_audit_log older than 90 days
  try {
    await ensureAuditLogTableV1046(env);
    const cutoff = now - (AUDIT_LOG_RETENTION_DAYS_V1046 * 86400 * 1000);
    await env.CEOSVG_D1.prepare("DELETE FROM server_audit_log WHERE ts < ?").bind(cutoff).run();
  } catch (e) {}

  return {
    ok: true,
    backup_id: backupId,
    created_at: now,
    created_iso: iso,
    trigger_type: String(triggerType || "cron"),
    row_count: totalRows,
    total_bytes: totalBytes,
    chunk_count: chunkIdx,
    pruned_old_backups: toDelete.length
  };
}

async function handleFetchV1047(request, env, ctx, url, pathname, corsInfo) {
    const authEnforced = Boolean(env && env.SESSION_SECRET && String(env.SESSION_SECRET).trim());

    // 1) Health check
    if (pathname === "" || pathname === "__health") {
      return jsonResp({
        ok: true, service: "ceosvg-fb-cache", version: "v10.51", corsMode: "dynamic-*.ceosvg.in", cronBackupEnabled: true, serverAuditLog: true,
        kvBound: Boolean(env && env.CEOSVG_CACHE_KV),
        d1Bound: Boolean(env && env.CEOSVG_D1),
        authEnforced,
        ts: new Date().toISOString()
      });
    }

    // Helper (v10.43): Salted SHA-256 hex digest using WebCrypto for server-side login verification
    async function sha256HexServer(str) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(str || "")));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }

    // === v10.45 Helpers: Sanitized School Profile Resolver (U.No or 11-digit UDISE), Token Verifier & SSO Allowlist ===
    const SSO_ALLOWED_ORIGINS_V1045 = new Set([
      "https://cg.ceosvg.in",
      "https://portal.ceosvg.in"
    ]);

    function sanitizeSchoolProfileV1045(sch, authRec) {
      if (!sch || typeof sch !== "object") return null;
      const a = (authRec && typeof authRec === "object") ? authRec : {};
      return {
        uNo: String(sch.uNo || "").trim(),
        udiseNo: String(sch.udiseNo || "").trim(),
        dgeNo: String(sch.dgeNo || "").trim(),
        nameTa: String(sch.nameTa || sch.nameEn || "").trim(),
        nameEn: String(sch.nameEn || sch.nameTa || "").trim(),
        block: String(sch.block || "").trim(),
        assembly: String(sch.assembly || "").trim(),
        mgmt1: String(sch.mgmt1 || "").trim(),
        level: String(sch.level || "").trim(),
        hmName: String(sch.hmName || a.hmName || "").trim(),
        hmTa: String(sch.hmTa || a.hmTa || "").trim(),
        mobile: String(sch.mobile || a.phone || "").trim(),
        email: String(sch.email || a.email || "").trim()
      };
    }

    async function resolveSchoolByIdentifierV1045(rawId) {
      const id = String(rawId || "").trim();
      if (!id || !env || !env.CEOSVG_D1) return { uNo: "", school: null };
      await ensureD1Table(env);
      const isUdise = /^\d{11}$/.test(id);

      // Fast path 1: Direct U.No lookup in master_schools_by_uno/{uNo}
      if (!isUdise) {
        const directRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/master_schools_by_uno/" + id).first();
        if (directRow && directRow.v) {
          try {
            const sch = JSON.parse(directRow.v);
            if (sch && typeof sch === "object") return { uNo: String(sch.uNo || id).trim(), school: sch };
          } catch (e) {}
        }
      }

      // Fast path 2: Search CEOSVG_MASTER_SCHOOLS store (handles 11-digit UDISE or fallback U.No)
      const listRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS").first();
      if (listRow && listRow.v) {
        try {
          const arr = JSON.parse(listRow.v);
          if (Array.isArray(arr)) {
            const hit = arr.find(s => s && (
              (isUdise && String(s.udiseNo || "").trim() === id) ||
              (!isUdise && String(s.uNo || "").trim() === id)
            ));
            if (hit) return { uNo: String(hit.uNo || "").trim(), school: hit };
          }
        } catch (e) {}
      }

      // Fast path 3: B-Tree prefix scan over master_schools_by_uno/ (if CEOSVG_MASTER_SCHOOLS was not cached in D1)
      if (isUdise) {
        const pref = "ceosvg_live/master_schools_by_uno/";
        const end = d1PrefixEnd(pref);
        const rows = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? LIMIT 400").bind(pref, end).all();
        if (rows && Array.isArray(rows.results)) {
          for (const r of rows.results) {
            try {
              const sch = JSON.parse(r.v);
              if (sch && String(sch.udiseNo || "").trim() === id) {
                const resolvedU = String(sch.uNo || String(r.k || "").slice(pref.length)).trim();
                return { uNo: resolvedU, school: sch };
              }
            } catch (e) {}
          }
        }
      }

      return { uNo: isUdise ? "" : id, school: null };
    }

    async function verifyRawTokenV1045(tok) {
      const cleanTok = String(tok || "").trim();
      if (!cleanTok || !cleanTok.includes(".")) return { ok: false, error: "Missing or malformed token" };
      const parts = cleanTok.split(".");
      if (parts.length !== 2) return { ok: false, error: "Malformed token" };
      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";
      const expected = await hmacSign(secret, parts[0]);
      if (!timingSafeHexEqual(expected, parts[1])) return { ok: false, error: "Invalid token signature" };
      try {
        const payload = JSON.parse(b64UrlDecode(parts[0]));
        if (!payload || !payload.exp || Date.now() > Number(payload.exp)) {
          return { ok: false, error: "Token expired" };
        }
        return {
          ok: true,
          role: String(payload.role || "school"),
          uNo: String(payload.uNo || ""),
          exp: Number(payload.exp),
          aud: String(payload.aud || "portal.ceosvg.in"),
          verified: Boolean(payload.verified)
        };
      } catch (e) {
        return { ok: false, error: "Corrupt token payload" };
      }
    }

    function extractBearerOrBodyTokenV1045(req, bodyObj, urlObj) {
      const authHdr = req.headers.get("Authorization") || "";
      if (authHdr.startsWith("Bearer ")) return authHdr.slice(7).trim();
      const xTok = (req.headers.get("X-CEOSVG-Token") || "").trim();
      if (xTok) return xTok;
      if (bodyObj && bodyObj.token) return String(bodyObj.token).trim();
      if (urlObj && urlObj.searchParams.get("token")) return String(urlObj.searchParams.get("token")).trim();
      return "";
    }

    // 2A) v10.45 Server-Side Credential Verification Login (POST /__auth/login -> U.No OR 11-digit UDISE + Sanitized School Profile + Scoped HMAC Token)
    if (pathname === "__auth/login" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      const role = ["superadmin", "officer", "school"].includes(String(body.role || "")) ? String(body.role) : "school";
      const rawPass = String(body.password || "").trim();
      const rawSchoolId = String(body.uNo || body.udiseNo || body.loginId || "").trim();
      const username = String(body.username || "").trim().toLowerCase();
      if (!rawPass) return jsonResp({ ok: false, error: "Password required" }, 400);
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      const SALT = "CEOSVG_SEC_SALT_2026_V4::";
      const passHash = await sha256HexServer(SALT + rawPass);
      const passHashUp = await sha256HexServer(SALT + rawPass.toUpperCase());
      let verified = false;
      let resolvedUNo = rawSchoolId;
      let schoolProfile = null;

      if (role === "school" && rawSchoolId) {
        const resolved = await resolveSchoolByIdentifierV1045(rawSchoolId);
        resolvedUNo = resolved.uNo;
        if (resolvedUNo) {
          const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/school_auth/" + resolvedUNo).first();
          if (row && row.v) {
            try {
              const rec = JSON.parse(row.v);
              const pMatch = (rec.passHash && timingSafeHexEqual(rec.passHash, passHash)) || (rec.password && String(rec.password).trim() === rawPass);
              const pinMatch = /^\d{6}$/.test(rawPass) && ((rec.pinHash && timingSafeHexEqual(rec.pinHash, passHash)) || (rec.pin && String(rec.pin).trim() === rawPass));
              verified = Boolean(pMatch || pinMatch);
              if (verified) {
                schoolProfile = sanitizeSchoolProfileV1045(resolved.school || { uNo: resolvedUNo }, rec);
              }
            } catch (e) {}
          }
        }
      } else if (role === "officer" && username) {
        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/stores/CEOSVG_OFFICE_USERS_RBAC_V1").first();
        if (row && row.v) {
          try {
            const list = JSON.parse(row.v);
            const usr = Array.isArray(list) ? list.find(u => u && String(u.username || "").trim().toLowerCase() === username && u.status !== "SUSPENDED") : null;
            if (usr) {
              const pMatch = (usr.passHash && timingSafeHexEqual(usr.passHash, passHash)) || (usr.password && String(usr.password).trim() === rawPass);
              const pinMatch = /^\d{6}$/.test(rawPass) && ((usr.pinHash && timingSafeHexEqual(usr.pinHash, passHash)) || (usr.pin && String(usr.pin).trim() === rawPass));
              verified = Boolean(pMatch || pinMatch);
            }
          } catch (e) {}
        }
      } else if (role === "superadmin") {
        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT").first();
        if (row && row.v) {
          try {
            const vlt = JSON.parse(row.v);
            if (vlt && (timingSafeHexEqual(vlt.customAdminPassHashExact, passHash) || timingSafeHexEqual(vlt.customAdminPassHash, passHashUp))) verified = true;
          } catch (e) {}
        }
        if (!verified && env.ADMIN_PASS_HASH && (timingSafeHexEqual(env.ADMIN_PASS_HASH, passHash) || timingSafeHexEqual(env.ADMIN_PASS_HASH, passHashUp))) verified = true;
      }
      if (!verified) return jsonResp({ ok: false, error: "Invalid credentials" }, 401);
      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";
      const exp = Date.now() + (12 * 60 * 60 * 1000);
      const finalUNo = role === "school" ? resolvedUNo : "ALL";
      const aud = String(body.aud || "portal.ceosvg.in").trim().slice(0, 64);
      const token = await issueSessionToken(secret, { role, uNo: finalUNo, exp, v: "10.45", aud, verified: true });
      const respObj = { ok: true, verified: true, authEnforced, role, uNo: finalUNo, exp, token };
      if (schoolProfile) respObj.school = schoolProfile;
      return jsonResp(respObj);
    }

    // 2A-2) v10.45 Token Verification Endpoint (GET / POST /__auth/verify) — for cg.ceosvg.in & sibling portals
    if (pathname === "__auth/verify" && (request.method === "POST" || request.method === "GET")) {
      let body = {};
      if (request.method === "POST") {
        try { body = await request.json(); } catch (e) {}
      }
      const tok = extractBearerOrBodyTokenV1045(request, body, url);
      const vRes = await verifyRawTokenV1045(tok);
      if (!vRes.ok) {
        return jsonResp({ ok: false, valid: false, error: vRes.error || "Invalid token" }, 401);
      }
      let schoolProfile = null;
      if (vRes.role === "school" && vRes.uNo && vRes.uNo !== "ALL" && env && env.CEOSVG_D1) {
        try {
          const resolved = await resolveSchoolByIdentifierV1045(vRes.uNo);
          const authRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/school_auth/" + vRes.uNo).first();
          const authRec = (authRow && authRow.v) ? JSON.parse(authRow.v) : null;
          schoolProfile = sanitizeSchoolProfileV1045(resolved.school || { uNo: vRes.uNo }, authRec);
        } catch (e) {}
      }
      const out = { ok: true, valid: true, role: vRes.role, uNo: vRes.uNo, exp: vRes.exp, aud: vRes.aud };
      if (schoolProfile) out.school = schoolProfile;
      return jsonResp(out);
    }

    // 2A-3) v10.45 One-Click SSO Code Issuer (POST /__auth/sso-issue) -> 60-second single-use code for https://cg.ceosvg.in/
    if (pathname === "__auth/sso-issue" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      const tok = extractBearerOrBodyTokenV1045(request, body, url);
      const vRes = await verifyRawTokenV1045(tok);
      if (!vRes.ok) {
        return jsonResp({ ok: false, error: vRes.error || "Active session token required" }, 401);
      }
      const rawTarget = String(body.target || "https://cg.ceosvg.in/").trim();
      let targetUrl;
      try {
        targetUrl = new URL(rawTarget);
      } catch (e) {
        return jsonResp({ ok: false, error: "Invalid target URL" }, 400);
      }
      if (!SSO_ALLOWED_ORIGINS_V1045.has(targetUrl.origin) && !isAllowedCeosvgOriginV1046(targetUrl.origin, env)) {
        return jsonResp({ ok: false, error: "Target origin not allowed for SSO" }, 403);
      }
      const rnd = new Uint8Array(24);
      crypto.getRandomValues(rnd);
      const code = "sso_" + Array.from(rnd).map(b => b.toString(16).padStart(2, "0")).join("");
      const codeHash = await sha256HexServer("SSO_V1045::" + code);
      const ssoRec = {
        role: vRes.role,
        uNo: vRes.uNo,
        targetOrigin: targetUrl.origin,
        exp: Date.now() + 60000
      };
      const kvKey = "ceosvg_sso_code:" + codeHash;
      let stored = false;
      if (env && env.CEOSVG_CACHE_KV) {
        try {
          await env.CEOSVG_CACHE_KV.put(kvKey, JSON.stringify(ssoRec), { expirationTtl: 60 });
          stored = true;
        } catch (e) {}
      }
      if (!stored && env && env.CEOSVG_D1) {
        await ensureD1Table(env);
        await env.CEOSVG_D1.prepare("INSERT OR REPLACE INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?)").bind("__sso_code/" + codeHash, JSON.stringify(ssoRec), Date.now()).run();
        stored = true;
      }
      if (!stored) return jsonResp({ ok: false, error: "SSO storage unavailable" }, 500);

      targetUrl.searchParams.set("sso_code", code);
      return jsonResp({
        ok: true,
        code,
        expiresInSec: 60,
        targetOrigin: targetUrl.origin,
        redirectUrl: targetUrl.toString()
      });
    }

    // 2A-4) v10.45 One-Click SSO Code Exchange (POST /__auth/sso-exchange) -> Single-use consumption + Fresh 12h Token + School Profile
    if (pathname === "__auth/sso-exchange" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      const code = String(body.code || url.searchParams.get("code") || "").trim();
      if (!code || !code.startsWith("sso_")) {
        return jsonResp({ ok: false, error: "Missing or invalid SSO code" }, 400);
      }
      const codeHash = await sha256HexServer("SSO_V1045::" + code);
      const kvKey = "ceosvg_sso_code:" + codeHash;
      let ssoRec = null;

      if (env && env.CEOSVG_CACHE_KV) {
        try {
          const raw = await env.CEOSVG_CACHE_KV.get(kvKey);
          if (raw) {
            await env.CEOSVG_CACHE_KV.delete(kvKey); // Strict single-use consumption
            ssoRec = JSON.parse(raw);
          }
        } catch (e) {}
      }
      if (!ssoRec && env && env.CEOSVG_D1) {
        await ensureD1Table(env);
        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("__sso_code/" + codeHash).first();
        if (row && row.v) {
          await env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k = ?").bind("__sso_code/" + codeHash).run();
          try { ssoRec = JSON.parse(row.v); } catch (e) {}
        }
      }
      if (!ssoRec || !ssoRec.exp || Date.now() > Number(ssoRec.exp)) {
        return jsonResp({ ok: false, error: "SSO code expired or already used" }, 401);
      }

      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";
      const exp = Date.now() + (12 * 60 * 60 * 1000);
      const audHost = (ssoRec.targetOrigin || "https://cg.ceosvg.in").replace(/^https?:\/\//, "");
      const token = await issueSessionToken(secret, {
        role: ssoRec.role,
        uNo: ssoRec.uNo,
        exp,
        v: "10.45",
        aud: audHost,
        sso: true,
        verified: true
      });

      let schoolProfile = null;
      if (ssoRec.role === "school" && ssoRec.uNo && ssoRec.uNo !== "ALL" && env && env.CEOSVG_D1) {
        try {
          const resolved = await resolveSchoolByIdentifierV1045(ssoRec.uNo);
          const authRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/school_auth/" + ssoRec.uNo).first();
          const authRec = (authRow && authRow.v) ? JSON.parse(authRow.v) : null;
          schoolProfile = sanitizeSchoolProfileV1045(resolved.school || { uNo: ssoRec.uNo }, authRec);
        } catch (e) {}
      }
      const respObj = { ok: true, verified: true, sso: true, role: ssoRec.role, uNo: ssoRec.uNo, exp, token };
      if (schoolProfile) respObj.school = schoolProfile;
      return jsonResp(respObj);
    }

    // 2B) HMAC-SHA256 Session Token Issuer (Set STRICT_LOGIN_AUTH=1 in Worker Variables to block unverified admin/officer tokens)
    if (pathname === "__auth/session" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      const strictLogin = Boolean(env && String(env.STRICT_LOGIN_AUTH || "").trim() === "1");
      let role = ["superadmin", "officer", "school"].includes(String(body.role || "")) ? String(body.role) : "school";
      if (strictLogin && role !== "school") {
        return jsonResp({ ok: false, error: "Strict Login active: use POST /__auth/login for admin/officer tokens" }, 403);
      }
      const uNo = String(body.uNo || "").trim();
      if (uNo.toUpperCase() === "PRELOGIN") {
        return jsonResp({ ok: false, error: "PRELOGIN disabled: use POST /auth/ct-login" }, 403);
      }
      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";
      const exp = Date.now() + (12 * 60 * 60 * 1000); // 12 hours
      const token = await issueSessionToken(secret, { role, uNo, exp, v: "9.92" });
      return jsonResp({ ok: true, authEnforced, strictLogin, role, uNo, exp, token });
    }

    // 2C) v10.44 Server-Side Class Teacher Login (POST /auth/ct-login or /__auth/ct-login)
    if ((pathname === "auth/ct-login" || pathname === "__auth/ct-login") && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {
        return jsonResp({ ok: false, code: "BAD_JSON", message: "Invalid JSON payload." }, 400);
      }
      const emisId = String(body.emisId || body.emis || "").trim();
      const password = String(body.password || body.pass || "").trim();
      if (!emisId || !password || emisId.length > 32 || password.length > 64) {
        return jsonResp({ ok: false, code: "MISSING_CREDENTIALS", message: "EMIS ID மற்றும் கடவுச்சொல்லை உள்ளிடவும்." }, 400);
      }
      const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
      const rlKey = "ct_rl:" + emisId + ":" + clientIp;
      const rl = await checkCtRateLimit(env, rlKey);
      if (rl.blocked) {
        return jsonResp({ ok: false, code: "RATE_LIMITED", message: "அதிக தவறான முயற்சிகள். 10 நிமிடங்கள் கழித்து மீண்டும் முயற்சிக்கவும்." }, 429);
      }
      let rec = null;
      const authKey = "ceosvg_live/class_teacher_auth/" + emisId;
      if (env && env.CEOSVG_D1) {
        await ensureD1Table(env);
        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(authKey).first();
        if (row && row.v) {
          try { rec = JSON.parse(row.v); } catch (e) {}
        }
      }
      // Server-side Firebase fallback if not yet in D1 (uses Worker secret, never exposed to client)
      if (!rec) {
        try {
          const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "?auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";
          const fr = await fetch(`${FIREBASE_BASE}/${authKey}.json${fbAuth}`);
          if (fr && fr.ok) {
            const fd = await fr.json().catch(() => null);
            if (fd && typeof fd === "object") rec = fd;
          }
        } catch (e) {}
      }
      if (!rec || !rec.passHash || !rec.uNo) {
        await recordCtFailedAttempt(env, rlKey);
        return jsonResp({ ok: false, code: "NOT_MAPPED", message: "இந்த EMIS ID வகுப்பாசிரியராகப் பதிவு செய்யப்படவில்லை / Not mapped as Class Teacher." }, 404);
      }
      const computedHash = await sha256HexServer(`${emisId}::${password}`);
      if (!timingSafeHexEqual(computedHash, rec.passHash)) {
        await recordCtFailedAttempt(env, rlKey);
        return jsonResp({ ok: false, code: "INVALID_PASSWORD", message: "கடவுச்சொல் தவறானது / Invalid Password (எ.கா / Ex: 9626@1980)" }, 401);
      }
      await clearCtFailedAttempts(env, rlKey);
      const assignments = (Array.isArray(rec.assignments) && rec.assignments.length > 0)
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
      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";
      const exp = Date.now() + (12 * 60 * 60 * 1000);
      const token = await issueSessionToken(secret, { role: "school", subRole: "class_teacher", uNo: safeSession.uNo, emisId: safeSession.emisId, exp, v: "10.44", verified: true });
      return jsonResp({ ok: true, verified: true, authEnforced, exp, token, session: safeSession }, 200, { "Cache-Control": "no-store" });
    }

    // 3) Targeted KV invalidation
    if (pathname === "__invalidate" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (e) {}
      const cleanPath = String(body.path || "").replace(/^\/+/, "").replace(/\.json$/i, "");
      const keys = getParentCacheKeys(cleanPath);
      if (env && env.CEOSVG_CACHE_KV && cleanPath) {
        await Promise.all(keys.map(k => env.CEOSVG_CACHE_KV.delete(k).catch(() => {})));
      }
      return jsonResp({ ok: true, invalidated: keys });
    }

    // 4) Full KV cache purge (Auth-protected when SESSION_SECRET set)
    if (pathname === "__purge") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      let purged = 0;
      if (env && env.CEOSVG_CACHE_KV) {
        const listed = await env.CEOSVG_CACHE_KV.list({ limit: 1000 });
        const delTasks = (listed.keys || []).map(k => env.CEOSVG_CACHE_KV.delete(k.name).catch(() => {}));
        await Promise.all(delTasks);
        purged = delTasks.length;
      }
      return jsonResp({ ok: true, purged });
    }

    // 5) D1 Status & Counts
    if (pathname === "__d1/status") {
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" });
      await ensureD1Table(env);
      const totalRes = await env.CEOSVG_D1.prepare("SELECT COUNT(*) AS cnt, MAX(updated_at) AS last_ts FROM portal_kv_store WHERE k NOT LIKE '%#__chunk_%'").first();
      const prefixes = [
        "ceosvg_live/master_schools_by_uno/", "ceosvg_live/school_auth/", "ceosvg_live/school_summary_index/",
        "ceosvg_live/school_extra/", "ceosvg_live/ebs_2026_27/", "ceosvg_live/exam_result_analysis_by_uno/",
        "ceosvg_live/stores/", "ceosvg_live/DeleteRequests/",
        "ceosvg_live/emis_staff_by_uno/", "ceosvg_live/emis_split_by_uno/", "ceosvg_live/ebs_f1_supp_by_uno/"
      ];
      const counts = {};
      for (const p of prefixes) {
        const r = await env.CEOSVG_D1.prepare("SELECT COUNT(*) AS cnt FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%'").bind(p, d1PrefixEnd(p)).first();
        counts[p.replace(/\/$/, "")] = Number((r && r.cnt) || 0);
      }
      return jsonResp({ ok: true, d1Bound: true, authEnforced, totalRows: Number((totalRes && totalRes.cnt) || 0), lastUpdatedAt: Number((totalRes && totalRes.last_ts) || 0), counts });
    }

    // v10.43 Auto-Chunking Helpers (transparently supports mega-schools > 700 KB up to 10 MB in Cloudflare D1)
    const D1_CHUNK_SUFFIX = "#__chunk_";
    const D1_CHUNK_SIZE = 700000;

    async function resolveChunkedValue(key, rawVal) {
      if (typeof rawVal !== "string" || rawVal.charCodeAt(0) !== 123 || rawVal.indexOf("__ceosvgChunked") !== 2) return rawVal;
      try {
        const meta = JSON.parse(rawVal);
        const n = Number(meta && meta.chunks) || 0;
        if (n <= 0 || n > 40) return rawVal;
        const cKeys = [];
        for (let ci = 0; ci < n; ci++) cKeys.push(key + D1_CHUNK_SUFFIX + ci);
        const ph = cKeys.map(() => "?").join(",");
        const cres = await env.CEOSVG_D1.prepare(`SELECT k, v FROM portal_kv_store WHERE k IN (${ph})`).bind(...cKeys).all();
        const map = {};
        for (const cr of (cres && cres.results) || []) map[cr.k] = cr.v;
        let joined = "";
        for (let ci = 0; ci < n; ci++) {
          const part = map[key + D1_CHUNK_SUFFIX + ci];
          if (typeof part !== "string") return rawVal;
          joined += part;
        }
        return joined;
      } catch (ce) { return rawVal; }
    }

    async function deleteStaleChunksForKey(key, keepCount) {
      try {
        const pref = String(key || "") + D1_CHUNK_SUFFIX;
        const res = await env.CEOSVG_D1.prepare("SELECT k FROM portal_kv_store WHERE k >= ? AND k < ?").bind(pref, pref + "\uffff").all();
        const rows = (res && res.results) ? res.results : [];
        const delKeys = [];
        for (const r of rows) {
          const rk = String(r && r.k || "");
          if (!rk.startsWith(pref)) continue;
          const idxNum = Number(rk.slice(pref.length));
          if (!Number.isFinite(idxNum) || idxNum >= keepCount) delKeys.push(rk);
        }
        if (delKeys.length > 0) {
          const delStmts = delKeys.map(dk => env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k = ?").bind(dk));
          try { await env.CEOSVG_D1.batch(delStmts); }
          catch (de) { for (const ds of delStmts) { try { await ds.run(); } catch (e2) {} } }
        }
      } catch (e) {}
    }

    async function upsertChunkedItem(key, valStr, now) {
      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
      const totalChunks = Math.ceil(valStr.length / D1_CHUNK_SIZE);
      const manifest = JSON.stringify({ __ceosvgChunked: true, chunks: totalChunks, totalLen: valStr.length });
      const stmts = [];
      for (let ci = 0; ci < totalChunks; ci++) {
        const slice = valStr.slice(ci * D1_CHUNK_SIZE, (ci + 1) * D1_CHUNK_SIZE);
        stmts.push(env.CEOSVG_D1.prepare(sql).bind(key + D1_CHUNK_SUFFIX + ci, slice, now));
      }
      stmts.push(env.CEOSVG_D1.prepare(sql).bind(key, manifest, now));
      try { await env.CEOSVG_D1.batch(stmts); }
      catch (batchErr) { for (const s of stmts) await s.run(); }
      await deleteStaleChunksForKey(key, totalChunks);
      return true;
    }

    // v10.43 Transparent Per-Term Split Helpers (eliminates 1.55 MB single-row blobs & chunking for Result Analysis)
    async function resolveSplitRaValue(key, rawVal) {
      if (typeof rawVal !== "string" || rawVal.charCodeAt(0) !== 123 || rawVal.indexOf("__ceosvgSplit") === -1) {
        return await resolveChunkedValue(key, rawVal);
      }
      try {
        const meta = JSON.parse(rawVal);
        if (!meta || !meta.__ceosvgSplit || !meta.uNo) return await resolveChunkedValue(key, rawVal);
        const splitPref = "ceosvg_live/ra_split/" + String(meta.uNo) + "/";
        const sres = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%'").bind(splitPref, d1PrefixEnd(splitPref)).all();
        const rows = (sres && sres.results) || [];
        const out = { uNo: String(meta.uNo), updatedAt: meta.updatedAt || "", cm10: null, cm12: null, terms: {} };
        if (meta.restoredFromBackupAt) out.restoredFromBackupAt = meta.restoredFromBackupAt;
        if (meta.fullResetByAdminAt) out.fullResetByAdminAt = meta.fullResetByAdminAt;
        for (const r of rows) {
          const sub = String(r.k || "").slice(splitPref.length);
          const fv = await resolveChunkedValue(r.k, r.v);
          let parsed = null; try { parsed = JSON.parse(fv); } catch (e) {}
          if (!parsed || typeof parsed !== "object") continue;
          if (sub === "cm10") out.cm10 = parsed;
          else if (sub === "cm12") out.cm12 = parsed;
          else if (sub.startsWith("term/")) out.terms[sub.slice(5)] = parsed;
        }
        return JSON.stringify(out);
      } catch (se) { return rawVal; }
    }

    async function upsertSplitRaPacket(key, valStr, now) {
      let pkt = null; try { pkt = JSON.parse(valStr); } catch (e) { pkt = null; }
      if (!pkt || typeof pkt !== "object" || pkt.__ceosvgSplit) return false;
      const uNo = String(pkt.uNo || key.slice("ceosvg_live/exam_result_analysis_by_uno/".length) || "").trim();
      if (!uNo || uNo.includes("/")) return false;
      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
      const splitPref = "ceosvg_live/ra_split/" + uNo + "/";
      const stmts = [];
      const largeRows = [];
      const pushRow = (rk, obj) => {
        if (!obj || typeof obj !== "object") return;
        const s = JSON.stringify(obj);
        if (s.length > D1_CHUNK_SIZE) largeRows.push({ k: rk, v: s });
        else stmts.push(env.CEOSVG_D1.prepare(sql).bind(rk, s, now));
      };
      const cm10Obj = pkt.cm10 || pkt.classMaster || null;
      const cm12Obj = pkt.cm12 || pkt.classMaster12 || null;
      if (cm10Obj) pushRow(splitPref + "cm10", cm10Obj);
      if (cm12Obj) pushRow(splitPref + "cm12", cm12Obj);
      const terms = (pkt.terms && typeof pkt.terms === "object") ? pkt.terms : {};
      const tKeys = Object.keys(terms);
      for (const tk of tKeys) {
        if (terms[tk] && typeof terms[tk] === "object") pushRow(splitPref + "term/" + tk, terms[tk]);
      }
      const manifest = {
        __ceosvgSplit: true,
        uNo,
        updatedAt: pkt.updatedAt || new Date(now).toISOString(),
        totalLen: valStr.length,
        termKeys: tKeys
      };
      if (pkt.restoredFromBackupAt) manifest.restoredFromBackupAt = pkt.restoredFromBackupAt;
      if (pkt.fullResetByAdminAt) {
        manifest.fullResetByAdminAt = pkt.fullResetByAdminAt;
        // Delete only removed term keys on explicit Admin Reset (preserves the other standard 100%!)
        const curSplitRows = await env.CEOSVG_D1.prepare("SELECT k FROM portal_kv_store WHERE k >= ? AND k < ?").bind(splitPref + "term/", d1PrefixEnd(splitPref + "term/")).all();
        const keepSet = new Set(tKeys.map(tk => splitPref + "term/" + tk));
        for (const sr of ((curSplitRows && curSplitRows.results) || [])) {
          if (sr && sr.k && !keepSet.has(sr.k)) stmts.push(env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k = ?").bind(sr.k));
        }
      }
      stmts.push(env.CEOSVG_D1.prepare(sql).bind(key, JSON.stringify(manifest), now));
      for (const lr of largeRows) await upsertChunkedItem(lr.k, lr.v, now);
      if (stmts.length > 0) {
        try { await env.CEOSVG_D1.batch(stmts); }
        catch (be) { for (const s of stmts) await s.run(); }
      }
      return true;
    }

    // Helper (v10.43): Read exact D1 node OR aggregate child rows for parent collections (Auto-Chunking + 0 Firebase Reads)
    async function readD1NodeOrCollection(cleanKey, shallowOnly) {
      if (!env || !env.CEOSVG_D1 || !cleanKey) return null;
      await ensureD1Table(env);
      if (!shallowOnly) {
        const exact = await env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(cleanKey).first();
        if (exact && exact.v !== undefined && exact.v !== null) {
          const fullVal = await resolveSplitRaValue(cleanKey, exact.v);
          if (cleanKey === "ceosvg_live/school_summary_index") {
            try {
              const baseMap = JSON.parse(fullVal) || {};
              const childRes = await env.CEOSVG_D1.prepare("SELECT k, v, updated_at FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' LIMIT 400").bind("ceosvg_live/school_summary_index/", "ceosvg_live/school_summary_index0").all();
              for (const cr of ((childRes && childRes.results) || [])) {
                const uKey = String(cr.k || "").slice("ceosvg_live/school_summary_index/".length);
                if (!uKey || uKey.includes("/")) continue;
                let cObj = null; try { cObj = JSON.parse(cr.v); } catch (e) {}
                if (!cObj || typeof cObj !== "object") continue;
                const prev = baseMap[uKey];
                const cTs = Number(cr.updated_at || 0);
                const pTs = Number(exact.updated_at || 0);
                if (!prev || cTs >= pTs || Number(cObj.up || 0) >= Number(prev.up || 0) || (cObj.l && !prev.l)) {
                  baseMap[uKey] = cObj;
                }
              }
              return { text: JSON.stringify(baseMap), source: "D1-PRIMARY-MERGED" };
            } catch (me) {}
          }
          return { text: fullVal, source: "D1-PRIMARY" };
        }
      }
      const pref = cleanKey + "/";
      const agg = {};
      let totalRows = 0;
      const pageSize = shallowOnly ? 400 : 15;
      const qSql = shallowOnly ? "SELECT k FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' ORDER BY k LIMIT ? OFFSET ?" : "SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' ORDER BY k LIMIT ? OFFSET ?";
      for (let off = 0; off < 1200; off += pageSize) {
        const res = await env.CEOSVG_D1.prepare(qSql).bind(pref, d1PrefixEnd(pref), pageSize, off).all();
        const rows = (res && Array.isArray(res.results)) ? res.results : [];
        if (rows.length === 0) break;
        totalRows += rows.length;
        for (const r of rows) {
          const sub = String(r.k || "").slice(pref.length);
          if (!sub) continue;
          if (shallowOnly) {
            const topKey = sub.split("/")[0];
            if (topKey) agg[topKey] = true;
          } else {
            const fullVal = await resolveSplitRaValue(r.k, r.v);
            try { agg[sub] = JSON.parse(fullVal); } catch (pe) { agg[sub] = fullVal; }
          }
        }
        if (rows.length < pageSize) break;
      }
      if (totalRows === 0) return null;
      return { text: JSON.stringify(agg), source: shallowOnly ? "D1-SHALLOW" : "D1-COLLECTION" };
    }

    // 6) v10.43 Phase 3 Direct Node + Collection Primary Read (Zero Firebase Fallback)
    if (pathname === "__d1/node" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);
      const k = String(url.searchParams.get("k") || "").replace(/^\/+/, "").replace(/\.json$/i, "");
      if (!k) return jsonResp({ ok: false, found: false }, 400);
      if (isClassTeacherAuthKey(k) && auth.role !== "superadmin" && auth.role !== "officer") {
        return jsonResp({ ok: false, error: "Forbidden: use POST /auth/ct-login" }, 403);
      }
      const isShallow = url.searchParams.get("shallow") === "true";
      const hit = await readD1NodeOrCollection(k, isShallow);
      if (!hit) return new Response("null", { status: 404, headers: { ...CORS_HEADERS, "Content-Type": "application/json", "X-Data-Source": "D1-MISS" } });
      return new Response(hit.text, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", "X-Data-Source": hit.source } });
    }

    // === v10.52: Server-Side EBS Anti-Rollback Deep Merge & 5-Slot Rolling Snapshot History ===
    function parseTsSafeV1052(val) {
      if (!val) return 0;
      if (typeof val === "number" && Number.isFinite(val)) return val;
      const n = Date.parse(String(val));
      return Number.isFinite(n) ? n : 0;
    }

    function summarizeSchoolExtraSnapV1052(rawStr) {
      let obj = null;
      try { obj = typeof rawStr === "string" ? JSON.parse(rawStr) : rawStr; } catch (e) {}
      if (!obj || typeof obj !== "object") return { bytes: 0, updatedAt: "", staffProfileCount: 0, addedStaffCount: 0, f1HasData: false };
      const ebs = (obj.ebs2026 && typeof obj.ebs2026 === "object") ? obj.ebs2026 : {};
      const sp = (ebs.staffProfiles && typeof ebs.staffProfiles === "object") ? ebs.staffProfiles : {};
      const f1 = (ebs.f1 && typeof ebs.f1 === "object") ? ebs.f1 : {};
      const f1HasData = Boolean(f1.hmName || f1.hmMobile || f1.gmail || Number(f1.totalClassrooms || 0) > 0);
      return {
        bytes: typeof rawStr === "string" ? rawStr.length : JSON.stringify(obj).length,
        updatedAt: String(ebs.updatedAt || f1.updatedAt || obj.updatedAt || ""),
        staffProfileCount: Object.keys(sp).length,
        addedStaffCount: Array.isArray(ebs.addedStaff) ? ebs.addedStaff.length : 0,
        f1HasData,
        locked: Boolean((ebs.finalLock && ebs.finalLock.locked) || (ebs.hmFinalLock && ebs.hmFinalLock.locked))
      };
    }

    function mergeSchoolExtraSafeV1052(ex, inc) {
      if (!ex || typeof ex !== "object") return inc;
      if (!inc || typeof inc !== "object") return ex;
      const exTs = Math.max(parseTsSafeV1052(ex.updatedAt), parseTsSafeV1052(ex.ebs2026 && ex.ebs2026.updatedAt), parseTsSafeV1052(ex.ebs2026 && ex.ebs2026.f1 && ex.ebs2026.f1.updatedAt));
      const incTs = Math.max(parseTsSafeV1052(inc.updatedAt), parseTsSafeV1052(inc.ebs2026 && inc.ebs2026.updatedAt), parseTsSafeV1052(inc.ebs2026 && inc.ebs2026.f1 && inc.ebs2026.f1.updatedAt));
      const isIncomingOlder = (exTs > 0 && incTs > 0 && incTs < exTs);

      const merged = Object.assign({}, ex, inc);
      if (isIncomingOlder) {
        Object.keys(ex).forEach(k => {
          if (k === "ebs2026" || k === "readCirculars") return;
          if (ex[k] !== undefined && ex[k] !== null && String(ex[k]).trim() !== "") merged[k] = ex[k];
        });
        merged.updatedAt = ex.updatedAt || inc.updatedAt;
      }

      // Union readCirculars so circular receipts never drop
      if (ex.readCirculars || inc.readCirculars) {
        merged.readCirculars = Object.assign({}, ex.readCirculars || {}, inc.readCirculars || {});
      }

      if (ex.ebs2026 || inc.ebs2026) {
        const exEbs = (ex.ebs2026 && typeof ex.ebs2026 === "object") ? ex.ebs2026 : {};
        const incEbs = (inc.ebs2026 && typeof inc.ebs2026 === "object") ? inc.ebs2026 : {};
        const mEbs = Object.assign({}, exEbs, incEbs);
        if (isIncomingOlder && exEbs.updatedAt) mEbs.updatedAt = exEbs.updatedAt;

        // Deep-merge F1 (never let blank wipe non-empty; if older, preserve existing non-empty)
        if (exEbs.f1 || incEbs.f1) {
          const exF1 = (exEbs.f1 && typeof exEbs.f1 === "object") ? exEbs.f1 : {};
          const incF1 = (incEbs.f1 && typeof incEbs.f1 === "object") ? incEbs.f1 : {};
          const mF1 = Object.assign({}, exF1);
          const f1Older = parseTsSafeV1052(exF1.updatedAt) > 0 && parseTsSafeV1052(incF1.updatedAt) > 0 && parseTsSafeV1052(incF1.updatedAt) < parseTsSafeV1052(exF1.updatedAt);
          Object.entries(incF1).forEach(([fk, fv]) => {
            const hasInc = fv !== undefined && fv !== null && (typeof fv === "object" ? Object.keys(fv).length > 0 : String(fv).trim() !== "");
            const hasEx = mF1[fk] !== undefined && mF1[fk] !== null && (typeof mF1[fk] === "object" ? Object.keys(mF1[fk]).length > 0 : String(mF1[fk]).trim() !== "");
            if (hasInc && (!hasEx || (!isIncomingOlder && !f1Older))) mF1[fk] = fv;
            else if (!hasEx && !(fk in mF1)) mF1[fk] = fv;
          });
          mEbs.f1 = mF1;
        }

        // Deep-merge F2
        if (exEbs.f2 || incEbs.f2) {
          const exF2 = (exEbs.f2 && typeof exEbs.f2 === "object") ? exEbs.f2 : {};
          const incF2 = (incEbs.f2 && typeof incEbs.f2 === "object") ? incEbs.f2 : {};
          const mF2 = Object.assign({}, exF2);
          Object.entries(incF2).forEach(([fk, fv]) => {
            if (!isIncomingOlder || !(fk in mF2) || mF2[fk] == null) mF2[fk] = fv;
          });
          mEbs.f2 = mF2;
        }

        // Deep-merge staffProfiles per EMIS ID (timestamp-aware + non-empty protection)
        if (exEbs.staffProfiles || incEbs.staffProfiles) {
          const exSp = (exEbs.staffProfiles && typeof exEbs.staffProfiles === "object") ? exEbs.staffProfiles : {};
          const incSp = (incEbs.staffProfiles && typeof incEbs.staffProfiles === "object") ? incEbs.staffProfiles : {};
          const mSp = {};
          const allSids = new Set([...Object.keys(exSp), ...Object.keys(incSp)]);
          allSids.forEach(sid => {
            const a = (exSp[sid] && typeof exSp[sid] === "object") ? exSp[sid] : {};
            const b = (incSp[sid] && typeof incSp[sid] === "object") ? incSp[sid] : {};
            const aTs = parseTsSafeV1052(a.updatedAt);
            const bTs = parseTsSafeV1052(b.updatedAt);
            const profOlder = (aTs > 0 && bTs > 0 && bTs < aTs) || (isIncomingOlder && bTs <= aTs);
            const out = Object.assign({}, a);
            Object.entries(b).forEach(([k, v]) => {
              const sVal = (v == null) ? "" : String(v).trim();
              const isMeaningful = (typeof v === "object" && v !== null) ? Object.keys(v).length > 0 : (sVal !== "" && sVal.toLowerCase() !== "none");
              const exVal = out[k];
              const exHas = (typeof exVal === "object" && exVal !== null) ? Object.keys(exVal).length > 0 : (exVal != null && String(exVal).trim() !== "" && String(exVal).trim().toLowerCase() !== "none");
              if (isMeaningful && (!exHas || !profOlder)) {
                out[k] = v;
              } else if (!exHas && !(k in out)) {
                out[k] = v;
              }
            });
            mSp[sid] = out;
          });
          mEbs.staffProfiles = mSp;
        }

        // Union addedStaff arrays so newly added teachers are never lost
        if (Array.isArray(exEbs.addedStaff) || Array.isArray(incEbs.addedStaff)) {
          const byId = new Map();
          (Array.isArray(exEbs.addedStaff) ? exEbs.addedStaff : []).forEach(s => {
            if (!s || typeof s !== "object") return;
            const k = String(s.staffId || s.emisId || s.id || s.name || "").trim();
            if (k) byId.set(k, Object.assign({}, s));
          });
          (Array.isArray(incEbs.addedStaff) ? incEbs.addedStaff : []).forEach(s => {
            if (!s || typeof s !== "object") return;
            const k = String(s.staffId || s.emisId || s.id || s.name || "").trim();
            if (k) byId.set(k, isIncomingOlder && byId.has(k) ? Object.assign({}, s, byId.get(k)) : Object.assign({}, byId.get(k) || {}, s));
          });
          mEbs.addedStaff = Array.from(byId.values());
        }

        // Protect finalLock / hmFinalLock from stale unlocked overwrites
        if (exEbs.finalLock && exEbs.finalLock.locked && (!incEbs.finalLock || !incEbs.finalLock.unlockedAt)) {
          mEbs.finalLock = exEbs.finalLock;
        }
        if (exEbs.hmFinalLock && exEbs.hmFinalLock.locked && (!incEbs.hmFinalLock || !incEbs.hmFinalLock.unlockedAt)) {
          mEbs.hmFinalLock = exEbs.hmFinalLock;
        }
        merged.ebs2026 = mEbs;
      }
      return merged;
    }

    async function pushExtraRollingSnapshotV1052(uPart, prevJsonStr, now, sql) {
      if (!uPart || !prevJsonStr || prevJsonStr.length < 1000 || prevJsonStr.charCodeAt(0) !== 123) return;
      const histKey = "ceosvg_live/backup_hist/extra/" + uPart;
      try {
        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(histKey).first();
        let arr = [];
        if (row && typeof row.v === "string") {
          const resolved = await resolveChunkedValue(histKey, row.v);
          try { const parsed = JSON.parse(resolved); if (Array.isArray(parsed)) arr = parsed; } catch (e) {}
        }
        const lastSavedAt = (arr[0] && Number(arr[0].savedAt)) || 0;
        if (lastSavedAt && (now - lastSavedAt) < 180000) return; // throttle to 3 min
        const sum = summarizeSchoolExtraSnapV1052(prevJsonStr);
        const snapEntry = {
          id: "snap_" + now + "_" + Math.random().toString(36).slice(2, 6),
          savedAt: now,
          savedIso: new Date(now).toISOString(),
          bytes: sum.bytes,
          ebsUpdatedAt: sum.updatedAt,
          staffProfileCount: sum.staffProfileCount,
          addedStaffCount: sum.addedStaffCount,
          f1HasData: sum.f1HasData,
          data: prevJsonStr
        };
        arr.unshift(snapEntry);
        if (arr.length > 5) arr = arr.slice(0, 5);
        const serialized = JSON.stringify(arr);
        if (serialized.length > D1_CHUNK_SIZE) await upsertChunkedItem(histKey, serialized, now);
        else {
          await env.CEOSVG_D1.prepare(sql).bind(histKey, serialized, now).run();
          await deleteStaleChunksForKey(histKey, 0);
        }
      } catch (e) {}
    }

    // === v10.55: Cloudflare R2 Object Storage (Primary) + D1 Fallback for Exemption Certs & Circular PDFs ===
    function decodeDataUriToBytesV1055(dataUri, fallbackMime) {
      const raw = String(dataUri || "").trim();
      const m = raw.match(/^data:([^;]+);base64,(.+)$/is);
      const mimeType = (m && m[1] ? m[1].trim() : String(fallbackMime || "application/pdf").trim()) || "application/pdf";
      let b64 = (m && m[2] ? m[2] : raw).replace(/\s+/g, "");
      if (b64.length % 4 !== 0) b64 += "=".repeat(4 - (b64.length % 4));
      const binStr = atob(b64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      return { bytes, mimeType };
    }

    async function putExemptionCertBinaryV1055(certKey, dataUri, metaObj, now, sql) {
      const d1Key = "ceosvg_live/exemption_certificates/" + certKey;
      if (env && env.CEOSVG_R2 && typeof env.CEOSVG_R2.put === "function") {
        const { bytes, mimeType } = decodeDataUriToBytesV1055(dataUri, metaObj.mimeType || "application/pdf");
        const safeFile = String(metaObj.fileName || (certKey + ".pdf")).replace(/[^a-zA-Z0-9_.-]/g, "_").slice(0, 120);
        await env.CEOSVG_R2.put("exemption_certificates/" + certKey, bytes, {
          httpMetadata: {
            contentType: mimeType,
            contentDisposition: 'inline; filename="' + safeFile + '"',
            cacheControl: "public, max-age=86400"
          },
          customMetadata: {
            certKey: String(certKey),
            uNo: String(metaObj.uNo || ""),
            staffId: String(metaObj.staffId || ""),
            staffName: String(metaObj.staffName || "").slice(0, 120),
            formType: String(metaObj.formType || ""),
            exemptionGround: String(metaObj.exemptionGround || "").slice(0, 120),
            fileName: safeFile,
            uploadedAt: new Date(now).toISOString()
          }
        });
        // Remove any legacy D1 copy using B-Tree range (avoids D1 50-char LIKE pattern limit!)
        if (env.CEOSVG_D1) {
          await env.CEOSVG_D1.prepare(
            "DELETE FROM portal_kv_store WHERE k = ? OR (k >= ? AND k < ?)"
          ).bind(d1Key, d1Key + "#__chunk_", d1Key + "#__chunk`").run();
        }
        return { storage: "R2", bytes: bytes.length, mimeType };
      }
      // Fallback to D1 Vault if CEOSVG_R2 binding is not yet attached
      const mimeMatch = String(dataUri || "").match(/^data:([^;]+);base64,/i);
      const mimeType = mimeMatch ? mimeMatch[1] : String(metaObj.mimeType || "application/pdf");
      const vaultRec = JSON.stringify({
        certKey,
        uNo: String(metaObj.uNo || ""),
        staffId: String(metaObj.staffId || ""),
        staffName: String(metaObj.staffName || ""),
        formType: String(metaObj.formType || ""),
        exemptionGround: String(metaObj.exemptionGround || ""),
        fileName: String(metaObj.fileName || "Certificate"),
        mimeType,
        driveFileUrl: String(metaObj.driveFileUrl || ""),
        base64Data: String(dataUri || ""),
        uploadedAt: new Date(now).toISOString()
      });
      if (vaultRec.length > D1_CHUNK_SIZE) await upsertChunkedItem(d1Key, vaultRec, now);
      else {
        await env.CEOSVG_D1.prepare(sql).bind(d1Key, vaultRec, now).run();
        await deleteStaleChunksForKey(d1Key, 0);
      }
      return { storage: "D1", bytes: String(dataUri || "").length, mimeType };
    }

    function buildWorkerCertViewUrlV1053(reqUrlObj, certKey) {
      return reqUrlObj.origin + "/__d1/exemption_cert/view?key=" + encodeURIComponent(certKey);
    }

    async function extractInlineExemptionCertsV1053(uNo, obj, now, sql, reqUrlObj) {
      if (!obj || typeof obj !== "object") return { obj, extractedCount: 0 };
      let extractedCount = 0;
      const uStr = String(uNo || "").trim();

      const offloadCertUrl = async (sid, curUrl, certName, ground) => {
        if (typeof curUrl !== "string" || !curUrl.startsWith("data:") || curUrl.length < 20000) return curUrl;
        const cleanSid = String(sid || "staff").trim().replace(/[^a-zA-Z0-9_-]/g, "_");
        const certKey = uStr + "_" + cleanSid;
        await putExemptionCertBinaryV1055(certKey, curUrl, {
          uNo: uStr,
          staffId: String(sid || "").trim(),
          exemptionGround: String(ground || ""),
          fileName: String(certName || "Certificate")
        }, now, sql);
        extractedCount++;
        return buildWorkerCertViewUrlV1053(reqUrlObj, certKey);
      };

      if (obj.ebs2026 && obj.ebs2026.staffProfiles && typeof obj.ebs2026.staffProfiles === "object") {
        for (const sid of Object.keys(obj.ebs2026.staffProfiles)) {
          const p = obj.ebs2026.staffProfiles[sid];
          if (p && typeof p === "object" && typeof p.exemptionCertUrl === "string" && p.exemptionCertUrl.startsWith("data:") && p.exemptionCertUrl.length >= 20000) {
            p.exemptionCertUrl = await offloadCertUrl(sid, p.exemptionCertUrl, p.exemptionCertName, p.exemptionGround);
          }
        }
      }
      if (Array.isArray(obj.staff)) {
        for (const st of obj.staff) {
          if (st && typeof st === "object" && typeof st.exemptionCertUrl === "string" && st.exemptionCertUrl.startsWith("data:") && st.exemptionCertUrl.length >= 20000) {
            const sid = String(st.id || st.staffId || "staff").trim();
            st.exemptionCertUrl = await offloadCertUrl(sid, st.exemptionCertUrl, st.exemptionCertName, st.exemptionGround);
          }
        }
      }
      return { obj, extractedCount };
    }

    // 6A-1) Upload Exemption Certificate directly into dedicated D1 Vault (keeps school_extra tiny!)
    if (pathname === "__d1/exemption_cert/upload" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      let body = {};
      try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}
      const uNo = String(body.uNo || "").trim();
      const staffId = String(body.staffId || "").trim();
      const base64Data = String(body.base64Data || "").trim();
      if (!uNo || !staffId || !base64Data) return jsonResp({ ok: false, error: "uNo, staffId, base64Data required" }, 400);
      if (auth.enforced && auth.role === "school" && String(auth.uNo || "").trim() !== uNo) {
        return jsonResp({ ok: false, error: "Forbidden for another school" }, 403);
      }
      if (base64Data.length > 6 * 1024 * 1024) {
        return jsonResp({ ok: false, error: "கோப்பு அளவு 4 MB-க்குள் இருக்க வேண்டும்." }, 413);
      }
      const cleanSid = staffId.replace(/[^a-zA-Z0-9_-]/g, "_");
      const certKey = uNo + "_" + cleanSid;
      const now = Date.now();
      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
      const putRes = await putExemptionCertBinaryV1055(certKey, base64Data, {
        uNo,
        staffId,
        staffName: String(body.staffName || ""),
        formType: String(body.formType || ""),
        exemptionGround: String(body.exemptionGround || ""),
        fileName: String(body.fileName || "Certificate"),
        mimeType: String(body.mimeType || "application/pdf"),
        driveFileUrl: String(body.driveFileUrl || "")
      }, now, sql);
      const viewUrl = buildWorkerCertViewUrlV1053(url, certKey);
      return jsonResp({ ok: true, certKey, viewUrl, storage: putRes.storage, bytes: putRes.bytes });
    }

    // 6A-2) View / Download stored Exemption Certificate directly in browser (R2 Primary -> D1 Fallback)
    if (pathname === "__d1/exemption_cert/view" && request.method === "GET") {
      const certKey = String(url.searchParams.get("key") || "").trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      if (!certKey) return jsonResp({ ok: false, error: "key required" }, 400);
      if (env && env.CEOSVG_R2 && typeof env.CEOSVG_R2.get === "function") {
        try {
          const r2Obj = await env.CEOSVG_R2.get("exemption_certificates/" + certKey);
          if (r2Obj) {
            const cType = (r2Obj.httpMetadata && r2Obj.httpMetadata.contentType) || "application/pdf";
            const safeFile = String((r2Obj.customMetadata && r2Obj.customMetadata.fileName) || (certKey + ".pdf")).replace(/[^a-zA-Z0-9_.-]/g, "_");
            const isDl = url.searchParams.get("dl") === "1";
            return new Response(r2Obj.body, {
              status: 200,
              headers: {
                ...CORS_HEADERS,
                "Content-Type": cType,
                "Content-Disposition": (isDl ? "attachment" : "inline") + '; filename="' + safeFile + '"',
                "Cache-Control": "public, max-age=86400",
                "X-Storage-Backend": "R2"
              }
            });
          }
        } catch (_r2ReadErr) {}
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      const d1Key = "ceosvg_live/exemption_certificates/" + certKey;
      const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(d1Key).first();
      if (!row || !row.v) return new Response("Certificate not found", { status: 404, headers: CORS_HEADERS });
      const resolved = await resolveChunkedValue(d1Key, row.v);
      let rec = null;
      try { rec = JSON.parse(resolved); } catch (e) {}
      if (!rec) return new Response("Invalid certificate record", { status: 500, headers: CORS_HEADERS });
      if (rec.driveFileUrl && String(rec.driveFileUrl).startsWith("https://")) {
        return Response.redirect(rec.driveFileUrl, 302);
      }
      const dataUri = String(rec.base64Data || "");
      const m = dataUri.match(/^data:([^;]+);base64,(.+)$/i);
      if (!m) return new Response("Certificate binary missing", { status: 404, headers: CORS_HEADERS });
      const mime = m[1] || rec.mimeType || "application/pdf";
      const binStr = atob(m[2]);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const safeFile = String(rec.fileName || (certKey + ".pdf")).replace(/[^a-zA-Z0-9_.-]/g, "_");
      return new Response(bytes, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": mime,
          "Content-Disposition": 'inline; filename="' + safeFile + '"',
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    // 6A-2B) v10.55 Upload Circular PDF / Image Attachment directly to Cloudflare R2
    if (pathname === "__r2/circular/upload" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok || (auth.role !== "superadmin" && auth.role !== "officer")) {
        return jsonResp({ ok: false, error: "Admin authentication required" }, 403);
      }
      if (!env || !env.CEOSVG_R2 || typeof env.CEOSVG_R2.put !== "function") {
        return jsonResp({ ok: false, error: "CEOSVG_R2 bucket binding not attached" }, 503);
      }
      let body = {};
      try { body = JSON.parse(await request.text() || "{}"); } catch (_e) {}
      const base64Data = String(body.base64Data || "").trim();
      const rawName = String(body.fileName || "Circular.pdf").trim();
      if (!base64Data) return jsonResp({ ok: false, error: "base64Data required" }, 400);
      if (base64Data.length > 22 * 1024 * 1024) {
        return jsonResp({ ok: false, error: "கோப்பு அளவு 15 MB-க்குள் இருக்க வேண்டும்." }, 413);
      }
      const { bytes, mimeType } = decodeDataUriToBytesV1055(base64Data, body.mimeType || "application/pdf");
      const now = new Date();
      const ym = now.getUTCFullYear() + "-" + String(now.getUTCMonth() + 1).padStart(2, "0");
      const safeFile = rawName.replace(/[^a-zA-Z0-9_.-]/g, "_").replace(/^_+|_+$/g, "").slice(0, 100) || "Circular.pdf";
      const r2Key = "circulars/" + ym + "/" + Date.now() + "_" + safeFile;
      await env.CEOSVG_R2.put(r2Key, bytes, {
        httpMetadata: {
          contentType: mimeType,
          contentDisposition: 'inline; filename="' + safeFile + '"',
          cacheControl: "public, max-age=86400"
        },
        customMetadata: {
          fileName: safeFile,
          category: String(body.category || "CEO_Circular").slice(0, 80),
          headline: String(body.headline || "").slice(0, 140),
          uploadedAt: now.toISOString()
        }
      });
      const fileUrl = url.origin + "/__r2/circular/view?key=" + encodeURIComponent(r2Key);
      const downloadUrl = fileUrl + "&dl=1";
      return jsonResp({ ok: true, storage: "R2", r2Key, fileName: rawName, fileUrl, downloadUrl, bytes: bytes.length, mimeType });
    }

    // 6A-2C) v10.55 View / Download Circular PDF / Attachment directly from Cloudflare R2
    if (pathname === "__r2/circular/view" && request.method === "GET") {
      if (!env || !env.CEOSVG_R2 || typeof env.CEOSVG_R2.get !== "function") {
        return new Response("R2 storage not bound", { status: 503, headers: CORS_HEADERS });
      }
      const r2Key = String(url.searchParams.get("key") || "").trim();
      if (!r2Key || !r2Key.startsWith("circulars/") || r2Key.includes("..")) {
        return new Response("Invalid circular key", { status: 400, headers: CORS_HEADERS });
      }
      const r2Obj = await env.CEOSVG_R2.get(r2Key);
      if (!r2Obj) return new Response("Circular file not found", { status: 404, headers: CORS_HEADERS });
      const cType = (r2Obj.httpMetadata && r2Obj.httpMetadata.contentType) || "application/pdf";
      const safeFile = String((r2Obj.customMetadata && r2Obj.customMetadata.fileName) || r2Key.split("/").pop() || "Circular.pdf").replace(/[^a-zA-Z0-9_.-]/g, "_");
      const isDl = url.searchParams.get("dl") === "1";
      return new Response(r2Obj.body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": cType,
          "Content-Disposition": (isDl ? "attachment" : "inline") + '; filename="' + safeFile + '"',
          "Cache-Control": "public, max-age=86400",
          "X-Storage-Backend": "R2"
        }
      });
    }

    // 6A-2D) v10.55 Admin 1-Click Batch Migration: Move existing D1 Exemption Certs -> R2 & free D1 space
    if (pathname === "__r2/migrate_d1_certs" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok || (auth.role !== "superadmin" && auth.role !== "officer")) {
        return jsonResp({ ok: false, error: "Admin authentication required" }, 403);
      }
      if (!env || !env.CEOSVG_R2 || typeof env.CEOSVG_R2.put !== "function") {
        return jsonResp({ ok: false, error: "CEOSVG_R2 bucket binding not attached in Cloudflare Worker Settings" }, 503);
      }
      if (!env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      let reqBody = {};
      try { reqBody = JSON.parse(await request.text() || "{}"); } catch (_e) {}
      const afterKey = String(reqBody.afterKey || "").trim();
      const BATCH_LIMIT = 20;
      const listRes = afterKey
        ? await env.CEOSVG_D1.prepare(
            "SELECT k, v FROM portal_kv_store WHERE k > ? AND k >= 'ceosvg_live/exemption_certificates/' AND k < 'ceosvg_live/exemption_certificates0' AND k NOT LIKE '%#__chunk_%' ORDER BY k ASC LIMIT ?"
          ).bind(afterKey, BATCH_LIMIT).all()
        : await env.CEOSVG_D1.prepare(
            "SELECT k, v FROM portal_kv_store WHERE k >= 'ceosvg_live/exemption_certificates/' AND k < 'ceosvg_live/exemption_certificates0' AND k NOT LIKE '%#__chunk_%' ORDER BY k ASC LIMIT ?"
          ).bind(BATCH_LIMIT).all();
      const rows = (listRes && listRes.results) ? listRes.results : [];
      let migratedCount = 0, skippedCount = 0, freedBytes = 0, lastKey = afterKey;
      const now = Date.now();
      for (const r of rows) {
        const d1Key = String(r.k || "");
        lastKey = d1Key;
        const certKey = d1Key.replace("ceosvg_live/exemption_certificates/", "");
        if (!certKey) continue;
        try {
          const fullStr = await resolveChunkedValue(d1Key, r.v);
          const rec = JSON.parse(fullStr || "{}");
          if (rec && rec.base64Data && String(rec.base64Data).length > 50) {
            await putExemptionCertBinaryV1055(certKey, rec.base64Data, {
              uNo: rec.uNo || "",
              staffId: rec.staffId || "",
              staffName: rec.staffName || "",
              formType: rec.formType || "",
              exemptionGround: rec.exemptionGround || "",
              fileName: rec.fileName || (certKey + ".pdf"),
              mimeType: rec.mimeType || "application/pdf"
            }, now, "");
            freedBytes += fullStr ? fullStr.length : 0;
            migratedCount++;
          } else {
            skippedCount++;
            if (!rec || !rec.driveFileUrl) {
              await env.CEOSVG_D1.prepare(
                "DELETE FROM portal_kv_store WHERE k = ? OR (k >= ? AND k < ?)"
              ).bind(d1Key, d1Key + "#__chunk_", d1Key + "#__chunk`").run();
            }
          }
        } catch (_mErr) {
          skippedCount++;
        }
      }
      const remRow = await env.CEOSVG_D1.prepare(
        "SELECT COUNT(*) AS cnt FROM portal_kv_store WHERE k >= 'ceosvg_live/exemption_certificates/' AND k < 'ceosvg_live/exemption_certificates0' AND k NOT LIKE '%#__chunk_%'"
      ).first();
      const remainingCount = Number((remRow && remRow.cnt) || 0);
      return jsonResp({
        ok: true,
        migratedCount,
        skippedCount,
        rowsScanned: rows.length,
        hasMore: rows.length === BATCH_LIMIT,
        lastKey,
        remainingCount,
        freedKb: +(freedBytes / 1024).toFixed(1)
      });
    }

    // 6A-2E) v10.57 Admin 1-Click Batch Migration: Pull Google Drive Exemption Certs -> Cloudflare R2 & rewrite school_extra URLs
    if (pathname === "__r2/migrate_drive_certs" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok || (auth.role !== "superadmin" && auth.role !== "officer")) {
        return jsonResp({ ok: false, error: "Admin authentication required" }, 403);
      }
      if (!env || !env.CEOSVG_R2 || typeof env.CEOSVG_R2.put !== "function") {
        return jsonResp({ ok: false, error: "CEOSVG_R2 bucket binding not attached" }, 503);
      }
      if (!env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      let reqBody = {};
      try { reqBody = JSON.parse(await request.text() || "{}"); } catch (_e) {}
      const afterKey = String(reqBody.afterKey || "").trim();
      const BATCH_LIMIT = 15;
      const listRes = afterKey
        ? await env.CEOSVG_D1.prepare(
            "SELECT k, v FROM portal_kv_store WHERE k > ? AND k >= 'ceosvg_live/school_extra/' AND k < 'ceosvg_live/school_extra0' AND k NOT LIKE '%#__chunk_%' ORDER BY k ASC LIMIT ?"
          ).bind(afterKey, BATCH_LIMIT).all()
        : await env.CEOSVG_D1.prepare(
            "SELECT k, v FROM portal_kv_store WHERE k >= 'ceosvg_live/school_extra/' AND k < 'ceosvg_live/school_extra0' AND k NOT LIKE '%#__chunk_%' ORDER BY k ASC LIMIT ?"
          ).bind(BATCH_LIMIT).all();
      const rows = (listRes && listRes.results) ? listRes.results : [];
      const sqlUpsert = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
      const now = Date.now();
      let migratedCount = 0, totalBytes = 0, lastKey = afterKey;
      const folderOnly = [];
      const failed = [];

      const extractDriveIdV1057 = (u) => {
        const s = String(u || "").trim();
        let m = s.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
        if (m) return m[1];
        m = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
        if (m && s.includes("drive.google.com")) return m[1];
        return "";
      };

      for (const r of rows) {
        const key = String(r.k || "");
        lastKey = key;
        const uNo = key.replace("ceosvg_live/school_extra/", "");
        if (!uNo || uNo.includes("/")) continue;
        try {
          const fullStr = await resolveChunkedValue(key, r.v);
          if (!fullStr || (!fullStr.includes("drive.google.com") && !fullStr.includes("exemptionCertUrl"))) continue;
          if (!fullStr.includes("drive.google.com")) continue;
          const obj = JSON.parse(fullStr);
          let modified = false;
          const seenSids = new Set();

          const processRecord = async (sid, recObj) => {
            if (!recObj || typeof recObj !== "object") return;
            const curUrl = String(recObj.exemptionCertUrl || "").trim();
            if (!curUrl || !curUrl.includes("drive.google.com")) return;
            const cleanSid = String(sid || recObj.staffId || recObj.id || "staff").trim().replace(/[^a-zA-Z0-9_-]/g, "_");
            const staffName = String(recObj.name || recObj.staffName || "").trim();
            if (curUrl.includes("/drive/folders/")) {
              if (!seenSids.has("F_" + cleanSid)) {
                seenSids.add("F_" + cleanSid);
                folderOnly.push({ uNo, staffId: cleanSid, name: staffName, url: curUrl });
              }
              return;
            }
            const fileId = extractDriveIdV1057(curUrl);
            if (!fileId) return;
            const certKey = uNo + "_" + cleanSid;
            const newViewUrl = buildWorkerCertViewUrlV1053(url, certKey);
            if (seenSids.has("M_" + cleanSid)) {
              recObj.exemptionCertUrl = newViewUrl;
              modified = true;
              return;
            }
            try {
              const dlUrl = "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(fileId);
              const dResp = await fetch(dlUrl, { redirect: "follow" });
              const cType = String(dResp.headers.get("content-type") || "").toLowerCase();
              if (!dResp.ok || cType.includes("text/html")) {
                failed.push({ uNo, staffId: cleanSid, name: staffName, reason: !dResp.ok ? ("HTTP " + dResp.status) : "Private/HTML (Drive அனுமதி இல்லை)" });
                return;
              }
              const buf = await dResp.arrayBuffer();
              if (!buf || buf.byteLength < 200) {
                failed.push({ uNo, staffId: cleanSid, name: staffName, reason: "காலி கோப்பு (<200B)" });
                return;
              }
              const mimeType = cType.split(";")[0].trim() || "application/pdf";
              const ext = mimeType.includes("jpeg") || mimeType.includes("jpg") ? ".jpg" : (mimeType.includes("png") ? ".png" : ".pdf");
              const safeFile = String(recObj.exemptionCertName || (certKey + ext)).replace(/[^a-zA-Z0-9_.-]/g, "_").slice(0, 120);
              await env.CEOSVG_R2.put("exemption_certificates/" + certKey, buf, {
                httpMetadata: {
                  contentType: mimeType,
                  contentDisposition: 'inline; filename="' + safeFile + '"',
                  cacheControl: "public, max-age=86400"
                },
                customMetadata: {
                  certKey,
                  uNo,
                  staffId: cleanSid,
                  fileName: safeFile,
                  sourceDriveId: fileId,
                  migratedFromDriveAt: new Date(now).toISOString()
                }
              });
              // Delete any legacy D1 Drive-only metadata row
              const d1CertKey = "ceosvg_live/exemption_certificates/" + certKey;
              await env.CEOSVG_D1.prepare(
                "DELETE FROM portal_kv_store WHERE k = ? OR (k >= ? AND k < ?)"
              ).bind(d1CertKey, d1CertKey + "#__chunk_", d1CertKey + "#__chunk`").run();
              recObj.exemptionCertUrl = newViewUrl;
              seenSids.add("M_" + cleanSid);
              modified = true;
              migratedCount++;
              totalBytes += buf.byteLength;
            } catch (fErr) {
              failed.push({ uNo, staffId: cleanSid, name: staffName, reason: String(fErr && fErr.message ? fErr.message : fErr).slice(0, 80) });
            }
          };

          if (obj.ebs2026 && obj.ebs2026.staffProfiles && typeof obj.ebs2026.staffProfiles === "object") {
            for (const sid of Object.keys(obj.ebs2026.staffProfiles)) {
              await processRecord(sid, obj.ebs2026.staffProfiles[sid]);
            }
          }
          if (Array.isArray(obj.staff)) {
            for (const st of obj.staff) {
              if (st && typeof st === "object") {
                await processRecord(st.id || st.staffId, st);
              }
            }
          }
          if (modified) {
            const afterStr = JSON.stringify(obj);
            if (afterStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(key, afterStr, now);
            else {
              await env.CEOSVG_D1.prepare(sqlUpsert).bind(key, afterStr, now).run();
              await deleteStaleChunksForKey(key, 0);
            }
          }
        } catch (_schErr) {}
      }

      return jsonResp({
        ok: true,
        schoolsScanned: rows.length,
        hasMore: rows.length === BATCH_LIMIT,
        lastKey,
        migratedCount,
        migratedKb: +(totalBytes / 1024).toFixed(1),
        folderOnly,
        failed
      });
    }

    // 6A-3) Admin 1-Click District-Wide Cleanup: Extract embedded base64 Exemption Certs out of ALL bloated school_extra/* rows!
    if (pathname === "__d1/exemption_cert/cleanup_all" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok || (auth.role !== "superadmin" && auth.role !== "officer")) {
        return jsonResp({ ok: false, error: "Admin authentication required" }, 403);
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      const now = Date.now();
      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
      // Find all chunked OR >100KB school_extra/* keys
      const res = await env.CEOSVG_D1.prepare(
        "SELECT k, v FROM portal_kv_store WHERE k >= 'ceosvg_live/school_extra/' AND k < 'ceosvg_live/school_extra0' AND k NOT LIKE '%#__chunk_%' AND (v LIKE '%__ceosvgChunked%' OR LENGTH(v) > 80000)"
      ).all();
      const rows = (res && res.results) ? res.results : [];
      const healed = [];
      for (const r of rows) {
        const key = String(r.k || "");
        const uNo = key.replace("ceosvg_live/school_extra/", "");
        if (!uNo || uNo.includes("/")) continue;
        try {
          const fullStr = await resolveChunkedValue(key, r.v);
          if (!fullStr || fullStr.charCodeAt(0) !== 123) continue;
          const beforeBytes = fullStr.length;
          if (!fullStr.includes("data:")) continue;
          const parsed = JSON.parse(fullStr);
          const { obj: cleanedObj, extractedCount } = await extractInlineExemptionCertsV1053(uNo, parsed, now, sql, url);
          if (extractedCount > 0) {
            const afterStr = JSON.stringify(cleanedObj);
            if (afterStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(key, afterStr, now);
            else {
              await env.CEOSVG_D1.prepare(sql).bind(key, afterStr, now).run();
              await deleteStaleChunksForKey(key, 0);
            }
            if (env && env.CEOSVG_CACHE_KV) {
              try { await env.CEOSVG_CACHE_KV.delete(key); } catch (e) {}
            }
            healed.push({ uNo, extractedCount, beforeKb: +(beforeBytes / 1024).toFixed(1), afterKb: +(afterStr.length / 1024).toFixed(1) });
          }
        } catch (e) {}
      }
      return jsonResp({ ok: true, scanned: rows.length, healedCount: healed.length, healed });
    }

    // 6B) v10.52 Admin 1-Click School EBS Snapshot List & Restore APIs
    if (pathname === "__d1/ebs_snapshots" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok || (auth.role !== "superadmin" && auth.role !== "officer")) {
        return jsonResp({ ok: false, error: "Admin authentication required" }, 403);
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      const uNo = String(url.searchParams.get("uNo") || "").trim();
      if (!uNo) return jsonResp({ ok: false, error: "uNo required" }, 400);

      const liveKey = "ceosvg_live/school_extra/" + uNo;
      const prevKey = "ceosvg_live/backup_prev/extra/" + uNo;
      const histKey = "ceosvg_live/backup_hist/extra/" + uNo;

      const [liveRow, prevRow, histRow] = await Promise.all([
        env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(liveKey).first(),
        env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(prevKey).first(),
        env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(histKey).first()
      ]);

      let liveInfo = null;
      if (liveRow && liveRow.v) {
        const txt = await resolveChunkedValue(liveKey, liveRow.v);
        liveInfo = Object.assign({ savedAt: Number(liveRow.updated_at || 0), savedIso: liveRow.updated_at ? new Date(Number(liveRow.updated_at)).toISOString() : "" }, summarizeSchoolExtraSnapV1052(txt));
      }
      const snapshots = [];
      if (prevRow && prevRow.v) {
        const txt = await resolveChunkedValue(prevKey, prevRow.v);
        const s = summarizeSchoolExtraSnapV1052(txt);
        snapshots.push(Object.assign({ source: "prev", id: "backup_prev", label: "Auto-Snapshot (முந்தைய நிலை)", savedAt: Number(prevRow.updated_at || 0), savedIso: prevRow.updated_at ? new Date(Number(prevRow.updated_at)).toISOString() : "" }, s));
      }
      if (histRow && histRow.v) {
        const txt = await resolveChunkedValue(histKey, histRow.v);
        try {
          const arr = JSON.parse(txt);
          if (Array.isArray(arr)) {
            arr.forEach((h, idx) => {
              if (!h || !h.data) return;
              snapshots.push({
                source: "hist",
                id: h.id || ("hist_" + idx),
                label: "வரலாற்றுப் பதிப்பு #" + (idx + 1),
                savedAt: Number(h.savedAt || 0),
                savedIso: h.savedIso || "",
                bytes: Number(h.bytes || String(h.data).length),
                updatedAt: h.ebsUpdatedAt || "",
                staffProfileCount: Number(h.staffProfileCount || 0),
                addedStaffCount: Number(h.addedStaffCount || 0),
                f1HasData: Boolean(h.f1HasData)
              });
            });
          }
        } catch (e) {}
      }
      return jsonResp({ ok: true, uNo, live: liveInfo, count: snapshots.length, snapshots });
    }

    if (pathname === "__d1/ebs_snapshots/restore" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok || (auth.role !== "superadmin" && auth.role !== "officer")) {
        return jsonResp({ ok: false, error: "Admin authentication required" }, 403);
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);
      await ensureD1Table(env);
      let body = {};
      try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}
      const uNo = String(body.uNo || "").trim();
      const source = String(body.source || "prev").trim();
      const snapId = String(body.snapshotId || "").trim();
      if (!uNo) return jsonResp({ ok: false, error: "uNo required" }, 400);

      const liveKey = "ceosvg_live/school_extra/" + uNo;
      const prevKey = "ceosvg_live/backup_prev/extra/" + uNo;
      const histKey = "ceosvg_live/backup_hist/extra/" + uNo;
      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
      const now = Date.now();

      let targetStr = null;
      if (source === "prev") {
        const r = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(prevKey).first();
        if (r && r.v) targetStr = await resolveChunkedValue(prevKey, r.v);
      } else if (source === "hist") {
        const r = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(histKey).first();
        if (r && r.v) {
          const resolved = await resolveChunkedValue(histKey, r.v);
          try {
            const arr = JSON.parse(resolved);
            const found = Array.isArray(arr) ? arr.find(x => x && String(x.id) === snapId) : null;
            if (found && found.data) targetStr = found.data;
          } catch (e) {}
        }
      }
      if (!targetStr || targetStr.charCodeAt(0) !== 123) {
        return jsonResp({ ok: false, error: "தேர்ந்தெடுக்கப்பட்ட Snapshot கிடைக்கவில்லை." }, 404);
      }

      // Save current live state into history first so restore is 100% reversible
      const curRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(liveKey).first();
      if (curRow && curRow.v) {
        const curFull = await resolveChunkedValue(liveKey, curRow.v);
        await pushExtraRollingSnapshotV1052(uNo, curFull, now - 1000, sql);
      }

      let restoredObj = JSON.parse(targetStr);
      restoredObj.restoredFromBackupAt = new Date(now).toISOString();
      restoredObj.updatedAt = new Date(now).toISOString();
      const finalStr = JSON.stringify(restoredObj);

      if (finalStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(liveKey, finalStr, now);
      else {
        await env.CEOSVG_D1.prepare(sql).bind(liveKey, finalStr, now).run();
        await deleteStaleChunksForKey(liveKey, 0);
      }
      if (env && env.CEOSVG_CACHE_KV) {
        try { await env.CEOSVG_CACHE_KV.delete(liveKey); } catch (e) {}
        try { await env.CEOSVG_CACHE_KV.delete("ceosvg_live/school_extra"); } catch (e) {}
      }
      const sum = summarizeSchoolExtraSnapV1052(finalStr);
      return jsonResp({ ok: true, uNo, restoredFrom: source + ":" + (snapId || "prev"), bytes: sum.bytes, staffProfileCount: sum.staffProfileCount, updatedAt: sum.updatedAt });
    }

    // 7) D1 Batch Upsert (Auth-protected when SESSION_SECRET set)
    if (pathname === "__d1/upsert" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" }, 500);
        await ensureD1Table(env);
        const rawText = await request.text();
        let body = {};
        try { body = JSON.parse(rawText || "{}"); } catch (e) {}
        const items = Array.isArray(body.items) ? body.items : [];
        const now = Date.now();
        const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
        const stmts = [];
        const chunkedQueue = [];
        const nonChunkedCleanupKeys = [];
        const splitRaQueue = [];
        const snapshotQueue = [];
        const allowShrinkFlag = Boolean(body && body.allowShrink === true && (!auth.enforced || auth.role !== "school"));
        for (const it of items) {
          if (!it || !it.k) continue;
          const itemKey = String(it.k);
          let valStr = (typeof it.v === "string") ? it.v : JSON.stringify(it.v);
          // v10.43 Shield #2 (Server-Side Shrink Guard) + Shield #3 (Auto-Snapshot) for Result Analysis, EBS 2026-27 & School Extra
          const isProtectedSchoolKey = (itemKey.startsWith("ceosvg_live/exam_result_analysis_by_uno/") || itemKey.startsWith("ceosvg_live/ebs_2026_27/") || itemKey.startsWith("ceosvg_live/school_extra/")) && !itemKey.includes("#__chunk_");
          if (isProtectedSchoolKey) {
            const existing = await env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(itemKey).first();
            if (existing && typeof existing.v === "string" && existing.v.length > 0) {
              let prevLogicalLen = existing.v.length;
              if (existing.v.charCodeAt(0) === 123 && (existing.v.indexOf("__ceosvgChunked") !== -1 || existing.v.indexOf("__ceosvgSplit") !== -1)) {
                try { const em = JSON.parse(existing.v); if (em && em.totalLen) prevLogicalLen = Number(em.totalLen) || prevLogicalLen; } catch (e) {}
              }
              let hasExplicitAdminOverride = allowShrinkFlag;
              if (!hasExplicitAdminOverride && (!auth.enforced || auth.role !== "school")) {
                if (valStr.includes("fullResetByAdminAt") || valStr.includes("restoredFromBackupAt")) hasExplicitAdminOverride = true;
              }
              // Block catastrophic >65% data shrink when existing school has >= 50 KB of marks
              if (prevLogicalLen >= 50000 && valStr.length < Math.floor(prevLogicalLen * 0.35) && !hasExplicitAdminOverride) {
                return jsonResp({ ok: false, blockedByShrinkGuard: true, key: itemKey, prevBytes: prevLogicalLen, newBytes: valStr.length, error: "Shrink Guard blocked accidental overwrite of existing school marks" }, 409);
              }
              // v10.52 Shield #4: Server-Side EBS Anti-Rollback Deep Merge + 5-Slot Rolling History for school_extra/{uNo}
              if (itemKey.startsWith("ceosvg_live/school_extra/") && !hasExplicitAdminOverride && !valStr.includes("restoredFromBackupAt") && !valStr.includes("fullResetByAdminAt")) {
                try {
                  const fullPrevExtra = await resolveChunkedValue(itemKey, existing.v);
                  if (typeof fullPrevExtra === "string" && fullPrevExtra.charCodeAt(0) === 123 && valStr.charCodeAt(0) === 123) {
                    const exObj = JSON.parse(fullPrevExtra);
                    const incObj = JSON.parse(valStr);
                    const safeMerged = mergeSchoolExtraSafeV1052(exObj, incObj);
                    const uPartClean = itemKey.split("/").pop();
                    const { obj: bloatFreeObj } = await extractInlineExemptionCertsV1053(uPartClean, safeMerged, now, sql, url);
                    valStr = JSON.stringify(bloatFreeObj);
                    const uPartHist = itemKey.split("/").pop();
                    if (uPartHist && !uPartHist.includes("/") && fullPrevExtra.length >= 1000) {
                      await pushExtraRollingSnapshotV1052(uPartHist, fullPrevExtra, now, sql);
                    }
                  }
                } catch (_mergeErr) {}
              }
              // Auto-Snapshot: preserve previous valid packet (>= 10 KB) in ceosvg_live/backup_prev/{cat}/{uNo} (throttled to 10 min)
              if (prevLogicalLen >= 10000) {
                const snapCat = itemKey.startsWith("ceosvg_live/ebs_2026_27/") ? "ebs" : (itemKey.startsWith("ceosvg_live/school_extra/") ? "extra" : "ra");
                const uPart = itemKey.split("/").pop();
                if (uPart && !uPart.includes("/")) {
                  const snapKey = "ceosvg_live/backup_prev/" + snapCat + "/" + uPart;
                  const snapMeta = await env.CEOSVG_D1.prepare("SELECT updated_at FROM portal_kv_store WHERE k = ?").bind(snapKey).first();
                  const lastSnapTs = Number((snapMeta && snapMeta.updated_at) || 0);
                  if (!lastSnapTs || (now - lastSnapTs) >= 600000) {
                    const fullPrev = await resolveSplitRaValue(itemKey, existing.v);
                    if (typeof fullPrev === "string" && fullPrev.length >= 10000 && fullPrev.charCodeAt(0) === 123) {
                      snapshotQueue.push({ k: snapKey, v: fullPrev });
                    }
                  }
                }
              }
            }
          }
          if (itemKey.startsWith("ceosvg_live/exam_result_analysis_by_uno/") && !itemKey.includes("#__chunk_")) {
            splitRaQueue.push({ k: itemKey, v: valStr });
          } else if (valStr.length > D1_CHUNK_SIZE) {
            chunkedQueue.push({ k: itemKey, v: valStr });
          } else {
            stmts.push(env.CEOSVG_D1.prepare(sql).bind(itemKey, valStr, now));
            if (isProtectedSchoolKey) nonChunkedCleanupKeys.push(itemKey);
          }
        }
        for (const sq of snapshotQueue) {
          try {
            if (sq.v.length > D1_CHUNK_SIZE) await upsertChunkedItem(sq.k, sq.v, now);
            else {
              await env.CEOSVG_D1.prepare(sql).bind(sq.k, sq.v, now).run();
              await deleteStaleChunksForKey(sq.k, 0);
            }
          } catch (snapErr) {}
        }
        let written = 0;
        let chunkedWritten = 0;
        if (stmts.length > 0) {
          try { await env.CEOSVG_D1.batch(stmts); written += stmts.length; }
          catch (batchErr) { for (const s of stmts) { try { await s.run(); written++; } catch (se) {} } }
          for (const ckClean of nonChunkedCleanupKeys) { await deleteStaleChunksForKey(ckClean, 0); }
        }
        for (const cq of chunkedQueue) {
          try { await upsertChunkedItem(cq.k, cq.v, now); written++; chunkedWritten++; } catch (ce) {}
        }
        for (const sr of splitRaQueue) {
          try {
            const didSplit = await upsertSplitRaPacket(sr.k, sr.v, now);
            if (didSplit) { written++; }
            else if (sr.v.length > D1_CHUNK_SIZE) { await upsertChunkedItem(sr.k, sr.v, now); written++; chunkedWritten++; }
            else { await env.CEOSVG_D1.prepare(sql).bind(sr.k, sr.v, now).run(); written++; }
          } catch (sre) {}
        }
        // v10.43: Auto-invalidate Cloudflare KV Cache for all written keys and their parent paths (e.g. school_summary_index)
        if (written > 0 && env && env.CEOSVG_CACHE_KV) {
          const kvDelSet = new Set();
          for (const it of items) {
            if (!it || !it.k) continue;
            const ck = String(it.k).replace(/^\/+/, "").replace(/\.json$/i, "");
            for (const pk of getParentCacheKeys(ck)) kvDelSet.add(pk);
          }
          if (kvDelSet.size > 0) {
            ctx.waitUntil(Promise.allSettled(Array.from(kvDelSet).map(k => env.CEOSVG_CACHE_KV.delete(k).catch(() => {}))));
          }
        }
        // v10.43: Non-blocking silent Firebase Write Backup (?print=silent => 204 No Content, 0 bytes download)
        if (written > 0 && body.fbBackup !== false && items.length <= 20) {
          const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "&auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";
          ctx.waitUntil(Promise.allSettled(items.map(it => {
            if (!it || !it.k) return Promise.resolve();
            const ck = String(it.k).replace(/^\/+/, "").replace(/\.json$/i, "");
            const valStr = (typeof it.v === "string") ? it.v : JSON.stringify(it.v);
            if (!ck) return Promise.resolve();
            return fetch(`${FIREBASE_BASE}/${ck}.json?print=silent${fbAuth}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: valStr
            }).catch(() => {});
          })));
        }
        return jsonResp({ ok: true, written, fbSilentBackup: body.fbBackup !== false });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 7b) v10.43 Server-Side Atomic Section Merge for Class Teacher App (ct.html / APK)
    if (pathname === "__d1/ra_merge_section" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "CEOSVG_D1 binding not attached" }, 500);
        await ensureD1Table(env);
        let body = {};
        try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}
        const uNo = String(body.uNo || "").trim();
        const termKey = String(body.termKey || "").trim();
        const secStr = String(body.section || "").trim();
        const isDeltaMode = (body.deltaMode === true && Array.isArray(body.patches) && body.patches.length > 0);
        const rawPatches = isDeltaMode ? body.patches.filter(p => p && typeof p === "object" && p.stuKey) : [];
        const rawStus = Array.isArray(body.students) ? body.students : [];
        if (!uNo || !termKey || !secStr || (!isDeltaMode && rawStus.length === 0) || (isDeltaMode && rawPatches.length === 0)) {
          return jsonResp({ ok: false, error: "Missing uNo, termKey, section, or students/patches" }, 400);
        }
        const mySecStus = rawStus.filter(s => s && String(s.section || "").trim() === secStr);
        if (!isDeltaMode && mySecStus.length === 0) {
          return jsonResp({ ok: false, error: "No students match target section" }, 400);
        }
        const now = Date.now();
        const nowIso = String(body.updatedAt || new Date(now).toISOString());
        const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
        const nodeKey = "ceosvg_live/exam_result_analysis_by_uno/" + uNo;
        const existingRow = await env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(nodeKey).first();
        const existingV = (existingRow && typeof existingRow.v === "string") ? existingRow.v : "";
        const toStuArr = (v) => Array.isArray(v) ? v.filter(Boolean) : ((v && typeof v === "object") ? Object.values(v).filter(Boolean) : []);
        const stuIdKey = (s, i) => {
          if (!s || typeof s !== "object") return "IDX_" + i;
          const em = String(s.emisId || "").trim(); if (em) return "E_" + em;
          const nm = String(s.nameEn || s.nameTa || s.name || "").trim().toUpperCase();
          const rn = String(s.rollNo || "").trim();
          if (nm) return "R_" + rn + "_" + nm;
          const id = String(s.id || "").trim(); if (id) return "ID_" + id;
          return rn ? ("RN_" + rn) : ("IDX_" + i);
        };
        // v10.51 Field-Level Delta Patch Merge (updates ONLY explicitly changed/new fields per student; NEVER overwrites untouched subjects, students, sections, or exams!)
        const applyFieldDeltasInPlace = (existingList, patches, targetSec) => {
          const patchMap = new Map();
          patches.forEach(p => { if (p && p.stuKey) patchMap.set(String(p.stuKey), p); });
          const used = new Set();
          let updatedStudents = 0;
          let updatedFields = 0;
          const out = existingList.map((s, i) => {
            if (!s || typeof s !== "object") return s;
            if (String(s.section || "").trim() !== targetSec) return s;
            const k = stuIdKey(s, i);
            if (!patchMap.has(k)) return s;
            const p = patchMap.get(k);
            used.add(k);
            const copy = Object.assign({}, s);
            let stuChanged = false;
            if (p._fullReset === true) {
              copy.marks = {};
              copy.markParts = {};
              copy.status = "PRESENT";
              stuChanged = true;
              updatedFields++;
            } else {
              if (p.status !== undefined) {
                copy.status = String(p.status);
                stuChanged = true;
                updatedFields++;
              }
              if (p.marks && typeof p.marks === "object") {
                const nextMarks = Object.assign({}, (copy.marks && typeof copy.marks === "object") ? copy.marks : {});
                Object.keys(p.marks).forEach(sk => {
                  nextMarks[sk] = p.marks[sk];
                  stuChanged = true;
                  updatedFields++;
                });
                copy.marks = nextMarks;
              }
              if (p.markParts && typeof p.markParts === "object") {
                const nextParts = Object.assign({}, (copy.markParts && typeof copy.markParts === "object") ? copy.markParts : {});
                Object.keys(p.markParts).forEach(sk => {
                  const incPart = p.markParts[sk];
                  if (incPart && typeof incPart === "object") {
                    const prevSubPart = (nextParts[sk] && typeof nextParts[sk] === "object") ? nextParts[sk] : { th: "", pr: "", in: "" };
                    const mergedSubPart = Object.assign({}, prevSubPart);
                    Object.keys(incPart).forEach(pk => {
                      mergedSubPart[pk] = incPart[pk];
                      stuChanged = true;
                      updatedFields++;
                    });
                    nextParts[sk] = mergedSubPart;
                  }
                });
                copy.markParts = nextParts;
              }
            }
            if (stuChanged) updatedStudents++;
            return copy;
          });
          // Append brand-new students not yet present in this term record
          patches.forEach(p => {
            const k = String(p.stuKey);
            if (!used.has(k) && p.fallbackStudent && typeof p.fallbackStudent === "object") {
              out.push(p.fallbackStudent);
              used.add(k);
              updatedStudents++;
              updatedFields++;
            }
          });
          return { students: out, updatedStudents, updatedFields };
        };

        // v10.43 In-Place Order-Preserving Section Merge (NEVER shuffles students array!)
        const mergeSectionInPlace = (existingList, incomingSecList, targetSec) => {
          const incMap = new Map();
          incomingSecList.forEach((s, i) => incMap.set(stuIdKey(s, i), s));
          const used = new Set();
          const out = [];
          existingList.forEach((s, i) => {
            if (!s || typeof s !== "object") return;
            if (String(s.section || "").trim() !== targetSec) { out.push(s); return; }
            const k = stuIdKey(s, i);
            if (incMap.has(k)) { out.push(incMap.get(k)); used.add(k); }
          });
          incomingSecList.forEach((s, i) => {
            const k = stuIdKey(s, i);
            if (!used.has(k)) { out.push(s); used.add(k); }
          });
          return out;
        };
        // Fast Path: If school is already on __ceosvgSplit, merge ONLY this single term row!
        if (existingV.charCodeAt(0) === 123 && existingV.indexOf("__ceosvgSplit") !== -1) {
          let manifest = null;
          try { manifest = JSON.parse(existingV); } catch (e) {}
          if (manifest && manifest.__ceosvgSplit === true) {
            const termRowKey = "ceosvg_live/ra_split/" + uNo + "/term/" + termKey;
            const termRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(termRowKey).first();
            let termObj = null;
            if (termRow && typeof termRow.v === "string" && termRow.v.length > 0) {
              const resolvedTerm = await resolveChunkedValue(termRowKey, termRow.v);
              try { termObj = JSON.parse(resolvedTerm); } catch (e) {}
            }
            if (termObj && (termObj.isSubmitted === true || termObj.finalSubmitted === true)) {
              return jsonResp({ ok: false, locked: true, error: "Exam is Final Submitted" }, 423);
            }
            if (!termObj || typeof termObj !== "object") {
              termObj = (body.termMeta && typeof body.termMeta === "object") ? Object.assign({}, body.termMeta) : {};
            }
            let deltaStats = null;
            if (isDeltaMode) {
              const dr = applyFieldDeltasInPlace(toStuArr(termObj.students), rawPatches, secStr);
              termObj.students = dr.students;
              deltaStats = { deltaMode: true, updatedStudents: dr.updatedStudents, updatedFields: dr.updatedFields };
            } else {
              termObj.students = mergeSectionInPlace(toStuArr(termObj.students), mySecStus, secStr);
            }
            termObj.updatedAt = nowIso;
            const termStr = JSON.stringify(termObj);
            if (termStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(termRowKey, termStr, now);
            else await env.CEOSVG_D1.prepare(sql).bind(termRowKey, termStr, now).run();
            const tKeys = Array.isArray(manifest.termKeys) ? manifest.termKeys.slice() : [];
            if (!tKeys.includes(termKey)) tKeys.push(termKey);
            manifest.termKeys = tKeys;
            manifest.updatedAt = nowIso;
            await env.CEOSVG_D1.prepare(sql).bind(nodeKey, JSON.stringify(manifest), now).run();
            if (body.fbBackup !== false) {
              const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "&auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";
              ctx.waitUntil(fetch(`${FIREBASE_BASE}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}/terms/${encodeURIComponent(termKey)}.json?print=silent${fbAuth}`, {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: termStr
              }).catch(() => {}));
            }
            return jsonResp(Object.assign({ ok: true, merged: true, mode: "split_term", section: secStr, sectionCount: mySecStus.length, totalTermStudents: termObj.students.length, updatedAt: nowIso }, deltaStats || {}));
          }
        }
        // Standard Path: Resolve full RA packet, merge ONLY target section in target term, write atomically
        let pkt = { uNo, terms: {} };
        if (existingV.length > 0) {
          const fullPrev = await resolveSplitRaValue(nodeKey, existingV);
          try { const parsed = JSON.parse(fullPrev); if (parsed && typeof parsed === "object") pkt = parsed; } catch (e) {}
        }
        if (!pkt.terms || typeof pkt.terms !== "object") pkt.terms = {};
        let cloudRec = pkt.terms[termKey];
        if (cloudRec && (cloudRec.isSubmitted === true || cloudRec.finalSubmitted === true)) {
          return jsonResp({ ok: false, locked: true, error: "Exam is Final Submitted" }, 423);
        }
        if (!cloudRec || typeof cloudRec !== "object") {
          cloudRec = (body.termMeta && typeof body.termMeta === "object") ? Object.assign({}, body.termMeta) : {};
          pkt.terms[termKey] = cloudRec;
        }
        let stdDeltaStats = null;
        if (isDeltaMode) {
          const dr = applyFieldDeltasInPlace(toStuArr(cloudRec.students), rawPatches, secStr);
          cloudRec.students = dr.students;
          stdDeltaStats = { deltaMode: true, updatedStudents: dr.updatedStudents, updatedFields: dr.updatedFields };
        } else {
          cloudRec.students = mergeSectionInPlace(toStuArr(cloudRec.students), mySecStus, secStr);
        }
        cloudRec.updatedAt = nowIso;
        pkt.updatedAt = nowIso;
        const outStr = JSON.stringify(pkt);
        const didSplit = await upsertSplitRaPacket(nodeKey, outStr, now);
        if (!didSplit) {
          if (outStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(nodeKey, outStr, now);
          else await env.CEOSVG_D1.prepare(sql).bind(nodeKey, outStr, now).run();
        }
        if (body.fbBackup !== false) {
          const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "&auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";
          ctx.waitUntil(fetch(`${FIREBASE_BASE}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}/terms/${encodeURIComponent(termKey)}.json?print=silent${fbAuth}`, {
            method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cloudRec)
          }).catch(() => {}));
        }
        return jsonResp(Object.assign({ ok: true, merged: true, mode: didSplit ? "split_upgraded" : "full_node", section: secStr, sectionCount: mySecStus.length, totalTermStudents: cloudRec.students.length, updatedAt: nowIso }, stdDeltaStats || {}));
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 8) D1 Batch Read by Exact Keys (Post-Login School Hydration)
    if (pathname === "__d1/read" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);
        await ensureD1Table(env);
        let body = {};
        try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}
        const keys = Array.isArray(body.keys) ? body.keys.map(String).filter(Boolean).slice(0, 50) : [];
        const items = {};
        if (keys.length > 0) {
          const ph = keys.map(() => "?").join(",");
          const res = await env.CEOSVG_D1.prepare(`SELECT k, v FROM portal_kv_store WHERE k IN (${ph})`).bind(...keys).all();
          for (const row of (res && res.results) || []) {
            const fullVal = await resolveSplitRaValue(row.k, row.v);
            try { items[row.k] = JSON.parse(fullVal); } catch (e) { items[row.k] = fullVal; }
          }
        }
        return jsonResp({ ok: true, items });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9) D1 Paginated Prefix Read (Post-Login Admin / Officer Hydration)
    if (pathname === "__d1/read_prefix" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role === "school") return jsonResp({ ok: false, error: "Admin/Officer role required" }, 403);
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);
        await ensureD1Table(env);
        const prefix = String(url.searchParams.get("prefix") || "");
        const offset = Math.max(0, parseInt(url.searchParams.get("offset") || "0", 10) || 0);
        const limit = Math.min(200, Math.max(1, parseInt(url.searchParams.get("limit") || "80", 10) || 80));
        if (!prefix) return jsonResp({ ok: true, items: [], hasMore: false });
        const res = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' ORDER BY k LIMIT ? OFFSET ?").bind(prefix, d1PrefixEnd(prefix), limit + 1, offset).all();
        const rows = (res && res.results) || [];
        const hasMore = rows.length > limit;
        const slice = hasMore ? rows.slice(0, limit) : rows;
        const items = await Promise.all(slice.map(async (r) => {
          const fullVal = await resolveSplitRaValue(r.k, r.v);
          let parsed = fullVal; try { parsed = JSON.parse(fullVal); } catch (e) {}
          return { k: r.k, v: parsed };
        }));
        return jsonResp({ ok: true, items, hasMore });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 8B) v10.43 Fast Live Online Users Presence Engine (1-query active sessions + auto-prune > 3 min)
    if (pathname === "__d1/presence") {
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);
        await ensureD1Table(env);
        const now = Date.now();
        const cutoff = now - 180000;
        if (request.method === "POST") {
          let body = {}; try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}
          const sid = String(body.sessionId || "").trim();
          if (!sid) return jsonResp({ ok: false, error: "sessionId required" }, 400);
          const pk = "ceosvg_live/live_presence/" + sid;
          if (body.action === "leave") {
            await env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k = ?").bind(pk).run();
            return jsonResp({ ok: true, deleted: true });
          }
          body.lastSeen = now;
          const sqlUp = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";
          await env.CEOSVG_D1.batch([
            env.CEOSVG_D1.prepare(sqlUp).bind(pk, JSON.stringify(body), now),
            env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k >= ? AND k < ? AND updated_at < ?").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", cutoff)
          ]);
          let sameSchoolOtherCount = 0;
          try {
            const myUNo = String(body.uNo || "").trim();
            const myRole = String(body.role || "").toUpperCase();
            if (myUNo && myRole !== "ADMIN") {
              const q = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k != ? AND updated_at >= ?").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", pk, cutoff).all();
              for (const row of ((q && q.results) || [])) {
                try {
                  const rv = JSON.parse(row.v || "{}");
                  if (rv && String(rv.uNo || "").trim() === myUNo && String(rv.role || "").toUpperCase() !== "ADMIN") sameSchoolOtherCount++;
                } catch (e) {}
              }
            }
          } catch (cntErr) {}
          return jsonResp({ ok: true, now, sameSchoolOtherCount });
        }
        if (request.method === "GET") {
          await env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k >= ? AND k < ? AND updated_at < ?").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", cutoff).run().catch(() => {});
          const res = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND updated_at >= ? ORDER BY updated_at DESC LIMIT 200").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", cutoff).all();
          const map = {};
          for (const r of ((res && res.results) || [])) {
            const sid = String(r.k || "").slice("ceosvg_live/live_presence/".length);
            if (!sid) continue;
            try { map[sid] = JSON.parse(r.v); } catch (e) {}
          }
          return jsonResp({ ok: true, count: Object.keys(map).length, sessions: map, now });
        }
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 8C) v10.43 Admin-Only One-Click Per-Term Split Migrator (converts legacy big RA rows -> ra_split/{uNo}/*)
    if (pathname === "__d1/migrate_ra_split" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role === "school") return jsonResp({ ok: false, error: "Admin/Officer role required" }, 403);
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);
        await ensureD1Table(env);
        const now = Date.now();
        const pref = "ceosvg_live/exam_result_analysis_by_uno/";
        const res = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' AND v NOT LIKE '%__ceosvgSplit%' LIMIT 30").bind(pref, d1PrefixEnd(pref)).all();
        const rows = (res && res.results) || [];
        let migrated = 0;
        for (const r of rows) {
          const fullVal = await resolveChunkedValue(r.k, r.v);
          const ok = await upsertSplitRaPacket(r.k, fullVal, now);
          if (ok) migrated++;
        }
        const remRow = await env.CEOSVG_D1.prepare("SELECT COUNT(*) AS cnt FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' AND v NOT LIKE '%__ceosvgSplit%'").bind(pref, d1PrefixEnd(pref)).first();
        return jsonResp({ ok: true, migrated, remaining: Number((remRow && remRow.cnt) || 0) });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9A) v10.43 Admin-Only Firebase RTDB Backup Inspector for Result Analysis Recovery (uses FIREBASE_AUTH_SECRET)
    if (pathname === "__fb/inspect_ra" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role === "school") return jsonResp({ ok: false, error: "Admin/Officer role required" }, 403);
      try {
        const uNo = String(url.searchParams.get("uNo") || "").trim();
        if (!uNo) return jsonResp({ ok: false, error: "uNo required" }, 400);
        const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "?auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";
        const fbUrl = `${FIREBASE_BASE}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}.json${fbAuth}`;
        const fr = await fetch(fbUrl, { method: "GET", headers: { "Accept": "application/json" } });
        if (!fr || !fr.ok) return jsonResp({ ok: false, uNo, status: fr ? fr.status : 0, error: "Firebase backup fetch failed" });
        const data = await fr.json().catch(() => null);
        return jsonResp({ ok: true, uNo, found: Boolean(data && typeof data === "object"), data });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9B-0.5) v10.50 Temp HTTPS Download Relay for Android WebView / Capacitor APK (replaces ignored blob: downloads)
    if (pathname === "__temp_dl/create" && request.method === "POST") {
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 binding unavailable" }, 503);
        const body = await request.json().catch(() => null);
        if (!body || typeof body.base64 !== "string" || !body.base64.length) {
          return jsonResp({ ok: false, error: "Missing base64 payload" }, 400);
        }
        // Cap at ~4 MB base64 (~3 MB binary PDF/CSV)
        if (body.base64.length > 5500000) {
          return jsonResp({ ok: false, error: "File exceeds 4 MB temp relay limit" }, 413);
        }
        const allowedMimes = new Set([
          "application/pdf",
          "text/csv",
          "text/csv;charset=utf-8",
          "application/json",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ]);
        const rawMime = String(body.mimeType || "application/pdf").split(";")[0].trim().toLowerCase();
        const safeMime = allowedMimes.has(rawMime) ? rawMime : "application/pdf";
        const safeName = String(body.filename || "CEOSVG_Report.pdf")
          .replace(/[^A-Za-z0-9._\-()\[\] ]+/g, "_")
          .replace(/^_+|_+$/g, "")
          .slice(0, 120) || "CEOSVG_Report.pdf";
        await env.CEOSVG_D1.prepare(
          "CREATE TABLE IF NOT EXISTS temp_downloads (id TEXT PRIMARY KEY, filename TEXT NOT NULL, mime_type TEXT NOT NULL, data_b64 TEXT NOT NULL, expires_at INTEGER NOT NULL)"
        ).run();
        const nowMs = Date.now();
        await env.CEOSVG_D1.prepare("DELETE FROM temp_downloads WHERE expires_at < ?").bind(nowMs).run();
        const id = "dl_" + nowMs.toString(36) + "_" + Math.random().toString(36).slice(2, 10);
        const expiresAt = nowMs + 10 * 60 * 1000; // 10 minutes TTL
        await env.CEOSVG_D1.prepare(
          "INSERT INTO temp_downloads (id, filename, mime_type, data_b64, expires_at) VALUES (?, ?, ?, ?, ?)"
        ).bind(id, safeName, safeMime, body.base64, expiresAt).run();
        const originBase = new URL(request.url).origin;
        const dlUrl = `${originBase}/__temp_dl/get/${encodeURIComponent(id)}/${encodeURIComponent(safeName)}`;
        return jsonResp({ ok: true, id, filename: safeName, url: dlUrl, expiresInSec: 600 });
      } catch (tdErr) {
        return jsonResp({ ok: false, error: String(tdErr && tdErr.message ? tdErr.message : tdErr) }, 500);
      }
    }

    if (pathname.startsWith("__temp_dl/get/") && request.method === "GET") {
      try {
        if (!env || !env.CEOSVG_D1) return new Response("D1 unavailable", { status: 503 });
        const rest = pathname.slice("__temp_dl/get/".length);
        const id = decodeURIComponent(rest.split("/")[0] || "").trim();
        if (!id) return new Response("Missing download ID", { status: 400 });
        const row = await env.CEOSVG_D1.prepare(
          "SELECT filename, mime_type, data_b64, expires_at FROM temp_downloads WHERE id = ? LIMIT 1"
        ).bind(id).first();
        if (!row || Number(row.expires_at || 0) < Date.now()) {
          return new Response("Download link expired. Please generate the report again.", { status: 410 });
        }
        const binStr = atob(String(row.data_b64 || ""));
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
        const fname = String(row.filename || "CEOSVG_Report.pdf").replace(/"/g, "");
        return new Response(bytes, {
          status: 200,
          headers: {
            "Content-Type": String(row.mime_type || "application/pdf"),
            "Content-Disposition": `attachment; filename="${fname}"`,
            "Cache-Control": "no-store, max-age=0",
            "X-Content-Type-Options": "nosniff"
          }
        });
      } catch (tdGetErr) {
        return new Response("Download error: " + String(tdGetErr && tdGetErr.message ? tdGetErr.message : tdGetErr), { status: 500 });
      }
    }

    // 9B-0) v10.50 Read-Only EMIS Staffs Bank Lookup API (On-Demand Import by EMIS ID / Name + Active EBS D1 Duplicate Check)
    if (pathname === "__staff_bank/lookup" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      const t0 = Date.now();
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" }, 500);
        await ensureD1Table(env);
        const rawQ = String(url.searchParams.get("emisId") || url.searchParams.get("q") || "").trim();
        const limit = Math.min(25, Math.max(1, parseInt(url.searchParams.get("limit") || "15", 10) || 15));
        const qLower = rawQ.toLowerCase();
        const qDigits = rawQ.replace(/\D/g, "");
        if (qDigits.length < 3 && qLower.length < 3) {
          return jsonResp({ ok: true, source: "EMIS_STAFFS_BANK", version: "v10.51", hasMeta: true, elapsedMs: Date.now() - t0, matches: [], exactMatch: null });
        }
        const likeName = "%" + qLower + "%";
        const likeDig = qDigits.length >= 3 ? ("%" + qDigits + "%") : likeName;
        const [metaRow, staffRes, staticStaffRes, activeExtraRes] = await Promise.all([
          env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/emis_staff_meta").first(),
          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 35").bind("ceosvg_live/emis_staff_by_uno/", "ceosvg_live/emis_staff_by_uno0", likeName, likeDig).all(),
          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 35").bind("ceosvg_live/static_master/emis_staff_by_uno/", "ceosvg_live/static_master/emis_staff_by_uno0", likeName, likeDig).all(),
          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE '%#__chunk_%' AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 25").bind("ceosvg_live/school_extra/", "ceosvg_live/school_extra0", likeName, likeDig).all()
        ]);
        let meta = {};
        try { if (metaRow && metaRow.v) meta = JSON.parse(metaRow.v); } catch (e) {}
        const pool = Array.isArray(meta.pool) ? meta.pool : [];
        const hasMeta = Boolean(metaRow && metaRow.v);

        // Map currently active EBS D1 schools by staffId to flag duplicates/transfers
        const activeBySid = {};
        for (const row of ((activeExtraRes && activeExtraRes.results) || [])) {
          const uKey = String(row.k || "").replace("ceosvg_live/school_extra/", "");
          if (!uKey || uKey.includes("/")) continue;
          let rawV = row.v;
          try { rawV = await resolveChunkedValue(row.k, rawV); } catch (e) {}
          let ext = null;
          try { ext = JSON.parse(rawV); } catch (e) { ext = null; }
          if (!ext || typeof ext !== "object") continue;
          const remSet = new Set(Array.isArray(ext.ebs2026 && ext.ebs2026.removedStaffIds) ? ext.ebs2026.removedStaffIds.map(x => String(x).trim()) : []);
          const schLabel = String(ext.nameEn || ext.nameTa || ("U.NO " + uKey)).trim();
          const sp = (ext.ebs2026 && ext.ebs2026.staffProfiles && typeof ext.ebs2026.staffProfiles === "object") ? ext.ebs2026.staffProfiles : {};
          for (const sidKey of Object.keys(sp)) {
            const cleanSid = String(sidKey || "").trim();
            if (!cleanSid || remSet.has(cleanSid)) continue;
            if (!activeBySid[cleanSid]) activeBySid[cleanSid] = { uNo: uKey, schoolName: schLabel };
          }
          if (Array.isArray(ext.staff)) {
            for (const st of ext.staff) {
              const cleanSid = String((st && (st.staffId || st.id)) || "").trim();
              if (!cleanSid || remSet.has(cleanSid)) continue;
              if (!activeBySid[cleanSid]) activeBySid[cleanSid] = { uNo: uKey, schoolName: schLabel };
            }
          }
        }

        const matches = [];
        const seenIds = new Set();
        const pushBankMatch = (obj) => {
          if (!obj || !obj.staffId || seenIds.has(obj.staffId)) return;
          seenIds.add(obj.staffId);
          if (activeBySid[obj.staffId]) {
            obj.alreadyInSchool = activeBySid[obj.staffId];
          }
          matches.push(obj);
        };

        const allBankRows = [
          ...((staffRes && staffRes.results) || []).map(r => ({ uKey: String(r.k || "").replace("ceosvg_live/emis_staff_by_uno/", ""), v: r.v })),
          ...((staticStaffRes && staticStaffRes.results) || []).map(r => ({ uKey: String(r.k || "").replace("ceosvg_live/static_master/emis_staff_by_uno/", ""), v: r.v }))
        ];
        for (const row of allBankRows) {
          let arr = [];
          try { arr = JSON.parse(row.v); } catch (e) { arr = []; }
          if (!Array.isArray(arr)) continue;
          for (const r of arr) {
            if (!Array.isArray(r)) continue;
            const sid = String(r[1] || "").trim();
            const nm = String(r[2] || "").trim();
            if (!sid || seenIds.has(sid)) continue;
            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);
            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
            if (idMatch || nameMatch) {
              const isTeach = r[0] === 1;
              pushBankMatch({
                staffId: sid,
                name: nm,
                nameTa: String(r[13] || ""),
                ifhrmsId: String(r[14] || ""),
                prefix: String(r[15] || ""),
                email: String(r[16] || ""),
                mobile: String(r[17] || ""),
                altMobile: String(r[18] || ""),
                resPlace: String(r[19] || ""),
                resDistrict: String(r[20] || "Sivagangai"),
                prefCamp: String(r[21] || ""),
                modeFirstApp: String(r[22] || "TRB"),
                firstJoinPost: String(r[23] || ""),
                modePresPost: String(r[24] || ""),
                gender: r[4] === "F" ? "Female" : "Male",
                dob: r[5] || "",
                desig: pool[r[3]] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),
                subject: pool[r[7]] || (isTeach ? "English" : "-"),
                classTaught: pool[r[8]] || "-",
                qualification: pool[r[9]] || "",
                dojService: r[10] || "",
                dojPresPost: r[11] || "",
                dojSchool: r[12] || r[10] || "",
                nature: r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract",
                isTeaching: isTeach,
                fromUNo: row.uKey,
                fromSchoolName: "EMIS Bank (U.NO: " + row.uKey + ")",
                source: "EMIS_STAFFS_BANK",
                exactId: Boolean(qDigits && sid === qDigits)
              });
            }
          }
        }
        matches.sort((a, b) => (b.exactId ? 1 : 0) - (a.exactId ? 1 : 0));
        const sliced = matches.slice(0, limit);
        const exactMatch = sliced.find(m => m.exactId) || null;
        return jsonResp({ ok: true, source: "EMIS_STAFFS_BANK", version: "v10.51", hasMeta, elapsedMs: Date.now() - t0, matches: sliced, exactMatch });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9B) v9.34 Ultra-Fast Cloudflare D1 EMIS Staff Search (Schools + Admin)
    if (pathname === "__d1/search_emis" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      const t0 = Date.now();
      try {
        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" }, 500);
        await ensureD1Table(env);
        const rawQ = String(url.searchParams.get("q") || "").trim();
        const limit = Math.min(25, Math.max(1, parseInt(url.searchParams.get("limit") || "15", 10) || 15));
        const qLower = rawQ.toLowerCase();
        const qDigits = rawQ.replace(/\D/g, "");
        if (qDigits.length < 3 && qLower.length < 3) {
          return jsonResp({ ok: true, source: "d1", elapsedMs: Date.now() - t0, matches: [] });
        }
        const likeName = "%" + qLower + "%";
        const likeDig = qDigits.length >= 3 ? ("%" + qDigits + "%") : likeName;
        const [metaRow, staffRes, extraRes] = await Promise.all([
          env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/emis_staff_meta").first(),
          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 35").bind("ceosvg_live/emis_staff_by_uno/", "ceosvg_live/emis_staff_by_uno0", likeName, likeDig).all(),
          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 20").bind("ceosvg_live/school_extra/", "ceosvg_live/school_extra0", likeName, likeDig).all()
        ]);
        let meta = {};
        try { if (metaRow && metaRow.v) meta = JSON.parse(metaRow.v); } catch (e) {}
        const pool = Array.isArray(meta.pool) ? meta.pool : [];
        const matches = [];
        const seenIds = new Set();
        const pushMatch = (obj) => {
          if (!obj || !obj.staffId || seenIds.has(obj.staffId)) return;
          seenIds.add(obj.staffId);
          matches.push(obj);
        };
        // 1) Scan SQL-filtered emis_staff_by_uno rows
        for (const row of ((staffRes && staffRes.results) || [])) {
          const uKey = String(row.k || "").replace("ceosvg_live/emis_staff_by_uno/", "");
          let arr = [];
          try { arr = JSON.parse(row.v); } catch (e) { arr = []; }
          if (!Array.isArray(arr)) continue;
          for (const r of arr) {
            if (!Array.isArray(r)) continue;
            const sid = String(r[1] || "").trim();
            const nm = String(r[2] || "").trim();
            if (!sid || seenIds.has(sid)) continue;
            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);
            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
            if (idMatch || nameMatch) {
              const isTeach = r[0] === 1;
              pushMatch({
                staffId: sid,
                name: nm,
                nameTa: String(r[13] || ""),
                ifhrmsId: String(r[14] || ""),
                prefix: String(r[15] || ""),
                gender: r[4] === "F" ? "Female" : "Male",
                dob: r[5] || "",
                desig: pool[r[3]] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),
                subject: pool[r[7]] || (isTeach ? "English" : "-"),
                classTaught: pool[r[8]] || "-",
                qualification: pool[r[9]] || "",
                dojService: r[10] || "",
                dojPresPost: r[11] || "",
                dojSchool: r[12] || r[10] || "",
                nature: r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract",
                modeFirstApp: "TRB",
                isTeaching: isTeach,
                fromUNo: uKey,
                fromSchoolName: "U.NO: " + uKey,
                exactId: Boolean(qDigits && sid === qDigits)
              });
            }
          }
        }
        // 2) Scan districtExtraCompact inside emis_staff_meta if present
        if (typeof meta.districtExtraCompact === "string" && meta.districtExtraCompact.length > 0 && matches.length < limit * 2) {
          const expandDate = (c) => {
            if (!c || c.length !== 6) return "";
            const yy = parseInt(c.slice(0, 2), 10);
            return (yy <= 35 ? 2000 + yy : 1900 + yy) + "-" + c.slice(2, 4) + "-" + c.slice(4, 6);
          };
          const extraLines = meta.districtExtraCompact.split("\n");
          for (let i = 0; i < extraLines.length; i++) {
            const ln = extraLines[i];
            if (!ln) continue;
            const p = ln.split("|");
            const sid = String(p[1] || "").trim();
            const nm = String(p[2] || "").trim();
            if (!sid || seenIds.has(sid)) continue;
            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);
            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
            if (idMatch || nameMatch) {
              const flags = parseInt(p[0] || "0", 10);
              const isTeach = (flags & 1) === 1;
              const subStr = pool[parseInt(p[5] || "0", 10)] || (isTeach ? "English" : "-");
              const blkStr = pool[parseInt(p[12] || "0", 10)] || "";
              pushMatch({
                staffId: sid,
                name: nm,
                nameTa: String(p[14] || ""),
                ifhrmsId: String(p[15] || ""),
                prefix: String(p[16] || ""),
                gender: (flags & 2) === 2 ? "Female" : "Male",
                dob: expandDate(p[4]),
                desig: pool[parseInt(p[3] || "0", 10)] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),
                subject: subStr === "other" ? (isTeach ? "General" : "-") : subStr,
                classTaught: pool[parseInt(p[6] || "0", 10)] || "-",
                qualification: pool[parseInt(p[7] || "0", 10)] || "",
                dojService: expandDate(p[8]),
                dojPresPost: expandDate(p[9]),
                dojSchool: expandDate(p[10]) || expandDate(p[8]),
                nature: (flags & 4) === 4 ? "Regular (Govt.Salaried )" : "Contract",
                modeFirstApp: pool[parseInt(p[13] || "0", 10)] || "TRB",
                isTeaching: isTeach,
                fromUNo: blkStr ? "EMIS (" + blkStr + ")" : "EMIS (District)",
                fromSchoolName: pool[parseInt(p[11] || "0", 10)] || "மாவட்ட EMIS தொகுப்பு",
                exactId: Boolean(qDigits && sid === qDigits)
              });
            }
          }
        }
        // 3) Scan SQL-filtered school_extra staff additions
        for (const row of ((extraRes && extraRes.results) || [])) {
          const uKey = String(row.k || "").replace("ceosvg_live/school_extra/", "");
          let ex = null;
          try { ex = JSON.parse(row.v); } catch (e) {}
          if (!ex || !Array.isArray(ex.staff)) continue;
          for (const st of ex.staff) {
            if (!st) continue;
            const sid = String(st.id || st.staffId || "").trim();
            const nm = String(st.name || "").trim();
            if (!sid || seenIds.has(sid)) continue;
            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);
            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
            if (idMatch || nameMatch) {
              pushMatch({
                staffId: sid,
                name: nm,
                nameTa: String(st.nameTa || ""),
                ifhrmsId: String(st.ifhrmsId || ""),
                prefix: String(st.prefix || ""),
                gender: st.gender || "Male",
                dob: st.dob || "",
                desig: st.desig || "BT ASSISTANT",
                subject: st.subject || "-",
                classTaught: st.classTaught || "-",
                qualification: st.qualification || "",
                dojService: st.dojService || "",
                dojPresPost: st.dojPresPost || "",
                dojSchool: st.dojSchool || "",
                nature: st.nature || "Regular (Govt.Salaried )",
                modeFirstApp: st.firstApp || "TRB",
                isTeaching: typeof st.isTeaching === "boolean" ? st.isTeaching : true,
                fromUNo: uKey,
                fromSchoolName: "U.NO: " + uKey,
                exactId: Boolean(qDigits && sid === qDigits)
              });
            }
          }
        }
        matches.sort((a, b) => (b.exactId ? 1 : 0) - (a.exactId ? 1 : 0));
        return jsonResp({ ok: true, source: "d1", hasMeta: Boolean(metaRow && metaRow.v), elapsedMs: Date.now() - t0, matches: matches.slice(0, limit) });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9.5) v10.46 Server-Side Immutable Audit Log Viewer (Admin only)
    if (pathname === "__d1/audit-log" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role !== "superadmin" && auth.role !== "officer") {
        return jsonResp({ ok: false, error: "Forbidden: admin role required" }, 403);
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "CEOSVG_D1 not bound" }, 500);
      try {
        await ensureAuditLogTableV1046(env);
        const limit = Math.min(500, Math.max(1, Number(url.searchParams.get("limit") || 200)));
        const pathFilter = String(url.searchParams.get("path") || "").trim();
        const roleFilter = String(url.searchParams.get("role") || "").trim();
        const where = [];
        const binds = [];
        if (pathFilter) { where.push("path LIKE ?"); binds.push("%" + pathFilter + "%"); }
        if (roleFilter) { where.push("actor_role = ?"); binds.push(roleFilter); }
        const sql = "SELECT id, ts, ts_iso, actor_role, actor_id, method, path, status, ip_hash, origin, summary FROM server_audit_log" +
          (where.length ? (" WHERE " + where.join(" AND ")) : "") +
          " ORDER BY ts DESC LIMIT ?";
        binds.push(limit);
        const res = await env.CEOSVG_D1.prepare(sql).bind(...binds).all();
        const logs = (res && res.results) ? res.results : [];
        return jsonResp({ ok: true, count: logs.length, retentionDays: AUDIT_LOG_RETENTION_DAYS_V1046, logs });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9.6) v10.46 Automated D1 Backups — List (Admin only)
    if (pathname === "__d1/backups" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role !== "superadmin" && auth.role !== "officer") {
        return jsonResp({ ok: false, error: "Forbidden: admin role required" }, 403);
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "CEOSVG_D1 not bound" }, 500);
      try {
        await ensureBackupTablesV1046(env);
        const res = await env.CEOSVG_D1.prepare(
          "SELECT backup_id, created_at, created_iso, trigger_type, row_count, total_bytes, chunk_count, status FROM d1_auto_backups ORDER BY created_at DESC LIMIT 30"
        ).all();
        const backups = (res && res.results) ? res.results : [];
        return jsonResp({ ok: true, retentionCount: BACKUP_RETENTION_COUNT_V1046, count: backups.length, backups });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9.7) v10.46 Automated D1 Backups — Manual Trigger (Admin only)
    if (pathname === "__d1/backups/run" && request.method === "POST") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role !== "superadmin" && auth.role !== "officer") {
        return jsonResp({ ok: false, error: "Forbidden: admin role required" }, 403);
      }
      try {
        const result = await runD1SnapshotBackupV1046(env, "manual:" + String(auth.role || "admin"));
        return jsonResp(result, result.ok ? 200 : 500);
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 9.8) v10.46 Automated D1 Backups — Download Snapshot JSON (Admin only)
    if (pathname === "__d1/backups/download" && request.method === "GET") {
      const auth = await verifySessionToken(request, env);
      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);
      if (auth.enforced && auth.role !== "superadmin" && auth.role !== "officer") {
        return jsonResp({ ok: false, error: "Forbidden: admin role required" }, 403);
      }
      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "CEOSVG_D1 not bound" }, 500);
      try {
        await ensureBackupTablesV1046(env);
        const backupId = String(url.searchParams.get("id") || "").trim();
        const meta = backupId
          ? await env.CEOSVG_D1.prepare("SELECT * FROM d1_auto_backups WHERE backup_id = ?").bind(backupId).first()
          : await env.CEOSVG_D1.prepare("SELECT * FROM d1_auto_backups ORDER BY created_at DESC LIMIT 1").first();
        if (!meta) return jsonResp({ ok: false, error: "Backup snapshot not found" }, 404);
        const chunksRes = await env.CEOSVG_D1.prepare(
          "SELECT chunk_idx, payload FROM d1_auto_backup_chunks WHERE backup_id = ? ORDER BY chunk_idx ASC"
        ).bind(meta.backup_id).all();
        const rowsMap = {};
        for (const ch of (chunksRes && chunksRes.results) ? chunksRes.results : []) {
          try {
            const arr = JSON.parse(ch.payload || "[]");
            for (const item of arr) {
              if (item && item.k) rowsMap[item.k] = item.v;
            }
          } catch (e) {}
        }
        return new Response(JSON.stringify({
          ok: true,
          version: "v10.51",
          backup_id: meta.backup_id,
          created_at: meta.created_at,
          created_iso: meta.created_iso,
          trigger_type: meta.trigger_type,
          row_count: Object.keys(rowsMap).length,
          rows: rowsMap
        }), {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition": 'attachment; filename="ceosvg-d1-' + meta.backup_id + '.json"'
          }
        });
      } catch (err) {
        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
      }
    }

    // 10) Hybrid KV Read-Cache GET route for Firebase RTDB paths
    if (request.method === "GET" && pathname.endsWith(".json")) {
      const cleanPath = pathname.replace(/\.json$/i, "");
      if (isClassTeacherAuthKey(cleanPath)) {
        const ctAuthChk = await verifySessionToken(request, env);
        if (!ctAuthChk.ok || (ctAuthChk.role !== "superadmin" && ctAuthChk.role !== "officer")) {
          return jsonResp({ ok: false, error: "Forbidden: use POST /auth/ct-login" }, 403);
        }
      }
      const ttl = getTtlForPath(cleanPath);
      if (env && env.CEOSVG_CACHE_KV && !url.search.includes("shallow=true")) {
        const cached = await env.CEOSVG_CACHE_KV.get(cleanPath);
        if (cached !== null) {
          return new Response(cached, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", "X-Cache": "HIT-KV", "X-Cache-TTL": String(ttl) } });
        }
      }
      // v10.43 Zero-Firebase-Read: Populate KV Cache Miss directly from Cloudflare D1 (0 Firebase downloads)
      const isShallow = url.search.includes("shallow=true");
      const d1Hit = await readD1NodeOrCollection(cleanPath, isShallow);
      const text = d1Hit ? d1Hit.text : "null";
      if (d1Hit && env && env.CEOSVG_CACHE_KV && !isShallow && text && text !== "null") {
        ctx.waitUntil(env.CEOSVG_CACHE_KV.put(cleanPath, text, { expirationTtl: Math.max(60, ttl) }).catch(() => {}));
      }
      return new Response(text, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", "X-Cache": d1Hit ? "MISS-D1" : "D1-EMPTY", "X-Cache-TTL": String(ttl) } });
    }

    return jsonResp({ ok: false, error: "Not Found" }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const corsInfo = buildCorsHeadersV1046(request, env);
    if (request.method === "OPTIONS") {
      if (corsInfo.origin && !corsInfo.allowed) {
        return new Response(null, { status: 403, headers: { "Vary": "Origin" } });
      }
      return new Response(null, { status: 204, headers: corsInfo.headers });
    }
    if (corsInfo.origin && !corsInfo.allowed && request.method !== "GET" && request.method !== "HEAD") {
      return applyCorsToResponseV1046(jsonResp({ ok: false, error: "Forbidden CORS origin: " + corsInfo.origin }, 403), corsInfo);
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/^\/+/, "");
    const rawResp = await handleFetchV1047(request, env, ctx, url, pathname, corsInfo);

    // Non-blocking server-side audit log for critical state-changing endpoints
    if (request.method !== "GET" && request.method !== "HEAD" && AUDITED_WRITE_PATHS_V1046.has(pathname)) {
      ctx.waitUntil((async () => {
        let actorRole = "anonymous";
        let actorId = "-";
        try {
          const authChk = await verifySessionToken(request, env);
          if (authChk && authChk.ok) {
            actorRole = authChk.role || "authenticated";
            actorId = authChk.uNo || "ALL";
          }
        } catch (e) {}
        const ipHash = await hashIpShortV1046(request.headers.get("CF-Connecting-IP") || "");
        await writeServerAuditLogV1046(env, {
          actorRole,
          actorId,
          method: request.method,
          path: pathname,
          status: rawResp ? rawResp.status : 0,
          ipHash,
          origin: corsInfo.origin || "direct",
          summary: rawResp && rawResp.status >= 200 && rawResp.status < 300 ? "ok" : ("http_" + (rawResp ? rawResp.status : 0))
        });
      })());
    }

    return applyCorsToResponseV1046(rawResp, corsInfo);
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      const res = await runD1SnapshotBackupV1046(env, "cron:" + String((event && event.cron) || "daily"));
      await writeServerAuditLogV1046(env, {
        actorRole: "system_cron",
        actorId: "cloudflare_cron",
        method: "CRON",
        path: "__d1/backups/cron",
        status: res && res.ok ? 200 : 500,
        ipHash: "",
        origin: "scheduled",
        summary: res && res.ok
          ? ("backup=" + res.backup_id + " rows=" + res.row_count + " bytes=" + res.total_bytes + " pruned=" + res.pruned_old_backups)
          : ("error=" + String(res && res.error ? res.error : "unknown"))
      });
    })());
  }
};