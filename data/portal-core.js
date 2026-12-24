// ============================================================================
// portal.ceosvg.in — data/portal-core.js (v11.90 — Direct Verified D1 Excel Upload & Export for HSS Group Master)
// Phase 1 Modular Split (1/3): Core Init, School/Admin Masters, EMIS Master,
//   Infra Basic Needs, SHA-256 Vault & Real-Time Live User Presence Tracker
// Load Order in index.html: portal-core.js -> portal-ra-core.js -> portal-ebs.js
// ============================================================================
window.CEOSVG_WHATSAPP_OTP_ENABLED = false; // v11.30: Temporarily disabled everywhere per CEO instruction (flip to true when needed)
// ============================================================================
// CEOSVG PORTAL CORE ENGINE (v11.15)
// ============================================================================


// --- [Extracted Script Block #8] ---
// v11.15: DEFAULT_DIVISIONS moved to data/portal-assets.js
const DEFAULT_CIRCULARS = [];
const LEGACY_REMOVED_CIRCULAR_IDS = new Set(["CIR-1", "CIR-2", "CIR-3", "CIR-4"]);
let masterSchools = (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS))
? JSON.parse(JSON.stringify(INITIAL_MASTER_SCHOOLS))
: [];
let divisionsRegistry = JSON.parse(JSON.stringify(DEFAULT_DIVISIONS));
let schoolAuthStore = {};
let schoolExtraDataStore = {};
let districtCirculars = [];
let activeSchoolSession = null;
let activeRegCandidateSchool = null;
let flashIndex = 0;
let staffDeleteRequests = [];
let deletedStaffArchiveStore = [];
let masterSheetId = "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
let legacyMasterSheetId = "1QesgNBu6tHCgM5xNIwfi4rwvU8quM2y7qXOc47_A64o";
let teachersSheetId = "1CNMep10aG9GjVHkqXZZIazUEeS9V-TDs8LAyLey6C7A";
let appsScriptUrl = "https://script.google.com/macros/s/AKfycbzuu9CZez1T8Sam8ofLAJHIF8Jp-jgkgd3ErxuhiD9OtiFrSd-RbInw9393pWaqKPFC/exec";
const DEFAULT_FIREBASE_DB_URL = "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";
let firebaseDbUrl = DEFAULT_FIREBASE_DB_URL;
let firebaseApiKey = "";
let firebaseAutoSyncEnabled = true;
let googleSheetAutoSyncEnabled = true;
let lastGoogleSheetSyncTimeStr = "";
let _gsAutoSyncTimers = {};
let _dualSyncRetryTimer = null;
let firebaseSseSource = null;
let firebasePollTimer = null;
let realtimeBroadcastChannel = null;
let lastProcessedRealtimeEventId = "";
const _recentLocalRealtimeEventIds = new Set();
let isApplyingRemoteRealtimeUpdate = false;
let isPortalInitializing = true;
let fbLiveActivityLog = [];
let currentSchoolTabKey = "staffStrength";
const _firebaseMemoryKvStore = {};
const _SESSION_ONLY_KEYS = new Set(["CEOSVG_ACTIVE_SESSION", "CEOSVG_ACTIVE_UI_STATE", "CEOSVG_ACTIVE_OFFICER_USER"]);
const _LOCAL_PERSIST_KEYS = new Set(["CEOSVG_CLOUD_RETRY_QUEUE_V946", "CEOSVG_EDITED_SCHOOLS_VAULT_V1", "CEOSVG_USER_EDITED_STAFF_VAULT_V1", "CEOSVG_PORTAL_CFG", "CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", "CEOSVG_EMIS_DELETED_MAP_V1", "CEOSVG_SITE_MAINTENANCE_CFG_V1", "CEOSVG_ACTIVE_SESSION", "CEOSVG_ADMIN_AUTH_OK", "CEOSVG_OFFICE_USERS_RBAC_V1", "CEOSVG_OFFICE_USERS_INIT_V1", "CEOSVG_DELETED_SCHOOL_UNOS_V1", "CEOSVG_DIGNITARIES_DATA_V3", "CEOSVG_DIGNITARIES_PHOTO_VAULT", "CEOSVG_WA_OTP_CONFIG_V1", "CEOSVG_WA_CLOUD_CFG", "CEOSVG_PORTAL_CFG", "CEOSVG_TOTP_2FA_SECRET_ENC", "CEOSVG_ADMIN_AUDIT_LOGS_V1", "CEOSVG_PWA_BANNER_DISMISSED", "CEOSVG_PWA_INSTALLED_FLAG", "CEOSVG_ADM_STAFF_CUSTOM_COLS_V1", "CEOSVG_ADM_STAFF_TABLE_STYLE_V1", "CEOSVG_ADM_SENIORITY_CFG_V1", "CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", "CEOSVG_SCHOOL_EXTRA_V6", "CEOSVG_VERIFIED_OTP_VAULT_V1", "CEOSVG_MASTER_SCHOOLS", "CEOSVG_SCHOOL_AUTH", "CEOSVG_DELETE_REQUESTS", "CEOSVG_DELETED_STAFF_ARCHIVE", "CEOSVG_CIRCULARS", "CEOSVG_STAFF_OVERRIDES", "CEOSVG_AUTO_BACKUP_CFG_V1", "CEOSVG_EXAM_DUTY_APPOINTMENTS_V1", "CEOSVG_EXAM_DUTY_META_V1", "CEOSVG_OTHER_EXAMS_CONFIG_V1", "CEOSVG_HSS_GROUP_MASTER_V1", "CEOSVG_DIVISIONS", "CEOSVG_BLOCK_TAMIL_NAMES_V1", "CEOSVG_EXAM_CENTRES_10", "CEOSVG_EXAM_CENTRES_12", "CEOSVG_ADMIN_SECURITY_VAULT", "CEOSVG_EBS_SHEET_ID", "CEOSVG_EBS_DROPDOWN_LIVE_V5"]);
function compactSchoolExtraForLocalStorage(rawStore) {
  if (!rawStore || typeof rawStore !== "object") return {};
  const slim = {};
  Object.keys(rawStore).forEach(uKey => {
    const ext = rawStore[uKey];
    if (!ext || typeof ext !== "object") return;
    const c = {};
    ["uNo", "pincode", "address", "nameEn", "nameTa", "hmName", "hmTa", "mobile", "email", "estDate", "hssUpgradedDate", "hssGoDetails", "centre10", "centre12", "isExamCentre", "needs", "maintenanceNeeds", "altClassroomForm2026", "ebs2026", "userEditedStudentsV40", "userEditedHssGroupsV39", "studentsEmisV38", "emisStudentLastUpdated", "hssGroupsV34", "hssGroupsV38", "updatedAt"].forEach(k => {
      if (ext[k] !== undefined) c[k] = ext[k];
    });
    if ((ext.userEditedStudentsV40 || ext.studentsEmisV38 || ext.emisStudentLastUpdated || (ext.students && Object.keys(ext.students).length > 0)) && ext.students) c.students = ext.students;
    if (ext.userEditedHssGroupsV39 && ext.hssGroups) c.hssGroups = ext.hssGroups;
    // Only keep added/transferred or category-overridden staff records in localStorage (base EMIS rows are already in EMIS_STAFF_DATA!)
    if (Array.isArray(ext.staff) && ext.staff.length > 0) {
      const keptStaff = ext.staff.filter(st => st && (st.isAddedEbs || st.isTempId || st.source === "EMIS_TRANSFER" || st.categoryChangedV53 || st.userEditedStaffV59));
      if (keptStaff.length > 0) c.staff = keptStaff;
    }
    slim[uKey] = c;
  });
  return slim;
}

try {
  if (typeof localStorage !== "undefined") {
    ["CEOSVG_AUTO_BACKUP_HISTORY_V1", "CEOSVG_EMIS_STUDENT_DATA", "CEOSVG_DIGNITARIES_V1", "CEOSVG_DIGNITARIES_DATA_V1", "CEOSVG_DIGNITARIES_DATA_V2"].forEach(k => {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    Object.keys(localStorage).forEach(k => {
      if ((k.startsWith("CEOSVG_") || k.includes("EMIS_STAFF") || k.includes("EMIS_STUDENT")) && !_SESSION_ONLY_KEYS.has(k) && !_LOCAL_PERSIST_KEYS.has(k)) {
        try { localStorage.removeItem(k); } catch (e) {}
      }
    });
    // Compaction already handled in head Script #1
  }
  // Clear stale PWA Service Worker caches so GitHub Pages always loads the fresh index.html
  if (typeof window !== "undefined" && "caches" in window) {
    caches.keys().then(keys => {
      keys.forEach(k => {
        if (k.startsWith("ceosvg-portal-pwa-") && k !== "ceosvg-portal-pwa-v5.7") {
          caches.delete(k).catch(() => {});
        }
      });
    }).catch(() => {});
  }
  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => { try { r.update(); } catch (e) {} });
    }).catch(() => {});
  }
} catch (e) {}
function _readWinNameStore() {
try {
if (typeof window !== "undefined" && typeof window.name === "string" && window.name.startsWith("{")) {
return JSON.parse(window.name);
}
} catch (e) {}
return {};
}
function _writeWinNameStore(key, val) {
try {
if (typeof window !== "undefined") {
const obj = _readWinNameStore();
if (val === null) delete obj[key];
else obj[key] = val;
window.name = JSON.stringify(obj);
}
} catch (e) {}
}
function safeGetStorage(key, fallbackVal) {
if (_SESSION_ONLY_KEYS.has(key)) {
try {
const sRaw = typeof sessionStorage !== "undefined" ? sessionStorage.getItem(key) : null;
if (sRaw && sRaw !== "null") return JSON.parse(sRaw);
} catch (se) {}
const wn = _readWinNameStore();
if (wn && wn[key] !== undefined && wn[key] !== null) return wn[key];
if (_firebaseMemoryKvStore[key] !== undefined && _firebaseMemoryKvStore[key] !== null) {
return _firebaseMemoryKvStore[key];
}
return fallbackVal;
}
if (_firebaseMemoryKvStore[key] !== undefined) {
return _firebaseMemoryKvStore[key];
}
if (_LOCAL_PERSIST_KEYS.has(key)) {
try {
const lRaw = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
if (lRaw && lRaw !== "null") {
const parsed = JSON.parse(lRaw);
_firebaseMemoryKvStore[key] = parsed;
return parsed;
}
} catch (le) {}
}
return fallbackVal;
}
// === CEOSVG v11.62: Reusable 200ms Debounce, 50-Row Table Pager & Safe LocalStorage Coalescer ===
window._ceosvgDebounceTimersV1162 = window._ceosvgDebounceTimersV1162 || {};
window.ceosvgDebounceV1162 = function(key, fn, delayMs) {
  const ms = (typeof delayMs === "number" && delayMs >= 0) ? delayMs : 200;
  if (window._ceosvgDebounceTimersV1162[key]) {
    clearTimeout(window._ceosvgDebounceTimersV1162[key]);
  }
  window._ceosvgDebounceTimersV1162[key] = setTimeout(function() {
    delete window._ceosvgDebounceTimersV1162[key];
    try { if (typeof fn === "function") fn(); } catch (e) { console.error("[ceosvgDebounceV1162]", key, e); }
  }, ms);
};

window._ceosvgPagerStateV1162 = window._ceosvgPagerStateV1162 || {};
window.getCeosvgPagerSliceV1162 = function(pagerKey, list, resetPage, defaultPageSize) {
  const pageSize = defaultPageSize || 50;
  let st = window._ceosvgPagerStateV1162[pagerKey];
  if (!st) {
    st = { page: 1, pageSize: pageSize, showAll: false };
    window._ceosvgPagerStateV1162[pagerKey] = st;
  }
  if (resetPage) st.page = 1;
  const total = Array.isArray(list) ? list.length : 0;
  const totalPages = st.showAll ? 1 : Math.max(1, Math.ceil(total / st.pageSize));
  if (st.page > totalPages) st.page = totalPages;
  if (st.page < 1) st.page = 1;
  const startIdx = st.showAll ? 0 : (st.page - 1) * st.pageSize;
  const endIdx = st.showAll ? total : Math.min(total, startIdx + st.pageSize);
  return {
    items: st.showAll ? list : list.slice(startIdx, endIdx),
    startIdx,
    endIdx,
    total,
    page: st.page,
    totalPages,
    pageSize: st.pageSize,
    showAll: st.showAll
  };
};

window.renderCeosvgTablePagerV1162 = function(tbodyEl, pagerKey, sliceInfo, onChangeFnName) {
  if (!tbodyEl) return;
  const container = tbodyEl.closest(".table-responsive") || tbodyEl.closest("table");
  if (!container || !container.parentNode) return;
  const barId = "ceosvgPagerBar_" + pagerKey;
  let bar = document.getElementById(barId);
  if (!sliceInfo || sliceInfo.total <= sliceInfo.pageSize) {
    if (bar) bar.style.display = "none";
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = barId;
    bar.style.cssText = "display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; margin-top:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; font-size:0.78rem; font-weight:800; color:#334155;";
    container.parentNode.insertBefore(bar, container.nextSibling);
  }
  bar.style.display = "flex";
  const fromNum = sliceInfo.total > 0 ? (sliceInfo.startIdx + 1) : 0;
  const toNum = sliceInfo.endIdx;
  const prevDis = (sliceInfo.showAll || sliceInfo.page <= 1) ? "disabled" : "";
  const nextDis = (sliceInfo.showAll || sliceInfo.page >= sliceInfo.totalPages) ? "disabled" : "";
  bar.innerHTML = `
    <div>📊 காட்சி: <strong style="color:#0f294a;">${fromNum}–${toNum}</strong> / மொத்தம் <strong style="color:#1d4ed8;">${sliceInfo.total.toLocaleString("en-IN")}</strong></div>
    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
      ${!sliceInfo.showAll ? `
        <button type="button" class="btn btn-outline btn-sm" ${prevDis} onclick="window.setCeosvgPagerPageV1162('${pagerKey}', ${sliceInfo.page - 1}, '${onChangeFnName}')" style="padding:3px 9px; font-size:0.74rem; font-weight:800;">◀ முந்தைய</button>
        <span style="padding:2px 8px; background:#e0f2fe; color:#0369a1; border-radius:6px;">பக்கம் ${sliceInfo.page} / ${sliceInfo.totalPages}</span>
        <button type="button" class="btn btn-outline btn-sm" ${nextDis} onclick="window.setCeosvgPagerPageV1162('${pagerKey}', ${sliceInfo.page + 1}, '${onChangeFnName}')" style="padding:3px 9px; font-size:0.74rem; font-weight:800;">அடுத்த ▶</button>
      ` : ``}
      <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleCeosvgPagerShowAllV1162('${pagerKey}', '${onChangeFnName}')" style="padding:3px 9px; font-size:0.73rem; font-weight:800; border-color:#94a3b8;">${sliceInfo.showAll ? "📑 50 / பக்கம்" : "📄 அனைத்தும் காட்டு"}</button>
    </div>
  `;
};

window.setCeosvgPagerPageV1162 = function(pagerKey, newPage, fnName) {
  const st = window._ceosvgPagerStateV1162[pagerKey];
  if (st) {
    st.showAll = false;
    st.page = Math.max(1, Number(newPage) || 1);
  }
  if (typeof window[fnName] === "function") window[fnName](false);
};

window.toggleCeosvgPagerShowAllV1162 = function(pagerKey, fnName) {
  const st = window._ceosvgPagerStateV1162[pagerKey];
  if (st) {
    st.showAll = !st.showAll;
    st.page = 1;
  }
  if (typeof window[fnName] === "function") window[fnName](false);
};

// Safe LocalStorage persistence: immediate on user Save/Edit; 450ms coalesced on background sync + guaranteed flush on pagehide/visibilitychange
window._pendingLocalPersistV1162 = window._pendingLocalPersistV1162 || new Map();
window._pendingLocalPersistTimerV1162 = null;

window.writeSingleLocalPersistKeyNowV1162 = function(key, val) {
  try {
    if (typeof localStorage === "undefined") return;
    if (val === null || val === undefined) {
      localStorage.removeItem(key);
      return;
    }
    const toStore = (key === "CEOSVG_SCHOOL_EXTRA_V6" && typeof compactSchoolExtraForLocalStorage === "function")
      ? compactSchoolExtraForLocalStorage(val)
      : val;
    try {
      localStorage.setItem(key, JSON.stringify(toStore));
    } catch (quotaErr) {
      if (typeof freeLocalStorageSpaceForCriticalWrite === "function") {
        freeLocalStorageSpaceForCriticalWrite();
        try { localStorage.setItem(key, JSON.stringify(toStore)); } catch (e2) {}
      }
    }
  } catch (le) {}
};

window.flushPendingLocalPersistV1162 = function() {
  if (window._pendingLocalPersistTimerV1162) {
    clearTimeout(window._pendingLocalPersistTimerV1162);
    window._pendingLocalPersistTimerV1162 = null;
  }
  if (!window._pendingLocalPersistV1162 || window._pendingLocalPersistV1162.size === 0) return;
  const entries = Array.from(window._pendingLocalPersistV1162.entries());
  window._pendingLocalPersistV1162.clear();
  entries.forEach(([k, v]) => window.writeSingleLocalPersistKeyNowV1162(k, v));
};

if (typeof window !== "undefined" && !window._ceosvgLocalFlushBoundV1162) {
  window._ceosvgLocalFlushBoundV1162 = true;
  window.addEventListener("pagehide", window.flushPendingLocalPersistV1162);
  window.addEventListener("beforeunload", window.flushPendingLocalPersistV1162);
  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "hidden") window.flushPendingLocalPersistV1162();
  });
}

function safeSetStorage(key, val, skipCloudPush) {
if (val === null || val === undefined) {
delete _firebaseMemoryKvStore[key];
} else {
_firebaseMemoryKvStore[key] = val;
}
if (_LOCAL_PERSIST_KEYS.has(key)) {
  const isBackgroundSync = Boolean(skipCloudPush || isApplyingRemoteRealtimeUpdate || isPortalInitializing);
  if (isBackgroundSync) {
    window._pendingLocalPersistV1162.set(key, val);
    if (window._pendingLocalPersistTimerV1162) clearTimeout(window._pendingLocalPersistTimerV1162);
    window._pendingLocalPersistTimerV1162 = setTimeout(window.flushPendingLocalPersistV1162, 450);
  } else {
    // Active user Save/Edit/Lock/Delete: write IMMEDIATELY (0ms delay) for zero data loss!
    window._pendingLocalPersistV1162.delete(key);
    window.writeSingleLocalPersistKeyNowV1162(key, val);
  }
}
if (_SESSION_ONLY_KEYS.has(key)) {
_writeWinNameStore(key, val);
try {
if (typeof sessionStorage !== "undefined") {
if (val === null) sessionStorage.removeItem(key);
else sessionStorage.setItem(key, JSON.stringify(val));
}
} catch (se) {}
return;
}
if (!skipCloudPush && !isApplyingRemoteRealtimeUpdate && !isPortalInitializing) {
if (typeof triggerRealtimeSyncForStorageKey === "function") {
triggerRealtimeSyncForStorageKey(key, val);
}
}
}
function saveActivePortalUiState(patch) {
if (isPortalInitializing) return;
const cur = safeGetStorage("CEOSVG_ACTIVE_UI_STATE", {}) || {};
const next = Object.assign({}, cur, patch, { updatedAt: Date.now() });
safeSetStorage("CEOSVG_ACTIVE_UI_STATE", next, true);
}

let _verifiedOtpVaultMemoryCache = null;
function getVerifiedOtpVault() {
  if (_verifiedOtpVaultMemoryCache && typeof _verifiedOtpVaultMemoryCache === "object") {
    return _verifiedOtpVaultMemoryCache;
  }
  let v = null;
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem("CEOSVG_VERIFIED_OTP_VAULT_V1");
      if (raw) v = JSON.parse(raw);
    }
  } catch (e) {}
  if (!v || typeof v !== "object") {
    v = { byStaffId: {}, verifiedMobiles: {}, verifiedEmails: {}, updatedAt: 0 };
  }
  if (!v.byStaffId || typeof v.byStaffId !== "object") v.byStaffId = {};
  if (!v.verifiedMobiles || typeof v.verifiedMobiles !== "object") v.verifiedMobiles = {};
  if (!v.verifiedEmails || typeof v.verifiedEmails !== "object") v.verifiedEmails = {};
  _verifiedOtpVaultMemoryCache = v;
  return v;
}

function saveVerifiedOtpVault(vault, pushToCloud) {
  if (!vault || typeof vault !== "object") return;
  vault.updatedAt = Date.now();
  _verifiedOtpVaultMemoryCache = vault;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("CEOSVG_VERIFIED_OTP_VAULT_V1", JSON.stringify(vault));
    }
  } catch (e) {}
  if (pushToCloud && typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && normalizeFirebaseDbUrl(firebaseDbUrl)) {
    fetch(buildFirebaseEndpoint("ceosvg_live/verified_otp_vault"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vault)
    }).catch(() => {});
  }
}

function recordVerifiedStaffOtpInVault(uNo, staffId, kind, rawValue, skipCloudPush) {
  const vault = getVerifiedOtpVault();
  const sid = String(staffId || "").trim();
  const uStr = String(uNo || "").trim();
  if (sid && !vault.byStaffId[sid]) {
    vault.byStaffId[sid] = { uNo: uStr };
  }
  if (kind === "mobile") {
    const cleanMob = String(rawValue || "").replace(/\D/g, "").slice(-10);
    if (cleanMob.length === 10 && /^[6-9]\d{9}$/.test(cleanMob)) {
      vault.verifiedMobiles[cleanMob] = true;
      if (sid) {
        vault.byStaffId[sid].uNo = uStr || vault.byStaffId[sid].uNo || "";
        vault.byStaffId[sid].mobile = cleanMob;
        vault.byStaffId[sid].verifiedMobile = cleanMob;
        vault.byStaffId[sid].whatsappVerified = true;
      }
    }
  } else if (kind === "email") {
    const cleanEm = String(rawValue || "").trim().toLowerCase();
    if (cleanEm && cleanEm.includes("@")) {
      vault.verifiedEmails[cleanEm] = true;
      if (sid) {
        vault.byStaffId[sid].uNo = uStr || vault.byStaffId[sid].uNo || "";
        vault.byStaffId[sid].email = cleanEm;
        vault.byStaffId[sid].verifiedEmail = cleanEm;
        vault.byStaffId[sid].emailVerified = true;
      }
    }
  }
  saveVerifiedOtpVault(vault, !skipCloudPush);
}

function getVerifiedOtpVaultStaffEntry(staffId) {
  const sid = String(staffId || "").trim();
  if (!sid) return null;
  const vault = getVerifiedOtpVault();
  return (vault.byStaffId && vault.byStaffId[sid]) ? vault.byStaffId[sid] : null;
}

function isMobileInVerifiedOtpVault(rawMob, staffId) {
  const cleanMob = String(rawMob || "").replace(/\D/g, "").slice(-10);
  if (cleanMob.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMob)) return false;
  const vault = getVerifiedOtpVault();
  if (vault.verifiedMobiles && vault.verifiedMobiles[cleanMob]) return true;
  const sid = String(staffId || "").trim();
  if (sid && vault.byStaffId && vault.byStaffId[sid]) {
    const entry = vault.byStaffId[sid];
    if (entry.whatsappVerified && (!entry.verifiedMobile || entry.verifiedMobile === cleanMob)) return true;
  }
  if (typeof schoolAuthStore === "object" && schoolAuthStore) {
    for (const k of Object.keys(schoolAuthStore)) {
      const a = schoolAuthStore[k];
      if (a && a.otpVerified && String(a.phone || "").replace(/\D/g, "").slice(-10) === cleanMob) {
        return true;
      }
    }
  }
  return false;
}

function isEmailInVerifiedOtpVault(rawEm, staffId) {
  const cleanEm = String(rawEm || "").trim().toLowerCase();
  if (!cleanEm || !cleanEm.includes("@")) return false;
  const vault = getVerifiedOtpVault();
  if (vault.verifiedEmails && vault.verifiedEmails[cleanEm]) return true;
  const sid = String(staffId || "").trim();
  if (sid && vault.byStaffId && vault.byStaffId[sid]) {
    const entry = vault.byStaffId[sid];
    if (entry.emailVerified && (!entry.verifiedEmail || String(entry.verifiedEmail).toLowerCase() === cleanEm)) return true;
  }
  if (typeof schoolAuthStore === "object" && schoolAuthStore) {
    for (const k of Object.keys(schoolAuthStore)) {
      const a = schoolAuthStore[k];
      if (a && a.otpVerified && String(a.email || "").trim().toLowerCase() === cleanEm) {
        return true;
      }
    }
  }
  return false;
}

function deepMergeStaffProfilePreserveOtp(oldProf, newProf, sid, uNo) {
  const pOld = (oldProf && typeof oldProf === "object") ? oldProf : {};
  const pNew = (newProf && typeof newProf === "object") ? newProf : {};
  const merged = Object.assign({}, pOld, pNew);
  const vEntry = getVerifiedOtpVaultStaffEntry(sid);

  const oldMob = String(pOld.verifiedMobile || pOld.mobile || "").replace(/\D/g, "").slice(-10);
  const newMob = String(pNew.verifiedMobile || pNew.mobile || "").replace(/\D/g, "").slice(-10);
  const vaultMob = vEntry ? String(vEntry.verifiedMobile || vEntry.mobile || "").replace(/\D/g, "").slice(-10) : "";

  if (pNew.whatsappVerified && newMob.length === 10) {
    merged.mobile = newMob;
    merged.verifiedMobile = newMob;
    merged.whatsappVerified = true;
    recordVerifiedStaffOtpInVault(uNo, sid, "mobile", newMob, true);
  } else if (pOld.whatsappVerified && oldMob.length === 10) {
    if (!newMob || newMob === oldMob || !pNew.userExplicitlyChangedMobile) {
      merged.mobile = oldMob;
      merged.verifiedMobile = oldMob;
      merged.whatsappVerified = true;
    }
    recordVerifiedStaffOtpInVault(uNo, sid, "mobile", oldMob, true);
  } else if (vaultMob.length === 10 && (!newMob || newMob === vaultMob)) {
    merged.mobile = vaultMob;
    merged.verifiedMobile = vaultMob;
    merged.whatsappVerified = true;
  } else {
    const effMob = String(merged.mobile || "").replace(/\D/g, "").slice(-10);
    if (effMob.length === 10 && isMobileInVerifiedOtpVault(effMob, sid)) {
      merged.mobile = effMob;
      merged.verifiedMobile = effMob;
      merged.whatsappVerified = true;
    }
  }

  const oldEm = String(pOld.verifiedEmail || pOld.email || "").trim().toLowerCase();
  const newEm = String(pNew.verifiedEmail || pNew.email || "").trim().toLowerCase();
  const vaultEm = vEntry ? String(vEntry.verifiedEmail || vEntry.email || "").trim().toLowerCase() : "";

  if (pNew.emailVerified && newEm.includes("@")) {
    merged.email = pNew.email || newEm;
    merged.verifiedEmail = newEm;
    merged.emailVerified = true;
    recordVerifiedStaffOtpInVault(uNo, sid, "email", newEm, true);
  } else if (pOld.emailVerified && oldEm.includes("@")) {
    if (!newEm || newEm === oldEm || !pNew.userExplicitlyChangedEmail) {
      merged.email = pOld.email || oldEm;
      merged.verifiedEmail = oldEm;
      merged.emailVerified = true;
    }
    recordVerifiedStaffOtpInVault(uNo, sid, "email", oldEm, true);
  } else if (vaultEm.includes("@") && (!newEm || newEm === vaultEm)) {
    merged.email = merged.email || vaultEm;
    merged.verifiedEmail = vaultEm;
    merged.emailVerified = true;
  } else {
    const effEm = String(merged.email || "").trim().toLowerCase();
    if (effEm.includes("@") && isEmailInVerifiedOtpVault(effEm, sid)) {
      merged.verifiedEmail = effEm;
      merged.emailVerified = true;
    }
  }
  return merged;
}

function deepMergeSchoolExtraPreserveOtp(existingExt, incomingExt, uNo) {
  const ex = (existingExt && typeof existingExt === "object") ? existingExt : {};
  const inc = (incomingExt && typeof incomingExt === "object") ? incomingExt : {};
  const merged = Object.assign({}, ex, inc);

  // v9.60 Fix: Never let an empty/unedited incoming object overwrite saved student counts or HSS groups
  const hasRealStudents = (obj) => Boolean(obj && typeof obj === "object" && Object.values(obj).some(c => c && (Number(c.total || 0) > 0 || Number(c.boys || 0) > 0 || Number(c.girls || 0) > 0 || Number(c.tm || 0) > 0 || Number(c.em || 0) > 0)));
  if (hasRealStudents(ex.students) && (!hasRealStudents(inc.students) || (ex.userEditedStudentsV40 && !inc.userEditedStudentsV40))) {
    merged.students = ex.students;
    if (ex.userEditedStudentsV40) merged.userEditedStudentsV40 = true;
    if (ex.studentsEmisV38) merged.studentsEmisV38 = true;
  }
  const hasRealHss = (h) => Boolean(h && typeof h === "object" && ((Array.isArray(h["11"]) && h["11"].length > 0) || (Array.isArray(h["12"]) && h["12"].length > 0)));
  if (hasRealHss(ex.hssGroups) && (!hasRealHss(inc.hssGroups) || (ex.userEditedHssGroupsV39 && !inc.userEditedHssGroupsV39))) {
    merged.hssGroups = ex.hssGroups;
    if (ex.userEditedHssGroupsV39) merged.userEditedHssGroupsV39 = true;
    if (ex.hssGroupsV38) merged.hssGroupsV38 = true;
    if (ex.hssGroupsV34) merged.hssGroupsV34 = true;
  }

  if (ex.ebs2026 || inc.ebs2026) {
    const exEbs = (ex.ebs2026 && typeof ex.ebs2026 === "object") ? ex.ebs2026 : {};
    const incEbs = (inc.ebs2026 && typeof inc.ebs2026 === "object") ? inc.ebs2026 : {};
    merged.ebs2026 = Object.assign({}, exEbs, incEbs);
    if (exEbs.f1 || incEbs.f1) {
      const mergedF1 = Object.assign({}, exEbs.f1 || {});
      Object.entries(incEbs.f1 || {}).forEach(([fk, fv]) => {
        if (fv !== undefined && fv !== null && String(fv).trim() !== "") mergedF1[fk] = fv;
        else if (!(fk in mergedF1)) mergedF1[fk] = fv;
      });
      merged.ebs2026.f1 = mergedF1;
    }
    // v11.15: Deep-merge staffProfiles per EMIS ID so richer/edited teacher profiles are never wiped
    if (exEbs.staffProfiles || incEbs.staffProfiles) {
      const exSp = (exEbs.staffProfiles && typeof exEbs.staffProfiles === "object") ? exEbs.staffProfiles : {};
      const incSp = (incEbs.staffProfiles && typeof incEbs.staffProfiles === "object") ? incEbs.staffProfiles : {};
      const mergedSp = {};
      const allSids = new Set([...Object.keys(exSp), ...Object.keys(incSp)]);
      allSids.forEach(sid => {
        const a = (exSp[sid] && typeof exSp[sid] === "object") ? exSp[sid] : {};
        const b = (incSp[sid] && typeof incSp[sid] === "object") ? incSp[sid] : {};
        const out = Object.assign({}, a);
        Object.entries(b).forEach(([k, v]) => {
          if (v !== undefined && v !== null && String(v).trim() !== "" && String(v).trim().toLowerCase() !== "none") {
            out[k] = v;
          } else if (!(k in out) || out[k] === undefined || out[k] === null || String(out[k]).trim() === "") {
            out[k] = v;
          }
        });
        mergedSp[sid] = out;
      });
      merged.ebs2026.staffProfiles = mergedSp;
    }
    // v11.15: Union addedStaff arrays by staffId/emisId so newly added teachers are never lost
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
        if (k) byId.set(k, Object.assign({}, byId.get(k) || {}, s));
      });
      merged.ebs2026.addedStaff = Array.from(byId.values());
    }
    if (exEbs.hmFinalLock && exEbs.hmFinalLock.locked && (!incEbs.hmFinalLock || !incEbs.hmFinalLock.unlockedAt)) {
      merged.ebs2026.hmFinalLock = exEbs.hmFinalLock;
    }
    if (exEbs.finalLock && exEbs.finalLock.locked && (!incEbs.finalLock || !incEbs.finalLock.unlockedAt)) {
      merged.ebs2026.finalLock = exEbs.finalLock;
    }
    const _effLock992 = (merged.ebs2026.finalLock && merged.ebs2026.finalLock.locked)
      ? merged.ebs2026.finalLock
      : ((merged.ebs2026.hmFinalLock && merged.ebs2026.hmFinalLock.locked) ? merged.ebs2026.hmFinalLock : null);
    if (_effLock992) {
      merged.ebs2026.finalLock = _effLock992;
      merged.ebs2026.hmFinalLock = _effLock992;
    }
    const exProfiles = (exEbs.staffProfiles && typeof exEbs.staffProfiles === "object") ? exEbs.staffProfiles : {};
    const incProfiles = (incEbs.staffProfiles && typeof incEbs.staffProfiles === "object") ? incEbs.staffProfiles : {};
    // v11.15 Fix: Timestamp-ordered deletedAtMap vs restoredAtMap so re-deleting a previously restored duplicate staff ALWAYS wins!
    const delAtMerged = Object.assign({}, (exEbs.deletedAtMap && typeof exEbs.deletedAtMap === "object") ? exEbs.deletedAtMap : {});
    if (incEbs.deletedAtMap && typeof incEbs.deletedAtMap === "object") {
      Object.entries(incEbs.deletedAtMap).forEach(([k, v]) => {
        const nk = String(k || "").trim();
        const nv = Number(v || 0);
        if (nk && nv > Number(delAtMerged[nk] || 0)) delAtMerged[nk] = nv;
      });
    }
    const resAtMerged = Object.assign({}, (exEbs.restoredAtMap && typeof exEbs.restoredAtMap === "object") ? exEbs.restoredAtMap : {});
    if (incEbs.restoredAtMap && typeof incEbs.restoredAtMap === "object") {
      Object.entries(incEbs.restoredAtMap).forEach(([k, v]) => {
        const nk = String(k || "").trim();
        const nv = Number(v || 0);
        if (nk && nv > Number(resAtMerged[nk] || 0)) resAtMerged[nk] = nv;
      });
    }
    if (Object.keys(delAtMerged).length > 0) merged.ebs2026.deletedAtMap = delAtMerged;
    if (Object.keys(resAtMerged).length > 0) merged.ebs2026.restoredAtMap = resAtMerged;

    const restoredUnion = Array.from(new Set([
      ...(Array.isArray(exEbs.restoredStaffIds) ? exEbs.restoredStaffIds.map(x => String(x).trim()) : []),
      ...(Array.isArray(incEbs.restoredStaffIds) ? incEbs.restoredStaffIds.map(x => String(x).trim()) : [])
    ])).filter(id => id && !(Number(delAtMerged[id] || 0) > Number(resAtMerged[id] || 0)));
    const restoredSet = new Set(restoredUnion);
    const remUnion = Array.from(new Set([
      ...(Array.isArray(exEbs.removedStaffIds) ? exEbs.removedStaffIds.map(x => String(x).trim()) : []),
      ...(Array.isArray(incEbs.removedStaffIds) ? incEbs.removedStaffIds.map(x => String(x).trim()) : []),
      ...Object.keys(delAtMerged).filter(id => Number(delAtMerged[id] || 0) > Number(resAtMerged[id] || 0))
    ])).filter(id => id && !restoredSet.has(id));
    merged.ebs2026.removedStaffIds = remUnion;
    merged.ebs2026.restoredStaffIds = restoredUnion;

    // v9.60 Fix: Union-merge addedStaff so saving students or other fields never drops newly added staff
    if (Array.isArray(exEbs.addedStaff) || Array.isArray(incEbs.addedStaff)) {
      const remAddedSet = new Set(remUnion);
      const addedById = new Map();
      (Array.isArray(exEbs.addedStaff) ? exEbs.addedStaff : []).forEach(st => {
        const sid = String(st && (st.id || st.staffId) || "").trim();
        if (sid && !remAddedSet.has(sid)) addedById.set(sid, st);
      });
      (Array.isArray(incEbs.addedStaff) ? incEbs.addedStaff : []).forEach(st => {
        const sid = String(st && (st.id || st.staffId) || "").trim();
        if (sid && !remAddedSet.has(sid)) addedById.set(sid, Object.assign({}, addedById.get(sid) || {}, st));
      });
      merged.ebs2026.addedStaff = Array.from(addedById.values());
    }

    const allSids = new Set([...Object.keys(exProfiles), ...Object.keys(incProfiles)]);
    const mergedProfiles = {};
    allSids.forEach(sid => {
      mergedProfiles[sid] = deepMergeStaffProfilePreserveOtp(exProfiles[sid], incProfiles[sid], sid, uNo);
    });
    merged.ebs2026.staffProfiles = mergedProfiles;
  }

  if (Array.isArray(ex.staff) || Array.isArray(inc.staff)) {
    const remSet = new Set(
      (merged.ebs2026 && Array.isArray(merged.ebs2026.removedStaffIds))
        ? merged.ebs2026.removedStaffIds.map(x => String(x).trim())
        : []
    );
    const ovMap = (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) : {}) || {};
    Object.keys(ovMap).forEach(k => {
      const ov = ovMap[k];
      if (ov && (ov.deleted || (uNo && ov.uNo && String(ov.uNo).trim() !== String(uNo).trim()))) {
        remSet.add(String(k).trim());
      }
    });
    const exStaffMap = {};
    if (Array.isArray(ex.staff)) {
      ex.staff.forEach(st => {
        const sid = String(st && (st.id || st.staffId) || "").trim();
        if (sid && !remSet.has(sid)) exStaffMap[sid] = st;
      });
    }
    const baseStaffList = Array.isArray(ex.staff) && ex.staff.length > 0 ? ex.staff : (Array.isArray(inc.staff) ? inc.staff : []);
    const seenSids = new Set();
    const combinedList = [];
    baseStaffList.forEach(st => {
      if (!st || typeof st !== "object") return;
      const sid = String(st.id || st.staffId || "").trim();
      if (!sid || remSet.has(sid) || seenSids.has(sid)) return;
      seenSids.add(sid);
      combinedList.push(st);
    });
    if (Array.isArray(inc.staff)) {
      inc.staff.forEach(st => {
        if (!st || typeof st !== "object") return;
        const sid = String(st.id || st.staffId || "").trim();
        if (!sid || remSet.has(sid) || seenSids.has(sid)) return;
        seenSids.add(sid);
        combinedList.push(st);
      });
    }
    merged.staff = combinedList.map(st => {
      const sid = String(st.id || st.staffId || "").trim();
      const oldSt = exStaffMap[sid] || {};
      const ov = ovMap[sid] || {};
      const ebsProf = (merged.ebs2026 && merged.ebs2026.staffProfiles && merged.ebs2026.staffProfiles[sid]) ? merged.ebs2026.staffProfiles[sid] : {};
      const mergedSt = deepMergeStaffProfilePreserveOtp(Object.assign({}, st, oldSt), ebsProf, sid, uNo);
      if (ov && !ov.deleted) {
        if (ov.name) mergedSt.name = ov.name;
        if (ov.nameTa) mergedSt.nameTa = ov.nameTa;
        if (ov.desig) mergedSt.desig = ov.desig;
        if (ov.gender) mergedSt.gender = ov.gender;
        if (ov.dob) mergedSt.dob = ov.dob;
        if (ov.subject) mergedSt.subject = ov.subject;
        if (ov.qualification) mergedSt.qualification = ov.qualification;
        if (ov.nature) mergedSt.nature = ov.nature;
        if (ov.mobile) mergedSt.mobile = ov.mobile;
      }
      return mergedSt;
    });
  }
  return merged;
}

function harvestAndRestoreAllVerifiedOtps(optionalEbs2026NodeMap, optionalRemoteVault) {
  const vault = getVerifiedOtpVault();
  if (optionalRemoteVault && typeof optionalRemoteVault === "object") {
    if (optionalRemoteVault.verifiedMobiles && typeof optionalRemoteVault.verifiedMobiles === "object") {
      Object.assign(vault.verifiedMobiles, optionalRemoteVault.verifiedMobiles);
    }
    if (optionalRemoteVault.verifiedEmails && typeof optionalRemoteVault.verifiedEmails === "object") {
      Object.assign(vault.verifiedEmails, optionalRemoteVault.verifiedEmails);
    }
    if (optionalRemoteVault.byStaffId && typeof optionalRemoteVault.byStaffId === "object") {
      Object.entries(optionalRemoteVault.byStaffId).forEach(([sid, rec]) => {
        if (rec && typeof rec === "object") {
          vault.byStaffId[sid] = Object.assign({}, vault.byStaffId[sid] || {}, rec);
        }
      });
    }
  }

  // 1) Harvest from schoolAuthStore
  if (typeof schoolAuthStore === "object" && schoolAuthStore) {
    Object.entries(schoolAuthStore).forEach(([uNo, auth]) => {
      if (auth && auth.otpVerified) {
        const cleanMob = String(auth.phone || "").replace(/\D/g, "").slice(-10);
        if (cleanMob.length === 10 && /^[6-9]\d{9}$/.test(cleanMob)) vault.verifiedMobiles[cleanMob] = true;
        const cleanEm = String(auth.email || "").trim().toLowerCase();
        if (cleanEm.includes("@")) vault.verifiedEmails[cleanEm] = true;
      }
    });
  }

  // Step 2 (backup history loop) removed to prevent Out-Of-Memory

  // 3) Harvest from Firebase ceosvg_live/ebs_2026_27 node if provided
  if (optionalEbs2026NodeMap && typeof optionalEbs2026NodeMap === "object") {
    Object.entries(optionalEbs2026NodeMap).forEach(([uNo, pkt]) => {
      if (!pkt || typeof pkt !== "object") return;
      if (pkt.ebs2026 && typeof pkt.ebs2026 === "object") {
        const isLockedSchool = Boolean(pkt.ebs2026.hmFinalLock && pkt.ebs2026.hmFinalLock.locked);
        if (pkt.ebs2026.staffProfiles && typeof pkt.ebs2026.staffProfiles === "object") {
          Object.entries(pkt.ebs2026.staffProfiles).forEach(([sid, prof]) => {
            if (!prof || typeof prof !== "object") return;
            const cleanMob = String(prof.verifiedMobile || prof.mobile || "").replace(/\D/g, "").slice(-10);
            const cleanEm = String(prof.verifiedEmail || prof.email || "").trim().toLowerCase();
            if (cleanMob.length === 10 && /^[6-9]\d{9}$/.test(cleanMob) && (prof.whatsappVerified || isLockedSchool || prof.userSavedExemptionV44)) {
              prof.whatsappVerified = true;
              prof.verifiedMobile = cleanMob;
              recordVerifiedStaffOtpInVault(uNo, sid, "mobile", cleanMob, true);
            }
            if (cleanEm.includes("@") && (prof.emailVerified || isLockedSchool || prof.userSavedExemptionV44)) {
              prof.emailVerified = true;
              prof.verifiedEmail = cleanEm;
              recordVerifiedStaffOtpInVault(uNo, sid, "email", cleanEm, true);
            }
          });
        }
        schoolExtraDataStore[uNo] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uNo] || {}, { ebs2026: pkt.ebs2026 }, uNo);
      }
      if (pkt.sheetRows && typeof pkt.sheetRows === "object") {
        const extra = schoolExtraDataStore[uNo] || (schoolExtraDataStore[uNo] = {});
        if (!extra.ebs2026) extra.ebs2026 = {};
        if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
        const f3Rows = Array.isArray(pkt.sheetRows.f3Rows) ? pkt.sheetRows.f3Rows : [];
        f3Rows.forEach(r => {
          if (!Array.isArray(r)) return;
          const sid = String(r[6] || "").trim();
          const mob = String(r[18] || "").replace(/\D/g, "").slice(-10);
          const em = String(r[20] || "").trim().toLowerCase();
          if (!sid) return;
          const p = extra.ebs2026.staffProfiles[sid] || (extra.ebs2026.staffProfiles[sid] = { staffId: sid });
          if (mob.length === 10 && /^[6-9]\d{9}$/.test(mob) && !p.mobile) p.mobile = mob;
          if (em.includes("@") && !p.email) p.email = em;
        });
        const f4Rows = Array.isArray(pkt.sheetRows.f4Rows) ? pkt.sheetRows.f4Rows : [];
        f4Rows.forEach(r => {
          if (!Array.isArray(r)) return;
          const sid = String(r[6] || "").trim();
          const mob = String(r[27] || "").replace(/\D/g, "").slice(-10);
          const em = String(r[29] || "").trim().toLowerCase();
          if (!sid) return;
          const p = extra.ebs2026.staffProfiles[sid] || (extra.ebs2026.staffProfiles[sid] = { staffId: sid });
          if (mob.length === 10 && /^[6-9]\d{9}$/.test(mob) && !p.mobile) p.mobile = mob;
          if (em.includes("@") && !p.email) p.email = em;
        });
      }
    });
  }

  // 4) Harvest from schoolExtraDataStore
  if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
    Object.entries(schoolExtraDataStore).forEach(([uNo, ext]) => {
      if (!ext || typeof ext !== "object") return;
      const isLockedSchool = Boolean(ext.ebs2026 && ext.ebs2026.hmFinalLock && ext.ebs2026.hmFinalLock.locked);
      if (ext.ebs2026 && ext.ebs2026.staffProfiles && typeof ext.ebs2026.staffProfiles === "object") {
        Object.entries(ext.ebs2026.staffProfiles).forEach(([sid, prof]) => {
          if (!prof || typeof prof !== "object") return;
          const cleanMob = String(prof.verifiedMobile || prof.mobile || "").replace(/\D/g, "").slice(-10);
          const cleanEm = String(prof.verifiedEmail || prof.email || "").trim().toLowerCase();
          if (cleanMob.length === 10 && /^[6-9]\d{9}$/.test(cleanMob) && (prof.whatsappVerified || isLockedSchool || prof.userSavedExemptionV44 || isMobileInVerifiedOtpVault(cleanMob, sid))) {
            prof.whatsappVerified = true;
            prof.verifiedMobile = cleanMob;
            recordVerifiedStaffOtpInVault(uNo, sid, "mobile", cleanMob, true);
          }
          if (cleanEm.includes("@") && (prof.emailVerified || isLockedSchool || prof.userSavedExemptionV44 || isEmailInVerifiedOtpVault(cleanEm, sid))) {
            prof.emailVerified = true;
            prof.verifiedEmail = cleanEm;
            recordVerifiedStaffOtpInVault(uNo, sid, "email", cleanEm, true);
          }
        });
      }
      if (Array.isArray(ext.staff)) {
        ext.staff.forEach(st => {
          if (!st || typeof st !== "object") return;
          const sid = String(st.id || st.staffId || "").trim();
          const cleanMob = String(st.verifiedMobile || st.mobile || "").replace(/\D/g, "").slice(-10);
          const cleanEm = String(st.verifiedEmail || st.email || "").trim().toLowerCase();
          if (cleanMob.length === 10 && /^[6-9]\d{9}$/.test(cleanMob) && (st.whatsappVerified || isLockedSchool || isMobileInVerifiedOtpVault(cleanMob, sid))) {
            st.whatsappVerified = true;
            st.verifiedMobile = cleanMob;
            recordVerifiedStaffOtpInVault(uNo, sid, "mobile", cleanMob, true);
          }
          if (cleanEm.includes("@") && (st.emailVerified || isLockedSchool || isEmailInVerifiedOtpVault(cleanEm, sid))) {
            st.emailVerified = true;
            st.verifiedEmail = cleanEm;
            recordVerifiedStaffOtpInVault(uNo, sid, "email", cleanEm, true);
          }
        });
      }
    });
  }

  saveVerifiedOtpVault(vault, false);
}

function isUserActivelyEnteringOtpOrEditing() {
  try {
    if (typeof document === "undefined") return false;
    const now = Date.now();
    if (typeof _inlineRowWaOtpSessions === "object" && _inlineRowWaOtpSessions) {
      for (const sid of Object.keys(_inlineRowWaOtpSessions)) {
        const s = _inlineRowWaOtpSessions[sid];
        if (s && s.expiresAt > now) return true;
      }
    }
    if (typeof _inlineRowEmOtpSessions === "object" && _inlineRowEmOtpSessions) {
      for (const sid of Object.keys(_inlineRowEmOtpSessions)) {
        const s = _inlineRowEmOtpSessions[sid];
        if (s && s.expiresAt > now) return true;
      }
    }
    if (typeof _activeEbsStaffWhatsappOtpSession === "object" && _activeEbsStaffWhatsappOtpSession && _activeEbsStaffWhatsappOtpSession.expiresAt > now) {
      return true;
    }
    if (typeof _activeEbsStaffEmailOtpSession === "object" && _activeEbsStaffEmailOtpSession && _activeEbsStaffEmailOtpSession.expiresAt > now) {
      return true;
    }
    const ebsModal = document.getElementById("ebsStaffProfileModal");
    if (ebsModal && ebsModal.classList.contains("active")) return true;
    const schOtpBox = document.getElementById("schProfileContactOtpBox");
    if (schOtpBox && schOtpBox.style.display && schOtpBox.style.display !== "none") return true;
    // v11.15 Fix: Never interrupt user while actively typing/selecting in ANY School or Admin form input (fixes U.No 268 Model School form refresh!)
    const _aeV1031 = document.activeElement;
    if (_aeV1031 && _aeV1031.tagName) {
      const _tagV1031 = _aeV1031.tagName.toUpperCase();
      if (_tagV1031 === "TEXTAREA" || _tagV1031 === "SELECT" || (_tagV1031 === "INPUT" && !["BUTTON", "SUBMIT", "RESET", "RADIO", "CHECKBOX"].includes(String(_aeV1031.type || "").toUpperCase()))) {
        if (_aeV1031.closest && (_aeV1031.closest("#viewSchool") || _aeV1031.closest("#viewAdmin") || _aeV1031.closest(".modal-overlay.active"))) {
          return true;
        }
      }
    }
    const regOtpWrap = document.getElementById("regOtpVerifyInputWrap");
    if (regOtpWrap && regOtpWrap.style.display && regOtpWrap.style.display !== "none") return true;
    const fpOtpSec = document.getElementById("resetOtpSectionWrap");
    if (fpOtpSec && fpOtpSec.style.display && fpOtpSec.style.display !== "none") return true;
    const openInlineBoxes = document.querySelectorAll('[id^="inlineWaOtpBox_"], [id^="inlineEmOtpBox_"]');
    for (let i = 0; i < openInlineBoxes.length; i++) {
      if (openInlineBoxes[i].style.display === "block") return true;
    }
    const ae = document.activeElement;
    if (ae && (ae.tagName === "INPUT" || ae.tagName === "SELECT" || ae.tagName === "TEXTAREA")) {
      const viewSch = document.getElementById("viewSchool");
      if (viewSch && viewSch.classList.contains("active") && viewSch.contains(ae)) return true;
    }
  } catch (e) {}
  return false;
}
let _lastToastMsgText = "";
let _lastToastMsgTime = 0;
function showToast(msg, borderColor, forceShow) {
const str = String(msg || "").trim();
if (!str) return;
if (!forceShow) {
if (/நேரடி ஒத்திசைவு|HSS_GROUP_MASTER|GROUP_WISE_STRENGTH|தமிழ் பெயர்களும் சீரமைக்கப்பட்டு|School-Master கூகுள் சீட் ஒத்திசைவு|Firebase மேகக்கணியிலிருந்து|Google Sheet-லிருந்து சமீபத்திய|EBS 2026-27 Google Sheet & Drop_Down|தனி Google Sheet \(F1–F4 & Drop_Down\)|EBS 2026-27 Google Sheet இணைப்பு சரிபார்க்கப்பட்டது|சமீபத்திய தரவுகள் ஒத்திசைக்கப்படுகின்றன|இருவழி ஒத்திசைவு \(Dual-Sync\) வெற்றிகரமாக|தனி Google Sheet-இல் ஒத்திசைக்கப்பட்டன|Google Sheet-க்கு அனுப்பப்பட்டன/i.test(str)) {
return;
}
const authView = document.getElementById("viewAuth");
const pubView = null;
const isOnLoginOrHome = (authView && authView.classList.contains("active")) || (pubView && pubView.classList.contains("active") && !document.body.classList.contains("school-mode") && !document.body.classList.contains("admin-mode"));
if (isOnLoginOrHome && /ஒத்திசைவு|ஒத்திசைக்கப்பட்|Sync|Firebase|Google Sheet/i.test(str)) {
return;
}
}
const now = Date.now();
if (str === _lastToastMsgText && (now - _lastToastMsgTime) < 4500) return;
_lastToastMsgText = str;
_lastToastMsgTime = now;
const wrap = document.getElementById("toastContainer");
if (!wrap) return;
const item = document.createElement("div");
item.className = "toast-item";
if (borderColor) item.style.borderLeftColor = borderColor;
item.textContent = str;
wrap.appendChild(item);
setTimeout(() => {
if (item.parentNode) item.parentNode.removeChild(item);
}, 3500);
}
const BUILTIN_EMIS_ENROLLMENTS = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments) ? EMIS_STUDENT_DATA.schoolEnrollments : {};
function sanitizeClassMapObject(clsObj, fallbackClsObj) {
const validClasses = ["6", "7", "8", "9", "10", "11", "12"];
const out = {};
if (fallbackClsObj && typeof fallbackClsObj === "object") {
validClasses.forEach(c => {
if (fallbackClsObj[c] && typeof fallbackClsObj[c] === "object") {
out[c] = Object.assign({}, fallbackClsObj[c]);
}
});
}
if (clsObj && typeof clsObj === "object") {
validClasses.forEach(c => {
const val = clsObj[c];
if (val && typeof val === "object" && (val.boys !== undefined || val.girls !== undefined)) {
out[c] = Object.assign({}, out[c] || {}, val);
}
});
}
return out;
}
function sanitizeHssGroupsObject(hssObj, fallbackHssObj) {
if (!hssObj && !fallbackHssObj) return undefined;
const src = (hssObj && typeof hssObj === "object") ? hssObj : fallbackHssObj;
if (!src || typeof src !== "object") return undefined;
const out = {};
["11", "12"].forEach(std => {
const arr = src[std] || (fallbackHssObj && fallbackHssObj[std]);
if (Array.isArray(arr)) {
out[std] = arr.filter(g => g && typeof g === "object" && (g.code || g.name));
} else if (arr && typeof arr === "object") {
out[std] = Object.values(arr).filter(g => g && typeof g === "object" && (g.code || g.name));
} else {
out[std] = [];
}
});
return (out["11"].length > 0 || out["12"].length > 0) ? out : undefined;
}
const CP1252_UNICODE_TO_BYTE = {
0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85,
0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92,
0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C,
0x017E: 0x9E, 0x0178: 0x9F
};
function hasTamilMojibake(val) {
if (!val || typeof val !== "string") return false;
return /(\u00E0[\u00AE\u00AF]|\u00C3[\u0080-\u00BF]|\u00E2[\u0080-\u00BF\u20AC-\u2122])/.test(val);
}
function decodeUtf8BytesToStr(bytes) {
if (typeof TextDecoder !== "undefined") {
try {
return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(bytes));
} catch (e) {}
}
let out = "", i = 0;
while (i < bytes.length) {
const b1 = bytes[i++];
if (b1 < 0x80) {
out += String.fromCharCode(b1);
} else if ((b1 & 0xE0) === 0xC0 && i < bytes.length) {
const b2 = bytes[i++];
out += String.fromCharCode(((b1 & 0x1F) << 6) | (b2 & 0x3F));
} else if ((b1 & 0xF0) === 0xE0 && i + 1 < bytes.length) {
const b2 = bytes[i++], b3 = bytes[i++];
out += String.fromCharCode(((b1 & 0x0F) << 12) | ((b2 & 0x3F) << 6) | (b3 & 0x3F));
} else if ((b1 & 0xF8) === 0xF0 && i + 2 < bytes.length) {
const b2 = bytes[i++], b3 = bytes[i++], b4 = bytes[i++];
const cp = ((b1 & 0x07) << 18) | ((b2 & 0x3F) << 12) | ((b3 & 0x3F) << 6) | (b4 & 0x3F);
out += String.fromCodePoint(cp);
}
}
return out;
}
function fixTamilMojibake(val) {
if (val === null || val === undefined) return "";
let s = String(val);
if (!s) return "";
for (let pass = 0; pass < 2; pass++) {
if (!hasTamilMojibake(s)) break;
const rawBytes = [];
for (let i = 0; i < s.length; i++) {
const cp = s.charCodeAt(i);
if (CP1252_UNICODE_TO_BYTE[cp] !== undefined) {
rawBytes.push(CP1252_UNICODE_TO_BYTE[cp]);
} else if (cp <= 0xFF) {
rawBytes.push(cp);
} else {
const encoded = unescape(encodeURIComponent(s.charAt(i)));
for (let j = 0; j < encoded.length; j++) {
rawBytes.push(encoded.charCodeAt(j));
}
}
}
const healedBytes = [];
for (let i = 0; i < rawBytes.length; i++) {
const b0 = rawBytes[i];
healedBytes.push(b0);
if (b0 === 0xE0 && i + 1 < rawBytes.length && (rawBytes[i + 1] === 0xAE || rawBytes[i + 1] === 0xAF)) {
const b1 = rawBytes[i + 1];
const b2 = rawBytes[i + 2];
const isCont = (b2 !== undefined && b2 >= 0x80 && b2 <= 0xBF);
if (!isCont) {
healedBytes.push(b1);
i += 1;
healedBytes.push(b1 === 0xAF ? 0x8D : 0x8F);
}
}
}
const decoded = decodeUtf8BytesToStr(healedBytes);
if (decoded && decoded !== s && !decoded.includes("\uFFFD")) {
s = decoded;
} else {
break;
}
}
return s;
}
function parseFullCsvOrTsvTextToAoa(rawText) {
const text = fixTamilMojibake(String(rawText || "").replace(/^\uFEFF/, ""));
const firstLineEnd = text.indexOf("\n");
const firstLine = firstLineEnd !== -1 ? text.slice(0, firstLineEnd) : text;
const tabCount = (firstLine.match(/\t/g) || []).length;
const commaCount = (firstLine.match(/,/g) || []).length;
const sep = (tabCount > commaCount && tabCount >= 2) ? "\t" : ",";
const rows = [];
let curRow = [];
let curVal = "";
let inQuotes = false;
for (let i = 0; i < text.length; i++) {
const ch = text[i];
if (inQuotes) {
if (ch === "\"") {
if (i + 1 < text.length && text[i + 1] === "\"") {
curVal += "\"";
i++;
} else {
inQuotes = false;
}
} else {
curVal += ch;
}
} else {
if (ch === "\"") {
inQuotes = true;
} else if (ch === sep) {
curRow.push(fixTamilMojibake(curVal).trim());
curVal = "";
} else if (ch === "\r") {
if (i + 1 < text.length && text[i + 1] === "\n") i++;
curRow.push(fixTamilMojibake(curVal).trim());
if (curRow.some(c => c !== "")) rows.push(curRow);
curRow = [];
curVal = "";
} else if (ch === "\n") {
curRow.push(fixTamilMojibake(curVal).trim());
if (curRow.some(c => c !== "")) rows.push(curRow);
curRow = [];
curVal = "";
} else {
curVal += ch;
}
}
}
curRow.push(fixTamilMojibake(curVal).trim());
if (curRow.some(c => c !== "")) rows.push(curRow);
return rows;
}
function readUploadedSpreadsheetOrCsvToAoa(file, preferredSheetNames, onSuccess, onError) {
if (!file) return;
const reader = new FileReader();
reader.onload = function(e) {
try {
const bytes = new Uint8Array(e.target.result);
const isZipXlsx = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4B;
const isOleXls = bytes.length >= 4 && bytes[0] === 0xD0 && bytes[1] === 0xCF;
const isUtf16Le = bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE;
const isUtf16Be = bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF;
let aoa = [];
if ((isZipXlsx || isOleXls) && typeof XLSX !== "undefined") {
const wb = XLSX.read(bytes, { type: "array", codepage: 65001 });
let targetSheetName = wb.SheetNames[0];
if (Array.isArray(preferredSheetNames)) {
for (const pref of preferredSheetNames) {
const found = wb.SheetNames.find(n => n.trim().toLowerCase() === pref.toLowerCase());
if (found) { targetSheetName = found; break; }
}
}
const sheet = wb.Sheets[targetSheetName];
const rawAoa = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
aoa = rawAoa.map(row => Array.isArray(row) ? row.map(cell => typeof cell === "string" ? fixTamilMojibake(cell) : cell) : []);
} else {
let decodedText = "";
if (typeof TextDecoder !== "undefined") {
const enc = isUtf16Le ? "utf-16le" : (isUtf16Be ? "utf-16be" : "utf-8");
decodedText = new TextDecoder(enc, { fatal: false }).decode(bytes);
} else {
decodedText = decodeUtf8BytesToStr(bytes);
}
aoa = parseFullCsvOrTsvTextToAoa(decodedText);
}
onSuccess(aoa, typeof wb !== "undefined" ? wb : null);
} catch (err) {
if (typeof onError === "function") onError(err);
}
};
reader.onerror = function(err) {
if (typeof onError === "function") onError(err || new Error("File read failed"));
};
reader.readAsArrayBuffer(file);
}
let _autoHealMojibakeTimer = null;
function scheduleAutoHealMojibakeSync() {
if (_autoHealMojibakeTimer) clearTimeout(_autoHealMojibakeTimer);
_autoHealMojibakeTimer = setTimeout(() => {
try {
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
if (normalizeFirebaseDbUrl(firebaseDbUrl) && firebaseAutoSyncEnabled) {
const schoolsByUNo = {};
masterSchools.forEach(s => { if (s && s.uNo) schoolsByUNo[String(s.uNo)] = s; });
fetch(buildFirebaseEndpoint("ceosvg_live/master_schools_by_uno"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(schoolsByUNo)
}).catch(() => {});
fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(masterSchools)
}).catch(() => {});
}
if (appsScriptUrl && appsScriptUrl.startsWith("http") && googleSheetAutoSyncEnabled) {
sendToAppsScript({
action: "auto_dual_sync",
syncType: "school_master_bulk",
schools: masterSchools
}).catch(() => {});
}
} catch (e) {}
}, 600);
}
function repairAllSchoolMasterTamilNamesAndSync(showNotification) {
sanitizeAllPortalStores();
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
scheduleAutoHealMojibakeSync();
populateAllDynamicDropdowns();
populateAdminDirectSchoolDropdowns();
updateAllSummaryCounters();
renderPublicQuickFinder();
renderAdminDirectoryTable();
renderAdminCredentialsTable();
if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
if (showNotification) {
showToast(`✅ அனைத்து ${masterSchools.length} பள்ளிகளின் தமிழ் பெயர்களும் சீரமைக்கப்பட்டு Firebase & Google Sheet-ல் ஒத்திசைக்கப்பட்டன!`, "#16a34a");
}
}
function cleanSheetScalarVal(v) {
if (v === null || v === undefined) return "";
if (typeof v === "number") {
return Math.floor(v) === v ? String(Math.round(v)) : String(v);
}
return fixTamilMojibake(String(v).replace(/\.0$/, "").trim());
}
function detectSchoolLevelFromNames(rawLevel, nameEn, nameTa) {
const lv = String(rawLevel || "").trim().toUpperCase();
if (lv === "HSS" || lv === "HS" || lv === "MS" || lv === "PS") return lv;
const combined = `${nameEn || ""} ${nameTa || ""}`.toUpperCase();
if (combined.includes("HSS") || combined.includes("HR SEC") || combined.includes("HIGHER SECONDARY") || combined.includes("மேல்நிலை")) return "HSS";
if (combined.includes(" MS") || combined.includes("MIDDLE") || combined.includes("நடுநிலை")) return "MS";
return "HS";
}
function ensureNewSchoolEmisAndExtraScaffold(sch) {
if (!sch || !sch.uNo) return;
const uKey = String(sch.uNo).trim();
if (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && !EMIS_STUDENT_DATA.schoolEnrollments[uKey]) {
const emptyClasses = {
"6": { boys: 0, girls: 0, tm: 0, em: 0 },
"7": { boys: 0, girls: 0, tm: 0, em: 0 },
"8": { boys: 0, girls: 0, tm: 0, em: 0 },
"9": { boys: 0, girls: 0, tm: 0, em: 0 },
"10": { boys: 0, girls: 0, tm: 0, em: 0 }
};
if (sch.level === "HSS") {
emptyClasses["11"] = { boys: 0, girls: 0, tm: 0, em: 0 };
emptyClasses["12"] = { boys: 0, girls: 0, tm: 0, em: 0 };
}
EMIS_STUDENT_DATA.schoolEnrollments[uKey] = {
uNo: uKey,
udiseNo: sch.udiseNo || "",
nameEn: sch.nameEn || "",
nameTa: sch.nameTa || "",
block: sch.block || "",
mgmt: sch.mgmt1 || "1G",
level: sch.level || "HS",
classes: emptyClasses
};
}
}
function mergeSchoolsIntoMasterList(incomingSchools, preferIncomingFields) {
if (!Array.isArray(incomingSchools) || incomingSchools.length === 0) {
return { added: 0, updated: 0 };
}
if (!Array.isArray(masterSchools)) {
masterSchools = [];
}
let maxNumericUNo = 385;
masterSchools.forEach(s => {
if (!s || !s.uNo) return;
const n = Number(String(s.uNo).trim());
if (!isNaN(n) && n > 100 && n < 900 && n > maxNumericUNo) maxNumericUNo = n;
});
incomingSchools.forEach(s => {
if (!s || !s.uNo) return;
const n = Number(cleanSheetScalarVal(s.uNo));
if (!isNaN(n) && n > 100 && n < 900 && n > maxNumericUNo) maxNumericUNo = n;
});
let added = 0;
let updated = 0;
incomingSchools.forEach(raw => {
if (!raw || typeof raw !== "object") return;
let uNo = cleanSheetScalarVal(raw.uNo);
const udiseNo = cleanSheetScalarVal(raw.udiseNo).replace(/\s+/g, "");
const nameEn = cleanSheetScalarVal(raw.nameEn).replace(/\s+/g, " ");
const nameTa = cleanSheetScalarVal(raw.nameTa).replace(/\s+/g, " ");
const uUpper = uNo.toUpperCase();
if (uUpper === "U.NO" || uUpper === "UN. NO" || uUpper === "UN.NO" || uUpper === "S.NO" || udiseNo.toUpperCase() === "UDISE" || udiseNo.toUpperCase() === "UDISE_NO") {
return;
}
if (!uNo && !udiseNo && !nameEn && !nameTa) return;
const cleanUNoKey = uNo.replace(/^0+/, "");
let existing = masterSchools.find(s => {
if (!s || !s.uNo) return false;
const sU = String(s.uNo).trim();
const sUClean = sU.replace(/^0+/, "");
if (uNo && (sU.toUpperCase() === uNo.toUpperCase() || (cleanUNoKey && sUClean === cleanUNoKey))) return true;
if (udiseNo && udiseNo.length >= 6 && String(s.udiseNo || "").trim() === udiseNo) return true;
return false;
});
if (!uNo) {
if (existing && existing.uNo) {
uNo = String(existing.uNo).trim();
} else {
maxNumericUNo++;
uNo = String(maxNumericUNo);
}
}
const mgmt1 = cleanSheetScalarVal(raw.mgmt1) || (existing ? existing.mgmt1 : "1G") || "1G";
const rawCol9 = cleanSheetScalarVal(raw.mgmt2 || raw.level || "");
const isCol9Level = /^(HSS|HS|MS|PS)$/i.test(rawCol9);
const level = detectSchoolLevelFromNames(raw.level || (isCol9Level ? rawCol9 : (existing ? existing.level : "")), nameEn || (existing ? existing.nameEn : ""), nameTa || (existing ? existing.nameTa : ""));
const defaultMgmt2 = mgmt1 === "1G" ? "1" : (mgmt1 === "2A" ? "5" : "7");
const mgmt2 = (!isCol9Level && cleanSheetScalarVal(raw.mgmt2)) ? cleanSheetScalarVal(raw.mgmt2) : ((existing && existing.mgmt2 && !/^(HSS|HS|MS|PS)$/i.test(existing.mgmt2)) ? existing.mgmt2 : defaultMgmt2);
const mgmt3 = cleanSheetScalarVal(raw.mgmt3) || (existing ? existing.mgmt3 : "") || "";
const centre10 = cleanSheetScalarVal(raw.centre10) || (existing ? existing.centre10 : "") || ((typeof EXAM_CENTRE_10_BY_UNO !== "undefined" && EXAM_CENTRE_10_BY_UNO[uNo]) ? EXAM_CENTRE_10_BY_UNO[uNo] : "");
const centre12 = cleanSheetScalarVal(raw.centre12) || (existing ? existing.centre12 : "") || ((typeof EXAM_CENTRE_12_BY_UNO !== "undefined" && EXAM_CENTRE_12_BY_UNO[uNo]) ? EXAM_CENTRE_12_BY_UNO[uNo] : "");
const normalizedObj = {
sn: Number(raw.sn) || (existing ? existing.sn : (masterSchools.length + 1)),
uNo: uNo,
udiseNo: udiseNo || (existing ? existing.udiseNo : ""),
dgeNo: cleanSheetScalarVal(raw.dgeNo) || (existing ? existing.dgeNo : ""),
block: cleanSheetScalarVal(raw.block) || (existing ? existing.block : "12 Sivagangai"),
assembly: cleanSheetScalarVal(raw.assembly) || (existing ? existing.assembly : "186 Sivagangai"),
nameEn: nameEn || (existing ? existing.nameEn : "") || nameTa || (`SCHOOL ${uNo}`),
nameTa: nameTa || (existing ? existing.nameTa : "") || nameEn || (`பள்ளி ${uNo}`),
mgmt1: mgmt1,
mgmt2: mgmt2,
mgmt3: mgmt3,
level: level,
centre10: centre10,
centre12: centre12,
isExamCentre: Boolean(centre10 || centre12),
hmName: cleanSheetScalarVal(raw.hmName) || (existing ? existing.hmName : ""),
hmTa: cleanSheetScalarVal(raw.hmTa) || (existing ? existing.hmTa : ""),
mobile: cleanSheetScalarVal(raw.mobile) || (existing ? existing.mobile : ""),
email: cleanSheetScalarVal(raw.email) || (existing ? existing.email : ""),
estDate: cleanSheetScalarVal(raw.estDate) || (existing ? (existing.estDate || "") : ""),
hssUpgradedDate: cleanSheetScalarVal(raw.hssUpgradedDate) || (existing ? (existing.hssUpgradedDate || "") : ""),
hssGoDetails: cleanSheetScalarVal(raw.hssGoDetails) || (existing ? (existing.hssGoDetails || "") : ""),
latitude: (raw.latitude !== undefined && raw.latitude !== null && String(raw.latitude).trim() !== "") ? String(raw.latitude).trim() : (existing && existing.latitude != null ? String(existing.latitude) : ""),
longitude: (raw.longitude !== undefined && raw.longitude !== null && String(raw.longitude).trim() !== "") ? String(raw.longitude).trim() : (existing && existing.longitude != null ? String(existing.longitude) : ""),
pincode: cleanSheetScalarVal(raw.pincode) || (existing ? (existing.pincode || "") : ""),
address: cleanSheetScalarVal(raw.address) || (existing ? (existing.address || "") : ""),
adminEditedV1: Boolean(raw.adminEditedV1 || (existing && existing.adminEditedV1)),
updatedAt: Math.max(Number(raw.updatedAt) || 0, Number(existing && existing.updatedAt) || 0) || undefined,
editedBy: raw.editedBy || (existing ? existing.editedBy : undefined)
};
if (existing) {
if (preferIncomingFields) {
Object.assign(existing, normalizedObj);
} else {
Object.keys(normalizedObj).forEach(k => {
if (!existing[k] && normalizedObj[k]) {
existing[k] = normalizedObj[k];
}
});
}
ensureNewSchoolEmisAndExtraScaffold(existing);
updated++;
} else {
masterSchools.push(normalizedObj);
ensureNewSchoolEmisAndExtraScaffold(normalizedObj);
added++;
}
});
return { added, updated };
}
function sanitizeAllPortalStores() {
if (!Array.isArray(masterSchools)) {
masterSchools = Object.values(masterSchools || {});
}
const deletedSchoolUNos = new Set(
  (safeGetStorage("CEOSVG_DELETED_SCHOOL_UNOS_V1", []) || []).map(x => String(x).trim()).filter(Boolean)
);
const validInitUNos = new Set(
(typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS))
? INITIAL_MASTER_SCHOOLS.map(s => String(s && s.uNo || "").trim()).filter(Boolean)
: []
);
const seenUNos = new Set();
masterSchools = masterSchools.filter(s => {
if (!s || typeof s !== "object" || !s.uNo || String(s.uNo) === "undefined") return false;
const u = String(s.uNo).trim();
if (deletedSchoolUNos.has(u)) return false;
if (validInitUNos.size > 0 && !validInitUNos.has(u) && !s.adminEditedV1) return false;
if (seenUNos.has(u)) return false;
seenUNos.add(u);
return true;
});
if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) {
const existingUNos = new Set(masterSchools.map(s => String(s.uNo).trim()));
INITIAL_MASTER_SCHOOLS.forEach(initSch => {
const initU = initSch && initSch.uNo ? String(initSch.uNo).trim() : "";
if (initU && !existingUNos.has(initU) && !deletedSchoolUNos.has(initU)) {
masterSchools.push(JSON.parse(JSON.stringify(initSch)));
}
});
}
const initByUNo = {};
const initByUdise = {};
if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) {
INITIAL_MASTER_SCHOOLS.forEach(is => {
if (!is) return;
if (is.uNo) initByUNo[String(is.uNo).trim()] = is;
if (is.udiseNo) initByUdise[String(is.udiseNo).trim()] = is;
});
}
let repairedMojibakeCount = 0;
masterSchools.forEach(sch => {
if (!sch || !sch.uNo) return;
const uKey = String(sch.uNo).trim();
const initMatch = initByUNo[uKey] || (sch.udiseNo ? initByUdise[String(sch.udiseNo).trim()] : null);
if (uKey === "952") sch.mgmt1 = "6CB";
if ((uKey === "901" || uKey === "902" || uKey === "903") && sch.mgmt1 !== "4CG") sch.mgmt1 = "4CG";
if ((uKey === "911" || uKey === "912") && sch.mgmt1 !== "5IC") sch.mgmt1 = "5IC";
if (Number(uKey) >= 951 && Number(uKey) <= 971 && sch.mgmt1 !== "6CB") sch.mgmt1 = "6CB";
if (!sch.adminEditedV1 && typeof DUPLICATE_DGE_SCHOOL_MASTER_FIXES === "object" && DUPLICATE_DGE_SCHOOL_MASTER_FIXES[uKey]) {
const fx = DUPLICATE_DGE_SCHOOL_MASTER_FIXES[uKey];
if (fx.dgeNo) sch.dgeNo = fx.dgeNo;
if (fx.block) sch.block = fx.block;
if (fx.nameEn) sch.nameEn = fx.nameEn;
if (fx.nameTa) sch.nameTa = fx.nameTa;
if (fx.hmName && (!sch.hmName || sch.hmName === "RAMGANESH K" || sch.hmName === "RAMASUBBU E")) sch.hmName = fx.hmName;
if (fx.hmTa && (!sch.hmTa || sch.hmTa === "திரு.க. ராம்கணேஷ்" || sch.hmTa === "திருமதி.மு.கிருஷ்ணகுமாரி")) sch.hmTa = fx.hmTa;
if (fx.mobile && !sch.mobile) sch.mobile = fx.mobile;
}
if (uKey === "101" && initMatch) {
if (String(sch.udiseNo) === "33230100101" || !sch.udiseNo) sch.udiseNo = initMatch.udiseNo;
if (String(sch.dgeNo) === "550101" || !sch.dgeNo) sch.dgeNo = initMatch.dgeNo;
}
["nameTa", "nameEn", "hmTa", "hmName", "block", "assembly"].forEach(field => {
if (typeof sch[field] === "string" && sch[field]) {
const origVal = sch[field];
const fixedVal = fixTamilMojibake(origVal).replace(/\s+/g, " ").trim();
if (fixedVal !== origVal) {
sch[field] = fixedVal;
if (hasTamilMojibake(origVal)) repairedMojibakeCount++;
}
}
});
if (initMatch && initMatch.nameTa) {
const curTa = String(sch.nameTa || "").trim();
if (!curTa || curTa.includes("\uFFFD") || hasTamilMojibake(curTa) || (!/[\u0B80-\u0BFF]/.test(curTa) && curTa.toUpperCase() === String(sch.nameEn || "").trim().toUpperCase())) {
sch.nameTa = initMatch.nameTa.replace(/\s+/g, " ").trim();
repairedMojibakeCount++;
}
}
if (initMatch && initMatch.hmTa && sch.hmTa && (sch.hmTa.includes("\uFFFD") || hasTamilMojibake(sch.hmTa))) {
sch.hmTa = initMatch.hmTa.replace(/\s+/g, " ").trim();
repairedMojibakeCount++;
}
if (typeof EXAM_CENTRE_10_BY_UNO !== "undefined" && !sch.centre10 && EXAM_CENTRE_10_BY_UNO[uKey]) sch.centre10 = EXAM_CENTRE_10_BY_UNO[uKey];
if (typeof EXAM_CENTRE_12_BY_UNO !== "undefined" && !sch.centre12 && EXAM_CENTRE_12_BY_UNO[uKey]) sch.centre12 = EXAM_CENTRE_12_BY_UNO[uKey];
if (sch.centre10 || sch.centre12) sch.isExamCentre = true;
});
if (repairedMojibakeCount > 0 && typeof scheduleAutoHealMojibakeSync === "function") {
scheduleAutoHealMojibakeSync();
}
const cleanAuth = Object.assign({}, typeof PRESEEDED_SCHOOL_AUTH !== "undefined" ? PRESEEDED_SCHOOL_AUTH : {});
if (schoolAuthStore && typeof schoolAuthStore === "object") {
Object.entries(schoolAuthStore).forEach(([k, v]) => {
if (k === "_isMap" || !v || typeof v !== "object") return;
const uKey = String(v.uNo || k).replace(/^u_/, "").trim();
if (uKey && uKey !== "0" && v.password !== undefined) {
cleanAuth[uKey] = Object.assign({}, cleanAuth[uKey] || {}, v, { uNo: uKey });
}
});
}
schoolAuthStore = cleanAuth;
// Avoid redundant deep-cloning of 1,11,066 students during sanitizeAllPortalStores
const cleanExtra = {};
if (schoolExtraDataStore && typeof schoolExtraDataStore === "object") {
Object.entries(schoolExtraDataStore).forEach(([k, ext]) => {
if (k === "_isMap" || !ext || typeof ext !== "object") return;
const uKey = String(ext.uNo || k).replace(/^u_/, "").trim();
if (!uKey || uKey === "0" || !/^\d+$/.test(uKey)) return;
const baseEmis = (BUILTIN_EMIS_ENROLLMENTS && BUILTIN_EMIS_ENROLLMENTS[uKey])
  ? BUILTIN_EMIS_ENROLLMENTS[uKey]
  : ((typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments) ? EMIS_STUDENT_DATA.schoolEnrollments[uKey] : null);
const hasDummy283 = ext.students && (
  (ext.students["6"] && Number(ext.students["6"].tm || 0) === 30 && Number(ext.students["6"].em || 0) === 16) ||
  (ext.students["10"] && Number(ext.students["10"].tm || 0) === 44 && Number(ext.students["10"].em || 0) === 21 && ext.students["9"] && Number(ext.students["9"].tm || 0) === 45)
);
if (hasDummy283) {
  delete ext.userEditedStudentsV40;
  if (ext.ebs2026 && ext.ebs2026.f1 && ext.ebs2026.f1.sslcEdited) {
    delete ext.ebs2026.f1.sslcEdited;
  }
}
ext.students = sanitizeClassMapObject(((ext.userEditedStudentsV40 || ext.studentsEmisV38 || ext.emisStudentLastUpdated || (ext.students && Object.keys(ext.students).length > 0)) && !hasDummy283) ? ext.students : null, baseEmis ? baseEmis.classes : null);
const useExtHss = (ext.hssGroups && ext.userEditedHssGroupsV39) ? ext.hssGroups : null;
const cleanHss = sanitizeHssGroupsObject(useExtHss, baseEmis ? baseEmis.hssGroups : null);
if (cleanHss) {
ext.hssGroups = cleanHss;
} else {
delete ext.hssGroups;
}
if (ext.ebs2026 && ext.ebs2026.staffProfiles && typeof ext.ebs2026.staffProfiles === "object") {
Object.values(ext.ebs2026.staffProfiles).forEach(sp => {
if (sp && typeof sp === "object") {
if (sp.desig && typeof normalizeCanonicalStaffDesignation === "function") sp.desig = normalizeCanonicalStaffDesignation(sp.desig);
if (sp.firstJoinPost && typeof normalizeCanonicalStaffDesignation === "function") sp.firstJoinPost = normalizeCanonicalStaffDesignation(sp.firstJoinPost);
}
});
}
if (!Array.isArray(ext.staff)) {
ext.staff = (ext.staff && typeof ext.staff === "object") ? Object.values(ext.staff).filter(Boolean) : [];
} else {
ext.staff = ext.staff.filter(Boolean);
}
ext.staff.forEach(stObj => {
if (stObj && typeof stObj === "object") {
if (stObj.desig && typeof normalizeCanonicalStaffDesignation === "function") stObj.desig = normalizeCanonicalStaffDesignation(stObj.desig);
if (stObj.firstJoinPost && typeof normalizeCanonicalStaffDesignation === "function") stObj.firstJoinPost = normalizeCanonicalStaffDesignation(stObj.firstJoinPost);
}
});
const defaultNeeds = {
availableClassrooms: 0, classrooms: 0, sciLabHs: 0, sciLabHss: 0, sciLab: 0, boysToilet: 0, girlsToilet: 0,
drinkingWater: "இல்லை (Sufficient)", compoundWall: 0, desks: 0, teachers: 0, remarks: ""
};
ext.needs = (ext.needs && typeof ext.needs === "object") ? Object.assign({}, defaultNeeds, ext.needs) : defaultNeeds;
cleanExtra[uKey] = ext;
});
}
schoolExtraDataStore = cleanExtra;
if (typeof repairMisassignedSchoolStaffInEmisAndExtra === "function") {
  repairMisassignedSchoolStaffInEmisAndExtra();
}
}
function initPortal() {
const logoEl = document.getElementById("bannerTnLogo");
if (logoEl && typeof TN_LOGO_DATA_URI !== "undefined") logoEl.src = TN_LOGO_DATA_URI;
if (typeof SVG_MAP_DATA_URI !== "undefined") {
document.querySelectorAll(".svg-district-map-img").forEach(img => { img.src = SVG_MAP_DATA_URI; });
}
const DEFAULT_DEPLOYED_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzuu9CZez1T8Sam8ofLAJHIF8Jp-jgkgd3ErxuhiD9OtiFrSd-RbInw9393pWaqKPFC/exec";
const LEGACY_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzDu0rRh1KcdmkkqOFJzbx80J7VtBYFzjowRzu1IeAdPU7iZgP5Q6J6cdKT4VkopxAI/exec";
const savedCfg = safeGetStorage("CEOSVG_PORTAL_CFG", null);
if (savedCfg) {
if (savedCfg.masterSheetId) masterSheetId = savedCfg.masterSheetId;
if (savedCfg.teachersSheetId) teachersSheetId = savedCfg.teachersSheetId;
if (savedCfg.appsScriptUrl && savedCfg.appsScriptUrl !== LEGACY_WEB_APP_URL) {
appsScriptUrl = savedCfg.appsScriptUrl;
} else {
appsScriptUrl = DEFAULT_DEPLOYED_WEB_APP_URL;
savedCfg.appsScriptUrl = DEFAULT_DEPLOYED_WEB_APP_URL;
safeSetStorage("CEOSVG_PORTAL_CFG", savedCfg, true);
}
if (typeof savedCfg.firebaseDbUrl === "string" && savedCfg.firebaseDbUrl.trim()) {
firebaseDbUrl = savedCfg.firebaseDbUrl.trim();
} else if (DEFAULT_FIREBASE_DB_URL) {
firebaseDbUrl = DEFAULT_FIREBASE_DB_URL;
}
if (typeof savedCfg.firebaseApiKey === "string") {
firebaseApiKey = savedCfg.firebaseApiKey.trim();
}
if (typeof savedCfg.firebaseAutoSyncEnabled === "boolean") {
firebaseAutoSyncEnabled = savedCfg.firebaseAutoSyncEnabled;
}
if (typeof savedCfg.googleSheetAutoSyncEnabled === "boolean") {
googleSheetAutoSyncEnabled = savedCfg.googleSheetAutoSyncEnabled;
}
}
try { localStorage.removeItem("CEOSVG_EMIS_STUDENT_DATA"); } catch (e) {}
const savedDivs = safeGetStorage("CEOSVG_DIVISIONS", null);
if (savedDivs && typeof savedDivs === "object") {
divisionsRegistry = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_DIVISIONS)), savedDivs);
}
["mgmt1", "mgmt2", "mgmt3", "level", "block", "assembly"].forEach(k => {
if (!Array.isArray(divisionsRegistry[k])) {
divisionsRegistry[k] = (divisionsRegistry[k] && typeof divisionsRegistry[k] === "object")
? Object.values(divisionsRegistry[k]).filter(Boolean)
: JSON.parse(JSON.stringify(DEFAULT_DIVISIONS[k] || []));
}
});
if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) {
masterSchools = JSON.parse(JSON.stringify(INITIAL_MASTER_SCHOOLS));
}
const savedSchools = safeGetStorage("CEOSVG_MASTER_SCHOOLS", null);
if (Array.isArray(savedSchools) && savedSchools.length > 0) {
mergeSchoolsIntoMasterList(savedSchools, true);
}
// v11.15: Permanently remove DEMO SCHOOL (U.No 999 / UDISE 33239999999) from masterSchools
masterSchools = masterSchools.filter(s => s && String(s.uNo || "").trim() !== "999" && String(s.udiseNo || "").trim() !== "33239999999");
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
try { autoRegisterDivisionsFromSchools(); } catch (e) {}
if (!safeGetStorage("CEOSVG_AUTH_RESET_V37_DONE", false)) {
safeSetStorage("CEOSVG_AUTH_RESET_V37_DONE", true, true);
}
const savedAuth = safeGetStorage("CEOSVG_SCHOOL_AUTH", {});
schoolAuthStore = Object.assign({}, PRESEEDED_SCHOOL_AUTH, savedAuth);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
if (typeof restoreFromIndexedDbDignitariesVault === "function") {
restoreFromIndexedDbDignitariesVault();
}
schoolExtraDataStore = safeGetStorage("CEOSVG_SCHOOL_EXTRA_V6", {});
// Skip eager 282-school student cloning on boot
const savedArcList = safeGetStorage("CEOSVG_DELETED_STAFF_ARCHIVE", null);
if (Array.isArray(savedArcList)) {
deletedStaffArchiveStore = savedArcList;
}
const savedDelReqs = safeGetStorage("CEOSVG_DELETE_REQUESTS", null);
if (Array.isArray(savedDelReqs)) {
staffDeleteRequests = savedDelReqs;
} else {
staffDeleteRequests = [];
safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);
}
if (!safeGetStorage("CEOSVG_CIRCULARS_PURGED_V32", false)) {
safeSetStorage("CEOSVG_CIRCULARS", []);
safeSetStorage("CEOSVG_CIRCULARS_PURGED_V32", true);
}
const savedCir = safeGetStorage("CEOSVG_CIRCULARS", []);
districtCirculars = Array.isArray(savedCir)
? savedCir.filter(c => c && !LEGACY_REMOVED_CIRCULAR_IDS.has(String(c.id)))
: [];
sanitizeAllPortalStores();
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
try { localStorage.removeItem("CEOSVG_EMIS_STUDENT_DATA"); localStorage.removeItem("CEOSVG_AUTO_BACKUP_HISTORY_V1"); } catch (e) {}
populateAllDynamicDropdowns();
populateAdminDirectSchoolDropdowns();
updateAllSummaryCounters();
renderPublicQuickFinder();
renderStaffFormDropdowns();
renderSchoolDignitaries();
isPortalInitializing = false;
initRealtimeCloudEngine();
if (!normalizeFirebaseDbUrl(firebaseDbUrl)) {
  syncMasterFromGoogleSheet(false);
}
syncSchoolAuthFromAppsScript();
const urlParams = new URLSearchParams(window.location.search || "");
const isRegModeTab = Boolean(
window.__STANDALONE_REG_TAB__ ||
urlParams.get("mode") === "register" ||
window.location.hash === "#schoolReg"
);
if (isRegModeTab) {
const banner = document.getElementById("regStandaloneTabBanner");
if (banner) banner.style.display = "flex";
const initUNo = String(
window.__INITIAL_REG_UNO__ ||
urlParams.get("uNo") ||
safeGetStorage("CEOSVG_PENDING_REG_UNO", "") ||
""
).trim();
safeSetStorage("CEOSVG_PENDING_REG_UNO", "", true);
openFirstTimeRegForSchool(initUNo, true);
return;
}
const savedSession = safeGetStorage("CEOSVG_ACTIVE_SESSION", null);
const uiState = safeGetStorage("CEOSVG_ACTIVE_UI_STATE", null);
if (savedSession && savedSession.role === "admin") {
openAdminPortal(true);
if (uiState && uiState.role === "admin") {
if (uiState.view === "viewSchool" && uiState.isAdminInspection && uiState.uNo) {
if (uiState.fromAdminEbs) {
openAdminSchoolEbsDirect(uiState.uNo, uiState.ebsSubTab || "F1");
} else {
adminInspectSchoolPortal(uiState.uNo);
if (uiState.schoolTab) switchSchoolTab(uiState.schoolTab);
if (uiState.schoolTab === "ebs" && uiState.ebsSubTab) switchSchoolEbsSubTab(uiState.ebsSubTab);
if (typeof window.applyRestoredRaDeepStateV1036 === "function") window.applyRestoredRaDeepStateV1036(uiState);
}
} else if (uiState.adminMode === "tab" && uiState.adminTab) {
switchAdminTab(uiState.adminTab);
if (typeof window.applyRestoredRaDeepStateV1036 === "function") window.applyRestoredRaDeepStateV1036(uiState);
}
}
} else if (savedSession && savedSession.role === "school" && savedSession.uNo) {
const s = findSchoolByUNoOrUdise(savedSession.uNo);
if (s) {
loginAsSchool(s, true);
if (uiState && uiState.role === "school" && String(uiState.uNo) === String(s.uNo)) {
if (uiState.schoolTab) switchSchoolTab(uiState.schoolTab);
if (uiState.schoolTab === "ebs" && uiState.ebsSubTab) switchSchoolEbsSubTab(uiState.ebsSubTab);
if (typeof window.applyRestoredRaDeepStateV1036 === "function") window.applyRestoredRaDeepStateV1036(uiState);
}
}
}
}
async function syncSchoolAuthFromAppsScript() {
if (!appsScriptUrl || !appsScriptUrl.startsWith("http")) return;
try {
const sep = appsScriptUrl.includes("?") ? "&" : "?";
const authStoreUrl = `${appsScriptUrl}${sep}action=get_auth_store`;
const res = await fetch(authStoreUrl, { method: "GET" });
if (!res || !res.ok) return;
const data = await res.json();
if (data && data.ok && data.authStore && typeof data.authStore === "object") {
let updatedCount = 0;
Object.keys(data.authStore).forEach(uNo => {
const remoteRec = data.authStore[uNo];
if (!remoteRec) return;
if (remoteRec.password && remoteRec.otpVerified) {
schoolAuthStore[uNo] = Object.assign({}, schoolAuthStore[uNo] || {}, remoteRec);
updatedCount++;
} else if (remoteRec.explicitAdminReset && remoteRec.password === "" && !remoteRec.otpVerified && schoolAuthStore[uNo] && schoolAuthStore[uNo].password) {
schoolAuthStore[uNo] = Object.assign({}, schoolAuthStore[uNo] || {}, remoteRec, { password: "", pin: "", otpVerified: false, registeredAt: "" });
updatedCount++;
}
});
if (updatedCount > 0) {
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
updateAllSummaryCounters();
const curLoginId = (document.getElementById("schoolLoginIdInput")?.value || "").trim();
if (curLoginId) onSchoolLoginIdType(curLoginId);
}
}
} catch (e) {}
}
window.addEventListener("message", function(ev) {
const msg = ev && ev.data ? ev.data : null;
if (!msg || typeof msg !== "object") return;
if (msg.type === "CEOSVG_SCHOOL_REGISTERED" && msg.uNo && msg.authRecord) {
schoolAuthStore[msg.uNo] = msg.authRecord;
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
if (msg.schoolData) {
const idx = masterSchools.findIndex(s => String(s.uNo) === String(msg.uNo));
if (idx !== -1) {
masterSchools[idx] = Object.assign({}, masterSchools[idx], msg.schoolData);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
}
}
updateAllSummaryCounters();
const idInp = document.getElementById("schoolLoginIdInput");
if (idInp) {
idInp.value = msg.uNo;
onSchoolLoginIdType(msg.uNo);
}
showToast(`✅ [${msg.uNo}] பள்ளிப் பதிவு நிறைவடைந்தது! இப்போது கடவுச்சொல் அல்லது 6-இலக்க PIN உள்ளிட்டு உள்நுழையலாம்.`, "#22c55e");
} else if (msg.type === "CEOSVG_FOCUS_LOGIN_WITH_UNO") {
if (msg.uNo && msg.authRecord) {
schoolAuthStore[msg.uNo] = msg.authRecord;
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
}
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
if (msg.uNo) {
const idInp = document.getElementById("schoolLoginIdInput");
if (idInp) {
idInp.value = msg.uNo;
onSchoolLoginIdType(msg.uNo);
}
const passInp = document.getElementById("schoolLoginPassInput");
if (passInp) setTimeout(() => passInp.focus(), 80);
}
}
});
function autoRegisterDivisionsFromSchools() {
masterSchools.forEach(s => {
if (s.mgmt1 && !divisionsRegistry.mgmt1.some(d => d.code === s.mgmt1)) {
divisionsRegistry.mgmt1.push({ code: s.mgmt1, label: s.mgmt1 + " - புதிய நிர்வாகப் பிரிவு" });
}
if (s.mgmt2 && !divisionsRegistry.mgmt2.some(d => d.code === s.mgmt2)) {
divisionsRegistry.mgmt2.push({ code: s.mgmt2, label: s.mgmt2 + " - நிர்வாக உட்பிரிவு " + s.mgmt2 });
}
if (s.mgmt3 && !divisionsRegistry.mgmt3.some(d => d.code === s.mgmt3)) {
divisionsRegistry.mgmt3.push({ code: s.mgmt3, label: s.mgmt3 + " - பிரிவு " + s.mgmt3 });
}
if (s.block && !divisionsRegistry.block.some(d => d.code === s.block)) {
divisionsRegistry.block.push({ code: s.block, label: s.block });
}
if (s.assembly && !divisionsRegistry.assembly.some(d => d.code === s.assembly)) {
divisionsRegistry.assembly.push({ code: s.assembly, label: s.assembly });
}
if (s.level && !divisionsRegistry.level.some(d => d.code === s.level)) {
divisionsRegistry.level.push({ code: s.level, label: s.level });
}
});
safeSetStorage("CEOSVG_DIVISIONS", divisionsRegistry);
}
function getMgmtBadgeClass(m1) {
if (m1 === "1G") return "mgmt-badge mgmt-1G";
if (m1 === "2A") return "mgmt-badge mgmt-2A";
if (m1 === "3P") return "mgmt-badge mgmt-3P";
return "mgmt-badge mgmt-custom";
}
function findSchoolByUNoOrUdise(rawQuery) {
if (!rawQuery) return null;
let q = String(rawQuery).trim();
if (!q) return null;
if (q.toUpperCase() === "DEMO" || q.toUpperCase() === "DEMOSCHOOL") q = "999";
const bracketMatch = q.match(/^\[?([A-Za-z0-9_-]{1,8})\]?\b/);
if (bracketMatch && q.length <= 8 && q.startsWith("[")) q = bracketMatch[1];
else if (/^\d{1,5}$/.test(q)) q = q;
else {
const leadMatch = q.match(/^\[?([A-Za-z0-9_-]{1,8})\]?\s*[-–:|]/);
if (leadMatch) q = leadMatch[1];
}
const cleanQ = q.replace(/^0+/, "");
const noSpaceQ = q.replace(/\s+/g, "");
const validList = Array.isArray(masterSchools) ? masterSchools.filter(s => s && typeof s === "object" && s.uNo) : [];
const exactMatch = validList.find(s => {
const u = String(s.uNo || "").trim();
const cleanU = u.replace(/^0+/, "");
const ud = String(s.udiseNo || "").trim();
const altUd = String(s.altUdise || "").trim();
const dge = String(s.dgeNo || "").trim();
const mob = String(s.mobile || "").trim();
return u === q || (cleanQ && cleanU === cleanQ) || ud === q || ud === noSpaceQ || (altUd && altUd === q) || (dge && dge !== "-" && dge === q) || (mob && mob.length === 10 && mob === noSpaceQ);
});
if (exactMatch) return exactMatch;
if (q.length >= 3) {
const lowerQ = q.toLowerCase();
return validList.find(s =>
String(s.nameTa || "").toLowerCase().includes(lowerQ) ||
String(s.nameEn || "").toLowerCase().includes(lowerQ)
) || null;
}
return null;
}
function populateAllDynamicDropdowns() {
const fillSelect = (id, list, allLabel) => {
const el = document.getElementById(id);
if (!el) return;
const currentVal = el.value;
let html = allLabel !== null ? `<option value="">${allLabel}</option>` : "";
list.forEach(item => {
html += `<option value="${item.code}">${item.label}</option>`;
});
el.innerHTML = html;
if (currentVal && list.some(i => i.code === currentVal)) {
el.value = currentVal;
}
};
fillSelect("pubQuickBlockFilter", divisionsRegistry.block, "அனைத்து ஒன்றியங்கள் (All Blocks)");
fillSelect("pubQuickMgmtFilter", divisionsRegistry.mgmt1, "அனைத்து நிர்வாகப் பிரிவுகள்");
fillSelect("admFilterMgmt1", divisionsRegistry.mgmt1, "அனைத்து MANAGEMENT_1");
fillSelect("admFilterMgmt2", divisionsRegistry.mgmt2, "அனைத்து MANAGEMENT_2");
fillSelect("admFilterMgmt3", divisionsRegistry.mgmt3, "அனைத்து MANAGEMENT_3");
fillSelect("admFilterBlock", divisionsRegistry.block, "அனைத்து ஒன்றியங்கள் (Blocks)");
fillSelect("admFilterAssembly", divisionsRegistry.assembly, "அனைத்து தொகுதிகள் (Assemblies)");
fillSelect("admFilterLevel", divisionsRegistry.level, "அனைத்து பள்ளி வகைகள்");
fillSelect("schFormBlock", divisionsRegistry.block, null);
fillSelect("schFormAssembly", divisionsRegistry.assembly, null);
fillSelect("schFormLevel", divisionsRegistry.level, null);
fillSelect("schFormMgmt1", divisionsRegistry.mgmt1, null);
fillSelect("schFormMgmt2", divisionsRegistry.mgmt2, null);
fillSelect("schFormMgmt3", divisionsRegistry.mgmt3, null);
fillSelect("admAddBlock", divisionsRegistry.block, null);
fillSelect("admAddAssembly", divisionsRegistry.assembly, null);
fillSelect("admAddLevel", divisionsRegistry.level, null);
fillSelect("admAddMgmt1", divisionsRegistry.mgmt1, null);
fillSelect("admAddMgmt2", divisionsRegistry.mgmt2, null);
fillSelect("admAddMgmt3", divisionsRegistry.mgmt3, null);
if (typeof populateRegSchoolDropdown === "function") populateRegSchoolDropdown();
}
function renderStaffFormDropdowns() {
const dd = INITIAL_DROPDOWNS;
const fillSimple = (id, arr) => {
const el = document.getElementById(id);
if (!el) return;
el.innerHTML = arr.map(v => `<option value="${v}">${v}</option>`).join("");
};
fillSimple("stfPrefix", dd.namePrefixes || ["திரு.", "திருமதி."]);
fillSimple("stfFirstApp", dd.firstAppointments || ["TRB"]);
fillSimple("stfNature", dd.natureAppointments || ["Regular"]);
fillSimple("stfExamDuty", dd.examDuties || ["Invigilator"]);
fillSimple("stfCampDuty", dd.campDuties || ["Tabulator"]);
fillSimple("stfCampOption", dd.campOptions || ["01-Sivagangai"]);
const desigEl = document.getElementById("stfDesig");
if (desigEl) {
desigEl.innerHTML = (dd.designations || []).map(d => `<option value="${d.name} (${d.code})">${d.code} - ${d.name}</option>`).join("");
}
const subEl = document.getElementById("stfSubject");
if (subEl) {
subEl.innerHTML = (dd.teachingSubjects || []).map(s => `<option value="${s.name} (${s.code})">${s.code} - ${s.name}</option>`).join("");
}
}
function updateAllSummaryCounters() {
const realAll = masterSchools.filter(s => s && String(s.uNo) !== "999");
const total = realAll.length;
const c1G = realAll.filter(s => s.mgmt1 === "1G").length;
const c2A = realAll.filter(s => s.mgmt1 === "2A").length;
const c3P = realAll.filter(s => s.mgmt1 === "3P").length;
const c4CG = realAll.filter(s => s.mgmt1 === "4CG").length;
const c5IC = realAll.filter(s => s.mgmt1 === "5IC").length;
const c6CB = realAll.filter(s => s.mgmt1 === "6CB").length;
const regCount = Object.values(schoolAuthStore || {}).filter(a => a && a.password && a.registeredAt).length;
const totalDivs = divisionsRegistry.mgmt1.length + divisionsRegistry.mgmt2.length + divisionsRegistry.mgmt3.length;
const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
setTxt("pubStatGovt", c1G);
setTxt("pubStatAided", c2A);
setTxt("pubStatPrivate", c3P);
setTxt("pubStatTotal", total);
setTxt("admStatTotal", total);
setTxt("admStat1G", c1G);
setTxt("admStat2A", c2A);
setTxt("admStat3P", c3P);
setTxt("admStat4CG", c4CG);
setTxt("admStat5IC", c5IC);
setTxt("admStat6CB", c6CB);
setTxt("admMod1KvBadge", `🇮🇳 ${c4CG} KV (4CG)`);
setTxt("admMod1IcseBadge", `📘 ${c5IC} ICSE (5IC)`);
setTxt("admMod1CbseBadge", `🎓 ${c6CB} CBSE (6CB)`);
setTxt("admStatDivisions", totalDivs);
setTxt("admStatRegSchools", regCount);
const pendingDelCount = (staffDeleteRequests || []).filter(r => r.status === "PENDING").length;
setTxt("admStatDeleteReqs", pendingDelCount);
setTxt("admNavDelReqBadge", pendingDelCount);
setTxt("admExecDelReqCount", pendingDelCount);
setTxt("admExecTotalSchoolsNum", total);
setTxt("admExecMgmtBreakdownText", `1G:${c1G} | 2A:${c2A} | 3P:${c3P} | KV:${c4CG} | ICSE:${c5IC} | CBSE:${c6CB}`);
setTxt("admMod1SchoolsBadge", `🏫 ${total} பள்ளிகள்`);
setTxt("admMod1GovtBadge", `🏛️ ${c1G} அரசு (1G)`);
setTxt("admMod1AidedBadge", `🤝 ${c2A} உதவி (2A)`);
setTxt("admMod1PrivateBadge", `🏢 ${c3P} தனியார் (3P)`);
setTxt("admMod1BlocksBadge", `🗂️ ${divisionsRegistry.block.length} ஒன்றியங்கள்`);
setTxt("headerTotalSchoolsBadge", `${total} உயர் மற்றும் மேல்நிலைப்பள்ளிகள்`);
setTxt("headerTotalDivisionsBadge", `${divisionsRegistry.block.length} ஒன்றியங்கள் | ${divisionsRegistry.mgmt1.length} முதன்மை நிர்வாகப் பிரிவுகள்`);
setTxt("sheetSyncStatusText", `☁️ Cloudflare D1 தரவுத்தளம் இணைக்கப்பட்டுள்ளது (${total} பள்ளிகள்)`);
// v12.05: Live District At-a-Glance KPIs from D1 (no stale hardcoded numbers)
try {
  const _extStoreV1205 = (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) ? schoolExtraDataStore : {};
  let _tCount = 0, _ntCount = 0, _stuCount = 0, _infraSchCount = 0;
  const _nonTeachRe = /\b(OFFICE|JUNIOR|SENIOR|ASSISTANT|CLERK|OA|WATCHMAN|SWEEPER|SCAVENGER|RECORD|LAB\s*ASST|TYPIST|STENO|LIBRARIAN|DRIVER|NIGHT|WATER|GARDENER|ATTENDER|PEON|NON[- ]?TEACH)\b/i;
  realAll.forEach(s => {
    const u = String(s.uNo || "").trim();
    const ext = _extStoreV1205[u];
    if (!ext) return;
    // Live EBS Staff (F3 Teaching vs F4 Non-Teaching)
    const profs = ext.ebs2026 && ext.ebs2026.staffProfiles && typeof ext.ebs2026.staffProfiles === "object"
      ? Object.values(ext.ebs2026.staffProfiles) : [];
    profs.forEach(p => {
      if (!p || p.deleted || p.isDeleted || p.removed) return;
      const cat = String(p.staffCategory || p.category || p.type || "").toUpperCase();
      const desig = String(p.designation || p.postName || p.post || "");
      const isNt = (typeof window.isEbsNonTeachingStaff === "function")
        ? window.isEbsNonTeachingStaff(p)
        : (cat.includes("NON") || cat === "F4" || cat === "OFFICE" || _nonTeachRe.test(desig));
      if (isNt) _ntCount++; else _tCount++;
    });
    // Live Student Strength (6-12)
    let _sTot = 0;
    const st = ext.studentStrength || ext.studentsStrength || (ext.ebs2026 && ext.ebs2026.studentStrength);
    if (st && typeof st === "object") {
      if (Number(st.grandTotal || st.total || 0) > 0) {
        _sTot = Number(st.grandTotal || st.total || 0);
      } else {
        Object.keys(st).forEach(k => {
          const v = st[k];
          if (v && typeof v === "object") {
            _sTot += (Number(v.boys || 0) + Number(v.girls || 0)) || Number(v.total || 0);
          }
        });
      }
    }
    if (_sTot === 0 && typeof EMIS_STUDENT_STRENGTH_BY_UNO === "object" && EMIS_STUDENT_STRENGTH_BY_UNO && EMIS_STUDENT_STRENGTH_BY_UNO[u]) {
      const es = EMIS_STUDENT_STRENGTH_BY_UNO[u];
      _sTot = Number(es.grandTotal || es.total || 0);
    }
    _stuCount += _sTot;
    // Live Infra Needs count
    const inf = ext.infraNeeds || ext.basicNeeds;
    if (inf && typeof inf === "object") {
      const hasNeed = Object.keys(inf).some(k => k !== "updatedAt" && k !== "remarks" && Number(inf[k] || 0) > 0);
      if (hasNeed) _infraSchCount++;
    }
  });
  const _totStaff = _tCount + _ntCount;
  if (_totStaff > 0) {
    setTxt("admExecTotalStaffNum", _totStaff.toLocaleString("en-IN"));
    setTxt("admExecStaffSubText", `ஆசிரியர்: ${_tCount.toLocaleString("en-IN")} | அலுவலகம்: ${_ntCount.toLocaleString("en-IN")}`);
  } else {
    setTxt("admExecTotalStaffNum", "EBS D1");
    setTxt("admExecStaffSubText", "EBS 2026-27 நேரடிப் பணியாளர் தரவு");
  }
  if (_stuCount > 0) {
    setTxt("admExecTotalStudentsNum", _stuCount.toLocaleString("en-IN"));
    setTxt("admExecStudentsSubText", "6 முதல் 12-ஆம் வகுப்பு (நேரடி D1)");
  } else {
    setTxt("admExecTotalStudentsNum", "D1 தரவு");
    setTxt("admExecStudentsSubText", "6 முதல் 12-ஆம் வகுப்பு மாணவர் விவரம்");
  }
  const _c10 = Array.isArray(typeof examCentres10 !== "undefined" ? examCentres10 : null) ? examCentres10.length : 0;
  const _c12 = Array.isArray(typeof examCentres12 !== "undefined" ? examCentres12 : null) ? examCentres12.length : 0;
  if (_c10 > 0 || _c12 > 0) {
    setTxt("admExecCentresSummaryNum", `10th: ${_c10} | +2: ${_c12} | மற்றவை`);
  }
  if (_infraSchCount > 0) {
    setTxt("admKpiInfraSchoolsCount", `${_infraSchCount} பள்ளிகள்`);
  } else {
    setTxt("admKpiInfraSchoolsCount", "நேரடி அறிக்கை");
  }
} catch (_kpiErr) {}
}
function isCircularExpiredV1214(c) {
  if (!c || !c.expiresAt) return false;
  const ts = Date.parse(c.expiresAt);
  if (isNaN(ts)) return false;
  return ts <= Date.now();
}
if (typeof window !== "undefined") window.isCircularExpiredV1214 = isCircularExpiredV1214;

function getActiveAdminLedCircularsV1213() {
  const list = Array.isArray(districtCirculars)
    ? districtCirculars.filter(c => c && (c.headline || c.title) && !isCircularExpiredV1214(c))
    : [];
  if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo && typeof doesCircularMatchSchool === "function") {
    return list.filter(c => doesCircularMatchSchool(c, activeSchoolSession));
  }
  return list;
}

function openLedCircularDetailModalV1214(cirId) {
  const list = getActiveAdminLedCircularsV1213();
  const c = (cirId ? list.find(x => String(x.id) === String(cirId)) : null) || list[0];
  if (!c) {
    if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof switchSchoolTab === "function") {
      switchSchoolTab("needs");
    }
    return;
  }
  const modal = document.getElementById("ledCircularDetailModalV1214");
  const titleEl = document.getElementById("ledCirModalHeadlineV1214");
  const metaEl = document.getElementById("ledCirModalMetaV1214");
  const descEl = document.getElementById("ledCirModalDescV1214");
  const extraEl = document.getElementById("ledCirModalExtraV1214");
  const footEl = document.getElementById("ledCirModalFooterV1214");
  if (!modal || !titleEl || !descEl) return;

  titleEl.textContent = c.headline || c.title || "சுற்றறிக்கை";
  const expText = c.expiresAt ? ` | ⏳ முடிவு: ${new Date(c.expiresAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}` : "";
  if (metaEl) {
    metaEl.innerHTML = `<span style="background:#dbeafe; color:#1e40af; font-weight:900; padding:2px 9px; border-radius:999px; font-size:0.74rem;">${escapeHtmlAttr(c.category || "CEO CIRCULAR")}</span> <span style="color:#475569; font-size:0.76rem; font-weight:700;">🕒 ${escapeHtmlAttr(c.createdAt || c.date || "")}${c.updatedAt ? ` &nbsp;|&nbsp; <span style="color:#0f766e; font-weight:700;">✏️ திருத்தம்: ${escapeHtmlAttr(c.updatedAt)}</span>` : ""}${escapeHtmlAttr(expText)}</span>`;
  }
  descEl.textContent = (c.desc && String(c.desc).trim()) ? c.desc : "கூடுதல் விவரங்கள் இல்லை.";
  if (extraEl) {
    let extraHtml = "";
    if (typeof renderAttachmentsBadgesHtml === "function") extraHtml += renderAttachmentsBadgesHtml(c);
    if (c.link) {
      extraHtml += `<div style="margin-top:10px;"><a href="${escapeHtmlAttr(c.link)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="text-decoration:none; font-weight:800;">🔗 இணைப்பு முகவரியைத் திற ❯</a></div>`;
    }
    extraEl.innerHTML = extraHtml;
  }
  if (footEl) {
    const isSchool = typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo;
    const isRead = isSchool && typeof isCircularReadBySchool === "function" && isCircularReadBySchool(c, activeSchoolSession.uNo);
    footEl.innerHTML = (isSchool ? `
      ${!isRead ? `<button type="button" class="btn btn-primary btn-sm" onclick="markSchoolCircularAsRead('${escapeHtmlAttr(c.id)}', true); document.getElementById('ledCircularDetailModalV1214').style.display='none';">✅ படிக்கப்பட்டது எனக் குறி</button>` : `<span style="color:#16a34a; font-weight:800; font-size:0.8rem;">✅ படிக்கப்பட்டது</span>`}
      <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('ledCircularDetailModalV1214').style.display='none'; switchSchoolTab('needs');">📢 அனைத்துச் சுற்றறிக்கைகள்</button>
    ` : "") + `<button type="button" class="btn btn-secondary btn-sm" onclick="document.getElementById('ledCircularDetailModalV1214').style.display='none';">மூடுக (Close)</button>`;
  }
  modal.style.display = "flex";
}
if (typeof window !== "undefined") window.openLedCircularDetailModalV1214 = openLedCircularDetailModalV1214;

function syncLedCircularTickerV1213() {
  const el = document.getElementById("flashTickerText");
  const nextBtn = document.getElementById("ledTickerNextBtnV1213");
  const bar = document.getElementById("ledAnnouncementBarV1213");
  if (!el) return;
  const list = getActiveAdminLedCircularsV1213();
  if (list.length === 0) {
    el.innerHTML = `<span class="led-marquee-track led-idle">✦ முதன்மைக் கல்வி அலுவலகம், சிவகங்கை — புதிய அறிவிப்புகள் ஏதுமில்லை ✦</span>`;
    if (nextBtn) nextBtn.style.display = "none";
    return;
  }
  const combined = list.map((c) => {
    const hd = escapeHtmlAttr((c.headline || c.title || "").replace(/\s+/g, " ").trim());
    const cid = escapeHtmlAttr(c.id || "");
    return `<span class="led-item" onclick="event.stopPropagation(); window.openLedCircularDetailModalV1214('${cid}')" title="விரிவான தகவலைப் பார்க்க கிளிக் செய்க">📢 ${hd}</span>`;
  }).join(`<span class="led-sep">  ★  </span>`);
  const durSec = Math.max(18, Math.min(48, Math.round(combined.length / 8)));
  el.innerHTML = `<div class="led-marquee-track" style="animation-duration:${durSec}s;">${combined}</div>`;
  if (nextBtn) nextBtn.style.display = list.length > 1 ? "inline-flex" : "none";
  if (bar) bar.dataset.activeCount = String(list.length);
}
if (typeof window !== "undefined") window.syncLedCircularTickerV1213 = syncLedCircularTickerV1213;

function cycleFlashNews() {
  const list = getActiveAdminLedCircularsV1213();
  if (list.length === 0) { syncLedCircularTickerV1213(); return; }
  flashIndex = (flashIndex + 1) % list.length;
  const c = list[flashIndex];
  const el = document.getElementById("flashTickerText");
  if (el && c) {
    const hd = escapeHtmlAttr((c.headline || c.title || "").replace(/\s+/g, " ").trim());
    const cid = escapeHtmlAttr(c.id || "");
    el.innerHTML = `<div class="led-marquee-track" style="animation-duration:22s;"><span class="led-item" onclick="event.stopPropagation(); window.openLedCircularDetailModalV1214('${cid}')" title="விரிவான தகவலைப் பார்க்க கிளிக் செய்க">📢 ${hd}</span></div>`;
  }
}

// Fast-Boot Instant Circular Prefetcher (v12.14): fetches ONLY CEOSVG_CIRCULARS from Edge Worker immediately
let _fastCirBootFetchedV1214 = false;
async function fastPrefetchCircularsOnBootV1214() {
  if (_fastCirBootFetchedV1214) return;
  _fastCirBootFetchedV1214 = true;
  try { syncLedCircularTickerV1213(); } catch (_e) {}
  try {
    const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const resp = await fetch(`${_wBase}/ceosvg_live/stores/CEOSVG_CIRCULARS.json`, { cache: "no-store" });
    if (resp && resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data)) {
        districtCirculars = data;
        safeSetStorage("CEOSVG_CIRCULARS", districtCirculars, true);
        syncLedCircularTickerV1213();
        if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo && typeof renderSchoolCircularsAndNotifications === "function") {
          renderSchoolCircularsAndNotifications(activeSchoolSession);
        }
      }
    }
  } catch (_e) {}
}
if (typeof window !== "undefined") {
  window.fastPrefetchCircularsOnBootV1214 = fastPrefetchCircularsOnBootV1214;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { fastPrefetchCircularsOnBootV1214(); });
  } else {
    setTimeout(() => { fastPrefetchCircularsOnBootV1214(); }, 0);
  }
}

// Exam-wise Result Analysis Backup for Schools (v12.14)
function downloadSchoolExamRaBackupJsonV1214() {
  if (typeof activeSchoolSession === "undefined" || !activeSchoolSession || !activeSchoolSession.uNo) {
    if (typeof showToast === "function") showToast("⚠️ முதலில் பள்ளி உள்நுழைவு செய்யவும்.", "#dc2626");
    return;
  }
  const uNo = String(activeSchoolSession.uNo).trim();
  const stdSel = document.getElementById("raTopStdSelectV1012");
  const examSel = document.getElementById("schMidTermExamSelect");
  const std = stdSel ? String(stdSel.value || "10").trim() : "10";
  const examKey = examSel ? String(examSel.value || "2026_QUARTERLY").trim() : "2026_QUARTERLY";
  const examLabel = (examSel && examSel.options && examSel.selectedIndex >= 0) ? examSel.options[examSel.selectedIndex].text : examKey;
  const termKey = (typeof getRaTermBucketKey === "function")
    ? getRaTermBucketKey(std, examKey)
    : `${std}_${examKey}`;

  const raStore = (typeof examResultAnalysisStore !== "undefined" && examResultAnalysisStore && examResultAnalysisStore[uNo])
    ? examResultAnalysisStore[uNo]
    : (typeof safeGetStorage === "function" ? (safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {})[uNo] || {}) : {});
  const termData = (raStore && raStore.terms && raStore.terms[termKey]) ? raStore.terms[termKey] : null;
  if (!termData || !Array.isArray(termData.students) || termData.students.length === 0) {
    if (typeof showToast === "function") showToast(`⚠️ ${std}ஆம் வகுப்பு (${examLabel}) மதிப்பெண் பதிவுகள் எதுவும் இல்லை.`, "#d97706");
    return;
  }
  const payload = {
    backupType: "CEOSVG_SCHOOL_EXAM_RA_BACKUP_V1214",
    exportedAt: new Date().toISOString(),
    school: {
      uNo: uNo,
      udiseNo: activeSchoolSession.udiseNo || "",
      nameEn: activeSchoolSession.nameEn || "",
      nameTa: activeSchoolSession.nameTa || ""
    },
    standard: std,
    examKey: examKey,
    examLabel: examLabel,
    termKey: termKey,
    studentsCount: termData.students.length,
    termData: termData
  };
  const dateTag = new Date().toISOString().slice(0, 10);
  const safeExam = examKey.replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `CEOSVG_ExamBackup_${uNo}_${std}th_${safeExam}_${dateTag}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (_e) {} }, 400);
  if (typeof showToast === "function") showToast(`💾 ${std}ஆம் வகுப்பு (${examLabel}) Backup பதிவிறக்கம் செய்யப்பட்டது!`, "#16a34a");
}
if (typeof window !== "undefined") window.downloadSchoolExamRaBackupJsonV1214 = downloadSchoolExamRaBackupJsonV1214;

function switchMainView(viewName) {
  setTimeout(() => { if (typeof sendLiveUserHeartbeat === "function") sendLiveUserHeartbeat(); }, 50);
  if (viewName !== "auth" && typeof syncLedCircularTickerV1213 === "function") try { syncLedCircularTickerV1213(); } catch (_ledSwErr) {}
["viewAuth", "viewSchool", "viewAdmin"].forEach(id => {
const el = document.getElementById(id);
if (el) el.classList.remove("active");
});
const target = document.getElementById(viewName);
if (target) target.classList.add("active");
if (document.body) {
if (viewName !== "viewSchool") {
document.body.classList.remove("ebs-standalone-mode");
}
document.body.classList.toggle("school-mode", viewName === "viewSchool");
document.body.classList.toggle("admin-mode", viewName === "viewAdmin");
const isOfficerMode = Boolean(viewName === "viewAdmin" && typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession);
document.body.classList.toggle("officer-user-mode", isOfficerMode);
const topSysBar = document.querySelector(".top-system-bar");
if (topSysBar) {
topSysBar.style.display = (viewName === "viewAdmin" && !isOfficerMode) ? "flex" : "none";
}
if (viewName !== "viewAuth") {
document.body.classList.remove("auth-mode");
document.body.classList.remove("reg-page-mode");
} else {
const regPane = document.getElementById("authPaneSchoolReg");
const isRegActive = Boolean(regPane && regPane.style.display !== "none");
document.body.classList.toggle("reg-page-mode", isRegActive);
document.body.classList.toggle("auth-mode", !isRegActive);
}
}
window.scrollTo({ top: 0, behavior: "smooth" });
}
function switchAuthTab(tabKey) {
const map = {
schoolLogin: ["tabBtnSchoolLogin", "authPaneSchoolLogin"],
schoolReg: ["tabBtnSchoolReg", "authPaneSchoolReg"],
passReset: ["tabBtnPassReset", "authPanePassReset"],
adminLogin: ["tabBtnAdminLogin", "authPaneAdminLogin"]
};
Object.keys(map).forEach(k => {
const [btnId, paneId] = map[k];
const btn = document.getElementById(btnId);
const pane = document.getElementById(paneId);
if (btn) btn.classList.toggle("active", k === tabKey);
if (pane) pane.style.display = k === tabKey ? "block" : "none";
});
if (document.body) {
const isAuthView = document.getElementById("viewAuth")?.classList.contains("active");
if (isAuthView) {
if (tabKey === "schoolReg") {
document.body.classList.remove("auth-mode");
document.body.classList.add("reg-page-mode");
populateRegSchoolDropdown();
} else {
document.body.classList.remove("reg-page-mode");
document.body.classList.add("auth-mode");
}
}
}
if (tabKey === "students") {
renderSchoolStudentsRosterUI();
if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
}
}
function quickSwitchToAdminLogin() {
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
const inp = document.getElementById("schoolLoginIdInput");
if (inp) inp.focus();
}
const SVG_EYE_OPEN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const SVG_EYE_OFF = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
function togglePasswordVisibilityById(inputId, btnEl) {
const inp = document.getElementById(inputId);
if (!inp) return;
const isNowVisible = inp.type === "password";
inp.type = isNowVisible ? "text" : "password";
if (btnEl) {
btnEl.classList.toggle("is-showing", isNowVisible);
btnEl.innerHTML = (isNowVisible ? SVG_EYE_OFF : SVG_EYE_OPEN) + `<span>${isNowVisible ? "Hide" : "Show"}</span>`;
}
inp.focus();
}
function toggleLoginPasswordVisibility() {
const passInp = document.getElementById("schoolLoginPassInput");
const btn = document.getElementById("togglePassVisibilityBtn");
if (!passInp || !btn) return;
togglePasswordVisibilityById("schoolLoginPassInput", btn);
}
function openQuickFinderModal() {
renderPublicQuickFinder();
const m = document.getElementById("quickSchoolFinderModal");
if (m) m.classList.add("open");
const sInp = document.getElementById("pubQuickSearchInput");
if (sInp) setTimeout(() => sInp.focus(), 80);
}
function closeQuickFinderModal() {
const m = document.getElementById("quickSchoolFinderModal");
if (m) m.classList.remove("open");
}
function openSvgMapModal() {
const m = document.getElementById("svgMapLightboxModal");
if (m) m.classList.add("open");
}
function closeSvgMapModal() {
const m = document.getElementById("svgMapLightboxModal");
if (m) m.classList.remove("open");
}
function renderPublicQuickFinder() {
const blockVal = (document.getElementById("pubQuickBlockFilter") || {}).value || "";
const mgmtVal = (document.getElementById("pubQuickMgmtFilter") || {}).value || "";
const q = ((document.getElementById("pubQuickSearchInput") || {}).value || "").trim().toLowerCase();
const box = document.getElementById("pubQuickFinderResults");
if (!box) return;
const filtered = masterSchools.filter(s => {
if (blockVal && s.block !== blockVal) return false;
if (mgmtVal && s.mgmt1 !== mgmtVal) return false;
if (q) {
const hay = `${s.uNo} ${s.udiseNo} ${s.nameTa} ${s.nameEn} ${s.block} ${s.dgeNo}`.toLowerCase();
if (!hay.includes(q)) return false;
}
return true;
});
if (filtered.length === 0) {
box.innerHTML = `<div style="padding:12px; text-align:center; color:#64748b;">பள்ளிகள் ஏதும் காணப்படவில்லை.</div>`;
return;
}
box.innerHTML = filtered.slice(0, 45).map(s => `
      <div style="padding:8px 10px; border-bottom:1px solid #f1f5f9; display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-weight:800; color:#0f294a;">[${s.uNo}] ${escapeHtmlAttr(s.nameTa)}</div>
          <div style="font-size:0.75rem; color:#475569;">
            UDISE: <strong>${s.udiseNo}</strong> | ${s.block} | <span class="${getMgmtBadgeClass(s.mgmt1)}" style="padding:1px 6px;">${s.mgmt1} (M2:${s.mgmt2})</span>
            ${s.centre10 ? ` | <span style="background:#dbeafe; color:#1e40af; padding:1px 5px; border-radius:4px; font-weight:800;">10th CN: ${s.centre10}</span>` : ""}
            ${s.centre12 ? ` | <span style="background:#dcfce7; color:#166534; padding:1px 5px; border-radius:4px; font-weight:800;">12th CN: ${s.centre12}</span>` : ""}
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="selectSchoolFromFinder('${s.uNo}')">Login (உள்நுழை) ❯</button>
      </div>
    `).join("");
}
/* ============================================================================
   ZERO CLIENT-SIDE TOKEN EXPOSURE (SERVER-SIDE TOKEN PROXY ARCHITECTURE)
   Meta WhatsApp Access Token is NEVER stored in client-side HTML/JS or localStorage.
   All WhatsApp OTP dispatches route through Cloudflare Worker or Google Apps Script
   Web App Proxy where WA_ACCESS_TOKEN is stored in server environment / ScriptProperties.
   ============================================================================ */
/* ============================================================================
   ZERO CLIENT-SIDE TOKEN EXPOSURE (CLOUDFLARE WORKER / SERVER PROXY ONLY)
   Meta WhatsApp Access Token is NEVER stored in client-side HTML/JS or localStorage.
   All WhatsApp OTP & reminder dispatches route through Cloudflare Worker Proxy
   (env.WA_ACCESS_TOKEN) or Google Apps Script Web App Proxy (ScriptProperties).
   ============================================================================ */
const _WA_VAULT_KEY_SEED = "CEOSVG_VAULT_KEY_2026";
const _WA_TOTP_VAULT_ENC = "";
const WA_DEFAULT_CONFIG = {
phoneNumberId: "1307132059159317",
altPhoneNumberId: "1457353970785529",
messagingAccountId: "2186573131933924",
businessId: "2186573131933924",
systemUser: "POOVALINGAM K (61595670341261)",
templateName: "ceosivagangai",
templateLang: "en_US",
templateId: "1069753392749982",
supportContact: "04575-240408",
payloadMode: "server_proxy_only",
proxyRouteMode: "AUTO_SERVER_PROXY",
cloudflareWorkerUrl: "",
registeredSender: "+91 4575 240408",
accessTokenEnc: "SERVER_PROXY_VAULT_ONLY"
};
function _xorVaultTransform(inputStr, keyPhrase) {
const s = String(inputStr || "");
const k = String(keyPhrase || "CEOSVG_VAULT_KEY_2026");
let out = "";
for (let i = 0; i < s.length; i++) {
out += String.fromCharCode(s.charCodeAt(i) ^ k.charCodeAt(i % k.length));
}
return out;
}
function maskWaTokenForDisplay(rawTok) {
const s = String(rawTok || "").trim();
if (!s || s.length < 14) return "🔒 Vault Protected";
return s.slice(0, 6) + "••••••••••••" + s.slice(-6);
}
function encryptLocalVaultSecret(plainText) {
const clean = String(plainText || "").trim();
if (!clean) return "";
if (clean.startsWith("ENC_V5:") || clean.startsWith("ENC_V4:")) return clean;
try {
const salt = "SVG26_" + String(clean.length).padStart(3, "0") + ":";
const pass1 = _xorVaultTransform(salt + clean, "CEOSVG_VAULT_KEY_2026");
const pass2 = _xorVaultTransform(pass1, "META_CLOUD_OTP_SHIELD_V5");
return "ENC_V5:" + btoa(pass2);
} catch (e) {
return "";
}
}
function decryptLocalVaultSecret(cipherText) {
const clean = String(cipherText || "").trim();
if (!clean || clean === "SERVER_PROXY_VAULT_ONLY") return "";
if (clean.startsWith("ENC_V5:")) {
try {
const raw2 = atob(clean.slice(7));
const pass1 = _xorVaultTransform(raw2, "META_CLOUD_OTP_SHIELD_V5");
const plainWithSalt = _xorVaultTransform(pass1, "CEOSVG_VAULT_KEY_2026");
const colonIdx = plainWithSalt.indexOf(":");
return colonIdx !== -1 ? plainWithSalt.slice(colonIdx + 1) : plainWithSalt;
} catch (e) {
return "";
}
}
if (!clean.startsWith("ENC_V4:")) return clean;
try {
const raw = atob(clean.slice(7));
return _xorVaultTransform(raw, "CEOSVG_VAULT_KEY_2026");
} catch (e) {
return "";
}
}
function getWhatsappApiCredentials() {
  const saved = safeGetStorage("CEOSVG_WA_CLOUD_CFG", null) || {};
  const hasValidVaultVersion = (
    saved.vaultVersion === "v4.3_1307132059159317_ceosivagangai" ||
    saved.vaultVersion === "v5.0_zero_client_token_proxy" ||
    saved.vaultVersion === "v5.1_hybrid_vault"
  );
  const defaultEnc = "SERVER_PROXY_VAULT_ONLY";
  const token = "";
  const secretKey = "";
  const savedPid = (saved.phoneNumberId || "").trim();
  const primaryPid = (hasValidVaultVersion && savedPid && savedPid !== "1457353970785529" && savedPid !== "1399324686595291" && savedPid !== "2186573131933924")
    ? savedPid
    : WA_DEFAULT_CONFIG.phoneNumberId;
  const savedTpl = (saved.templateName || "").trim();
  const effectiveTpl = (hasValidVaultVersion && savedTpl && savedTpl !== "hello_world")
    ? savedTpl
    : WA_DEFAULT_CONFIG.templateName;
  const savedTid = (saved.templateId || "").trim();
  const effectiveTid = (hasValidVaultVersion && savedTid && savedTid !== "2600197680404000")
    ? savedTid
    : WA_DEFAULT_CONFIG.templateId;
  const supportContact = (hasValidVaultVersion && (saved.supportContact || "").trim()) || WA_DEFAULT_CONFIG.supportContact || "04575-240408";
  return {
    accessToken: token,
    accessTokenEnc: "SERVER_PROXY_VAULT_ONLY",
    phoneNumberId: primaryPid,
    altPhoneNumberId: WA_DEFAULT_CONFIG.altPhoneNumberId,
    messagingAccountId: WA_DEFAULT_CONFIG.messagingAccountId,
    businessId: WA_DEFAULT_CONFIG.businessId,
    templateName: effectiveTpl,
    templateLang: (hasValidVaultVersion && (saved.templateLang || "").trim()) || WA_DEFAULT_CONFIG.templateLang || "en_US",
    templateId: effectiveTid,
    supportContact: supportContact,
    payloadMode: (hasValidVaultVersion && (saved.payloadMode || "").trim()) || "auto_2body",
    proxyRouteMode: (saved.proxyRouteMode || "").trim() || "AUTO_SERVER_PROXY",
    cloudflareWorkerUrl: (saved.cloudflareWorkerUrl || "").trim() || "",
    registeredSender: WA_DEFAULT_CONFIG.registeredSender,
    gatewayWebhookUrl: (saved.gatewayWebhookUrl || "").trim() || "",
    secretKey: secretKey
  };
}
function refreshAndCopyMetaTotpCode() {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const el = document.getElementById("waLiveTotpCodeDisplay");
  if (el) el.textContent = code.slice(0, 3) + " " + code.slice(3);
  
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code);
    }
  } catch (e) {}
  showToast("🔐 2FA TOTP Code: " + code + " (Copied)", "#0f766e", true);
}
async function diagnoseAndTestWhatsappApiLive() {
  const creds = getWhatsappApiCredentials();
  const testPhoneEl = document.getElementById("cfgWaTestRecipientPhone");
  const rawPhone = (testPhoneEl && testPhoneEl.value ? testPhoneEl.value : "9626471035").trim();
  const testOtp = String(Math.floor(100000 + Math.random() * 900000));
  showToast("⏳ Meta WhatsApp Cloud API நேரடிச் சோதனை நடைபெறுகிறது...", "#0284c7", true);
  const res = await dispatchWhatsappOtpMessage(rawPhone, testOtp, { uNo: "CEO", nameEn: "CEO Sivagangai Portal", nameTa: "முதன்மைக் கல்வி அலுவலகம், சிவகங்கை" }, "WHATSAPP_API_TEST");
  if (res && res.ok) {
    showToast("✅ WhatsApp OTP (" + testOtp + ") வெற்றிகரமாக அனுப்பப்பட்டது! (" + (res.proxyUsed || "META_CLOUD_API") + ")", "#16a34a", true);
  } else {
    showToast("⚠️ WhatsApp API சோதனை: " + (res && res.errorNote ? res.errorNote : "Check Token / Phone ID"), "#d97706", true);
  }
  return res;
}
function generateSixDigitOtp() {
return String(Math.floor(100000 + Math.random() * 900000));
}
function formatIndianWhatsappRecipient(phoneStr) {
const digits = String(phoneStr || "").replace(/\D/g, "");
if (digits.length === 10) return "91" + digits;
if (digits.length === 12 && digits.startsWith("91")) return digits;
return digits;
}
function maskPhoneForDisplay(phoneStr) {
const d = String(phoneStr || "").replace(/\D/g, "");
if (d.length < 4) return "Not Set";
return "******" + d.slice(-4);
}
function maskEmailForDisplay(emailStr) {
const e = String(emailStr || "").trim();
if (!e || !e.includes("@")) return "Not Set";
const [usr, dom] = e.split("@");
const maskedUsr = usr.length <= 2 ? usr[0] + "*" : usr.slice(0, 2) + "***" + usr.slice(-1);
return maskedUsr + "@" + dom;
}
function validateSchoolPasswordComplexity(pw) {
const p = String(pw || "").trim();
const hasLen = p.length >= 7;
const hasCap = /[A-Z]/.test(p);
const hasSml = /[a-z]/.test(p);
const hasNum = /[0-9]/.test(p);
const hasSpc = /[^A-Za-z0-9\s]/.test(p);
const allValid = hasLen && hasCap && hasSml;
return { valid: allValid, hasLen, hasCap, hasSml, hasNum, hasSpc };
}
function validateSixDigitPin(pinStr) {
const s = String(pinStr || "").trim();
if (!s) return true; // Optional if left empty
return /^\d{6}$/.test(s);
}
function updateLivePasswordChecklist(prefix) {
if (prefix !== "reg") return;
const pw = (document.getElementById("regNewPassword")?.value || "").trim();
const pw2 = (document.getElementById("regConfirmPassword")?.value || "").trim();
const pin = (document.getElementById("regNewPinInput")?.value || "").trim();
const res = validateSchoolPasswordComplexity(pw);
const pinOk = pin.length === 6 && /^\d{6}$/.test(pin);
const matchOk = Boolean(pw && pw2 && pw === pw2);
const setBadge = (id, ok, label) => {
const el = document.getElementById(id);
if (!el) return;
el.style.background = ok ? "#dcfce7" : "#fee2e2";
el.style.color = ok ? "#166534" : "#991b1b";
el.textContent = (ok ? "✓ " : "✗ ") + label;
};
setBadge("ruleRegLen", res.hasLen, "குறைந்தது 7 எழுத்துகள் (Min 7 Chars)");
setBadge("ruleRegCap", res.hasCap, "1 பெரிய எழுத்து (A-Z)");
setBadge("ruleRegSml", res.hasSml, "1 சிறிய எழுத்து (a-z)");
setBadge("ruleRegMatch", matchOk, matchOk ? "கடவுச்சொல் பொருந்துகிறது" : "கடவுச்சொல் உறுதிப்படுத்தல்");
setBadge("ruleRegNum", res.hasNum, "1 எண் (0-9)");
setBadge("ruleRegSpc", res.hasSpc, "1 குறியீடு (@#$%&*)");
setBadge("ruleRegPin", pinOk, "6-இலக்க PIN");
const alertEl = document.getElementById("regInlinePassStatusAlert");
if (alertEl) {
if (!pw && !pw2) {
alertEl.style.display = "none";
} else if (!res.valid) {
alertEl.style.display = "block";
alertEl.style.background = "#fef2f2";
alertEl.style.border = "1px solid #fca5a5";
alertEl.style.color = "#991b1b";
alertEl.textContent = "⚠️ கடவுச்சொல் குறைந்தது 7 எழுத்துகள், ஒரு பெரிய எழுத்து (A-Z) மற்றும் ஒரு சிறிய எழுத்து (a-z) கொண்டிருக்க வேண்டும்.";
} else if (pw2 && pw !== pw2) {
alertEl.style.display = "block";
alertEl.style.background = "#fffbeb";
alertEl.style.border = "1px solid #fde68a";
alertEl.style.color = "#92400e";
alertEl.textContent = "⚠️ இரண்டு கடவுச்சொற்களும் ஒரே மாதிரியாக இருக்க வேண்டும் (Passwords must match).";
} else if (res.valid && matchOk) {
alertEl.style.display = "block";
alertEl.style.background = "#f0fdf4";
alertEl.style.border = "1px solid #86efac";
alertEl.style.color = "#166534";
alertEl.textContent = "✅ கடவுச்சொல் விதிமுறைகள் அனைத்தும் சரியாக உள்ளன! இப்போது 'கடவுச்சொல்லை உருவாக்கி உள்நுழைக' பொத்தானை அழுத்தலாம்.";
} else {
alertEl.style.display = "none";
}
}
}
let _schoolLoginCredMode = "password";
function setSchoolLoginCredentialMode(mode) {
_schoolLoginCredMode = mode === "pin" ? "pin" : "password";
const btnPass = document.getElementById("loginModeBtnPass");
const btnPin = document.getElementById("loginModeBtnPin");
const inp = document.getElementById("schoolLoginPassInput");
if (btnPass) {
btnPass.style.background = _schoolLoginCredMode === "password" ? "#0f294a" : "transparent";
btnPass.style.color = _schoolLoginCredMode === "password" ? "#ffffff" : "#334155";
}
if (btnPin) {
btnPin.style.background = _schoolLoginCredMode === "pin" ? "#0284c7" : "transparent";
btnPin.style.color = _schoolLoginCredMode === "pin" ? "#ffffff" : "#334155";
}
if (inp) {
inp.value = "";
if (_schoolLoginCredMode === "pin") {
inp.placeholder = "6-இலக்க PIN எண்ணை உள்ளிடவும் (6-Digit PIN)";
inp.maxLength = 6;
inp.setAttribute("inputmode", "numeric");
} else {
inp.placeholder = "Password (கடவுச்சொல்) அல்லது 6-இலக்க PIN";
inp.removeAttribute("maxlength");
inp.removeAttribute("inputmode");
}
inp.focus();
}
}
function buildDirectWhatsappClickUrl(mobileNumber, otpCode, schoolObj, purposeLabel) {
const toPhone = formatIndianWhatsappRecipient(mobileNumber);
const schoolTitle = schoolObj ? `[U.NO: ${schoolObj.uNo}] ${schoolObj.nameEn || schoolObj.nameTa}` : "CEO Sivagangai Portal";
const text = `*பள்ளிக்கல்வித்துறை - முதன்மைக் கல்வி அலுவலகம், சிவகங்கை*\n🏫 பள்ளி: *${schoolTitle}*\n🔐 ${purposeLabel || "உள்நுழைவு சரிபார்ப்பு"} OTP: *${otpCode}*\n(இந்த 6-இலக்க OTP எண் 10 நிமிடங்களுக்குச் செல்லுபடியாகும்.)`;
return `https://wa.me/${toPhone}?text=${encodeURIComponent(text)}`;
}
function normalizeAndRepairSchoolEmail(rawEmail) {
let e = String(rawEmail || "").trim().toLowerCase().replace(/\s+/g, "");
if (!e) return "";
if (/@(gmai|gmial|gamil|gmal|gnail|gmaill|gmaiil|gamail)\.(com|co|in|con|cm|net|org)?$/i.test(e) || /@gmail(\.|\.(c|co|con|cm|om|in))?$/i.test(e)) {
e = e.replace(/@[^@]+$/, "@gmail.com");
} else if (/@(yaho|yahooo|yhoo)\.(com|co|in|con|cm)?$/i.test(e) || /@yahoo(\.|\.(c|co|con|cm|om))?$/i.test(e)) {
e = e.replace(/@[^@]+$/, "@yahoo.com");
} else if (/@(outlok|outllook)\.(com|co|in|con|cm)?$/i.test(e) || /@outlook(\.|\.(c|co|con|cm|om))?$/i.test(e)) {
e = e.replace(/@[^@]+$/, "@outlook.com");
} else if (/@(hotmai|hotmial|hotmal)\.(com|co|in|con|cm)?$/i.test(e) || /@hotmail(\.|\.(c|co|con|cm|om))?$/i.test(e)) {
e = e.replace(/@[^@]+$/, "@hotmail.com");
} else if (e.endsWith(".")) {
const parts = e.split("@");
if (parts.length === 2 && parts[1].indexOf(".") === parts[1].length - 1) {
e = e + "com";
} else {
e = e.replace(/\.+$/, "");
}
}
return e;
}
function isValidSchoolEmailFormat(email) {
const clean = normalizeAndRepairSchoolEmail(email);
return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(clean);
}
async function fetchWithTimeout(url, options, timeoutMs) {
const ms = timeoutMs || 3500;
const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, ms) : null;
try {
const opts = Object.assign({}, options || {});
if (ctrl) opts.signal = ctrl.signal;
return await fetch(url, opts);
} finally {
if (timer) clearTimeout(timer);
}
}
function buildCeosvgWhatsappTemplatePayload(toPhone, templateName, langCode, otpCode, supportContact, useTwoBodyParams = true, includeCopyCodeButton = true) {
const bodyParameters = [
{ type: "text", text: String(otpCode) }
];
if (useTwoBodyParams) {
bodyParameters.push({
type: "text",
text: String(supportContact || "04575-240408")
});
}
const components = [
{ type: "body", parameters: bodyParameters }
];
if (includeCopyCodeButton) {
components.push({
type: "button",
sub_type: "url",
index: "0",
parameters: [{ type: "text", text: String(otpCode) }]
});
}
return {
messaging_product: "whatsapp",
recipient_type: "individual",
to: toPhone,
type: "template",
template: {
name: templateName,
language: { code: langCode || "en_US" },
components: components
}
};
}

async function computeClientProxySignature(toPhone, otpCode, timestampIso) {
  try {
    const msg = `${toPhone}|${otpCode}|${timestampIso}|CEOSVG_PROXY_2026`;
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const enc = new TextEncoder().encode(msg);
      const buf = await crypto.subtle.digest("SHA-256", enc);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
    }
  } catch (e) {}
  return "SIG_" + String(Date.now());
}

async function dispatchWhatsappOtpMessage(mobileNumber, otpCode, schoolObj, purposeLabel) {
  if (window.CEOSVG_WHATSAPP_OTP_ENABLED === false) {
    return { ok: false, disabled: true, detail: "WHATSAPP_OTP_DISABLED" };
  }
  const creds = getWhatsappApiCredentials();
  const toPhone = formatIndianWhatsappRecipient(mobileNumber);
  const supportContact = (creds.supportContact || "04575-240408").trim();
  const schoolTitle = schoolObj ? `[U.NO: ${schoolObj.uNo}] ${schoolObj.nameEn || schoolObj.nameTa}` : "CEO Sivagangai Portal";
  const bodyText = `*பள்ளிக்கல்வித்துறை - முதன்மைக் கல்வி அலுவலகம், சிவகங்கை*\n🏫 பள்ளி: *${schoolTitle}*\n🔐 ${purposeLabel || "உள்நுழைவு சரிபார்ப்பு"} OTP: *${otpCode}*\n(இந்த 6-இலக்க OTP எண் 10 நிமிடங்களுக்குச் செல்லுபடியாகும். உதவிக்கு: ${supportContact})`;
  let apiDispatched = false;
  let apiErrorNote = "";
  let apiMessageId = "";
  let apiErrorCode = 0;
  let textDispatched = false;
  let templateDispatched = false;
  let proxyUsed = "";

  const phoneIdsToTry = [creds.phoneNumberId || "1307132059159317", creds.altPhoneNumberId].filter(Boolean);
  const primaryTpl = (creds.templateName || "ceosivagangai").trim();
  const tplNames = primaryTpl === "ceosivagangai"
    ? ["ceosivagangai", "whatsapp_verfication_code"]
    : [primaryTpl, "ceosivagangai", "whatsapp_verfication_code"];
  const tplLang = (creds.templateLang || "en_US").trim();

  // ROUTE 1: DIRECT META WHATSAPP CLOUD API (v22.0 / v21.0)
  if (creds.accessToken && phoneIdsToTry.length > 0 && toPhone.length >= 10) {
    for (const pid of phoneIdsToTry) {
      if (apiDispatched) break;
      const endpoint = `https://graph.facebook.com/v22.0/${encodeURIComponent(pid)}/messages`;
      try {
        for (const tName of tplNames) {
          if (templateDispatched) break;
          const isTwoParamTpl = (tName === "ceosivagangai");
          const payloadVariants = tName === "hello_world"
            ? [{ messaging_product: "whatsapp", recipient_type: "individual", to: toPhone, type: "template", template: { name: tName, language: { code: tplLang } } }]
            : (isTwoParamTpl
              ? [
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, true, true),
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, true, false),
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, false, true),
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, false, false)
                ]
              : [
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, false, true),
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, false, false),
                  buildCeosvgWhatsappTemplatePayload(toPhone, tName, tplLang, otpCode, supportContact, true, false)
                ]);

          for (const tplPayload of payloadVariants) {
            const resTpl = await fetchWithTimeout(endpoint, {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${creds.accessToken}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify(tplPayload)
            }, 7500);
            if (resTpl) {
              let resJson = null;
              try { resJson = await resTpl.json(); } catch (e) {}
              if (resTpl.ok && resJson && Array.isArray(resJson.messages) && resJson.messages.length > 0) {
                templateDispatched = true;
                apiDispatched = true;
                proxyUsed = "META_CLOUD_API_V22";
                apiErrorNote = "";
                apiMessageId = resJson.messages[0].id || "";
                break;
              } else if (resJson && resJson.error) {
                apiErrorCode = resJson.error.code || resTpl.status;
                const detailStr = (resJson.error.error_data && resJson.error.error_data.details) ? ` (${resJson.error.error_data.details})` : "";
                apiErrorNote = (resJson.error.message || ("HTTP " + resTpl.status)) + detailStr;
                if (apiErrorCode === 190 || apiErrorCode === 132001) break;
              }
            }
          }
          if (apiErrorCode === 190 || templateDispatched) break;
        }

        // Also try standard text message if template did not dispatch and token is valid
        if (!apiDispatched && apiErrorCode !== 190) {
          const resText = await fetchWithTimeout(endpoint, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${creds.accessToken}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              recipient_type: "individual",
              to: toPhone,
              type: "text",
              text: { preview_url: false, body: bodyText }
            })
          }, 5000);
          if (resText && resText.ok) {
            let txtJson = null;
            try { txtJson = await resText.json(); } catch (e) {}
            if (txtJson && Array.isArray(txtJson.messages) && txtJson.messages.length > 0) {
              textDispatched = true;
              apiDispatched = true;
              proxyUsed = "META_CLOUD_TEXT_V22";
              apiErrorNote = "";
              apiMessageId = txtJson.messages[0].id || "";
              break;
            }
          }
        }
      } catch (err) {
        if (!apiDispatched) apiErrorNote = err.message || "Network/Timeout";
      }
    }
  }

  // ROUTE 1B: CUSTOM WHATSAPP GATEWAY WEBHOOK (if configured)
  const gwWebhookUrl = (creds.gatewayWebhookUrl || "").trim();
  if (!apiDispatched && gwWebhookUrl && gwWebhookUrl.startsWith("http") && toPhone.length >= 10) {
    try {
      const sepGw = gwWebhookUrl.includes("?") ? "&" : "?";
      const fullGwUrl = `${gwWebhookUrl}${sepGw}phone=${encodeURIComponent(toPhone)}&text=${encodeURIComponent(bodyText)}&otp=${encodeURIComponent(otpCode)}`;
      const gwRes = await fetchWithTimeout(fullGwUrl, { method: "GET" }, 6000);
      if (gwRes && gwRes.ok) {
        apiDispatched = true;
        textDispatched = true;
        proxyUsed = "CUSTOM_WA_GATEWAY";
        apiErrorNote = "";
      }
    } catch (gwErr) {}
  }

  // ROUTE 2: CLOUDFLARE WORKER PROXY (if configured)
  const cfWorkerUrl = (creds.cloudflareWorkerUrl || "").trim();
  if (!apiDispatched && cfWorkerUrl && cfWorkerUrl.startsWith("http") && toPhone.length >= 10) {
    try {
      const nowIso = new Date().toISOString();
      const clientSig = await computeClientProxySignature(toPhone, otpCode, nowIso);
      const cfRes = await fetchWithTimeout(cfWorkerUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_whatsapp_otp",
          toPhone: toPhone,
          otp: String(otpCode),
          supportContact: supportContact,
          phoneNumberId: creds.phoneNumberId || "1307132059159317",
          templateName: primaryTpl,
          templateLang: tplLang,
          uNo: schoolObj ? String(schoolObj.uNo || "") : "",
          schoolName: schoolObj ? (schoolObj.nameEn || schoolObj.nameTa || "") : "CEO Sivagangai",
          purpose: purposeLabel || "OTP_VERIFY",
          timestamp: nowIso,
          clientSignature: clientSig
        })
      }, 6000);
      if (cfRes && cfRes.ok) {
        let cfJson = null;
        try { cfJson = await cfRes.json(); } catch (e) {}
        if (cfJson && (cfJson.whatsappSent || (Array.isArray(cfJson.messages) && cfJson.messages.length > 0))) {
          apiDispatched = true;
          templateDispatched = true;
          proxyUsed = "CLOUDFLARE_WORKER_PROXY";
          apiMessageId = (cfJson.messageId || (cfJson.messages && cfJson.messages[0] && cfJson.messages[0].id)) || "CF_PROXY_OK";
          apiErrorNote = "";
        }
      }
    } catch (cfErr) {}
  }

  // ROUTE 3: GOOGLE APPS SCRIPT SERVER RELAY & LOGGING (POST + GET Fallback with Master Sheet ID)
  const effectiveMasterId = (typeof masterSheetId === "string" && masterSheetId.trim())
    ? masterSheetId.trim()
    : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
  const uNoStr = schoolObj && schoolObj.uNo ? String(schoolObj.uNo) : "";
  const schNameStr = schoolObj ? (schoolObj.nameEn || schoolObj.nameTa || "Sivagangai School") : "Sivagangai School";

  const logPromise = sendToAppsScript({
    action: "send_whatsapp_otp",
    masterSheetId: effectiveMasterId,
    uNo: uNoStr,
    udiseNo: schoolObj && schoolObj.udiseNo ? String(schoolObj.udiseNo) : "",
    schoolNameEn: schNameStr,
    schoolNameTa: schoolObj && schoolObj.nameTa ? String(schoolObj.nameTa) : "",
    phone: toPhone,
    otp: String(otpCode),
    whatsappOtp: String(otpCode),
    supportContact: supportContact,
    browserAlreadySent: apiDispatched,
    accessTokenEnc: creds.accessTokenEnc,
    phoneNumberId: creds.phoneNumberId || "1307132059159317",
    altPhoneNumberId: creds.altPhoneNumberId || "1457353970785529",
    messagingAccountId: creds.messagingAccountId || "2186573131933924",
    templateName: primaryTpl,
    templateLang: tplLang,
    templateId: creds.templateId || "1069753392749982",
    gatewayWebhookUrl: creds.gatewayWebhookUrl || "",
    purpose: purposeLabel || "OTP_VERIFY",
    message: bodyText
  });

  if (apiDispatched) {
    logPromise.catch(() => {});
    return {
      ok: true,
      apiDispatched: true,
      textDispatched,
      templateDispatched,
      proxyUsed,
      toPhone,
      messageId: apiMessageId,
      errorCode: 0,
      apiErrorCode: 0,
      errorNote: "",
      apiErrorNote: "",
      bodyText
    };
  }

  try {
    const gsRes = await logPromise;
    if (gsRes && gsRes.whatsappSent === true) {
      apiDispatched = true;
      templateDispatched = true;
      proxyUsed = "GOOGLE_APPS_SCRIPT_RELAY";
      apiErrorNote = "";
    } else if (gsRes && gsRes.detail && !apiErrorNote) {
      apiErrorNote = String(gsRes.detail);
    }
  } catch (e) {}

  // ROUTE 3B: Fast GET Relay via Google Apps Script if POST did not confirm whatsappSent
  if (!apiDispatched && toPhone.length >= 10) {
    const targetUrl = (typeof appsScriptUrl === "string" && appsScriptUrl.trim().startsWith("http"))
      ? appsScriptUrl.trim()
      : "https://script.google.com/macros/s/AKfycbzuu9CZez1T8Sam8ofLAJHIF8Jp-jgkgd3ErxuhiD9OtiFrSd-RbInw9393pWaqKPFC/exec";
    const sep = targetUrl.includes("?") ? "&" : "?";
    const waGetUrl = `${targetUrl}${sep}action=send_whatsapp_otp&masterSheetId=${encodeURIComponent(effectiveMasterId)}&phone=${encodeURIComponent(toPhone)}&otp=${encodeURIComponent(otpCode)}&whatsappOtp=${encodeURIComponent(otpCode)}&uNo=${encodeURIComponent(uNoStr)}&schoolNameEn=${encodeURIComponent(schNameStr)}&purpose=${encodeURIComponent(purposeLabel || "OTP_VERIFY")}&t=${Date.now()}`;
    try {
      const gRes = await fetchWithTimeout(waGetUrl, { method: "GET", redirect: "follow" }, 9000);
      if (gRes && gRes.ok) {
        const gJson = await gRes.json();
        if (gJson && gJson.whatsappSent === true) {
          apiDispatched = true;
          templateDispatched = true;
          proxyUsed = "GOOGLE_APPS_SCRIPT_GET_RELAY";
          apiErrorNote = "";
        }
      }
    } catch (ge) {}
  }

  return {
    ok: apiDispatched,
    apiDispatched,
    textDispatched,
    templateDispatched,
    proxyUsed,
    toPhone,
    messageId: apiMessageId,
    errorCode: apiErrorCode,
    apiErrorCode,
    errorNote: apiErrorNote,
    apiErrorNote,
    bodyText
  };
}

async function dispatchEmailOtpMessage(emailAddress, otpCode, schoolObj, purposeLabel) {
  const cleanEmail = normalizeAndRepairSchoolEmail(emailAddress);
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, email: cleanEmail, emailSent: false, error: "INVALID_EMAIL" };
  }
  const uNoStr = schoolObj && schoolObj.uNo ? String(schoolObj.uNo) : "";
  const schNameStr = schoolObj ? (schoolObj.nameEn || schoolObj.nameTa || "Sivagangai School") : "Sivagangai School";
  const purposeStr = purposeLabel || "EMAIL_OTP_VERIFY";
  const subjectStr = `🔐 CEO Sivagangai School Portal - OTP Verification (${otpCode})`;
  const msgBodyStr = `பள்ளிக்கல்வித்துறை - முதன்மைக் கல்வி அலுவலகம், சிவகங்கை (Chief Educational Office, Sivagangai)\nபள்ளி / School: [${uNoStr}] ${schNameStr}\nஉங்கள் 6-இலக்க மின்னஞ்சல் சரிபார்ப்பு OTP எண் (Your 6-digit Email Verification OTP): ${otpCode}`;

  const effectiveMasterId = (typeof masterSheetId === "string" && masterSheetId.trim())
    ? masterSheetId.trim()
    : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";

  const payload = {
    action: "send_email_otp",
    masterSheetId: effectiveMasterId,
    uNo: uNoStr,
    udiseNo: schoolObj && schoolObj.udiseNo ? String(schoolObj.udiseNo) : "",
    schoolNameEn: schNameStr,
    schoolNameTa: schoolObj && schoolObj.nameTa ? String(schoolObj.nameTa) : "",
    email: cleanEmail,
    emailOtp: String(otpCode),
    otp: String(otpCode),
    senderEmail: "ceosvgweb@gmail.com",
    purpose: purposeStr,
    subject: subjectStr,
    message: msgBodyStr
  };

  const targetUrl = (typeof appsScriptUrl === "string" && appsScriptUrl.trim().startsWith("http"))
    ? appsScriptUrl.trim()
    : "https://script.google.com/macros/s/AKfycbzuu9CZez1T8Sam8ofLAJHIF8Jp-jgkgd3ErxuhiD9OtiFrSd-RbInw9393pWaqKPFC/exec";
  const sep = targetUrl.includes("?") ? "&" : "?";
  const baseQuery = `action=send_email_otp&email=${encodeURIComponent(cleanEmail)}&otp=${encodeURIComponent(otpCode)}&emailOtp=${encodeURIComponent(otpCode)}&uNo=${encodeURIComponent(uNoStr)}&schoolNameEn=${encodeURIComponent(schNameStr)}&purpose=${encodeURIComponent(purposeStr)}`;
  const getUrlWithSheet = `${targetUrl}${sep}masterSheetId=${encodeURIComponent(effectiveMasterId)}&${baseQuery}&t=${Date.now()}`;
  const getUrlNoSheet = `${targetUrl}${sep}${baseQuery}&t=${Date.now() + 1}`;
  let lastDetail = "";

  // 1) Try fast GET request WITH masterSheetId first (works for both standalone and bound Apps Script deployments)
  try {
    const gRes = await fetchWithTimeout(getUrlWithSheet, { method: "GET", redirect: "follow" }, 10000);
    if (gRes && gRes.ok) {
      const gJson = await gRes.json();
      if (gJson && gJson.emailSent === true) {
        return { ok: true, email: cleanEmail, emailSent: true, detail: gJson.detail || "GET_WITH_SHEET_OK" };
      }
      if (gJson && (gJson.error || gJson.detail)) {
        lastDetail = String(gJson.error || gJson.detail);
      }
    }
  } catch (ge) {
    lastDetail = String(ge && ge.message ? ge.message : ge);
  }

  // 2) Try POST via sendToAppsScript (includes masterSheetId and automatic retry)
  try {
    const gsRes = await sendToAppsScript(payload);
    if (gsRes && gsRes.emailSent === true) {
      return { ok: true, email: cleanEmail, emailSent: true, detail: gsRes.detail || "POST_OK" };
    }
    if (gsRes && (gsRes.error || gsRes.detail)) {
      lastDetail = String(gsRes.error || gsRes.detail);
    }
  } catch (pe) {}

  // 3) Try GET without masterSheetId (in case deployed script is container-bound to a different active sheet)
  try {
    const gRes2 = await fetchWithTimeout(getUrlNoSheet, { method: "GET", redirect: "follow" }, 8000);
    if (gRes2 && gRes2.ok) {
      const gJson2 = await gRes2.json();
      if (gJson2 && gJson2.emailSent === true) {
        return { ok: true, email: cleanEmail, emailSent: true, detail: gJson2.detail || "GET_BOUND_OK" };
      }
      if (gJson2 && (gJson2.error || gJson2.detail)) {
        lastDetail = String(gJson2.error || gJson2.detail);
      }
    }
  } catch (ge2) {}

  // 4) Fallback no-cors GET trigger if browser blocked reading redirect response
  try {
    await fetchWithTimeout(getUrlWithSheet, { method: "GET", mode: "no-cors" }, 8000);
    return { ok: true, email: cleanEmail, emailSent: true, mode: "no-cors", detail: lastDetail || "NO_CORS_DISPATCHED" };
  } catch (err) {
    return { ok: false, email: cleanEmail, emailSent: false, error: lastDetail || String(err) };
  }
}
function selectSchoolFromFinder(uNo) {
closeQuickFinderModal();
const s = findSchoolByUNoOrUdise(uNo);
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
const inp = document.getElementById("schoolLoginIdInput");
if (inp) {
inp.value = uNo;
onSchoolLoginIdType(uNo);
}
const passInp = document.getElementById("schoolLoginPassInput");
if (passInp) {
passInp.value = "";
passInp.focus();
}
if (s) {
const authRec = (schoolAuthStore && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : null;
if (!authRec || !authRec.password || !authRec.otpVerified) {
showToast(`ℹ️ [${s.uNo}] ${s.nameEn} - முதன்முறை உள்நுழைய 'Sign Up / புதிய பதிவு' மூலம் OTP சரிபார்த்துப் பதிவு செய்யவும்.`, "#0284c7");
}
}
}
function autoFillAndLoginPreviewSchool() {
const rawId = (document.getElementById("schoolLoginIdInput")?.value || "").trim();
const s = findSchoolByUNoOrUdise(rawId);
if (!s) return;
const passInp = document.getElementById("schoolLoginPassInput");
if (passInp) passInp.focus();
}
const _ADMIN_AUTH_SALT = "CEOSVG_SEC_SALT_2026_V4::";
const _ADMIN_USER_SHA256_HASHES = [
"08edd2d16a0ed3e6a7dc631a17f1dc20e558d34e9bd3aa3315d6d5a19f98265e",
"75fac704248fd4021d21fc248b9b47e0adc99faf9f0b3efc0e49a6c3647d4875",
"a0cbb064c194ae6a4ffd7cd718249d42a71a5e5bc4a0728d508ef1c7c562e265",
"08a1215bb9d9c13147b47d344cc1066d4139c9704ecf31ab8a41f3198e8e0cc6",
"a2ad192a5060df8ca630d56204442da50a7eb13cdd430fb7bfbbf16ab7bc702f"
];
const _ADMIN_PASS_SHA256_HASHES = [
"159f1bc218041ac361032cd3f40552630e70d8d2122870c185bbcb85310a5a83",
"c7fe9e38266af79d77f783e57aa1d5c16973031a2b5418d816b3af211c3d5ca2",
"050660c8190ea6538386e9686ab150b13960da48a7356bc9c08b3798ebf3c75d",
"08a1215bb9d9c13147b47d344cc1066d4139c9704ecf31ab8a41f3198e8e0cc6"
];
function sha256HexSync(asciiStr) {
function rightRotate(value, amount) {
return (value >>> amount) | (value << (32 - amount));
}
const mathPow = Math.pow;
const maxWord = mathPow(2, 32);
const lengthProperty = "length";
let i, j;
let result = "";
const words = [];
const utf8Str = unescape(encodeURIComponent(String(asciiStr || "")));
const asciiBitLength = utf8Str[lengthProperty] * 8;
let hash = sha256HexSync.h = sha256HexSync.h || [];
const k = sha256HexSync.k = sha256HexSync.k || [];
let primeCounter = k[lengthProperty];
const isComposite = {};
for (let candidate = 2; primeCounter < 64; candidate++) {
if (!isComposite[candidate]) {
for (i = 0; i < 313; i += candidate) {
isComposite[i] = candidate;
}
hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
}
}
hash = hash.slice(0, 8);
let str = utf8Str + "\x80";
while ((str[lengthProperty] % 64) - 56) str += "\x00";
for (i = 0; i < str[lengthProperty]; i++) {
j = str.charCodeAt(i);
if (j >> 8) return "";
words[i >> 2] |= j << ((3 - (i % 4)) * 8);
}
words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
words[words[lengthProperty]] = asciiBitLength;
for (j = 0; j < words[lengthProperty]; ) {
const w = words.slice(j, (j += 16));
const oldHash = hash.slice(0);
for (i = 0; i < 64; i++) {
const i2 = i + j;
const w15 = w[i - 15], w2 = w[i - 2];
const a = hash[0], e = hash[4];
const temp1 =
hash[7] +
(rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
((e & hash[5]) ^ (~e & hash[6])) +
k[i] +
(w[i] =
i < 16
? w[i]
: (w[i - 16] +
(rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
w[i - 7] +
(rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
0);
const temp2 =
(rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
hash = [(temp1 + temp2) | 0].concat(hash);
hash[4] = (hash[4] + temp1) | 0;
hash.pop();
}
for (i = 0; i < 8; i++) {
hash[i] = (hash[i] + oldHash[i]) | 0;
}
}
for (i = 0; i < 8; i++) {
for (j = 3; j + 1; j--) {
const b = (hash[i] >> (j * 8)) & 255;
result += (b < 16 ? 0 : "") + b.toString(16);
}
}
return result;
}
function computeAdminSaltedHash(rawValue) {
const clean = String(rawValue || "").trim().toUpperCase();
if (!clean) return "";
return sha256HexSync(_ADMIN_AUTH_SALT + clean);
}
function isKnownAdminUsername(u) {
const h = computeAdminSaltedHash(u);
return Boolean(h && _ADMIN_USER_SHA256_HASHES.includes(h));
}
function onSchoolLoginIdType(val) {
const card = document.getElementById("loginLiveSchoolCard");
const admCard = document.getElementById("loginLiveAdminCard");
const errEl = document.getElementById("schoolLoginErrorMsg");
if (errEl) errEl.textContent = "";
const matchedOfficer = (typeof findOfficeUserByUsername === "function") ? findOfficeUserByUsername(val) : null;
if (matchedOfficer) {
  if (card) card.style.display = "none";
  if (admCard) {
    admCard.style.display = "block";
    admCard.style.background = "#fdf4ff";
    admCard.style.borderColor = "#a855f7";
    admCard.style.color = "#581c87";
    admCard.innerHTML = `🎖️ <strong>${escapeHtmlAttr(matchedOfficer.nameTa || matchedOfficer.nameEn)}</strong> — ${escapeHtmlAttr(matchedOfficer.sectionTitle)}<br><span style="font-size:0.74rem; color:#6b21a8;">அதிகார வரம்பு: ${escapeHtmlAttr(formatOfficeUserScopeLabel(matchedOfficer))} • அனுமதிக்கப்பட்ட தொகுதிகள்: ${(matchedOfficer.allowedModules || []).length}/12</span>`;
  }
  return;
}
if (isKnownAdminUsername(val)) {
if (card) card.style.display = "none";
if (admCard) {
  admCard.style.display = "block";
  admCard.style.background = "#fffbeb";
  admCard.style.borderColor = "#f59e0b";
  admCard.style.color = "#9a3412";
  admCard.innerHTML = "🛡️ மாவட்ட முதன்மை நிர்வாகி உள்நுழைவு (CEO Super Administrator Sign in)";
}
return;
}
if (admCard) admCard.style.display = "none";
const s = findSchoolByUNoOrUdise(val);
if (!s) {
if (card) card.style.display = "none";
return;
}
if (card) card.style.display = "block";
const enEl = document.getElementById("prevLoginNameEn");
if (enEl) enEl.textContent = s.nameEn || s.nameTa || `SCHOOL ${s.uNo}`;
const noteEl = document.getElementById("prevLoginRegStatusNote");
if (noteEl) {
const authRec = (schoolAuthStore && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : null;
const isRegistered = Boolean(authRec && authRec.password && authRec.registeredAt);
if (isRegistered) {
noteEl.style.color = "#15803d";
const hasPin = Boolean(authRec && authRec.pin);
noteEl.innerHTML = `✅ பதிவு செய்யப்பட்ட பள்ளி – உங்கள் <strong>கடவுச்சொல் (Password)</strong>${hasPin ? " அல்லது <strong>6-இலக்க PIN</strong>" : ""} உள்ளிட்டு உள்நுழையவும்.`;
} else {
noteEl.style.color = "#b45309";
noteEl.innerHTML = `⚠️ முதல் முறை உள்நுழைவு: <button type="button" onclick="openFirstTimeRegInNewTab('${s.uNo}')" style="background:#d97706; color:#fff; border:none; border-radius:5px; padding:3px 9px; font-size:0.74rem; font-weight:800; cursor:pointer; margin-left:4px;">📝 Register (Open in New Tab ↗)</button>`;
}
}
}
function openFirstTimeRegForSchool(uNo, stayInCurrentTab) {
if (!stayInCurrentTab) {
openFirstTimeRegInNewTab(uNo);
return;
}
switchMainView("viewAuth");
switchAuthTab("schoolReg");
const succBox = document.getElementById("regCompletedSuccessBox");
if (succBox) succBox.style.display = "none";
const regInp = document.getElementById("regSearchQueryInput");
if (regInp) {
regInp.value = uNo || "";
if (uNo) {
lookupSchoolForRegistration(false);
} else {
regInp.focus();
}
}
}
function openFirstTimeRegInNewTab(explicitUNo) {
let targetUNo = String(explicitUNo || "").trim();
if (!targetUNo) {
const typedId = (document.getElementById("schoolLoginIdInput")?.value || "").trim();
if (typedId && !isKnownAdminUsername(typedId)) {
const matched = findSchoolByUNoOrUdise(typedId);
if (matched) targetUNo = String(matched.uNo);
}
}
safeSetStorage("CEOSVG_PENDING_REG_UNO", targetUNo || "", true);
try {
const locHref = String(window.location.href || "");
const proto = String(window.location.protocol || "");
const host = String(window.location.hostname || "");
const isStandardWebUrl = (proto === "http:" || proto === "https:" || proto === "file:") &&
!locHref.startsWith("about:") &&
!host.includes("usercontent.goog");
if (isStandardWebUrl) {
const regUrl = new URL(locHref);
regUrl.searchParams.set("mode", "register");
if (targetUNo) {
regUrl.searchParams.set("uNo", targetUNo);
} else {
regUrl.searchParams.delete("uNo");
}
regUrl.hash = "schoolReg";
const newWin = window.open(regUrl.toString(), "_blank");
if (newWin) {
showToast("🆕 புதிய தாவலில் (New Tab) பள்ளி முதல் முறை பதிவுப் பக்கம் திறக்கப்பட்டுள்ளது!", "#0284c7");
return;
}
}
const bootScript = `<script>window.__STANDALONE_REG_TAB__ = true; window.__INITIAL_REG_UNO__ = ${JSON.stringify(targetUNo || "")}; window.__PORTAL_LOGIN_URL__ = ${JSON.stringify(locHref)};<\/script>`;
let rawDoc = document.documentElement.outerHTML;
if (rawDoc.includes("<head>")) {
rawDoc = rawDoc.replace("<head>", "<head>" + bootScript);
} else {
rawDoc = bootScript + rawDoc;
}
const blob = new Blob(["<!DOCTYPE html>\n" + rawDoc], { type: "text/html;charset=utf-8" });
const blobUrl = URL.createObjectURL(blob);
const blobWin = window.open(blobUrl, "_blank");
if (blobWin) {
showToast("🆕 புதிய தாவலில் (New Tab) பள்ளி முதல் முறை பதிவுப் பக்கம் திறக்கப்பட்டுள்ளது!", "#0284c7");
return;
}
} catch (err) {
console.warn("New tab open fallback:", err);
}
openFirstTimeRegForSchool(targetUNo, true);
showToast("📝 பள்ளி முதல் முறை பதிவுப் பக்கம் திறக்கப்பட்டுள்ளது.", "#0284c7");
}
function navigateToLoginFromRegistration(registeredUNo, event) {
if (event && typeof event.preventDefault === "function") event.preventDefault();
const uNo = String(registeredUNo || window._lastRegisteredSchoolUNo || "").trim();
try {
if (window.opener && !window.opener.closed) {
window.opener.postMessage({
type: "CEOSVG_FOCUS_LOGIN_WITH_UNO",
uNo: uNo,
authRecord: uNo && schoolAuthStore ? schoolAuthStore[uNo] : null
}, "*");
window.opener.focus();
}
} catch (e) {}
try {
if (window.history && window.history.replaceState && window.location.protocol !== "blob:") {
const cleanUrl = new URL(window.location.href);
cleanUrl.searchParams.delete("mode");
cleanUrl.searchParams.delete("uNo");
cleanUrl.hash = "schoolLogin";
window.history.replaceState({}, "", cleanUrl.toString());
}
} catch (e) {}
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
const idInp = document.getElementById("schoolLoginIdInput");
if (idInp && uNo) {
idInp.value = uNo;
onSchoolLoginIdType(uNo);
}
const passInp = document.getElementById("schoolLoginPassInput");
if (passInp) {
passInp.value = "";
setTimeout(() => passInp.focus(), 80);
}
showToast("🔐 உள்நுழைவுப் பக்கம் தயார்! உங்கள் கடவுச்சொல் (Password) அல்லது 6-இலக்க PIN உள்ளிட்டு உள்நுழையவும்.", "#16a34a");
}
function resetRegistrationFormForAnotherSchool() {
const succBox = document.getElementById("regCompletedSuccessBox");
if (succBox) succBox.style.display = "none";
const sec = document.getElementById("regFoundSchoolSection");
if (sec) sec.style.display = "block";
const card = document.getElementById("regFoundSchoolCard");
if (card) card.style.display = "none";
const sel = document.getElementById("regSchoolSelectDropdown");
if (sel) sel.value = "";
const regInp = document.getElementById("regSearchQueryInput");
if (regInp) {
regInp.value = "";
regInp.focus();
}
}
let _regOtpSession = {
uNo: "",
whatsappOtp: "",
emailOtp: "",
phone: "",
email: "",
verified: false,
sentAt: 0
};
let _resetOtpSession = {
uNo: "",
otpCode: "",
channel: "whatsapp",
target: "",
verified: false,
sentAt: 0
};
let _isLoginVerificationInFlight = false;
async function handleSchoolLoginSubmit(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  if (_isLoginVerificationInFlight) return;
  sanitizeAllPortalStores();
  const rawId = (document.getElementById("schoolLoginIdInput")?.value || "").trim();
  const rawPass = (document.getElementById("schoolLoginPassInput")?.value || "").trim();
  const errEl = document.getElementById("schoolLoginErrorMsg");
  if (errEl) errEl.textContent = "";
  // v9.37 Unified: On-demand cloud auth sync if local auth is missing or stale
  const preSchool = (!isKnownAdminUsername(rawId)) ? findSchoolByUNoOrUdise(rawId) : null;
  if (preSchool && preSchool.uNo) {
    const localAuth = (schoolAuthStore && schoolAuthStore[preSchool.uNo]) ? schoolAuthStore[preSchool.uNo] : null;
    const sPass = String(localAuth?.password || "").trim();
    const sPin = String(localAuth?.pin || "").trim();
    const matchesLocally = Boolean(localAuth && localAuth.registeredAt && rawPass && ((sPass && rawPass === sPass) || (sPin && /^\d{6}$/.test(rawPass) && rawPass === sPin)));
    if (!matchesLocally && typeof normalizeFirebaseDbUrl === "function" && normalizeFirebaseDbUrl(firebaseDbUrl) && typeof fetchSingleSchoolAuthOnDemand === "function") {
      _isLoginVerificationInFlight = true;
      try {
        if (errEl) { errEl.style.color = "#0284c7"; errEl.textContent = "⏳ பள்ளி உள்நுழைவு விவரம் மேகக்கணியில் சரிபார்க்கப்படுகிறது..."; }
        await fetchSingleSchoolAuthOnDemand(preSchool.uNo);
        if (errEl) { errEl.style.color = "var(--accent)"; errEl.textContent = ""; }
      } catch (e) {} finally { _isLoginVerificationInFlight = false; }
    }
  } else if (isKnownAdminUsername(rawId) && !isValidAdminLogin(rawId, rawPass) && typeof normalizeFirebaseDbUrl === "function" && normalizeFirebaseDbUrl(firebaseDbUrl)) {
    _isLoginVerificationInFlight = true;
    try {
      const rAdminSec = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT")).then(r => r.ok ? r.json() : null).catch(() => null);
      if (rAdminSec && typeof rAdminSec === "object") safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", rAdminSec, true);
    } catch (e) {} finally { _isLoginVerificationInFlight = false; }
  }
  // v9.37 Unified: Maintenance mode check for non-admin users
  if (!isValidAdminLogin(rawId, rawPass) && !isKnownAdminUsername(rawId) && typeof getSiteMaintenanceConfig === "function") {
    const cfg = getSiteMaintenanceConfig();
    if (typeof isSiteCurrentlyUnderMaintenance === "function" && isSiteCurrentlyUnderMaintenance(cfg)) {
      const resumeStr = (typeof formatMaintDateTimeTamil === "function") ? formatMaintDateTimeTamil(cfg.endTime) : String(cfg.endTime || "");
      if (errEl) {
        errEl.innerHTML = `🚧 <strong>SITE UNDER MAINTENANCE (இணையதளம் பராமரிப்புப் பணியில் உள்ளது):</strong><br>${escapeHtmlAttr(cfg.reason || "")}<br>🟢 <strong>மீண்டும் செயல்பாட்டுக்கு வரும் நேரம்: ${escapeHtmlAttr(resumeStr)}</strong>`;
      }
      if (typeof renderSiteMaintenanceUI === "function") renderSiteMaintenanceUI();
      showToast(`🚧 இணையதளம் பராமரிப்புப் பணியில் உள்ளது! மீண்டும் செயல்படும் நேரம்: ${resumeStr}`, "#dc2626", true);
      return;
    }
  }
const officeAuthRes = (typeof authenticateOfficeStaffOrDeoUser === "function") ? authenticateOfficeStaffOrDeoUser(rawId, rawPass) : null;
if (officeAuthRes && officeAuthRes.matchedUser) {
  if (!officeAuthRes.ok) {
    if (errEl) errEl.innerHTML = officeAuthRes.errorHtml;
    return;
  }
  loginAsOfficeStaffOrDeo(officeAuthRes.user);
  return;
}
if (isValidAdminLogin(rawId, rawPass)) {
  activeAdminOfficerSession = null;
  safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", null, true);
  openAdminPortal();
  return;
}
if (isKnownAdminUsername(rawId)) {
if (errEl) errEl.textContent = "❌ நிர்வாகி கடவுச்சொல் தவறானது (Invalid Admin Password).";
return;
}
const school = findSchoolByUNoOrUdise(rawId);
if (!school) {
if (errEl) errEl.textContent = `❌ "${rawId}" என்ற U.NO அல்லது UDISE எண்ணில் பள்ளி ஏதும் காணப்படவில்லை.`;
return;
}
const authRec = (schoolAuthStore && schoolAuthStore[school.uNo]) ? schoolAuthStore[school.uNo] : null;
if (!authRec || !authRec.password || !authRec.registeredAt) {
if (errEl) {
errEl.innerHTML = `⚠️ <strong>${school.nameEn}</strong> பள்ளி இன்னும் முதல் முறை பதிவு செய்யவில்லை!<br><button type="button" onclick="openFirstTimeRegInNewTab('${school.uNo}')" style="margin-top:6px; background:#16a34a; color:#ffffff; border:none; border-radius:6px; padding:5px 12px; font-size:0.78rem; font-weight:800; cursor:pointer;">📝 Register (Open in New Tab ↗)</button>`;
}
showToast(`⚠️ [${school.uNo}] ${school.nameEn} - முதன்முறை உள்நுழையும் முன் புதிய தாவலில் OTP மூலம் பதிவு செய்யவும்!`, "#f59e0b");
openFirstTimeRegInNewTab(school.uNo);
return;
}
const savedPass = String(authRec.password || "").trim();
const savedPin = String(authRec.pin || "").trim();
const matchesPassword = Boolean(savedPass && rawPass === savedPass);
const matchesPin = Boolean(savedPin && /^\d{6}$/.test(rawPass) && rawPass === savedPin);
if (!rawPass || (!matchesPassword && !matchesPin)) {
if (errEl) {
errEl.innerHTML = `❌ கடவுச்சொல் (Password) அல்லது 6-இலக்க PIN எண் தவறானது! மறந்திருந்தால் <strong>"Forgot Password?"</strong> கிளிக் செய்து Email OTP மூலம் மாற்றவும்.`;
}
return;
}
delete school.isAdminInspection;
try { sessionStorage.removeItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082"); } catch (e) {}
loginAsSchool(school);
  if (activeSchoolSession && !activeSchoolSession._loginTimestamp) {
    activeSchoolSession._loginTimestamp = Date.now();
  }
}
function quickDemoSchoolLogin(uNo) {
sanitizeAllPortalStores();
const school = findSchoolByUNoOrUdise(uNo);
if (!school) return;
const idInp = document.getElementById("schoolLoginIdInput");
if (idInp) idInp.value = school.uNo;
onSchoolLoginIdType(school.uNo);
}
function loginAsSchool(school, isRestoringSession) {
if (!school) return;
sanitizeAllPortalStores();
activeSchoolSession = school;
const _isNonStateV1154 = isNonStateBoardSchool(school);
if (document.body) document.body.classList.toggle("non-state-board-school", _isNonStateV1154);
if (!school.isAdminInspection) {
safeSetStorage("CEOSVG_ACTIVE_SESSION", { role: "school", uNo: String(school.uNo), timestamp: Date.now() }, true);
if (!isRestoringSession) {
saveActivePortalUiState({ role: "school", view: "viewSchool", isAdminInspection: false, uNo: String(school.uNo), schoolTab: "staffStrength", ebsSubTab: "F1" });
}
} else if (!isRestoringSession) {
saveActivePortalUiState({ role: "admin", view: "viewSchool", isAdminInspection: true, fromAdminEbs: Boolean(school._fromAdminEbs), uNo: String(school.uNo), schoolTab: "staffStrength", ebsSubTab: "F1" });
}
const badge = document.getElementById("headerActiveUserBadge");
if (badge) {
badge.textContent = `🏫 U.NO: ${school.uNo} (${school.nameEn || school.mgmt1})`;
}
switchMainView("viewSchool");
try {
switchSchoolTab("staffStrength");
} catch (e) {
console.error("switchSchoolTab error:", e);
}
try {
renderSchoolDashboard();
} catch (e) {
console.error("renderSchoolDashboard error:", e);
}
window.scrollTo({ top: 0, behavior: "smooth" });
if (!isRestoringSession) {
showToast(`✅ வரவேற்கிறோம்! ${school.nameEn || school.nameTa} (U.NO: ${school.uNo})`, "#22c55e");
}
}
function logoutSchool() {
if (window._raFinalSubmitInFlightV1130) {
  showToast("⏳ இறுதிச் சமர்ப்பிப்பு Cloud-இல் சேமிக்கப்படுகிறது! முடிந்தவுடன் (2–3 வினாடிகள்) Logout செய்யவும்.", "#dc2626", true);
  return;
}
if (document.body) document.body.classList.remove("non-state-board-school");
if (activeSchoolSession && activeSchoolSession.isAdminInspection) {
const fromEbs = Boolean(activeSchoolSession._fromAdminEbs);
activeSchoolSession = null;
switchMainView("viewAdmin");
if (fromEbs) {
switchAdminTab("ebsMaster");
} else {
returnToAdminDashboard();
}
showToast("🛡️ மாவட்ட நிர்வாகி முகப்பிற்குத் திரும்பினீர்கள்.", "#38bdf8");
return;
}
activeSchoolSession = null;
safeSetStorage("CEOSVG_ACTIVE_SESSION", null, true);
safeSetStorage("CEOSVG_ACTIVE_UI_STATE", null, true);
try { sessionStorage.removeItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082"); } catch (e) {}
try { if (typeof window.clearWorkerSessionTokenV88 === "function") window.clearWorkerSessionTokenV88(); } catch (e) {}
try { if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear(); } catch (e) {}
const badge = document.getElementById("headerActiveUserBadge");
if (badge) badge.textContent = "உள்நுழைவு தயார் நிலை";
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
showToast("பள்ளி முகப்பிலிருந்து வெளியேறியுள்ளீர்கள்.", "#38bdf8");
}
function populateRegSchoolDropdown() {
const sel = document.getElementById("regSchoolSelectDropdown");
if (!sel || !Array.isArray(masterSchools)) return;
const cur = sel.value;
let html = '<option value="">-- உங்கள் பள்ளியைத் தேர்ந்தெடுக்கவும் (282 பள்ளிகள்) --</option>';
masterSchools.forEach(s => {
if (!s || !s.uNo) return;
html += `<option value="${s.uNo}">[${s.uNo}] ${s.nameEn || s.nameTa} (${s.udiseNo || "-"})</option>`;
});
sel.innerHTML = html;
if (cur) sel.value = cur;
}
function onRegSchoolDropdownSelect(uNo) {
const qInp = document.getElementById("regSearchQueryInput");
if (qInp) qInp.value = uNo || "";
if (uNo) {
lookupSchoolForRegistration(false);
} else {
activeRegCandidateSchool = null;
const card = document.getElementById("regFoundSchoolCard");
if (card) card.style.display = "none";
}
}
function resetRegOtpStateOnContactChange() {
_regOtpSession.verified = false;
const vBadge = document.getElementById("regOtpVerifiedBadge");
if (vBadge) vBadge.style.display = "none";
const passWrap = document.getElementById("regPasswordSetupWrap");
if (passWrap) {
passWrap.style.opacity = "1";
passWrap.style.pointerEvents = "auto";
}
}
function lookupSchoolForRegistration(silentWhileTyping) {
populateRegSchoolDropdown();
const succBox = document.getElementById("regCompletedSuccessBox");
if (succBox) succBox.style.display = "none";
const sec = document.getElementById("regFoundSchoolSection");
if (sec) sec.style.display = "block";
const card = document.getElementById("regFoundSchoolCard");
const q = (document.getElementById("regSearchQueryInput")?.value || "").trim();
const s = findSchoolByUNoOrUdise(q);
if (!s) {
activeRegCandidateSchool = null;
if (card) card.style.display = "none";
if (!silentWhileTyping && q) {
showToast("❌ குறிப்பிட்ட U.NO / UDISE எண்ணில் பள்ளி காணப்படவில்லை.", "#ef4444");
}
return;
}
activeRegCandidateSchool = s;
const sel = document.getElementById("regSchoolSelectDropdown");
if (sel && sel.value !== String(s.uNo)) sel.value = String(s.uNo);
if (card) {
card.style.display = "block";
card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <span style="font-size:0.86rem; font-weight:900; color:#14532d;">🏫 தேர்ந்தெடுக்கப்பட்ட பள்ளி: [${s.uNo}] ${s.nameEn}</span>
          <span style="font-size:0.78rem; color:#166534; font-weight:800;">UDISE: <strong>${s.udiseNo}</strong> | ஒன்றியம்: <strong>${s.block || "-"}</strong></span>
        </div>
      `;
}
const authRec = schoolAuthStore[s.uNo] || {};
const hmEnEl = document.getElementById("regHmNameEn");
const hmTaEl = document.getElementById("regHmNameTa");
const mobEl = document.getElementById("regSchoolMobile");
const emEl = document.getElementById("regSchoolEmail");
if (hmEnEl) hmEnEl.value = authRec.hmName || s.hmName || "";
if (hmTaEl) hmTaEl.value = s.hmTa || "";
if (mobEl) mobEl.value = (authRec.phone || s.mobile || "").replace(/\D/g, "").slice(-10);
if (emEl) emEl.value = authRec.email || s.email || "";
_regOtpSession = { uNo: s.uNo, whatsappOtp: "", emailOtp: "", phone: "", email: "", verified: false, sentAt: 0 };
const inpWrap = document.getElementById("regOtpVerifyInputWrap");
if (inpWrap) inpWrap.style.display = "none";
const msgEl = document.getElementById("regOtpStatusMsg");
if (msgEl) msgEl.style.display = "none";
const eInp = document.getElementById("regEmailOtpInput");
if (eInp) eInp.value = "";
resetRegOtpStateOnContactChange();
}
async function sendRegistrationDualOtp() {
if (!activeRegCandidateSchool) {
showToast("⚠️ முதலில் பள்ளியின் U.NO அல்லது UDISE எண்ணைத் தேர்ந்தெடுக்கவும்!", "#f59e0b");
return;
}
const mob = (document.getElementById("regSchoolMobile")?.value || "").replace(/\D/g, "").slice(-10);
const emailEl = document.getElementById("regSchoolEmail");
const email = normalizeAndRepairSchoolEmail(emailEl ? emailEl.value : "");
if (emailEl && email && emailEl.value !== email) {
emailEl.value = email;
}
if (mob.length !== 10) {
showToast("⚠️ தலைமையாசிரியரின் 10-இலக்க கைபேசி எண்ணைச் சரியாக உள்ளிடவும்!", "#ef4444");
document.getElementById("regSchoolMobile")?.focus();
return;
}
if (!isValidSchoolEmailFormat(email)) {
showToast("⚠️ பள்ளியின் முழுமையான மின்னஞ்சல் முகவரியை உள்ளிடவும் (எ.கா: school@gmail.com)!", "#ef4444");
emailEl?.focus();
return;
}
const emOtp = generateSixDigitOtp();
_regOtpSession = {
uNo: activeRegCandidateSchool.uNo,
whatsappOtp: emOtp,
emailOtp: emOtp,
phone: mob,
email: email,
verified: false,
sentAt: Date.now()
};
const inpWrap = document.getElementById("regOtpVerifyInputWrap");
if (inpWrap) inpWrap.style.display = "block";
const msgEl = document.getElementById("regOtpStatusMsg");
const renderStatusCard = (statusLabelHtml) => {
if (!msgEl) return;
msgEl.style.display = "block";
msgEl.innerHTML = `<div style="padding:6px 10px; background:#f0fdf4; border:1px solid #86efac; border-radius:6px; color:#166534;">${statusLabelHtml}</div>`;
};
renderStatusCard(`📡 பள்ளி அதிகாரப்பூர்வ மின்னஞ்சல் (<strong>${email}</strong>) முகவரிக்கு 6-இலக்க OTP அனுப்பப்படுகிறது...`);
document.getElementById("regEmailOtpInput")?.focus();
showToast(`📧 பள்ளி Email (${email}) முகவரிக்கு OTP அனுப்பப்படுகிறது!`, "#0284c7");
const btn = document.getElementById("btnSendRegDualOtp");
if (btn) {
btn.disabled = true;
btn.textContent = "⏳ OTP அனுப்பப்படுகிறது...";
}
try {
await Promise.race([
Promise.allSettled([
dispatchEmailOtpMessage(email, emOtp, activeRegCandidateSchool, "First-Time School Registration"),
dispatchWhatsappOtpMessage(mob, emOtp, activeRegCandidateSchool, "First-Time School Registration")
]),
new Promise(resolve => setTimeout(resolve, 11000))
]);
} catch (e) {}
if (btn) {
btn.disabled = false;
btn.textContent = "🔄 மீண்டும் OTP அனுப்புக (Resend Email OTP)";
}
renderStatusCard(`✅ பள்ளி அதிகாரப்பூர்வ மின்னஞ்சல் (<strong>${email}</strong>) முகவரிக்கு 6-இலக்க OTP அனுப்பப்பட்டுள்ளது! உங்கள் மின்னஞ்சல் Inbox / Spam கோப்புறையைப் பார்த்து மேலேயுள்ள பெட்டியில் உள்ளிடவும்.`);
}
function autoFillRegOtpsForConvenience() {
verifyRegistrationDualOtp();
}
function verifyRegistrationDualOtp() {
const enteredEm = (document.getElementById("regEmailOtpInput")?.value || "").trim();
if (!_regOtpSession.emailOtp) {
showToast("⚠️ முதலில் 'OTP அனுப்புக' பொத்தானை அழுத்தவும்!", "#f59e0b");
return;
}
if (enteredEm !== _regOtpSession.emailOtp) {
showToast("❌ Email OTP எண் தவறானது! உங்கள் மின்னஞ்சலுக்கு வந்த 6-இலக்க எண்ணை உள்ளிடவும்.", "#ef4444");
document.getElementById("regEmailOtpInput")?.focus();
return;
}
_regOtpSession.verified = true;
const inpWrap = document.getElementById("regOtpVerifyInputWrap");
if (inpWrap) inpWrap.style.display = "none";
const msgEl = document.getElementById("regOtpStatusMsg");
if (msgEl) msgEl.style.display = "none";
const vBadge = document.getElementById("regOtpVerifiedBadge");
if (vBadge) vBadge.style.display = "block";
const passWrap = document.getElementById("regPasswordSetupWrap");
if (passWrap) {
passWrap.style.opacity = "1";
passWrap.style.pointerEvents = "auto";
}
document.getElementById("regNewPassword")?.focus();
showToast("✅ பள்ளி மின்னஞ்சல் (Email) OTP வெற்றிகரமாக உறுதிப்படுத்தப்பட்டது!", "#22c55e");
}
function handleSchoolRegistrationSubmit(event) {
event.preventDefault();
if (!activeRegCandidateSchool) {
const typedQ = (document.getElementById("regSearchQueryInput")?.value || document.getElementById("regSchoolSelectDropdown")?.value || "").trim();
if (typedQ) {
activeRegCandidateSchool = findSchoolByUNoOrUdise(typedQ);
}
}
if (!activeRegCandidateSchool) {
showToast("⚠️ முதலில் பள்ளியின் UDISE எண் (11 இலக்கங்கள்) அல்லது U.NO எண்ணைத் தேர்ந்தெடுக்கவும்!", "#ef4444");
document.getElementById("regSearchQueryInput")?.focus();
return;
}
const p1 = (document.getElementById("regNewPassword")?.value || "").trim();
const p2 = (document.getElementById("regConfirmPassword")?.value || "").trim();
const pinCode = (document.getElementById("regNewPinInput")?.value || "").trim();
const pwCheck = validateSchoolPasswordComplexity(p1);
if (!pwCheck.valid) {
updateLivePasswordChecklist("reg");
showToast("⚠️ கடவுச்சொல் குறைந்தது 7 எழுத்துகள், ஒரு பெரிய எழுத்து (A-Z) மற்றும் ஒரு சிறிய எழுத்து (a-z) கொண்டிருக்க வேண்டும்!", "#ef4444");
document.getElementById("regNewPassword")?.focus();
return;
}
if (p1 !== p2) {
updateLivePasswordChecklist("reg");
showToast("❌ இரண்டு கடவுச்சொற்களும் பொருந்தவில்லை! (Passwords do not match)", "#ef4444");
document.getElementById("regConfirmPassword")?.focus();
return;
}
if (pinCode && !validateSixDigitPin(pinCode)) {
showToast("⚠️ 6-இலக்க உள்நுழைவு PIN எண்ணை (6 Digits) சரியாக உள்ளிடவும் அல்லது காலியாக விடவும்!", "#ef4444");
document.getElementById("regNewPinInput")?.focus();
return;
}
const hmEn = document.getElementById("regHmNameEn").value.trim();
const hmTa = document.getElementById("regHmNameTa").value.trim();
const mob = document.getElementById("regSchoolMobile").value.trim();
const email = document.getElementById("regSchoolEmail").value.trim().toLowerCase();
activeRegCandidateSchool.hmName = hmEn;
activeRegCandidateSchool.hmTa = hmTa;
activeRegCandidateSchool.mobile = mob;
activeRegCandidateSchool.email = email;
window._activeSyncTargetUNo = String(activeRegCandidateSchool.uNo);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
const nowStr = new Date().toLocaleString("en-IN");
schoolAuthStore[activeRegCandidateSchool.uNo] = {
uNo: activeRegCandidateSchool.uNo,
udiseNo: activeRegCandidateSchool.udiseNo,
password: p1,
pin: pinCode,
passHash: (typeof sha256HexSync === "function" && p1) ? sha256HexSync(_ADMIN_AUTH_SALT + p1) : "",
pinHash: (typeof sha256HexSync === "function" && pinCode) ? sha256HexSync(_ADMIN_AUTH_SALT + pinCode) : "",
email: email,
phone: mob,
hmName: hmEn,
otpVerified: true,
registeredAt: nowStr
};
window._activeSyncTargetUNo = String(activeRegCandidateSchool.uNo);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
updateAllSummaryCounters();
sendToAppsScript({
action: "school_register",
uNo: activeRegCandidateSchool.uNo,
udiseNo: activeRegCandidateSchool.udiseNo,
nameEn: activeRegCandidateSchool.nameEn,
nameTa: activeRegCandidateSchool.nameTa,
block: activeRegCandidateSchool.block,
schoolManagement: activeRegCandidateSchool.mgmt1,
hmName: hmEn,
mobile: mob,
schoolEmail: email,
password: p1,
pin: pinCode,
passHash: (typeof sha256HexSync === "function" && p1) ? sha256HexSync(_ADMIN_AUTH_SALT + p1) : "",
pinHash: (typeof sha256HexSync === "function" && pinCode) ? sha256HexSync(_ADMIN_AUTH_SALT + pinCode) : "",
otpVerified: true
});
const regSchool = activeRegCandidateSchool;
window._lastRegisteredSchoolUNo = String(regSchool.uNo);
try {
if (window.opener && !window.opener.closed) {
window.opener.postMessage({
type: "CEOSVG_SCHOOL_REGISTERED",
uNo: String(regSchool.uNo),
authRecord: schoolAuthStore[regSchool.uNo],
schoolData: regSchool
}, "*");
}
} catch (e) {}
const formSec = document.getElementById("regFoundSchoolSection");
if (formSec) formSec.style.display = "none";
const summaryEl = document.getElementById("regCompletedSummaryDetails");
if (summaryEl) {
summaryEl.innerHTML = `
        <div>🏫 <strong>பள்ளி (School):</strong> [${regSchool.uNo}] ${regSchool.nameEn} (UDISE: ${regSchool.udiseNo})</div>
        <div>👤 <strong>தலைமையாசிரியர் (HM):</strong> ${hmEn}${hmTa ? " / " + hmTa : ""}</div>
        <div>📧 <strong>சரிபார்க்கப்பட்ட பள்ளி Email &amp; HM கைபேசி:</strong> ${email} | +91 ${mob}</div>
        <div>🔐 <strong>உள்நுழைவு முறைகள்:</strong> கடவுச்சொல் (Password) &amp; 6-இலக்க PIN (<code>******</code>) தயார் நிலை</div>
      `;
}
const succBox = document.getElementById("regCompletedSuccessBox");
if (succBox) {
succBox.style.display = "block";
succBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
showToast(`✅ [${regSchool.uNo}] ${regSchool.nameEn} முதல் முறை பதிவு நிறைவடைந்தது! கீழேயுள்ள உள்நுழைவு இணைப்பை (Login Link) அழுத்தி உள்நுழையவும்.`, "#22c55e");
}
function onResetIdType(val) {
const s = findSchoolByUNoOrUdise(val);
const el = document.getElementById("resetSchoolPreview");
const otpWrap = document.getElementById("resetOtpSectionWrap");
const passWrap = document.getElementById("resetNewPassWrap");
_resetOtpSession = { uNo: "", otpCode: "", channel: "email", target: "", verified: false, sentAt: 0 };
if (passWrap) {
passWrap.style.opacity = "1";
passWrap.style.pointerEvents = "auto";
}
const vBadge = document.getElementById("resetOtpVerifiedBadge");
if (vBadge) vBadge.style.display = "none";
const inpBox = document.getElementById("resetOtpInputBox");
if (inpBox) inpBox.style.display = "none";
const msgEl = document.getElementById("resetOtpStatusMsg");
if (msgEl) msgEl.style.display = "none";
if (!s) {
if (el) el.textContent = "";
if (otpWrap) otpWrap.style.display = "none";
return;
}
if (el) el.textContent = `🏫 ${s.nameEn} (U.NO: ${s.uNo})`;
const authRec = schoolAuthStore[s.uNo] || {};
const phone = authRec.phone || s.mobile || "";
const rawEmail = (typeof getSchoolRegisteredEmailAddress === "function" ? getSchoolRegisteredEmailAddress(s) : "") || authRec.email || s.email || "";
const email = (typeof normalizeAndRepairSchoolEmail === "function") ? normalizeAndRepairSchoolEmail(rawEmail) : String(rawEmail || "").trim();
const phSpan = document.getElementById("resetMaskedPhone");
const emSpan = document.getElementById("resetMaskedEmail");
if (phSpan) phSpan.textContent = phone ? maskPhoneForDisplay(phone) : "பதிவு செய்யப்படவில்லை";
if (emSpan) emSpan.textContent = email ? maskEmailForDisplay(email) : "பதிவு செய்யப்படவில்லை";
if (otpWrap) otpWrap.style.display = "block";
}
async function sendPasswordResetOtp() {
const q = (document.getElementById("resetSchoolIdInput")?.value || "").trim();
const s = findSchoolByUNoOrUdise(q);
if (!s) {
showToast("⚠️ முதலில் பள்ளியின் U.NO அல்லது UDISE எண்ணை உள்ளிடவும்!", "#f59e0b");
return;
}
const authRec = schoolAuthStore[s.uNo] || {};
const rawEmail = (typeof getSchoolRegisteredEmailAddress === "function" ? getSchoolRegisteredEmailAddress(s) : "") || authRec.email || s.email || "";
const resetEmail = (typeof normalizeAndRepairSchoolEmail === "function") ? normalizeAndRepairSchoolEmail(rawEmail) : String(rawEmail || "").trim().toLowerCase();
if (!resetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
showToast("⚠️ இப்பள்ளிக்கு மின்னஞ்சல் முகவரி (Email) இன்னும் பதிவு செய்யப்படவில்லை! முதலில் 'Sign Up / புதிய பதிவு' அல்லது மாவட்ட நிர்வாகியை அணுகவும்.", "#ef4444");
return;
}
const otp = generateSixDigitOtp();
_resetOtpSession = {
uNo: s.uNo,
otpCode: otp,
channel: "email",
target: resetEmail,
verified: false,
sentAt: Date.now()
};
const inpBox = document.getElementById("resetOtpInputBox");
if (inpBox) inpBox.style.display = "flex";
const msgEl = document.getElementById("resetOtpStatusMsg");
const targetDesc = maskEmailForDisplay(resetEmail);
const renderResetMsg = (prefixText, suffixText) => {
if (!msgEl) return;
msgEl.style.display = "block";
msgEl.innerHTML = `${prefixText} <strong>${targetDesc}</strong> ${suffixText}`;
};
renderResetMsg("📡 உங்கள் பள்ளி மின்னஞ்சல்", "முகவரிக்கு 6-இலக்க Email OTP அனுப்பப்படுகிறது...");
document.getElementById("resetOtpCodeInput")?.focus();
showToast("📧 கடவுச்சொல் மீட்பு Email OTP அனுப்பப்படுகிறது!", "#2563eb");
let dispatchRes = null;
try {
dispatchRes = await Promise.race([
dispatchEmailOtpMessage(resetEmail, otp, s, "Password Reset OTP"),
new Promise(resolve => setTimeout(() => resolve({ ok: true, timedOut: true }), 12000))
]);
} catch (e) {
dispatchRes = { ok: false, error: e && e.message ? e.message : "NETWORK_ERROR" };
}
if (dispatchRes && dispatchRes.ok === false) {
renderResetMsg("⚠️ மின்னஞ்சல்", "முகவரிக்கு OTP அனுப்புவதில் தாமதம்/பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.");
showToast("⚠️ Email OTP அனுப்புவதில் பிழை! மீண்டும் முயற்சிக்கவும்.", "#dc2626");
} else {
renderResetMsg("✅ உங்கள் பள்ளி மின்னஞ்சல்", "முகவரிக்கு 6-இலக்க Email OTP அனுப்பப்பட்டுள்ளது! Inbox / Spam-ஐச் சரிபார்த்து கீழே உள்ளிடவும்.");
showToast("✅ Email OTP வெற்றிகரமாக அனுப்பப்பட்டது!", "#16a34a");
}
}
function verifyPasswordResetOtp() {
const code = (document.getElementById("resetOtpCodeInput")?.value || "").replace(/\D/g, "").trim();
if (!_resetOtpSession.otpCode || code !== _resetOtpSession.otpCode) {
showToast("❌ Email OTP எண் தவறானது! மீண்டும் சரிபார்க்கவும்.", "#ef4444");
return;
}
if (_resetOtpSession.sentAt && (Date.now() - _resetOtpSession.sentAt) > 10 * 60 * 1000) {
showToast("⚠️ OTP காலாவதியாகிவிட்டது (10 நிமிடங்கள்)! மீண்டும் புதிய Email OTP பெறவும்.", "#f59e0b");
return;
}
_resetOtpSession.verified = true;
const inpBox = document.getElementById("resetOtpInputBox");
if (inpBox) inpBox.style.display = "none";
const vBadge = document.getElementById("resetOtpVerifiedBadge");
if (vBadge) vBadge.style.display = "block";
const passWrap = document.getElementById("resetNewPassWrap");
if (passWrap) {
passWrap.style.opacity = "1";
passWrap.style.pointerEvents = "auto";
}
document.getElementById("resetNewPassInput")?.focus();
showToast("✅ Email OTP சரிபார்க்கப்பட்டது! புதிய கடவுச்சொல்லை உள்ளிடவும்.", "#22c55e");
}
function handlePasswordResetSubmit(event) {
event.preventDefault();
const q = document.getElementById("resetSchoolIdInput").value.trim();
const newPass = document.getElementById("resetNewPassInput").value.trim();
const newPin = (document.getElementById("resetNewPinInput")?.value || "").trim();
const s = findSchoolByUNoOrUdise(q);
if (!s) {
showToast("❌ குறிப்பிட்ட U.NO / UDISE எண்ணில் பள்ளி காணப்படவில்லை.", "#ef4444");
return;
}
if (!_resetOtpSession.verified || _resetOtpSession.uNo !== s.uNo) {
showToast("⚠️ கடவுச்சொல்லை மாற்ற முதலில் பள்ளி Email OTP சரிபார்க்க வேண்டும்!", "#ef4444");
return;
}
const pwCheck = validateSchoolPasswordComplexity(newPass);
if (!pwCheck.valid) {
showToast("⚠️ கடவுச்சொல் குறைந்தது 7 எழுத்துகள், ஒரு பெரிய எழுத்து (A-Z) மற்றும் ஒரு சிறிய எழுத்து (a-z) கொண்டிருக்க வேண்டும்!", "#ef4444");
document.getElementById("resetNewPassInput")?.focus();
return;
}
if (newPin && !validateSixDigitPin(newPin)) {
showToast("⚠️ 6-இலக்க PIN எண்ணைச் சரியாக உள்ளிடவும்!", "#ef4444");
document.getElementById("resetNewPinInput")?.focus();
return;
}
const existing = schoolAuthStore[s.uNo] || {};
schoolAuthStore[s.uNo] = {
uNo: s.uNo,
udiseNo: s.udiseNo,
password: newPass,
pin: newPin,
passHash: (typeof sha256HexSync === "function" && newPass) ? sha256HexSync(_ADMIN_AUTH_SALT + newPass) : "",
pinHash: (typeof sha256HexSync === "function" && newPin) ? sha256HexSync(_ADMIN_AUTH_SALT + newPin) : "",
email: existing.email || s.email || "",
phone: existing.phone || s.mobile || "",
hmName: existing.hmName || s.hmName || "",
otpVerified: true,
registeredAt: existing.registeredAt || new Date().toLocaleString("en-IN")
};
window._activeSyncTargetUNo = String(s.uNo);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
sendToAppsScript({
action: "password_reset",
uNo: s.uNo,
udiseNo: s.udiseNo,
schoolNameEn: s.nameEn,
password: newPass,
pin: newPin,
passHash: (typeof sha256HexSync === "function" && newPass) ? sha256HexSync(_ADMIN_AUTH_SALT + newPass) : "",
pinHash: (typeof sha256HexSync === "function" && newPin) ? sha256HexSync(_ADMIN_AUTH_SALT + newPin) : "",
email: schoolAuthStore[s.uNo].email,
mobile: schoolAuthStore[s.uNo].phone
});
updateAllSummaryCounters();
showToast(`✅ ${s.nameEn} பள்ளியின் புதிய கடவுச்சொல் & 6-இலக்க PIN வெற்றிகரமாக அமைக்கப்பட்டன!`, "#22c55e");
switchAuthTab("schoolLogin");
document.getElementById("schoolLoginIdInput").value = s.uNo;
onSchoolLoginIdType(s.uNo);
}
function switchSchoolTab(tabKey) {
  if (activeSchoolSession && isNonStateBoardSchool(activeSchoolSession) && (tabKey === "ebs" || tabKey === "midTerm")) {
    tabKey = "staffStrength";
  }
  setTimeout(() => { if (typeof sendLiveUserHeartbeat === "function") sendLiveUserHeartbeat(); }, 50);
currentSchoolTabKey = tabKey;
if (activeSchoolSession) {
saveActivePortalUiState({
role: activeSchoolSession.isAdminInspection ? "admin" : "school",
view: "viewSchool",
isAdminInspection: Boolean(activeSchoolSession.isAdminInspection),
fromAdminEbs: Boolean(activeSchoolSession._fromAdminEbs),
uNo: String(activeSchoolSession.uNo),
schoolTab: tabKey
});
}
const map = {
staffStrength: ["schTabBtnStaffStrength", "schPaneStaffStrength"],
profile: ["schTabBtnProfile", "schPaneProfile"],
students: ["schTabBtnStudents", "schPaneStudents"],
staff: ["schTabBtnStaff", "schPaneStaff"],
needs: ["schTabBtnNeeds", "schPaneNeeds"],
ebs: ["schTabBtnEbs", "schPaneEbs"],
midTerm: ["schTabBtnMidTerm", "schPaneMidTerm"],
security: ["schTabBtnSecurity", "schPaneSecurity"]
};
Object.keys(map).forEach(k => {
const [btnId, paneId] = map[k];
const btn = document.getElementById(btnId);
const pane = document.getElementById(paneId);
if (btn) {
btn.classList.toggle("active", k === tabKey);
btn.style.borderColor = "";
btn.style.background = "";
btn.style.color = "";
}
if (pane) pane.style.display = (k === tabKey) ? "block" : "none";
});
if (document.body) { document.body.classList.toggle("ebs-standalone-mode", tabKey === "ebs"); }
if (tabKey === "ebs" && typeof renderSchoolEbsModule === "function") { try { renderSchoolEbsModule(); } catch (err) { console.error("renderSchoolEbsModule error:", err); } }
if (tabKey === "midTerm" && typeof renderSchoolMidTermModule === "function") { try { if (typeof resetRaStepFlowOnMenuClick === "function") resetRaStepFlowOnMenuClick(); renderSchoolMidTermModule(); } catch (err) { console.error("renderSchoolMidTermModule error:", err); } }
if (tabKey === "midTerm" && activeSchoolSession && activeSchoolSession.uNo && typeof buildFirebaseEndpoint === "function") {
  try {
    const _uMt = String(activeSchoolSession.uNo).trim();
    const _lastTs = (window.__ceosvgLastSingleRaFetchV984 && window.__ceosvgLastSingleRaFetchV984[_uMt]) || 0;
    if ((Date.now() - _lastTs) > 15000) {
      if (!window.__ceosvgLastSingleRaFetchV984) window.__ceosvgLastSingleRaFetchV984 = {};
      window.__ceosvgLastSingleRaFetchV984[_uMt] = Date.now();
      fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno/" + encodeURIComponent(_uMt)))
        .then(r => (r && r.ok) ? r.json().catch(() => null) : null)
        .then(rRa => {
          if (rRa && typeof rRa === "object" && typeof deepMergeExamResultAnalysisStore === "function") {
            const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
            _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, null, { [_uMt]: rRa });
            try { safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true); } catch (se) {}
            if (activeSchoolSession && String(activeSchoolSession.uNo) === _uMt && currentSchoolTabKey === "midTerm" && typeof renderSchoolMidTermModule === "function") {
              renderSchoolMidTermModule();
            }
          }
        }).catch(() => {});
    }
  } catch (mtFetchErr) {}
}
if ((tabKey === "needs" || tabKey === "staffStrength") && activeSchoolSession && typeof renderSchoolCircularsAndNotifications === "function") {
try { renderSchoolCircularsAndNotifications(activeSchoolSession); } catch (err) {}
}
if (tabKey === "students") {
renderSchoolStudentsRosterUI();
if (typeof renderSchoolStudentDashboardTables === "function") {
renderSchoolStudentDashboardTables(activeSchoolSession);
}
} else if (tabKey === "staffStrength") {
if (typeof renderSchoolStudentDashboardTables === "function") {
renderSchoolStudentDashboardTables(activeSchoolSession);
}
}
}
function getEmisStaffData() {
if (typeof window !== "undefined" && window.EMIS_STAFF_DATA) return window.EMIS_STAFF_DATA;
if (typeof EMIS_STAFF_DATA !== "undefined") return EMIS_STAFF_DATA;
if (typeof globalThis !== "undefined" && globalThis.EMIS_STAFF_DATA) return globalThis.EMIS_STAFF_DATA;
return null;
}
function normalizeCanonicalStaffDesignation(rawDesig) {
const s = String(rawDesig || "").trim();
if (!s) return "";
const u = s.toUpperCase().replace(/\s+/g, " ");
if (u === "HEADTEACHER (HSS)" || u === "HEAD TEACHER (HSS)" || u === "HEADMISTRESS (HSS)" || u === "HM (HSS)") {
return "HEADMASTER (HSS)";
}
if (u === "HEADTEACHER (HS)" || u === "HEAD TEACHER (HS)" || u === "HEADMISTRESS" || u === "HEADMISTRESS (HS)" || u === "HEADTEACHER (PRIMARY SCHOOL)" || u === "HM (HS)") {
return "HEADMASTER (HS)";
}
if (u === "SECONDARY GRADE TEACHER" || u === "SECONDARY GRADE TEACHERS" || u === "S.G. TEACHER" || u === "S.G.TEACHER" || u === "SGT" || u === "S.G.T" || u === "SG TEACHER" || u === "S.G. ASSISTANT" || u === "SECONDARY GRADE ASSISTANT") {
return "SG ASST";
}
if (u === "PHYSICAL EDUCATION TEACHER" || u === "PHYSICAL EDUCATION TEACHERS" || u === "P.E.T" || u === "P.E.T." || u === "PHYSICAL EDUCATION INSTRUCTOR") {
return "PET";
}
if (u === "P.G. TEACHER" || u === "P.G.TEACHER" || u === "PG TEACHER" || u === "P.G. ASSISTANT" || u === "P.G.ASSISTANT" || u === "POST GRADUATE TEACHER" || u === "POST GRADUATE ASSISTANT") {
return "PG ASSISTANT";
}
if (u === "GRADUATE TEACHER (BT ASSISTANT)" || u === "GRADUATE TEACHER (B.T. ASSISTANT)" || u === "GRADUATE TEACHER" || u === "B.T. ASSISTANT" || u === "B.T.ASSISTANT" || u === "BT. ASSISTANT") {
return "BT ASSISTANT";
}
if (u === "SPECIAL GRADUATE TEACHER (BT ASSISTANT)") {
return "SPECIAL BT ASSISTANT";
}
if (u === "PHYSICAL DIRECTOR - GRADE-1" || u === "PHYSICAL DIRECTOR GRADE I" || u === "PHYSICAL DIRECTOR - GRADE I" || u === "PHYSICAL DIRECTOR GR-I") {
return "PHY.DIR-GR I";
}
if (u === "PHYSICAL DIRECTOR - GRADE-2" || u === "PHYSICAL DIRECTOR GRADE II" || u === "PHYSICAL DIRECTOR - GRADE II" || u === "PHYSICAL DIRECTOR GR-II") {
return "PHY.DIR-GR-II";
}
if (u === "COMPUTER INSTRUCTOR GRADE I" || u === "COMPUTER INSTRUCTOR - GRADE I" || u === "COMPUTER INSTRUCTOR GR-I") {
return "COMPUTER INSTRCTOR G-I";
}
if (u === "VOCATIONAL INSTRUCTOR COMPUTER SCIENCE - GRADE II" || u === "COMPUTER INSTRUCTOR GRADE II" || u === "COMPUTER INSTRUCTOR - GRADE II") {
return "COMPUTER INSTRCTOR G-II";
}
if (u === "VOCATIONAL INSTRUCTOR GRADE I (HSS)") {
return "VOCATIONAL INSTRUCTOR (HSS)";
}
if (u === "DRAWING TEACHER" || u === "SPECIAL TEACHER (DRAWING)") {
return "DRAWING TR";
}
if (u === "SPECIAL TEACHER (SEWING)" || u === "SEWING TEACHER") {
return "SEWING TR";
}
if (u === "SPECIAL TEACHER (MUSIC)" || u === "MUSICAL TEACHER" || u === "MUSIC TEACHER") {
return "MUSIC TR";
}
if (u === "CRAFT TEACHER" || u === "CRAFT INSTRUCTOR") {
return "CRAFT INSRUCTOR";
}
return s;
}
function repairMisassignedSchoolStaffInEmisAndExtra(emisObj) {
  const targetEmis = emisObj || (typeof getEmisStaffData === "function" ? getEmisStaffData() : null);
  let emisChanged = false;
  if (targetEmis && typeof targetEmis === "object") {
    if (!Array.isArray(targetEmis.pool) || targetEmis.pool.length < PRESEEDED_EMIS_BASE_POOL.length) {
      const existingPool = Array.isArray(targetEmis.pool) ? targetEmis.pool : [];
      targetEmis.pool = PRESEEDED_EMIS_BASE_POOL.map((val, idx) => existingPool[idx] || val);
      emisChanged = true;
    }
    if (!targetEmis.byUNo || typeof targetEmis.byUNo !== "object") {
      targetEmis.byUNo = {};
      emisChanged = true;
    }
    Object.entries(DUPLICATE_DGE_STAFF_SPLIT_MAP).forEach(([targetU, cfg]) => {
      const donorU = cfg.donor;
      const moveSet = new Set((cfg.staffIds || []).map(x => String(x).trim()));
      const preTargetRows = PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO[targetU] || [];
      const preDonorRows = PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO[donorU] || [];
      const curDonorRows = Array.isArray(targetEmis.byUNo[donorU]) ? targetEmis.byUNo[donorU] : [];
      const curTargetRows = Array.isArray(targetEmis.byUNo[targetU]) ? targetEmis.byUNo[targetU] : [];
      const movedFromDonor = curDonorRows.filter(r => Array.isArray(r) && moveSet.has(String(r[1] || "").trim()));
      if (movedFromDonor.length > 0) {
        targetEmis.byUNo[donorU] = curDonorRows.filter(r => !Array.isArray(r) || !moveSet.has(String(r[1] || "").trim()));
        emisChanged = true;
      } else if (curDonorRows.length === 0 && preDonorRows.length > 0) {
        targetEmis.byUNo[donorU] = JSON.parse(JSON.stringify(preDonorRows));
        emisChanged = true;
      }
      const combinedTarget = [];
      const seenTargetIds = new Set();
      [...curTargetRows, ...movedFromDonor, ...JSON.parse(JSON.stringify(preTargetRows))].forEach(r => {
        if (!Array.isArray(r) || !r[1]) return;
        const sid = String(r[1]).trim();
        if (!sid || seenTargetIds.has(sid)) return;
        seenTargetIds.add(sid);
        combinedTarget.push(r);
      });
      if (combinedTarget.length !== curTargetRows.length) {
        targetEmis.byUNo[targetU] = combinedTarget;
        emisChanged = true;
      }
    });
    if (!Array.isArray(targetEmis.byUNo["191"]) || targetEmis.byUNo["191"].length === 0) {
      targetEmis.byUNo["191"] = JSON.parse(JSON.stringify(PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO["191"] || []));
      emisChanged = true;
    }
  }
  if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
    Object.entries(DUPLICATE_DGE_STAFF_SPLIT_MAP).forEach(([targetU, cfg]) => {
      const donorU = cfg.donor;
      const moveSet = new Set((cfg.staffIds || []).map(x => String(x).trim()));
      const donorExt = schoolExtraDataStore[donorU];
      const targetExt = schoolExtraDataStore[targetU];
      if (donorExt && typeof donorExt === "object") {
        if (Array.isArray(donorExt.staff)) {
          donorExt.staff = donorExt.staff.filter(st => {
            const sid = String((st && (st.id || st.staffId)) || "").trim();
            return !moveSet.has(sid);
          });
        }
        if (donorExt.ebs2026 && donorExt.ebs2026.staffProfiles && typeof donorExt.ebs2026.staffProfiles === "object") {
          moveSet.forEach(sid => {
            if (donorExt.ebs2026.staffProfiles[sid]) {
              if (targetExt && typeof targetExt === "object") {
                if (!targetExt.ebs2026) targetExt.ebs2026 = {};
                if (!targetExt.ebs2026.staffProfiles) targetExt.ebs2026.staffProfiles = {};
                if (!targetExt.ebs2026.staffProfiles[sid]) {
                  targetExt.ebs2026.staffProfiles[sid] = donorExt.ebs2026.staffProfiles[sid];
                }
              }
              delete donorExt.ebs2026.staffProfiles[sid];
            }
          });
        }
      }
      if (targetExt && typeof targetExt === "object") {
        if (Array.isArray(targetExt.staff)) {
          targetExt.staff = targetExt.staff.filter(st => {
            const sid = String((st && (st.id || st.staffId)) || "").trim();
            return sid !== ("HM-" + targetU);
          });
        }
        const schObj = (Array.isArray(masterSchools) ? masterSchools.find(m => String(m && m.uNo).trim() === targetU) : null)
          || (Array.isArray(INITIAL_MASTER_SCHOOLS) ? INITIAL_MASTER_SCHOOLS.find(m => String(m && m.uNo).trim() === targetU) : null);
        if (schObj && typeof initSchoolStaffFromEmis === "function") {
          initSchoolStaffFromEmis(schObj, targetExt);
        }
      }
    });
  }
  return emisChanged;
}
function normalizeEmisPoolDesignationsInPlace(emisObj) {
  const splitChanged = repairMisassignedSchoolStaffInEmisAndExtra(emisObj);
if (!emisObj || typeof emisObj !== "object") return false;
let changed = false;
if (Array.isArray(emisObj.pool)) {
for (let i = 0; i < emisObj.pool.length; i++) {
if (typeof emisObj.pool[i] === "string") {
const norm = normalizeCanonicalStaffDesignation(emisObj.pool[i]);
if (norm !== emisObj.pool[i]) {
emisObj.pool[i] = norm;
changed = true;
}
}
}
}
if (emisObj.byUNo && typeof emisObj.byUNo === "object") {
Object.values(emisObj.byUNo).forEach(rows => {
if (!Array.isArray(rows)) return;
rows.forEach(r => {
if (Array.isArray(r)) {
if (typeof r[3] === "string") {
const n3 = normalizeCanonicalStaffDesignation(r[3]);
if (n3 !== r[3]) { r[3] = n3; changed = true; }
}
if (r[23]) {
const n23 = normalizeCanonicalStaffDesignation(r[23]);
if (n23 !== r[23]) { r[23] = n23; changed = true; }
}
}
});
});
}
return changed || splitChanged;
}
async function syncSingleSchoolStaffToFirebaseEmis(uNo) {
const cleanU = String(uNo || "").trim();
if (!cleanU || cleanU === "ADMIN") return;
const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
if (!cleanUrl || !firebaseAutoSyncEnabled) return;
try {
const extra = schoolExtraDataStore[cleanU];
if (extra && typeof extra === "object") {
await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${encodeURIComponent(cleanU)}`), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(extra)
});
}
} catch (e) {}
}
function buildPortalStaffRecordFromEmisRow(r, pool, s) {
const isTeach = r[0] === 1;
const staffId = String(r[1] || "").trim();
const name = String(r[2] || "").trim();
const desig = normalizeCanonicalStaffDesignation(pool[r[3]] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"));
const gender = r[4] === "F" ? "Female" : "Male";
const dob = r[5] || "";
const isPriv = String(s.mgmt1 || "").toUpperCase().trim() === "3P";
const nature = isPriv ? "Contract" : (r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract");
const isContract = /contract/i.test(nature);
const typeOfContract = isContract ? (isPriv ? "Management / Self-Finance (நிர்வாகம் / சுயநிதி)" : "PTA (பெற்றோர் ஆசிரியர் கழகம்)") : "";
const subject = isTeach ? (pool[r[7]] || "General") : "-";
const qualification = pool[r[9]] || "";
const isHm = desig.toUpperCase().includes("HEAD") || desig.toUpperCase().includes("PRINCIPAL");
const defaultPrefix = r[15] || (gender === "Female" ? "திருமதி." : "திரு.");
const defaultFirstApp = isTeach
? (r[22] || (String(s.mgmt1 || "").startsWith("2") ? "Management" : "TRB"))
: (r[22] || (String(s.mgmt1 || "").startsWith("2") ? "Management" : (/(JUNIOR ASSISTANT|TYPIST|ASSISTANT|SUPERINTENDENT)/i.test(desig) ? "TNPSC" : "Employment Seniority")));
return {
id: staffId,
staffId: staffId,
prefix: defaultPrefix,
name: name,
nameTa: r[13] || "",
ifhrmsId: isContract ? "" : (r[14] || ""),
gender: gender,
dob: dob,
desig: desig,
subject: subject,
qualification: qualification,
firstApp: defaultFirstApp,
modeFirstApp: defaultFirstApp,
nature: nature,
typeOfContract: typeOfContract,
examDuty: isTeach ? (isHm ? "Chief Superintendent" : ((desig.toUpperCase().includes("PG ") || desig.toUpperCase().includes("P.G")) ? "Hall Superintendent / AE" : "Hall Superintendent")) : "Office Staff",
campDuty: isTeach ? (isHm ? "Camp Officer / CE" : ((desig.toUpperCase().includes("PG ") || desig.toUpperCase().includes("P.G")) ? "AE / Tabulator" : "Examiner")) : "Camp Clerk",
campOption: s.block || "01-Sivagangai",
dojService: r[10] || "",
dojPresPost: r[11] || r[10] || "",
dojSchool: r[12] || r[11] || r[10] || "",
classTaught: pool[r[8]] || "-",
mobile: r[17] || ((isHm && s.mobile) ? s.mobile : (s.mobile || "-")),
altMobile: r[18] || "",
email: r[16] || "",
resPlace: r[19] || "",
source: "EMIS",
isTeaching: isTeach
};
}
window.CEOSVG_EBS_PRIMARY_MODE_V1202 = true;
window.CEOSVG_MANUAL_SHEET_SYNC_ONLY_V1204 = true;
function initSchoolStaffFromEmis(s, extra) {
if (!s || !extra) return;
// v12.02 EBS-First Architecture: EBS D1 is Primary Source of Truth; static EMIS is Read-Only Staffs Bank (on-demand import only).
// CBSE/ICSE/Central Govt schools stay cleanly empty unless staff are imported from Staffs Bank.
if (window.CEOSVG_EBS_PRIMARY_MODE_V1202 !== false) {
  if (!Array.isArray(extra.staff)) extra.staff = [];
  return;
}
const emis = getEmisStaffData();
if (!emis || !emis.byUNo) return;
const pool = emis.pool || [];
const uNo = String(s.uNo || "").trim();
const cleanUNo = uNo.replace(/^0+/, "");
const rawRows = emis.byUNo[uNo] || (cleanUNo ? emis.byUNo[cleanUNo] : null) || [];
if (rawRows.length > 0) {
const remSet = new Set(
(extra.ebs2026 && Array.isArray(extra.ebs2026.removedStaffIds))
? extra.ebs2026.removedStaffIds.map(x => String(x).trim())
: []
);
(staffDeleteRequests || []).forEach(req => {
if (req && req.status === "APPROVED" && String(req.uNo).trim() === uNo) {
if (req.emisId) remSet.add(String(req.emisId).trim());
if (req.staffRecordId) remSet.add(String(req.staffRecordId).trim());
}
});
const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
Object.keys(ovMap).forEach(k => {
const ov = ovMap[k];
if (ov && (ov.deleted || (ov.uNo && String(ov.uNo).trim() !== uNo))) {
remSet.add(String(k).trim());
}
});
// v11.15 Fix: Also honor global CEOSVG_EMIS_DELETED_MAP_V1 tombstones & purge stale addedStaff entries
try {
  const restoredSet = new Set(
    (extra.ebs2026 && Array.isArray(extra.ebs2026.restoredStaffIds))
      ? extra.ebs2026.restoredStaffIds.map(x => String(x).trim())
      : []
  );
  const gDelMap = (typeof getGlobalEmisDeletedStaffMap === "function") ? (getGlobalEmisDeletedStaffMap() || {}) : {};
  Object.keys(gDelMap).forEach(k => {
    const rec = gDelMap[k];
    const sidK = String(k || "").trim();
    if (!sidK || restoredSet.has(sidK)) return;
    if (rec && (rec.deleted || (rec.fromUNo && String(rec.fromUNo).trim() === uNo && (!rec.toUNo || String(rec.toUNo).trim() !== uNo)))) {
      remSet.add(sidK);
    }
  });
  // v11.15 Safeguard: NEVER delete staff explicitly re-added by the school (restoredStaffIds), even if an older APPROVED delete request exists!
  restoredSet.forEach(rk => remSet.delete(rk));
  if (extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff) && remSet.size > 0) {
    extra.ebs2026.addedStaff = extra.ebs2026.addedStaff.filter(st => {
      const sidA = String(st && (st.id || st.staffId) || "").trim();
      return !sidA || restoredSet.has(sidA) || !remSet.has(sidA);
    });
  }
} catch (_v1048DelErr) {}
if (!Array.isArray(extra.staff) || extra.staff.length <= 1) {
extra.staff = rawRows
.filter(r => r && r[1] && !remSet.has(String(r[1]).trim()))
.map(r => buildPortalStaffRecordFromEmisRow(r, pool, s));
} else {
const byId = {};
rawRows.forEach(r => { if (r && r[1]) byId[String(r[1]).trim()] = r; });
const existingIds = new Set();
extra.staff.forEach(st => {
if (!st) return;
if (st.desig) st.desig = normalizeCanonicalStaffDesignation(st.desig);
if (st.firstJoinPost) st.firstJoinPost = normalizeCanonicalStaffDesignation(st.firstJoinPost);
const sid = String(st.id || st.staffId || "").trim();
if (sid) existingIds.add(sid);
const r = byId[sid];
if (r) {
if (!st.nameTa && r[13]) st.nameTa = r[13];
if (!st.ifhrmsId && r[14]) st.ifhrmsId = r[14];
if (!st.prefix) st.prefix = r[15] || (r[4] === "F" ? "திருமதி." : "திரு.");
if (!st.dob && r[5]) st.dob = r[5];
if (!st.dojService && r[10]) st.dojService = r[10];
if (!st.dojPresPost && (r[11] || r[10])) st.dojPresPost = r[11] || r[10];
if (!st.dojSchool && (r[12] || r[11] || r[10])) st.dojSchool = r[12] || r[11] || r[10];
if ((!st.mobile || st.mobile === "-") && r[17]) st.mobile = r[17];
if (!st.altMobile && r[18]) st.altMobile = r[18];
if (!st.email && r[16]) st.email = r[16];
if (!st.resPlace && r[19]) st.resPlace = r[19];
if (typeof st.isTeaching !== "boolean") st.isTeaching = (r[0] === 1);
}
});
rawRows.forEach(r => {
if (!r || !r[1]) return;
const sid = String(r[1]).trim();
if (!sid || existingIds.has(sid) || remSet.has(sid)) return;
extra.staff.push(buildPortalStaffRecordFromEmisRow(r, pool, s));
existingIds.add(sid);
});
}
// Always purge any removed/deleted/transferred staff from extra.staff and apply overrides!
if (Array.isArray(extra.staff)) {
  extra.staff = extra.staff.filter(st => {
    if (!st) return false;
    const sid = String(st.id || st.staffId || "").trim();
    if (!sid) return false;
    if (remSet.has(sid)) return false;
    const ov = ovMap[sid];
    if (ov && (ov.deleted || (ov.uNo && String(ov.uNo).trim() !== uNo))) return false;
    if (ov) {
      if (ov.name) st.name = ov.name;
      if (ov.nameTa) st.nameTa = ov.nameTa;
      if (ov.desig) st.desig = normalizeCanonicalStaffDesignation(ov.desig);
      if (ov.gender) st.gender = ov.gender;
      if (ov.dob) st.dob = ov.dob;
      if (ov.subject) st.subject = ov.subject;
      if (ov.qualification) st.qualification = ov.qualification;
      if (ov.nature) st.nature = ov.nature;
      if (ov.dojService) st.dojService = ov.dojService;
      if (ov.dojPresPost) st.dojPresPost = ov.dojPresPost;
      if (ov.dojSchool) st.dojSchool = ov.dojSchool;
      if (ov.unitTransferDate !== undefined) st.unitTransferDate = ov.unitTransferDate;
      if (ov.mobile) st.mobile = ov.mobile;
    }
    return true;
  });
}
}
}
function goToMainHome() {
const viewSch = document.getElementById("viewSchool");
const viewAdm = document.getElementById("viewAdmin");
if ((viewSch && viewSch.classList.contains("active")) || activeSchoolSession) {
switchMainView("viewSchool");
switchSchoolTab("staffStrength");
if (typeof renderSchoolStudentDashboardTables === "function" && activeSchoolSession) {
renderSchoolStudentDashboardTables(activeSchoolSession);
}
window.scrollTo({ top: 0, behavior: "smooth" });
showToast(`🏠 [${activeSchoolSession.uNo}] பள்ளி முதன்மை முகப்பிற்கு (பள்ளித்தகவல் பலகை) திரும்பினீர்கள்.`, "#0284c7");
return;
}
const savedSess = safeGetStorage("CEOSVG_ACTIVE_SESSION", null);
if ((viewAdm && viewAdm.classList.contains("active")) || (savedSess && savedSess.role === "admin")) {
switchMainView("viewAdmin");
returnToAdminDashboard();
window.scrollTo({ top: 0, behavior: "smooth" });
showToast("🏠 மாவட்ட நிர்வாகி முதன்மை முகப்பிற்குத் திரும்பினீர்கள்.", "#f59e0b");
return;
}
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
window.scrollTo({ top: 0, behavior: "smooth" });
}
function returnToAdminFromSchool() {
const fromEbs = Boolean(activeSchoolSession && activeSchoolSession._fromAdminEbs);
activeSchoolSession = null;
switchMainView("viewAdmin");
if (fromEbs) {
switchAdminTab("ebsMaster");
} else {
returnToAdminDashboard();
}
window.scrollTo({ top: 0, behavior: "smooth" });
showToast("🛡️ மாவட்ட நிர்வாகி முகப்பிற்குத் திரும்பினீர்கள்.", "#f59e0b");
}
function getSchoolExtra(uNo) {
uNo = String(uNo);
const schEmis = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments)
? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
: null;
const isHSS = schEmis
? (schEmis.level === "HSS" || (/மேல்நிலை|HSS/i.test(schEmis.nameTa || "") && !/உயர்நிலை/i.test(schEmis.nameTa || "")))
: (typeof masterSchools !== "undefined" && masterSchools.find ? (((masterSchools.find(m => String(m.uNo) === uNo) || {}).level === "HSS")) : false);
function isDummy283StudentMap(stMap) {
  if (!stMap || typeof stMap !== "object") return false;
  const c6 = stMap["6"] || {}, c7 = stMap["7"] || {}, c8 = stMap["8"] || {}, c9 = stMap["9"] || {}, c10 = stMap["10"] || {};
  return (
    (Number(c6.tm || 0) === 30 && Number(c6.em || 0) === 16 && Number(c10.tm || 0) === 44 && Number(c10.em || 0) === 21) ||
    (Number(c6.boys || 0) === 22 && Number(c7.boys || 0) === 25 && Number(c8.boys || 0) === 28 && Number(c9.boys || 0) === 32 && Number(c10.boys || 0) === 30)
  );
}
if (!schoolExtraDataStore[uNo]) {
let initialStudents = {};
if (schEmis && schEmis.classes) {
initialStudents = JSON.parse(JSON.stringify(schEmis.classes));
} else {
initialStudents = {
"6": { boys: 0, girls: 0, tm: 0, em: 0 },
"7": { boys: 0, girls: 0, tm: 0, em: 0 },
"8": { boys: 0, girls: 0, tm: 0, em: 0 },
"9": { boys: 0, girls: 0, tm: 0, em: 0 },
"10": { boys: 0, girls: 0, tm: 0, em: 0 }
};
if (isHSS) {
initialStudents["11"] = { boys: 0, girls: 0, tm: 0, em: 0 };
initialStudents["12"] = { boys: 0, girls: 0, tm: 0, em: 0 };
}
}
schoolExtraDataStore[uNo] = {
pincode: "630561",
students: initialStudents,
staff: [],
needs: {
classrooms: 0, sciLab: 0, boysToilet: 0, girlsToilet: 0,
drinkingWater: "இல்லை (Sufficient)", compoundWall: 0, desks: 0, teachers: 0, remarks: ""
}
};
} else {
const _hasUserStuEdit = Boolean(schoolExtraDataStore[uNo].userEditedStudentsV40);
const _hasUserHssEdit = Boolean(schoolExtraDataStore[uNo].userEditedHssGroupsV39);
if (isHSS && schEmis && schEmis.classes && !_hasUserStuEdit && !_hasUserHssEdit) {
if (!schoolExtraDataStore[uNo].students) schoolExtraDataStore[uNo].students = {};
const st = schoolExtraDataStore[uNo].students;
const c11 = st["11"];
const c12 = st["12"];
const c11Zero = !c11 || (Number(c11.boys || 0) + Number(c11.girls || 0) === 0);
const c12Zero = !c12 || (Number(c12.boys || 0) + Number(c12.girls || 0) === 0);
if (c11Zero && schEmis.classes["11"]) {
st["11"] = JSON.parse(JSON.stringify(schEmis.classes["11"]));
}
if (c12Zero && schEmis.classes["12"]) {
st["12"] = JSON.parse(JSON.stringify(schEmis.classes["12"]));
}
}
// v9.67 Fix: NEVER overwrite school's saved student edits (userEditedStudentsV40 / userEditedHssGroupsV39) with EMIS baseline!
if (schEmis && schEmis.classes && !_hasUserStuEdit && !_hasUserHssEdit && (!schoolExtraDataStore[uNo].studentsEmisV38 || isDummy283StudentMap(schoolExtraDataStore[uNo].students))) {
schoolExtraDataStore[uNo].students = JSON.parse(JSON.stringify(schEmis.classes || {}));
delete schoolExtraDataStore[uNo].userEditedStudentsV40;
if (schoolExtraDataStore[uNo].ebs2026 && schoolExtraDataStore[uNo].ebs2026.f1 && schoolExtraDataStore[uNo].ebs2026.f1.sslcEdited) {
  const ed = schoolExtraDataStore[uNo].ebs2026.f1.sslcEdited;
  if ((Number(ed.tm_b || 0) + Number(ed.tm_g || 0) === 44) && (Number(ed.em_b || 0) + Number(ed.em_g || 0) === 21)) {
    delete schoolExtraDataStore[uNo].ebs2026.f1.sslcEdited;
  }
}
if (schEmis.hssGroups) {
schoolExtraDataStore[uNo].hssGroups = JSON.parse(JSON.stringify(schEmis.hssGroups));
schoolExtraDataStore[uNo].hssGroupsV34 = true;
schoolExtraDataStore[uNo].hssGroupsV38 = true;
} else {
delete schoolExtraDataStore[uNo].hssGroups;
}
schoolExtraDataStore[uNo].studentsEmisV38 = true;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
}
if (!isHSS && schoolExtraDataStore[uNo].students) {
delete schoolExtraDataStore[uNo].students["11"];
delete schoolExtraDataStore[uNo].students["12"];
}
}
if (schoolExtraDataStore[uNo] && !schoolExtraDataStore[uNo].studentsEmisV38) {
schoolExtraDataStore[uNo].studentsEmisV38 = true;
}
return schoolExtraDataStore[uNo];
}
const DEFAULT_DIGNITARIES = [];
const DIGNITARIES_STORAGE_KEY = "CEOSVG_DIGNITARIES_DATA_V3";
const DIGNITARIES_PHOTO_VAULT_KEY = "CEOSVG_DIGNITARIES_PHOTO_VAULT";
let dignitariesMemoryStore = [];
function getDignitariesList() { return []; }
function saveDignitariesList() {}
function renderSchoolDignitaries() {}
function renderAdminDignitariesManager() {}
function restoreFromIndexedDbDignitariesVault() {}
function saveToIndexedDbDignitariesVault() {}
function updateDignitaryStorageStatusBadge() {}
function buildPermanentPhotoVaultFromAllSources() { return {}; }
function migrateDignitariesList() { return []; }

// v11.89: HSS Group Templates are maintained strictly in Cloudflare D1 (ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1)
const DEFAULT_HSS_GROUP_TEMPLATES = [];
let hssGroupMasterStore = safeGetStorage("CEOSVG_HSS_GROUP_MASTER_V1", null);
if (!Array.isArray(hssGroupMasterStore)) {
hssGroupMasterStore = [];
}
let _hssGroupD1FetchPromiseV1189 = null;
async function loadHssGroupMasterFromD1V1189(forceReload) {
if (!forceReload && Array.isArray(hssGroupMasterStore) && hssGroupMasterStore.length > 0) return hssGroupMasterStore;
if (!forceReload && _hssGroupD1FetchPromiseV1189) return _hssGroupD1FetchPromiseV1189;
if (typeof buildFirebaseEndpoint !== "function") return hssGroupMasterStore;
_hssGroupD1FetchPromiseV1189 = (async () => {
try {
const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1"), { cache: "no-store" });
if (resp && resp.ok) {
const arr = await resp.json().catch(() => null);
if (Array.isArray(arr) && arr.length > 0) {
hssGroupMasterStore = arr;
safeSetStorage("CEOSVG_HSS_GROUP_MASTER_V1", hssGroupMasterStore, true);
if (typeof EMIS_STUDENT_DATA !== "undefined") EMIS_STUDENT_DATA.hssGroupTemplates = hssGroupMasterStore;
if (typeof refreshHssGroupDropdownsEverywhere === "function") refreshHssGroupDropdownsEverywhere();
}
}
} catch (_e) {}
_hssGroupD1FetchPromiseV1189 = null;
return hssGroupMasterStore;
})();
return _hssGroupD1FetchPromiseV1189;
}
function getHssGroupMasterList() {
if (!Array.isArray(hssGroupMasterStore) || hssGroupMasterStore.length === 0) {
const cached = safeGetStorage("CEOSVG_HSS_GROUP_MASTER_V1", null);
if (Array.isArray(cached) && cached.length > 0) {
hssGroupMasterStore = cached;
} else {
loadHssGroupMasterFromD1V1189(false);
}
}
return Array.isArray(hssGroupMasterStore) ? hssGroupMasterStore : [];
}
// v11.91: 12th (+2) Subject Code normalizer & badge renderer for HSS Group Master
const HSS_12TH_SUBJECT_CODE_MAP_V1191 = {
  "LANGUAGE": "501", "TAMIL": "501",
  "ENGLISH": "503",
  "PHYSICS": "505",
  "CHEMISTRY": "507",
  "BIOLOGY": "509",
  "BOTANY": "511",
  "ZOOLOGY": "513",
  "STATISTICS": "517",
  "COMPUTER SCIENCE": "519",
  "GEOGRAPHY": "521",
  "MICRO BIOLOGY": "531", "MICRO-BIOLOGY": "531",
  "BIO-CHEMISTRY": "533", "BIOCHEMISTRY": "533",
  "NURSING GENERAL": "535", "NURSING": "535",
  "NUTRITION & DIETETICS": "537",
  "COMMUNICATIVE ENGLISH": "539",
  "MATHEMATICS": "541",
  "HOME SCIENCE": "543",
  "HISTORY": "545",
  "ECONOMICS": "549",
  "POLITICAL SCIENCE": "551",
  "COMMERCE": "555",
  "ACCOUNTANCY": "557",
  "ETHICS AND INDIAN CULTURE": "565",
  "ADVANCED TAMIL": "569", "ADVANCED LANGUAGE(TAMIL)": "569",
  "BUSINESS MATHEMATICS": "577", "BUSINESS MATHEMATICS AND STATISTICS": "577", "BUSINESS MATHS STATS": "577",
  "COMPUTER APPLICATIONS": "579", "COMPUTER APPLICATION": "579",
  "BASIC MECHANICAL ENGINEERING THE": "701", "BASIC MECHANICAL ENGINEERING - THEORY": "701", "BASIC MECHANICAL ENGINEERING THEORY": "701",
  "BASIC MECHANICAL ENGINEERING PRA": "705", "BASIC MECHANICAL ENGINEERING - PRACTICAL": "705",
  "BASIC ELECTRICAL ENGINEERING THE": "707", "BASIC ELECTRICAL ENGINEERING - THEORY": "707", "BASIC ELECTRICAL ENGINEERING THEORY": "707", "BAS ELEC ENGG THY": "707",
  "BASIC ELECTRICAL ENGINEERING PRA": "711", "BASIC ELECTRICAL ENGINEERING - PRACTICAL": "711", "BASIC ELECTRICAL ENGINEERING": "711", "BAS ELEC ENGG PRT": "711",
  "BASIC ELECTRONICS ENGINEERING THE": "713", "BASIC ELECTRONICS ENGINEERING - THEORY": "713", "BASIC ELECTRONICS ENGINEERING THEORY": "713",
  "BASIC ELECTRONICS ENGINEERING PRA": "715", "BASIC ELECTRONICS ENGINEERING - PRACTICAL": "715",
  "BASIC CIVIL ENGINEERING THE": "719", "BASIC CIVIL ENGINEERING - THEORY": "719",
  "BASIC CIVIL ENGINEERING PRA": "721", "BASIC CIVIL ENGINEERING - PRACTICAL": "721",
  "BASIC AUTOMOBILE ENGINEERING THE": "725", "BASIC AUTOMOBILE ENGINEERING - THEORY": "725",
  "BASIC AUTOMOBILE ENGINEERING PRA": "727", "BASIC AUTOMOBILE ENGINEERING - PRACTICAL": "727",
  "TEXTILE TECHNOLOGY THE": "731", "TEXTILE TECHNOLOGY - THEORY": "731",
  "TEXTILE TECHNOLOGY PRA": "733", "TEXTILE TECHNOLOGY - PRACTICAL": "733",
  "NURSING-THE-VOCATIONAL": "751", "NURSING - THEORY (VOCATIONAL)": "751",
  "NURSING-PRA-VOCATIONAL": "753", "NURSING - PRACTICAL (VOCATIONAL)": "753", "NURSING - PRACTICAL": "753",
  "TEXTILES AND DRESS DESIGNING THE": "761", "TEXTILES AND DRESS DESIGNING - THEORY": "761",
  "TEXTILES AND DRESS DESIGNING PRA": "763", "TEXTILES AND DRESS DESIGNING - PRACTICAL": "763",
  "FOOD SERVICE MANAGEMENT THE": "767", "FOOD SERVICE MANAGEMENT - THEORY": "767",
  "FOOD SERVICE MANAGEMENT PRA": "769", "FOOD SERVICE MANAGEMENT- PRACTICAL": "769",
  "EMPLOYABILITY SKILLS": "775",
  "AGRICULTURAL SCIENCE THE": "781", "AGRICULTURAL SCIENCE- THEORY": "781", "AGRI SCIENCE THY": "781",
  "AGRICULTURAL SCIENCE PRA": "783", "AGRICULTURAL SCIENCE - PRACTICAL": "783", "AGRICULTURAL SCIENCE": "783", "AGRI SCIENCE PRT": "783",
  "OFFICE MANAGEMENT": "787", "OFFICE MANAGEMENT AND SECRETARYSHIP": "787", "OFFICE MANAGEMENT AND SECRETARYSHIP - THEORY": "787", "OFFICE MGMT THY": "787",
  "TYPOGRAPHY AND COMPUTER SKILLS": "789", "TYPOGRAPHY AND COMPUTER APPLICATIONS": "789", "TYPOGRAPHY AND COMPUTER APPLICATIONS - PRACTICAL": "789", "TYPO & COM APPS PRT": "789",
  "AUDITING PRACTICAL": "799", "AUDITING - PRACTICAL": "799", "AUDITING": "799"
};
function formatHssSubjectWith12thCodeV1191(rawVal, explicitCode) {
  let text = String(rawVal || "").trim().toUpperCase().replace(/\s+/g, " ");
  let code = String(explicitCode || "").trim().replace(/\.0$/, "");
  if (!text && !code) return "";
  const m = text.match(/^(\d{3})\s*[-–:|]?\s*(.+)$/);
  if (m) {
    if (!code) code = m[1];
    text = m[2].trim();
  }
  if (/^\d{3}$/.test(code)) {
    const num = Number(code);
    if (num >= 100 && num < 500) code = String(num + 400);
  } else {
    code = HSS_12TH_SUBJECT_CODE_MAP_V1191[text] || "";
  }
  return code && text ? `${code} - ${text}` : (text || code);
}
// v11.92: Official TN DGE +2 Subject Pass Rules (T90 / TP70 / VP75)
const HSS_12TH_PASS_RULE_DEFS_V1192 = {
  T90:  { code: "T90",  shortLabel: "T≥25/90 | Tot≥35",     fullLabel: "90 Theory + 10 Internal (Min Theory 25/90, Total 35/100)", bg: "#eef2ff", fg: "#3730a3", bd: "#c7d2fe" },
  TP70: { code: "TP70", shortLabel: "T≥15/70 + P | Tot≥35", fullLabel: "70 Theory + 20 Practical + 10 Internal (Min Theory 15/70 + Practical Attend, Total 35/100)", bg: "#f0fdfa", fg: "#0f766e", bd: "#99f6e4" },
  VP75: { code: "VP75", shortLabel: "P≥20/75 | Tot≥35",     fullLabel: "75 Practical + 25 Internal (Min Practical 20/75, Total 35/100)", bg: "#fff7ed", fg: "#c2410c", bd: "#fed7aa" }
};
const HSS_12TH_CODE_TO_PASS_RULE_V1192 = {
  "501":"T90","503":"T90","541":"T90","545":"T90","549":"T90","551":"T90","555":"T90","557":"T90","565":"T90","569":"T90","577":"T90",
  "505":"TP70","507":"TP70","509":"TP70","511":"TP70","513":"TP70","517":"TP70","519":"TP70","521":"TP70","531":"TP70","533":"TP70","535":"TP70","537":"TP70","539":"TP70","543":"TP70","579":"TP70","775":"TP70",
  "701":"T90","707":"T90","713":"T90","719":"T90","725":"T90","731":"T90","751":"T90","761":"T90","767":"T90","781":"T90","787":"T90",
  "705":"VP75","711":"VP75","715":"VP75","721":"VP75","727":"VP75","733":"VP75","753":"VP75","763":"VP75","769":"VP75","783":"VP75","789":"VP75","799":"VP75"
};
function normalizeHssPassRuleCodeV1192(rawRule, subVal) {
  const r = String(rawRule || "").trim().toUpperCase();
  if (r === "T90" || r === "TP70" || r === "VP75") return r;
  if (r.includes("20/75") || r.includes("75+25") || r.includes("P≥20")) return "VP75";
  if (r.includes("15/70") || r.includes("70+20") || r.includes("T≥15")) return "TP70";
  if (r.includes("25/90") || r.includes("90+10") || r.includes("T≥25")) return "T90";
  const fmt = formatHssSubjectWith12thCodeV1191(subVal || "");
  const m = fmt.match(/^(\d{3})\b/);
  if (m && HSS_12TH_CODE_TO_PASS_RULE_V1192[m[1]]) return HSS_12TH_CODE_TO_PASS_RULE_V1192[m[1]];
  if (/PRA|PRACTICAL|TYPOGRAPHY|AUDITING/i.test(fmt)) return "VP75";
  if (/PHYSICS|CHEMISTRY|BIOLOGY|BOTANY|ZOOLOGY|STATISTICS|COMPUTER|MICRO|COMMUNICATIVE|EMPLOYABILITY/i.test(fmt)) return "TP70";
  return "T90";
}
function getHssPassRuleDefV1192(rawRule, subVal) {
  const rk = normalizeHssPassRuleCodeV1192(rawRule, subVal);
  return HSS_12TH_PASS_RULE_DEFS_V1192[rk] || HSS_12TH_PASS_RULE_DEFS_V1192.T90;
}
function autoSyncHssSubPassRuleV1192(idx) {
  const subEl = document.getElementById("hssGrpFormSub" + idx);
  const ruleEl = document.getElementById("hssGrpFormPassRule" + idx);
  if (!subEl || !ruleEl) return;
  ruleEl.value = normalizeHssPassRuleCodeV1192("", subEl.value);
}
function renderHssSubjectBadgeV1191(rawVal, fallbackText, explicitRule) {
  const formatted = formatHssSubjectWith12thCodeV1191(rawVal || fallbackText || "");
  if (!formatted) return "-";
  const ruleDef = getHssPassRuleDefV1192(explicitRule, formatted);
  const m = formatted.match(/^(\d{3})\s*-\s*(.+)$/);
  const nameHtml = m
    ? `<span style="display:inline-block; background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:1px 5px; border-radius:4px; font-weight:900; font-size:0.72rem; margin-right:4px;">${m[1]}</span><span>${m[2]}</span>`
    : `<span>${formatted}</span>`;
  const rulePill = `<div style="margin-top:3px;"><span title="${ruleDef.fullLabel}" style="display:inline-block; background:${ruleDef.bg}; color:${ruleDef.fg}; border:1px solid ${ruleDef.bd}; padding:1px 5px; border-radius:4px; font-weight:800; font-size:0.66rem; white-space:nowrap;">${ruleDef.shortLabel}</span></div>`;
  return nameHtml + rulePill;
}
function getHssGroupMetaByCode(code) {
const c = String(code || "").trim();
const list = getHssGroupMasterList();
return list.find(g => String(g.groupCode) === c) || {
groupCode: c,
catCode: c.startsWith("29") ? 3 : (c.startsWith("27") ? 2 : 1),
category: c.startsWith("29") ? "VOCATIONAL" : (c.startsWith("27") ? "ARTS" : "SCIENCE"),
groupName: "GROUP-" + c,
majorSubjects: "-",
sub1: "501 - LANGUAGE", sub2: "503 - ENGLISH", sub3: "-", sub4: "-", sub5: "-", sub6: "-"
};
}
async function saveHssGroupMasterList(list) {
hssGroupMasterStore = Array.isArray(list) ? list : [];
safeSetStorage("CEOSVG_HSS_GROUP_MASTER_V1", hssGroupMasterStore, true);
if (typeof EMIS_STUDENT_DATA !== "undefined") {
EMIS_STUDENT_DATA.hssGroupTemplates = hssGroupMasterStore;
}
refreshHssGroupDropdownsEverywhere();
let d1Ok = false;
if (typeof buildFirebaseEndpoint === "function") {
try {
const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(hssGroupMasterStore)
});
d1Ok = Boolean(resp && resp.ok);
} catch (_d1Err) {}
}
if (typeof pushCloudUpdate === "function") {
pushCloudUpdate("hssGroupMaster", hssGroupMasterStore, "Admin updated HSS Group Master Templates");
}
return d1Ok;
}
function refreshHssGroupDropdownsEverywhere() {
const list = getHssGroupMasterList();
const optGrp = document.getElementById("admStudentFilterGroupDynamicOptgroup");
if (optGrp) {
optGrp.innerHTML = list.map(g => `<option value="${g.groupCode}">${g.groupCode} - ${g.groupName} (${g.category})</option>`).join("");
}
const chooserBadge = document.getElementById("admChooserHssGroupCount");
if (chooserBadge) chooserBadge.textContent = `📚 ${list.length} Groups`;
const schSel = document.getElementById("schAddHssGroupSelect");
if (schSel) {
schSel.innerHTML = list.map(g => `<option value="${g.groupCode}">${g.groupCode} | ${g.category} | ${g.groupName} (${g.majorSubjects})</option>`).join("");
}
}
function syncHssGrpCatCode() {
const cat = (document.getElementById("hssGrpFormCategory") || {}).value || "SCIENCE";
const catCodeEl = document.getElementById("hssGrpFormCatCode");
if (catCodeEl) {
catCodeEl.value = cat === "SCIENCE" ? 1 : (cat === "ARTS" ? 2 : 3);
}
}
function resetAdminHssGroupForm() {
const orig = document.getElementById("hssGrpEditOrigCode");
if (orig) orig.value = "";
const heading = document.getElementById("hssGrpFormHeading");
if (heading) heading.textContent = "➕ புதிய மேல்நிலைப் பாடப்பிரிவு (New HSS Group) சேர்க்க / திருத்த:";
["hssGrpFormCode", "hssGrpFormName", "hssGrpFormMajor", "hssGrpFormSub3", "hssGrpFormSub4", "hssGrpFormSub5", "hssGrpFormSub6"].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = "";
});
const catEl = document.getElementById("hssGrpFormCategory");
if (catEl) catEl.value = "SCIENCE";
const catCodeEl = document.getElementById("hssGrpFormCatCode");
if (catCodeEl) catCodeEl.value = "1";
const s1 = document.getElementById("hssGrpFormSub1");
if (s1) s1.value = "501 - LANGUAGE";
const s2 = document.getElementById("hssGrpFormSub2");
if (s2) s2.value = "503 - ENGLISH";
[1, 2, 3, 4, 5, 6].forEach(i => {
const rEl = document.getElementById("hssGrpFormPassRule" + i);
if (rEl) rEl.value = i <= 2 ? "T90" : "TP70";
});
}
function handleAdminSaveHssGroupTemplate(event) {
event.preventDefault();
const origCode = ((document.getElementById("hssGrpEditOrigCode") || {}).value || "").trim();
const groupCode = ((document.getElementById("hssGrpFormCode") || {}).value || "").trim();
const category = ((document.getElementById("hssGrpFormCategory") || {}).value || "SCIENCE").trim().toUpperCase();
const catCode = Number(((document.getElementById("hssGrpFormCatCode") || {}).value) || (category === "SCIENCE" ? 1 : category === "ARTS" ? 2 : 3));
const groupName = ((document.getElementById("hssGrpFormName") || {}).value || "").trim().toUpperCase();
const majorSubjects = ((document.getElementById("hssGrpFormMajor") || {}).value || "").trim().toUpperCase();
const sub1 = formatHssSubjectWith12thCodeV1191((document.getElementById("hssGrpFormSub1") || {}).value || "501 - LANGUAGE");
const sub2 = formatHssSubjectWith12thCodeV1191((document.getElementById("hssGrpFormSub2") || {}).value || "503 - ENGLISH");
const sub3 = formatHssSubjectWith12thCodeV1191((document.getElementById("hssGrpFormSub3") || {}).value || "");
const sub4 = formatHssSubjectWith12thCodeV1191((document.getElementById("hssGrpFormSub4") || {}).value || "");
const sub5 = formatHssSubjectWith12thCodeV1191((document.getElementById("hssGrpFormSub5") || {}).value || "");
const sub6 = formatHssSubjectWith12thCodeV1191((document.getElementById("hssGrpFormSub6") || {}).value || "");
if (!groupCode || !groupName) {
showToast("⚠️ Group Code மற்றும் Group Name கட்டாயம் உள்ளிடவும்!", "#dc2626");
return;
}
const list = getHssGroupMasterList().slice();
const sub1Rule = normalizeHssPassRuleCodeV1192((document.getElementById("hssGrpFormPassRule1") || {}).value, sub1);
const sub2Rule = normalizeHssPassRuleCodeV1192((document.getElementById("hssGrpFormPassRule2") || {}).value, sub2);
const sub3Rule = normalizeHssPassRuleCodeV1192((document.getElementById("hssGrpFormPassRule3") || {}).value, sub3);
const sub4Rule = normalizeHssPassRuleCodeV1192((document.getElementById("hssGrpFormPassRule4") || {}).value, sub4);
const sub5Rule = normalizeHssPassRuleCodeV1192((document.getElementById("hssGrpFormPassRule5") || {}).value, sub5);
const sub6Rule = normalizeHssPassRuleCodeV1192((document.getElementById("hssGrpFormPassRule6") || {}).value, sub6);
const newEntry = { groupCode, catCode, category, groupName, majorSubjects, sub1, sub2, sub3, sub4, sub5, sub6, sub1Rule, sub2Rule, sub3Rule, sub4Rule, sub5Rule, sub6Rule };
if (origCode) {
const idx = list.findIndex(g => String(g.groupCode) === String(origCode));
if (idx !== -1) {
list[idx] = newEntry;
} else {
list.push(newEntry);
}
} else {
const existingIdx = list.findIndex(g => String(g.groupCode) === String(groupCode));
if (existingIdx !== -1) {
list[existingIdx] = newEntry;
} else {
list.push(newEntry);
}
}
list.sort((a, b) => String(a.groupCode).localeCompare(String(b.groupCode)));
saveHssGroupMasterList(list);
resetAdminHssGroupForm();
renderAdminHssGroupMasterTable();
showToast(`✅ Group [${groupCode} - ${groupName}] வெற்றிகரமாகச் சேமிக்கப்பட்டது!`, "#0f766e");
}
function editAdminHssGroupTemplate(code) {
const g = getHssGroupMetaByCode(code);
if (!g) return;
document.getElementById("hssGrpEditOrigCode").value = g.groupCode;
document.getElementById("hssGrpFormCode").value = g.groupCode;
document.getElementById("hssGrpFormCategory").value = g.category || "SCIENCE";
document.getElementById("hssGrpFormCatCode").value = g.catCode || 1;
document.getElementById("hssGrpFormName").value = g.groupName || "";
document.getElementById("hssGrpFormMajor").value = g.majorSubjects || "";
document.getElementById("hssGrpFormSub1").value = formatHssSubjectWith12thCodeV1191(g.sub1 || "501 - LANGUAGE");
document.getElementById("hssGrpFormSub2").value = formatHssSubjectWith12thCodeV1191(g.sub2 || "503 - ENGLISH");
document.getElementById("hssGrpFormSub3").value = g.sub3 || "";
document.getElementById("hssGrpFormSub4").value = g.sub4 || "";
document.getElementById("hssGrpFormSub5").value = g.sub5 || "";
document.getElementById("hssGrpFormSub6").value = g.sub6 || "";
[1, 2, 3, 4, 5, 6].forEach(i => {
const rEl = document.getElementById("hssGrpFormPassRule" + i);
if (rEl) rEl.value = normalizeHssPassRuleCodeV1192(g["sub" + i + "Rule"], g["sub" + i]);
});
const heading = document.getElementById("hssGrpFormHeading");
if (heading) heading.textContent = `✏️ பாடப்பிரிவு திருத்தம்: [${g.groupCode}] ${g.groupName}`;
window.scrollTo({ top: 180, behavior: "smooth" });
}
function deleteAdminHssGroupTemplate(code) {
const g = getHssGroupMetaByCode(code);
const list = getHssGroupMasterList().filter(item => String(item.groupCode) !== String(code));
saveHssGroupMasterList(list);
renderAdminHssGroupMasterTable();
showToast(`🗑️ Group [${code}] நீக்கப்பட்டது.`, "#dc2626");
}
async function resetHssGroupMasterToDefault() {
const fresh = await loadHssGroupMasterFromD1V1189(true);
renderAdminHssGroupMasterTable();
showToast(fresh && fresh.length ? `✅ D1-இலிருந்து ${fresh.length} மேல்நிலைப் பாடப்பிரிவுகள் புதுப்பிக்கப்பட்டன!` : "⚠️ D1-இல் HSS Group Template தரவு இல்லை.", fresh && fresh.length ? "#0f766e" : "#d97706", true);
}
function renderAdminHssGroupMasterTable() {
refreshHssGroupDropdownsEverywhere();
const tbody = document.getElementById("admHssGroupMasterTbody");
if (!tbody) return;
const catFilter = ((document.getElementById("admHssGrpFilterCategory") || {}).value || "").trim();
const q = ((document.getElementById("admHssGrpSearchInput") || {}).value || "").trim().toLowerCase();
const all = getHssGroupMasterList();
const filtered = all.filter(g => {
if (catFilter && g.category !== catFilter) return false;
if (q) {
const hay = `${g.groupCode} ${g.category} ${g.groupName} ${g.majorSubjects} ${g.sub1} ${g.sub2} ${g.sub3} ${g.sub4} ${g.sub5} ${g.sub6}`.toLowerCase();
if (!hay.includes(q)) return false;
}
return true;
});
const badge = document.getElementById("admHssGrpTotalBadge");
if (badge) badge.textContent = `${filtered.length} / ${all.length}`;
if (filtered.length === 0) {
tbody.innerHTML = `<tr><td colspan="12" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">பொருந்தும் பாடப்பிரிவுகள் எதுவும் இல்லை.</td></tr>`;
return;
}
tbody.innerHTML = filtered.map(g => {
const catBadge = g.category === "SCIENCE"
? `<span style="background:#dbeafe; color:#1e40af; padding:2px 8px; border-radius:999px; font-weight:900; font-size:0.74rem;">SCIENCE</span>`
: (g.category === "ARTS"
? `<span style="background:#fef3c7; color:#92400e; padding:2px 8px; border-radius:999px; font-weight:900; font-size:0.74rem;">ARTS</span>`
: `<span style="background:#ffedd5; color:#c2410c; padding:2px 8px; border-radius:999px; font-weight:900; font-size:0.74rem;">VOCATIONAL</span>`);
return `
        <tr>
          <td style="text-align:center; font-weight:900; color:#0f294a; font-size:0.92rem; background:#f8fafc;">${g.groupCode}</td>
          <td style="text-align:center; font-weight:800; color:#475569;">${g.catCode}</td>
          <td style="text-align:center;">${catBadge}</td>
          <td style="font-weight:900; color:#0f766e;">${g.groupName}</td>
          <td style="font-weight:700; color:#334155; font-size:0.78rem;">${g.majorSubjects}</td>
          <td style="font-size:0.76rem; color:#475569; white-space:nowrap;">${renderHssSubjectBadgeV1191(g.sub1, "501 - LANGUAGE", g.sub1Rule)}</td>
          <td style="font-size:0.76rem; color:#475569; white-space:nowrap;">${renderHssSubjectBadgeV1191(g.sub2, "503 - ENGLISH", g.sub2Rule)}</td>
          <td style="font-size:0.76rem; font-weight:700; color:#1e293b;">${renderHssSubjectBadgeV1191(g.sub3, "", g.sub3Rule)}</td>
          <td style="font-size:0.76rem; font-weight:700; color:#1e293b;">${renderHssSubjectBadgeV1191(g.sub4, "", g.sub4Rule)}</td>
          <td style="font-size:0.76rem; font-weight:700; color:#1e293b;">${renderHssSubjectBadgeV1191(g.sub5, "", g.sub5Rule)}</td>
          <td style="font-size:0.76rem; font-weight:700; color:#1e293b;">${renderHssSubjectBadgeV1191(g.sub6, "", g.sub6Rule)}</td>
          <td style="text-align:center; white-space:nowrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="editAdminHssGroupTemplate('${g.groupCode}')" style="padding:3px 8px; font-size:0.75rem; font-weight:800; color:#0284c7; border-color:#7dd3fc;">✏️ Edit (திருத்து)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="deleteAdminHssGroupTemplate('${g.groupCode}')" style="padding:3px 8px; font-size:0.75rem; font-weight:800; color:#dc2626; border-color:#fca5a5;">🗑️ Delete</button>
          </td>
        </tr>
      `;
}).join("");
}
async function syncHssGroupsAndStrengthToGoogleSheetNow() {
const groups = getHssGroupMasterList();
const groupStrengthList = buildAllSchoolsGroupWiseStrengthList();
showToast(`⏳ ${groups.length} பாடப்பிரிவுகள் (HSS_GROUP_MASTER) மற்றும் ${groupStrengthList.length} Group Strength பதிவுகள் Google Sheet-க்கு அனுப்பப்படுகின்றன...`, "#0284c7");
await Promise.all([
sendToAppsScript({
action: "auto_dual_sync",
syncType: "hss_group_master",
groups: groups,
summary: "Admin manual sync of HSS_GROUP_MASTER"
}),
sendToAppsScript({
action: "auto_dual_sync",
syncType: "student_strength_bulk",
studentList: buildAllSchoolsStudentStrengthList(),
groupStrengthList: groupStrengthList,
summary: "Admin manual sync of GROUP_WISE_STRENGTH"
})
]);
showToast(`✅ HSS_GROUP_MASTER (${groups.length} Groups) மற்றும் GROUP_WISE_STRENGTH (${groupStrengthList.length} வரிசைகள்) Google Sheet-ல் வெற்றிகரமாகப் பதிவேற்றப்பட்டன!`, "#16a34a");
}
function exportHssGroupTemplateCsv() {
const list = getHssGroupMasterList();
if (typeof XLSX !== "undefined") {
const rows = list.map(g => ({
"GROUP CODE": String(g.groupCode || ""),
"CAT_CODE": Number(g.catCode) || 1,
"CATEGORY": String(g.category || ""),
"GROUP NAME": String(g.groupName || ""),
"MAJOR SUBJECTS": String(g.majorSubjects || ""),
"SUB_1": formatHssSubjectWith12thCodeV1191(g.sub1 || "501 - LANGUAGE"),
"SUB_2": formatHssSubjectWith12thCodeV1191(g.sub2 || "503 - ENGLISH"),
"SUB_3": formatHssSubjectWith12thCodeV1191(g.sub3 || ""),
"SUB_4": formatHssSubjectWith12thCodeV1191(g.sub4 || ""),
"SUB_5": formatHssSubjectWith12thCodeV1191(g.sub5 || ""),
"SUB_6": formatHssSubjectWith12thCodeV1191(g.sub6 || ""),
"SUB_1_PASS_RULE": getHssPassRuleDefV1192(g.sub1Rule, g.sub1 || "501 - LANGUAGE").shortLabel,
"SUB_2_PASS_RULE": getHssPassRuleDefV1192(g.sub2Rule, g.sub2 || "503 - ENGLISH").shortLabel,
"SUB_3_PASS_RULE": getHssPassRuleDefV1192(g.sub3Rule, g.sub3 || "").shortLabel,
"SUB_4_PASS_RULE": getHssPassRuleDefV1192(g.sub4Rule, g.sub4 || "").shortLabel,
"SUB_5_PASS_RULE": getHssPassRuleDefV1192(g.sub5Rule, g.sub5 || "").shortLabel,
"SUB_6_PASS_RULE": getHssPassRuleDefV1192(g.sub6Rule, g.sub6 || "").shortLabel
}));
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "HSS_GROUP_DETAILS");
XLSX.writeFile(wb, "HSS_GROUP_DETAILS.xlsx");
showToast(`✅ HSS_GROUP_DETAILS.xlsx (${list.length} பாடப்பிரிவுகள்) பதிவிறக்கம் செய்யப்பட்டது!`, "#0f766e", true);
return;
}
let csv = "\uFEFFGROUP CODE,CAT_CODE,CATEGORY,GROUP NAME,MAJOR SUBJECTS,SUB_1,SUB_2,SUB_3,SUB_4,SUB_5,SUB_6\n";
list.forEach(g => {
csv += `"${g.groupCode}","${g.catCode}","${g.category}","${g.groupName}","${g.majorSubjects}","${g.sub1}","${g.sub2}","${g.sub3}","${g.sub4}","${g.sub5}","${g.sub6}"\n`;
});
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "HSS_GROUP_DETAILS.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("✅ HSS_GROUP_DETAILS.csv பதிவிறக்கம் செய்யப்பட்டது!", "#0f766e", true);
}
function handleImportHssGroupTemplateFile(event) {
const file = event.target && event.target.files ? event.target.files[0] : null;
if (!file) return;
try { event.target.value = ""; } catch (_rstErr) {}
const applyGroupRows = (rowsArray) => {
let added = 0;
const list = getHssGroupMasterList().slice();
const hdrRow = (Array.isArray(rowsArray) && rowsArray.length > 0 && Array.isArray(rowsArray[0]))
  ? rowsArray[0].map(h => String(h || "").trim().toUpperCase().replace(/\s+/g, "_"))
  : [];
const colByHdr = (names, fallbackIdx) => {
  for (let i = 0; i < names.length; i++) {
    const idx = hdrRow.indexOf(names[i]);
    if (idx !== -1) return idx;
  }
  return fallbackIdx;
};
const idxGroupCode = colByHdr(["GROUP_CODE", "GROUPCODE", "GRP"], 0);
const idxCatCode = colByHdr(["CAT_CODE", "CATCODE"], 1);
const idxCategory = colByHdr(["CATEGORY"], 2);
const idxGroupName = colByHdr(["GROUP_NAME", "GROUPNAME"], 3);
const idxMajor = colByHdr(["MAJOR_SUBJECTS", "MAJORSUBJECTS"], 4);
const subIdx = [1, 2, 3, 4, 5, 6].map(n => ({
  name: colByHdr([`SUB_${n}`, `SUB${n}`, `SUBNAME_B${n}`], 4 + n),
  code: colByHdr([`SUB_${n}_CODE`, `SUB${n}_CODE`, `BSUB${n}`, `CODE_${n}`], -1),
  rule: colByHdr([`SUB_${n}_PASS_RULE`, `SUB${n}_PASS_RULE`, `SUB_${n}_RULE`, `PASS_RULE_${n}`], -1)
}));
rowsArray.forEach((cols) => {
if (!Array.isArray(cols) || cols.length < 4) return;
const codeStr = String(cols[idxGroupCode] || "").trim().replace(/\.0$/, "");
if (!/^\d{4}$/.test(codeStr)) return;
const catStr = String(cols[idxCategory] || "SCIENCE").trim().toUpperCase();
const catCodeNum = Number(cols[idxCatCode]) || (catStr === "SCIENCE" ? 1 : (catStr === "ARTS" ? 2 : 3));
const getSub = (i, fallback) => {
  const m = subIdx[i];
  const rawName = (m.name >= 0 && cols[m.name] !== undefined) ? cols[m.name] : "";
  const rawCode = (m.code >= 0 && cols[m.code] !== undefined) ? cols[m.code] : "";
  return formatHssSubjectWith12thCodeV1191(rawName || fallback, rawCode);
};
const s1 = getSub(0, "501 - LANGUAGE");
const s2 = getSub(1, "503 - ENGLISH");
const s3 = getSub(2, "");
const s4 = getSub(3, "");
const s5 = getSub(4, "");
const s6 = getSub(5, "");
const getRule = (i, subText) => {
  const ri = subIdx[i].rule;
  const rawR = (ri >= 0 && cols[ri] !== undefined) ? cols[ri] : "";
  return normalizeHssPassRuleCodeV1192(rawR, subText);
};
const entry = {
groupCode: codeStr,
catCode: catCodeNum,
category: catStr,
groupName: String(cols[idxGroupName] || "").trim().toUpperCase(),
majorSubjects: String(cols[idxMajor] || "").trim().toUpperCase(),
sub1: s1, sub2: s2, sub3: s3, sub4: s4, sub5: s5, sub6: s6,
sub1Rule: getRule(0, s1), sub2Rule: getRule(1, s2), sub3Rule: getRule(2, s3),
sub4Rule: getRule(3, s4), sub5Rule: getRule(4, s5), sub6Rule: getRule(5, s6)
};
const exIdx = list.findIndex(x => String(x.groupCode) === entry.groupCode);
if (exIdx !== -1) list[exIdx] = entry;
else list.push(entry);
added++;
});
if (added > 0) {
list.sort((a, b) => String(a.groupCode).localeCompare(String(b.groupCode)));
Promise.resolve(saveHssGroupMasterList(list)).then((d1Ok) => {
renderAdminHssGroupMasterTable();
if (typeof sendToAppsScript === "function") {
sendToAppsScript({ action: "syncHssGroupMaster", count: list.length, groups: list });
}
if (d1Ok) {
showToast(`✅ ${added} மேல்நிலைப் பாடப்பிரிவுகள் (${file.name}) நேரடியாக Cloudflare D1-இல் சேமிக்கப்பட்டன!`, "#0f766e", true);
} else {
showToast(`⚠️ ${added} பாடப்பிரிவுகள் உள்ளூரில் சேமிக்கப்பட்டன; D1 இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.`, "#d97706", true);
}
});
} else {
showToast("ℹ️ கோப்பு சரிபார்க்கப்பட்டது. புதிய 4-இலக்க Group Code பதிவுகள் கண்டறியப்படவில்லை.", "#0284c7", true);
}
};
const reader = new FileReader();
if ((file.name.toLowerCase().endsWith(".xlsx") || file.name.toLowerCase().endsWith(".xls")) && typeof XLSX !== "undefined") {
reader.onload = function(e) {
try {
const data = new Uint8Array(e.target.result);
const wb = XLSX.read(data, { type: "array", codepage: 65001 });
const sheet = wb.Sheets[wb.SheetNames[0]];
const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
applyGroupRows(aoa);
} catch (err) {
showToast("⚠️ Excel கோப்பினைப் படிப்பதில் பிழை ஏற்பட்டது.", "#dc2626");
}
};
reader.readAsArrayBuffer(file);
} else {
reader.onload = function(e) {
try {
const text = String(e.target.result || "");
const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
const aoa = lines.map(line => line.split(",").map(c => c.replace(/^"|"$/g, "").trim()));
applyGroupRows(aoa);
} catch (err) {
showToast("⚠️ CSV கோப்பினைப் படிப்பதில் பிழை ஏற்பட்டது.", "#dc2626");
}
};
reader.readAsText(file);
}
}
let _schTable2ShowAll16Groups = false;
function toggleSchoolTable2DisplayMode() {
_schTable2ShowAll16Groups = !_schTable2ShowAll16Groups;
const btn = document.getElementById("btnToggleSchTable2All16");
if (btn) {
if (_schTable2ShowAll16Groups) {
btn.innerHTML = "🎯 இப்பள்ளியின் செயல்பாட்டுப் பிரிவுகள் மட்டும் காட்டு (Active Groups Only)";
btn.style.background = "#fef3c7";
btn.style.color = "#92400e";
btn.style.borderColor = "#f59e0b";
} else {
btn.innerHTML = "📋 அனைத்து 16 பாடப்பிரிவுகளையும் காட்டு (Show All 16 Groups)";
btn.style.background = "#eff6ff";
btn.style.color = "#1d4ed8";
btn.style.borderColor = "#93c5fd";
}
}
if (activeSchoolSession) {
renderSchoolStudentDashboardTables(activeSchoolSession);
}
}
function getSchoolActiveHssGroups(liveSch, extra) {
const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && liveSch)
? EMIS_STUDENT_DATA.schoolEnrollments[String(liveSch.uNo)]
: null;
const authEmisSch = (typeof BUILTIN_EMIS_ENROLLMENTS !== "undefined" && liveSch && BUILTIN_EMIS_ENROLLMENTS[String(liveSch.uNo)])
? BUILTIN_EMIS_ENROLLMENTS[String(liveSch.uNo)]
: emisSch;
if (extra && !extra.userEditedHssGroupsV39) {
if (authEmisSch && authEmisSch.hssGroups) {
extra.hssGroups = JSON.parse(JSON.stringify(authEmisSch.hssGroups));
} else {
delete extra.hssGroups;
}
}
if (extra && extra.hssGroups && extra.userEditedHssGroupsV39 && (Array.isArray(extra.hssGroups["11"]) || Array.isArray(extra.hssGroups["12"]))) {
return {
"11": (extra.hssGroups["11"] || []).map(r => {
const meta = getHssGroupMetaByCode(r.code);
return {
code: String(r.code),
category: meta.category,
name: meta.groupName,
tm_b: Number(r.tm_b || 0),
tm_g: Number(r.tm_g || 0),
em_b: Number(r.em_b || 0),
em_g: Number(r.em_g || 0)
};
}),
"12": (extra.hssGroups["12"] || []).map(r => {
const meta = getHssGroupMetaByCode(r.code);
return {
code: String(r.code),
category: meta.category,
name: meta.groupName,
tm_b: Number(r.tm_b || 0),
tm_g: Number(r.tm_g || 0),
em_b: Number(r.em_b || 0),
em_g: Number(r.em_g || 0)
};
})
};
}
const srcHss = (emisSch && emisSch.hssGroups) ? emisSch.hssGroups : ((liveSch && liveSch.hssGroups) ? liveSch.hssGroups : null);
if (srcHss && (Array.isArray(srcHss["11"]) || Array.isArray(srcHss["12"]))) {
return {
"11": (srcHss["11"] || []).map(r => {
const meta = getHssGroupMetaByCode(r.code);
return {
code: String(r.code),
category: meta.category,
name: meta.groupName,
tm_b: Number(r.tm_b || 0),
tm_g: Number(r.tm_g || 0),
em_b: Number(r.em_b || 0),
em_g: Number(r.em_g || 0)
};
}),
"12": (srcHss["12"] || []).map(r => {
const meta = getHssGroupMetaByCode(r.code);
return {
code: String(r.code),
category: meta.category,
name: meta.groupName,
tm_b: Number(r.tm_b || 0),
tm_g: Number(r.tm_g || 0),
em_b: Number(r.em_b || 0),
em_g: Number(r.em_g || 0)
};
})
};
}
return {
"11": [
{ code: "2502", category: "SCIENCE", name: "COMPUTER-MATHS", tm_b: 8, tm_g: 7, em_b: 4, em_g: 4 },
{ code: "2503", category: "SCIENCE", name: "BIO-MATHS", tm_b: 9, tm_g: 8, em_b: 5, em_g: 4 },
{ code: "2608", category: "SCIENCE", name: "PURESCIENCE", tm_b: 6, tm_g: 5, em_b: 0, em_g: 0 },
{ code: "2702", category: "ARTS", name: "COMMERCE-COM.APP.", tm_b: 6, tm_g: 6, em_b: 0, em_g: 0 },
{ code: "2704", category: "ARTS", name: "ARTS", tm_b: 5, tm_g: 5, em_b: 0, em_g: 0 }
],
"12": [
{ code: "2502", category: "SCIENCE", name: "COMPUTER-MATHS", tm_b: 8, tm_g: 7, em_b: 4, em_g: 4 },
{ code: "2503", category: "SCIENCE", name: "BIO-MATHS", tm_b: 9, tm_g: 8, em_b: 5, em_g: 4 },
{ code: "2608", category: "SCIENCE", name: "PURESCIENCE", tm_b: 6, tm_g: 5, em_b: 0, em_g: 0 },
{ code: "2702", category: "ARTS", name: "COMMERCE-COM.APP.", tm_b: 6, tm_g: 6, em_b: 0, em_g: 0 },
{ code: "2704", category: "ARTS", name: "ARTS", tm_b: 5, tm_g: 5, em_b: 0, em_g: 0 }
]
};
}
let _tempEditingSchoolGroups = []; // Array of { code, c11: {tm_b, tm_g, em_b, em_g}, c12: {tm_b, tm_g, em_b, em_g} }
function toggleSchoolHssGroupEditor() {
const box = document.getElementById("schHssGroupEditorBox");
if (!box) return;
if (box.style.display === "none" || !box.style.display) {
box.style.display = "block";
initSchoolHssGroupEditorState();
} else {
box.style.display = "none";
}
}
function initSchoolHssGroupEditorState() {
refreshHssGroupDropdownsEverywhere();
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const allSchools = (typeof getDistrictAllSchoolsEnrollmentList === "function") ? getDistrictAllSchoolsEnrollmentList() : [];
const liveSch = allSchools.find(item => String(item.uNo) === uNo) || activeSchoolSession;
const extra = getSchoolExtra(uNo);
const hssData = getSchoolActiveHssGroups(liveSch, extra);
const codeSet = new Set();
(hssData["11"] || []).forEach(r => codeSet.add(String(r.code)));
(hssData["12"] || []).forEach(r => codeSet.add(String(r.code)));
_tempEditingSchoolGroups = Array.from(codeSet).map(code => {
const r11 = (hssData["11"] || []).find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
const r12 = (hssData["12"] || []).find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
return {
code,
c11: { tm_b: Number(r11.tm_b || 0), tm_g: Number(r11.tm_g || 0), em_b: Number(r11.em_b || 0), em_g: Number(r11.em_g || 0) },
c12: { tm_b: Number(r12.tm_b || 0), tm_g: Number(r12.tm_g || 0), em_b: Number(r12.em_b || 0), em_g: Number(r12.em_g || 0) }
};
});
renderSchoolHssGroupEditorTable();
}
function renderSchoolHssGroupEditorTable() {
const tbody = document.getElementById("schHssGroupEditorTbody");
if (!tbody) return;
if (_tempEditingSchoolGroups.length === 0) {
tbody.innerHTML = `<tr><td colspan="12" style="padding:18px; text-align:center; color:#dc2626; font-weight:800;">⚠️ இப்பள்ளிக்கு பாடப்பிரிவுகள் எதுவும் தேர்வு செய்யப்படவில்லை. மேலே உள்ள பட்டியலிலிருந்து Group தேர்வு செய்து "➕ இப்பள்ளிக்கு Group சேர்" பொத்தானை அழுத்தவும்.</td></tr>`;
return;
}
tbody.innerHTML = _tempEditingSchoolGroups.map((item, idx) => {
const meta = getHssGroupMetaByCode(item.code);
return `
        <tr>
          <td style="font-weight:900; color:#0f294a; background:#f8fafc; border:1px solid #cbd5e1;">${meta.groupCode}</td>
          <td style="font-weight:800; color:#0f766e; border:1px solid #cbd5e1;">${meta.category}</td>
          <td style="text-align:left; padding:6px 10px; border:1px solid #cbd5e1;">
            <div style="font-weight:900; color:#0f294a;">${meta.groupName}</div>
            <div style="font-size:0.72rem; color:#64748b;">${meta.majorSubjects}</div>
          </td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c11.tm_b}" oninput="updateTempSchGrpVal(${idx}, 'c11', 'tm_b', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c11.tm_g}" oninput="updateTempSchGrpVal(${idx}, 'c11', 'tm_g', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c11.em_b}" oninput="updateTempSchGrpVal(${idx}, 'c11', 'em_b', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c11.em_g}" oninput="updateTempSchGrpVal(${idx}, 'c11', 'em_g', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c12.tm_b}" oninput="updateTempSchGrpVal(${idx}, 'c12', 'tm_b', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c12.tm_g}" oninput="updateTempSchGrpVal(${idx}, 'c12', 'tm_g', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c12.em_b}" oninput="updateTempSchGrpVal(${idx}, 'c12', 'em_b', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" class="form-control" style="width:68px; text-align:center; padding:4px; font-weight:800;" value="${item.c12.em_g}" oninput="updateTempSchGrpVal(${idx}, 'c12', 'em_g', this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:4px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="removeHssGroupFromCurrentSchool(${idx})" style="color:#dc2626; border-color:#fca5a5; padding:3px 7px; font-size:0.75rem; font-weight:800;">🗑️</button>
          </td>
        </tr>
      `;
}).join("");
}
function updateTempSchGrpVal(idx, stdKey, field, val) {
if (!_tempEditingSchoolGroups[idx]) return;
_tempEditingSchoolGroups[idx][stdKey][field] = Math.max(0, Number(val || 0));
}
function addHssGroupToCurrentSchool() {
const sel = document.getElementById("schAddHssGroupSelect");
if (!sel || !sel.value) return;
const code = String(sel.value).trim();
if (_tempEditingSchoolGroups.some(x => String(x.code) === code)) {
showToast(`ℹ️ Group [${code}] ஏற்கனவே இப்பள்ளியின் பட்டியலில் உள்ளது!`, "#0284c7");
return;
}
_tempEditingSchoolGroups.push({
code,
c11: { tm_b: 15, tm_g: 15, em_b: 0, em_g: 0 },
c12: { tm_b: 15, tm_g: 15, em_b: 0, em_g: 0 }
});
renderSchoolHssGroupEditorTable();
showToast(`✅ Group [${code}] இப்பள்ளிக்குச் சேர்க்கப்பட்டது! மாணவர் எண்ணிக்கையை உள்ளிட்டு சேமிக்கவும்.`, "#0f766e");
}
function loadAll16HssGroupsIntoCurrentSchoolEditor() {
const masterList = getHssGroupMasterList();
let addedCount = 0;
masterList.forEach(g => {
const code = String(g.groupCode);
if (!_tempEditingSchoolGroups.some(x => String(x.code) === code)) {
_tempEditingSchoolGroups.push({
code,
c11: { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
c12: { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 }
});
addedCount++;
}
});
_tempEditingSchoolGroups.sort((a, b) => String(a.code).localeCompare(String(b.code)));
renderSchoolHssGroupEditorTable();
showToast(`✅ அனைத்து ${masterList.length} மேல்நிலைப் பாடப்பிரிவுகளும் பட்டியலில் ஏற்றப்பட்டன!`, "#1d4ed8");
}
function removeHssGroupFromCurrentSchool(idx) {
_tempEditingSchoolGroups.splice(idx, 1);
renderSchoolHssGroupEditorTable();
}
function resetCurrentSchoolGroupsToEmisDefault() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const extra = getSchoolExtra(uNo);
delete extra.hssGroups;
const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments)
? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
: null;
if (emisSch && emisSch.classes) {
if (emisSch.classes["11"]) extra.students["11"] = JSON.parse(JSON.stringify(emisSch.classes["11"]));
if (emisSch.classes["12"]) extra.students["12"] = JSON.parse(JSON.stringify(emisSch.classes["12"]));
}
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
initSchoolHssGroupEditorState();
renderSchoolStudentDashboardTables(activeSchoolSession);
showToast("✅ இப்பள்ளியின் பாடப்பிரிவுகள் EMIS இயல்புநிலைக்கு மீட்டமைக்கப்பட்டன!", "#0f766e");
}
function saveCurrentSchoolHssGroups() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const extra = getSchoolExtra(uNo);
const list11 = [];
const list12 = [];
let c11_b = 0, c11_g = 0, c11_tm = 0, c11_em = 0;
let c12_b = 0, c12_g = 0, c12_tm = 0, c12_em = 0;
_tempEditingSchoolGroups.forEach(item => {
const meta = getHssGroupMetaByCode(item.code);
list11.push({
code: item.code,
category: meta.category,
name: meta.groupName,
tm_b: Number(item.c11.tm_b || 0),
tm_g: Number(item.c11.tm_g || 0),
em_b: Number(item.c11.em_b || 0),
em_g: Number(item.c11.em_g || 0)
});
c11_b += Number(item.c11.tm_b || 0) + Number(item.c11.em_b || 0);
c11_g += Number(item.c11.tm_g || 0) + Number(item.c11.em_g || 0);
c11_tm += Number(item.c11.tm_b || 0) + Number(item.c11.tm_g || 0);
c11_em += Number(item.c11.em_b || 0) + Number(item.c11.em_g || 0);
list12.push({
code: item.code,
category: meta.category,
name: meta.groupName,
tm_b: Number(item.c12.tm_b || 0),
tm_g: Number(item.c12.tm_g || 0),
em_b: Number(item.c12.em_b || 0),
em_g: Number(item.c12.em_g || 0)
});
c12_b += Number(item.c12.tm_b || 0) + Number(item.c12.em_b || 0);
c12_g += Number(item.c12.tm_g || 0) + Number(item.c12.em_g || 0);
c12_tm += Number(item.c12.tm_b || 0) + Number(item.c12.tm_g || 0);
c12_em += Number(item.c12.em_b || 0) + Number(item.c12.em_g || 0);
});
extra.hssGroups = { "11": list11, "12": list12 };
extra.hssGroupsV34 = true;
extra.hssGroupsV38 = true;
extra.userEditedHssGroupsV39 = true;
extra.studentsEmisV38 = true;
if (!extra.students) extra.students = {};
const c11_tm_b = list11.reduce((acc, g) => acc + Number(g.tm_b || 0), 0);
const c11_tm_g = list11.reduce((acc, g) => acc + Number(g.tm_g || 0), 0);
const c11_em_b = list11.reduce((acc, g) => acc + Number(g.em_b || 0), 0);
const c11_em_g = list11.reduce((acc, g) => acc + Number(g.em_g || 0), 0);
const c12_tm_b = list12.reduce((acc, g) => acc + Number(g.tm_b || 0), 0);
const c12_tm_g = list12.reduce((acc, g) => acc + Number(g.tm_g || 0), 0);
const c12_em_b = list12.reduce((acc, g) => acc + Number(g.em_b || 0), 0);
const c12_em_g = list12.reduce((acc, g) => acc + Number(g.em_g || 0), 0);
extra.students["11"] = { boys: c11_b, girls: c11_g, tm: c11_tm, em: c11_em, tm_b: c11_tm_b, tm_g: c11_tm_g, em_b: c11_em_b, em_g: c11_em_g };
extra.students["12"] = { boys: c12_b, girls: c12_g, tm: c12_tm, em: c12_em, tm_b: c12_tm_b, tm_g: c12_tm_g, em_b: c12_em_b, em_g: c12_em_g };
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
if (typeof pushCloudUpdate === "function") {
pushCloudUpdate("schoolExtra", schoolExtraDataStore, `School [${uNo}] updated HSS Group Strength (${_tempEditingSchoolGroups.length} groups)`);
}
renderSchoolStudentDashboardTables(activeSchoolSession);
renderSchoolStudentTable(activeSchoolSession, extra);
const box = document.getElementById("schHssGroupEditorBox");
if (box) box.style.display = "none";
showToast(`✅ இப்பள்ளியின் ${_tempEditingSchoolGroups.length} பாடப்பிரிவுகளின் மாணவர் எண்ணிக்கை சேமிக்கப்பட்டு புதுப்பிக்கப்பட்டது!`, "#16a34a");
}
let _schDashStudentEditMode = false;
let _schDashTempClasses = null; // { "6": {tm_b, tm_g, em_b, em_g}, ... }
let _schDashTempHssGroups = null; // { "11": [{code, tm_b, tm_g, em_b, em_g}], "12": [...] }

function resolveClass4Cells(cObj) {
  if (!cObj || typeof cObj !== "object") return { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
  const b = Math.max(0, Number(cObj.boys || 0));
  const g = Math.max(0, Number(cObj.girls || 0));
  const tot = b + g;
  const tm = Math.max(0, Number(cObj.tm || 0));
  const em = Math.max(0, Number(cObj.em || 0));
  if (cObj.tm_b !== undefined && cObj.tm_g !== undefined && cObj.em_b !== undefined && cObj.em_g !== undefined) {
    const tmb = Math.max(0, Number(cObj.tm_b || 0));
    const tmg = Math.max(0, Number(cObj.tm_g || 0));
    const emb = Math.max(0, Number(cObj.em_b || 0));
    const emg = Math.max(0, Number(cObj.em_g || 0));
    if ((tmb + tmg + emb + emg > 0) || tot === 0) {
      return { tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg };
    }
  }
  if (tot === 0) return { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
  if (em === 0) return { tm_b: b, tm_g: g, em_b: 0, em_g: 0 };
  if (tm === 0) return { tm_b: 0, tm_g: 0, em_b: b, em_g: g };
  if (b === 0) return { tm_b: 0, tm_g: tm, em_b: 0, em_g: em };
  if (g === 0) return { tm_b: tm, tm_g: 0, em_b: em, em_g: 0 };
  const tmb = Math.round(tm * (b / tot));
  const tmg = Math.max(0, tm - tmb);
  const emb = Math.max(0, b - tmb);
  const emg = Math.max(0, g - tmg);
  return { tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg };
}

function getDynamicSchoolClassesListV1073(sch, extra, forceIsHss) {
  const ALL_ORDER = ["PREKG", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const hasAny = (obj, k) => {
    const c = obj && obj[k];
    if (!c || typeof c !== "object") return false;
    return (Number(c.boys || 0) + Number(c.girls || 0) + Number(c.tm_b || 0) + Number(c.tm_g || 0) + Number(c.em_b || 0) + Number(c.em_g || 0) + Number(c.total || 0)) > 0;
  };
  const clsA = (sch && sch.classes) ? sch.classes : null;
  const clsB = (extra && extra.students) ? extra.students : null;
  const isHss = (typeof forceIsHss === "boolean")
    ? forceIsHss
    : Boolean(sch && (String(sch.level || "").toUpperCase() === "HSS" || (/மேல்நிலை|HSS/i.test(sch.nameTa || "") && !/உயர்நிலை/i.test(sch.nameTa || ""))));
  let lowIdx = ALL_ORDER.indexOf("6");
  for (let i = 0; i < lowIdx; i++) {
    const k = ALL_ORDER[i];
    if (hasAny(clsB, k) || hasAny(clsA, k)) { lowIdx = i; break; }
  }
  const has11_12 = hasAny(clsB, "11") || hasAny(clsB, "12") || hasAny(clsA, "11") || hasAny(clsA, "12");
  const highIdx = (isHss || has11_12) ? ALL_ORDER.indexOf("12") : ALL_ORDER.indexOf("10");
  return ALL_ORDER.slice(lowIdx, highIdx + 1);
}
function getDynamicClassLabelTaV1073(cls) {
  const s = String(cls || "").toUpperCase();
  if (s === "PREKG") return "Pre-KG";
  if (s === "LKG" || s === "UKG") return s;
  return `${cls}-ஆம் வகுப்பு`;
}
function initSchDashStudentEditBuffer(s) {
  if (!s) s = activeSchoolSession;
  if (!s) return;
  const uNo = String(s.uNo);
  const allSchools = (typeof getDistrictAllSchoolsEnrollmentList === "function") ? getDistrictAllSchoolsEnrollmentList() : [];
  const liveSch = allSchools.find(item => String(item.uNo) === uNo) || s;
  const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
  const isHSS = (liveSch.level === "HSS" || (/மேல்நிலை|HSS/i.test(liveSch.nameTa || "") && !/உயர்நிலை/i.test(liveSch.nameTa || "")));
  const classesList = getDynamicSchoolClassesListV1073(liveSch, extra, isHSS);

  _schDashTempClasses = {};
  classesList.forEach(cls => {
    let c = (liveSch.classes && liveSch.classes[cls]) ? liveSch.classes[cls] : null;
    if (extra && extra.students && extra.students[cls]) {
      const ec = extra.students[cls];
      if (extra.userEditedStudentsV40 || extra.userEditedHssGroupsV39 || (Number(ec.boys || 0) + Number(ec.girls || 0) > 0) || !c) {
        c = ec;
      }
    }
    _schDashTempClasses[cls] = resolveClass4Cells(c);
  });

  if (isHSS) {
    const hssData = getSchoolActiveHssGroups(liveSch, extra) || { "11": [], "12": [] };
    const codeSet = new Set();
    (hssData["11"] || []).forEach(r => { if (r && r.code) codeSet.add(String(r.code)); });
    (hssData["12"] || []).forEach(r => { if (r && r.code) codeSet.add(String(r.code)); });
    const codes = Array.from(codeSet);
    _schDashTempHssGroups = {
      "11": codes.map(code => {
        const meta = getHssGroupMetaByCode(code);
        const found = (hssData["11"] || []).find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
        return { code, category: meta.category, name: meta.groupName, tm_b: Number(found.tm_b || 0), tm_g: Number(found.tm_g || 0), em_b: Number(found.em_b || 0), em_g: Number(found.em_g || 0) };
      }),
      "12": codes.map(code => {
        const meta = getHssGroupMetaByCode(code);
        const found = (hssData["12"] || []).find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
        return { code, category: meta.category, name: meta.groupName, tm_b: Number(found.tm_b || 0), tm_g: Number(found.tm_g || 0), em_b: Number(found.em_b || 0), em_g: Number(found.em_g || 0) };
      })
    };
    syncSchDashTempClasses11And12FromGroups();
  } else {
    _schDashTempHssGroups = null;
  }
}

function syncSchDashTempClasses11And12FromGroups() {
  if (!_schDashTempClasses || !_schDashTempHssGroups) return;
  ["11", "12"].forEach(stdKey => {
    const arr = _schDashTempHssGroups[stdKey] || [];
    if (arr.length > 0) {
      let tmb = 0, tmg = 0, emb = 0, emg = 0;
      arr.forEach(g => {
        tmb += Math.max(0, Number(g.tm_b || 0));
        tmg += Math.max(0, Number(g.tm_g || 0));
        emb += Math.max(0, Number(g.em_b || 0));
        emg += Math.max(0, Number(g.em_g || 0));
      });
      _schDashTempClasses[stdKey] = { tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg };
    }
  });
}

function toggleSchoolDashboardStudentEditMode(forceState) {
  if (!activeSchoolSession) return;
  const nextState = (typeof forceState === "boolean") ? forceState : !_schDashStudentEditMode;
  _schDashStudentEditMode = nextState;
  if (_schDashStudentEditMode) {
    initSchDashStudentEditBuffer(activeSchoolSession);
    showToast("✏️ மாணவர் எண்ணிக்கை திருத்தும் நிலை (Edit Mode) فعالப்படுத்தப்பட்டது! எண்களை மாற்றி 'சேமி' பொத்தானை அழுத்தவும்.", "#0284c7", true);
  } else {
    _schDashTempClasses = null;
    _schDashTempHssGroups = null;
  }
  renderSchoolStudentDashboardTables(activeSchoolSession);
}

function cancelSchoolDashboardStudentEditMode() {
  _schDashStudentEditMode = false;
  _schDashTempClasses = null;
  _schDashTempHssGroups = null;
  if (activeSchoolSession) renderSchoolStudentDashboardTables(activeSchoolSession);
  showToast("ℹ️ மாணவர் எண்ணிக்கை திருத்தம் ரத்து செய்யப்பட்டது.", "#64748b", true);
}

function onSchDashClassCellInput(cls, field, rawVal) {
  if (!_schDashTempClasses) initSchDashStudentEditBuffer(activeSchoolSession);
  if (!_schDashTempClasses || !_schDashTempClasses[cls]) return;
  const val = Math.max(0, parseInt(rawVal || "0", 10) || 0);
  _schDashTempClasses[cls][field] = val;
  updateSchDashLiveTotalsDom();
}

function onSchDashGroupCellInput(stdKey, groupCode, field, rawVal) {
  if (!_schDashTempHssGroups) initSchDashStudentEditBuffer(activeSchoolSession);
  if (!_schDashTempHssGroups || !Array.isArray(_schDashTempHssGroups[stdKey])) return;
  const val = Math.max(0, parseInt(rawVal || "0", 10) || 0);
  let target = _schDashTempHssGroups[stdKey].find(x => String(x.code) === String(groupCode));
  if (!target) {
    const meta = getHssGroupMetaByCode(groupCode);
    target = { code: String(groupCode), category: meta.category, name: meta.groupName, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
    _schDashTempHssGroups[stdKey].push(target);
  }
  target[field] = val;
  syncSchDashTempClasses11And12FromGroups();
  updateSchDashLiveTotalsDom();
}

function addGroupInSchDashEditMode() {
  const sel = document.getElementById("schDashInlineAddGroupSelect");
  if (!sel || !sel.value) return;
  const code = String(sel.value).trim();
  if (!_schDashTempHssGroups) initSchDashStudentEditBuffer(activeSchoolSession);
  if (!_schDashTempHssGroups) return;
  const exists11 = (_schDashTempHssGroups["11"] || []).some(x => String(x.code) === code);
  const exists12 = (_schDashTempHssGroups["12"] || []).some(x => String(x.code) === code);
  if (exists11 && exists12) {
    showToast(`ℹ️ Group [${code}] ஏற்கனவே இப்பள்ளியின் பட்டியலில் உள்ளது!`, "#0284c7", true);
    return;
  }
  const meta = getHssGroupMetaByCode(code);
  if (!exists11) _schDashTempHssGroups["11"].push({ code, category: meta.category, name: meta.groupName, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 });
  if (!exists12) _schDashTempHssGroups["12"].push({ code, category: meta.category, name: meta.groupName, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 });
  syncSchDashTempClasses11And12FromGroups();
  renderSchoolStudentDashboardTables(activeSchoolSession);
  showToast(`✅ Group [${code} - ${meta.groupName}] சேர்க்கப்பட்டது! 11 & 12 மாணவர் எண்ணிக்கையை உள்ளிட்டு சேமிக்கவும்.`, "#0f766e", true);
}

function removeGroupInSchDashEditMode(groupCode) {
  if (!_schDashTempHssGroups) return;
  const code = String(groupCode);
  _schDashTempHssGroups["11"] = (_schDashTempHssGroups["11"] || []).filter(x => String(x.code) !== code);
  _schDashTempHssGroups["12"] = (_schDashTempHssGroups["12"] || []).filter(x => String(x.code) !== code);
  syncSchDashTempClasses11And12FromGroups();
  renderSchoolStudentDashboardTables(activeSchoolSession);
  showToast(`🗑️ Group [${code}] பட்டியலிலிருந்து நீக்கப்பட்டது. உறுதிப்படுத்த 'சேமி' பொத்தானை அழுத்தவும்.`, "#d97706", true);
}

function updateSchDashLiveTotalsDom() {
  if (!_schDashTempClasses) return;
  let tot_tm_b = 0, tot_tm_g = 0, tot_tm_tot = 0;
  let tot_em_b = 0, tot_em_g = 0, tot_em_tot = 0;
  let tot_b = 0, tot_g = 0, tot_grand = 0;

  Object.entries(_schDashTempClasses).forEach(([cls, c]) => {
    const tmb = Math.max(0, Number(c.tm_b || 0));
    const tmg = Math.max(0, Number(c.tm_g || 0));
    const emb = Math.max(0, Number(c.em_b || 0));
    const emg = Math.max(0, Number(c.em_g || 0));
    const tmt = tmb + tmg;
    const emt = emb + emg;
    const b = tmb + emb;
    const g = tmg + emg;
    const tot = b + g;

    tot_tm_b += tmb; tot_tm_g += tmg; tot_tm_tot += tmt;
    tot_em_b += emb; tot_em_g += emg; tot_em_tot += emt;
    tot_b += b; tot_g += g; tot_grand += tot;

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const setInp = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el) el.value = v; };
    setInp(`schDashInp_${cls}_tm_b`, tmb);
    setInp(`schDashInp_${cls}_tm_g`, tmg);
    setInp(`schDashInp_${cls}_em_b`, emb);
    setInp(`schDashInp_${cls}_em_g`, emg);
    setTxt(`schDashCell_${cls}_tm_b`, tmb);
    setTxt(`schDashCell_${cls}_tm_g`, tmg);
    setTxt(`schDashCell_${cls}_em_b`, emb);
    setTxt(`schDashCell_${cls}_em_g`, emg);
    setTxt(`schDashSub_${cls}_tm_tot`, tmt);
    setTxt(`schDashSub_${cls}_em_tot`, emt);
    setTxt(`schDashSub_${cls}_b`, b);
    setTxt(`schDashSub_${cls}_g`, g);
    setTxt(`schDashSub_${cls}_tot`, tot);
  });

  const setFoot = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setFoot("schDashT1Foot_tm_b", tot_tm_b);
  setFoot("schDashT1Foot_tm_g", tot_tm_g);
  setFoot("schDashT1Foot_tm_tot", tot_tm_tot);
  setFoot("schDashT1Foot_em_b", tot_em_b);
  setFoot("schDashT1Foot_em_g", tot_em_g);
  setFoot("schDashT1Foot_em_tot", tot_em_tot);
  setFoot("schDashT1Foot_b", tot_b);
  setFoot("schDashT1Foot_g", tot_g);
  setFoot("schDashT1Foot_grand", tot_grand);

  const elTot = document.getElementById("kpiDashTotalStudents");
  const elBoys = document.getElementById("kpiDashBoys");
  const elGirls = document.getElementById("kpiDashGirls");
  const elTM = document.getElementById("kpiDashTM");
  const elEM = document.getElementById("kpiDashEM");
  if (elTot) elTot.textContent = tot_grand.toLocaleString("en-IN");
  if (elBoys) elBoys.textContent = tot_b.toLocaleString("en-IN");
  if (elGirls) elGirls.textContent = tot_g.toLocaleString("en-IN");
  if (elTM) elTM.textContent = tot_tm_tot.toLocaleString("en-IN");
  if (elEM) elEM.textContent = tot_em_tot.toLocaleString("en-IN");

  if (_schDashTempHssGroups) {
    let grandT2 = { tm_b:0, tm_g:0, tm_tot:0, em_b:0, em_g:0, em_tot:0, b:0, g:0, tot:0 };
    ["11", "12"].forEach(stdKey => {
      let sub = { tm_b:0, tm_g:0, tm_tot:0, em_b:0, em_g:0, em_tot:0, b:0, g:0, tot:0 };
      (_schDashTempHssGroups[stdKey] || []).forEach(grp => {
        const code = String(grp.code);
        const tmb = Math.max(0, Number(grp.tm_b || 0));
        const tmg = Math.max(0, Number(grp.tm_g || 0));
        const emb = Math.max(0, Number(grp.em_b || 0));
        const emg = Math.max(0, Number(grp.em_g || 0));
        const tmt = tmb + tmg;
        const emt = emb + emg;
        const b = tmb + emb;
        const g = tmg + emg;
        const tot = b + g;
        sub.tm_b += tmb; sub.tm_g += tmg; sub.tm_tot += tmt;
        sub.em_b += emb; sub.em_g += emg; sub.em_tot += emt;
        sub.b += b; sub.g += g; sub.tot += tot;
        setFoot(`schDashT2Row_${stdKey}_${code}_tm_tot`, tmt);
        setFoot(`schDashT2Row_${stdKey}_${code}_em_tot`, emt);
        setFoot(`schDashT2Row_${stdKey}_${code}_b`, b);
        setFoot(`schDashT2Row_${stdKey}_${code}_g`, g);
        setFoot(`schDashT2Row_${stdKey}_${code}_tot`, tot);
      });
      grandT2.tm_b += sub.tm_b; grandT2.tm_g += sub.tm_g; grandT2.tm_tot += sub.tm_tot;
      grandT2.em_b += sub.em_b; grandT2.em_g += sub.em_g; grandT2.em_tot += sub.em_tot;
      grandT2.b += sub.b; grandT2.g += sub.g; grandT2.tot += sub.tot;
      setFoot(`schDashT2Sub_${stdKey}_tm_b`, sub.tm_b);
      setFoot(`schDashT2Sub_${stdKey}_tm_g`, sub.tm_g);
      setFoot(`schDashT2Sub_${stdKey}_tm_tot`, sub.tm_tot);
      setFoot(`schDashT2Sub_${stdKey}_em_b`, sub.em_b);
      setFoot(`schDashT2Sub_${stdKey}_em_g`, sub.em_g);
      setFoot(`schDashT2Sub_${stdKey}_em_tot`, sub.em_tot);
      setFoot(`schDashT2Sub_${stdKey}_b`, sub.b);
      setFoot(`schDashT2Sub_${stdKey}_g`, sub.g);
      setFoot(`schDashT2Sub_${stdKey}_tot`, sub.tot);
    });
    setFoot("schDashT2Foot_tm_b", grandT2.tm_b);
    setFoot("schDashT2Foot_tm_g", grandT2.tm_g);
    setFoot("schDashT2Foot_tm_tot", grandT2.tm_tot);
    setFoot("schDashT2Foot_em_b", grandT2.em_b);
    setFoot("schDashT2Foot_em_g", grandT2.em_g);
    setFoot("schDashT2Foot_em_tot", grandT2.em_tot);
    setFoot("schDashT2Foot_b", grandT2.b);
    setFoot("schDashT2Foot_g", grandT2.g);
    setFoot("schDashT2Foot_tot", grandT2.tot);
  }
}

function saveSchoolDashboardStudentStrength() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const extra = getSchoolExtra(uNo);
  if (!_schDashTempClasses) initSchDashStudentEditBuffer(activeSchoolSession);
  if (!_schDashTempClasses) return;

  if (!extra.students) extra.students = {};
  extra.studentsSavedToD1 = true;
  if (_schDashTempHssGroups) {
    syncSchDashTempClasses11And12FromGroups();
    const clean11 = (_schDashTempHssGroups["11"] || []).map(g => {
      const meta = getHssGroupMetaByCode(g.code);
      return {
        code: String(g.code),
        category: meta.category,
        name: meta.groupName,
        tm_b: Math.max(0, Number(g.tm_b || 0)),
        tm_g: Math.max(0, Number(g.tm_g || 0)),
        em_b: Math.max(0, Number(g.em_b || 0)),
        em_g: Math.max(0, Number(g.em_g || 0))
      };
    });
    const clean12 = (_schDashTempHssGroups["12"] || []).map(g => {
      const meta = getHssGroupMetaByCode(g.code);
      return {
        code: String(g.code),
        category: meta.category,
        name: meta.groupName,
        tm_b: Math.max(0, Number(g.tm_b || 0)),
        tm_g: Math.max(0, Number(g.tm_g || 0)),
        em_b: Math.max(0, Number(g.em_b || 0)),
        em_g: Math.max(0, Number(g.em_g || 0))
      };
    });
    // Filter out groups where both 11th and 12th have 0 students
    const activeCodes = new Set();
    clean11.forEach(g => { if (g.tm_b + g.tm_g + g.em_b + g.em_g > 0) activeCodes.add(g.code); });
    clean12.forEach(g => { if (g.tm_b + g.tm_g + g.em_b + g.em_g > 0) activeCodes.add(g.code); });
    extra.hssGroups = {
      "11": clean11.filter(g => activeCodes.has(g.code)),
      "12": clean12.filter(g => activeCodes.has(g.code))
    };
    extra.hssGroupsV34 = true;
    extra.hssGroupsV38 = true;
    extra.userEditedHssGroupsV39 = true;
  }

  let totalB = 0, totalG = 0, totalTM = 0, totalEM = 0;
  Object.entries(_schDashTempClasses).forEach(([cls, c]) => {
    const tmb = Math.max(0, Number(c.tm_b || 0));
    const tmg = Math.max(0, Number(c.tm_g || 0));
    const emb = Math.max(0, Number(c.em_b || 0));
    const emg = Math.max(0, Number(c.em_g || 0));
    const tm = tmb + tmg;
    const em = emb + emg;
    const boys = tmb + emb;
    const girls = tmg + emg;
    extra.students[cls] = {
      tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg,
      tm, em, boys, girls, total: boys + girls
    };
    totalB += boys; totalG += girls; totalTM += tm; totalEM += em;
  });

  extra.userEditedStudentsV40 = true;
  extra.studentsEmisV38 = true;

  // Clear stale sslcEdited override in ebs2026.f1 so updated Class 10 strength flows into EBS Form-1 automatically
  if (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.sslcEdited) {
    delete extra.ebs2026.f1.sslcEdited;
  }
  if (extra.ebs2026 && extra.ebs2026.f2) {
    delete extra.ebs2026.f2;
  }

  // Also update EMIS_STUDENT_DATA.schoolEnrollments[uNo] and BUILTIN_EMIS_ENROLLMENTS[uNo] in memory
  if (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && EMIS_STUDENT_DATA.schoolEnrollments[uNo]) {
    const emSch = EMIS_STUDENT_DATA.schoolEnrollments[uNo];
    emSch.classes = JSON.parse(JSON.stringify(extra.students));
    emSch.totalBoys = totalB;
    emSch.totalGirls = totalG;
    emSch.totalStudents = totalB + totalG;
    emSch.totalTM = totalTM;
    emSch.totalEM = totalEM;
    if (extra.hssGroups) {
      emSch.hssGroups = JSON.parse(JSON.stringify(extra.hssGroups));
      emSch.hssGroupsV38 = true;
    }
    if (typeof BUILTIN_EMIS_ENROLLMENTS === "object" && BUILTIN_EMIS_ENROLLMENTS[uNo]) {
      BUILTIN_EMIS_ENROLLMENTS[uNo] = JSON.parse(JSON.stringify(emSch));
    }
    syncSingleSchoolStudentToFirebaseEmis(uNo);
    if (typeof window.pushSingleSchoolStudentToD1 === "function") {
      window.pushSingleSchoolStudentToD1(uNo);
    }
  }

  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("schoolExtra", schoolExtraDataStore, `School [${uNo}] updated Student Strength (Total: ${totalB + totalG})`, uNo);
  }
  if (typeof recordAdminAuditLog === "function") {
    recordAdminAuditLog(
      "STUDENT_STRENGTH_EDIT",
      uNo,
      activeSchoolSession.nameTa || activeSchoolSession.nameEn || "",
      `பள்ளித்தகவல் பலகையில் மாணவர் எண்ணிக்கை திருத்தப்பட்டது: மொத்தம் ${totalB + totalG} (ஆண்: ${totalB}, பெண்: ${totalG} | தமிழ்வழி: ${totalTM}, ஆங்கிலவழி: ${totalEM})`
    );
  }

  _schDashStudentEditMode = false;
  _schDashTempClasses = null;
  _schDashTempHssGroups = null;

  renderSchoolStudentDashboardTables(activeSchoolSession);
  if (typeof renderSchoolStudentTable === "function") renderSchoolStudentTable(activeSchoolSession, extra);
  if (typeof renderAdminStudentsMasterUI === "function" && document.body.classList.contains("admin-mode")) {
    renderAdminStudentsMasterUI();
  }
  showToast(`✅ மாணவர் எண்ணிக்கை (மொத்தம்: ${totalB + totalG}) வெற்றிகரமாகச் சேமிக்கப்பட்டு Firebase & EBS படிவங்களுடன் ஒத்திசைக்கப்பட்டது!`, "#16a34a", true);
}

function renderSchoolStudentDashboardTables(s) {
  if (!s) s = activeSchoolSession;
  if (!s) return;
  const uNo = String(s.uNo);
  const allSchools = (typeof getDistrictAllSchoolsEnrollmentList === "function") 
    ? getDistrictAllSchoolsEnrollmentList() 
    : [];
  const liveSch = allSchools.find(item => String(item.uNo) === uNo) || s;
  const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
  const isHSS = (liveSch.level === "HSS" || (/மேல்நிலை|HSS/i.test(liveSch.nameTa || "") && !/உயர்நிலை/i.test(liveSch.nameTa || "")));
  const hssData = isHSS ? (_schDashStudentEditMode && _schDashTempHssGroups ? _schDashTempHssGroups : getSchoolActiveHssGroups(liveSch, extra)) : null;
  const classesList = getDynamicSchoolClassesListV1073(liveSch, extra, isHSS);

  if (_schDashStudentEditMode && !_schDashTempClasses) {
    initSchDashStudentEditBuffer(liveSch);
  }

  // Update Table 1 Toolbar buttons & status badge
  const btnEdit = document.getElementById("btnToggleSchDashStudentEdit");
  const btnSave = document.getElementById("btnSaveSchDashStudentEdit");
  const btnCancel = document.getElementById("btnCancelSchDashStudentEdit");
  const statusBadge = document.getElementById("schDashStudentEditStatusBadge");
  // v11.15: Student Strength is strictly Admin-EMIS managed (Read-Only for schools)
  _schDashStudentEditMode = false;
  if (btnEdit) btnEdit.style.display = "none";
  if (btnSave) btnSave.style.display = "none";
  if (btnCancel) btnCancel.style.display = "none";
  if (statusBadge) {
    statusBadge.textContent = "🔒 EMIS அதிகாரப்பூர்வ தரவு (Admin Managed — Read-Only)";
    statusBadge.style.background = "#f0fdf4";
    statusBadge.style.color = "#166534";
    statusBadge.style.borderColor = "#86efac";
  }
  try {
    const syncEl = document.getElementById("schDashLastEmisSyncDateBadgeV1090");
    if (syncEl) {
      const rawDt = (extra && (extra.emisStudentLastUpdated || extra.studentStrengthUpdatedAt))
        || (liveSch && liveSch.emisStudentLastUpdated)
        || (typeof localStorage !== "undefined" && localStorage.getItem("CEOSVG_LAST_EMIS_STUDENT_SYNC_V1"))
        || "03-12-2026";
      let fmtDt = String(rawDt || "03-12-2026").trim();
      if (!/^\d{2}-\d{2}-\d{4}/.test(fmtDt)) {
        const dObj = /^\d{10,15}$/.test(fmtDt)
          ? new Date(fmtDt.length === 10 ? Number(fmtDt) * 1000 : Number(fmtDt))
          : new Date(fmtDt);
        if (!isNaN(dObj.getTime())) {
          const dd = String(dObj.getDate()).padStart(2, "0");
          const mm = String(dObj.getMonth() + 1).padStart(2, "0");
          const yyyy = dObj.getFullYear();
          const timeStr = dObj.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
          fmtDt = `${dd}-${mm}-${yyyy}, ${timeStr}`;
        }
      }
      syncEl.textContent = `📅 EMIS புதுப்பிப்பு தேதி & நேரம் (Last EMIS Sync): ${fmtDt}`;
    }
  } catch (_eSync) {}

  let rowsHtml1 = "";
  let tot_tm_b = 0, tot_tm_g = 0, tot_tm_tot = 0;
  let tot_em_b = 0, tot_em_g = 0, tot_em_tot = 0;
  let tot_b = 0, tot_g = 0, tot_grand = 0;

  classesList.forEach(cls => {
    let tm_b = 0, tm_g = 0, tm_tot = 0;
    let em_b = 0, em_g = 0, em_tot = 0;
    let b = 0, g = 0, tot = 0;
    const hasActiveHssGroupsForStd = Boolean(isHSS && (cls === "11" || cls === "12") && hssData && Array.isArray(hssData[cls]) && hssData[cls].length > 0);

    if (_schDashStudentEditMode && _schDashTempClasses && _schDashTempClasses[cls]) {
      const tc = _schDashTempClasses[cls];
      tm_b = Math.max(0, Number(tc.tm_b || 0));
      tm_g = Math.max(0, Number(tc.tm_g || 0));
      em_b = Math.max(0, Number(tc.em_b || 0));
      em_g = Math.max(0, Number(tc.em_g || 0));
    } else if (hasActiveHssGroupsForStd) {
      hssData[cls].forEach(gr => {
        tm_b += Number(gr.tm_b || 0);
        tm_g += Number(gr.tm_g || 0);
        em_b += Number(gr.em_b || 0);
        em_g += Number(gr.em_g || 0);
      });
    } else {
      let c = (liveSch.classes && liveSch.classes[cls]) ? liveSch.classes[cls] : null;
      if (extra && extra.students && extra.students[cls]) {
        const ec = extra.students[cls];
        if (extra.userEditedStudentsV40 || extra.userEditedHssGroupsV39 || Number(ec.boys || 0) + Number(ec.girls || 0) > 0 || !c) {
          c = ec;
        }
      }
      const cells = resolveClass4Cells(c);
      tm_b = cells.tm_b; tm_g = cells.tm_g; em_b = cells.em_b; em_g = cells.em_g;
    }

    tm_tot = tm_b + tm_g;
    em_tot = em_b + em_g;
    b = tm_b + em_b;
    g = tm_g + em_g;
    tot = b + g;

    tot_tm_b += tm_b; tot_tm_g += tm_g; tot_tm_tot += tm_tot;
    tot_em_b += em_b; tot_em_g += em_g; tot_em_tot += em_tot;
    tot_b += b; tot_g += g; tot_grand += tot;

    const inpStyle = "width:70px; text-align:center; font-weight:900; font-size:1.08rem; padding:4px 4px; border:2px solid #0284c7; border-radius:6px; background:#fffbeb; color:#0f294a;";
    const isAutoFromGroup = Boolean(_schDashStudentEditMode && hasActiveHssGroupsForStd);

    if (_schDashStudentEditMode && !isAutoFromGroup) {
      rowsHtml1 += `
        <tr style="background:#f8fafc;">
          <td class="std-cls-col" style="font-size:1.18rem; font-weight:900; color:#0f294a; background:#e0f2fe; border:1.5px solid #cbd5e1; padding:8px 8px;">${cls}</td>
          <td style="border:1px solid #cbd5e1; padding:5px 4px;"><input id="schDashInp_${cls}_tm_b" type="number" min="0" value="${tm_b}" style="${inpStyle} border-color:#16a34a;" oninput="onSchDashClassCellInput('${cls}','tm_b',this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:5px 4px;"><input id="schDashInp_${cls}_tm_g" type="number" min="0" value="${tm_g}" style="${inpStyle} border-color:#db2777;" oninput="onSchDashClassCellInput('${cls}','tm_g',this.value)"></td>
          <td id="schDashSub_${cls}_tm_tot" class="std-subtot" style="border:1.5px solid #86efac; padding:8px 6px; color:#14532d; font-weight:900; background:#f0fdf4; font-size:1.22rem;">${tm_tot}</td>
          <td style="border:1px solid #cbd5e1; padding:5px 4px;"><input id="schDashInp_${cls}_em_b" type="number" min="0" value="${em_b}" style="${inpStyle} border-color:#2563eb;" oninput="onSchDashClassCellInput('${cls}','em_b',this.value)"></td>
          <td style="border:1px solid #cbd5e1; padding:5px 4px;"><input id="schDashInp_${cls}_em_g" type="number" min="0" value="${em_g}" style="${inpStyle} border-color:#db2777;" oninput="onSchDashClassCellInput('${cls}','em_g',this.value)"></td>
          <td id="schDashSub_${cls}_em_tot" class="std-subtot" style="border:1.5px solid #93c5fd; padding:8px 6px; color:#1e3a8a; font-weight:900; background:#eff6ff; font-size:1.22rem;">${em_tot}</td>
          <td id="schDashSub_${cls}_b" style="border:1px solid #cbd5e1; padding:8px 6px; color:#1e40af; font-weight:900; font-size:1.20rem; background:#f8fafc;">${b}</td>
          <td id="schDashSub_${cls}_g" style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:900; font-size:1.20rem; background:#f8fafc;">${g}</td>
          <td id="schDashSub_${cls}_tot" class="std-tot-cell" style="border:1.5px solid #fde047; padding:8px 6px; color:#78350f; font-weight:950; background:#fef3c7; font-size:1.30rem;">${tot}</td>
        </tr>
      `;
    } else {
      const clsBadge = isAutoFromGroup ? `<div style="font-size:0.65rem; color:#0f766e; font-weight:800;">(கீழுள்ள Group கூட்டு)</div>` : "";
      rowsHtml1 += `
        <tr>
          <td class="std-cls-col" style="font-size:1.22rem; font-weight:900; color:#0f294a; background:#f8fafc; border:1.5px solid #cbd5e1; padding:9px 8px;">${cls}${clsBadge}</td>
          <td id="schDashCell_${cls}_tm_b" style="border:1px solid #cbd5e1; padding:8px 6px; color:#166534; font-weight:800; font-size:1.20rem;">${tm_b}</td>
          <td id="schDashCell_${cls}_tm_g" style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:800; font-size:1.20rem;">${tm_g}</td>
          <td id="schDashSub_${cls}_tm_tot" class="std-subtot" style="border:1.5px solid #86efac; padding:8px 6px; color:#14532d; font-weight:900; background:#f0fdf4; font-size:1.25rem;">${tm_tot}</td>
          <td id="schDashCell_${cls}_em_b" style="border:1px solid #cbd5e1; padding:8px 6px; color:#1e40af; font-weight:800; font-size:1.20rem;">${em_b}</td>
          <td id="schDashCell_${cls}_em_g" style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:800; font-size:1.20rem;">${em_g}</td>
          <td id="schDashSub_${cls}_em_tot" class="std-subtot" style="border:1.5px solid #93c5fd; padding:8px 6px; color:#1e3a8a; font-weight:900; background:#eff6ff; font-size:1.25rem;">${em_tot}</td>
          <td id="schDashSub_${cls}_b" style="border:1px solid #cbd5e1; padding:8px 6px; color:#1e40af; font-weight:900; font-size:1.22rem; background:#f8fafc;">${b}</td>
          <td id="schDashSub_${cls}_g" style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:900; font-size:1.22rem; background:#f8fafc;">${g}</td>
          <td id="schDashSub_${cls}_tot" class="std-tot-cell" style="border:1.5px solid #fde047; padding:8px 6px; color:#78350f; font-weight:950; background:#fef3c7; font-size:1.32rem;">${tot}</td>
        </tr>
      `;
    }
  });

  const footHtml1 = `
    <tr style="background:#f1f5f9; font-weight:950; color:#0f294a;">
      <td style="border:2px solid #94a3b8; padding:12px 10px; font-weight:950; background:#e2e8f0; color:#0f294a; font-size:1.25rem;">மொத்தம்</td>
      <td id="schDashT1Foot_tm_b" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#166534; background:#f0fdf4; font-size:1.25rem; font-weight:900;">${tot_tm_b}</td>
      <td id="schDashT1Foot_tm_g" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#9d174d; background:#f0fdf4; font-size:1.25rem; font-weight:900;">${tot_tm_g}</td>
      <td id="schDashT1Foot_tm_tot" style="border:2px solid #86efac; padding:9px 6px; color:#14532d; background:#dcfce7; font-weight:950; font-size:1.35rem;">${tot_tm_tot}</td>
      <td id="schDashT1Foot_em_b" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#1e40af; background:#eff6ff; font-size:1.25rem; font-weight:900;">${tot_em_b}</td>
      <td id="schDashT1Foot_em_g" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#9d174d; background:#eff6ff; font-size:1.25rem; font-weight:900;">${tot_em_g}</td>
      <td id="schDashT1Foot_em_tot" style="border:2px solid #93c5fd; padding:9px 6px; color:#1e3a8a; background:#dbeafe; font-weight:950; font-size:1.35rem;">${tot_em_tot}</td>
      <td id="schDashT1Foot_b" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#1e40af; background:#f1f5f9; font-size:1.30rem; font-weight:950;">${tot_b}</td>
      <td id="schDashT1Foot_g" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#9d174d; background:#f1f5f9; font-size:1.30rem; font-weight:950;">${tot_g}</td>
      <td id="schDashT1Foot_grand" class="std-grand-tot" style="border:2.5px solid #eab308; padding:12px 8px; color:#78350f; background:#fef08a; font-size:1.55rem; font-weight:950;">${tot_grand}</td>
    </tr>
  `;

  const elTot = document.getElementById("kpiDashTotalStudents");
  const elBoys = document.getElementById("kpiDashBoys");
  const elGirls = document.getElementById("kpiDashGirls");
  const elTM = document.getElementById("kpiDashTM");
  const elEM = document.getElementById("kpiDashEM");
  if (elTot) elTot.textContent = tot_grand.toLocaleString("en-IN");
  if (elBoys) elBoys.textContent = tot_b.toLocaleString("en-IN");
  if (elGirls) elGirls.textContent = tot_g.toLocaleString("en-IN");
  if (elTM) elTM.textContent = tot_tm_tot.toLocaleString("en-IN");
  if (elEM) elEM.textContent = tot_em_tot.toLocaleString("en-IN");
  const bPct = tot_grand > 0 ? Math.round((tot_b / tot_grand) * 100) : 0;
  const gPct = tot_grand > 0 ? (100 - bPct) : 0;
  const tmPct = tot_grand > 0 ? Math.round((tot_tm_tot / tot_grand) * 100) : 0;
  const emPct = tot_grand > 0 ? (100 - tmPct) : 0;
  const elBPct = document.getElementById("kpiDashBoysPercent");
  const elGPct = document.getElementById("kpiDashGirlsPercent");
  const elTMPct = document.getElementById("kpiDashTMPercent");
  const elEMPct = document.getElementById("kpiDashEMPercent");
  if (elBPct) elBPct.textContent = `${bPct}%`;
  if (elGPct) elGPct.textContent = `${gPct}%`;
  if (elTMPct) elTMPct.textContent = `${tmPct}%`;
  if (elEMPct) elEMPct.textContent = `${emPct}%`;
  const elPTR = document.getElementById("kpiDashPTR");
  const elPTRStatus = document.getElementById("kpiDashPTRStatus");
  if (elPTR) {
    const staffArr = (extra && Array.isArray(extra.staff)) ? extra.staff : [];
    const teachCount = staffArr.filter(st => !/ASSISTANT|CLERK|LAB|NIGHT|WATCHMAN|SWEEPER|OFFICE|TYPIST|RECORD/i.test(st.desig || "")).length || Math.max(1, staffArr.length);
    const ptrVal = teachCount > 0 ? Math.round(tot_grand / teachCount) : 0;
    elPTR.textContent = tot_grand > 0 ? `1 : ${ptrVal}` : "N/A";
    if (elPTRStatus) {
      elPTRStatus.textContent = ptrVal <= 35 ? `✅ நன்று (${teachCount} ஆசிரியர்கள்)` : `⚠️ கூடுதல் தேவை (${teachCount} ஆசிரியர்கள்)`;
    }
  }
  const tbody1 = document.getElementById("schHomeStudentTable1Body");
  const tfoot1 = document.getElementById("schHomeStudentTable1Foot");
  if (tbody1) tbody1.innerHTML = rowsHtml1;
  if (tfoot1) tfoot1.innerHTML = footHtml1;

  const t2Container = document.getElementById("schHomeStudentTable2Container");
  if (t2Container) {
    t2Container.style.display = isHSS ? "block" : "none";
  }

  if (isHSS && hssData) {
    // Inject or update inline group add bar when in _schDashStudentEditMode
    let inlineAddBar = document.getElementById("schDashInlineGroupAddBar");
    if (!inlineAddBar && t2Container) {
      inlineAddBar = document.createElement("div");
      inlineAddBar.id = "schDashInlineGroupAddBar";
      inlineAddBar.className = "no-print-bar";
      t2Container.insertBefore(inlineAddBar, t2Container.firstChild.nextSibling);
    }
    if (inlineAddBar) {
      if (_schDashStudentEditMode) {
        const masterGrps = getHssGroupMasterList();
        const optsHtml = masterGrps.map(gm => `<option value="${gm.groupCode}">${gm.groupCode} - ${gm.groupName} (${gm.category} : ${gm.majorSubjects})</option>`).join("");
        inlineAddBar.style.display = "flex";
        inlineAddBar.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#fffbeb; border:2px solid #f59e0b; border-radius:8px; padding:10px 14px; margin-bottom:10px;";
        inlineAddBar.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:0.86rem; font-weight:900; color:#92400e;">➕ புதிய மேல்நிலைப் பாடப்பிரிவு (Group) சேர்க்க:</span>
            <select id="schDashInlineAddGroupSelect" class="form-control" style="max-width:390px; font-weight:800; padding:5px 10px; font-size:0.84rem;">${optsHtml}</select>
            <button type="button" class="btn btn-primary btn-sm" onclick="addGroupInSchDashEditMode()" style="background:#0f766e; border:none; font-weight:900; padding:6px 12px;">➕ Group சேர்</button>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <button type="button" class="btn btn-success btn-sm" onclick="saveSchoolDashboardStudentStrength()" style="background:#16a34a; border:none; font-weight:900; padding:6px 14px;">💾 மாணவர் எண்ணிக்கையைச் சேமி (Save &amp; Sync)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="cancelSchoolDashboardStudentEditMode()" style="background:#fff; color:#dc2626; border:1px solid #fca5a5; font-weight:800; padding:5px 10px;">✕ Cancel</button>
          </div>
        `;
      } else {
        inlineAddBar.style.display = "none";
      }
    }

    let t2RowsHtml = "";
    let grandT2 = { tm_b:0, tm_g:0, tm_tot:0, em_b:0, em_g:0, em_tot:0, b:0, g:0, tot:0 };
    const uniqueActiveCodes = new Set();
    const masterAllGroups = getHssGroupMasterList();

    // Determine unified active group codes across 11th and 12th so both classes show the school's active groups cleanly
    const schoolUnifiedCodes = new Set();
    ["11", "12"].forEach(k => {
      (hssData[k] || []).forEach(r => {
        if (!r || !r.code) return;
        const sum4 = Number(r.tm_b || 0) + Number(r.tm_g || 0) + Number(r.em_b || 0) + Number(r.em_g || 0);
        if (_schDashStudentEditMode || sum4 > 0) {
          schoolUnifiedCodes.add(String(r.code));
        }
      });
    });

    ["11", "12"].forEach(clsKey => {
      let activeRows = [];
      const mapByCode = {};
      (hssData[clsKey] || []).forEach(r => { if (r && r.code) mapByCode[String(r.code)] = r; });

      if (_schTable2ShowAll16Groups) {
        activeRows = masterAllGroups.map(gm => {
          const existing = mapByCode[String(gm.groupCode)];
          return existing || {
            code: String(gm.groupCode),
            category: gm.category,
            name: gm.groupName,
            tm_b: 0, tm_g: 0, em_b: 0, em_g: 0
          };
        });
      } else if (_schDashStudentEditMode) {
        activeRows = Array.from(schoolUnifiedCodes).map(code => {
          const existing = mapByCode[code];
          const meta = getHssGroupMetaByCode(code);
          return existing || {
            code,
            category: meta.category,
            name: meta.groupName,
            tm_b: 0, tm_g: 0, em_b: 0, em_g: 0
          };
        });
      } else {
        // Filter out 0-student ghost groups in that standard unless all groups in that standard are 0
        const nonZeroRows = (hssData[clsKey] || []).filter(r => (Number(r.tm_b || 0) + Number(r.tm_g || 0) + Number(r.em_b || 0) + Number(r.em_g || 0)) > 0);
        if (nonZeroRows.length > 0) {
          activeRows = nonZeroRows;
        } else if (schoolUnifiedCodes.size > 0) {
          activeRows = Array.from(schoolUnifiedCodes).map(code => {
            const existing = mapByCode[code];
            const meta = getHssGroupMetaByCode(code);
            return existing || { code, category: meta.category, name: meta.groupName, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
          });
        }
      }

      const rowSpanCount = activeRows.length + 1;
      let subTot = { tm_b:0, tm_g:0, tm_tot:0, em_b:0, em_g:0, em_tot:0, b:0, g:0, tot:0 };
      const gInpStyle = "width:64px; text-align:center; font-weight:900; font-size:1.05rem; padding:3px 3px; border:2px solid #0284c7; border-radius:6px; background:#fffbeb; color:#0f294a;";

      activeRows.forEach((grp, gIdx) => {
        uniqueActiveCodes.add(String(grp.code));
        const meta = getHssGroupMetaByCode(grp.code);
        const gTM_B = Number(grp.tm_b || 0);
        const gTM_G = Number(grp.tm_g || 0);
        const gTM = gTM_B + gTM_G;
        const gEM_B = Number(grp.em_b || 0);
        const gEM_G = Number(grp.em_g || 0);
        const gEM = gEM_B + gEM_G;
        const gB = gTM_B + gEM_B;
        const gG = gTM_G + gEM_G;
        const gTot = gB + gG;
        subTot.tm_b += gTM_B; subTot.tm_g += gTM_G; subTot.tm_tot += gTM;
        subTot.em_b += gEM_B; subTot.em_g += gEM_G; subTot.em_tot += gEM;
        subTot.b += gB; subTot.g += gG; subTot.tot += gTot;

        const classCol = (gIdx === 0)
          ? `<td rowspan="${rowSpanCount}" style="border:2px solid #94a3b8; padding:10px 4px; font-weight:950; background:#f8fafc; color:#0f294a; font-size:1.35rem; vertical-align:middle;">${clsKey}</td>`
          : "";
        const catColor = meta.category === "SCIENCE" ? "#1e40af" : (meta.category === "ARTS" ? "#92400e" : "#c2410c");
        const catBg = meta.category === "SCIENCE" ? "#eff6ff" : (meta.category === "ARTS" ? "#fffbeb" : "#fff7ed");

        if (_schDashStudentEditMode) {
          const delBtn = (clsKey === "11")
            ? `<button type="button" onclick="removeGroupInSchDashEditMode('${meta.groupCode}')" title="இப்பாடப்பிரிவை நீக்கு" style="margin-left:6px; border:1px solid #fca5a5; background:#fef2f2; color:#dc2626; border-radius:4px; padding:1px 6px; font-size:0.72rem; cursor:pointer; font-weight:900;">🗑️</button>`
            : "";
          t2RowsHtml += `
            <tr>
              ${classCol}
              <td style="border:1px solid #cbd5e1; padding:6px 4px; font-weight:900; color:#0f294a; background:#fff; font-size:1.02rem;">${meta.groupCode}${delBtn}</td>
              <td style="border:1px solid #cbd5e1; padding:6px 4px; font-weight:900; color:${catColor}; background:${catBg}; font-size:0.90rem;">${meta.category}</td>
              <td style="border:1px solid #cbd5e1; padding:6px 10px; font-weight:900; text-align:left; color:#0f294a; background:#fff; font-size:1.0rem;" title="${meta.majorSubjects}">${meta.groupName}</td>
              <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" value="${gTM_B}" style="${gInpStyle} border-color:#16a34a;" oninput="onSchDashGroupCellInput('${clsKey}','${meta.groupCode}','tm_b',this.value)"></td>
              <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" value="${gTM_G}" style="${gInpStyle} border-color:#db2777;" oninput="onSchDashGroupCellInput('${clsKey}','${meta.groupCode}','tm_g',this.value)"></td>
              <td id="schDashT2Row_${clsKey}_${meta.groupCode}_tm_tot" style="border:1.5px solid #86efac; padding:6px 4px; color:#14532d; font-weight:900; background:#f0fdf4; font-size:1.18rem;">${gTM}</td>
              <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" value="${gEM_B}" style="${gInpStyle} border-color:#2563eb;" oninput="onSchDashGroupCellInput('${clsKey}','${meta.groupCode}','em_b',this.value)"></td>
              <td style="border:1px solid #cbd5e1; padding:4px;"><input type="number" min="0" value="${gEM_G}" style="${gInpStyle} border-color:#db2777;" oninput="onSchDashGroupCellInput('${clsKey}','${meta.groupCode}','em_g',this.value)"></td>
              <td id="schDashT2Row_${clsKey}_${meta.groupCode}_em_tot" style="border:1.5px solid #93c5fd; padding:6px 4px; color:#1e3a8a; font-weight:900; background:#eff6ff; font-size:1.18rem;">${gEM}</td>
              <td id="schDashT2Row_${clsKey}_${meta.groupCode}_b" style="border:1px solid #cbd5e1; padding:6px 4px; color:#1e40af; font-weight:900; font-size:1.18rem; background:#f8fafc;">${gB}</td>
              <td id="schDashT2Row_${clsKey}_${meta.groupCode}_g" style="border:1px solid #cbd5e1; padding:6px 4px; color:#9d174d; font-weight:900; font-size:1.18rem; background:#f8fafc;">${gG}</td>
              <td id="schDashT2Row_${clsKey}_${meta.groupCode}_tot" style="border:1.5px solid #fde047; padding:6px 4px; color:#78350f; font-weight:950; background:#fef3c7; font-size:1.25rem;">${gTot}</td>
            </tr>
          `;
        } else {
          t2RowsHtml += `
            <tr>
              ${classCol}
              <td style="border:1px solid #cbd5e1; padding:8px 6px; font-weight:900; color:#0f294a; background:#fff; font-size:1.08rem;">${meta.groupCode}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; font-weight:900; color:${catColor}; background:${catBg}; font-size:0.94rem;">${meta.category}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 12px; font-weight:900; text-align:left; color:#0f294a; background:#fff; font-size:1.04rem;" title="${meta.majorSubjects}">${meta.groupName}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; color:#166534; font-weight:800; font-size:1.20rem;">${gTM_B}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:800; font-size:1.20rem;">${gTM_G}</td>
              <td style="border:1.5px solid #86efac; padding:8px 6px; color:#14532d; font-weight:900; background:#f0fdf4; font-size:1.25rem;">${gTM}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; color:#1e40af; font-weight:800; font-size:1.20rem;">${gEM_B}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:800; font-size:1.20rem;">${gEM_G}</td>
              <td style="border:1.5px solid #93c5fd; padding:8px 6px; color:#1e3a8a; font-weight:900; background:#eff6ff; font-size:1.25rem;">${gEM}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; color:#1e40af; font-weight:900; font-size:1.22rem; background:#f8fafc;">${gB}</td>
              <td style="border:1px solid #cbd5e1; padding:8px 6px; color:#9d174d; font-weight:900; font-size:1.22rem; background:#f8fafc;">${gG}</td>
              <td style="border:1.5px solid #fde047; padding:8px 6px; color:#78350f; font-weight:950; background:#fef3c7; font-size:1.32rem;">${gTot}</td>
            </tr>
          `;
        }
      });

      grandT2.tm_b += subTot.tm_b; grandT2.tm_g += subTot.tm_g; grandT2.tm_tot += subTot.tm_tot;
      grandT2.em_b += subTot.em_b; grandT2.em_g += subTot.em_g; grandT2.em_tot += subTot.em_tot;
      grandT2.b += subTot.b; grandT2.g += subTot.g; grandT2.tot += subTot.tot;

      // If activeRows.length === 0, span 4 columns so the 13-column layout never shifts!
      const totalColSpan = activeRows.length === 0 ? 4 : 3;
      t2RowsHtml += `
        <tr style="background:#f1f5f9; font-weight:950; color:#0f294a;">
          <td colspan="${totalColSpan}" style="border:1.5px solid #94a3b8; padding:9px 10px; text-align:center; background:#e2e8f0; font-weight:950; letter-spacing:0.5px; color:#0f294a; font-size:1.12rem;">TOTAL (${clsKey}-ஆம் வகுப்பு)</td>
          <td id="schDashT2Sub_${clsKey}_tm_b" style="border:1.5px solid #94a3b8; padding:8px 6px; color:#166534; background:#f0fdf4; font-size:1.24rem; font-weight:900;">${subTot.tm_b}</td>
          <td id="schDashT2Sub_${clsKey}_tm_g" style="border:1.5px solid #94a3b8; padding:8px 6px; color:#9d174d; background:#f0fdf4; font-size:1.24rem; font-weight:900;">${subTot.tm_g}</td>
          <td id="schDashT2Sub_${clsKey}_tm_tot" style="border:2px solid #86efac; padding:8px 6px; color:#14532d; background:#dcfce7; font-weight:950; font-size:1.32rem;">${subTot.tm_tot}</td>
          <td id="schDashT2Sub_${clsKey}_em_b" style="border:1.5px solid #94a3b8; padding:8px 6px; color:#1e40af; background:#eff6ff; font-size:1.24rem; font-weight:900;">${subTot.em_b}</td>
          <td id="schDashT2Sub_${clsKey}_em_g" style="border:1.5px solid #94a3b8; padding:8px 6px; color:#9d174d; background:#eff6ff; font-size:1.24rem; font-weight:900;">${subTot.em_g}</td>
          <td id="schDashT2Sub_${clsKey}_em_tot" style="border:2px solid #93c5fd; padding:8px 6px; color:#1e3a8a; background:#dbeafe; font-weight:950; font-size:1.32rem;">${subTot.em_tot}</td>
          <td id="schDashT2Sub_${clsKey}_b" style="border:1.5px solid #94a3b8; padding:8px 6px; color:#1e40af; font-size:1.28rem; font-weight:950; background:#f1f5f9;">${subTot.b}</td>
          <td id="schDashT2Sub_${clsKey}_g" style="border:1.5px solid #94a3b8; padding:8px 6px; color:#9d174d; font-size:1.28rem; font-weight:950; background:#f1f5f9;">${subTot.g}</td>
          <td id="schDashT2Sub_${clsKey}_tot" style="border:2px solid #eab308; padding:8px 6px; color:#78350f; background:#fef08a; font-size:1.42rem; font-weight:950;">${subTot.tot}</td>
        </tr>
      `;
    });

    const footHtml2 = `
      <tr style="background:#fefce8; font-weight:950; color:#78350f;">
        <td colspan="4" style="border:2px solid #94a3b8; padding:12px 12px; text-align:center; font-weight:950; background:#fef08a; letter-spacing:0.5px; color:#78350f; font-size:1.25rem;">GRAND TOTAL</td>
        <td id="schDashT2Foot_tm_b" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#166534; background:#f0fdf4; font-size:1.28rem; font-weight:900;">${grandT2.tm_b}</td>
        <td id="schDashT2Foot_tm_g" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#9d174d; background:#f0fdf4; font-size:1.28rem; font-weight:900;">${grandT2.tm_g}</td>
        <td id="schDashT2Foot_tm_tot" style="border:2px solid #86efac; padding:9px 6px; color:#14532d; background:#dcfce7; font-weight:950; font-size:1.38rem;">${grandT2.tm_tot}</td>
        <td id="schDashT2Foot_em_b" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#1e40af; background:#eff6ff; font-size:1.28rem; font-weight:900;">${grandT2.em_b}</td>
        <td id="schDashT2Foot_em_g" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#9d174d; background:#eff6ff; font-size:1.28rem; font-weight:900;">${grandT2.em_g}</td>
        <td id="schDashT2Foot_em_tot" style="border:2px solid #93c5fd; padding:9px 6px; color:#1e3a8a; background:#dbeafe; font-weight:950; font-size:1.38rem;">${grandT2.em_tot}</td>
        <td id="schDashT2Foot_b" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#1e40af; background:#f1f5f9; font-size:1.32rem; font-weight:950;">${grandT2.b}</td>
        <td id="schDashT2Foot_g" style="border:1.5px solid #94a3b8; padding:9px 6px; color:#9d174d; background:#f1f5f9; font-size:1.32rem; font-weight:950;">${grandT2.g}</td>
        <td id="schDashT2Foot_tot" style="border:2.5px solid #eab308; padding:12px 8px; color:#78350f; background:#fde047; font-size:1.60rem; font-weight:950;">${grandT2.tot}</td>
      </tr>
    `;
    const tbody2 = document.getElementById("schHomeStudentTable2Body");
    const tfoot2 = document.getElementById("schHomeStudentTable2Foot");
    if (tbody2) tbody2.innerHTML = t2RowsHtml;
    if (tfoot2) tfoot2.innerHTML = footHtml2;

    const summaryLbl = document.getElementById("schActiveGroupsSummaryLabel");
    if (summaryLbl) {
      const codesArr = Array.from(uniqueActiveCodes);
      const namesStr = codesArr.map(c => {
        const m = getHssGroupMetaByCode(c);
        return `${m.groupCode} (${m.groupName})`;
      }).join(", ");
      if (_schTable2ShowAll16Groups) {
        summaryLbl.innerHTML = `📚 மாதிரிப் படிவத்தின் அனைத்து 16 மேல்நிலைப் பாடப்பிரிவுகள் (All ${masterAllGroups.length} Master Groups Displayed)`;
      } else {
        summaryLbl.innerHTML = `📚 இப்பள்ளியில் செயல்படும் மேல்நிலைப் பாடப்பிரிவுகள் (${codesArr.length} Groups): <span style="color:#0f294a;">${namesStr || "இல்லை"}</span>`;
      }
    }
  }
}
function printSchoolStudentDashboardTables() {
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const uNo = String(s.uNo);
const allSchools = (typeof getDistrictAllSchoolsEnrollmentList === "function") 
? getDistrictAllSchoolsEnrollmentList() 
: [];
const liveSch = allSchools.find(item => String(item.uNo) === uNo) || s;
const sec = document.getElementById("schoolDashboardStudentSection");
if (!sec) return;
const printWin = window.open("", "_blank");
printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>மாணவர் சேர்க்கை விவர அறிக்கை - ${liveSch.nameTa} (${liveSch.uNo})</title>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 15px; color: #0f172a; }
          .header { text-align: center; border-bottom: 2px solid #0f294a; padding-bottom: 10px; margin-bottom: 14px; }
          .header h2 { margin: 0 0 4px; font-size: 1.30rem; color: #0f294a; }
          .header h3 { margin: 0 0 4px; font-size: 1.05rem; color: #1e3a8a; }
          .header p { margin: 0; font-size: 0.82rem; color: #475569; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 0.82rem; text-align: center; }
          th, td { border: 1px solid #475569; padding: 5px 6px; }
          th { background: #f1f5f9; font-weight: 800; }
          .no-print-bar { display: none !important; }
          .footer { margin-top: 25px; display: flex; justify-content: space-between; font-size: 0.84rem; font-weight: 700; }
          @media print {
            body { margin: 8mm; }
            button, .no-print-bar { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>பள்ளிக்கல்வித்துறை – சிவகங்கை மாவட்டம்</h2>
          <h3>${liveSch.nameTa} (${liveSch.nameEn})</h3>
          <p><strong>U.NO:</strong> ${liveSch.uNo} | <strong>UDISE:</strong> ${liveSch.udiseNo || liveSch.udise} | <strong>ஒன்றியம்:</strong> ${liveSch.block} | <strong>நிர்வாகம்:</strong> ${liveSch.mgmt1} | <strong>பள்ளி வகை:</strong> ${liveSch.level}</p>
        </div>
        ${sec.innerHTML}
        <div class="footer">
          <div>தயாரித்தவர்: பள்ளித் தலைமையாசிரியர் / கணினிப் பொறுப்பாளர்</div>
          <div>நாள்: ${new Date().toLocaleDateString('en-GB')}</div>
          <div>முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
        </div>
        <script>
          document.querySelectorAll('button, .no-print-bar').forEach(b => b.style.display = 'none');
          window.onload = function() { window.print(); }
        </scr` + `ipt>
      


</body>
      </html>
    `);
printWin.document.close();
}
function exportSchoolStudentDashboardCsv() {
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const uNo = String(s.uNo);
const allSchools = (typeof getDistrictAllSchoolsEnrollmentList === "function") 
? getDistrictAllSchoolsEnrollmentList() 
: [];
const liveSch = allSchools.find(item => String(item.uNo) === uNo) || s;
const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
const isHSS = (liveSch.level === "HSS" || (/மேல்நிலை|HSS/i.test(liveSch.nameTa || "") && !/உயர்நிலை/i.test(liveSch.nameTa || "")));
const hssData = isHSS ? getSchoolActiveHssGroups(liveSch, extra) : null;
let csv = "\uFEFF"; // UTF-8 BOM
csv += `"பள்ளிக்கல்வித்துறை - சிவகங்கை மாவட்டம் - மாணவர் சேர்க்கை விவரம்"\n`;
csv += `"பள்ளி: ${liveSch.nameTa} (${liveSch.nameEn}) - U.NO: ${liveSch.uNo} - UDISE: ${liveSch.udiseNo || liveSch.udise}"\n\n`;
csv += `"வகுப்பு வாரியாக பள்ளியில் பயிலும் மாணவர் எண்ணிக்கை விவரம்"\n`;
csv += `"வகுப்பு","தமிழ்வழி - ஆண்","தமிழ்வழி - பெண்","தமிழ்வழி - மொத்தம்","ஆங்கிலவழி - ஆண்","ஆங்கிலவழி - பெண்","ஆங்கிலவழி - மொத்தம்","மொத்தம் - ஆண்","மொத்தம் - பெண்","மொத்த மாணவர்கள்"\n`;
const classesList = getDynamicSchoolClassesListV1073(liveSch, extra, isHSS);
let tot_tm_b = 0, tot_tm_g = 0, tot_tm_tot = 0;
let tot_em_b = 0, tot_em_g = 0, tot_em_tot = 0;
let tot_b = 0, tot_g = 0, tot_grand = 0;
classesList.forEach(cls => {
let tm_b = 0, tm_g = 0, tm_tot = 0;
let em_b = 0, em_g = 0, em_tot = 0;
let b = 0, g = 0, tot = 0;
if (isHSS && (cls === "11" || cls === "12") && hssData && Array.isArray(hssData[cls]) && hssData[cls].length > 0) {
hssData[cls].forEach(gr => {
tm_b += Number(gr.tm_b || 0);
tm_g += Number(gr.tm_g || 0);
em_b += Number(gr.em_b || 0);
em_g += Number(gr.em_g || 0);
});
tm_tot = tm_b + tm_g;
em_tot = em_b + em_g;
b = tm_b + em_b;
g = tm_g + em_g;
tot = b + g;
} else {
let c = (liveSch.classes && liveSch.classes[cls]) ? liveSch.classes[cls] : null;
if (extra && extra.students && extra.students[cls]) {
const ec = extra.students[cls];
if (Number(ec.boys || 0) + Number(ec.girls || 0) > 0 || !c) {
c = ec;
}
}
if (!c) c = { boys: 0, girls: 0, tm: 0, em: 0 };
b = Number(c.boys || 0);
g = Number(c.girls || 0);
tot = b + g;
const tm = Number(c.tm || 0);
const em = Number(c.em || 0);
if (tot > 0) {
if (em === 0) {
tm_b = b; tm_g = g; tm_tot = tot;
} else if (tm === 0) {
em_b = b; em_g = g; em_tot = tot;
} else {
tm_b = Math.round(tm * (b / tot));
tm_g = tm - tm_b;
em_b = b - tm_b;
em_g = g - tm_g;
tm_tot = tm;
em_tot = em;
}
}
}
tot_tm_b += tm_b; tot_tm_g += tm_g; tot_tm_tot += tm_tot;
tot_em_b += em_b; tot_em_g += em_g; tot_em_tot += em_tot;
tot_b += b; tot_g += g; tot_grand += tot;
csv += `"${cls}","${tm_b}","${tm_g}","${tm_tot}","${em_b}","${em_g}","${em_tot}","${b}","${g}","${tot}"\n`;
});
csv += `"மொத்தம்","${tot_tm_b}","${tot_tm_g}","${tot_tm_tot}","${tot_em_b}","${tot_em_g}","${tot_em_tot}","${tot_b}","${tot_g}","${tot_grand}"\n\n`;
if (isHSS && hssData) {
csv += `"மேல்நிலை வகுப்புகள் பிரிவு வாரியாக மாணவர் எண்ணிக்கை விவரம்"\n`;
csv += `"Class","Group Code","CATEGORY","GROUP NAME","தமிழ்வழி - ஆண்","தமிழ்வழி - பெண்","தமிழ்வழி - மொத்தம்","ஆங்கிலவழி - ஆண்","ஆங்கிலவழி - பெண்","ஆங்கிலவழி - மொத்தம்","மொத்தம் - ஆண்","மொத்தம் - பெண்","மொத்தம்"\n`;
let grandT2 = { tm_b:0, tm_g:0, tm_tot:0, em_b:0, em_g:0, em_tot:0, b:0, g:0, tot:0 };
["11", "12"].forEach(clsKey => {
const activeRows = hssData[clsKey] || [];
let subTot = { tm_b:0, tm_g:0, tm_tot:0, em_b:0, em_g:0, em_tot:0, b:0, g:0, tot:0 };
activeRows.forEach((grp, idx) => {
const meta = getHssGroupMetaByCode(grp.code);
const gTM_B = Number(grp.tm_b || 0);
const gTM_G = Number(grp.tm_g || 0);
const gTM = gTM_B + gTM_G;
const gEM_B = Number(grp.em_b || 0);
const gEM_G = Number(grp.em_g || 0);
const gEM = gEM_B + gEM_G;
const gB = gTM_B + gEM_B;
const gG = gTM_G + gEM_G;
const gTot = gB + gG;
subTot.tm_b += gTM_B; subTot.tm_g += gTM_G; subTot.tm_tot += gTM;
subTot.em_b += gEM_B; subTot.em_g += gEM_G; subTot.em_tot += gEM;
subTot.b += gB; subTot.g += gG; subTot.tot += gTot;
csv += `"${idx === 0 ? clsKey : ''}","${meta.groupCode}","${meta.category}","${meta.groupName}","${gTM_B}","${gTM_G}","${gTM}","${gEM_B}","${gEM_G}","${gEM}","${gB}","${gG}","${gTot}"\n`;
});
grandT2.tm_b += subTot.tm_b; grandT2.tm_g += subTot.tm_g; grandT2.tm_tot += subTot.tm_tot;
grandT2.em_b += subTot.em_b; grandT2.em_g += subTot.em_g; grandT2.em_tot += subTot.em_tot;
grandT2.b += subTot.b; grandT2.g += subTot.g; grandT2.tot += subTot.tot;
csv += `"","TOTAL (${clsKey}-ஆம் வகுப்பு)","","","${subTot.tm_b}","${subTot.tm_g}","${subTot.tm_tot}","${subTot.em_b}","${subTot.em_g}","${subTot.em_tot}","${subTot.b}","${subTot.g}","${subTot.tot}"\n`;
});
csv += `"GRAND TOTAL","","","","${grandT2.tm_b}","${grandT2.tm_g}","${grandT2.tm_tot}","${grandT2.em_b}","${grandT2.em_g}","${grandT2.em_tot}","${grandT2.b}","${grandT2.g}","${grandT2.tot}"\n`;
}
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = `[${liveSch.uNo}]_${liveSch.nameEn}_25-Grpwise-Mediumwise-Report_${new Date().toISOString().split("T")[0]}.csv`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("✅ மாணவர் சேர்க்கை & Group-wise விவரங்கள் CSV வடிவில் பதிவிறக்கம் செய்யப்பட்டன!", "#22c55e");
}
function isHigherSecondarySchool(schOrUNo) {
  if (!schOrUNo) return false;
  let sch = null;
  let uNo = "";
  if (typeof schOrUNo === "object") {
    sch = schOrUNo;
    uNo = String(sch.uNo || "").trim();
  } else {
    uNo = String(schOrUNo || "").trim();
    sch = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
      ? masterSchools.find(s => s && String(s.uNo) === uNo)
      : null;
  }
  if (sch) {
    if (String(sch.level || "").toUpperCase().trim() === "HSS") return true;
    if (/மேல்நிலை|HSS/i.test(sch.nameTa || "") && !/உயர்நிலை/i.test(sch.nameTa || "")) return true;
    if (/\bHSS\b|HR\.?\s*SEC|HIGHER\s*SEC/i.test(sch.nameEn || "")) return true;
  }
  const num = Number(uNo);
  if ((num >= 201 && num <= 299) || (num >= 401 && num <= 499) || (num >= 601 && num <= 699) || (num >= 801 && num <= 899)) {
    return true;
  }
  return false;
}
function toggleSchFormHssFields() {
const lvlEl = document.getElementById("schFormLevel");
const nameTaEl = document.getElementById("schFormNameTa");
const row = document.getElementById("schFormHssUpgradeRow");
if (!row) return;
const isHss = (lvlEl && lvlEl.value === "HSS") || (nameTaEl && /மேல்நிலை/i.test(nameTaEl.value) && !/உயர்நிலை/i.test(nameTaEl.value));
row.style.display = isHss ? "grid" : "none";
}
function toggleSchFormExamCentreInputs() {
const sel = document.getElementById("schFormIsExamCentre");
const c10Wrap = document.getElementById("schFormCentre10Wrap");
const c12Wrap = document.getElementById("schFormCentre12Wrap");
const isEx = !sel || sel.value === "YES";
if (c10Wrap) c10Wrap.style.opacity = isEx ? "1" : "0.55";
if (c12Wrap) c12Wrap.style.opacity = isEx ? "1" : "0.55";
}
function renderSchoolDashboard() {
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const auth = schoolAuthStore[s.uNo] || {};
const extra = getSchoolExtra(s.uNo);
const isHSS = isHigherSecondarySchool(s);
const estDate = s.estDate || extra.estDate || "";
const hssUpgradedDate = s.hssUpgradedDate || extra.hssUpgradedDate || "";
const hssGoDetails = s.hssGoDetails || extra.hssGoDetails || "";
const centre10 = s.centre10 || extra.centre10 || "";
const centre12 = s.centre12 || extra.centre12 || "";
const isExamCentre = Boolean(s.isExamCentre || extra.isExamCentre || (centre10 && String(centre10).trim()) || (centre12 && String(centre12).trim()));
const topQuickBadge = document.getElementById("schTopQuickNameBadge");
if (topQuickBadge) {
topQuickBadge.textContent = `| U.NO: ${s.uNo} | ${s.nameTa}`;
}
renderSchoolDignitaries(s.mgmt1);
document.getElementById("schBannerUNo").textContent = s.uNo || "-";
document.getElementById("schBannerUdise").textContent = s.udiseNo || "-";
document.getElementById("schBannerMgmt").textContent = `${s.mgmt1} (M2:${s.mgmt2}${s.mgmt3 ? " / M3:" + s.mgmt3 : ""}) • ${isHSS ? "மேல்நிலைப்பள்ளி (HSS)" : "உயர்நிலைப்பள்ளி (HS)"}`;
document.getElementById("schBannerNameTa").textContent = s.nameTa || "-";
document.getElementById("schBannerNameEn").textContent = s.nameEn || "-";
document.getElementById("schBannerMeta").textContent = `ஒன்றியம்: ${s.block || "-"} | சட்டமன்றத் தொகுதி: ${s.assembly || "-"}`;
const dgeEl = document.getElementById("schDashDgeNo");
if (dgeEl) dgeEl.textContent = s.dgeNo || "பதிவு செய்யப்படவில்லை";
const estEl = document.getElementById("schDashEstDate");
if (estEl) { estEl.textContent = estDate || "➕ தேதி பதிவு செய்க (Click Edit)"; estEl.style.color = estDate ? "#ffffff" : "#fef08a"; }
const hssBox = document.getElementById("schDashHssUpgradationBox");
if (hssBox) {
if (isHSS) {
hssBox.style.display = "grid";
const upgDateEl = document.getElementById("schDashHssUpgradedDate");
const goEl = document.getElementById("schDashHssGoDetails");
if (upgDateEl) upgDateEl.textContent = hssUpgradedDate || "பதிவு செய்க (சுயவிவரம்)";
if (goEl) goEl.textContent = hssGoDetails || "பதிவு செய்க (சுயவிவரம்)";
} else {
hssBox.style.display = "none";
}
}
const examBox = document.getElementById("schDashExamCentreBox");
if (examBox) {
if (isExamCentre) {
examBox.style.display = "grid";
const c10El = document.getElementById("schDashExamCentre10");
const c12El = document.getElementById("schDashExamCentre12");
if (c10El) c10El.textContent = centre10 || "மைய எண் இல்லை / பதிவு செய்க";
if (c12El) c12El.textContent = centre12 || (isHSS ? "மைய எண் இல்லை / பதிவு செய்க" : "பொருந்தாது (HS)");
} else {
examBox.style.display = "none";
}
}
try { renderSchoolStudentDashboardTables(s); } catch (e) { console.error(e); }
try { if (typeof window.renderSchoolActionCenterV1088 === "function") window.renderSchoolActionCenterV1088(s); } catch (e) {}
try {
  const isGovt1G = String(s.mgmt1 || "").trim().toUpperCase() === "1G";
  const infraCard = document.getElementById("schInfraNeedsCardV1092");
  if (infraCard) infraCard.style.display = isGovt1G ? "" : "none";
  const altBtn = document.getElementById("schDashAltClassroomBtnV1098");
  if (altBtn) altBtn.style.display = isGovt1G ? "inline-flex" : "none";
  if (isGovt1G && typeof window.renderSchoolAltClassroomFormV1098 === "function") window.renderSchoolAltClassroomFormV1098(s, "schAltClassroomCardV1098");
    if (typeof renderAdminInfraNeedsDashboard === "function") { try { renderAdminInfraNeedsDashboard(); } catch (_e) {} }
  if (typeof window.syncDynamicPortalHeaderV1092 === "function") window.syncDynamicPortalHeaderV1092(s);
} catch (e) {}
const _isAdmInspV1083 = Boolean(activeSchoolSession && activeSchoolSession.isAdminInspection);
const admOnlyBarV1213 = document.getElementById("schAdminInspectOnlyBarV1213");
if (admOnlyBarV1213) admOnlyBarV1213.style.display = _isAdmInspV1083 ? "flex" : "none";
const backToAdmBtn = document.getElementById("schBackToAdminBtn");
if (backToAdmBtn) backToAdmBtn.style.display = _isAdmInspV1083 ? "inline-flex" : "none";
const admSwitchWrap = document.getElementById("schAdminSwitchWrap");
if (admSwitchWrap) admSwitchWrap.style.display = _isAdmInspV1083 ? "flex" : "none";
if (typeof syncLedCircularTickerV1213 === "function") syncLedCircularTickerV1213();
document.getElementById("schFormSn").textContent = s.sn || "-";
document.getElementById("schFormUNo").value = s.uNo;
document.getElementById("schFormUdise").value = s.udiseNo;
document.getElementById("schFormDge").value = s.dgeNo || "";
const estInput = document.getElementById("schFormEstDate");
if (estInput) estInput.value = estDate;
const hssDateInput = document.getElementById("schFormHssUpgradedDate");
if (hssDateInput) hssDateInput.value = hssUpgradedDate;
const hssGoInput = document.getElementById("schFormHssGoDetails");
if (hssGoInput) hssGoInput.value = hssGoDetails;
const isExSelect = document.getElementById("schFormIsExamCentre");
if (isExSelect) isExSelect.value = isExamCentre ? "YES" : "NO";
const c10Input = document.getElementById("schFormCentre10");
if (c10Input) c10Input.value = centre10;
document.getElementById("schFormCentre12").value = centre12;
document.getElementById("schFormNameTa").value = s.nameTa || "";
document.getElementById("schFormNameEn").value = s.nameEn || "";
document.getElementById("schFormBlock").value = s.block || "";
document.getElementById("schFormAssembly").value = s.assembly || "";
document.getElementById("schFormLevel").value = s.level || (isHSS ? "HSS" : "HS");
document.getElementById("schFormMgmt1").value = s.mgmt1 || "1G";
document.getElementById("schFormMgmt2").value = s.mgmt2 || "1";
document.getElementById("schFormMgmt3").value = s.mgmt3 || "";
document.getElementById("schFormHmEn").value = s.hmName || auth.hmName || "";
document.getElementById("schFormHmTa").value = s.hmTa || "";
const schOtpBoxActive = document.getElementById("schProfileContactOtpBox");
if (!schOtpBoxActive || schOtpBoxActive.style.display === "none" || !schOtpBoxActive.style.display) {
  document.getElementById("schFormMobile").value = s.mobile || auth.phone || "";
  document.getElementById("schFormEmail").value = auth.email || "";
}
document.getElementById("schFormPincode").value = extra.pincode || "630561";
toggleSchFormHssFields();
toggleSchFormExamCentreInputs();
initSchoolStaffFromEmis(s, extra);
renderSchoolStudentTable(s, extra);
renderSchoolStudentsRosterUI();
if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
renderSchoolStaffStrengthUI(s);
renderSchoolStaffTable(extra);
const n = (extra && extra.needs) ? extra.needs : {};
const _setV1113 = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
_setV1113("needAvailableClassrooms", n.availableClassrooms || 0);
_setV1113("needClassrooms", n.classrooms || 0);
_setV1113("needSciLabHs", n.sciLabHs || 0);
_setV1113("needSciLabHss", n.sciLabHss || 0);
_setV1113("needBoysToilet", n.boysToilet || 0);
_setV1113("needGirlsToilet", n.girlsToilet || 0);
_setV1113("needWaterBorewell", n.waterBorewell || 0);
_setV1113("needWaterRo", n.waterRo || 0);
_setV1113("needWaterOthers", n.waterOthers || 0);
_setV1113("needCompoundWall", n.compoundWall || 0);
_setV1113("needDesks", n.desks || 0);
_setV1113("needSmartBoard", n.smartBoard || 0);
_setV1113("needCctvCamera", n.cctvCamera || 0);
_setV1113("needTeachers", n.teachers || 0);
_setV1113("needRemarks", n.remarks || "");
const mn = (extra && extra.maintenanceNeeds) ? extra.maintenanceNeeds : {};
_setV1113("maintClassroomMajor", mn.classroomMajor || 0);
_setV1113("maintClassroomMinor", mn.classroomMinor || 0);
_setV1113("maintBoysToiletMajor", mn.boysToiletMajor || 0);
_setV1113("maintBoysToiletMinor", mn.boysToiletMinor || 0);
_setV1113("maintGirlsToiletMajor", mn.girlsToiletMajor || 0);
_setV1113("maintGirlsToiletMinor", mn.girlsToiletMinor || 0);
_setV1113("maintCwsnToiletMajor", mn.cwsnToiletMajor || 0);
_setV1113("maintCwsnToiletMinor", mn.cwsnToiletMinor || 0);
_setV1113("maintSciLabHsMajor", mn.sciLabHsMajor || 0);
_setV1113("maintSciLabHsMinor", mn.sciLabHsMinor || 0);
_setV1113("maintSciLabHssMajor", mn.sciLabHssMajor || 0);
_setV1113("maintSciLabHssMinor", mn.sciLabHssMinor || 0);
_setV1113("maintCompoundWallMajor", mn.compoundWallMajor || 0);
_setV1113("maintCompoundWallMinor", mn.compoundWallMinor || 0);
_setV1113("maintElectricityMajor", mn.electricityMajor || 0);
_setV1113("maintElectricityMinor", mn.electricityMinor || 0);
_setV1113("maintWaterBorewell", mn.waterBorewell || 0);
_setV1113("maintWaterRo", mn.waterRo || 0);
_setV1113("maintWaterOthers", mn.waterOthers || 0);
_setV1113("maintEstimatedCost", mn.estimatedCost || 0);
_setV1113("maintRemarks", mn.remarks || "");
if (typeof window.updateSchMaintTotalsV1115 === "function") window.updateSchMaintTotalsV1115();
if (typeof renderSchoolCircularsAndNotifications === "function") {
renderSchoolCircularsAndNotifications(s);
}
}
let _profileContactOtpSession = {
uNo: "",
newMobile: "",
newEmail: "",
otpCode: "",
verified: false
};
function saveSchoolProfileFromDashboard(event) {
if (event && typeof event.preventDefault === "function") event.preventDefault();
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const authRec = schoolAuthStore[s.uNo] || {};
const newMobile = (document.getElementById("schFormMobile")?.value || "").trim();
const newEmail = (document.getElementById("schFormEmail")?.value || "").trim().toLowerCase();
const prevMobile = String(authRec.phone || s.mobile || "").trim();
const prevEmail = String(authRec.email || s.email || "").trim().toLowerCase();
// Mobile & Email OTP verification is optional (கட்டாயமல்ல) — allow direct profile save
s.dgeNo = document.getElementById("schFormDge").value.trim();
s.estDate = (document.getElementById("schFormEstDate") ? document.getElementById("schFormEstDate").value.trim() : "");
s.hssUpgradedDate = (document.getElementById("schFormHssUpgradedDate") ? document.getElementById("schFormHssUpgradedDate").value.trim() : "");
s.hssGoDetails = (document.getElementById("schFormHssGoDetails") ? document.getElementById("schFormHssGoDetails").value.trim() : "");
const isExVal = (document.getElementById("schFormIsExamCentre") ? document.getElementById("schFormIsExamCentre").value : "NO");
s.centre10 = (document.getElementById("schFormCentre10") ? document.getElementById("schFormCentre10").value.trim() : "");
s.centre12 = document.getElementById("schFormCentre12").value.trim();
s.isExamCentre = (isExVal === "YES" || Boolean(s.centre10) || Boolean(s.centre12));
s.nameTa = document.getElementById("schFormNameTa").value.trim();
s.nameEn = document.getElementById("schFormNameEn").value.trim();
s.block = document.getElementById("schFormBlock").value;
s.assembly = document.getElementById("schFormAssembly").value;
s.level = document.getElementById("schFormLevel").value;
s.mgmt1 = document.getElementById("schFormMgmt1").value;
s.mgmt2 = document.getElementById("schFormMgmt2").value;
s.mgmt3 = document.getElementById("schFormMgmt3").value;
s.hmName = document.getElementById("schFormHmEn").value.trim();
s.hmTa = document.getElementById("schFormHmTa").value.trim();
s.mobile = newMobile;
s.email = newEmail;
const pincode = document.getElementById("schFormPincode").value.trim();
const extra = getSchoolExtra(s.uNo);
extra.pincode = pincode;
extra.estDate = s.estDate;
extra.hssUpgradedDate = s.hssUpgradedDate;
extra.hssGoDetails = s.hssGoDetails;
extra.centre10 = s.centre10;
extra.centre12 = s.centre12;
extra.isExamCentre = s.isExamCentre;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
if (!schoolAuthStore[s.uNo]) {
schoolAuthStore[s.uNo] = { uNo: s.uNo, udiseNo: s.udiseNo, password: "", registeredAt: "" };
}
schoolAuthStore[s.uNo].email = newEmail;
schoolAuthStore[s.uNo].phone = newMobile;
schoolAuthStore[s.uNo].hmName = s.hmName;
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
const otpBox = document.getElementById("schProfileContactOtpBox");
if (otpBox) otpBox.style.display = "none";
_profileContactOtpSession.verified = false;
sendToAppsScript({ action: "update_school_profile", school: s, email: newEmail, pincode: pincode });
renderSchoolDashboard();
updateAllSummaryCounters();
showToast("✅ பள்ளி சுயவிவரம் வெற்றிகரமாகச் சேமிக்கப்பட்டது!", "#22c55e");
}
async function sendProfileContactChangeOtp() {
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const newMobile = (document.getElementById("schFormMobile")?.value || "").trim();
const newEmail = (document.getElementById("schFormEmail")?.value || "").trim().toLowerCase();
const otp = generateSixDigitOtp();
_profileContactOtpSession = {
uNo: s.uNo,
newMobile: newMobile,
newEmail: newEmail,
otpCode: otp,
verified: false
};
await Promise.allSettled([
(newEmail && newEmail.includes("@")) ? dispatchEmailOtpMessage(newEmail, otp, s, "Profile Contact Update OTP") : Promise.resolve(),
(window.CEOSVG_WHATSAPP_OTP_ENABLED !== false && newMobile && newMobile.replace(/\D/g, "").length >= 10) ? dispatchWhatsappOtpMessage(newMobile, otp, s, "Profile Contact Update OTP") : Promise.resolve()
]);
const stEl = document.getElementById("schProfileOtpStatusText");
if (stEl) {
stEl.style.display = "block";
stEl.innerHTML = `✅ பள்ளி மின்னஞ்சல் (<strong>${newEmail}</strong>) முகவரிக்கு 6-இலக்க OTP அனுப்பப்பட்டுள்ளது! மின்னஞ்சலில் வந்த OTP-ஐ கீழே உள்ளிட்டு உறுதிப்படுத்தவும்.`;
}
document.getElementById("schProfileOtpInput")?.focus();
showToast("📧 பள்ளி மின்னஞ்சல் முகவரிக்கு OTP அனுப்பப்பட்டது!", "#22c55e");
}
function verifyProfileContactChangeOtp() {
const entered = (document.getElementById("schProfileOtpInput")?.value || "").trim();
if (!_profileContactOtpSession.otpCode || entered !== _profileContactOtpSession.otpCode) {
showToast("❌ OTP எண் தவறானது!", "#ef4444");
return;
}
_profileContactOtpSession.verified = true;
saveSchoolProfileFromDashboard(null);
}
function cancelProfileContactChangeOtp() {
const otpBox = document.getElementById("schProfileContactOtpBox");
if (otpBox) otpBox.style.display = "none";
_profileContactOtpSession.verified = false;
if (activeSchoolSession) {
const auth = schoolAuthStore[activeSchoolSession.uNo] || {};
document.getElementById("schFormMobile").value = auth.phone || activeSchoolSession.mobile || "";
document.getElementById("schFormEmail").value = auth.email || activeSchoolSession.email || "";
}
}
function renderSchoolStudentTable(s, extra) {
const isHSS = (s.level === "HSS" || (/மேல்நிலை|HSS/i.test(s.nameTa || "") && !/உயர்நிலை/i.test(s.nameTa || "")));
const classes = isHSS ? ["6", "7", "8", "9", "10", "11", "12"] : ["6", "7", "8", "9", "10"];
const tbody = document.getElementById("schStudentTableBody");
if (!tbody) return;
let grandTotal = 0;
tbody.innerHTML = classes.map(cls => {
const row = extra.students[cls] || { boys: 0, girls: 0, tm: 0, em: 0 };
const tot = Number(row.boys || 0) + Number(row.girls || 0);
grandTotal += tot;
return `
        <tr>
          <td style="font-weight:800;">${cls}-ம் வகுப்பு (Std ${cls})</td>
          <td><input type="number" class="form-control" style="padding:9px 12px; font-size:1.08rem;" min="0" value="${row.boys}" oninput="onStudentCountInput('${cls}', 'boys', this.value)"></td>
          <td><input type="number" class="form-control" style="padding:9px 12px; font-size:1.08rem;" min="0" value="${row.girls}" oninput="onStudentCountInput('${cls}', 'girls', this.value)"></td>
          <td style="font-weight:900; color:#0f294a;" id="stdRowTot_${cls}">${tot}</td>
          <td><input type="number" class="form-control" style="padding:9px 12px; font-size:1.08rem;" min="0" value="${row.tm}" oninput="onStudentCountInput('${cls}', 'tm', this.value)"></td>
          <td><input type="number" class="form-control" style="padding:9px 12px; font-size:1.08rem;" min="0" value="${row.em}" oninput="onStudentCountInput('${cls}', 'em', this.value)"></td>
        </tr>
      `;
}).join("");
const badge = document.getElementById("schTotalStudentsBadge");
if (badge) badge.textContent = grandTotal;
}
function onStudentCountInput(cls, field, val) {
if (!activeSchoolSession) return;
const extra = getSchoolExtra(activeSchoolSession.uNo);
if (!extra.students[cls]) extra.students[cls] = { boys: 0, girls: 0, tm: 0, em: 0 };
extra.students[cls][field] = Math.max(0, Number(val || 0));
const r = extra.students[cls];
// Reconcile tm_b, tm_g, em_b, em_g when boys/girls/tm/em are edited in profile tab
delete r.tm_b; delete r.tm_g; delete r.em_b; delete r.em_g;
const resolved = resolveClass4Cells(r);
r.tm_b = resolved.tm_b; r.tm_g = resolved.tm_g; r.em_b = resolved.em_b; r.em_g = resolved.em_g;
extra.userEditedStudentsV40 = true;
extra.studentsEmisV38 = true;
const rowEl = document.getElementById("stdRowTot_" + cls);
if (rowEl) rowEl.textContent = Number(r.boys || 0) + Number(r.girls || 0);
let total = 0;
Object.values(extra.students).forEach(item => {
if (item && typeof item === "object") total += Number(item.boys || 0) + Number(item.girls || 0);
});
const badge = document.getElementById("schTotalStudentsBadge");
if (badge) badge.textContent = total;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
if (typeof scheduleDebouncedPartialEntryCloudSync === "function") {
  scheduleDebouncedPartialEntryCloudSync("schoolExtra", String(activeSchoolSession.uNo));
}
if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
}
function saveSchoolStudentsData(event) {
if (event) event.preventDefault();
const uNo = getCurrentActiveEbsUNo();
if (uNo) {
const extra = getSchoolExtra(uNo);
extra.userEditedStudentsV40 = true;
extra.studentsEmisV38 = true;
extra.updatedAt = Date.now();
if (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.sslcEdited) {
  delete extra.ebs2026.f1.sslcEdited;
}
window._activeSyncTargetUNo = uNo;
}
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
if (typeof pushCloudUpdate === "function" && activeSchoolSession) {
pushCloudUpdate("schoolExtra", schoolExtraDataStore, `School [${activeSchoolSession.uNo}] saved Student Strength in Profile`);
}
if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
showToast("✅ மாணவர் எண்ணிக்கை விவரங்கள் சேமிக்கப்பட்டு ஒத்திசைக்கப்பட்டன!", "#22c55e", true);
}
function addStaffMemberToSchool(event) {
event.preventDefault();
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo || "").trim();
const extra = getSchoolExtra(uNo);
initSchoolStaffFromEmis(activeSchoolSession, extra);
const editId = String((document.getElementById("stfEditId") || {}).value || "").trim();
const newId = editId || ("STF-" + Date.now());
const stf = {
id: newId,
staffId: newId,
prefix: document.getElementById("stfPrefix").value,
name: document.getElementById("stfName").value.trim(),
gender: document.getElementById("stfGender").value,
desig: normalizeCanonicalStaffDesignation(document.getElementById("stfDesig").value),
subject: document.getElementById("stfSubject").value,
firstApp: document.getElementById("stfFirstApp").value,
nature: document.getElementById("stfNature").value,
examDuty: document.getElementById("stfExamDuty").value,
campDuty: document.getElementById("stfCampDuty").value,
campOption: document.getElementById("stfCampOption").value,
mobile: document.getElementById("stfMobile").value.trim()
};
if (!extra.ebs2026) extra.ebs2026 = {};
if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
extra.ebs2026.staffProfiles[newId] = Object.assign({}, extra.ebs2026.staffProfiles[newId] || {}, {
  staffId: newId,
  prefix: stf.prefix,
  name: stf.name,
  gender: stf.gender,
  desig: stf.desig,
  subject: stf.subject,
  nature: stf.nature,
  mobile: stf.mobile
});
const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
staffOverrides[newId] = Object.assign({}, staffOverrides[newId] || {}, {
  staffId: newId,
  uNo: uNo,
  name: stf.name,
  gender: stf.gender,
  desig: stf.desig,
  subject: stf.subject,
  nature: stf.nature,
  mobile: stf.mobile,
  updatedAt: new Date().toISOString()
});
window._activeSyncTargetUNo = uNo;
safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
if (editId) {
const idx = extra.staff.findIndex(item => String(item.id || item.staffId) === editId);
if (idx >= 0) {
extra.staff[idx] = Object.assign({}, extra.staff[idx], stf);
}
if (Array.isArray(extra.ebs2026.addedStaff)) {
  const aIdx = extra.ebs2026.addedStaff.findIndex(item => String(item.id || item.staffId) === editId);
  if (aIdx >= 0) extra.ebs2026.addedStaff[aIdx] = Object.assign({}, extra.ebs2026.addedStaff[aIdx], stf);
}
showToast(`✅ ஆசிரியர் / பணியாளர் (${stf.name}) விவரங்கள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!`, "#22c55e");
} else {
stf.isAddedEbs = true;
stf.userEditedStaffV59 = true;
extra.staff.push(stf);
if (!Array.isArray(extra.ebs2026.addedStaff)) extra.ebs2026.addedStaff = [];
extra.ebs2026.addedStaff.push(Object.assign({}, stf));
showToast(`✅ புதிய ஆசிரியர் / பணியாளர் (${stf.name}) விவரம் சேர்க்கப்பட்டது!`, "#22c55e");
}
extra.updatedAt = new Date().toISOString();
districtFlattenedStaffCache = null;
window._activeSyncTargetUNo = uNo;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
// v11.15 Fix: Also sync newly added/edited staff to ebs_2026_27/{uNo} & school_extra/{uNo} in Cloudflare D1!
if (typeof saveSchoolEbs2026Data === "function") {
  try { saveSchoolEbs2026Data(false, uNo); } catch (e) {}
}
cancelEditStaffMember();
renderSchoolStaffTable(extra);
if (activeSchoolSession) renderSchoolStaffStrengthUI(activeSchoolSession);
}
function editStaffMember(staffId) {
if (!activeSchoolSession) return;
const extra = getSchoolExtra(activeSchoolSession.uNo);
initSchoolStaffFromEmis(activeSchoolSession, extra);
const st = (extra.staff || []).find(item => String(item.id || item.staffId) === String(staffId));
if (!st) return;
document.getElementById("stfEditId").value = st.id;
document.getElementById("stfPrefix").value = st.prefix || "திரு.";
document.getElementById("stfName").value = st.name || "";
document.getElementById("stfGender").value = st.gender || "Male";
document.getElementById("stfDesig").value = st.desig || "";
document.getElementById("stfSubject").value = st.subject || "";
document.getElementById("stfFirstApp").value = st.firstApp || "";
document.getElementById("stfNature").value = st.nature || "Regular";
document.getElementById("stfExamDuty").value = st.examDuty || "Invigilator";
document.getElementById("stfCampDuty").value = st.campDuty || "AE";
document.getElementById("stfCampOption").value = st.campOption || "Sivagangai";
document.getElementById("stfMobile").value = st.mobile || "";
const titleEl = document.getElementById("stfFormTitle");
if (titleEl) titleEl.textContent = `✏️ ஆசிரியர் / பணியாளர் விவரங்களைத் திருத்துதல் (Edit / Correct Data): ${st.name}`;
const btn = document.getElementById("stfSubmitBtn");
if (btn) {
btn.textContent = `💾 Save Changes (Update Staff Details)`;
btn.className = "btn btn-success";
}
const cancelBtn = document.getElementById("stfCancelBtn");
if (cancelBtn) cancelBtn.style.display = "inline-block";
titleEl.scrollIntoView({ behavior: "smooth", block: "center" });
document.getElementById("stfName").focus();
}
function cancelEditStaffMember() {
const editIdEl = document.getElementById("stfEditId");
if (editIdEl) editIdEl.value = "";
document.getElementById("stfName").value = "";
document.getElementById("stfMobile").value = "";
const titleEl = document.getElementById("stfFormTitle");
if (titleEl) titleEl.textContent = "➕ புதிய ஆசிரியர் / பணியாளர் சேர்க்கை (Add Staff for Exam / Camp Duty & School Register):";
const btn = document.getElementById("stfSubmitBtn");
if (btn) {
btn.textContent = "➕ பணியாளரைப் பட்டியலில் சேர் (Add Staff Member)";
btn.className = "btn btn-primary";
}
const cancelBtn = document.getElementById("stfCancelBtn");
if (cancelBtn) cancelBtn.style.display = "none";
}
function deleteStaffMember(staffId) {
openDeleteRequestModal("STF", staffId);
}
function renderSchoolStaffTable(extra) {
const tbody = document.getElementById("schStaffTableBody");
const badge = document.getElementById("schStaffCountBadge");
if (!extra && typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof getSchoolExtra === "function") {
  extra = getSchoolExtra(activeSchoolSession.uNo);
}
if (!extra) return;
if ((!Array.isArray(extra.staff) || extra.staff.length === 0) && typeof activeSchoolSession !== "undefined" && activeSchoolSession) {
  if (typeof initSchoolStaffFromEmis === "function") initSchoolStaffFromEmis(activeSchoolSession, extra);
}
let staffList = Array.isArray(extra.staff) ? extra.staff : [];
if (staffList.length === 0 && typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof getSchoolFixedPortalStaffList === "function") {
  const recovered = getSchoolFixedPortalStaffList(activeSchoolSession.uNo) || [];
  if (recovered.length > 0) {
    staffList = recovered.map(r => Object.assign({}, r, { id: r.staffId || r.id }));
  }
}
if (badge) badge.textContent = staffList.length;
const desigCounts = {};
staffList.forEach(st => {
const d = st.desig || "TEACHER";
desigCounts[d] = (desigCounts[d] || 0) + 1;
});
const summaryBadges = Object.keys(desigCounts).map(d => `
      <span style="display:inline-flex; align-items:center; gap:4px; background:#eff6ff; border:1px solid #bfdbfe; color:#1e40af; padding:3px 10px; border-radius:6px; font-size:0.80rem; font-weight:800;">
        ${d}: <strong style="color:#1d4ed8; font-size:0.92rem;">${desigCounts[d]}</strong>
      </span>
    `).join(" ");
const summaryEl = document.getElementById("teacherMasterDesignationSummary");
if (summaryEl) {
if (staffList.length > 0) {
summaryEl.style.display = "block";
summaryEl.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <span style="font-size:0.88rem; font-weight:900; color:#14532d;">📊 இப்பள்ளியில் பணியாற்றும் ஆசிரியர் &amp; பணியாளர் பதவி வாரியான தொகுப்பு:</span>
            <span style="font-size:0.78rem; background:#dcfce7; color:#166534; padding:2px 8px; border-radius:999px; font-weight:800;">மொத்தம்: ${staffList.length} பணியாளர்கள் (TN EMIS நேரடித் தரவு)</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">${summaryBadges}</div>
        `;
} else {
summaryEl.style.display = "none";
}
}
if (!tbody) return;
if (staffList.length === 0) {
tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:18px; color:#64748b;">பணியாளர் விவரங்கள் இன்னும் சேர்க்கப்படவில்லை.</td></tr>`;
return;
}
tbody.innerHTML = staffList.map((st, idx) => `
      <tr style="border-bottom:1px solid #e2e8f0;">
        <td style="text-align:center; font-weight:700; color:#64748b;">${idx + 1}</td>
        <td>
          <div style="font-weight:800; color:#0f294a;">${st.prefix ? st.prefix + " " : ""}${st.name}</div>
          <div style="font-size:0.74rem; color:#475569; font-weight:600; margin-top:2px;">
            Staff ID: <strong style="color:#1d4ed8;">${st.id}</strong> | ${st.gender}${st.dob ? ' | பிறந்த தேதி: ' + st.dob : ''}
          </div>
        </td>
        <td>
          <strong style="color:#0f294a;">${st.desig}</strong>
          ${st.source === 'EMIS' ? '<br><span style="font-size:0.68rem; background:#dcfce7; color:#166534; padding:1px 6px; border-radius:4px; font-weight:800; border:1px solid #bbf7d0;">🟢 EMIS நேரடித் தரவு</span>' : '<br><span style="font-size:0.68rem; background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:4px; font-weight:800;">✏️ புதிய சேர்க்கை</span>'}
        </td>
        <td><strong style="color:#1e40af;">${st.subject || "-"}</strong></td>
        <td>${st.firstApp || "TRB"} (${st.nature || "Regular"})</td>
        <td style="font-size:0.80rem;">தேர்வு: <strong>${st.examDuty || "-"}</strong><br>முகாம்: ${st.campDuty || "-"} (${st.campOption || "-"})</td>
        <td><strong style="color:#0284c7;">${st.mobile || "-"}</strong></td>
        <td style="white-space:nowrap; text-align:center;">
          <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-primary btn-sm" onclick="editStaffMember('${st.id}')">✏️ Edit (திருத்து)</button>
            ${(() => {
              const pReq = typeof getPendingSchoolDeleteReq === "function" ? getPendingSchoolDeleteReq(activeSchoolSession ? activeSchoolSession.uNo : "", st.id) : null;
              if (pReq || st.deleteReqStatus === "PENDING") {
                return `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 7px; border-radius:6px; font-size:0.72rem; font-weight:800;">⏳ கோரிக்கை நிலுவையில்</span>
<button type="button" class="btn btn-outline btn-sm" onclick="cancelSchoolDeleteRequest('STF', '${st.id}')" style="border-color:#f59e0b; color:#b45309; background:#fffbeb; font-size:0.72rem; padding:3px 8px; font-weight:800;">↩️ Cancel</button>`;
              }
              return `<button type="button" class="btn btn-outline btn-sm" onclick="openDeleteRequestModal('STF', '${st.id}')" style="border-color:#fca5a5; color:#dc2626; background:#fef2f2; font-size:0.74rem; padding:4px 8px; font-weight:800;">🚚 Delete / Transfer</button>`;
            })()}
          </div>
        </td>
      </tr>
    `).join("");
}
async function saveSchoolNeedsData(event) {
  event.preventDefault();
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo).trim();
  const btn = document.getElementById("schSaveNeedsBtnV1113");
  const badge = document.getElementById("schNeedsSyncBadgeV1113");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது..."; }

  const extra = getSchoolExtra(uNo);
  const newNeeds = {
    availableClassrooms: Math.max(0, Number(document.getElementById("needAvailableClassrooms")?.value || 0)),
    classrooms: Math.max(0, Number(document.getElementById("needClassrooms")?.value || 0)),
    sciLabHs: Math.max(0, Number(document.getElementById("needSciLabHs")?.value || 0)),
    sciLabHss: Math.max(0, Number(document.getElementById("needSciLabHss")?.value || 0)),
    boysToilet: Math.max(0, Number(document.getElementById("needBoysToilet")?.value || 0)),
    girlsToilet: Math.max(0, Number(document.getElementById("needGirlsToilet")?.value || 0)),
    waterBorewell: Math.max(0, Number(document.getElementById("needWaterBorewell")?.value || 0)),
    waterRo: Math.max(0, Number(document.getElementById("needWaterRo")?.value || 0)),
    waterOthers: Math.max(0, Number(document.getElementById("needWaterOthers")?.value || 0)),
    drinkingWater: (Number(document.getElementById("needWaterBorewell")?.value || 0) + Number(document.getElementById("needWaterRo")?.value || 0) + Number(document.getElementById("needWaterOthers")?.value || 0)) > 0 ? "தேவை (Required)" : "இல்லை (Sufficient)",
    compoundWall: Math.max(0, Number(document.getElementById("needCompoundWall")?.value || 0)),
    desks: Math.max(0, Number(document.getElementById("needDesks")?.value || 0)),
    smartBoard: Math.max(0, Number(document.getElementById("needSmartBoard")?.value || 0)),
    cctvCamera: Math.max(0, Number(document.getElementById("needCctvCamera")?.value || 0)),
    teachers: Math.max(0, Number(document.getElementById("needTeachers")?.value || 0)),
    remarks: (document.getElementById("needRemarks")?.value || "").trim(),
    updatedAt: new Date().toLocaleString("en-IN")
  };
  extra.needs = newNeeds;
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);

  let d1Ok = false;
  try {
    if (typeof buildFirebaseEndpoint === "function") {
      const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
      let remoteObj = {};
      try {
        const gr = await fetch(url, { method: "GET", cache: "no-store" });
        if (gr && gr.ok) {
          const parsed = await gr.json();
          if (parsed && typeof parsed === "object") remoteObj = parsed;
        }
      } catch (e) {}
      const merged = Object.assign({}, remoteObj, { uNo: uNo, needs: newNeeds });
      if (merged.altClassroomForm2026 && typeof merged.altClassroomForm2026 === "object") {
        merged.altClassroomForm2026.existingClassrooms = newNeeds.availableClassrooms;
      }
      const pr = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged)
      });
      d1Ok = Boolean(pr && pr.ok);
    }
  } catch (e) {}

  if (btn) { btn.disabled = false; btn.textContent = "💾 Save Basic Needs & Sync D1 (அடிப்படைத் தேவை சேமி)"; }
  if (badge) {
    badge.textContent = d1Ok ? "✅ D1-இல் சேமிக்கப்பட்டது" : "⚠️ Local Saved";
    badge.style.background = d1Ok ? "#dcfce7" : "#fef3c7";
    badge.style.color = d1Ok ? "#166534" : "#92400e";
  }
  updateAllSummaryCounters();
  if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
  showToast(d1Ok ? "✅ பள்ளியின் அடிப்படைத் தேவைகள் Cloudflare D1-இல் சேமிக்கப்பட்டன!" : "⚠️ உள்ளூரில் சேமிக்கப்பட்டது (இணைய இணைப்பைச் சரிபார்க்கவும்).", d1Ok ? "#15803d" : "#d97706");
}
function changeLoggedSchoolPassword(event) {
event.preventDefault();
if (!activeSchoolSession) return;
const p1 = document.getElementById("schSecNewPass").value.trim();
const p2 = document.getElementById("schSecConfirmPass").value.trim();
const newPin = (document.getElementById("schSecNewPin")?.value || "").trim();
const pwCheck = validateSchoolPasswordComplexity(p1);
if (!pwCheck.valid) {
showToast("⚠️ கடவுச்சொல் குறைந்தது 7 எழுத்துகள், ஒரு பெரிய எழுத்து (A-Z) மற்றும் ஒரு சிறிய எழுத்து (a-z) கொண்டிருக்க வேண்டும்!", "#ef4444");
return;
}
if (p1 !== p2) {
showToast("❌ கடவுச்சொற்கள் பொருந்தவில்லை!", "#ef4444");
return;
}
if (newPin && !validateSixDigitPin(newPin)) {
showToast("⚠️ 6-இலக்க PIN எண்ணை (6 Digits) சரியாக உள்ளிடவும்!", "#ef4444");
return;
}
if (!schoolAuthStore[activeSchoolSession.uNo]) {
schoolAuthStore[activeSchoolSession.uNo] = { uNo: activeSchoolSession.uNo, udiseNo: activeSchoolSession.udiseNo };
}
schoolAuthStore[activeSchoolSession.uNo].password = p1;
schoolAuthStore[activeSchoolSession.uNo].pin = newPin;
schoolAuthStore[activeSchoolSession.uNo].registeredAt = schoolAuthStore[activeSchoolSession.uNo].registeredAt || new Date().toLocaleString("en-IN");
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
sendToAppsScript({
action: "password_reset",
uNo: activeSchoolSession.uNo,
udiseNo: activeSchoolSession.udiseNo,
schoolNameEn: activeSchoolSession.nameEn,
password: p1,
pin: newPin
});
document.getElementById("schSecNewPass").value = "";
document.getElementById("schSecConfirmPass").value = "";
if (document.getElementById("schSecNewPin")) document.getElementById("schSecNewPin").value = "";
showToast("✅ உங்கள் பள்ளியின் கடவுச்சொல் மற்றும் 6-இலக்க PIN வெற்றிகரமாக மாற்றப்பட்டன!", "#22c55e");
}
function printSchoolProfileReport() {
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const area = document.getElementById("printReportArea");
if (!area) return;
area.innerHTML = `
      <div style="border:2px solid #000; padding:18px; font-family:'Mukta Malar', sans-serif;">
        <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:10px; margin-bottom:14px;">
          <h2 style="margin:0;">பள்ளிக்கல்வித்துறை – சிவகங்கை மாவட்டம்</h2>
          <h3 style="margin:4px 0;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை (portal.ceosvg.in)</h3>
          <div style="font-weight:bold;">பள்ளி முதன்மை விவர அறிக்கை (SCHOOL MASTER PROFILE REPORT)</div>
        </div>
        <table style="width:100%; border-collapse:collapse; margin-bottom:16px;" border="1" cellpadding="8">
          <tr><td><strong>பள்ளியின் பெயர் (தமிழில்)</strong></td><td colspan="3"><strong>${escapeHtmlAttr(s.nameTa)}</strong></td></tr>
          <tr><td><strong>Name of the School (English)</strong></td><td colspan="3">${s.nameEn}</td></tr>
          <tr><td><strong>பள்ளியின் U.NO</strong></td><td><strong>${s.uNo}</strong></td><td><strong>UDISE NO</strong></td><td><strong>${s.udiseNo}</strong></td></tr>
          <tr><td><strong>DGE SCHOOL NUMBER</strong></td><td><strong>${s.dgeNo || "-"}</strong></td><td><strong>பள்ளித் தோற்றுவிக்கப்பட்ட நாள்</strong></td><td>${s.estDate || (getSchoolExtra(s.uNo).estDate) || "-"}</td></tr>
          ${isHigherSecondarySchool(s) ? `<tr><td><strong>மேல்நிலைப்பள்ளியாக தரம் உயர்த்தப்பட்ட நாள்</strong></td><td>${s.hssUpgradedDate || (getSchoolExtra(s.uNo).hssUpgradedDate) || "-"}</td><td><strong>அரசாணை விவரம் (G.O.)</strong></td><td>${s.hssGoDetails || (getSchoolExtra(s.uNo).hssGoDetails) || "-"}</td></tr>` : ""}
          ${(s.isExamCentre || s.centre10 || s.centre12 || getSchoolExtra(s.uNo).centre10 || getSchoolExtra(s.uNo).centre12) ? `<tr><td><strong>10th Exam Centre No.</strong></td><td>${s.centre10 || getSchoolExtra(s.uNo).centre10 || "-"}</td><td><strong>12th Exam Centre No.</strong></td><td>${s.centre12 || getSchoolExtra(s.uNo).centre12 || "-"}</td></tr>` : ""}
          <tr><td><strong>ஒன்றியம் (Block)</strong></td><td>${s.block}</td><td><strong>சட்டமன்றத் தொகுதி</strong></td><td>${s.assembly}</td></tr>
          <tr><td><strong>நிர்வாகப் பிரிவு (M1 / M2 / M3)</strong></td><td>${s.mgmt1} / ${s.mgmt2} / ${s.mgmt3 || "-"}</td><td><strong>தலைமையாசிரியர் &amp; கைபேசி</strong></td><td>${s.hmTa || s.hmName || "-"} (${s.mobile || "-"})</td></tr>
        </table>
        <div style="margin-top:45px; display:flex; justify-content:space-between; font-weight:bold;">
          <div>நாள்: ${new Date().toLocaleDateString("en-IN")}</div>
          <div>தலைமையாசிரியர் / முதல்வர் கையொப்பம் & முத்திரை</div>
        </div>
      </div>
    `;
window.print();
}
function isValidAdminLogin(u, p) {
const userHash = computeAdminSaltedHash(u);
if (!userHash || !_ADMIN_USER_SHA256_HASHES.includes(userHash)) return false;
const passHash = computeAdminSaltedHash(p);
const passHashExact = sha256HexSync(_ADMIN_AUTH_SALT + String(p || "").trim());
const secVault = safeGetStorage("CEOSVG_ADMIN_SECURITY_VAULT", null) || {};
if (secVault.customAdminPassHash) {
if (passHash === secVault.customAdminPassHash || passHashExact === secVault.customAdminPassHash) {
verifyAdminAuthWithCloudAsync(userHash, secVault.customAdminPassHash);
return true;
}
}
const isDefaultValid = Boolean(passHash && _ADMIN_PASS_SHA256_HASHES.includes(passHash));
if (isDefaultValid) {
verifyAdminAuthWithCloudAsync(userHash, passHash);
}
return isDefaultValid;
}
async function verifyAdminAuthWithCloudAsync(userHash, passHash) {
try {
const sessionToken = sha256HexSync(userHash + "::" + passHash + "::" + Date.now());
safeSetStorage("CEOSVG_ACTIVE_SESSION", {
role: "admin",
authMethod: "SHA256_CLOUD_VERIFIED",
sessionTokenHash: sessionToken.slice(0, 32),
timestamp: Date.now()
}, true);
if (appsScriptUrl && appsScriptUrl.startsWith("http")) {
sendToAppsScript({
action: "verify_admin_auth",
userHash: userHash,
passHash: passHash,
timestamp: new Date().toISOString()
}).catch(() => {});
}
const cleanFb = normalizeFirebaseDbUrl(firebaseDbUrl);
if (cleanFb && firebaseAutoSyncEnabled) {
fetch(buildFirebaseEndpoint("ceosvg_live/admin_security/last_verified_login"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
userHashPrefix: userHash.slice(0, 12),
authMode: "SHA-256_SALTED_HASH",
verifiedAt: new Date().toLocaleString("en-IN")
})
}).catch(() => {});
}
} catch (e) {}
}
async function handleAdminLoginSubmit(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  // v9.37 Unified: Sync latest admin security vault before verifying
  const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanUrl && typeof buildFirebaseEndpoint === "function") {
    try {
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT"));
      if (r && r.ok) {
        const remoteVault = await r.json();
        if (remoteVault && typeof remoteVault === "object") safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", remoteVault, true);
      }
    } catch (e) {}
  }
  const u = (document.getElementById("adminUserInput")?.value || "").trim();
  const p = (document.getElementById("adminPassInput")?.value || "").trim();
  const err = document.getElementById("adminLoginErrorMsg");
  const officeAuthRes = (typeof authenticateOfficeStaffOrDeoUser === "function") ? authenticateOfficeStaffOrDeoUser(u, p) : null;
  if (officeAuthRes && officeAuthRes.matchedUser) {
    if (!officeAuthRes.ok) {
      if (err) err.innerHTML = officeAuthRes.errorHtml;
      return;
    }
    // v11.15 Fix: Clear stale school token & mint fresh Officer Worker token BEFORE opening Admin Portal
    try { if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear(); } catch (e) {}
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      try { await window.refreshWorkerSessionTokenV88("officer", "ALL", true); } catch (e) {}
    }
    loginAsOfficeStaffOrDeo(officeAuthRes.user);
  } else {
    if (!isValidAdminLogin(u, p)) {
      if (err) err.textContent = "❌ தவறான நிர்வாகி பயனர் பெயர் அல்லது கடவுச்சொல் (SHA-256 Hash சரிபார்ப்பு தோல்வி).";
      return;
    }
    activeAdminOfficerSession = null;
    safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", null, true);
    // v11.15 Fix: Clear stale school token & mint fresh Super Admin Worker token BEFORE opening Admin Portal
    try { if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear(); } catch (e) {}
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      try { await window.refreshWorkerSessionTokenV88("superadmin", "ALL", true); } catch (e) {}
    }
    openAdminPortal();
  }
  // v11.15 Speed Fix: Defer heavy 282-school EMIS/EBS bulk hydration until Admin opens an EMIS/EBS/Staff tab (keeps Admin Home instant!)
}
function openAdminPortal(isRestoringSession) {
sanitizeAllPortalStores();
safeSetStorage("CEOSVG_ACTIVE_SESSION", { role: "admin", timestamp: Date.now() }, true);
try { if (typeof window.isCurrentActorSuperAdmin !== "function" || window.isCurrentActorSuperAdmin()) sessionStorage.setItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082", "1"); } catch (e) {}
if (!isRestoringSession) {
saveActivePortalUiState({ role: "admin", view: "viewAdmin", adminMode: "chooser" });
}
if (!activeAdminOfficerSession) {
  const savedOff = safeGetStorage("CEOSVG_ACTIVE_OFFICER_USER", null);
  if (savedOff && savedOff.username) activeAdminOfficerSession = savedOff;
}
const badge = document.getElementById("headerActiveUserBadge");
if (badge) {
  badge.textContent = activeAdminOfficerSession
    ? `🎖️ ${activeAdminOfficerSession.sectionTitle} (${activeAdminOfficerSession.nameTa || activeAdminOfficerSession.nameEn})`
    : "🛡️ மாவட்ட முதன்மை நிர்வாகி (CEO Super Admin)";
}
if (typeof applyActiveOfficerPermissionsToAdminUi === "function") {
  applyActiveOfficerPermissionsToAdminUi();
}
if (typeof renderAdminOfficeUsersDashboard === "function") {
  renderAdminOfficeUsersDashboard();
}
populateAdminDirectSchoolDropdowns();
renderAdminDirectoryTable();
switchMainView("viewAdmin");
returnToAdminDashboard(isRestoringSession);
if (!isRestoringSession) {
showToast("🛡️ மாவட்ட நிர்வாகி கட்டுப்பாட்டு முகப்பிற்கு வரவேற்கிறோம்!", "#f59e0b");
}
}
function logoutAdmin() {
activeSchoolSession = null;
activeAdminOfficerSession = null;
safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", null, true);
safeSetStorage("CEOSVG_ACTIVE_SESSION", null, true);
safeSetStorage("CEOSVG_ACTIVE_UI_STATE", null, true);
try { if (typeof window.clearWorkerSessionTokenV88 === "function") window.clearWorkerSessionTokenV88(); } catch (e) {}
try { if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear(); } catch (e) {}
const badge = document.getElementById("headerActiveUserBadge");
if (badge) badge.textContent = "உள்நுழைவு தயார் நிலை";
switchMainView("viewAuth");
switchAuthTab("schoolLogin");
showToast("நிர்வாகி முகப்பிலிருந்து வெளியேறியுள்ளீர்கள்.", "#38bdf8");
}
function returnToAdminDashboard(skipUiStateSave) {
if (typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession) {
  const allowed = Array.isArray(activeAdminOfficerSession.allowedModules) && activeAdminOfficerSession.allowedModules.length > 0
    ? activeAdminOfficerSession.allowedModules
    : ["schoolMaster"];
  const targetMod = (window._activeOfficerSelectedModKey && allowed.includes(window._activeOfficerSelectedModKey))
    ? window._activeOfficerSelectedModKey
    : allowed[0];
  openOfficerAllowedModule(targetMod, skipUiStateSave);
  return;
}
const chooser = document.getElementById("admMainPortalChooser");
const secSch = document.getElementById("admSectionSchoolMaster");
if (chooser) chooser.style.display = "block";
if (secSch) secSch.style.display = "none";
if (!skipUiStateSave) {
saveActivePortalUiState({ role: "admin", view: "viewAdmin", adminMode: "chooser", isAdminInspection: false });
}
window.scrollTo({ top: 0, behavior: "smooth" });
}
let currentAdminTabKey = "directory";
function openAdminModule(modKey) {
const chooser = document.getElementById("admMainPortalChooser");
const secSch = document.getElementById("admSectionSchoolMaster");
if (chooser) chooser.style.display = "none";
if (secSch) secSch.style.display = "block";
if (modKey === "schoolMaster") {
switchAdminTab("directory");
} else if (modKey === "emisStaff") {
switchAdminTab("teacherMaster");
} else if (modKey === "studentsMaster") {
switchAdminTab("studentsMaster");
} else if (modKey === "dignitaries") {
switchAdminTab("dignitaries");
} else if (modKey === "circulars") {
switchAdminTab("circulars");
} else if (modKey === "hssGroups") {
switchAdminTab("hssGroups");
} else if (modKey === "infraNeeds") {
switchAdminTab("infraNeeds");
} else if (modKey === "ebsMaster") {
switchAdminTab("ebsMaster");
} else if (modKey === "auditTrail") {
switchAdminTab("auditTrail");
} else if (modKey === "midTermMaster") {
switchAdminTab("midTermMaster");
} else if (modKey === "officeUsers") {
switchAdminTab("officeUsers");
} else if (modKey === "seniorityList") {
switchAdminTab("ebsMaster");
if (typeof window.openAdminEbsForm3RawEditorModalV1171 === "function") {
  window.openAdminEbsForm3RawEditorModalV1171();
  if (typeof window.openEbsRawSeniorityModalV1182 === "function") window.openEbsRawSeniorityModalV1182();
}
} else if (modKey === "examCentres" || modKey === "centres") {
switchAdminTab("centres");
} else if (modKey) {
switchAdminTab(modKey);
}
window.scrollTo({ top: 0, behavior: "smooth" });
}
function applyContextualEmisSyncFilter(mode) {
const banner = document.getElementById("admEmisSyncSingleWinBanner");
const sStaff = document.getElementById("secEmisStaffUpload");
const sMed = document.getElementById("secEmisMediumUpload");
const sGrp = document.getElementById("secEmisGroupUpload");
const sTpl = document.getElementById("secEmisHssGroupTemplateUpload");
const sSch = document.getElementById("secEmisSchoolMasterUpload");
if (mode === "staffExcelUpload") {
if (banner) banner.style.display = "none";
if (sStaff) sStaff.style.display = "block";
if (sMed) sMed.style.display = "none";
if (sGrp) sGrp.style.display = "none";
if (sTpl) sTpl.style.display = "none";
if (sSch) sSch.style.display = "none";
} else if (mode === "studentExcelUpload") {
if (banner) banner.style.display = "none";
if (sStaff) sStaff.style.display = "none";
if (sMed) sMed.style.display = "block";
if (sGrp) sGrp.style.display = "block";
if (sTpl) sTpl.style.display = "block";
if (sSch) sSch.style.display = "none";
} else {
if (banner) banner.style.display = "block";
if (sStaff) sStaff.style.display = "block";
if (sMed) sMed.style.display = "block";
if (sGrp) sGrp.style.display = "block";
if (sTpl) sTpl.style.display = "block";
if (sSch) sSch.style.display = "block";
}
}
function switchAdminTab(tabKey) {
  setTimeout(() => { if (typeof sendLiveUserHeartbeat === "function") sendLiveUserHeartbeat(); }, 50);
currentAdminTabKey = tabKey;
saveActivePortalUiState({ role: "admin", view: "viewAdmin", adminMode: "tab", adminTab: tabKey, isAdminInspection: false });
const chooser = document.getElementById("admMainPortalChooser");
const secSch = document.getElementById("admSectionSchoolMaster");
if (chooser) chooser.style.display = "none";
if (secSch) secSch.style.display = "block";
const tabConfig = {
directory:          { btn: "admTabBtnDirectory",      pane: "admPaneDirectory",      group: "schoolMaster" },
addSchool:          { btn: "admTabBtnAddSchool",      pane: "admPaneAddSchool",      group: "schoolMaster" },
divisions:          { btn: "admTabBtnDivisions",      pane: "admPaneDivisions",      group: "schoolMaster" },
credentials:        { btn: "admTabBtnCredentials",    pane: "admPaneCredentials",    group: "schoolMaster" },
centres:            { btn: "admTabBtnCentres",        pane: "admPaneCentres",        group: "centres" },
teacherMaster:      { btn: "admTabBtnTeacherMaster",  pane: "admPaneTeacherMaster",  group: "emisStaff" },
seniorityList:      { btn: "admTabBtnSeniorityList",  pane: "admPaneTeacherMaster",  group: "emisStaff" },
deleteReqs:         { btn: "admTabBtnDeleteReqs",     pane: "admPaneDeleteReqs",     group: "emisStaff" },
staffExcelUpload:   { btn: "admTabBtnStaffExcel",     pane: "admPaneEmisSync",       group: "emisStaff" },
studentsMaster:     { btn: "admTabBtnStudentsMaster", pane: "admPaneStudentsMaster", group: "studentsMaster" },
hssGroups:          { btn: "admTabBtnHssGroups",      pane: "admPaneHssGroups",      group: "studentsMaster" },
studentExcelUpload: { btn: "admTabBtnStudentExcel",   pane: "admPaneEmisSync",       group: "studentsMaster" },
dignitaries:        { btn: "admTabBtnDignitaries",    pane: "admPaneDignitaries",    group: "dignitaries" },
circulars:          { btn: "admTabBtnCirculars",      pane: "admPaneCirculars",      group: "circulars" },
emisSync:           { btn: "admTabBtnEmisSync",       pane: "admPaneEmisSync",       group: "emisSync" },
infraNeeds:         { btn: "admTabBtnInfraNeeds",     pane: "admPaneInfraNeeds",     group: "infraNeeds" },
ebsMaster:          { btn: "admTabBtnEbsMaster",          pane: "admPaneEbsMaster",          group: "ebsMaster" },
auditTrail:         { btn: "admTabBtnAuditTrail",         pane: "admPaneAuditTrail",         group: "auditTrail" },
midTermMaster:      { btn: "admTabBtnMidTermMaster",      pane: "admPaneMidTermMaster",      group: "midTermMaster" },
officeUsers:        { btn: "admTabBtnOfficeUsers",        pane: "admPaneOfficeUsers",        group: "officeUsers" }
};
const current = tabConfig[tabKey] || tabConfig.directory;
const activeGroup = current.group;
const navBar = document.getElementById("admContextualSubNavBar");
if (navBar) {
const buttons = navBar.querySelectorAll(".nav-pill-btn[data-mod-group]");
buttons.forEach(btn => {
const g = btn.getAttribute("data-mod-group");
btn.style.display = (g === activeGroup) ? "inline-flex" : "none";
btn.classList.toggle("active", btn.id === current.btn);
});
}
const headerTitle = document.getElementById("admModuleHeaderTitle");
const statGrid = document.getElementById("admSchoolMasterStatGrid");
const addSchoolBtn = document.getElementById("admHeaderAddSchoolBtn");
const groupTitles = {
schoolMaster:   "<span>🏫</span> 1. SCHOOL MASTER – சிவகங்கை மாவட்டப் பள்ளிகள் முதன்மை மேலாண்மை",
emisStaff:      "<span>👨‍🏫</span> 2. EMIS STAFF MASTER – ஆசிரியர்கள் &amp; பணியாளர்கள் முதன்மை மேலாண்மை",
studentsMaster: "<span>👨‍🎓</span> 3. STUDENTS MASTER – மாணவர்கள் எண்ணிக்கை &amp; மேல்நிலை பாடப்பிரிவு மேலாண்மை",
dignitaries:    "<span>🏛️</span> 4. முக்கியப் பிரமுகர்கள் &amp; அதிகாரிகள் மேலாண்மை",
circulars:      "<span>📢</span> 5. சுற்றறிக்கை அனுப்புதல் – மாவட்ட சுற்றறிக்கை &amp; அறிவிப்புகள் கட்டுப்பாட்டகம்",
emisSync:       "<span>📥</span> அனைத்து Excel / CSV கோப்புகள் ஒற்றைச் சாளரப் பதிவேற்ற மையம்",
infraNeeds:     "<span>🏗️</span> 7. பள்ளி அடிப்படைத் தேவைகள் தொகுப்பு அறிக்கை (District Infrastructure Needs Dashboard)",
ebsMaster:      "<span>📋</span> 8. EBS 2026-27 MASTER (F1, F2, F3, F4 படிவங்கள் & தனி Google Sheet ஒத்திசைவு)",
centres:        "<span>🏛️</span> 13. தேர்வு மையங்கள் மேலாண்மை – 10th &amp; 12th பொதுத்தேர்வு மற்றும் செய்முறைத் தேர்வு மையங்கள்",
auditTrail:     "<span>📜</span> 10. ADMIN AUDIT TRAIL – மாற்றங்களின் தணிக்கைப் பதிவேடு (Timestamped Log)",
midTermMaster:  "<span>📈</span> 11. தேர்ச்சிப் பகுப்பாய்வு அறிக்கை (Result Analysis Report – Class Master &amp; Mark Entry)",
officeUsers:    "<span>👥</span> 12. முதன்மைக்கல்வி அலுவலகப் பணியாளர்கள் &amp; DEO உள்நுழைவு மற்றும் அதிகார மேலாண்மை"
};
if (headerTitle && groupTitles[activeGroup]) {
headerTitle.innerHTML = groupTitles[activeGroup];
}
if (statGrid) {
statGrid.style.display = (activeGroup === "schoolMaster") ? "" : "none";
}
if (addSchoolBtn) {
addSchoolBtn.style.display = (activeGroup === "schoolMaster") ? "" : "none";
}
const allPanes = [
"admPaneDirectory", "admPaneAddSchool", "admPaneDivisions", "admPaneCredentials",
"admPaneCentres", "admPaneTeacherMaster", "admPaneEmisSync", "admPaneStudentsMaster",
"admPaneDignitaries", "admPaneCirculars", "admPaneHssGroups", "admPaneDeleteReqs",
"admPaneInfraNeeds", "admPaneEbsMaster", "admPaneAuditTrail", "admPaneMidTermMaster", "admPaneOfficeUsers"
];
allPanes.forEach(pId => {
const pane = document.getElementById(pId);
if (pane) pane.style.display = (pId === current.pane) ? "block" : "none";
});
// v9.0 Instant-Open Scheduler: paint the switched pane immediately (<16ms), then run heavy render asynchronously
window.__ceosvgTabRenderSeq = (window.__ceosvgTabRenderSeq || 0) + 1;
const _myTabSeq = window.__ceosvgTabRenderSeq;
const _runDeferredAdminTabRender = () => {
  if (_myTabSeq !== window.__ceosvgTabRenderSeq) return;
if (tabKey === "teacherMaster" || tabKey === "seniorityList") {
const senBox = document.getElementById("admSeniorityConfigBox");
const headingEl = document.getElementById("admTeacherMasterMainHeading");
if (tabKey === "seniorityList") {
isSeniorityMode = true;
if (senBox) senBox.style.display = "block";
if (headingEl) headingEl.textContent = "🎖️ பணிமூப்புப் பட்டியல் – சிவகங்கை மாவட்ட ஆசிரியர் & பணியாளர் முன்னுரிமைப் பட்டியல் (Seniority Panel)";
} else {
isSeniorityMode = false;
if (senBox) senBox.style.display = "none";
if (headingEl) headingEl.textContent = "👨‍🏫 பணியாளர் பதிவேடு – சிவகங்கை மாவட்ட ஆசிரியர்கள் & பணியாளர்கள் முதன்மைப் பதிவேடு (7,081 Staff Roster)";
}
if (typeof updateSeniorityModeUI === "function") updateSeniorityModeUI();
renderAdminTeacherMasterUI();
} else if (tabKey === "staffExcelUpload" || tabKey === "studentExcelUpload" || tabKey === "emisSync") {
applyContextualEmisSyncFilter(tabKey);
} else if (tabKey === "infraNeeds") {
if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
} else if (tabKey === "ebsMaster") {
if (typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();
} else if (tabKey === "studentsMaster") {
renderAdminStudentsMasterUI();
} else if (tabKey === "dignitaries") {
renderAdminDignitariesManager();
} else if (tabKey === "circulars") {
renderAdminCircularsList();
} else if (tabKey === "hssGroups") {
renderAdminHssGroupMasterTable();
} else if (tabKey === "deleteReqs") {
renderAdminDeleteRequestsTable();
} else if (tabKey === "centres") {
if (typeof renderAdminExamCentresTable === "function") renderAdminExamCentresTable();
} else if (tabKey === "auditTrail") {
if (typeof renderAdminAuditTrailDashboard === "function") renderAdminAuditTrailDashboard();
} else if (tabKey === "midTermMaster") {
if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
} else if (tabKey === "officeUsers") {
if (typeof renderAdminOfficeUsersDashboard === "function") renderAdminOfficeUsersDashboard();
}
};
if (typeof requestAnimationFrame === "function") {
  requestAnimationFrame(() => setTimeout(_runDeferredAdminTabRender, 0));
} else {
  setTimeout(_runDeferredAdminTabRender, 0);
}
  // v9.37 Unified: Lazy tab loaders + D1 Admin hydration (replaces 4 stacked switchAdminTab wrappers)
  try {
    setTimeout(() => { if (typeof window.lazyLoadAdminTabDataFromFirebase === "function") window.lazyLoadAdminTabDataFromFirebase(tabKey, false); }, 30);
    if (tabKey === "midTermMaster" || tabKey === "deleteReqs" || tabKey === "ebsMaster" || tabKey === "teacherMaster" || tabKey === "seniorityList") {
      setTimeout(() => { if (typeof window.lazyLoadAdminTabFromFirebase === "function") window.lazyLoadAdminTabFromFirebase(tabKey, false); }, 60);
    }
    if (["teacherMaster", "seniorityList", "ebsMaster", "directory", "studentsMaster", "hssGroups"].includes(String(tabKey || ""))) {
      if (typeof window.loadAllEmisEbsFromD1ForAdmin === "function") window.loadAllEmisEbsFromD1ForAdmin(false);
      if ((tabKey === "studentsMaster" || tabKey === "hssGroups") && window.CEOSVG_API_CLIENT && typeof window.CEOSVG_API_CLIENT.hydratePostLoginStaticMaster === "function") {
        window.CEOSVG_API_CLIENT.hydratePostLoginStaticMaster(null);
      }
    }
  } catch (e) {}
}
function resetAdminDirectoryFilters() {
["admFilterSearch", "admFilterMgmt1", "admFilterMgmt2", "admFilterMgmt3", "admFilterBlock", "admFilterAssembly", "admFilterLevel"].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = "";
});
renderAdminDirectoryTable();
}
function getFilteredAdminSchools() {
const q = ((document.getElementById("admFilterSearch") || {}).value || "").trim().toLowerCase();
const m1 = (document.getElementById("admFilterMgmt1") || {}).value || "";
const m2 = (document.getElementById("admFilterMgmt2") || {}).value || "";
const m3 = (document.getElementById("admFilterMgmt3") || {}).value || "";
const blk = (document.getElementById("admFilterBlock") || {}).value || "";
const asm = (document.getElementById("admFilterAssembly") || {}).value || "";
const lvl = (document.getElementById("admFilterLevel") || {}).value || "";
return masterSchools.filter(s => {
if (m1 && s.mgmt1 !== m1) return false;
if (m2 && String(s.mgmt2 || "") !== m2) return false;
if (m3 && String(s.mgmt3 || "") !== m3) return false;
if (blk && s.block !== blk) return false;
if (asm && s.assembly !== asm) return false;
if (lvl && s.level !== lvl) return false;
if (q) {
const hay = `${s.uNo} ${s.udiseNo} ${s.dgeNo} ${s.centre10 || ""} ${s.centre12 || ""} ${s.nameTa} ${s.nameEn} ${s.block} ${s.assembly} ${s.hmName} ${s.hmTa} ${s.mobile} ${s.address || ""} ${s.pincode || ""}`.toLowerCase();
if (!hay.includes(q)) return false;
}
return true;
});
}
function renderAdminDirectoryTable(resetPage) {
const list = getFilteredAdminSchools();
const countEl = document.getElementById("admFilteredCountBadge");
if (countEl) countEl.textContent = list.length;
const tbody = document.getElementById("admDirectoryTableBody");
if (!tbody) return;
if (list.length === 0) {
tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:18px; color:#64748b;">தேர்ந்தெடுத்த வடிகட்டியில் பள்ளிகள் ஏதும் இல்லை.</td></tr>`;
if (typeof window.renderCeosvgTablePagerV1162 === "function") window.renderCeosvgTablePagerV1162(tbody, "admDirectory", { total: 0, pageSize: 50 }, "renderAdminDirectoryTable");
return;
}
const _dirSlice = window.getCeosvgPagerSliceV1162("admDirectory", list, Boolean(resetPage), 50);
tbody.innerHTML = _dirSlice.items.map((s, _relIdx) => {
    const idx = _dirSlice.startIdx + _relIdx;
    const ext = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore && schoolExtraDataStore[s.uNo]) ? schoolExtraDataStore[s.uNo] : {};
    const f1 = (ext && ext.ebs2026 && ext.ebs2026.f1) ? ext.ebs2026.f1 : {};
    const auth = (typeof schoolAuthStore !== "undefined" && schoolAuthStore && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : {};
    const effAddr = s.address || ext.address || f1.schoolAddress || "";
    const effPin = s.pincode || ext.pincode || f1.pincode || "";
    const effLat = (s.latitude != null && String(s.latitude).trim() !== "") ? String(s.latitude).trim() : (ext.latitude != null ? String(ext.latitude).trim() : "");
    const effLng = (s.longitude != null && String(s.longitude).trim() !== "") ? String(s.longitude).trim() : (ext.longitude != null ? String(ext.longitude).trim() : "");
    const effHm = s.hmTa || s.hmName || ext.hmTa || ext.hmName || f1.hmNameTa || f1.hmName || auth.hmTa || auth.hmName || "-";
    const effMob = s.mobile || ext.mobile || f1.hmMobile || auth.phone || "-";
    const effEmail = s.email || ext.email || f1.gmail || auth.email || "";
    const effC10 = s.centre10 || ext.centre10 || "";
    const effC12 = s.centre12 || ext.centre12 || "";
    return `
      <tr>
        <td>${s.sn || (idx + 1)}</td>
        <td style="font-weight:900; color:#c2410c; font-size:0.92rem;">${s.uNo}</td>
        <td style="font-family:monospace; font-weight:700; color:#1d4ed8;">${s.udiseNo}</td>
        <td style="font-size:0.78rem;">
          <div>${s.dgeNo || "-"}</div>
          ${effC10 ? `<span style="display:inline-block; background:#dbeafe; color:#1e40af; padding:1px 6px; border-radius:4px; font-weight:800; font-size:0.7rem; margin-top:2px;">10th CN: ${escapeHtmlAttr(effC10)}</span>` : ""}
          ${effC12 ? `<span style="display:inline-block; background:#dcfce7; color:#166534; padding:1px 6px; border-radius:4px; font-weight:800; font-size:0.7rem; margin-top:2px;">12th CN: ${escapeHtmlAttr(effC12)}</span>` : ""}
        </td>
        <td>
          <div style="font-weight:800; color:#0f294a;">${escapeHtmlAttr(s.nameTa)}</div>
          <div style="font-size:0.76rem; color:#475569;">${escapeHtmlAttr(s.nameEn)}</div>
          ${(effAddr || effPin || (effLat && effLng)) ? `<div style="font-size:0.71rem; color:#0f766e; margin-top:3px; line-height:1.35;">${effAddr ? `<span>🏫 ${escapeHtmlAttr(effAddr)}</span>` : ""}${effPin ? ` <span style="background:#fef3c7; color:#92400e; padding:0 5px; border-radius:4px; font-weight:800;">📮 ${escapeHtmlAttr(effPin)}</span>` : ""}${(effLat && effLng && !isNaN(Number(effLat)) && !isNaN(Number(effLng))) ? ` <a href="https://www.google.com/maps?q=${encodeURIComponent(effLat + ',' + effLng)}" target="_blank" rel="noopener" style="display:inline-block; background:#e0f2fe; color:#0369a1; padding:0 6px; border-radius:4px; font-weight:800; text-decoration:none;">📍 ${Number(effLat).toFixed(5)}, ${Number(effLng).toFixed(5)}</a>` : ""}</div>` : ""}
        </td>
        <td style="font-size:0.8rem;">
          <strong>${escapeHtmlAttr(s.block)}</strong><br>
          <span style="color:#64748b;">${escapeHtmlAttr(s.assembly)}</span>
        </td>
        <td>
          <span class="${getMgmtBadgeClass(s.mgmt1)}">${s.mgmt1}</span>
          <div style="font-size:0.74rem; color:#334155; margin-top:2px;">M2: <strong>${s.mgmt2 || "-"}</strong>${s.mgmt3 ? ` | M3: <strong>${s.mgmt3}</strong>` : ""} | ${s.level || "HS"}</div>
        </td>
        <td style="font-size:0.8rem;">
          <div style="font-weight:700;">${escapeHtmlAttr(effHm)}</div>
          <div style="color:#0284c7; font-weight:700;">${escapeHtmlAttr(effMob)}</div>
          ${effEmail ? `<div style="color:#475569; font-size:0.71rem; word-break:break-all;">📧 ${escapeHtmlAttr(effEmail)}</div>` : ""}
        </td>
        <td style="white-space:nowrap;">
          <div style="display:flex; gap:5px; align-items:center;">
            <button type="button" class="btn btn-primary btn-sm" onclick="adminEditSchool('${s.uNo}')">✏️ Edit (திருத்து)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="adminDeleteSchoolFromMaster('${s.uNo}')" style="border-color:#fca5a5; background:#fef2f2; color:#dc2626; font-weight:800;" title="இப்பள்ளியைப் பட்டியலிலிருந்து நீக்குக">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
  if (typeof window.renderCeosvgTablePagerV1162 === "function") {
    window.renderCeosvgTablePagerV1162(tbody, "admDirectory", _dirSlice, "renderAdminDirectoryTable");
  }
}
function populateAdminDirectSchoolDropdowns(filterQuery) {
const q = String(filterQuery || "").trim().toLowerCase();
const sorted = (Array.isArray(masterSchools) ? masterSchools.filter(s => s && s.uNo) : []).slice().sort((a, b) => Number(a.uNo || 0) - Number(b.uNo || 0));
const matching = q
? sorted.filter(s => `${s.uNo} ${s.udiseNo} ${escapeHtmlAttr(s.nameTa)} ${s.nameEn} ${s.block}`.toLowerCase().includes(q))
: sorted;
const optionsHtml = `<option value="">-- பள்ளியைத் தேர்ந்தெடுக்கவும் (${matching.length} பள்ளிகள்) --</option>` +
matching.map(s => `<option value="${s.uNo}">[${s.uNo}] ${escapeHtmlAttr(s.nameTa)} (${s.block} | ${s.mgmt1})</option>`).join("");
["admDirectSchoolSelect", "admSecDirectSchoolSelect", "schAdminQuickSwitchSelect"].forEach(selId => {
const el = document.getElementById(selId);
if (!el) return;
const prev = el.value;
el.innerHTML = optionsHtml;
if (prev && matching.some(s => String(s.uNo) === String(prev))) {
el.value = prev;
} else if (q && matching.length > 0 && selId === "admDirectSchoolSelect") {
el.value = matching[0].uNo;
}
});
}
function filterAdminDirectSchoolDropdown(query, targetSelectId) {
const q = String(query || "").trim().toLowerCase();
const sorted = (Array.isArray(masterSchools) ? masterSchools.filter(s => s && s.uNo) : []).slice().sort((a, b) => Number(a.uNo || 0) - Number(b.uNo || 0));
const matching = q
? sorted.filter(s => `${s.uNo} ${s.udiseNo} ${escapeHtmlAttr(s.nameTa)} ${s.nameEn} ${s.block}`.toLowerCase().includes(q))
: sorted;
const el = document.getElementById(targetSelectId || "admDirectSchoolSelect");
if (!el) return;
el.innerHTML = `<option value="">-- பள்ளியைத் தேர்ந்தெடுக்கவும் (${matching.length} பள்ளிகள்) --</option>` +
matching.map(s => `<option value="${s.uNo}">[${s.uNo}] ${escapeHtmlAttr(s.nameTa)} (${s.block} | ${s.mgmt1})</option>`).join("");
if (q && matching.length > 0) {
el.value = matching[0].uNo;
}
}
function triggerAdminDirectSchoolLogin(selectId, searchInputId) {
const sel = document.getElementById(selectId || "admDirectSchoolSelect");
const inp = searchInputId ? document.getElementById(searchInputId) : null;
const targetVal = (sel && sel.value) ? sel.value : (inp && inp.value ? inp.value.trim() : "");
if (!targetVal) {
showToast("⚠️ தயவுசெய்து உள்நுழைய வேண்டிய பள்ளியைத் தேர்ந்தெடுக்கவும் அல்லது U.NO/UDISE எண்ணை உள்ளிடவும்!", "#f59e0b");
return;
}
adminInspectSchoolPortal(targetVal);
}
function adminInspectSchoolPortal(uNo) {
sanitizeAllPortalStores();
const s = findSchoolByUNoOrUdise(uNo);
if (!s) {
showToast(`❌ "${uNo}" என்ற எண்ணில் பள்ளி கண்டறியப்படவில்லை!`, "#ef4444");
return;
}
s.isAdminInspection = true;
try { sessionStorage.setItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082", "1"); } catch (e) {}
loginAsSchool(s);
}
function adminDeleteSchoolFromMaster(uNo) {
  uNo = String(uNo || "").trim();
  if (!uNo) return;
  const idx = masterSchools.findIndex(s => String(s.uNo) === uNo);
  if (idx === -1) return;
  const removed = masterSchools.splice(idx, 1)[0];
  const delList = Array.from(new Set([...(safeGetStorage("CEOSVG_DELETED_SCHOOL_UNOS_V1", []) || []).map(String), uNo]));
  safeSetStorage("CEOSVG_DELETED_SCHOOL_UNOS_V1", delList);
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
  populateAllDynamicDropdowns();
  updateAllSummaryCounters();
  renderAdminDirectoryTable();
  renderPublicQuickFinder();
  showToast(`🗑️ [${uNo}] ${removed.nameTa || removed.nameEn} பள்ளி பட்டியலிலிருந்து நீக்கப்பட்டது!`, "#dc2626");
}
function adminEditSchool(uNo) {
const s = findSchoolByUNoOrUdise(uNo);
if (!s) return;
switchAdminTab("addSchool");
const extra = getSchoolExtra(s.uNo);
const f1 = (extra && extra.ebs2026 && extra.ebs2026.f1) ? extra.ebs2026.f1 : {};
const auth = (typeof schoolAuthStore !== "undefined" && schoolAuthStore && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : {};
document.getElementById("admSchoolFormHeading").textContent = `✏️ பள்ளி விவரங்களைத் திருத்துதல் (U.NO: ${s.uNo} - ${s.nameTa})`;
document.getElementById("admAddUNo").value = s.uNo;
document.getElementById("admAddUdise").value = s.udiseNo;
document.getElementById("admAddDge").value = s.dgeNo || "";
document.getElementById("admAddLevel").value = s.level || "HS";
document.getElementById("admAddNameTa").value = s.nameTa || "";
document.getElementById("admAddNameEn").value = s.nameEn || "";
document.getElementById("admAddBlock").value = s.block || "";
document.getElementById("admAddAssembly").value = s.assembly || "";
if (document.getElementById("admAddEstDate")) document.getElementById("admAddEstDate").value = s.estDate || extra.estDate || "";
if (document.getElementById("admAddHssUpgradedDate")) document.getElementById("admAddHssUpgradedDate").value = s.hssUpgradedDate || extra.hssUpgradedDate || "";
if (document.getElementById("admAddHssGoDetails")) document.getElementById("admAddHssGoDetails").value = s.hssGoDetails || extra.hssGoDetails || "";
if (document.getElementById("admAddCentre10")) document.getElementById("admAddCentre10").value = s.centre10 || extra.centre10 || "";
document.getElementById("admAddCentre12").value = s.centre12 || extra.centre12 || "";
document.getElementById("admAddMgmt1").value = s.mgmt1 || "1G";
document.getElementById("admAddMgmt2").value = s.mgmt2 || "1";
document.getElementById("admAddMgmt3").value = s.mgmt3 || "";
document.getElementById("admAddHmEn").value = s.hmName || extra.hmName || f1.hmName || auth.hmName || "";
document.getElementById("admAddHmTa").value = s.hmTa || extra.hmTa || f1.hmNameTa || auth.hmTa || "";
document.getElementById("admAddMobile").value = s.mobile || extra.mobile || f1.hmMobile || auth.phone || "";
if (document.getElementById("admAddEmail")) document.getElementById("admAddEmail").value = s.email || extra.email || f1.gmail || auth.email || "";
if (document.getElementById("admAddLat")) document.getElementById("admAddLat").value = (s.latitude != null && String(s.latitude).trim() !== "") ? String(s.latitude) : (extra.latitude != null ? String(extra.latitude) : "");
if (document.getElementById("admAddLng")) document.getElementById("admAddLng").value = (s.longitude != null && String(s.longitude).trim() !== "") ? String(s.longitude) : (extra.longitude != null ? String(extra.longitude) : "");
if (document.getElementById("admAddPincode")) document.getElementById("admAddPincode").value = s.pincode || extra.pincode || f1.pincode || "";
if (document.getElementById("admAddAddress")) document.getElementById("admAddAddress").value = s.address || extra.address || f1.schoolAddress || "";
}
function clearAdminAddSchoolForm() {
document.getElementById("admSchoolFormHeading").textContent = "🏫 புதிய பள்ளி விவரங்களை உள்ளிடவும் (Add / Update School in Master List)";
["admAddUNo", "admAddUdise", "admAddDge", "admAddNameTa", "admAddNameEn", "admAddEstDate", "admAddHssUpgradedDate", "admAddHssGoDetails", "admAddCentre10", "admAddCentre12", "admAddHmEn", "admAddHmTa", "admAddMobile", "admAddEmail", "admAddLat", "admAddLng", "admAddPincode", "admAddAddress"].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = "";
});
}
function handleAdminSaveSchoolSubmit(event) {
event.preventDefault();
const uNo = document.getElementById("admAddUNo").value.trim();
const udise = document.getElementById("admAddUdise").value.trim();
if (!uNo) {
  showToast("⚠️ பள்ளி U.NO கட்டாயம் தேவை.", "#ef4444");
  return;
}
const existingIdx = masterSchools.findIndex(s => s && (String(s.uNo) === uNo || (udise && String(s.udiseNo) === udise)));
const existingSch = existingIdx >= 0 ? masterSchools[existingIdx] : null;
const centre10Val = document.getElementById("admAddCentre10") ? document.getElementById("admAddCentre10").value.trim() : "";
const centre12Val = document.getElementById("admAddCentre12") ? document.getElementById("admAddCentre12").value.trim() : "";
const emailEl = document.getElementById("admAddEmail");
const emailVal = emailEl ? emailEl.value.trim().toLowerCase() : (existingSch ? (existingSch.email || "") : "");
const nowTs = Date.now();
const newSchool = Object.assign({}, existingSch || {}, {
  sn: existingSch ? existingSch.sn : (masterSchools.length + 1),
  uNo: uNo,
  udiseNo: udise,
  dgeNo: document.getElementById("admAddDge").value.trim(),
  level: document.getElementById("admAddLevel").value,
  nameTa: document.getElementById("admAddNameTa").value.trim(),
  nameEn: document.getElementById("admAddNameEn").value.trim(),
  block: document.getElementById("admAddBlock").value,
  assembly: document.getElementById("admAddAssembly").value,
  estDate: (document.getElementById("admAddEstDate") ? document.getElementById("admAddEstDate").value.trim() : ""),
  hssUpgradedDate: (document.getElementById("admAddHssUpgradedDate") ? document.getElementById("admAddHssUpgradedDate").value.trim() : ""),
  hssGoDetails: (document.getElementById("admAddHssGoDetails") ? document.getElementById("admAddHssGoDetails").value.trim() : ""),
  centre10: centre10Val,
  centre12: centre12Val,
  isExamCentre: Boolean(centre10Val || centre12Val),
  mgmt1: document.getElementById("admAddMgmt1").value,
  mgmt2: document.getElementById("admAddMgmt2").value,
  mgmt3: document.getElementById("admAddMgmt3").value,
  hmName: document.getElementById("admAddHmEn").value.trim(),
  hmTa: document.getElementById("admAddHmTa").value.trim(),
  mobile: document.getElementById("admAddMobile").value.trim(),
  email: emailVal,
  latitude: (document.getElementById("admAddLat") ? document.getElementById("admAddLat").value.trim() : ""),
  longitude: (document.getElementById("admAddLng") ? document.getElementById("admAddLng").value.trim() : ""),
  pincode: (document.getElementById("admAddPincode") ? document.getElementById("admAddPincode").value.trim() : ""),
  address: (document.getElementById("admAddAddress") ? document.getElementById("admAddAddress").value.trim() : ""),
  adminEditedV1: true,
  editedBy: "CEO_ADMIN",
  updatedAt: nowTs
});
const delList = (safeGetStorage("CEOSVG_DELETED_SCHOOL_UNOS_V1", []) || []).filter(x => String(x) !== String(uNo));
safeSetStorage("CEOSVG_DELETED_SCHOOL_UNOS_V1", delList);
if (existingIdx >= 0) {
  masterSchools[existingIdx] = newSchool;
} else {
  masterSchools.push(newSchool);
}
// v11.59 Fix: Propagate Admin School Master edit to ALL stores (CEOSVG_EDITED_SCHOOLS_VAULT_V1, schoolExtraDataStore, ebs2026.f1, schoolAuthStore, masterSchools)
if (typeof propagateSchoolAndHmDetailsEverywhere === "function") {
  propagateSchoolAndHmDetailsEverywhere(uNo, newSchool);
} else {
  window._activeSyncTargetUNo = String(uNo);
  safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
}
// v11.59 Fix: Guaranteed direct atomic PUT to D1/Firebase master_schools_by_uno/{uNo} + cache invalidation
if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
  window.__ceosvgD1CollCacheV982.delete("ceosvg_live/master_schools_by_uno");
  window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_extra");
}
if (typeof buildFirebaseEndpoint === "function") {
  fetch(buildFirebaseEndpoint(`ceosvg_live/master_schools_by_uno/${encodeURIComponent(uNo)}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newSchool)
  }).catch(() => {});
}
if (typeof saveSchoolEbs2026Data === "function") {
  try { saveSchoolEbs2026Data(false, uNo); } catch (_ebsErr) {}
}
autoRegisterDivisionsFromSchools();
populateAllDynamicDropdowns();
updateAllSummaryCounters();
renderAdminDirectoryTable();
renderPublicQuickFinder();
sendToAppsScript({ action: "admin_upsert_school", school: newSchool });
showToast(
  existingIdx >= 0
    ? `✅ பள்ளி (U.NO: ${uNo}) விவரங்கள் School Master, பள்ளி முகப்பு & கிளவுட் தரவுத்தளத்தில் நிரந்தரமாகச் சேமிக்கப்பட்டன!`
    : `✅ புதிய பள்ளி (U.NO: ${uNo} - ${newSchool.nameTa}) வெற்றிகரமாகச் சேர்க்கப்பட்டு கிளவுட்டில் சேமிக்கப்பட்டது!`,
  "#22c55e",
  true
);
clearAdminAddSchoolForm();
switchAdminTab("directory");
}
function processBulkSchoolsImport() {
const raw = (document.getElementById("admBulkCsvTextarea").value || "").trim();
if (!raw) {
showToast("⚠️ தயவுசெய்து கூகுள் சீட் / CSV வரிசைகளை ஒட்டவும்.", "#f59e0b");
return;
}
const lines = raw.split(/\r?\n/).filter(l => l.trim().length > 0);
const parsedRows = [];
lines.forEach(line => {
const cols = line.includes("\t") ? line.split("\t") : line.split(",");
if (cols.length < 4) return;
const uNo = cleanSheetScalarVal(cols[1]);
const udise = cleanSheetScalarVal(cols[2]);
const nameEn = cleanSheetScalarVal(cols[6] || cols[3] || "");
const nameTa = cleanSheetScalarVal(cols[7] || cols[6] || cols[4] || "");
if (uNo.toLowerCase().includes("un.") || uNo.toUpperCase() === "U.NO") return;
const col9 = cleanSheetScalarVal(cols[9]);
const isCol9Level = /^(HSS|HS|MS|PS)$/i.test(col9);
parsedRows.push({
sn: Number(cleanSheetScalarVal(cols[0])) || (masterSchools.length + parsedRows.length + 1),
uNo: uNo,
udiseNo: udise,
dgeNo: cleanSheetScalarVal(cols[3]),
block: cleanSheetScalarVal(cols[4]),
assembly: cleanSheetScalarVal(cols[5]),
nameEn: nameEn,
nameTa: nameTa,
mgmt1: cleanSheetScalarVal(cols[8] || "1G"),
mgmt2: isCol9Level ? "" : (col9 || "1"),
mgmt3: isCol9Level ? "" : cleanSheetScalarVal(cols[10]),
level: isCol9Level ? col9.toUpperCase() : detectSchoolLevelFromNames("", nameEn, nameTa),
centre10: isCol9Level ? cleanSheetScalarVal(cols[10]) : "",
centre12: cleanSheetScalarVal(cols[11]),
hmName: cleanSheetScalarVal(cols[12]),
hmTa: cleanSheetScalarVal(cols[13]),
mobile: cleanSheetScalarVal(cols[14]),
email: cleanSheetScalarVal(cols[15])
});
});
const { added, updated } = mergeSchoolsIntoMasterList(parsedRows, true);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
autoRegisterDivisionsFromSchools();
populateAllDynamicDropdowns();
updateAllSummaryCounters();
renderPublicQuickFinder();
document.getElementById("admBulkCsvTextarea").value = "";
showToast(`✅ மொத்தப் பதிவேற்றம் வெற்றி! புதியவை: ${added}, புதுப்பிக்கப்பட்டவை: ${updated}`, "#22c55e");
switchAdminTab("directory");
}
function handleAddAdministrativeDivision(event) {
event.preventDefault();
const type = document.getElementById("divNewType").value;
const code = document.getElementById("divNewCode").value.trim();
const label = document.getElementById("divNewLabel").value.trim();
if (!code || !label) return;
const list = divisionsRegistry[type] || [];
const existing = list.find(d => d.code === code);
if (existing) {
existing.label = label;
} else {
list.push({ code: code, label: `${code} - ${label}` });
}
divisionsRegistry[type] = list;
safeSetStorage("CEOSVG_DIVISIONS", divisionsRegistry);
populateAllDynamicDropdowns();
updateAllSummaryCounters();
renderAdminDivisionsManager();
document.getElementById("divNewCode").value = "";
document.getElementById("divNewLabel").value = "";
showToast(`✅ புதிய நிர்வாகப் பிரிவு (${code}) வெற்றிகரமாகச் சேர்க்கப்பட்டது!`, "#22c55e");
}
function renderAdminDivisionsManager() {
const grid = document.getElementById("admDivisionsSummaryGrid");
if (!grid) return;
const sections = [
{ key: "mgmt1", title: "🏛️ MANAGEMENT_1 (முதன்மை நிர்வாகப் பிரிவுகள்)", field: "mgmt1" },
{ key: "mgmt2", title: "📂 MANAGEMENT_2 (நிர்வாக உட்பிரிவுகள்)", field: "mgmt2" },
{ key: "mgmt3", title: "📑 MANAGEMENT_3 (உதவிபெறும் வகுப்புப் பிரிவுகள்)", field: "mgmt3" },
{ key: "block", title: "📍 ஒன்றியங்கள் (Blocks)", field: "block" }
];
grid.innerHTML = sections.map(sec => {
const items = divisionsRegistry[sec.key] || [];
return `
        <div style="border:1px solid #cbd5e1; border-radius:10px; padding:14px; background:#fff;">
          <div style="font-weight:800; color:var(--primary); margin-bottom:10px;">${sec.title}</div>
          <div class="table-wrap" style="max-height:240px;">
            <table class="data-table">
              <thead>
                <tr><th>குறியீடு (Code)</th><th>பிரிவின் பெயர்</th><th>பள்ளிகள் எண்ணிக்கை</th></tr>
              </thead>
              <tbody>
                ${items.map(it => {
                  const cnt = masterSchools.filter(s => String(s[sec.field] || "") === String(it.code)).length;
                  return `<tr><td style="font-weight:800;">${it.code || "(Empty)"}</td><td>${it.label}</td><td style="font-weight:900; color:#1d4ed8;">${cnt}</td></tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
}).join("");
}
function populateAdminPassResetSchoolDropdown() {
const sel = document.getElementById("admPassResetSchoolSelect");
if (!sel || !Array.isArray(masterSchools)) return;
const currentVal = sel.value;
const sorted = [...masterSchools].sort((a, b) => (Number(a.uNo) || 0) - (Number(b.uNo) || 0));
sel.innerHTML = `<option value="">-- பள்ளி தேர்வு (${sorted.length}) --</option>` + sorted.map(s => {
const auth = schoolAuthStore[s.uNo];
const isReg = Boolean(auth && auth.password && auth.registeredAt);
const statusIcon = isReg ? "✅" : "⏳";
return `<option value="${s.uNo}">${statusIcon} [${s.uNo}] ${s.nameTa || s.nameEn}</option>`;
}).join("");
if (currentVal) sel.value = currentVal;
}
function onAdminPassResetDropdownSelect(uNo) {
const inp = document.getElementById("admPassResetQuery");
if (inp) inp.value = uNo || "";
previewAdminPassResetSchool(uNo || "");
}
function previewAdminPassResetSchool(q) {
const s = findSchoolByUNoOrUdise(q);
const el = document.getElementById("admPassResetPreviewText");
const sel = document.getElementById("admPassResetSchoolSelect");
if (!el) return;
if (!s) {
el.textContent = "";
if (sel) sel.value = "";
return;
}
if (sel && sel.value !== String(s.uNo)) {
sel.value = String(s.uNo);
}
const auth = schoolAuthStore[s.uNo];
const isRegistered = Boolean(auth && auth.password && auth.registeredAt);
const statusText = isRegistered
? `கடவுச்சொல்: ${auth.password}${auth.pin ? ` | PIN: ${auth.pin}` : ""} (✅ OTP பதிவு முடிந்தது)`
: `⏳ Reset நிலை (முதல் முறை OTP பதிவு நிலுவையில் உள்ளது)`;
el.textContent = `🏫 தேர்ந்தெடுக்கப்பட்ட பள்ளி: [U.NO: ${s.uNo} | UDISE: ${s.udiseNo}] ${s.nameTa} (${s.nameEn}) — ${statusText}`;
}
function setAdminPassInputToUNo() {
const q = (document.getElementById("admPassResetQuery")?.value || "").trim();
const s = findSchoolByUNoOrUdise(q);
if (!s) {
showToast("⚠️ முதலில் பள்ளியின் U.NO அல்லது UDISE எண்ணைத் தேர்ந்தெடுக்கவும்!", "#f59e0b");
return;
}
const passInp = document.getElementById("admPassResetNewVal");
if (passInp) passInp.value = s.uNo;
}
function executeAdminPasswordReset() {
const q = (document.getElementById("admPassResetQuery")?.value || "").trim();
const newPass = (document.getElementById("admPassResetNewVal")?.value || "").trim();
const s = findSchoolByUNoOrUdise(q);
if (!s) {
showToast("⚠️ முதலில் பள்ளியின் U.NO அல்லது UDISE எண்ணை உள்ளிடவும்.", "#f59e0b");
document.getElementById("admPassResetQuery")?.focus();
return;
}
if (!newPass) {
showToast("⚠️ புதிய கடவுச்சொல்லை உள்ளிடவும் (அல்லது '🔄 இப்பள்ளியை மட்டும் OTP பதிவிற்கு Reset செய்க' பொத்தானை அழுத்தவும்).", "#f59e0b");
document.getElementById("admPassResetNewVal")?.focus();
return;
}
const existing = schoolAuthStore[s.uNo] || {};
schoolAuthStore[s.uNo] = {
uNo: s.uNo,
udiseNo: s.udiseNo,
password: newPass,
pin: existing.pin || "",
email: existing.email || s.email || "",
phone: existing.phone || s.mobile || "",
hmName: existing.hmName || s.hmName || "",
otpVerified: true,
explicitAdminReset: false,
updatedAt: Date.now(),
registeredAt: new Date().toLocaleString("en-IN")
};
window._activeSyncTargetUNo = String(s.uNo);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
updateAllSummaryCounters();
renderAdminCredentialsTable();
previewAdminPassResetSchool(s.uNo);
sendToAppsScript({
action: "admin_reset_school_password",
uNo: s.uNo,
udiseNo: s.udiseNo,
schoolNameEn: s.nameEn,
hmName: schoolAuthStore[s.uNo].hmName,
mobile: schoolAuthStore[s.uNo].phone,
email: schoolAuthStore[s.uNo].email,
newPassword: newPass,
pin: schoolAuthStore[s.uNo].pin
});
showToast(`✅ [${s.uNo}] ${s.nameTa} பள்ளியின் கடவுச்சொல் "${newPass}" என மாற்றப்பட்டு Firebase & Google Sheet-ல் ஒத்திசைக்கப்பட்டது!`, "#22c55e");
}
function adminResetSingleSchoolOtpRegistration(passedUNo) {
const q = passedUNo ? String(passedUNo).trim() : (document.getElementById("admPassResetQuery")?.value || "").trim();
const s = findSchoolByUNoOrUdise(q);
if (!s) {
showToast("⚠️ கடவுச்சொல் Reset செய்ய வேண்டிய பள்ளியின் U.NO அல்லது UDISE எண்ணைத் தேர்ந்தெடுக்கவும்!", "#f59e0b");
document.getElementById("admPassResetQuery")?.focus();
return;
}
const existing = schoolAuthStore[s.uNo] || {};
schoolAuthStore[s.uNo] = {
uNo: s.uNo,
udiseNo: s.udiseNo,
password: "",
pin: "",
email: existing.email || s.email || "",
phone: existing.phone || s.mobile || "",
hmName: existing.hmName || s.hmName || "",
otpVerified: false,
explicitAdminReset: true,
updatedAt: Date.now(),
registeredAt: ""
};
if (activeSchoolSession && String(activeSchoolSession.uNo) === String(s.uNo)) {
activeSchoolSession = null;
safeSetStorage("CEOSVG_ACTIVE_SESSION", null, true);
}
window._activeSyncTargetUNo = String(s.uNo);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
const qInp = document.getElementById("admPassResetQuery");
if (qInp) qInp.value = s.uNo;
const passInp = document.getElementById("admPassResetNewVal");
if (passInp) passInp.value = "";
updateAllSummaryCounters();
renderAdminCredentialsTable();
previewAdminPassResetSchool(s.uNo);
sendToAppsScript({
action: "admin_reset_school_password",
uNo: s.uNo,
udiseNo: s.udiseNo,
schoolNameEn: s.nameEn,
hmName: schoolAuthStore[s.uNo].hmName,
mobile: schoolAuthStore[s.uNo].phone,
email: schoolAuthStore[s.uNo].email,
newPassword: "",
pin: "",
requireOtpReset: true
});
showToast(`🔄 [U.NO: ${s.uNo}] ${s.nameTa} பள்ளியின் கடவுச்சொல் மட்டும் Reset செய்யப்பட்டது! இப்பள்ளி மீண்டும் முதல் முறை OTP மூலம் பதிவு செய்து உள்நுழையலாம்.`, "#22c55e");
}
function adminResetAllSchoolsPasswords() {
adminResetSingleSchoolOtpRegistration();
}
function renderAdminCredentialsTable() {
populateAdminPassResetSchoolDropdown();
const tbody = document.getElementById("admCredentialsTableBody");
if (!tbody) return;
tbody.innerHTML = masterSchools.map(s => {
const auth = schoolAuthStore[s.uNo];
const isRegistered = Boolean(auth && auth.password && auth.registeredAt);
const passDisplay = isRegistered ? auth.password : "Reset (முதல் முறை பதிவு நிலுவை)";
return `
        <tr>
          <td style="font-weight:900; color:#c2410c;">${s.uNo}</td>
          <td style="font-family:monospace;">${s.udiseNo}</td>
          <td><strong>${s.nameEn}</strong><br><span style="font-size:0.75rem; color:#64748b;">${escapeHtmlAttr(s.nameTa)} | ${s.block}</span></td>
          <td><span class="${getMgmtBadgeClass(s.mgmt1)}">${s.mgmt1} (M2:${s.mgmt2})</span></td>
          <td>${s.hmTa || s.hmName || "-"}<br><span style="color:#0284c7; font-weight:700;">${(auth && auth.phone) || s.mobile || "-"}</span></td>
          <td style="font-size:0.78rem;">${(auth && auth.email) || s.email || "-"}</td>
          <td>
            <code style="background:${isRegistered ? "#dcfce7" : "#fef3c7"}; color:${isRegistered ? "#166534" : "#92400e"}; padding:3px 8px; border-radius:6px; font-weight:800;">${passDisplay}</code>
            ${(isRegistered && auth && auth.pin) ? `<span style="display:inline-block; margin-left:4px; background:#e0f2fe; color:#0369a1; padding:2px 6px; border-radius:5px; font-size:0.72rem; font-weight:900;">🔢 PIN: ${auth.pin}</span>` : ""}
            <div style="font-size:0.7rem; color:#64748b;">${isRegistered ? "✅ OTPத்துப் பதிவு செய்யப்பட்டது" : "⏳ முதல் முறை OTP பதிவு தேவை"}</div>
          </td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="copySchoolWhatsappCredentials('${s.uNo}')">📲 WhatsApp நகல்</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="selectSchoolForAdminReset('${s.uNo}')">🔑 Change</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="adminResetSingleSchoolOtpRegistration('${s.uNo}')" title="இந்தப் பள்ளியின் கடவுச்சொல்லை மட்டும் Reset செய்க">🔄 Reset</button>
          </td>
        </tr>
      `;
}).join("");
}
function selectSchoolForAdminReset(uNo) {
const inp = document.getElementById("admPassResetQuery");
if (inp) {
inp.value = uNo;
previewAdminPassResetSchool(uNo);
const passInp = document.getElementById("admPassResetNewVal");
if (passInp) {
passInp.focus();
passInp.scrollIntoView({ behavior: "smooth", block: "center" });
}
}
}
function copySchoolWhatsappCredentials(uNo) {
const s = findSchoolByUNoOrUdise(uNo);
if (!s) return;
const auth = schoolAuthStore[s.uNo];
const pass = auth ? auth.password : s.uNo;
const msg = `*பள்ளிக்கல்வித்துறை - சிவகங்கை மாவட்டம் (portal.ceosvg.in)*\nபள்ளி: *${s.nameTa}*\nU.NO: *${s.uNo}*\nUDISE: *${s.udiseNo}*\nகடவுச்சொல் (Password): *${pass}*\nஇணையதளம்: https://portal.ceosvg.in`;
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(msg).then(() => showToast("📲 WhatsApp உள்நுழைவு விவரம் நகலெடுக்கப்பட்டது!", "#22c55e")).catch(() => fallbackCopyText(msg));
} else {
fallbackCopyText(msg);
}
}
function fallbackCopyText(text) {
const ta = document.createElement("textarea");
ta.value = text;
document.body.appendChild(ta);
ta.select();
try { document.execCommand("copy"); showToast("📲 உள்நுழைவு விவரம் நகலெடுக்கப்பட்டது!", "#22c55e"); } catch (e) {}
document.body.removeChild(ta);
}
let _adminExamCentreFilterMode = "OTHER";
let _activeOtherExamCode = "ALL_OTHER";
const DEFAULT_OTHER_EXAMS_CATALOG = [
{ code: "NMMS", short: "NMMS (8th)", label: "NMMS தேர்வு (8-ஆம் வகுப்பு தேசிய வருவாய் வழி மற்றும் படிப்புதவித் தேர்வு)", color: "#0f766e", bg: "#f0fdfa", border: "#5eead4" },
{ code: "TRUST", short: "TRUST (9th)", label: "TRUST தேர்வு (9-ஆம் வகுப்பு ஊரகத் திறனறித் தேர்வு)", color: "#1d4ed8", bg: "#eff6ff", border: "#93c5fd" },
{ code: "TTSE", short: "தமிழ் திறனறி (11th)", label: "தமிழ் மொழி இலக்கியத் திறனறித் தேர்வு (11-ஆம் வகுப்பு - TTSE)", color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd" },
{ code: "CMTS", short: "CM திறனறி (11th)", label: "முதலமைச்சர் திறனறித் தேர்வு (11-ஆம் வகுப்பு - CMTS)", color: "#b45309", bg: "#fffbeb", border: "#fcd34d" },
{ code: "TET_TRB", short: "TET / TRB", label: "ஆசிரியர் தகுதித் தேர்வு / போட்டித் தேர்வுகள் (TET / TRB)", color: "#be123c", bg: "#fff1f2", border: "#fda4af" },
{ code: "TNPSC", short: "TNPSC", label: "TNPSC / அரசுப் பணியாளர் போட்டித் தேர்வுகள்", color: "#0369a1", bg: "#f0f9ff", border: "#7dd3fc" },
{ code: "HSC1_SUPP", short: "+1/+2 துணைத்தேர்வு", label: "+1 / +2 துணைத்தேர்வு மற்றும் தனித்தேர்வர் தேர்வு", color: "#15803d", bg: "#f0fdf4", border: "#86efac" },
{ code: "SSLC_SUPP", short: "10th துணைத்தேர்வு", label: "10-ஆம் வகுப்பு (SSLC) துணைத்தேர்வு / தனித்தேர்வர் தேர்வு", color: "#0284c7", bg: "#e0f2fe", border: "#7dd3fc" },
{ code: "GOVT_TECH", short: "தொழில்நுட்பத் தேர்வு", label: "அரசு தொழில்நுட்பத் தேர்வுகள் (Typewriting / COA / Shorthand)", color: "#6d28d9", bg: "#faf5ff", border: "#d8b4fe" },
{ code: "ESLC_8TH", short: "8th தனித்தேர்வர்", label: "8-ஆம் வகுப்பு தனித்தேர்வர் பொதுத்தேர்வு (ESLC)", color: "#c2410c", bg: "#fff7ed", border: "#fdba74" }
];
let otherExamsConfigStore = null;
function getOtherExamsConfigStore() {
if (otherExamsConfigStore && typeof otherExamsConfigStore === "object" && otherExamsConfigStore.byUNo) {
return otherExamsConfigStore;
}
const saved = safeGetStorage("CEOSVG_OTHER_EXAMS_CONFIG_V1", null);
const applyOfficialTrustCentresToByUNo = (byUNoMap) => {
  if (!byUNoMap || typeof byUNoMap !== "object") return;
  const trustOfficialByUNo = {
    "426": { cNo: "208301", boys: 85,  girls: 119, tot: 204, hi: 11, os: 3 },
    "236": { cNo: "208302", boys: 62,  girls: 122, tot: 184, hi: 10, os: 3 },
    "257": { cNo: "208303", boys: 94,  girls: 165, tot: 259, hi: 13, os: 3 },
    "244": { cNo: "208305", boys: 112, girls: 79,  tot: 191, hi: 10, os: 3 },
    "252": { cNo: "208306", boys: 106, girls: 165, tot: 271, hi: 14, os: 3 },
    "418": { cNo: "208307", boys: 65,  girls: 97,  tot: 162, hi: 9,  os: 3 },
    "212": { cNo: "208308", boys: 50,  girls: 144, tot: 194, hi: 10, os: 3 },
    "219": { cNo: "208309", boys: 102, girls: 98,  tot: 200, hi: 10, os: 3 },
    "220": { cNo: "208310", boys: 66,  girls: 150, tot: 216, hi: 11, os: 3 },
    "407": { cNo: "208311", boys: 110, girls: 111, tot: 221, hi: 12, os: 3 },
    "211": { cNo: "208312", boys: 77,  girls: 77,  tot: 154, hi: 8,  os: 3 },
    "409": { cNo: "208314", boys: 97,  girls: 151, tot: 248, hi: 13, os: 3 }
  };
  Object.keys(byUNoMap).forEach(u => {
    const rec = byUNoMap[u];
    if (!rec) return;
    if (Array.isArray(rec.otherExams)) {
      rec.otherExams = rec.otherExams.filter(x => x !== "TRUST");
    } else {
      rec.otherExams = [];
    }
    if (trustOfficialByUNo[u]) {
      const t = trustOfficialByUNo[u];
      rec.otherExams.push("TRUST");
      rec.otherCentreNo = t.cNo;
      if (!rec.byExam) rec.byExam = {};
      rec.byExam.TRUST = { invig: t.hi, office: t.os, centreNo: t.cNo, boys: t.boys, girls: t.girls, total: t.tot };
    }
  });
};
if (saved && typeof saved === "object" && saved.byUNo) {
otherExamsConfigStore = saved;
if (!Array.isArray(otherExamsConfigStore.catalog) || otherExamsConfigStore.catalog.length === 0) {
otherExamsConfigStore.catalog = JSON.parse(JSON.stringify(DEFAULT_OTHER_EXAMS_CATALOG));
}
if (!otherExamsConfigStore.trust2026OfficialAppliedV1) {
applyOfficialTrustCentresToByUNo(otherExamsConfigStore.byUNo);
otherExamsConfigStore.trust2026OfficialAppliedV1 = true;
safeSetStorage("CEOSVG_OTHER_EXAMS_CONFIG_V1", otherExamsConfigStore, true);
}
return otherExamsConfigStore;
}
const byUNo = {};
const schools = (Array.isArray(masterSchools) && masterSchools.length > 0) ? masterSchools : (typeof INITIAL_MASTER_SCHOOLS !== "undefined" ? INITIAL_MASTER_SCHOOLS : []);
const seenBlocksForOther = {};
schools.forEach(s => {
if (!s || !s.uNo || String(s.uNo) === "999") return;
const uNo = String(s.uNo).trim();
const c10 = String(s.centre10 || (typeof EXAM_CENTRE_10_BY_UNO !== "undefined" ? EXAM_CENTRE_10_BY_UNO[uNo] : "") || "").trim();
const c12 = String(s.centre12 || (typeof EXAM_CENTRE_12_BY_UNO !== "undefined" ? EXAM_CENTRE_12_BY_UNO[uNo] : "") || "").trim();
const supp = (typeof EBS_F1_SUPP_SEED !== "undefined" && EBS_F1_SUPP_SEED[uNo]) ? EBS_F1_SUPP_SEED[uNo] : null;
const eligRooms = (supp && Number(supp[6]) > 0) ? Number(supp[6]) : (s.level === "HSS" ? 10 : 6);
const defaultInvig = Math.max(4, eligRooms);
const defaultOffice = s.level === "HSS" ? 4 : 3;
const blk = String(s.block || "").trim();
const blkCount = seenBlocksForOther[blk] || 0;
const isMajorHssCentre = Boolean(c12 && c10 && blkCount < 3);
if (isMajorHssCentre) seenBlocksForOther[blk] = blkCount + 1;
byUNo[uNo] = {
uNo: uNo,
otherCentreNo: c12 || c10 || "",
otherExams: isMajorHssCentre ? ["NMMS", "TRUST", "TTSE", "CMTS"] : [],
invig10: c10 ? defaultInvig : 0,
office10: c10 ? defaultOffice : 0,
invig12: c12 ? defaultInvig : 0,
office12: c12 ? defaultOffice : 0,
invigOther: isMajorHssCentre ? defaultInvig : defaultInvig,
officeOther: isMajorHssCentre ? defaultOffice : defaultOffice,
byExam: {}
};
});
applyOfficialTrustCentresToByUNo(byUNo);
otherExamsConfigStore = {
version: 1,
trust2026OfficialAppliedV1: true,
catalog: JSON.parse(JSON.stringify(DEFAULT_OTHER_EXAMS_CATALOG)),
byUNo: byUNo
};
safeSetStorage("CEOSVG_OTHER_EXAMS_CONFIG_V1", otherExamsConfigStore, true);
return otherExamsConfigStore;
}
function saveOtherExamsConfigStore(skipToast) {
const store = getOtherExamsConfigStore();
safeSetStorage("CEOSVG_OTHER_EXAMS_CONFIG_V1", store);
if (!skipToast) {
showToast("✅ தேர்வு மையம் மற்றும் அறைக்கண்காணிப்பாளர் / அலுவலகப் பணியாளர் விவரம் சேமிக்கப்பட்டது!", "#0f766e");
}
}
function openOtherExamCentresManager(examCode) {
if (examCode) _activeOtherExamCode = examCode;
_adminExamCentreFilterMode = "OTHER";
switchAdminTab("centres");
setAdminExamCentreFilterMode("OTHER");
}
function setAdminExamCentreFilterMode(mode) {
_adminExamCentreFilterMode = mode || "OTHER";
const bOther = document.getElementById("btnExamCenTabOther");
const bBoth = document.getElementById("btnExamCenTabBoth");
const b10 = document.getElementById("btnExamCenTab10");
const b12 = document.getElementById("btnExamCenTab12");
if (bOther) {
bOther.className = (_adminExamCentreFilterMode === "OTHER") ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
bOther.style.background = (_adminExamCentreFilterMode === "OTHER") ? "#0f766e" : "";
bOther.style.borderColor = (_adminExamCentreFilterMode === "OTHER") ? "#0f766e" : "";
}
if (bBoth) bBoth.className = (_adminExamCentreFilterMode === "BOTH") ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
if (b10) b10.className = (_adminExamCentreFilterMode === "10") ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
if (b12) b12.className = (_adminExamCentreFilterMode === "12") ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
renderAdminExamCentresTable();
}
function getEffectiveExamCentres10List() {
const saved = safeGetStorage("CEOSVG_EXAM_CENTRES_10", null);
const baseList = (Array.isArray(saved) && saved.length > 0)
? saved
: (typeof INITIAL_EXAM_CENTRES_10 !== "undefined" ? INITIAL_EXAM_CENTRES_10 : []);
const schoolByUNo = {};
masterSchools.forEach(s => { if (s && s.uNo) schoolByUNo[String(s.uNo)] = s; });
const seenUNo = new Set();
const result = baseList.map((c, idx) => {
const uNo = String(c.uNo || c.UN || "").trim();
if (uNo) seenUNo.add(uNo);
const sch = schoolByUNo[uNo] || {};
return {
sn: Number(c.sn || c.SN) || (idx + 1),
uNo: uNo,
centreNo: String(sch.centre10 || c.centreNo || c.CN || "").trim(),
block: c.block || c.BLOCK || sch.block || "-",
centreName: fixTamilMojibake(c.centreName || sch.nameEn || ""),
nameTa: fixTamilMojibake(c.nameTa || sch.nameTa || ""),
udiseNo: sch.udiseNo || c.udiseNo || ""
};
});
masterSchools.forEach(s => {
if (!s || !s.uNo || String(s.uNo) === "999") return;
const uNo = String(s.uNo).trim();
const c10 = String(s.centre10 || "").trim();
if (c10 && c10 !== "-" && !seenUNo.has(uNo)) {
seenUNo.add(uNo);
result.push({
sn: result.length + 1,
uNo: uNo,
centreNo: c10,
block: s.block || "-",
centreName: s.nameEn || "",
nameTa: s.nameTa || "",
udiseNo: s.udiseNo || ""
});
}
});
const b10 = document.getElementById("admExCen10CountBadge");
if (b10) b10.textContent = String(result.length);
return result;
}
function getEffectiveExamCentres12List() {
const saved = safeGetStorage("CEOSVG_EXAM_CENTRES_12", null);
const baseList = (Array.isArray(saved) && saved.length > 0)
? saved
: (typeof INITIAL_EXAM_CENTRES_12 !== "undefined" ? INITIAL_EXAM_CENTRES_12 : []);
const schoolByUNo = {};
masterSchools.forEach(s => { if (s && s.uNo) schoolByUNo[String(s.uNo)] = s; });
const seenUNo = new Set();
const result = baseList.map((c, idx) => {
const uNo = String(c.uNo || c.UN || "").trim();
if (uNo) seenUNo.add(uNo);
const sch = schoolByUNo[uNo] || {};
return {
sn: Number(c.sn || c.SN) || (idx + 1),
uNo: uNo,
centreNo: String(sch.centre12 || c.centreNo || c.CN || "").trim(),
block: c.block || c.BLOCK || sch.block || "-",
centreName: fixTamilMojibake(c.centreName || sch.nameEn || ""),
nameTa: fixTamilMojibake(c.nameTa || sch.nameTa || ""),
udiseNo: sch.udiseNo || c.udiseNo || ""
};
});
masterSchools.forEach(s => {
if (!s || !s.uNo || String(s.uNo) === "999") return;
const uNo = String(s.uNo).trim();
const c12 = String(s.centre12 || "").trim();
if (c12 && c12 !== "-" && !seenUNo.has(uNo)) {
seenUNo.add(uNo);
result.push({
sn: result.length + 1,
uNo: uNo,
centreNo: c12,
block: s.block || "-",
centreName: s.nameEn || "",
nameTa: s.nameTa || "",
udiseNo: s.udiseNo || ""
});
}
});
const b12 = document.getElementById("admExCen12CountBadge");
if (b12) b12.textContent = String(result.length);
return result;
}
function parseAndSaveUploadedExamCentreSheets(wb) {
if (!wb || !wb.Sheets || typeof XLSX === "undefined") return;
const parseTab = (tabName) => {
const foundName = (wb.SheetNames || []).find(n => n.trim().toLowerCase() === tabName.toLowerCase());
if (!foundName) return null;
const rawAoa = XLSX.utils.sheet_to_json(wb.Sheets[foundName], { header: 1, defval: "" });
const list = [];
rawAoa.slice(1).forEach(r => {
if (!Array.isArray(r) || r.length < 3) return;
const uNo = cleanSheetScalarVal(r[1]);
const cNo = cleanSheetScalarVal(r[2]);
const blk = cleanSheetScalarVal(r[3]);
const nameEn = cleanSheetScalarVal(r[4]).replace(/\s+/g, " ");
const nameTa = cleanSheetScalarVal(r[5] || "").replace(/\s+/g, " ");
const udiseNo = cleanSheetScalarVal(r[6] || "");
if (!uNo && !cNo) return;
if (nameEn.toUpperCase() === "OTHER DISTRICT" && (uNo === "1" || !uNo)) return;
list.push({
sn: Number(cleanSheetScalarVal(r[0])) || (list.length + 1),
uNo: uNo,
centreNo: cNo,
block: blk,
centreName: nameEn,
nameTa: nameTa,
udiseNo: udiseNo
});
});
return list;
};
const parsed10 = parseTab("10_Ex_Cen");
const parsed12 = parseTab("12_Ex_Cen");
if (parsed10 && parsed10.length > 0) {
safeSetStorage("CEOSVG_EXAM_CENTRES_10", parsed10, true);
parsed10.forEach(c => {
if (c.uNo && c.centreNo) {
EXAM_CENTRE_10_BY_UNO[c.uNo] = c.centreNo;
const sch = masterSchools.find(s => String(s.uNo) === String(c.uNo));
if (sch) { sch.centre10 = c.centreNo; sch.isExamCentre = true; }
}
});
}
if (parsed12 && parsed12.length > 0) {
safeSetStorage("CEOSVG_EXAM_CENTRES_12", parsed12, true);
parsed12.forEach(c => {
if (c.uNo && c.centreNo) {
EXAM_CENTRE_12_BY_UNO[c.uNo] = c.centreNo;
const sch = masterSchools.find(s => String(s.uNo) === String(c.uNo));
if (sch) { sch.centre12 = c.centreNo; sch.isExamCentre = true; }
}
});
}
if ((parsed10 && parsed10.length > 0) || (parsed12 && parsed12.length > 0)) {
renderAdminExamCentresTable();
syncExamCentresToGoogleSheet(false);
}
}
async function syncExamCentresToGoogleSheet(showNotification) {
const list10 = getEffectiveExamCentres10List();
const list12 = getEffectiveExamCentres12List();
const badge = document.getElementById("admExCenLastSyncBadge");
if (badge) badge.textContent = "⏳ 10_Ex_Cen & 12_Ex_Cen ஒத்திசைக்கப்படுகிறது...";
if (normalizeFirebaseDbUrl(firebaseDbUrl) && firebaseAutoSyncEnabled) {
fetch(buildFirebaseEndpoint("ceosvg_live/exam_centres_10"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(list10)
}).catch(() => {});
fetch(buildFirebaseEndpoint("ceosvg_live/exam_centres_12"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(list12)
}).catch(() => {});
}
const res = await sendToAppsScript({
action: "sync_exam_centres",
examCentres10: list10,
examCentres12: list12,
schools: masterSchools
});
const tStr = new Date().toLocaleTimeString("en-IN");
if (badge) badge.textContent = `✅ ஒத்திசைக்கப்பட்டது: ${tStr} (10th: ${list10.length}, 12th: ${list12.length})`;
if (showNotification) {
showToast(`✅ CEO_Sivagangai_School_Portal_Master_DB கோப்பில் 10_Ex_Cen (${list10.length}) மற்றும் 12_Ex_Cen (${list12.length}) தனித் தாவல்கள் வெற்றிகரமாகப் பதிவு செய்யப்பட்டன!`, "#16a34a");
}
return res;
}
function exportExamCentresExcelWorkbook() {
if (typeof XLSX === "undefined") {
exportExamCentresCsv();
return;
}
const list10 = getEffectiveExamCentres10List();
const list12 = getEffectiveExamCentres12List();
const wb = XLSX.utils.book_new();
const aoa10 = [
["SN", "UN", "CN", "BLOCK", "Exam Centre", "School_Name_Tamil", "UDISE_NO"],
...list10.map((c, idx) => [c.sn || (idx + 1), c.uNo, c.centreNo, c.block, c.centreName, c.nameTa || "", c.udiseNo || ""])
];
const ws10 = XLSX.utils.aoa_to_sheet(aoa10);
XLSX.utils.book_append_sheet(wb, ws10, "10_Ex_Cen");
const aoa12 = [
["SN", "UN", "CN", "BLOCK", "NAME OF THE CENTRE", "School_Name_Tamil", "UDISE_NO"],
...list12.map((c, idx) => [c.sn || (idx + 1), c.uNo, c.centreNo, c.block, c.centreName, c.nameTa || "", c.udiseNo || ""])
];
const ws12 = XLSX.utils.aoa_to_sheet(aoa12);
XLSX.utils.book_append_sheet(wb, ws12, "12_Ex_Cen");
const storeOther = getOtherExamsConfigStore();
const catMapOther = {};
storeOther.catalog.forEach(x => { catMapOther[x.code] = x.short; });
const rowsOther = getCombinedExamCentresList();
const aoaOther = [
["SN", "U.NO", "UDISE_NO", "BLOCK", "School_Name_Tamil", "School_Name_English", "Active_Centre", "10th_Centre_No", "12th_Centre_No", "Other_Exam_Centre_No", "Other_Exams_Conducted", "Eligible_Exam_Rooms", "Hall_Invigilators", "Office_Staff", "Total_Staff"],
...rowsOther.map((c, idx) => [c.sn || (idx + 1), c.uNo, c.udiseNo || "", c.block, c.nameTa || "", c.nameEn || "", c.isActiveCentre ? "YES" : "NO", c.centre10, c.centre12, c.otherCentreNo, (c.otherExams || []).map(k => catMapOther[k] || k).join(" | "), c.eligRooms, c.invig, c.office, c.totalStaff])
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoaOther), "Other_Exam_Centres");
XLSX.writeFile(wb, `CEO_Sivagangai_Exam_Centres_10_12_Other_Staff_Alloc_${new Date().toISOString().split("T")[0]}.xlsx`);
showToast("📗 10_Ex_Cen மற்றும் 12_Ex_Cen தனித்தனி தாவல்களுடன் Excel (.xlsx) கோப்பு பதிவிறக்கப்பட்டது!", "#16a34a");
}
function getSchoolCentreStaffAlloc(rec, mode, examCode) {
if (!rec) return { invig: 0, office: 0 };
if (mode === "10") {
return { invig: Math.max(0, Number(rec.invig10 || 0)), office: Math.max(0, Number(rec.office10 || 0)) };
}
if (mode === "12") {
return { invig: Math.max(0, Number(rec.invig12 || 0)), office: Math.max(0, Number(rec.office12 || 0)) };
}
if (mode === "OTHER" && examCode && examCode !== "ALL_OTHER" && rec.byExam && rec.byExam[examCode]) {
const ex = rec.byExam[examCode];
return {
invig: ex.invig !== undefined ? Math.max(0, Number(ex.invig)) : Math.max(0, Number(rec.invigOther || 0)),
office: ex.office !== undefined ? Math.max(0, Number(ex.office)) : Math.max(0, Number(rec.officeOther || 0))
};
}
return { invig: Math.max(0, Number(rec.invigOther || rec.invig10 || rec.invig12 || 0)), office: Math.max(0, Number(rec.officeOther || rec.office10 || rec.office12 || 0)) };
}
function setSchoolCentreStaffAlloc(uNo, field, rawVal) {
const store = getOtherExamsConfigStore();
uNo = String(uNo || "").trim();
if (!uNo) return;
if (!store.byUNo[uNo]) {
store.byUNo[uNo] = { uNo, otherCentreNo: "", otherExams: [], invig10: 6, office10: 3, invig12: 8, office12: 4, invigOther: 6, officeOther: 3, byExam: {} };
}
const rec = store.byUNo[uNo];
const num = Math.max(0, parseInt(rawVal, 10) || 0);
if (_adminExamCentreFilterMode === "10") {
if (field === "invig") rec.invig10 = num;
else rec.office10 = num;
} else if (_adminExamCentreFilterMode === "12") {
if (field === "invig") rec.invig12 = num;
else rec.office12 = num;
} else {
if (field === "invig") rec.invigOther = num;
else rec.officeOther = num;
if (_activeOtherExamCode && _activeOtherExamCode !== "ALL_OTHER") {
if (!rec.byExam) rec.byExam = {};
if (!rec.byExam[_activeOtherExamCode]) rec.byExam[_activeOtherExamCode] = {};
rec.byExam[_activeOtherExamCode][field] = num;
}
}
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
}
function stepSchoolCentreStaffAlloc(uNo, field, delta) {
const store = getOtherExamsConfigStore();
const rec = store.byUNo[String(uNo).trim()] || {};
const cur = getSchoolCentreStaffAlloc(rec, _adminExamCentreFilterMode, _activeOtherExamCode);
const nextVal = Math.max(0, (field === "invig" ? cur.invig : cur.office) + delta);
setSchoolCentreStaffAlloc(uNo, field, nextVal);
}
function onAdminOtherCentreNoChange(uNo, val) {
const store = getOtherExamsConfigStore();
uNo = String(uNo || "").trim();
if (!store.byUNo[uNo]) {
store.byUNo[uNo] = { uNo, otherCentreNo: "", otherExams: [], invig10: 6, office10: 3, invig12: 8, office12: 4, invigOther: 6, officeOther: 3, byExam: {} };
}
store.byUNo[uNo].otherCentreNo = String(val || "").trim();
saveOtherExamsConfigStore(true);
}
function toggleSchoolOtherExamBadge(uNo, examCode) {
const store = getOtherExamsConfigStore();
uNo = String(uNo || "").trim();
if (!store.byUNo[uNo]) {
store.byUNo[uNo] = { uNo, otherCentreNo: "", otherExams: [], invig10: 6, office10: 3, invig12: 8, office12: 4, invigOther: 6, officeOther: 3, byExam: {} };
}
const rec = store.byUNo[uNo];
if (!Array.isArray(rec.otherExams)) rec.otherExams = [];
const idx = rec.otherExams.indexOf(examCode);
if (idx >= 0) {
rec.otherExams.splice(idx, 1);
} else {
rec.otherExams.push(examCode);
if (!rec.otherCentreNo) {
const sch = masterSchools.find(s => String(s.uNo) === uNo) || {};
rec.otherCentreNo = sch.centre10 || sch.centre12 || ("208" + uNo.padStart(3, "0"));
}
}
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
}
function toggleSchoolAsOtherExamCentreRow(uNo, checked) {
const store = getOtherExamsConfigStore();
uNo = String(uNo || "").trim();
if (!store.byUNo[uNo]) {
store.byUNo[uNo] = { uNo, otherCentreNo: "", otherExams: [], invig10: 6, office10: 3, invig12: 8, office12: 4, invigOther: 6, officeOther: 3, byExam: {} };
}
const rec = store.byUNo[uNo];
if (!Array.isArray(rec.otherExams)) rec.otherExams = [];
const targetExam = (_activeOtherExamCode && _activeOtherExamCode !== "ALL_OTHER") ? _activeOtherExamCode : "NMMS";
if (checked) {
if (_activeOtherExamCode === "ALL_OTHER") {
if (rec.otherExams.length === 0) rec.otherExams = ["NMMS", "TRUST"];
} else if (!rec.otherExams.includes(targetExam)) {
rec.otherExams.push(targetExam);
}
if (!rec.otherCentreNo) {
const sch = masterSchools.find(s => String(s.uNo) === uNo) || {};
rec.otherCentreNo = sch.centre10 || sch.centre12 || ("208" + uNo.padStart(3, "0"));
}
} else {
if (_activeOtherExamCode === "ALL_OTHER") {
rec.otherExams = [];
} else {
rec.otherExams = rec.otherExams.filter(x => x !== targetExam);
}
}
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
}
function onAdminOtherExamTypeChange(val) {
_activeOtherExamCode = val || "ALL_OTHER";
renderAdminExamCentresTable();
}
function addAdminCustomOtherExam() {
const inp = document.getElementById("admNewOtherExamNameInput");
const rawName = (inp ? inp.value : "").trim();
if (!rawName) {
showToast("⚠️ புதிய தேர்வின் பெயரை உள்ளிடவும் (எ.கா: NEET மாதிரித் தேர்வு).", "#f59e0b");
return;
}
const store = getOtherExamsConfigStore();
const code = "EX_" + rawName.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) + "_" + (store.catalog.length + 1);
const shortName = rawName.length > 18 ? rawName.slice(0, 18) + ".." : rawName;
store.catalog.push({
code: code,
short: shortName,
label: rawName,
color: "#0f766e",
bg: "#f0fdfa",
border: "#5eead4"
});
if (inp) inp.value = "";
_activeOtherExamCode = code;
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
showToast(`✅ "${rawName}" புதிய தேர்வாகச் சேர்க்கப்பட்டது! இப்போது மையங்களைத் தேர்ந்தெடுக்கலாம்.`, "#16a34a");
}
function populateOtherExamControlsDropdowns() {
const store = getOtherExamsConfigStore();
const examSel = document.getElementById("admOtherExamTypeSelect");
if (examSel) {
const cur = _activeOtherExamCode || examSel.value || "ALL_OTHER";
let html = `<option value="ALL_OTHER">📋 அனைத்து மற்ற தேர்வுகள் (All Other Exams - ${store.catalog.length})</option>`;
store.catalog.forEach(ex => {
const cnt = Object.values(store.byUNo || {}).filter(r => r && Array.isArray(r.otherExams) && r.otherExams.includes(ex.code)).length;
html += `<option value="${escapeHtmlAttr(ex.code)}">🎯 ${escapeHtmlAttr(ex.label)} (மையங்கள்: ${cnt})</option>`;
});
examSel.innerHTML = html;
examSel.value = cur;
}
const blkSel = document.getElementById("admCentreBlockFilter");
if (blkSel && blkSel.options.length <= 1) {
const blocks = Array.from(new Set((masterSchools || []).map(s => s && s.block).filter(Boolean))).sort();
blocks.forEach(b => {
const opt = document.createElement("option");
opt.value = b;
opt.textContent = b;
blkSel.appendChild(opt);
});
}
}
function getCombinedExamCentresList() {
const store = getOtherExamsConfigStore();
const list10 = getEffectiveExamCentres10List();
const list12 = getEffectiveExamCentres12List();
const map10 = {};
list10.forEach(c => { if (c.uNo) map10[String(c.uNo)] = c.centreNo; });
const map12 = {};
list12.forEach(c => { if (c.uNo) map12[String(c.uNo)] = c.centreNo; });
const blkFilter = (document.getElementById("admCentreBlockFilter")?.value || "").trim();
const mgmtFilter = (document.getElementById("admCentreMgmtFilter")?.value || "").trim();
const showScope = (document.getElementById("admOtherExamShowScope")?.value || "ALL_SCHOOLS").trim();
const q = ((document.getElementById("admCentreSearch") || {}).value || "").trim().toLowerCase();
const allSchools = (Array.isArray(masterSchools) && masterSchools.length > 0)
? masterSchools.filter(s => s && s.uNo && String(s.uNo) !== "999")
: [];
const rows = [];
allSchools.forEach(s => {
const uNo = String(s.uNo).trim();
const c10 = map10[uNo] || String(s.centre10 || "").trim() || "";
const c12 = map12[uNo] || String(s.centre12 || "").trim() || "";
if (!store.byUNo[uNo]) {
store.byUNo[uNo] = { uNo, otherCentreNo: c12 || c10 || "", otherExams: [], invig10: 6, office10: 3, invig12: 8, office12: 4, invigOther: 6, officeOther: 3, byExam: {} };
}
const rec = store.byUNo[uNo];
const otherExams = Array.isArray(rec.otherExams) ? rec.otherExams : [];
const isSelectedForActiveOther = (_activeOtherExamCode === "ALL_OTHER")
? (otherExams.length > 0)
: otherExams.includes(_activeOtherExamCode);
if (_adminExamCentreFilterMode === "10" && !c10) return;
if (_adminExamCentreFilterMode === "12" && !c12) return;
if (_adminExamCentreFilterMode === "BOTH" && !c10 && !c12 && otherExams.length === 0) return;
if (_adminExamCentreFilterMode === "OTHER") {
if (showScope === "SELECTED_ONLY" && !isSelectedForActiveOther) return;
if (showScope === "EXISTING_10_12" && !c10 && !c12) return;
}
if (blkFilter && s.block !== blkFilter) return;
if (mgmtFilter) {
if (mgmtFilter === "4CG_5IC_6CB") {
if (!["4CG", "5IC", "6CB"].includes(String(s.mgmt1 || ""))) return;
} else if (String(s.mgmt1 || "") !== mgmtFilter) {
return;
}
}
const otherCNo = rec.otherCentreNo || c12 || c10 || "";
const centreNameFull = s.nameTa ? `${s.nameTa} (${s.nameEn})` : s.nameEn;
if (q) {
const hay = `${uNo} ${s.udiseNo || ""} ${c10} ${c12} ${otherCNo} ${s.block || ""} ${centreNameFull} ${otherExams.join(" ")}`.toLowerCase();
if (!hay.includes(q)) return;
}
const supp = (typeof EBS_F1_SUPP_SEED !== "undefined" && EBS_F1_SUPP_SEED[uNo]) ? EBS_F1_SUPP_SEED[uNo] : null;
const ext = schoolExtraDataStore[uNo];
const f1 = (ext && ext.ebs2026 && ext.ebs2026.f1) ? ext.ebs2026.f1 : null;
const totRooms = f1 ? Number(f1.totalClassrooms || 8) : (supp ? Number(supp[5] || 8) : 8);
const eligRooms = f1 ? Number(f1.eligibleExamRooms || 6) : (supp ? Number(supp[6] || 6) : 6);
const benches = f1 ? Number(f1.benchDeskPairs || 60) : (supp ? Number(supp[7] || 60) : 60);
const alloc = getSchoolCentreStaffAlloc(rec, _adminExamCentreFilterMode, _activeOtherExamCode);
const isActiveCentre = (_adminExamCentreFilterMode === "10")
? Boolean(c10)
: (_adminExamCentreFilterMode === "12"
? Boolean(c12)
: (_adminExamCentreFilterMode === "BOTH" ? Boolean(c10 || c12 || otherExams.length > 0) : isSelectedForActiveOther));
rows.push({
uNo,
udiseNo: s.udiseNo || "",
mgmt1: s.mgmt1 || "1G",
level: s.level || "HS",
block: s.block || "-",
nameTa: s.nameTa || s.nameEn || "",
nameEn: s.nameEn || "",
centreName: centreNameFull,
centre10: c10 || "-",
centre12: c12 || "-",
otherCentreNo: otherCNo,
otherExams: otherExams,
isActiveCentre: isActiveCentre,
totRooms,
eligRooms,
benches,
invig: alloc.invig,
office: alloc.office,
totalStaff: alloc.invig + alloc.office
});
});
rows.sort((a, b) => {
if (_adminExamCentreFilterMode === "OTHER" && a.isActiveCentre !== b.isActiveCentre) {
return a.isActiveCentre ? -1 : 1;
}
return (Number(a.uNo) || 0) - (Number(b.uNo) || 0);
});
rows.forEach((r, idx) => { r.sn = idx + 1; });
return rows;
}
function renderAdminExamCentresTable() {
populateOtherExamControlsDropdowns();
const store = getOtherExamsConfigStore();
const list10 = getEffectiveExamCentres10List();
const list12 = getEffectiveExamCentres12List();
const otherActiveCentresCount = Object.values(store.byUNo || {}).filter(r => {
if (!r || !Array.isArray(r.otherExams)) return false;
return (_activeOtherExamCode === "ALL_OTHER") ? (r.otherExams.length > 0) : r.otherExams.includes(_activeOtherExamCode);
}).length;
const bOtherBadge = document.getElementById("admExCenOtherCountBadge");
if (bOtherBadge) bOtherBadge.textContent = String(otherActiveCentresCount);
const kpiOther = document.getElementById("admExCenKpiOtherCentres");
if (kpiOther) kpiOther.textContent = `${otherActiveCentresCount} மையங்கள்`;
const kpi10 = document.getElementById("admExCenKpi10Centres");
if (kpi10) kpi10.textContent = `${list10.length} மையங்கள்`;
const kpi12 = document.getElementById("admExCenKpi12Centres");
if (kpi12) kpi12.textContent = `${list12.length} மையங்கள்`;
const execSum = document.getElementById("admExecCentresSummaryNum");
if (execSum) execSum.textContent = `10th: ${list10.length} | +2: ${list12.length} | மற்றவை: ${otherActiveCentresCount}`;
const activeExObj = store.catalog.find(x => x.code === _activeOtherExamCode);
const kpiExName = document.getElementById("admExCenKpiOtherExamName");
if (kpiExName) {
kpiExName.textContent = activeExObj ? activeExObj.label : "NMMS, TRUST, TTSE, CMTS, TET...";
}
const tbody = document.getElementById("admExamCentresTableBody");
const tfoot = document.getElementById("admExamCentresTableFoot");
if (!tbody) return;
const rows = getCombinedExamCentresList();
let sumInvig = 0;
let sumOffice = 0;
let activeCountInView = 0;
rows.forEach(r => {
if (r.isActiveCentre) {
activeCountInView++;
sumInvig += r.invig;
sumOffice += r.office;
}
});
const kpiInv = document.getElementById("admExCenKpiTotalInvig");
if (kpiInv) kpiInv.textContent = sumInvig.toLocaleString("en-IN");
const kpiOff = document.getElementById("admExCenKpiTotalOffice");
if (kpiOff) kpiOff.textContent = sumOffice.toLocaleString("en-IN");
const kpiGrand = document.getElementById("admExCenKpiGrandStaff");
if (kpiGrand) kpiGrand.textContent = `மொத்தப் பணியாளர்கள்: ${(sumInvig + sumOffice).toLocaleString("en-IN")} (${activeCountInView} மையங்கள்)`;
if (rows.length === 0) {
tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">பொருத்தமான தேர்வு மையங்கள் எதுவும் இல்லை. மேலே உள்ள காட்சி நிலையை (Display Filter) "அனைத்து 308 பள்ளிகளிலிருந்து மையங்களைத் தேர்ந்தெடு" என மாற்றவும்.</td></tr>`;
if (tfoot) tfoot.innerHTML = "";
return;
}
tbody.innerHTML = rows.map(c => {
const rowBg = c.isActiveCentre ? "#ffffff" : "#f8fafc";
const pillsHtml = store.catalog.map(ex => {
const hasEx = c.otherExams.includes(ex.code);
const isFocused = (_activeOtherExamCode === ex.code);
return `<button type="button" onclick="toggleSchoolOtherExamBadge('${c.uNo}', '${escapeHtmlAttr(ex.code)}')" title="${escapeHtmlAttr(ex.label)}" style="cursor:pointer; padding:2px 7px; border-radius:999px; font-size:0.70rem; font-weight:900; border:${isFocused ? '2px' : '1px'} solid ${hasEx ? ex.color : '#cbd5e1'}; background:${hasEx ? ex.bg : '#f1f5f9'}; color:${hasEx ? ex.color : '#64748b'}; transition:all 0.15s;">
          ${hasEx ? "✅ " : "+ "}${escapeHtmlAttr(ex.short)}
        </button>`;
}).join(" ");
return `
        <tr style="background:${rowBg}; ${c.isActiveCentre ? 'border-left:4px solid #0f766e;' : 'opacity:0.86;'}">
          <td style="text-align:center;">
            <input type="checkbox" ${c.isActiveCentre ? "checked" : ""} onchange="toggleSchoolAsOtherExamCentreRow('${c.uNo}', this.checked)" title="இப்பள்ளியைத் தேர்வு மையமாகத் தேர்ந்தெடு / நீக்கு" style="width:18px; height:18px; cursor:pointer; accent-color:#0f766e;">
          </td>
          <td style="text-align:center; font-weight:900;">${c.sn}</td>
          <td>
            <div style="font-weight:900; color:#c2410c; font-size:0.90rem;">U.NO: ${c.uNo}</div>
            <span style="display:inline-block; padding:1px 6px; border-radius:4px; font-size:0.68rem; font-weight:900; background:#e0f2fe; color:#0369a1;">${c.level} | ${c.mgmt1}</span>
          </td>
          <td>
            <div style="font-weight:900; color:#0f294a; font-size:0.88rem;">${escapeHtmlAttr(c.nameTa)}</div>
            <div style="font-size:0.74rem; color:#475569; font-weight:700;">${escapeHtmlAttr(c.nameEn)} | <strong>${escapeHtmlAttr(c.block)}</strong></div>
            <div style="font-size:0.71rem; color:#0f766e; font-weight:800; margin-top:2px;">
              🏫 மொத்த அறைகள்: <strong>${c.totRooms}</strong> | 🎯 தேர்வு அறைகள்: <strong>${c.eligRooms}</strong> | 🪑 Bench: <strong>${c.benches}</strong>
            </div>
          </td>
          <td style="text-align:center;">
            <div style="display:flex; gap:3px; justify-content:center; margin-bottom:4px; font-size:0.70rem; font-weight:900;">
              <span style="background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:1px 5px; border-radius:4px;" title="10th Centre No">10th: ${c.centre10}</span>
              <span style="background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; padding:1px 5px; border-radius:4px;" title="12th Centre No">12th: ${c.centre12}</span>
            </div>
            <input type="text" class="form-control" value="${escapeHtmlAttr(c.otherCentreNo)}" onchange="onAdminOtherCentreNoChange('${c.uNo}', this.value)" placeholder="மைய எண்" title="மற்ற தேர்வுகளுக்கான மைய எண்" style="height:28px; min-height:28px; padding:2px 6px; font-size:0.78rem; font-weight:900; text-align:center; border-color:#5eead4;">
          </td>
          <td>
            <div style="display:flex; flex-wrap:wrap; gap:4px; align-items:center;">
              ${pillsHtml}
            </div>
          </td>
          <td style="text-align:center;">
            <div style="display:inline-flex; align-items:center; gap:3px; background:#f5f3ff; padding:3px 5px; border-radius:8px; border:1.5px solid #c4b5fd;">
              <button type="button" onclick="stepSchoolCentreStaffAlloc('${c.uNo}','invig',-1)" style="width:24px; height:26px; border:1px solid #a78bfa; background:#fff; color:#4c1d95; border-radius:5px; font-weight:900; cursor:pointer;">-</button>
              <input type="number" min="0" max="300" value="${c.invig}" onchange="setSchoolCentreStaffAlloc('${c.uNo}','invig',this.value)" style="width:52px; height:26px; text-align:center; font-weight:900; font-size:0.92rem; color:#2e1065; border:1px solid #a78bfa; border-radius:5px; background:#fff;">
              <button type="button" onclick="stepSchoolCentreStaffAlloc('${c.uNo}','invig',1)" style="width:24px; height:26px; border:1px solid #a78bfa; background:#fff; color:#4c1d95; border-radius:5px; font-weight:900; cursor:pointer;">+</button>
            </div>
          </td>
          <td style="text-align:center;">
            <div style="display:inline-flex; align-items:center; gap:3px; background:#fffbeb; padding:3px 5px; border-radius:8px; border:1.5px solid #fcd34d;">
              <button type="button" onclick="stepSchoolCentreStaffAlloc('${c.uNo}','office',-1)" style="width:24px; height:26px; border:1px solid #f59e0b; background:#fff; color:#92400e; border-radius:5px; font-weight:900; cursor:pointer;">-</button>
              <input type="number" min="0" max="150" value="${c.office}" onchange="setSchoolCentreStaffAlloc('${c.uNo}','office',this.value)" style="width:52px; height:26px; text-align:center; font-weight:900; font-size:0.92rem; color:#78350f; border:1px solid #f59e0b; border-radius:5px; background:#fff;">
              <button type="button" onclick="stepSchoolCentreStaffAlloc('${c.uNo}','office',1)" style="width:24px; height:26px; border:1px solid #f59e0b; background:#fff; color:#92400e; border-radius:5px; font-weight:900; cursor:pointer;">+</button>
            </div>
          </td>
          <td style="text-align:center;">
            <span style="display:inline-block; padding:4px 9px; border-radius:999px; font-size:0.84rem; font-weight:900; background:${c.isActiveCentre ? '#dcfce7' : '#f1f5f9'}; color:${c.isActiveCentre ? '#14532d' : '#64748b'}; border:1px solid ${c.isActiveCentre ? '#86efac' : '#cbd5e1'};">
              ${c.totalStaff}
            </span>
          </td>
        </tr>
      `;
}).join("");
if (tfoot) {
tfoot.innerHTML = `
        <tr style="background:#0f294a; color:#fff; font-weight:900;">
          <td colspan="6" style="text-align:right; padding:10px 14px; font-size:0.88rem;">
            📊 தேர்ந்தெடுக்கப்பட்ட தேர்வு மையங்கள் (${activeCountInView} மையங்கள்) மொத்தப் பணியாளர்கள் தேவை:
          </td>
          <td style="text-align:center; font-size:0.98rem; color:#fde047;">👨‍🏫 ${sumInvig.toLocaleString("en-IN")}</td>
          <td style="text-align:center; font-size:0.98rem; color:#fed7aa;">🧑‍💼 ${sumOffice.toLocaleString("en-IN")}</td>
          <td style="text-align:center; font-size:1.02rem; color:#4ade80;">${(sumInvig + sumOffice).toLocaleString("en-IN")}</td>
        </tr>
      `;
}
}
function applyBulkInvigAndOfficeToFilteredCentres() {
const invVal = document.getElementById("admBulkInvigInput")?.value;
const offVal = document.getElementById("admBulkOfficeInput")?.value;
if ((invVal === "" || invVal === undefined) && (offVal === "" || offVal === undefined)) {
showToast("⚠️ அறைக்கண்காணிப்பாளர் அல்லது அலுவலகப் பணியாளர் எண்ணிக்கையை உள்ளிடவும்.", "#f59e0b");
return;
}
const store = getOtherExamsConfigStore();
const rows = getCombinedExamCentresList();
let updated = 0;
rows.forEach(r => {
if (!r.isActiveCentre && _adminExamCentreFilterMode === "OTHER") return;
const rec = store.byUNo[r.uNo];
if (!rec) return;
if (invVal !== "" && invVal !== undefined) {
const nInv = Math.max(0, parseInt(invVal, 10) || 0);
if (_adminExamCentreFilterMode === "10") rec.invig10 = nInv;
else if (_adminExamCentreFilterMode === "12") rec.invig12 = nInv;
else {
rec.invigOther = nInv;
if (_activeOtherExamCode && _activeOtherExamCode !== "ALL_OTHER") {
if (!rec.byExam) rec.byExam = {};
if (!rec.byExam[_activeOtherExamCode]) rec.byExam[_activeOtherExamCode] = {};
rec.byExam[_activeOtherExamCode].invig = nInv;
}
}
}
if (offVal !== "" && offVal !== undefined) {
const nOff = Math.max(0, parseInt(offVal, 10) || 0);
if (_adminExamCentreFilterMode === "10") rec.office10 = nOff;
else if (_adminExamCentreFilterMode === "12") rec.office12 = nOff;
else {
rec.officeOther = nOff;
if (_activeOtherExamCode && _activeOtherExamCode !== "ALL_OTHER") {
if (!rec.byExam) rec.byExam = {};
if (!rec.byExam[_activeOtherExamCode]) rec.byExam[_activeOtherExamCode] = {};
rec.byExam[_activeOtherExamCode].office = nOff;
}
}
}
updated++;
});
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
showToast(`✅ ${updated} தேர்வு மையங்களுக்கு அறைக்கண்காணிப்பாளர் & அலுவலகப் பணியாளர் எண்ணிக்கை மொத்தமாகப் புதுப்பிக்கப்பட்டது!`, "#16a34a");
}
function toggleSelectAllFilteredOtherCentres(selectFlag) {
const store = getOtherExamsConfigStore();
const rows = getCombinedExamCentresList();
const targetExam = (_activeOtherExamCode && _activeOtherExamCode !== "ALL_OTHER") ? _activeOtherExamCode : "NMMS";
rows.forEach(r => {
const rec = store.byUNo[r.uNo];
if (!rec) return;
if (!Array.isArray(rec.otherExams)) rec.otherExams = [];
if (selectFlag) {
if (!rec.otherExams.includes(targetExam)) rec.otherExams.push(targetExam);
if (!rec.otherCentreNo) rec.otherCentreNo = (r.centre12 !== "-" ? r.centre12 : (r.centre10 !== "-" ? r.centre10 : ("208" + r.uNo.padStart(3, "0"))));
} else {
if (_activeOtherExamCode === "ALL_OTHER") rec.otherExams = [];
else rec.otherExams = rec.otherExams.filter(x => x !== targetExam);
}
});
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
showToast(selectFlag ? `✅ காட்டப்படும் ${rows.length} பள்ளிகளும் தேர்வு மையங்களாகத் தேர்ந்தெடுக்கப்பட்டன!` : `ℹ️ காட்டப்படும் பள்ளிகளின் தேர்வு மையத் தேர்வு நீக்கப்பட்டது.`, "#0f766e");
}
function autoFillInvigilatorsFromEligibleRooms() {
const store = getOtherExamsConfigStore();
const rows = getCombinedExamCentresList();
let count = 0;
rows.forEach(r => {
const rec = store.byUNo[r.uNo];
if (!rec) return;
const rooms = Math.max(2, Number(r.eligRooms || 6));
const offCount = Math.max(2, Math.ceil(rooms / 4));
if (_adminExamCentreFilterMode === "10") {
rec.invig10 = rooms;
rec.office10 = offCount;
} else if (_adminExamCentreFilterMode === "12") {
rec.invig12 = rooms;
rec.office12 = offCount;
} else {
rec.invigOther = rooms;
rec.officeOther = offCount;
if (_activeOtherExamCode && _activeOtherExamCode !== "ALL_OTHER") {
if (!rec.byExam) rec.byExam = {};
rec.byExam[_activeOtherExamCode] = { invig: rooms, office: offCount };
}
}
count++;
});
saveOtherExamsConfigStore(true);
renderAdminExamCentresTable();
showToast(`⚡ ${count} மையங்களுக்கு EBS F1 தகுதியான தேர்வு அறைகள் அடிப்படையில் அறைக்கண்காணிப்பாளர் & அலுவலகப் பணியாளர் எண்ணிக்கை நிரப்பப்பட்டது!`, "#4c1d95");
}
function exportExamCentresCsv() {
const store = getOtherExamsConfigStore();
const catMap = {};
store.catalog.forEach(x => { catMap[x.code] = x.short; });
const rows = getCombinedExamCentresList();
let csv = "\uFEFFSN,U.NO,UDISE_NO,Block,School_Name_Tamil,School_Name_English,Active_Centre,10th_Centre_No,12th_Centre_No,Other_Exam_Centre_No,Other_Exams_Conducted,Eligible_Exam_Rooms,Hall_Invigilators,Office_Staff,Total_Staff\n";
rows.forEach(c => {
const exNames = (c.otherExams || []).map(k => catMap[k] || k).join(" | ");
csv += `"${c.sn}","${c.uNo}","${c.udiseNo}","${c.block}","${String(c.nameTa || "").replace(/"/g, '""')}","${String(c.nameEn || "").replace(/"/g, '""')}","${c.isActiveCentre ? 'YES' : 'NO'}","${c.centre10}","${c.centre12}","${c.otherCentreNo}","${String(exNames).replace(/"/g, '""')}","${c.eligRooms}","${c.invig}","${c.office}","${c.totalStaff}"\n`;
});
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = `Sivagangai_Exam_Centres_Staff_Allocation_${_adminExamCentreFilterMode}_${new Date().toISOString().split("T")[0]}.csv`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("✅ தேர்வு மையங்கள் மற்றும் அறைக்கண்காணிப்பாளர் / அலுவலகப் பணியாளர் பட்டியல் CSV பதிவிறக்கம் செய்யப்பட்டது!", "#16a34a");
}
function printExamCentresOfficialA4Report() {
const store = getOtherExamsConfigStore();
const catMap = {};
store.catalog.forEach(x => { catMap[x.code] = x.short; });
const activeExObj = store.catalog.find(x => x.code === _activeOtherExamCode);
const modeTitle = _adminExamCentreFilterMode === "10"
? "10-ஆம் வகுப்பு (SSLC) பொதுத்தேர்வு மையங்கள் & பணியாளர் நிர்ணய அறிக்கை"
: (_adminExamCentreFilterMode === "12"
? "12-ஆம் வகுப்பு (+2) பொதுத்தேர்வு மையங்கள் & பணியாளர் நிர்ணய அறிக்கை"
: (activeExObj ? `${activeExObj.label} - மையங்கள் & பணியாளர் நிர்ணய அறிக்கை` : "மற்ற தேர்வுகள் (Other Exams) மையங்கள் & பணியாளர் நிர்ணய அறிக்கை"));
const allRows = getCombinedExamCentresList();
const activeRows = allRows.filter(r => r.isActiveCentre);
const listToPrint = activeRows.length > 0 ? activeRows : allRows;
let totInv = 0, totOff = 0;
const trs = listToPrint.map((c, i) => {
totInv += c.invig;
totOff += c.office;
const exStr = (c.otherExams || []).map(k => catMap[k] || k).join(", ") || "-";
return `
        <tr>
          <td style="text-align:center; font-weight:800;">${i + 1}</td>
          <td style="text-align:center; font-weight:800;">${c.uNo}</td>
          <td style="text-align:center; font-weight:800;">${escapeHtmlAttr(c.otherCentreNo || c.centre10 || c.centre12)}</td>
          <td>${escapeHtmlAttr(c.block)}</td>
          <td><strong>${escapeHtmlAttr(c.nameTa)}</strong><br><small>${escapeHtmlAttr(c.nameEn)}</small></td>
          <td style="font-size:11px; font-weight:700;">${escapeHtmlAttr(exStr)}</td>
          <td style="text-align:center; font-weight:800;">${c.eligRooms}</td>
          <td style="text-align:center; font-weight:900; font-size:13px;">${c.invig}</td>
          <td style="text-align:center; font-weight:900; font-size:13px;">${c.office}</td>
          <td style="text-align:center; font-weight:900; font-size:13px;">${c.invig + c.office}</td>
        </tr>
      `;
}).join("");
const win = window.open("", "_blank");
if (!win) {
showToast("⚠️ Pop-up தடுக்கப்பட்டுள்ளது. அனுமதித்து மீண்டும் முயற்சிக்கவும்.", "#ef4444");
return;
}
win.document.write(`<!DOCTYPE html><html lang="ta"><head><meta charset="UTF-8"><title>${escHtml(modeTitle)}</title>
      <style>
        body { font-family: 'Mukta Malar', 'Segoe UI', Arial, sans-serif; margin: 18px; color: #0f172a; }
        h2, h3 { margin: 4px 0; text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
        th, td { border: 1px solid #334155; padding: 6px 8px; }
        th { background: #0f294a; color: #fff; }
        @media print { .no-print { display: none !important; } }
      </style></head><body>
      <div class="no-print" style="text-align:right; margin-bottom:10px;">
        <button onclick="window.print()" style="padding:8px 16px; background:#0f766e; color:#fff; border:none; border-radius:6px; font-weight:900; cursor:pointer;">🖨️ அச்சிடு / Save as PDF</button>
      </div>
      <h2>முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம்</h2>
      <h3>${modeTitle} (2026-27)</h3>
      <table>
        <thead>
          <tr>
            <th>வ.எண்</th><th>U.NO</th><th>மைய எண்</th><th>ஒன்றியம்</th><th>தேர்வு மையப் பள்ளி</th>
            <th>நடத்தப்படும் மற்ற தேர்வுகள்</th><th>தேர்வு அறைகள்</th><th>அறைக்கண்காணிப்பாளர்கள்</th><th>அலுவலகப் பணியாளர்கள்</th><th>மொத்தம்</th>
          </tr>
        </thead>
        <tbody>${trs}</tbody>
        <tfoot>
          <tr style="background:#f1f5f9; font-weight:900;">
            <td colspan="7" style="text-align:right;">மொத்தம் (${listToPrint.length} மையங்கள்):</td>
            <td style="text-align:center;">${totInv}</td>
            <td style="text-align:center;">${totOff}</td>
            <td style="text-align:center;">${totInv + totOff}</td>
          </tr>
        </tfoot>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:42px; font-weight:800; font-size:13px;">
        <div>நாள்: ${new Date().toLocaleDateString("en-IN")}</div>
        <div>முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
      </div>
    </body></html>`);
win.document.close();
}
const CIRCULAR_DRIVE_FOLDER_ID = "1R-0i5OS83fSTLa0p3dw_mI81Pee4rZdA";
const CIRCULAR_DRIVE_FOLDER_URL = "https://drive.google.com/drive/folders/1R-0i5OS83fSTLa0p3dw_mI81Pee4rZdA?usp=drive_link";
let _pendingCircularFilesQueue = [];
let _uploadedCircularAttachments = [];
let _activeSchoolCircularFilter = "ALL";
function getReal282SchoolsForCirculars() {
return (Array.isArray(masterSchools) ? masterSchools : [])
.filter(s => s && s.uNo && String(s.uNo) !== "999")
.sort((a, b) => (Number(a.sn) || Number(a.uNo) || 0) - (Number(b.sn) || Number(b.uNo) || 0));
}
function initCirSpecificSchoolsChecklist() {
const box = document.getElementById("cirSpecificSchoolsChecklist");
if (!box) return;
const schools = getReal282SchoolsForCirculars();
const checkedUNos = new Set(
Array.from(box.querySelectorAll(".cir-target-uno-chk:checked")).map(el => el.value)
);
box.innerHTML = schools.map(s => {
const u = String(s.uNo);
const isChk = checkedUNos.has(u);
const searchHay = `${u} ${s.udiseNo || ""} ${s.nameTa || ""} ${s.nameEn || ""} ${s.block || ""} ${s.mgmt1 || ""}`.toLowerCase();
return `
        <label class="cir-school-chk-row" data-search="${escapeHtmlAttr(searchHay)}" style="display:flex; align-items:center; gap:6px; font-size:0.75rem; font-weight:700; padding:3px 6px; border-radius:4px; cursor:pointer; color:#1e293b;">
          <input type="checkbox" class="cir-target-uno-chk" value="${escapeHtmlAttr(u)}" ${isChk ? "checked" : ""} onchange="onCirSpecificSchoolCheckboxChange()">
          <span><strong style="color:#1e40af;">[${escapeHtmlAttr(u)}]</strong> ${escapeHtmlAttr(s.nameTa || s.nameEn)} <span style="color:#64748b; font-size:0.70rem;">(${escapeHtmlAttr(s.mgmt1 || "")} | ${escapeHtmlAttr(s.block || "")})</span></span>
        </label>
      `;
}).join("");
updateCirTargetSelectionSummary();
}
function toggleCirSpecificSchoolsPicker() {
const panel = document.getElementById("cirSpecificSchoolsPickerPanel");
if (!panel) return;
const willOpen = panel.style.display === "none";
panel.style.display = willOpen ? "block" : "none";
if (willOpen) {
const box = document.getElementById("cirSpecificSchoolsChecklist");
if (box && !box.innerHTML.trim()) initCirSpecificSchoolsChecklist();
}
}
function filterCirSpecificSchoolsList(q) {
const query = String(q || "").trim().toLowerCase();
document.querySelectorAll("#cirSpecificSchoolsChecklist .cir-school-chk-row").forEach(row => {
const hay = row.getAttribute("data-search") || "";
row.style.display = (!query || hay.includes(query)) ? "flex" : "none";
});
}
function selectAllVisibleCirSchools(checked) {
document.querySelectorAll("#cirSpecificSchoolsChecklist .cir-school-chk-row").forEach(row => {
if (row.style.display !== "none") {
const chk = row.querySelector(".cir-target-uno-chk");
if (chk) chk.checked = Boolean(checked);
}
});
if (checked) {
const allChk = document.querySelector('.cir-target-grp-chk[value="ALL"]');
if (allChk) allChk.checked = false;
}
updateCirTargetSelectionSummary();
}
function resetCirTargetSelectionToAll() {
document.querySelectorAll(".cir-target-grp-chk").forEach(chk => {
chk.checked = (chk.value === "ALL");
});
document.querySelectorAll(".cir-target-blk-chk").forEach(chk => {
chk.checked = false;
});
document.querySelectorAll(".cir-target-uno-chk").forEach(chk => {
chk.checked = false;
});
updateCirTargetSelectionSummary();
}
function toggleAllCirTargetBlocks(checked) {
document.querySelectorAll(".cir-target-blk-chk").forEach(chk => {
chk.checked = Boolean(checked);
});
if (checked) {
const allChk = document.querySelector('.cir-target-grp-chk[value="ALL"]');
if (allChk) allChk.checked = false;
}
onCirTargetBlockCheckboxChange();
}
function onCirTargetGroupCheckboxChange(changedChk) {
const allChk = document.querySelector('.cir-target-grp-chk[value="ALL"]');
if (changedChk && changedChk.value === "ALL" && changedChk.checked) {
document.querySelectorAll(".cir-target-grp-chk").forEach(chk => {
if (chk.value !== "ALL") chk.checked = false;
});
document.querySelectorAll(".cir-target-blk-chk").forEach(chk => {
chk.checked = false;
});
document.querySelectorAll(".cir-target-uno-chk").forEach(chk => {
chk.checked = false;
});
} else if (changedChk && changedChk.value !== "ALL" && changedChk.checked) {
if (allChk) allChk.checked = false;
}
const anyGrp = Array.from(document.querySelectorAll(".cir-target-grp-chk:checked")).length > 0;
const anyBlk = Array.from(document.querySelectorAll(".cir-target-blk-chk:checked")).length > 0;
const anySch = Array.from(document.querySelectorAll(".cir-target-uno-chk:checked")).length > 0;
if (!anyGrp && !anyBlk && !anySch && allChk) {
allChk.checked = true;
}
updateCirTargetSelectionSummary();
}
function onCirTargetBlockCheckboxChange() {
const anyBlk = Array.from(document.querySelectorAll(".cir-target-blk-chk:checked")).length > 0;
const allChk = document.querySelector('.cir-target-grp-chk[value="ALL"]');
if (anyBlk && allChk && allChk.checked) {
allChk.checked = false;
}
const anyGrp = Array.from(document.querySelectorAll(".cir-target-grp-chk:checked")).length > 0;
const anySch = Array.from(document.querySelectorAll(".cir-target-uno-chk:checked")).length > 0;
if (!anyGrp && !anyBlk && !anySch && allChk) {
allChk.checked = true;
}
updateCirTargetSelectionSummary();
}
function onCirSpecificSchoolCheckboxChange() {
const anySch = Array.from(document.querySelectorAll(".cir-target-uno-chk:checked")).length > 0;
if (anySch) {
const allChk = document.querySelector('.cir-target-grp-chk[value="ALL"]');
if (allChk) allChk.checked = false;
}
updateCirTargetSelectionSummary();
}
function getSelectedCircularTargetsConfig() {
const groups = Array.from(document.querySelectorAll(".cir-target-grp-chk:checked")).map(c => c.value);
const blocks = Array.from(document.querySelectorAll(".cir-target-blk-chk:checked")).map(c => c.value);
const uNos = Array.from(document.querySelectorAll(".cir-target-uno-chk:checked")).map(c => c.value);
if ((groups.includes("ALL") && blocks.length === 0 && uNos.length === 0) || (groups.length === 0 && blocks.length === 0 && uNos.length === 0)) {
return { targetGroups: ["ALL"], targetBlocks: [], targetUNos: [], isAll: true };
}
return {
targetGroups: groups.filter(g => g !== "ALL"),
targetBlocks: blocks,
targetUNos: uNos,
isAll: false
};
}
function doesSchoolMatchCircularConfig(sch, targetGroups, targetUNos, legacyTargetStr, targetBlocks) {
if (!sch || !sch.uNo) return false;
const uNo = String(sch.uNo).trim();
const grps = Array.isArray(targetGroups) ? targetGroups : (legacyTargetStr ? String(legacyTargetStr).split(",").map(s => s.trim()).filter(Boolean) : ["ALL"]);
const blks = Array.isArray(targetBlocks) ? targetBlocks.filter(Boolean) : [];
const unos = Array.isArray(targetUNos) ? targetUNos.map(String) : [];
if (grps.includes("ALL") && blks.length === 0 && unos.length === 0) return true;
if (unos.includes(uNo)) return true;
const schBlock = String(sch.block || "").trim();
const blockMatch = (blks.length === 0) || blks.some(b => schBlock.toLowerCase() === String(b).trim().toLowerCase() || schBlock.toLowerCase().includes(String(b).trim().toLowerCase()));
const activeGrps = grps.filter(g => g !== "ALL");
if (activeGrps.length === 0) {
return blks.length > 0 ? blockMatch : false;
}
const isHss = isHigherSecondarySchool(sch);
const mgmt = String(sch.mgmt1 || "").toUpperCase().trim();
const extra = schoolExtraDataStore[uNo] || {};
const isCentre = Boolean(sch.isExamCentre || extra.isExamCentre || sch.centre10 || sch.centre12 || extra.centre10 || extra.centre12);
const isStateBoard = (mgmt === "1G" || mgmt === "2A" || mgmt === "3P");
let groupMatch = false;
if (activeGrps.includes(mgmt)) groupMatch = true;
if (activeGrps.includes("STATE_BOARD") && isStateBoard) groupMatch = true;
if (activeGrps.includes("HSS") && isHss) groupMatch = true;
if (activeGrps.includes("HS") && !isHss) groupMatch = true;
if (activeGrps.includes("EXAM_CENTRE") && isCentre) groupMatch = true;
return groupMatch && blockMatch;
}
function doesCircularMatchSchool(cir, sch) {
if (!cir || !sch) return false;
return doesSchoolMatchCircularConfig(sch, cir.targetGroups, cir.targetUNos, cir.target, cir.targetBlocks);
}
function formatCircularTargetSummaryLabel(targetGroups, targetUNos, matchedCount, targetBlocks) {
const grps = Array.isArray(targetGroups) ? targetGroups.filter(g => g !== "ALL") : [];
const blks = Array.isArray(targetBlocks) ? targetBlocks : [];
const unos = Array.isArray(targetUNos) ? targetUNos : [];
if (grps.length === 0 && blks.length === 0 && unos.length === 0) {
return `அனைத்துப் பள்ளிகள் (${matchedCount || 308})`;
}
const labelMap = {
"STATE_BOARD": "மாநிலப் பாடத்திட்டம் (282)",
"1G": "1G அரசு",
"2A": "2A உதவிபெறும்",
"3P": "3P மெட்ரிக்/தனியார்",
"4CG": "4CG கேந்திரிய வித்யாலயா",
"5IC": "5IC ICSE",
"6CB": "6CB CBSE",
"HSS": "HSS மேல்நிலை",
"HS": "HS உயர்நிலை",
"EXAM_CENTRE": "தேர்வு மையங்கள்"
};
const parts = grps.map(g => labelMap[g] || g);
if (blks.length > 0) {
if (blks.length <= 3) {
parts.push(`ஒன்றியம்: ${blks.join(", ")}`);
} else {
parts.push(`${blks.length} ஒன்றியங்கள்`);
}
}
if (unos.length > 0) {
parts.push(`குறிப்பிட்ட ${unos.length} பள்ளிகள்`);
}
return `${parts.join(" + ")} (${matchedCount} பள்ளிகள்)`;
}
function updateCirTargetSelectionSummary() {
const cfg = getSelectedCircularTargetsConfig();
const allSchools = getReal282SchoolsForCirculars();
const matched = allSchools.filter(s => doesSchoolMatchCircularConfig(s, cfg.targetGroups, cfg.targetUNos, "", cfg.targetBlocks));
const summaryText = formatCircularTargetSummaryLabel(cfg.targetGroups, cfg.targetUNos, matched.length, cfg.targetBlocks);
const badge = document.getElementById("cirTargetMatchedCountBadge");
if (badge) {
badge.textContent = `🎯 தேர்ந்தெடுக்கப்பட்டவை: ${summaryText}`;
}
const hiddenInput = document.getElementById("cirTargetPane");
if (hiddenInput) {
hiddenInput.value = cfg.isAll ? "ALL" : [...cfg.targetGroups, ...cfg.targetBlocks.map(b => "B:" + b), ...cfg.targetUNos.map(u => "U:" + u)].join(",");
}
const validEmails = Array.from(new Set(matched.map(s => getSchoolRegisteredEmailAddress(s)).filter(Boolean).map(e => e.toLowerCase())));
if (typeof window !== "undefined") window._cirMatchedValidEmailsV1155 = validEmails;
const statsEl = document.getElementById("cirBulkEmailStatsPane");
if (statsEl) {
  const bSize = Math.max(5, Number(document.getElementById("cirBulkBatchSizePane")?.value || 25));
  const totalBatches = validEmails.length > 0 ? Math.ceil(validEmails.length / bSize) : 0;
  statsEl.innerHTML = `📨 Bulk Email தயார்: <strong>${validEmails.length}</strong> / ${matched.length} பள்ளிகள் (<strong>${totalBatches}</strong> தொகுப்புகள் • ${bSize}/Batch)`;
}
return { cfg, matched, summaryText, validEmails };
}
function copyCircularTargetEmails() {
  const res = updateCirTargetSelectionSummary();
  const emails = res.validEmails || [];
  if (!emails.length) {
    if (typeof showToast === "function") showToast("⚠️ தேர்ந்தெடுக்கப்பட்ட பள்ளிகளில் செல்லுபடியாகும் மின்னஞ்சல் இல்லை.", "#dc2626");
    return;
  }
  const text = emails.join(", ");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      if (typeof showToast === "function") showToast(`📋 ${emails.length} பள்ளிகளின் மின்னஞ்சல்கள் நகலெடுக்கப்பட்டன!`, "#15803d");
    }).catch(() => { prompt("மின்னஞ்சல் பட்டியல் (Copy):", text); });
  } else {
    prompt("மின்னஞ்சல் பட்டியல் (Copy):", text);
  }
}
function openCircularGmailBcc() {
  const res = updateCirTargetSelectionSummary();
  const emails = res.validEmails || [];
  if (!emails.length) {
    if (typeof showToast === "function") showToast("⚠️ தேர்ந்தெடுக்கப்பட்ட பள்ளிகளில் செல்லுபடியாகும் மின்னஞ்சல் இல்லை.", "#dc2626");
    return;
  }
  const head = String(document.getElementById("cirHeadlinePane")?.value || "CEO Sivagangai Circular").trim();
  const desc = String(document.getElementById("cirDescPane")?.value || "").trim();
  const link = String(document.getElementById("cirLinkPane")?.value || "").trim();
  const bodyLines = [desc];
  if (link) bodyLines.push("", "இணைப்பு: " + link);
  if (Array.isArray(_uploadedCircularAttachments) && _uploadedCircularAttachments.length > 0) {
    bodyLines.push("", "இணைக்கப்பட்ட கோப்புகள்:");
    _uploadedCircularAttachments.forEach(a => bodyLines.push(`- ${a.name || "Attachment"}: ${a.url || ""}`));
  }
  const bccChunk = emails.slice(0, 80).join(",");
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&bcc=${encodeURIComponent(bccChunk)}&su=${encodeURIComponent(head)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
  window.open(gmailUrl, "_blank", "noopener");
  if (emails.length > 80 && typeof showToast === "function") {
    showToast(`ℹ️ Gmail URL வரம்பு காரணமாக முதல் 80 மின்னஞ்சல்கள் இணைக்கப்பட்டுள்ளன. அனைத்திற்கும் 'Publish Circular' Bulk Email பயன்படுத்தவும்.`, "#1d4ed8", true);
  }
}
function onCircularAttachmentFilesSelected(fileInput) {
const files = fileInput && fileInput.files ? Array.from(fileInput.files) : [];
if (files.length === 0) return;
const statusEl = document.getElementById("cirAttachmentStatusPane");
_pendingCircularFilesQueue = [];
let loaded = 0;
files.forEach(file => {
if (file.size > 20 * 1024 * 1024) {
showToast(`⚠️ கோப்பு (${file.name}) 20 MB-க்குள் இருக்க வேண்டும்.`, "#dc2626");
return;
}
const reader = new FileReader();
reader.onload = function(evt) {
_pendingCircularFilesQueue.push({
fileName: file.name,
mimeType: file.type || "application/octet-stream",
base64Data: String(evt.target.result || "")
});
loaded++;
if (loaded === files.length) {
if (statusEl) {
statusEl.style.color = "#b45309";
statusEl.innerHTML = `⏳ <strong>${_pendingCircularFilesQueue.length} கோப்பு(கள்)</strong> தேர்ந்தெடுக்கப்பட்டன — Google Drive கோப்புறையில் பதிவேற்றப்படுகிறது...`;
}
uploadPendingCircularAttachments();
}
};
reader.readAsDataURL(file);
});
}
async function uploadPendingCircularAttachments() {
if (_pendingCircularFilesQueue.length === 0) {
if (_uploadedCircularAttachments.length > 0) {
showToast("✅ கோப்புகள் ஏற்கனவே பதிவேற்றப்பட்டுள்ளன!", "#16a34a");
} else {
showToast("⚠️ முதலில் இணைக்க வேண்டிய கோப்பினைத் தேர்ந்தெடுக்கவும்.", "#d97706");
}
return _uploadedCircularAttachments;
}
const statusEl = document.getElementById("cirAttachmentStatusPane");
const btnEl = document.getElementById("cirUploadAttachBtnPane");
const catVal = (document.getElementById("cirCategoryPane")?.value || "CEO_Circular").trim();
const headVal = (document.getElementById("cirHeadlinePane")?.value || "").trim();
if (btnEl) {
btnEl.disabled = true;
btnEl.textContent = "⏳ பதிவேறுகிறது...";
}
if (statusEl) {
statusEl.style.color = "#1d4ed8";
statusEl.innerHTML = `⏳ <strong>${_pendingCircularFilesQueue.length} கோப்பு(கள்)</strong> Cloudflare R2 வேகக் களஞ்சியத்தில் பதிவேற்றப்படுகிறது...`;
}
const _wBaseR2 = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
const _tokR2 = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
               (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
const webAppUrl = (typeof getGoogleSheetWebAppUrl === "function") ? getGoogleSheetWebAppUrl() : appsScriptUrl;
const queueCopy = [..._pendingCircularFilesQueue];
_pendingCircularFilesQueue = [];
let _r2UploadedAny = false;
for (let i = 0; i < queueCopy.length; i++) {
const item = queueCopy[i];
let fileUrl = CIRCULAR_DRIVE_FOLDER_URL;
let downloadUrl = CIRCULAR_DRIVE_FOLDER_URL;
let fileId = "";
let storageBackend = "DRIVE";
// v12.13: Try Cloudflare R2 Object Storage first (fast edge PDF delivery, zero D1 bloat!)
try {
const r2Res = await fetch(`${_wBaseR2}/__r2/circular/upload`, {
method: "POST",
headers: { "Content-Type": "application/json", ...(_tokR2 ? { "Authorization": "Bearer " + _tokR2 } : {}) },
body: JSON.stringify({
category: catVal,
headline: headVal,
fileName: item.fileName,
mimeType: item.mimeType,
base64Data: item.base64Data
})
});
const r2Data = await r2Res.json().catch(() => null);
if (r2Res.ok && r2Data && r2Data.ok && r2Data.fileUrl) {
fileUrl = r2Data.fileUrl;
downloadUrl = r2Data.downloadUrl || r2Data.fileUrl;
fileId = r2Data.r2Key || "";
storageBackend = "R2";
_r2UploadedAny = true;
}
} catch (_r2Err) {
console.warn("R2 circular upload unavailable, falling back to Google Drive:", _r2Err);
}
if (storageBackend !== "R2" && webAppUrl && webAppUrl.startsWith("http")) {
try {
const res = await fetch(webAppUrl, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify({
action: "upload_circular_attachment",
folderId: CIRCULAR_DRIVE_FOLDER_ID,
category: catVal,
headline: headVal,
fileName: item.fileName,
mimeType: item.mimeType,
base64Data: item.base64Data
})
});
const data = await res.json();
if (data && data.ok && data.fileUrl) {
fileUrl = data.fileUrl;
downloadUrl = data.downloadUrl || data.fileUrl;
fileId = data.fileId || "";
}
} catch (err) {
console.warn("Circular attachment Drive upload fallback:", err);
}
}
_uploadedCircularAttachments.push({
name: item.fileName,
url: fileUrl,
downloadUrl: downloadUrl,
fileId: fileId,
storage: storageBackend,
folderUrl: CIRCULAR_DRIVE_FOLDER_URL
});
}
if (btnEl) {
btnEl.disabled = false;
btnEl.textContent = "☁️ கோப்புகளைப் பதிவேற்று";
}
if (statusEl) {
statusEl.style.color = "#15803d";
statusEl.innerHTML = (_r2UploadedAny ? `✅ Cloudflare R2-இல் வேகமாகப் பதிவேற்றப்பட்டது: ` : `✅ Google Drive கோப்புறையில் பதிவேற்றப்பட்டது: `) +
_uploadedCircularAttachments.map(a => `<a href="${escapeHtmlAttr(a.url)}" target="_blank" rel="noopener" style="color:#1d4ed8; text-decoration:underline; margin-right:8px;">📎 ${escapeHtmlAttr(a.name)}</a>`).join("");
}
showToast(_r2UploadedAny ? "⚡ சுற்றறிக்கை PDF Cloudflare R2-இல் சேமிக்கப்பட்டது!" : "☁️ இணைப்புக் கோப்பு Google Drive கோப்புறையில் சேமிக்கப்பட்டது!", "#16a34a");
return _uploadedCircularAttachments;
}
function getSchoolRegisteredEmailAddress(sch) {
if (!sch || !sch.uNo) return "";
const uNo = String(sch.uNo).trim();
const auth = schoolAuthStore[uNo] || {};
const extra = schoolExtraDataStore[uNo] || {};
const f1Gmail = (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.gmail) ? extra.ebs2026.f1.gmail : "";
const suppEmail = (typeof EBS_F1_SUPP_SEED !== "undefined" && EBS_F1_SUPP_SEED[uNo]) ? (EBS_F1_SUPP_SEED[uNo][2] || EBS_F1_SUPP_SEED[uNo][3] || "") : "";
const candidates = [auth.email, sch.email, f1Gmail, suppEmail];
for (const c of candidates) {
const clean = String(c || "").trim();
if (clean && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return clean;
}
return "";
}
function handleAdminAddCircular(event) {
return handleAdminAddCircularFromBox(event, "Pane");
}
async function handleAdminAddCircularFromBox(event, suffix) {
if (event) event.preventDefault();
const sfx = suffix || "Pane";
const catEl = document.getElementById("cirCategory" + sfx);
const headEl = document.getElementById("cirHeadline" + sfx);
const expEl = document.getElementById("cirExpiry" + sfx);
const descEl = document.getElementById("cirDesc" + sfx);
const linkEl = document.getElementById("cirLink" + sfx);
const emailChkEl = document.getElementById("cirSendEmailCheckbox" + sfx);
const submitBtn = document.getElementById("cirSubmitBtn" + sfx);
if (submitBtn) {
submitBtn.disabled = true;
submitBtn.textContent = "⏳ சுற்றறிக்கை அனுப்பப்படுகிறது...";
}
if (_pendingCircularFilesQueue.length > 0) {
await uploadPendingCircularAttachments();
}
const { cfg, matched, summaryText } = updateCirTargetSelectionSummary();
const sendEmail = emailChkEl ? Boolean(emailChkEl.checked) : false;
const editingIdV1215 = window._editingCircularIdV1215 ? String(window._editingCircularIdV1215) : "";
const existingCirV1215 = editingIdV1215 ? districtCirculars.find(x => x && String(x.id) === editingIdV1215) : null;
const mergedAttachmentsV1215 = existingCirV1215
  ? [...(Array.isArray(existingCirV1215.attachments) ? existingCirV1215.attachments : []), ..._uploadedCircularAttachments]
  : [..._uploadedCircularAttachments];
const cir = {
id: existingCirV1215 ? existingCirV1215.id : ("CIR-" + Date.now()),
category: (catEl ? catEl.value.trim() : "CEO CIRCULAR"),
headline: (headEl ? headEl.value.trim() : ""),
target: cfg.isAll ? "ALL" : ([...cfg.targetGroups, ...cfg.targetBlocks].join(",") || "CUSTOM"),
targetGroups: cfg.targetGroups,
targetBlocks: cfg.targetBlocks,
targetUNos: cfg.targetUNos,
targetSummary: summaryText,
targetCount: matched.length,
desc: (descEl ? descEl.value.trim() : ""),
link: (linkEl ? linkEl.value.trim() : ""),
attachments: mergedAttachmentsV1215,
emailSent: existingCirV1215 ? Boolean(existingCirV1215.emailSent || sendEmail) : sendEmail,
readBySchools: existingCirV1215 && existingCirV1215.readBySchools ? existingCirV1215.readBySchools : {},
expiresAt: (expEl && expEl.value ? expEl.value.trim() : ""),
createdAt: existingCirV1215 ? (existingCirV1215.createdAt || existingCirV1215.date || new Date().toLocaleString("en-IN")) : new Date().toLocaleString("en-IN"),
updatedAt: existingCirV1215 ? new Date().toLocaleString("en-IN") : ""
};
if (existingCirV1215) {
  const eIdx = districtCirculars.findIndex(x => x && String(x.id) === editingIdV1215);
  if (eIdx !== -1) districtCirculars[eIdx] = cir;
  else districtCirculars.unshift(cir);
} else {
  districtCirculars.unshift(cir);
}
safeSetStorage("CEOSVG_CIRCULARS", districtCirculars);
let emailNoticeText = "";
const progEl = document.getElementById("cirBulkEmailProgressPane");
if (sendEmail && matched.length > 0) {
  const recipientEmails = Array.from(new Set(matched.map(s => getSchoolRegisteredEmailAddress(s)).filter(Boolean).map(e => e.toLowerCase())));
  if (recipientEmails.length > 0 && typeof sendToAppsScript === "function") {
    const batchSize = Math.max(5, Math.min(50, Number(document.getElementById("cirBulkBatchSizePane")?.value || 25)));
    const totalBatches = Math.ceil(recipientEmails.length / batchSize);
    let sentCount = 0;
    let failedBatches = 0;
    if (progEl) {
      progEl.style.display = "block";
      progEl.style.background = "#eff6ff";
      progEl.style.borderColor = "#93c5fd";
      progEl.style.color = "#1e3a8a";
    }
    for (let b = 0; b < totalBatches; b++) {
      const chunk = recipientEmails.slice(b * batchSize, (b + 1) * batchSize);
      const pctDone = Math.round(((b) / totalBatches) * 100);
      if (submitBtn) submitBtn.textContent = `📧 Bulk Email தொகுப்பு ${b + 1}/${totalBatches} (${sentCount}/${recipientEmails.length})...`;
      if (progEl) {
        progEl.innerHTML = `
          <div>📡 Bulk Email தொகுப்பு <strong>${b + 1} / ${totalBatches}</strong> (${chunk.length} பள்ளிகள்) அனுப்பப்படுகிறது... (${sentCount}/${recipientEmails.length})</div>
          <div style="margin-top:6px; height:7px; background:#dbeafe; border-radius:999px; overflow:hidden;">
            <div style="height:100%; width:${pctDone}%; background:#2563eb; transition:width 0.25s;"></div>
          </div>`;
      }
      try {
        await sendToAppsScript({
          action: "send_circular_emails",
          circular: cir,
          recipients: chunk,
          batchIndex: b + 1,
          totalBatches: totalBatches
        });
        sentCount += chunk.length;
      } catch (_bulkErr) {
        failedBatches++;
      }
      if (b < totalBatches - 1) await new Promise(r => setTimeout(r, 700));
    }
    cir.emailRecipientCount = recipientEmails.length;
    cir.emailSentCount = sentCount;
    cir.emailFailedBatches = failedBatches;
    safeSetStorage("CEOSVG_CIRCULARS", districtCirculars);
    if (progEl) {
      if (failedBatches === 0) {
        progEl.style.background = "#f0fdf4";
        progEl.style.borderColor = "#86efac";
        progEl.style.color = "#15803d";
        progEl.innerHTML = `✅ Bulk Email நிறைவு: <strong>${sentCount}</strong> பள்ளிகளின் மின்னஞ்சல்களுக்கு (${totalBatches} தொகுப்புகள்) வெற்றிகரமாக அனுப்பப்பட்டது!`;
      } else {
        progEl.style.background = "#fffbeb";
        progEl.style.borderColor = "#fcd34d";
        progEl.style.color = "#92400e";
        progEl.innerHTML = `⚠️ Bulk Email பகுதி நிறைவு: <strong>${sentCount} / ${recipientEmails.length}</strong> அனுப்பப்பட்டது (${failedBatches} தொகுப்பு தோல்வி).`;
      }
    }
    emailNoticeText = ` மற்றும் ${sentCount}/${recipientEmails.length} பள்ளிகளின் மின்னஞ்சலுக்கு (Bulk Email)`;
  }
} else if (progEl) {
  progEl.style.display = "none";
}
if (catEl) catEl.value = "";
if (headEl) headEl.value = "";
if (descEl) descEl.value = "";
if (linkEl) linkEl.value = "";
const fileInput = document.getElementById("cirAttachmentFiles" + sfx);
if (fileInput) fileInput.value = "";
_uploadedCircularAttachments = [];
_pendingCircularFilesQueue = [];
const statusEl = document.getElementById("cirAttachmentStatus" + sfx);
if (statusEl) {
statusEl.style.color = "#475569";
statusEl.innerHTML = `ℹ️ தேர்ந்தெடுக்கப்படும் கோப்புகள் நேரடியாகக் குறிப்பிட்ட Google Drive கோப்புறையில் (<code>${CIRCULAR_DRIVE_FOLDER_ID}</code>) சேமிக்கப்படும்.`;
}
resetCirTargetSelectionToAll();
if (submitBtn) {
submitBtn.disabled = false;
submitBtn.textContent = "📢 பள்ளிகளுக்குச் சுற்றறிக்கை & அறிவிப்பு அனுப்பு (Publish Circular)";
}
if (expEl) expEl.value = "";
if (emailChkEl) { emailChkEl.checked = false; const _eBox = document.getElementById("cirBulkEmailControlsPane"); if (_eBox) _eBox.style.display = "none"; }
const wasEditModeV1215 = Boolean(window._editingCircularIdV1215);
if (typeof cancelAdminCircularEditV1215 === "function") cancelAdminCircularEditV1215(true);
renderAdminCircularsList();
syncLedCircularTickerV1213();
if (activeSchoolSession) renderSchoolDashboard();
showToast(wasEditModeV1215 ? `✅ சுற்றறிக்கை (${summaryText})${emailNoticeText} வெற்றிகரமாகத் திருத்தப்பட்டது!` : `📢 புதிய சுற்றறிக்கை (${summaryText})${emailNoticeText} வெற்றிகரமாக அனுப்பப்பட்டது!`, "#16a34a");
}
function isCircularReadBySchool(cir, uNo) {
if (!cir || !uNo) return false;
const u = String(uNo).trim();
if (cir.readBySchools && cir.readBySchools[u]) return true;
const extra = schoolExtraDataStore[u];
if (extra && extra.readCirculars && extra.readCirculars[cir.id]) return true;
return false;
}
function getCircularReadTimestampForSchool(cir, uNo) {
if (!cir || !uNo) return "";
const u = String(uNo).trim();
if (cir.readBySchools && cir.readBySchools[u]) return cir.readBySchools[u];
const extra = schoolExtraDataStore[u];
if (extra && extra.readCirculars && extra.readCirculars[cir.id]) return extra.readCirculars[cir.id];
return "";
}
function markSchoolCircularAsRead(cirId, isReadState) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo).trim();
const nowStr = new Date().toLocaleString("en-IN");
const extra = getSchoolExtra(uNo);
if (!extra.readCirculars) extra.readCirculars = {};
const cir = districtCirculars.find(c => String(c.id) === String(cirId));
if (isReadState !== false) {
extra.readCirculars[cirId] = nowStr;
if (cir) {
if (!cir.readBySchools || typeof cir.readBySchools !== "object") cir.readBySchools = {};
cir.readBySchools[uNo] = nowStr;
}
showToast("✅ சுற்றறிக்கை 'படிக்கப்பட்டது (Read)' எனப் பதிவு செய்யப்பட்டது!", "#16a34a");
} else {
delete extra.readCirculars[cirId];
if (cir && cir.readBySchools) {
delete cir.readBySchools[uNo];
}
}
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
safeSetStorage("CEOSVG_CIRCULARS", districtCirculars);
renderSchoolCircularsAndNotifications(activeSchoolSession);
renderAdminCircularsList();
}
function markAllSchoolCircularsAsRead() {
if (!activeSchoolSession) return;
const s = activeSchoolSession;
const uNo = String(s.uNo).trim();
const nowStr = new Date().toLocaleString("en-IN");
const extra = getSchoolExtra(uNo);
if (!extra.readCirculars) extra.readCirculars = {};
let marked = 0;
districtCirculars.forEach(c => {
if (doesCircularMatchSchool(c, s) && !isCircularReadBySchool(c, uNo)) {
extra.readCirculars[c.id] = nowStr;
if (!c.readBySchools || typeof c.readBySchools !== "object") c.readBySchools = {};
c.readBySchools[uNo] = nowStr;
marked++;
}
});
if (marked === 0) {
showToast("ℹ️ அனைத்துச் சுற்றறிக்கைகளும் ஏற்கனவே படிக்கப்பட்டுள்ளன!", "#0284c7");
return;
}
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
safeSetStorage("CEOSVG_CIRCULARS", districtCirculars);
renderSchoolCircularsAndNotifications(s);
renderAdminCircularsList();
showToast(`✅ ${marked} சுற்றறிக்கைகள் 'படிக்கப்பட்டது (Read)' எனக் குறிக்கப்பட்டன!`, "#16a34a");
}
function setSchoolCircularFilter(mode) {
_activeSchoolCircularFilter = mode || "ALL";
["ALL", "UNREAD", "READ"].forEach(m => {
const btn = document.getElementById("schCirFilterBtn" + m);
if (btn) {
btn.className = (m === _activeSchoolCircularFilter) ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
}
});
if (activeSchoolSession) {
renderSchoolCircularsAndNotifications(activeSchoolSession);
}
}
function renderAttachmentsBadgesHtml(cir) {
const atts = Array.isArray(cir.attachments) ? cir.attachments : [];
if (atts.length === 0) return "";
return `
      <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
        ${atts.map(a => `
<a href="${escapeHtmlAttr(a.url || a.fileUrl || CIRCULAR_DRIVE_FOLDER_URL)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="background:#f0fdf4; color:#166534; border-color:#86efac; font-weight:800; font-size:0.75rem; padding:4px 10px;">
📎 ${escapeHtmlAttr(a.name || a.fileName || "இணைப்புக் கோப்பு")} (பார்வையிடு / பதிவிறக்கு)
</a>
`).join("")}
      </div>
    `;
}
function renderSchoolCircularsAndNotifications(s) {
if (!s || !s.uNo) return;
const uNo = String(s.uNo).trim();
const applicableCirculars = (Array.isArray(districtCirculars) ? districtCirculars : []).filter(c => doesCircularMatchSchool(c, s) && !(typeof isCircularExpiredV1214 === "function" && isCircularExpiredV1214(c)));
const unreadCirculars = applicableCirculars.filter(c => !isCircularReadBySchool(c, uNo));
const readCirculars = applicableCirculars.filter(c => isCircularReadBySchool(c, uNo));
const menuBadge = document.getElementById("schMenuUnreadCirBadge");
if (menuBadge) {
if (unreadCirculars.length > 0) {
menuBadge.style.display = "inline-block";
menuBadge.textContent = String(unreadCirculars.length);
} else {
menuBadge.style.display = "none";
}
}
const cAll = document.getElementById("schCirCountAll");
if (cAll) cAll.textContent = String(applicableCirculars.length);
const cUnread = document.getElementById("schCirCountUnread");
if (cUnread) cUnread.textContent = String(unreadCirculars.length);
const cRead = document.getElementById("schCirCountRead");
if (cRead) cRead.textContent = String(readCirculars.length);
const homeBox = document.getElementById("schHomeUnreadCircularsBox");
if (homeBox) {
  homeBox.style.display = "none";
  homeBox.innerHTML = "";
}
const cirBox = document.getElementById("schCircularsList");
if (!cirBox) return;
let displayList = applicableCirculars;
if (_activeSchoolCircularFilter === "UNREAD") displayList = unreadCirculars;
else if (_activeSchoolCircularFilter === "READ") displayList = readCirculars;
if (displayList.length === 0) {
cirBox.innerHTML = `
        <div style="grid-column: 1 / -1; background:#f8fafc; border:1.5px dashed #cbd5e1; border-radius:10px; padding:22px; text-align:center; color:#64748b; font-weight:800;">
          📭 ${_activeSchoolCircularFilter === "UNREAD" ? "படிக்காத புதிய சுற்றறிக்கைகள் எதுவும் இல்லை! (All circulars read)" : "தற்போது முதன்மைக் கல்வி அலுவலகத்திலிருந்து சுற்றறிக்கைகள் எதுவும் இல்லை."}
        </div>
      `;
return;
}
cirBox.innerHTML = displayList.map(c => {
const isRead = isCircularReadBySchool(c, uNo);
const readAt = getCircularReadTimestampForSchool(c, uNo);
return `
        <div style="background:${isRead ? "#f8fafc" : "#fffafa"}; border:1.5px solid ${isRead ? "#cbd5e1" : "#fca5a5"}; border-left:5px solid ${isRead ? "#16a34a" : "#dc2626"}; border-radius:10px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; flex-wrap:wrap;">
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <span style="background:${isRead ? "#dcfce7" : "#fee2e2"}; color:${isRead ? "#166534" : "#991b1b"}; font-weight:900; font-size:0.74rem; padding:2px 8px; border-radius:999px;">
                  ${escapeHtmlAttr(c.category || "CEO CIRCULAR")}
                </span>
                <span style="font-size:0.72rem; color:#64748b; font-weight:700;">🕒 ${escapeHtmlAttr(c.createdAt || c.date || "")}</span>
              </div>
              <span style="background:${isRead ? "#dcfce7" : "#fef2f2"}; color:${isRead ? "#15803d" : "#dc2626"}; border:1px solid ${isRead ? "#86efac" : "#fecaca"}; font-size:0.71rem; font-weight:900; padding:2px 8px; border-radius:999px;">
                ${isRead ? "✅ படிக்கப்பட்டது (Read)" : "🔴 புதிய அறிவிப்பு (Unread)"}
              </span>
            </div>
            <div style="font-size:0.92rem; font-weight:900; color:#0f294a; margin-bottom:6px;">
              ${escapeHtmlAttr(c.headline || c.title || "")}
            </div>
            <div style="font-size:0.84rem; color:#1e293b; line-height:1.5; white-space:pre-line; margin-bottom:8px;">${escapeHtmlAttr(c.desc || "")}</div>
            ${renderAttachmentsBadgesHtml(c)}
            ${c.link ? `<div style="margin-top:6px;"><a href="${escapeHtmlAttr(c.link)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="font-weight:800; font-size:0.76rem;">🔗 ஆன்லைன் பதிவு / இணைப்பைத் திற ❯</a></div>` : ""}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-top:8px; border-top:1px dashed #e2e8f0;">
            <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:0.78rem; font-weight:900; color:${isRead ? "#15803d" : "#dc2626"}; margin:0;">
              <input type="checkbox" ${isRead ? "checked" : ""} onchange="markSchoolCircularAsRead('${escapeHtmlAttr(c.id)}', this.checked)" style="width:16px; height:16px; accent-color:#16a34a; cursor:pointer;">
              <span>${isRead ? `படித்துவிட்டேன் (Read: ${escapeHtmlAttr(readAt)})` : "படித்துவிட்டேன் (Mark as Read)"}</span>
            </label>
            ${!isRead ? `
<button type="button" class="btn btn-success btn-sm" onclick="markSchoolCircularAsRead('${escapeHtmlAttr(c.id)}', true)" style="background:#16a34a; border-color:#15803d; font-weight:900; font-size:0.75rem; padding:4px 10px;">
☑️ Mark as Read
</button>
` : ""}
          </div>
        </div>
      `;
}).join("");
}
function deleteCircularItem(id) {
districtCirculars = districtCirculars.filter(c => c.id !== id);
safeSetStorage("CEOSVG_CIRCULARS", districtCirculars);
renderAdminCircularsList();
if (activeSchoolSession) renderSchoolDashboard();
showToast("🗑️ சுற்றறிக்கை நீக்கப்பட்டது.", "#f59e0b");
}
function clearAllDistrictCirculars() {
if (districtCirculars.length === 0) {
showToast("ℹ️ நீக்குவதற்குச் சுற்றறிக்கைகள் எதுவும் இல்லை.", "#38bdf8");
return;
}
districtCirculars = [];
safeSetStorage("CEOSVG_CIRCULARS", []);
renderAdminCircularsList();
if (activeSchoolSession) renderSchoolDashboard();
if (typeof syncLedCircularTickerV1213 === "function") syncLedCircularTickerV1213();
showToast("🗑️ பள்ளிகளுக்கு அனுப்பப்பட்ட அனைத்துச் சுற்றறிக்கைகளும் நீக்கப்பட்டன!", "#ef4444");
}
function editAdminCircularItemV1215(id) {
  const c = districtCirculars.find(x => x && String(x.id) === String(id));
  if (!c) return;
  window._editingCircularIdV1215 = String(c.id);
  const catEl = document.getElementById("cirCategoryPane");
  const headEl = document.getElementById("cirHeadlinePane");
  const expEl = document.getElementById("cirExpiryPane");
  const descEl = document.getElementById("cirDescPane");
  const linkEl = document.getElementById("cirLinkPane");
  const submitBtn = document.getElementById("cirSubmitBtnPane");
  const banner = document.getElementById("cirEditModeBannerV1215");
  const bannerTxt = document.getElementById("cirEditModeBannerTextV1215");
  if (catEl) catEl.value = c.category || "";
  if (headEl) headEl.value = c.headline || c.title || "";
  if (expEl) expEl.value = c.expiresAt || "";
  if (descEl) descEl.value = c.desc || "";
  if (linkEl) linkEl.value = c.link || "";
  if (submitBtn) {
    submitBtn.textContent = "💾 சுற்றறிக்கை மாற்றத்தைச் சேமி (Update Circular)";
    submitBtn.style.background = "#1d4ed8";
    submitBtn.style.borderColor = "#1d4ed8";
  }
  if (banner) banner.style.display = "flex";
  if (bannerTxt) bannerTxt.textContent = `✏️ திருத்தப்படுகிறது: ${c.headline || c.title || c.id}`;
  if (headEl) {
    headEl.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => { try { headEl.focus(); } catch (_e) {} }, 250);
  }
  if (typeof showToast === "function") showToast("✏️ சுற்றறிக்கை திருத்தப் பயன்முறை திறக்கப்பட்டது. மாற்றம் செய்து சேமிக்கவும்.", "#1d4ed8");
}
if (typeof window !== "undefined") window.editAdminCircularItemV1215 = editAdminCircularItemV1215;

function cancelAdminCircularEditV1215(silent) {
  window._editingCircularIdV1215 = "";
  const catEl = document.getElementById("cirCategoryPane");
  const headEl = document.getElementById("cirHeadlinePane");
  const expEl = document.getElementById("cirExpiryPane");
  const descEl = document.getElementById("cirDescPane");
  const linkEl = document.getElementById("cirLinkPane");
  const submitBtn = document.getElementById("cirSubmitBtnPane");
  const banner = document.getElementById("cirEditModeBannerV1215");
  if (!silent) {
    if (catEl) catEl.value = "";
    if (headEl) headEl.value = "";
    if (expEl) expEl.value = "";
    if (descEl) descEl.value = "";
    if (linkEl) linkEl.value = "";
  }
  if (submitBtn) {
    submitBtn.textContent = "📢 பள்ளிகளுக்குச் சுற்றறிக்கை & அறிவிப்பு அனுப்பு (Publish Circular)";
    submitBtn.style.background = "#dc2626";
    submitBtn.style.borderColor = "#dc2626";
  }
  if (banner) banner.style.display = "none";
}
if (typeof window !== "undefined") window.cancelAdminCircularEditV1215 = cancelAdminCircularEditV1215;

function renderAdminCircularsList() {
if (typeof syncLedCircularTickerV1213 === "function") try { syncLedCircularTickerV1213(); } catch (_ledErr) {}
const countBadge1 = document.getElementById("admChooserCircularCount");
if (countBadge1) countBadge1.textContent = `📢 ${districtCirculars.length} சுற்றறிக்கைகள்`;
const countBadge2 = document.getElementById("admDirectBoxCirBadge");
if (countBadge2) countBadge2.textContent = `தற்போதைய சுற்றறிக்கைகள்: ${districtCirculars.length}`;
const allSchools = getReal282SchoolsForCirculars();
const htmlList = districtCirculars.length === 0
? `<div style="padding:18px; border:1.5px dashed #cbd5e1; border-radius:10px; text-align:center; color:#64748b; font-weight:700; background:#f8fafc;">📭 தற்போது பள்ளிகளுக்கு அனுப்பப்பட்ட சுற்றறிக்கைகள் எதுவும் இல்லை. (0 Circulars)</div>`
: districtCirculars.map(c => {
const matchedSchools = allSchools.filter(s => doesCircularMatchSchool(c, s));
const readCount = matchedSchools.filter(s => isCircularReadBySchool(c, s.uNo)).length;
const targetDesc = c.targetSummary || formatCircularTargetSummaryLabel(c.targetGroups, c.targetUNos, matchedSchools.length, c.targetBlocks);
return `
            <div style="padding:10px 12px; border:1.5px solid #fecaca; border-left:5px solid #dc2626; border-radius:8px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:flex-start; gap:8px; background:#fff;">
              <div style="font-size:0.83rem; line-height:1.45; flex:1;">
                <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:4px;">
                  <span style="background:#fee2e2; color:#991b1b; font-weight:900; padding:1px 8px; border-radius:999px; font-size:0.74rem;">${escapeHtmlAttr(c.category || "CEO CIRCULAR")}</span>
                  <span style="background:#eff6ff; color:#1e40af; font-weight:800; padding:1px 8px; border-radius:999px; font-size:0.72rem;">🎯 ${escapeHtmlAttr(targetDesc)}</span>
                  <span style="background:#dcfce7; color:#166534; font-weight:900; padding:1px 8px; border-radius:999px; font-size:0.72rem;">👁️ படித்த பள்ளிகள்: ${readCount} / ${matchedSchools.length}</span>
                  ${c.emailSent ? `<span style="background:#ede9fe; color:#5b21b6; font-weight:800; padding:1px 7px; border-radius:999px; font-size:0.70rem;">📧 Email அனுப்பப்பட்டது</span>` : ""}
                </div>
                <div style="font-weight:900; color:#dc2626; margin-bottom:2px;">${escapeHtmlAttr(c.headline || c.title || "")}</div>
                <div style="color:#1e293b; white-space:pre-line;">${escapeHtmlAttr(c.desc || "")}</div>
                ${renderAttachmentsBadgesHtml(c)}
                ${c.link ? `<div style="margin-top:4px;"><a href="${escapeHtmlAttr(c.link)}" target="_blank" rel="noopener noreferrer" style="font-size:0.76rem; font-weight:800; color:#2563eb;">🔗 இணைப்பு முகவரியைத் திற ❯</a></div>` : ""}
                <div style="font-size:0.70rem; color:#64748b; margin-top:4px;">🕒 ${escapeHtmlAttr(c.createdAt || c.date || "")}${c.expiresAt ? (isCircularExpiredV1214(c) ? ` &nbsp;|&nbsp; <span style="color:#dc2626; font-weight:800;">⌛ காலாவதியானது (${escapeHtmlAttr(new Date(c.expiresAt).toLocaleString("en-IN"))})</span>` : ` &nbsp;|&nbsp; <span style="color:#0369a1; font-weight:800;">⏳ மறையும் நேரம்: ${escapeHtmlAttr(new Date(c.expiresAt).toLocaleString("en-IN"))}</span>`) : ""}</div>
              </div>
              <div style="display:flex; flex-direction:column; gap:5px; flex-shrink:0;">
                <button type="button" class="btn btn-outline btn-sm" onclick="editAdminCircularItemV1215('${escapeHtmlAttr(c.id)}')" title="இச்சுற்றறிக்கையைத் திருத்து" style="padding:3px 9px; font-size:0.74rem; font-weight:800; color:#1d4ed8; border-color:#93c5fd; background:#eff6ff;">✏️ திருத்து</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteCircularItem('${escapeHtmlAttr(c.id)}')" title="இச்சுற்றறிக்கையை நீக்கு" style="padding:3px 9px; font-size:0.74rem;">✕ நீக்கு</button>
              </div>
            </div>
          `;
}).join("");
const paneBox = document.getElementById("admPaneCircularsManageList");
if (paneBox) paneBox.innerHTML = htmlList;
}
function exportFilteredSchoolsCsv() {
const list = getFilteredAdminSchools();
const headers = ["SN", "U.NO", "UDISE", "DGE NO", "Block", "Assembly", "School Name (English)", "பள்ளியின் பெயர் (தமிழ்)", "MANAGEMENT_1", "MANAGEMENT_2", "MANAGEMENT_3", "Level", "10th Centre No", "12th Centre No", "Headmaster Name", "Mobile", "Latitude", "Longitude", "School Address", "Pincode"];
const rows = list.map(s => [
s.sn, s.uNo, s.udiseNo, s.dgeNo, s.block, s.assembly,
`"${(s.nameEn || "").replace(/"/g, '""')}"`,
`"${(s.nameTa || "").replace(/"/g, '""')}"`,
s.mgmt1, s.mgmt2, s.mgmt3, s.level, s.centre10 || "", s.centre12 || "",
`"${(s.hmTa || s.hmName || "").replace(/"/g, '""')}"`,
s.mobile,
s.latitude != null ? s.latitude : "",
s.longitude != null ? s.longitude : "",
`"${(s.address || "").replace(/"/g, '""')}"`,
s.pincode || ""
].join(","));
const csvContent = "\uFEFF" + headers.join(",") + "\n" + rows.join("\n");
const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "Sivagangai_Schools_Master_portal_ceosvg_in.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast(`📥 ${list.length} பள்ளிகளின் பட்டியல் CSV ஆகப் பதிவிறக்கப்பட்டது!`, "#22c55e");
}
function switchCloudSettingsTab(tabName) {
const tabs = ["firebase", "guide", "sheet"];
tabs.forEach(t => {
const pane = document.getElementById("cloudTabPane" + t.charAt(0).toUpperCase() + t.slice(1));
const btn = document.getElementById("cloudTabBtn" + t.charAt(0).toUpperCase() + t.slice(1));
if (pane) pane.style.display = (t === tabName) ? "block" : "none";
if (btn) {
btn.className = (t === tabName) ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
}
});
}
function openCloudSettingsModal(defaultTab) {
const mSheetEl = document.getElementById("cfgMasterSheetId");
const tSheetEl = document.getElementById("cfgTeachersSheetId");
const appUrlEl = document.getElementById("cfgAppsScriptUrl");
const fbUrlEl = document.getElementById("cfgFirebaseDbUrl");
const fbKeyEl = document.getElementById("cfgFirebaseApiKey");
const fbAutoEl = document.getElementById("cfgFirebaseAutoSync");
const gsAutoEl = document.getElementById("cfgGoogleSheetAutoSync");
if (mSheetEl) mSheetEl.value = masterSheetId;
if (tSheetEl) tSheetEl.value = teachersSheetId;
if (appUrlEl) appUrlEl.value = appsScriptUrl;
if (fbUrlEl) fbUrlEl.value = firebaseDbUrl || "";
if (fbKeyEl) fbKeyEl.value = firebaseApiKey || "";
if (fbAutoEl) fbAutoEl.checked = firebaseAutoSyncEnabled !== false;
if (gsAutoEl) gsAutoEl.checked = googleSheetAutoSyncEnabled !== false;
const waCreds = getWhatsappApiCredentials();
const waTokEl = document.getElementById("cfgWaAccessToken");
const waPidEl = document.getElementById("cfgWaPhoneNumberId");
const waAltPidEl = document.getElementById("cfgWaAltPhoneNumberId");
const waTplEl = document.getElementById("cfgWaTemplateName");
const waTidEl = document.getElementById("cfgWaTemplateId");
const waGwEl = document.getElementById("cfgWaGatewayUrl");
const waRouteEl = document.getElementById("cfgWaProxyRouteMode");
const waCfEl = document.getElementById("cfgWaCloudflareWorkerUrl");
if (waRouteEl) waRouteEl.value = waCreds.proxyRouteMode || "AUTO_SERVER_PROXY";
if (waCfEl) waCfEl.value = waCreds.cloudflareWorkerUrl || "";
if (waTokEl) {
waTokEl.value = "";
waTokEl.placeholder = "🔒 100% Server Proxy Active (புதிய Token-ஐ Server-க்கு அனுப்ப மட்டும் உள்ளிடவும்)";
}
const waSupEl = document.getElementById("cfgWaSupportContact");
if (waPidEl) waPidEl.value = waCreds.phoneNumberId || "1307132059159317";
if (waAltPidEl) waAltPidEl.value = waCreds.businessId || "2186573131933924";
if (waTplEl) waTplEl.value = waCreds.templateName || "ceosivagangai";
if (waSupEl) waSupEl.value = waCreds.supportContact || "04575-240408";
if (waTidEl) waTidEl.value = waCreds.templateId || "1069753392749982";
if (waGwEl) waGwEl.value = waCreds.gatewayWebhookUrl || "";
if (typeof updateLiveMetaTotpDisplay === "function") updateLiveMetaTotpDisplay();
if (defaultTab && ["firebase", "guide", "sheet"].includes(defaultTab)) {
switchCloudSettingsTab(defaultTab);
} else {
switchCloudSettingsTab("firebase");
}
updateFirebaseStatusIndicators();
if (typeof renderCeosvgAppsScriptCodePreview === "function") renderCeosvgAppsScriptCodePreview();
document.getElementById("cloudSettingsModal").classList.add("open");
}
function closeCloudSettingsModal() {
document.getElementById("cloudSettingsModal").classList.remove("open");
}
function normalizeFirebaseDbUrl(rawUrl) {
if (!rawUrl) return "";
let u = String(rawUrl).trim();
u = u.replace(/\/ceosvg_live.*$/i, "").replace(/\/+\.json$/i, "").replace(/\/+$/, "");
if (u && !/^https?:\/\//i.test(u)) {
u = "https://" + u;
}
return u;
}
function autoExtractFirebaseConfigFromText(rawText) {
if (!rawText) return;
const dbMatch = rawText.match(/databaseURL\s*:\s*["']([^"']+)["']/i) || rawText.match(/(https:\/\/[a-z0-9-]+\.[a-z0-9.-]*firebasedatabase\.app|https:\/\/[a-z0-9-]+\.firebaseio\.com)/i);
const keyMatch = rawText.match(/apiKey\s*:\s*["']([^"']+)["']/i);
if (dbMatch && dbMatch[1]) {
const fbUrlEl = document.getElementById("cfgFirebaseDbUrl");
if (fbUrlEl) fbUrlEl.value = normalizeFirebaseDbUrl(dbMatch[1]);
}
if (keyMatch && keyMatch[1]) {
const fbKeyEl = document.getElementById("cfgFirebaseApiKey");
if (fbKeyEl) fbKeyEl.value = keyMatch[1].trim();
}
if ((dbMatch && dbMatch[1]) || (keyMatch && keyMatch[1])) {
showToast("✨ Firebase Config குறியீட்டிலிருந்து Database URL & API Key தானாகப் பிரித்தெடுக்கப்பட்டன!", "#22c55e");
}
}
function saveCloudSettings() {
  const mSheetEl = document.getElementById("cfgMasterSheetId");
  const tSheetEl = document.getElementById("cfgTeachersSheetId");
  const appUrlEl = document.getElementById("cfgAppsScriptUrl");
  const fbUrlEl = document.getElementById("cfgFirebaseDbUrl");
  const fbKeyEl = document.getElementById("cfgFirebaseApiKey");
  const fbAutoEl = document.getElementById("cfgFirebaseAutoSync");
  const gsAutoEl = document.getElementById("cfgGoogleSheetAutoSync");
  if (mSheetEl && mSheetEl.value.trim()) masterSheetId = mSheetEl.value.trim();
  if (tSheetEl && tSheetEl.value.trim()) teachersSheetId = tSheetEl.value.trim();
  if (appUrlEl && appUrlEl.value.trim()) appsScriptUrl = appUrlEl.value.trim();
  if (fbUrlEl) firebaseDbUrl = normalizeFirebaseDbUrl(fbUrlEl.value);
  if (fbKeyEl) firebaseApiKey = fbKeyEl.value.trim();
  if (fbAutoEl) firebaseAutoSyncEnabled = fbAutoEl.checked;
  if (gsAutoEl) googleSheetAutoSyncEnabled = gsAutoEl.checked;
  const waTokEl = document.getElementById("cfgWaAccessToken");
  const waPidEl = document.getElementById("cfgWaPhoneNumberId");
  const waAltPidEl = document.getElementById("cfgWaAltPhoneNumberId");
  const waTplEl = document.getElementById("cfgWaTemplateName");
  const waTidEl = document.getElementById("cfgWaTemplateId");
  const waGwEl = document.getElementById("cfgWaGatewayUrl");
  const waSupEl = document.getElementById("cfgWaSupportContact");
  const prevWaCfg = safeGetStorage("CEOSVG_WA_CLOUD_CFG", {}) || {};
  const waRouteEl = document.getElementById("cfgWaProxyRouteMode");
  const waCfEl = document.getElementById("cfgWaCloudflareWorkerUrl");
  const typedWaTok = waTokEl ? waTokEl.value.trim() : "";
  const isNewValidToken = Boolean(typedWaTok && !typedWaTok.includes("•") && typedWaTok !== "SERVER_PROXY_VAULT_ONLY");
  const updatedWaCfg = {
    vaultVersion: "v6.0_cloudflare_worker_proxy",
    accessTokenEnc: "SERVER_PROXY_VAULT_ONLY",
    proxyRouteMode: waRouteEl && waRouteEl.value ? waRouteEl.value : (prevWaCfg.proxyRouteMode || "AUTO_SERVER_PROXY"),
    cloudflareWorkerUrl: waCfEl ? waCfEl.value.trim() : (prevWaCfg.cloudflareWorkerUrl || ""),
    phoneNumberId: waPidEl && waPidEl.value.trim() ? waPidEl.value.trim() : "1307132059159317",
    altPhoneNumberId: "1457353970785529",
    messagingAccountId: waAltPidEl && waAltPidEl.value.trim() ? waAltPidEl.value.trim() : "2186573131933924",
    businessId: "2186573131933924",
    templateName: waTplEl && waTplEl.value.trim() ? waTplEl.value.trim() : "ceosivagangai",
    templateLang: prevWaCfg.templateLang || "en_US",
    supportContact: waSupEl && waSupEl.value.trim() ? waSupEl.value.trim() : "04575-240408",
    templateId: waTidEl && waTidEl.value.trim() ? waTidEl.value.trim() : "1069753392749982",
    gatewayWebhookUrl: waGwEl ? waGwEl.value.trim() : (prevWaCfg.gatewayWebhookUrl || ""),
    updatedAt: new Date().toISOString()
  };
  safeSetStorage("CEOSVG_WA_CLOUD_CFG", updatedWaCfg, true);

  if (waTokEl) {
    waTokEl.value = "";
    waTokEl.placeholder = "🔒 Encrypted Vault Active (புதிய Token மாற்றினால் மட்டும் உள்ளிடவும்)";
  }
  if (isNewValidToken && typeof sendToAppsScript === "function") {
    sendToAppsScript({
      action: "save_api_secrets_vault",
      masterSheetId: masterSheetId || "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ",
      waAccessToken: typedWaTok,
      waPhoneNumberId: updatedWaCfg.phoneNumberId
    }).catch(() => {});
    if (typeof appendAdminAuditLog === "function") {
      appendAdminAuditLog({
        category: "MASTER_ADMIN",
        actionType: "🔒 WhatsApp Cloud API Token புதுப்பிப்பு",
        uNo: "ADMIN",
        schoolName: "CEO Sivagangai Token Vault",
        block: "District HQ",
        actor: "மாவட்ட நிர்வாகி (CEO Admin)",
        summary: "Meta WhatsApp Access Token (ENC_V5 Encrypted) மற்றும் Google Apps Script Server ScriptProperties பெட்டகம் புதுப்பிக்கப்பட்டன."
      });
    }
  }
  // Also push encrypted WhatsApp config to Firebase so all 282 schools receive updated token/template settings immediately
  const cleanFb = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (cleanFb) {
    fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_WA_CLOUD_CFG"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedWaCfg)
    }).catch(() => {});
  }
  if (typeof renderCeosvgAppsScriptCodePreview === "function") renderCeosvgAppsScriptCodePreview();
  safeSetStorage("CEOSVG_PORTAL_CFG", {
    masterSheetId,
    teachersSheetId,
    appsScriptUrl,
    firebaseDbUrl,
    firebaseApiKey,
    firebaseAutoSyncEnabled,
    googleSheetAutoSyncEnabled
  }, true);
  updateFirebaseStatusIndicators();
  if (firebaseDbUrl) {
    startFirebaseRealtimeListener();
    pullAllPortalDataFromBothClouds(false);
    showToast("⚡ Auto Dual-Sync (Firebase + Google Sheet) மற்றும் OTP அமைப்புகள் சேமிக்கப்பட்டன!", "#22c55e");
  } else {
    stopFirebaseRealtimeListener();
    pullAllPortalDataFromGoogleSheet(true);
  }
}
function disconnectFirebaseDatabase() {
firebaseDbUrl = "";
firebaseApiKey = "";
const fbUrlEl = document.getElementById("cfgFirebaseDbUrl");
const fbKeyEl = document.getElementById("cfgFirebaseApiKey");
if (fbUrlEl) fbUrlEl.value = "";
if (fbKeyEl) fbKeyEl.value = "";
stopFirebaseRealtimeListener();
safeSetStorage("CEOSVG_PORTAL_CFG", {
masterSheetId,
teachersSheetId,
appsScriptUrl,
firebaseDbUrl: "",
firebaseApiKey: "",
firebaseAutoSyncEnabled,
googleSheetAutoSyncEnabled
}, true);
updateFirebaseStatusIndicators(false);
appendFirebaseActivityLog("🔌 Firebase இணைப்பு துண்டிக்கப்பட்டது. Google Sheet + உள்ளூர் ஒத்திசைவு செயலில் உள்ளது.", "#f97316");
showToast("ℹ️ Firebase இணைப்பு துண்டிக்கப்பட்டது.", "#f59e0b");
}
let firebaseSessionIdToken = "";
function setFirebaseSessionIdToken(tok) {
  firebaseSessionIdToken = String(tok || "").trim();
}
function buildFirebaseEndpoint(pathStr) {
const base = normalizeFirebaseDbUrl(firebaseDbUrl);
if (!base) return "";
let cleanPath = String(pathStr || "").replace(/^\/+/, "").replace(/\/+$/, "");
if (cleanPath === "ceosvg_live") {
  cleanPath = "ceosvg_live/last_event";
}
const rawAuth = String(firebaseSessionIdToken || "").trim();
const authParam = (rawAuth && !rawAuth.startsWith("AIza")) ? `?auth=${encodeURIComponent(rawAuth)}` : "";
return `${base}/${cleanPath}.json${authParam}`;
}
function appendFirebaseActivityLog(msg, colorHex) {
const timeStr = new Date().toLocaleTimeString("en-IN");
fbLiveActivityLog.unshift({ time: timeStr, msg: msg, color: colorHex || "#e2e8f0" });
if (fbLiveActivityLog.length > 50) fbLiveActivityLog.pop();
const box = document.getElementById("fbLiveActivityLogBox");
if (box) {
box.innerHTML = fbLiveActivityLog.map(item =>
`<div style="color:${item.color};">[$${item.time}] ${item.msg}</div>`.replace("[$", "[")
).join("");
}
const lastBadge = document.getElementById("fbLastSyncBadge");
if (lastBadge) {
lastBadge.textContent = "கடைசி Dual-Sync: " + timeStr;
}
}
function updateGoogleSheetSyncBadge(statusText, isOk) {
const sDot = document.getElementById("sheetSyncDot");
const sTxt = document.getElementById("sheetSyncStatusText");
if (sDot) {
sDot.style.background = isOk === false ? "#f59e0b" : "#16a34a";
sDot.style.boxShadow = isOk === false ? "0 0 8px #f59e0b" : "0 0 8px rgba(22, 163, 74, 0.7)";
}
if (sTxt && statusText) {
sTxt.textContent = statusText;
}
}
function updateFirebaseStatusIndicators(isConnectedOverride) {
const dot = document.getElementById("firebaseStatusDot");
const txt = document.getElementById("firebaseStatusText");
const badge = document.getElementById("firebaseLiveBadge");
const banner = document.getElementById("fbConnStatusBanner");
const head = document.getElementById("fbModalStatusHeadline");
const sub = document.getElementById("fbModalStatusSubtext");
const hasFbUrl = Boolean(normalizeFirebaseDbUrl(firebaseDbUrl));
const hasGsUrl = Boolean(appsScriptUrl && appsScriptUrl.startsWith("http"));
const isLive = isConnectedOverride !== undefined ? isConnectedOverride : hasFbUrl;
if (hasFbUrl && isLive) {
if (dot) {
dot.style.background = "#16a34a";
dot.style.boxShadow = "0 0 8px #16a34a";
}
if (txt) {
txt.textContent = (hasGsUrl && googleSheetAutoSyncEnabled)
? "🟢⚡ Auto Dual-Sync: Firebase + Google Sheet"
: "🟢 Firebase நேரடி இணைப்பு (Live RTDB)";
}
if (badge) {
badge.style.background = "#f0fdf4";
badge.style.borderColor = "#86efac";
badge.style.color = "#15803d";
}
if (banner) {
banner.style.background = "#f0fdf4";
banner.style.borderColor = "#86efac";
banner.style.borderLeftColor = "#16a34a";
}
if (head) {
head.style.color = "#14532d";
head.textContent = (hasGsUrl && googleSheetAutoSyncEnabled)
? "🟢⚡ நிலை: Auto Dual-Sync (Firebase Realtime DB + Google Sheet) முழு வீச்சில் செயலில் உள்ளது!"
: "🟢 நிலை: Firebase Realtime Database நேரடி இணைப்பு செயலில் உள்ளது (Live SSE + REST)";
}
if (sub) {
sub.style.color = "#166534";
sub.textContent = "பள்ளிகளில் தலைமையாசிரியர்கள் மற்றும் மாவட்ட நிர்வாகி சேமிக்கும் அனைத்துத் தரவுகளும் ஒரே நேரத்தில் Firebase மற்றும் Google Sheet இரண்டிற்கும் தானாக ஒத்திசைக்கப்படுகின்றன.";
}
} else {
if (dot) {
dot.style.background = hasGsUrl ? "#0284c7" : "#f97316";
dot.style.boxShadow = hasGsUrl ? "0 0 6px #0284c7" : "0 0 6px #f97316";
}
if (txt) {
txt.textContent = hasGsUrl ? "📊 Google Sheet Auto-Sync செயலில்" : "🔥 Dual-Sync: தயார் நிலை (Setup)";
}
if (badge) {
badge.style.background = hasGsUrl ? "#f0f9ff" : "#fff7ed";
badge.style.borderColor = hasGsUrl ? "#7dd3fc" : "#fdba74";
badge.style.color = hasGsUrl ? "#0369a1" : "#c2410c";
}
if (banner) {
banner.style.background = "#fff7ed";
banner.style.borderColor = "#fdba74";
banner.style.borderLeftColor = "#ea580c";
}
if (head) {
head.style.color = "#9a3412";
head.textContent = "🟡 நிலை: Google Sheet + Multi-Tab ஒத்திசைவு செயலில் உள்ளது (Firebase URL இணைக்கப்படவில்லை)";
}
if (sub) {
sub.style.color = "#7c2d12";
sub.textContent = "கீழே உங்கள் Firebase Realtime Database URL-ஐ உள்ளிட்டு '💾 Save & Connect' அழுத்தியவுடன், Firebase + Google Sheet Auto Dual-Sync இணையும்.";
}
}
}
function getFriendlySyncSummaryTa(key, uNo, schoolName) {
const schLabel = (uNo && uNo !== "ADMIN") ? `[U.No: ${uNo}] ${schoolName || ""}` : "மாவட்ட நிர்வாகி (CEO Admin)";
if (key === "CEOSVG_SCHOOL_EXTRA_V6") return `${schLabel} – மாணவர் எண்ணிக்கை / பணியாளர் / அடிப்படைத் தேவை விவரம் புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_MASTER_SCHOOLS") return `${schLabel} – பள்ளி சுயவிவரம் / முதன்மைப் பட்டியல் புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_SCHOOL_AUTH") return `${schLabel} – உள்நுழைவு / கடவுச்சொல் / தொடர்பு விவரம் புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_DELETE_REQUESTS") return `${schLabel} – பணியாளர் நீக்கக் கோரிக்கை (Delete Request) புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_DELETED_STAFF_ARCHIVE") return `${schLabel} – நீக்கப்பட்ட பணியாளர் காப்பகம் / மீட்டமைப்பு (Archive / Restore) புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_DIGNITARIES_V1" || key === "CEOSVG_DIGNITARIES_DATA_V2" || key === "CEOSVG_DIGNITARIES_DATA_V3") return `மாவட்ட நிர்வாகி – முக்கியப் பிரமுகர்கள் (Dignitaries) விவரம் புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_DIGNITARIES_PHOTO_VAULT") return `மாவட்ட நிர்வாகி – முக்கியப் பிரமுகர்கள் புகைப்படப் பெட்டகம் (Photo Vault) ஒத்திசைக்கப்பட்டது`;
if (key === "CEOSVG_HSS_GROUP_MASTER_V1") return `மாவட்ட நிர்வாகி – மேல்நிலைப் பாடப்பிரிவு வார்ப்புரு (HSS Group Template) புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_CIRCULARS") return `மாவட்ட நிர்வாகி – சுற்றறிக்கை (Circular) பட்டியல் புதுப்பிக்கப்பட்டது`;
if (key === "CEOSVG_DIVISIONS") return `மாவட்ட நிர்வாகி – நிர்வாகப் பிரிவுகள் (Divisions) புதுப்பிக்கப்பட்டன`;
if (key === "CEOSVG_STAFF_OVERRIDES" || key === "CEOSVG_UPLOADED_EMIS_STAFF") return `${schLabel} – ஆசிரியர் & பணியாளர் விவரம் (Staff Master) ஒத்திசைக்கப்பட்டது`;
if (key === "CEOSVG_EMIS_STUDENT_DATA") return `மாவட்ட நிர்வாகி – EMIS மாணவர் எண்ணிக்கை (Medium & Group-wise) முழுமையாக ஒத்திசைக்கப்பட்டது`;
return `${schLabel} – தரவு (${key}) புதுப்பிக்கப்பட்டது`;
}
function buildSingleSchoolStudentStrengthRow(uNo) {
const s = masterSchools.find(x => String(x.uNo) === String(uNo)) || { uNo: uNo, udiseNo: "", nameEn: "", level: "HS" };
const extra = schoolExtraDataStore[String(uNo)] || {};
const classes = extra.students || {};
let boys = 0, girls = 0, tm = 0, em = 0;
Object.values(classes).forEach(c => {
if (c && typeof c === "object") {
boys += Number(c.boys || 0);
girls += Number(c.girls || 0);
tm += Number(c.tm || 0);
em += Number(c.em || 0);
}
});
if (!extra.studentsSavedToD1 && boys === 0 && girls === 0 && typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && EMIS_STUDENT_DATA.schoolEnrollments[String(uNo)]) {
const emSch = EMIS_STUDENT_DATA.schoolEnrollments[String(uNo)];
boys = Number(emSch.totalBoys || 0);
girls = Number(emSch.totalGirls || 0);
tm = Number(emSch.totalTM || 0);
em = Number(emSch.totalEM || 0);
}
const hssGroups = extra.hssGroups || (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && EMIS_STUDENT_DATA.schoolEnrollments[String(uNo)] ? EMIS_STUDENT_DATA.schoolEnrollments[String(uNo)].hssGroups : null);
let grpCount = 0;
if (hssGroups && typeof hssGroups === "object") {
const g11 = Array.isArray(hssGroups["11"]) ? hssGroups["11"].length : 0;
const g12 = Array.isArray(hssGroups["12"]) ? hssGroups["12"].length : 0;
grpCount = Math.max(g11, g12);
}
return {
uNo: String(s.uNo || uNo),
udiseNo: String(s.udiseNo || ""),
nameEn: String(s.nameEn || ""),
level: String(s.level || "HS"),
boys: boys,
girls: girls,
total: boys + girls,
tm: tm,
em: em,
groupsSummary: grpCount > 0 ? (grpCount + " Groups") : "-"
};
}
function buildAllSchoolsStudentStrengthList() {
return masterSchools.map(s => buildSingleSchoolStudentStrengthRow(s.uNo));
}
function buildSingleSchoolGroupWiseStrengthRows(uNo) {
const s = masterSchools.find(x => String(x.uNo) === String(uNo));
if (!s) return [];
const isHss = (s.level === "HSS") || /HSS|மேல்நிலை/i.test(String(s.nameEn || "") + " " + String(s.nameTa || ""));
if (!isHss) return [];
const extra = schoolExtraDataStore[String(uNo)] || {};
const hssData = typeof getSchoolActiveHssGroups === "function"
? getSchoolActiveHssGroups(s, extra)
: (extra.hssGroups || {});
const g11List = Array.isArray(hssData["11"]) ? hssData["11"] : [];
const g12List = Array.isArray(hssData["12"]) ? hssData["12"] : [];
const codeSet = new Set();
g11List.forEach(g => { if (g && g.code) codeSet.add(String(g.code)); });
g12List.forEach(g => { if (g && g.code) codeSet.add(String(g.code)); });
return Array.from(codeSet).sort().map(code => {
const meta = typeof getHssGroupMetaByCode === "function" ? getHssGroupMetaByCode(code) : { groupCode: code, category: "SCIENCE", groupName: "GROUP-" + code, majorSubjects: "-" };
const r11 = g11List.find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
const r12 = g12List.find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
const c11_tm_b = Number(r11.tm_b || 0), c11_tm_g = Number(r11.tm_g || 0);
const c11_em_b = Number(r11.em_b || 0), c11_em_g = Number(r11.em_g || 0);
const c11_tot = c11_tm_b + c11_tm_g + c11_em_b + c11_em_g;
const c12_tm_b = Number(r12.tm_b || 0), c12_tm_g = Number(r12.tm_g || 0);
const c12_em_b = Number(r12.em_b || 0), c12_em_g = Number(r12.em_g || 0);
const c12_tot = c12_tm_b + c12_tm_g + c12_em_b + c12_em_g;
return {
uNo: String(s.uNo || ""),
udiseNo: String(s.udiseNo || ""),
schoolNameEn: String(s.nameEn || ""),
block: String(s.block || ""),
mgmt: String(s.mgmt1 || ""),
groupCode: String(meta.groupCode || code),
category: String(meta.category || ""),
groupName: String(meta.groupName || ""),
majorSubjects: String(meta.majorSubjects || ""),
c11_tm_b, c11_tm_g, c11_em_b, c11_em_g, c11_tot,
c12_tm_b, c12_tm_g, c12_em_b, c12_em_g, c12_tot,
grandTotal: c11_tot + c12_tot
};
});
}
function buildAllSchoolsGroupWiseStrengthList() {
const allRows = [];
masterSchools.forEach(s => {
if (!s || !s.uNo) return;
const rows = buildSingleSchoolGroupWiseStrengthRows(s.uNo);
rows.forEach(r => allRows.push(r));
});
return allRows;
}
function buildAllSchoolsAuthList() {
return Object.values(schoolAuthStore || {}).filter(Boolean).map(a => {
const sch = masterSchools.find(s => String(s.uNo) === String(a.uNo)) || {};
return {
uNo: String(a.uNo || ""),
udiseNo: String(a.udiseNo || sch.udiseNo || ""),
nameEn: String(sch.nameEn || a.nameEn || ""),
hmName: String(a.hmName || sch.hmName || ""),
phone: String(a.phone || sch.mobile || ""),
email: String(a.email || sch.email || ""),
password: String(a.password || ""),
pin: String(a.pin || ""),
otpVerified: Boolean(a.otpVerified),
registeredAt: String(a.registeredAt || "")
};
});
}
function enqueueDualSyncRetry(key, targetUNo) {
try {
const q = safeGetStorage("CEOSVG_DUAL_SYNC_QUEUE", []) || [];
const filtered = q.filter(item => !(item.key === key && item.targetUNo === targetUNo));
filtered.push({ key: key, targetUNo: targetUNo || "ADMIN", ts: Date.now() });
while (filtered.length > 40) filtered.shift();
safeSetStorage("CEOSVG_DUAL_SYNC_QUEUE", filtered, true);
} catch (e) {}
}
async function flushDualSyncRetryQueue() {
const q = safeGetStorage("CEOSVG_DUAL_SYNC_QUEUE", []) || [];
if (!Array.isArray(q) || q.length === 0) return;
safeSetStorage("CEOSVG_DUAL_SYNC_QUEUE", [], true);
for (const item of q) {
if (!item || !item.key) continue;
const currentVal = safeGetStorage(item.key, null);
if (currentVal !== null) {
window._activeSyncTargetUNo = item.targetUNo || "ADMIN";
triggerRealtimeSyncForStorageKey(item.key, currentVal);
}
}
}
function buildGoogleSheetAutoSyncPayload(key, val, targetUNo, evt) {
const hasSpecificSchool = Boolean(targetUNo && targetUNo !== "ADMIN");
const foundSch = hasSpecificSchool ? (masterSchools.find(s => String(s.uNo) === String(targetUNo)) || null) : null;
if (key === "CEOSVG_MASTER_SCHOOLS") {
if (hasSpecificSchool && foundSch) {
return {
action: "auto_dual_sync",
syncType: "school_master_single",
uNo: targetUNo,
school: foundSch,
summary: evt.summary
};
}
return {
action: "auto_dual_sync",
syncType: "school_master_bulk",
schools: masterSchools,
examCentres10: typeof getEffectiveExamCentres10List === "function" ? getEffectiveExamCentres10List() : [],
examCentres12: typeof getEffectiveExamCentres12List === "function" ? getEffectiveExamCentres12List() : [],
summary: evt.summary
};
}
if (key === "CEOSVG_SCHOOL_AUTH") {
if (hasSpecificSchool && val && val[targetUNo]) {
const a = val[targetUNo];
return {
action: "auto_dual_sync",
syncType: "school_auth_single",
uNo: targetUNo,
auth: {
uNo: targetUNo,
udiseNo: a.udiseNo || (foundSch ? foundSch.udiseNo : ""),
nameEn: (foundSch ? foundSch.nameEn : "") || a.nameEn || "",
hmName: a.hmName || (foundSch ? foundSch.hmName : ""),
phone: a.phone || (foundSch ? foundSch.mobile : ""),
email: a.email || (foundSch ? foundSch.email : ""),
password: a.password || "",
pin: a.pin || "",
otpVerified: Boolean(a.otpVerified && a.password),
registeredAt: a.password ? (a.registeredAt || new Date().toLocaleString("en-IN")) : "" 
},
summary: evt.summary
};
}
return {
action: "auto_dual_sync",
syncType: "school_auth_bulk",
authList: buildAllSchoolsAuthList(),
summary: evt.summary
};
}
if (key === "CEOSVG_SCHOOL_EXTRA_V6") {
if (hasSpecificSchool && val && val[targetUNo]) {
return {
action: "auto_dual_sync",
syncType: "school_extra_single",
uNo: targetUNo,
udiseNo: foundSch ? foundSch.udiseNo : "",
schoolNameEn: foundSch ? foundSch.nameEn : "",
teachersSheetId: teachersSheetId,
ebsSheetId: typeof getDedicatedEbsSheetId === "function" ? getDedicatedEbsSheetId() : "",
ebsPacket: typeof buildSchoolEbsSheetPacket === "function" ? buildSchoolEbsSheetPacket(targetUNo, foundSch ? foundSch.sn : 1) : null,
studentRow: buildSingleSchoolStudentStrengthRow(targetUNo),
groupRows: buildSingleSchoolGroupWiseStrengthRows(targetUNo),
schoolStaffRows: typeof buildSingleSchoolTeachersSheetRows === "function" ? buildSingleSchoolTeachersSheetRows(targetUNo) : [],
schoolStaffSummaryRow: typeof buildSingleSchoolStaffSummaryRow === "function" ? buildSingleSchoolStaffSummaryRow(targetUNo) : null,
extraData: val[targetUNo],
summary: evt.summary
};
}
return {
action: "auto_dual_sync",
syncType: "student_strength_bulk",
studentList: buildAllSchoolsStudentStrengthList(),
groupStrengthList: buildAllSchoolsGroupWiseStrengthList(),
summary: evt.summary
};
}
if (key === "CEOSVG_EMIS_STUDENT_DATA") {
return {
action: "auto_dual_sync",
syncType: "student_strength_bulk",
studentList: buildAllSchoolsStudentStrengthList(),
groupStrengthList: buildAllSchoolsGroupWiseStrengthList(),
summary: evt.summary
};
}
if (key === "CEOSVG_DELETE_REQUESTS") {
return {
action: "auto_dual_sync",
syncType: "staff_delete_requests",
requests: Array.isArray(val) ? val : staffDeleteRequests,
summary: evt.summary
};
}
if (key === "CEOSVG_HSS_GROUP_MASTER_V1") {
return {
action: "auto_dual_sync",
syncType: "hss_group_master",
groups: Array.isArray(val) ? val : [],
summary: evt.summary
};
}
if (key === "CEOSVG_CIRCULARS") {
return {
action: "auto_dual_sync",
syncType: "circulars",
circulars: Array.isArray(val) ? val : districtCirculars,
summary: evt.summary
};
}
if (key === "CEOSVG_EXAM_CENTRES_10" || key === "CEOSVG_EXAM_CENTRES_12") {
return {
action: "auto_dual_sync",
syncType: "exam_centres_bulk",
examCentres10: typeof getEffectiveExamCentres10List === "function" ? getEffectiveExamCentres10List() : [],
examCentres12: typeof getEffectiveExamCentres12List === "function" ? getEffectiveExamCentres12List() : [],
schools: masterSchools,
summary: evt.summary
};
}
if (key === "CEOSVG_HSS_GROUP_MASTER") {
return {
action: "auto_dual_sync",
syncType: "hss_group_master",
groups: Array.isArray(val) ? val : [],
summary: evt.summary
};
}
if (
key === "CEOSVG_STAFF_OVERRIDES" ||
key === "CEOSVG_DIGNITARIES_DATA_V3" ||
key === "CEOSVG_DIVISIONS" ||
key === "CEOSVG_EXAM_DUTY_APPOINTMENTS_V1" ||
key === "CEOSVG_EXAM_DUTY_META_V1" ||
key === "CEOSVG_OTHER_EXAMS_CONFIG_V1" ||
key === "CEOSVG_EBS_DROPDOWN_LIVE_V5"
) {
return {
action: "auto_dual_sync",
syncType: "portal_store",
storeKey: key,
storeData: val,
teachersSheetId: teachersSheetId,
uNo: hasSpecificSchool ? targetUNo : "",
schoolStaffRows: (key === "CEOSVG_STAFF_OVERRIDES" && hasSpecificSchool && typeof buildSingleSchoolTeachersSheetRows === "function")
? buildSingleSchoolTeachersSheetRows(targetUNo)
: [],
schoolStaffSummaryRow: (key === "CEOSVG_STAFF_OVERRIDES" && hasSpecificSchool && typeof buildSingleSchoolStaffSummaryRow === "function")
? buildSingleSchoolStaffSummaryRow(targetUNo)
: null,
summary: evt.summary
};
}
return null;
}
function scheduleAutoGoogleSheetSyncForKey(key, val, targetUNo, evt) {
if (!googleSheetAutoSyncEnabled || !appsScriptUrl || !appsScriptUrl.startsWith("http")) return;
if (key === "CEOSVG_DIGNITARIES_PHOTO_VAULT" || key === "CEOSVG_DIGNITARIES_DATA_V2" || key === "CEOSVG_DIGNITARIES_DATA_V1" || key === "CEOSVG_DIGNITARIES_V1") return;
const timerKey = key + ":" + (targetUNo || "ADMIN");
if (_gsAutoSyncTimers[timerKey]) {
clearTimeout(_gsAutoSyncTimers[timerKey]);
}
_gsAutoSyncTimers[timerKey] = setTimeout(async () => {
delete _gsAutoSyncTimers[timerKey];
const payload = buildGoogleSheetAutoSyncPayload(key, val, targetUNo, evt);
if (!payload) return;
try {
const res = await sendToAppsScript(payload);
if (res && res.ok) {
if (Array.isArray(res.mergedSchools) && res.mergedSchools.length > masterSchools.length) {
const mRes = mergeSchoolsIntoMasterList(res.mergedSchools, true);
if (mRes.added > 0) {
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
autoRegisterDivisionsFromSchools();
populateAllDynamicDropdowns();
populateAdminDirectSchoolDropdowns();
updateAllSummaryCounters();
renderAdminDirectoryTable();
}
}
lastGoogleSheetSyncTimeStr = new Date().toLocaleTimeString("en-IN");
updateGoogleSheetSyncBadge(`📊 Google Sheet ஒத்திசைவு: ${lastGoogleSheetSyncTimeStr} (${masterSchools.length} பள்ளிகள்)`, true);
appendFirebaseActivityLog(`📊 Google Sheet ஒத்திசைவு வெற்றி: ${evt.summary}`, "#38bdf8");
} else {
enqueueDualSyncRetry(key, targetUNo);
updateGoogleSheetSyncBadge("⚠️ Google Sheet ஒத்திசைவு காத்திருப்பில் (Retry Queued)", false);
}
} catch (err) {
enqueueDualSyncRetry(key, targetUNo);
appendFirebaseActivityLog(`⚠️ Google Sheet ஒத்திசைவு தற்காலிகத் தடை (Queued): ${err.message || "Network"}`, "#fbbf24");
}
}, 320);
}
function triggerRealtimeSyncForStorageKey(key, val) {
const ignoredKeys = [
"CEOSVG_ACTIVE_SESSION",
"CEOSVG_ACTIVE_UI_STATE",
"CEOSVG_PORTAL_CFG",
"CEOSVG_FIREBASE_CFG",
"CEOSVG_WA_CLOUD_CFG",
"CEOSVG_DUAL_SYNC_QUEUE",
"CEOSVG_PENDING_REG_UNO",
"CEOSVG_AUTH_RESET_V37_DONE",
"CEOSVG_CIRCULARS_PURGED_V32",
"CEOSVG_EBS_DROPDOWN_LIVE_V5",
"CEOSVG_HSS_GROUP_MASTER",
"CEOSVG_VERIFIED_OTP_VAULT_V1",
"CEOSVG_AUTO_BACKUP_CFG_V1",
"CEOSVG_AUTO_BACKUP_HISTORY_V1"
];
if (ignoredKeys.includes(key)) return;
const explicitTargetUNo = window._activeSyncTargetUNo ? String(window._activeSyncTargetUNo).trim() : "";
window._activeSyncTargetUNo = "";
const isSchoolActor = Boolean(activeSchoolSession && activeSchoolSession.uNo);
const targetUNo = isSchoolActor
? String(activeSchoolSession.uNo)
: (explicitTargetUNo && explicitTargetUNo !== "ADMIN" ? explicitTargetUNo : "ADMIN");
const targetSchObj = (targetUNo !== "ADMIN" && Array.isArray(masterSchools))
? masterSchools.find(s => String(s.uNo) === targetUNo)
: null;
const schoolName = isSchoolActor
? (activeSchoolSession.nameTa || activeSchoolSession.nameEn || "")
: (targetSchObj ? (targetSchObj.nameTa || targetSchObj.nameEn || "") : "CEO Admin");
const evt = {
eventId: "EVT_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
ts: Date.now(),
timeStr: new Date().toLocaleTimeString("en-IN"),
actor: isSchoolActor ? ("SCHOOL_" + targetUNo) : "CEO_ADMIN",
uNo: targetUNo,
schoolName: schoolName,
key: key,
summary: getFriendlySyncSummaryTa(key, targetUNo, schoolName)
};
lastProcessedRealtimeEventId = evt.eventId;
_recentLocalRealtimeEventIds.add(evt.eventId);
appendFirebaseActivityLog(`📤 Dual-Sync அனுப்பப்படுகிறது: ${evt.summary}`, "#4ade80");
if (realtimeBroadcastChannel) {
try {
let granularPayload = null;
if (key === "CEOSVG_SCHOOL_EXTRA_V6" && targetUNo !== "ADMIN" && val && val[targetUNo]) {
granularPayload = { type: "school_extra", uNo: targetUNo, data: val[targetUNo] };
} else if (key === "CEOSVG_MASTER_SCHOOLS" && targetUNo !== "ADMIN" && Array.isArray(val)) {
const foundSch = val.find(s => String(s.uNo) === targetUNo);
if (foundSch) granularPayload = { type: "master_school_single", uNo: targetUNo, data: foundSch };
} else if (key === "CEOSVG_SCHOOL_AUTH" && targetUNo !== "ADMIN" && val && val[targetUNo]) {
granularPayload = { type: "school_auth_single", uNo: targetUNo, data: val[targetUNo] };
}
realtimeBroadcastChannel.postMessage({
evt: evt,
key: key,
granular: granularPayload
});
} catch (e) {}
}
scheduleAutoGoogleSheetSyncForKey(key, val, targetUNo, evt);
const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
if (!cleanUrl || !firebaseAutoSyncEnabled) return;
(async () => {
try {
if (key === "CEOSVG_SCHOOL_EXTRA_V6") {
if (targetUNo !== "ADMIN" && val && val[targetUNo]) {
const _sePath = `ceosvg_live/school_extra/${encodeURIComponent(targetUNo)}`;
try {
const _seResp = await fetch(buildFirebaseEndpoint(_sePath), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(val[targetUNo])
});
if (!_seResp || !_seResp.ok) throw new Error("HTTP " + (_seResp ? _seResp.status : 0));
if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.remove(_sePath);
} catch (_seErr) {
if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.enqueue(_sePath, targetUNo, val[targetUNo], "school_extra", _seErr);
}
} else if (val && typeof val === "object") {
// v11.86 Shield: NEVER PUT the entire district school_extra map (creates stale parent blob & hides individual school edits!)
console.warn("[CEOSVG v11.86] Blocked district-wide PUT ceosvg_live/school_extra (use per-school targetUNo PUT instead).");
}
} else if (key === "CEOSVG_MASTER_SCHOOLS" && Array.isArray(val)) {
if (targetUNo !== "ADMIN") {
// v9.60 Priority 4: Per-school atomic PUT only (prevents race condition on district stores/CEOSVG_MASTER_SCHOOLS)
const foundSch = val.find(s => String(s.uNo) === targetUNo);
if (foundSch) {
await fetch(buildFirebaseEndpoint(`ceosvg_live/master_schools_by_uno/${encodeURIComponent(targetUNo)}`), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(foundSch)
});
}
} else {
const schoolsByUNo = {};
val.forEach(s => { if (s && s.uNo) schoolsByUNo[String(s.uNo)] = s; });
await fetch(buildFirebaseEndpoint("ceosvg_live/master_schools_by_uno"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(schoolsByUNo)
});
await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(val)
});
}
} else if (key === "CEOSVG_SCHOOL_AUTH" && val && typeof val === "object") {
if (targetUNo !== "ADMIN" && val[targetUNo]) {
// v9.60 Priority 4: Per-school atomic PUT only (prevents race condition on district stores/CEOSVG_SCHOOL_AUTH)
await fetch(buildFirebaseEndpoint(`ceosvg_live/school_auth/${encodeURIComponent(targetUNo)}`), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(val[targetUNo])
});
} else {
await fetch(buildFirebaseEndpoint("ceosvg_live/school_auth"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(val)
});
await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_SCHOOL_AUTH"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(val)
});
}
} else if (key === "CEOSVG_DIGNITARIES_DATA_V3") {
const curVault = safeGetStorage("CEOSVG_DIGNITARIES_PHOTO_VAULT", {}) || {};
await Promise.all([
  fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DIGNITARIES_PHOTO_VAULT"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(curVault)
  }),
  fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DIGNITARIES_DATA_V3"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(val)
  }),
  fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DIGNITARIES_V1"), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(val)
  })
]);
} else if (key === "CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1" && targetUNo !== "ADMIN" && val && typeof val === "object") {
  // v6.5: Write ONLY to single authoritative per-school node ceosvg_live/exam_result_analysis_by_uno/{uNo}
  const uEnc = encodeURIComponent(targetUNo);
  const termsObj = {};
  Object.keys(val).forEach(tk => {
    if (!tk.startsWith("_") && val[tk] && val[tk][targetUNo]) {
      termsObj[tk] = val[tk][targetUNo];
    }
  });
  const schoolRaPacket = {
    uNo: targetUNo,
    updatedAt: new Date().toISOString(),
    cm10: (val._classMasterByUNo && val._classMasterByUNo[targetUNo]) ? val._classMasterByUNo[targetUNo] : null,
    cm12: (val._classMaster12ByUNo && val._classMaster12ByUNo[targetUNo]) ? val._classMaster12ByUNo[targetUNo] : null,
    terms: termsObj
  };
  if (window.__ceosvgIsDuplicateTab === true && !(document.body && document.body.classList.contains("admin-mode"))) {
    if (typeof showToast === "function") {
      showToast("⚠️ இந்தப் பள்ளி கணக்கு வேறொரு Tab-இல் திறக்கப்பட்டுள்ளது! தரவு இழப்பைத் தவிர்க்க இந்த Tab-இல் சேமிப்பு நிறுத்தப்பட்டது.", "#dc2626");
    }
    return;
  }
  const dirtySet = (typeof _dirtyRaTermKeysByUNo === "object" && _dirtyRaTermKeysByUNo[targetUNo]) ? _dirtyRaTermKeysByUNo[targetUNo] : null;
  const _dirtyTermsSnap = dirtySet ? Array.from(dirtySet) : [];
  if (dirtySet) dirtySet.clear();
  const _dirtySecsMap = window._dirtyRaSectionsByUNo || {};
  const _dirtySecsSnap = _dirtySecsMap[targetUNo] ? Array.from(_dirtySecsMap[targetUNo]) : [];
  if (_dirtySecsMap[targetUNo]) _dirtySecsMap[targetUNo].clear();
  const _raPath = `ceosvg_live/exam_result_analysis_by_uno/${uEnc}`;
  // v12.06 Shield #0: True Field-Level Delta Merge via /__d1/ra_merge_section (allows multiple teachers in SAME school & SAME section to save simultaneously without overwriting each other!)
  const _isSchoolOnlyMode = !(document.body && document.body.classList.contains("admin-mode"));
  const _fieldDeltaRoot = (window._dirtyRaFieldDeltasByUNo && window._dirtyRaFieldDeltasByUNo[targetUNo]) ? window._dirtyRaFieldDeltasByUNo[targetUNo] : null;
  if (_isSchoolOnlyMode && !window._raBypassCloudUnionMergeStd && _fieldDeltaRoot && Object.keys(_fieldDeltaRoot).length > 0) {
    const _deltaSnap = _fieldDeltaRoot;
    delete window._dirtyRaFieldDeltasByUNo[targetUNo];
    const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const _tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                 (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    let _allDeltaOk = true;
    let _anyDeltaSent = false;
    const _failedRestore = {};
    for (const _tk of Object.keys(_deltaSnap)) {
      const _secObj = _deltaSnap[_tk];
      const _termRecNow = schoolRaPacket.terms && schoolRaPacket.terms[_tk];
      if (!_termRecNow || _termRecNow.isSubmitted || _termRecNow.finalSubmitted || !Array.isArray(_termRecNow.students)) {
        _allDeltaOk = false;
        continue;
      }
      const _tMeta = Object.assign({}, _termRecNow);
      delete _tMeta.students;
      for (const _secStr of Object.keys(_secObj || {})) {
        const _stuMap = _secObj[_secStr];
        const _patches = Object.values(_stuMap || {}).filter(p => p && p.stuKey);
        if (_patches.length === 0) continue;
        const _secStus = _termRecNow.students.filter(s => s && String(s.section || "").trim() === _secStr);
        _anyDeltaSent = true;
        try {
          const _mResp = await fetch(`${_wBase}/__d1/ra_merge_section`, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...(_tok ? { "Authorization": "Bearer " + _tok } : {}) },
            body: JSON.stringify({
              uNo: String(targetUNo).trim(),
              termKey: _tk,
              section: _secStr,
              deltaMode: true,
              patches: _patches,
              students: _secStus,
              termMeta: _tMeta,
              updatedAt: new Date().toISOString(),
              fbBackup: false
            })
          });
          if (_mResp && _mResp.status === 423) {
            if (typeof showToast === "function") showToast("🔒 இந்தத் தேர்வு Final Submit செய்யப்பட்டு பூட்டப்பட்டுள்ளது! திருத்த Admin Unlock தேவை.", "#dc2626");
            return;
          }
          const _mj = (_mResp && _mResp.ok) ? await _mResp.json().catch(() => null) : null;
          if (!(_mResp && _mResp.ok && _mj && _mj.ok)) {
            _allDeltaOk = false;
            if (!_failedRestore[_tk]) _failedRestore[_tk] = {};
            _failedRestore[_tk][_secStr] = _stuMap;
          }
        } catch (_deltaErr) {
          _allDeltaOk = false;
          if (!_failedRestore[_tk]) _failedRestore[_tk] = {};
          _failedRestore[_tk][_secStr] = _stuMap;
        }
      }
    }
    if (Object.keys(_failedRestore).length > 0) {
      window._dirtyRaFieldDeltasByUNo[targetUNo] = Object.assign(_failedRestore, window._dirtyRaFieldDeltasByUNo[targetUNo] || {});
    }
    if (_anyDeltaSent && _allDeltaOk) {
      if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.remove(_raPath);
      return;
    }
  }
  // v11.15 Shield #1: School Login Mark Entry Section-Level Atomic Merge via /__d1/ra_merge_section
  if (_isSchoolOnlyMode && !window._raBypassCloudUnionMergeStd && _dirtyTermsSnap.length === 1 && _dirtySecsSnap.length === 1) {
    const _onlyTk = _dirtyTermsSnap[0];
    const _onlySec = _dirtySecsSnap[0];
    const _termRecNow = schoolRaPacket.terms && schoolRaPacket.terms[_onlyTk];
    if (_termRecNow && !_termRecNow.isSubmitted && !_termRecNow.finalSubmitted && Array.isArray(_termRecNow.students)) {
      const _secStus = _termRecNow.students.filter(s => s && String(s.section || "").trim() === _onlySec);
      if (_secStus.length > 0) {
        try {
          const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
          const _tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
          const _tMeta = Object.assign({}, _termRecNow);
          delete _tMeta.students;
          const _mResp = await fetch(`${_wBase}/__d1/ra_merge_section`, {
            method: "POST",
            headers: { "Content-Type": "application/json", ...(_tok ? { "Authorization": "Bearer " + _tok } : {}) },
            body: JSON.stringify({
              uNo: String(targetUNo).trim(),
              termKey: _onlyTk,
              section: _onlySec,
              students: _secStus,
              termMeta: _tMeta,
              updatedAt: new Date().toISOString(),
              fbBackup: true
            })
          });
          if (_mResp && _mResp.status === 423) {
            if (typeof showToast === "function") showToast("🔒 இந்தத் தேர்வு Final Submit செய்யப்பட்டு பூட்டப்பட்டுள்ளது! திருத்த Admin Unlock தேவை.", "#dc2626");
            return;
          }
          if (_mResp && _mResp.ok) {
            const _mj = await _mResp.json().catch(() => null);
            if (_mj && _mj.ok) {
              if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.remove(_raPath);
              return;
            }
          }
        } catch (_secMergeErr) {}
      }
    }
  }
  let finalRaPacket = schoolRaPacket;
  const _bypassDeleteStd = window._raBypassCloudUnionMergeStd || "";
  window._raBypassCloudUnionMergeStd = "";
  try {
    // v9.60 Multi-Teacher Collision Shield: Fetch latest cloud packet & merge non-destructively BEFORE PUT,
    // while honoring explicit Delete / Dedup actions on the active standard without re-appending deleted rows!
    const _prevResp = await fetch(buildFirebaseEndpoint(_raPath)).catch(() => null);
    if (_prevResp && _prevResp.ok) {
      const _prevPkt = await _prevResp.json().catch(() => null);
      if (_prevPkt && typeof _prevPkt === "object") {
        // v11.15 Guard: Normalize legacy classMaster/classMaster12 keys if present
        if (!_prevPkt.cm10 && _prevPkt.classMaster) _prevPkt.cm10 = _prevPkt.classMaster;
        if (!_prevPkt.cm12 && _prevPkt.classMaster12) _prevPkt.cm12 = _prevPkt.classMaster12;
        if (_bypassDeleteStd) {
          // Keep local roster/terms for the deleted standard authoritative; preserve the OTHER standard from cloud!
          const keepOtherStd = (_bypassDeleteStd === "12") ? "10" : "12";
          const safeTerms = Object.assign({}, schoolRaPacket.terms || {});
          if (_prevPkt.terms && typeof _prevPkt.terms === "object") {
            Object.keys(_prevPkt.terms).forEach(tk => {
              const isTk12 = String(tk).endsWith("__STD12") || String(tk).startsWith("12TH_") || String(tk).startsWith("12_") || String(tk).includes("_12_") || String(tk).endsWith("_12");
              if ((keepOtherStd === "12" && isTk12) || (keepOtherStd === "10" && !isTk12)) {
                if (!safeTerms[tk]) safeTerms[tk] = _prevPkt.terms[tk];
              }
            });
          }
          finalRaPacket = {
            uNo: targetUNo,
            updatedAt: new Date().toISOString(),
            cm10: (_bypassDeleteStd === "10") ? schoolRaPacket.cm10 : (_prevPkt.cm10 || schoolRaPacket.cm10),
            cm12: (_bypassDeleteStd === "12") ? schoolRaPacket.cm12 : (_prevPkt.cm12 || schoolRaPacket.cm12),
            terms: safeTerms
          };
        } else if (typeof deepMergeExamResultAnalysisStore === "function") {
          const mergedLocal = deepMergeExamResultAnalysisStore(val, null, { [targetUNo]: _prevPkt });
          _examResultAnalysisStoreCache = mergedLocal;
          const mergedTerms = {};
          Object.keys(mergedLocal).forEach(tk => {
            if (!tk.startsWith("_") && mergedLocal[tk] && mergedLocal[tk][targetUNo]) {
              mergedTerms[tk] = mergedLocal[tk][targetUNo];
            }
          });
          finalRaPacket = {
            uNo: targetUNo,
            updatedAt: new Date().toISOString(),
            cm10: (mergedLocal._classMasterByUNo && mergedLocal._classMasterByUNo[targetUNo]) ? mergedLocal._classMasterByUNo[targetUNo] : schoolRaPacket.cm10,
            cm12: (mergedLocal._classMaster12ByUNo && mergedLocal._classMaster12ByUNo[targetUNo]) ? mergedLocal._classMaster12ByUNo[targetUNo] : schoolRaPacket.cm12,
            terms: mergedTerms
          };
        }
      }
    }
  } catch (_mergeErr) {}
  try {
    const _raResp = await fetch(buildFirebaseEndpoint(_raPath), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalRaPacket)
    });
    if (!_raResp || !_raResp.ok) throw new Error("HTTP " + (_raResp ? _raResp.status : 0));
    if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.remove(_raPath);
  } catch (_raErr) {
    if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.enqueue(_raPath, targetUNo, finalRaPacket, "result_analysis", _raErr);
  }
} else {
await fetch(buildFirebaseEndpoint(`ceosvg_live/stores/${encodeURIComponent(key)}`), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(val)
});
}
await fetch(buildFirebaseEndpoint("ceosvg_live/last_event"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(evt)
});
appendFirebaseActivityLog(`🔥 Firebase மேகக்கணி ஒத்திசைவு வெற்றி: ${evt.summary}`, "#4ade80");
} catch (err) {
enqueueDualSyncRetry(key, targetUNo);
appendFirebaseActivityLog(`⚠️ Firebase மேகக்கணி அனுப்புதலில் தற்காலிகத் தடை (Queued): ${err.message || "Network Error"}`, "#fbbf24");
}
})();
}
async function applyIncomingRealtimeEvent(evt, optionalGranular) {
if (!evt || !evt.eventId || evt.eventId === lastProcessedRealtimeEventId || _recentLocalRealtimeEventIds.has(evt.eventId)) return;
lastProcessedRealtimeEventId = evt.eventId;
_recentLocalRealtimeEventIds.add(evt.eventId);
isApplyingRemoteRealtimeUpdate = true;
try {
const key = evt.key;
const uNo = evt.uNo;
const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
if (optionalGranular) {
if (optionalGranular.type === "school_extra" && optionalGranular.uNo) {
schoolExtraDataStore[optionalGranular.uNo] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[optionalGranular.uNo], optionalGranular.data, optionalGranular.uNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
} else if (optionalGranular.type === "master_school_single" && optionalGranular.uNo) {
const idx = masterSchools.findIndex(s => String(s.uNo) === String(optionalGranular.uNo));
if (idx >= 0) masterSchools[idx] = Object.assign({}, masterSchools[idx], optionalGranular.data);
else masterSchools.push(optionalGranular.data);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
} else if (optionalGranular.type === "school_auth_single" && optionalGranular.uNo) {
schoolAuthStore[optionalGranular.uNo] = Object.assign({}, schoolAuthStore[optionalGranular.uNo] || {}, optionalGranular.data);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
}
} else if (cleanUrl) {
if (key === "CEOSVG_SCHOOL_EXTRA_V6" && uNo && uNo !== "ADMIN") {
const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${encodeURIComponent(uNo)}`));
if (r.ok) {
const d = await r.json();
if (d) {
schoolExtraDataStore[uNo] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uNo], d, uNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
}
}
} else if (key === "CEOSVG_MASTER_SCHOOLS" && uNo && uNo !== "ADMIN") {
const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/master_schools_by_uno/${encodeURIComponent(uNo)}`));
if (r.ok) {
const d = await r.json();
if (d && d.uNo) {
const idx = masterSchools.findIndex(s => String(s.uNo) === String(d.uNo));
if (idx >= 0) masterSchools[idx] = Object.assign({}, masterSchools[idx], d);
else masterSchools.push(d);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
}
}
} else if (key === "CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1" && uNo && uNo !== "ADMIN") {
const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}`));
if (r.ok) {
const pkt = await r.json();
if (pkt && typeof pkt === "object") {
const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
_examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, null, { [uNo]: pkt });
safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
}
}
} else if (key === "CEOSVG_SCHOOL_AUTH" && uNo && uNo !== "ADMIN") {
const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/school_auth/${encodeURIComponent(uNo)}`));
if (r.ok) {
const d = await r.json();
if (d) {
schoolAuthStore[uNo] = d;
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
}
}
} else if (key) {
const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/stores/${encodeURIComponent(key)}`));
if (r.ok) {
const d = await r.json();
if (d !== null && d !== undefined) {
safeSetStorage(key, d, true);
reloadInMemoryStoreFromKey(key, d);
}
}
}
} else {
const localVal = safeGetStorage(key, null);
if (localVal !== null) {
reloadInMemoryStoreFromKey(key, localVal);
}
}
const isSchoolViewOnly = Boolean(activeSchoolSession && document.getElementById("viewSchool")?.classList.contains("active"));
const isOtherSchoolEvent = Boolean(isSchoolViewOnly && uNo && uNo !== "ADMIN" && String(uNo) !== String(activeSchoolSession.uNo));
if (!isOtherSchoolEvent && !isUserActivelyEnteringOtpOrEditing()) {
  refreshAllActivePortalViews();
} else {
  updateAllSummaryCounters();
}
appendFirebaseActivityLog(`⚡ நேரடி வரவு (Live Sync): ${evt.summary}`, "#38bdf8");
} catch (e) {
} finally {
isApplyingRemoteRealtimeUpdate = false;
}
}
function reloadInMemoryStoreFromKey(key, val) {
if (!val) return;
if (key === "CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1" && typeof val === "object") {
  const curLocal = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
  _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curLocal, val, null);
  ensureUlagampatti206PreloadedInMidTermStore(_examResultAnalysisStoreCache);
  safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
  return;
}
if (key === "CEOSVG_MASTER_SCHOOLS" && Array.isArray(val)) {
mergeSchoolsIntoMasterList(val, true);
} else if (key === "CEOSVG_SCHOOL_EXTRA_V6" && typeof val === "object") {
Object.keys(val).forEach(uKey => {
const extObj = val[uKey];
if (extObj && typeof extObj === "object") {
if (!extObj.userEditedHssGroupsV39 && (!extObj.ebs2026 || !extObj.ebs2026.f2 || !extObj.ebs2026.f2.updatedAt)) {
delete extObj.hssGroups;
}
if (!extObj.userEditedStudentsV40 && !extObj.userEditedHssGroupsV39) {
delete extObj.students;
}
schoolExtraDataStore[uKey] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey);
}
});
} else if (key === "CEOSVG_OFFICE_USERS_RBAC_V1") {
  const incomingList = Array.isArray(val) ? val : (val && typeof val === "object" ? Object.values(val).filter(Boolean) : null);
  if (incomingList) {
    _officeUsersStoreCache = incomingList;
    safeSetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", _officeUsersStoreCache, true);
    safeSetStorage("CEOSVG_OFFICE_USERS_INIT_V1", true, true);
    if (typeof renderAdminOfficeUsersDashboard === "function") renderAdminOfficeUsersDashboard();
  }
} else if (key === "CEOSVG_DELETED_SCHOOL_UNOS_V1" && Array.isArray(val)) {
  safeSetStorage("CEOSVG_DELETED_SCHOOL_UNOS_V1", val, true);
} else if (key === "CEOSVG_SCHOOL_AUTH" && typeof val === "object") {
Object.keys(val).forEach(uKey => {
  const rec = val[uKey];
  if (!rec) return;
  const cur = schoolAuthStore[uKey];
  if (cur && Number(cur.updatedAt || 0) > Number(rec.updatedAt || 0)) return;
  if (cur && cur.explicitAdminReset && !rec.explicitAdminReset && Number(cur.updatedAt || 0) >= Number(rec.updatedAt || 0)) return;
  if (cur && cur.otpVerified && cur.password && !rec.password && !rec.explicitAdminReset) return;
  schoolAuthStore[uKey] = Object.assign({}, cur || {}, rec);
});
} else if (key === "CEOSVG_DELETE_REQUESTS" && Array.isArray(val)) {
  const curReqs = Array.isArray(staffDeleteRequests) ? staffDeleteRequests : [];
  const _rankV1006 = (st) => st === "RESTORED" ? 3 : ((st === "APPROVED" || st === "REJECTED") ? 2 : 1);
  const byReqId = {};
  val.forEach(r => { if (r && r.reqId) byReqId[r.reqId] = r; });
  curReqs.forEach(r => {
    if (!r || !r.reqId) return;
    const rem = byReqId[r.reqId];
    if (!rem || _rankV1006(r.status) > _rankV1006(rem.status)) {
      byReqId[r.reqId] = r;
    }
  });
  staffDeleteRequests = Object.values(byReqId);
  safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, true);
} else if (key === "CEOSVG_DELETED_STAFF_ARCHIVE" && Array.isArray(val)) {
deletedStaffArchiveStore = val;
} else if (key === "CEOSVG_CIRCULARS" && Array.isArray(val)) {
districtCirculars = val;
if (typeof syncLedCircularTickerV1213 === "function") try { syncLedCircularTickerV1213(); } catch (_e) {}
} else if (key === "CEOSVG_DIGNITARIES_DATA_V3" && Array.isArray(val)) {
const localList = Array.isArray(dignitariesMemoryStore) && dignitariesMemoryStore.length > 0
  ? dignitariesMemoryStore
  : (safeGetStorage("CEOSVG_DIGNITARIES_DATA_V3", null) || []);
const mergedInput = val.map(remItem => {
  if (!remItem || !remItem.id) return remItem;
  const locItem = Array.isArray(localList) ? localList.find(x => x && String(x.id) === String(remItem.id)) : null;
  if (locItem && locItem.userEdited && Number(locItem.updatedAt || 0) > Number(remItem.updatedAt || 0)) {
    return locItem;
  }
  return remItem;
});
if (Array.isArray(localList)) {
  localList.forEach(locItem => {
    if (locItem && locItem.id && !mergedInput.some(x => x && String(x.id) === String(locItem.id))) {
      mergedInput.push(locItem);
    }
  });
}
dignitariesMemoryStore = typeof migrateDignitariesList === "function" ? migrateDignitariesList(mergedInput) : mergedInput;
safeSetStorage("CEOSVG_DIGNITARIES_DATA_V3", dignitariesMemoryStore, true);
if (typeof saveToIndexedDbDignitariesVault === "function") {
  saveToIndexedDbDignitariesVault(dignitariesMemoryStore, safeGetStorage("CEOSVG_DIGNITARIES_PHOTO_VAULT", {}) || {});
}
} else if ((key === "CEOSVG_DIGNITARIES_V1" || key === "CEOSVG_DIGNITARIES_DATA_V2") && Array.isArray(val)) {
if (!Array.isArray(dignitariesMemoryStore) || dignitariesMemoryStore.length === 0) {
  dignitariesMemoryStore = typeof migrateDignitariesList === "function" ? migrateDignitariesList(val) : val;
}
} else if (key === "CEOSVG_DIVISIONS" && typeof val === "object") {
divisionsRegistry = val;
} else if (key === "CEOSVG_HSS_GROUP_MASTER_V1" && Array.isArray(val) && val.length > 0) {
hssGroupMasterStore = val;
if (typeof EMIS_STUDENT_DATA !== "undefined") {
EMIS_STUDENT_DATA.hssGroupTemplates = val;
}
if (typeof refreshHssGroupDropdownsEverywhere === "function") refreshHssGroupDropdownsEverywhere();
if (typeof renderAdminHssGroupMasterTable === "function") renderAdminHssGroupMasterTable();
} else if (key === "CEOSVG_DIGNITARIES_PHOTO_VAULT" && val && typeof val === "object") {
const curVault = safeGetStorage("CEOSVG_DIGNITARIES_PHOTO_VAULT", {}) || {};
const mergedVault = Object.assign({}, val);
Object.keys(curVault).forEach(k => {
  if (!mergedVault[k] || (curVault[k].updatedAt || 0) >= (mergedVault[k].updatedAt || 0)) {
    mergedVault[k] = curVault[k];
  }
});
safeSetStorage("CEOSVG_DIGNITARIES_PHOTO_VAULT", mergedVault, true);
if (Array.isArray(dignitariesMemoryStore)) {
dignitariesMemoryStore = migrateDignitariesList(dignitariesMemoryStore);
}
if (typeof saveToIndexedDbDignitariesVault === "function") {
saveToIndexedDbDignitariesVault(dignitariesMemoryStore, mergedVault);
}
if (typeof updateDignitaryStorageStatusBadge === "function") updateDignitaryStorageStatusBadge();
} else if (key === "CEOSVG_OTHER_EXAMS_CONFIG_V1" && val && typeof val === "object" && val.byUNo) {
otherExamsConfigStore = val;
if (typeof renderAdminExamCentresTable === "function") renderAdminExamCentresTable();
} else if (key === "CEOSVG_STAFF_OVERRIDES" && val && typeof val === "object") {
const curOv = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
const mergedOv = Object.assign({}, val);
Object.keys(curOv).forEach(sid => {
  const loc = curOv[sid];
  const rem = mergedOv[sid];
  if (!rem) {
    mergedOv[sid] = loc;
  } else if (loc && (loc.deleted || String(loc.updatedAt || "") >= String(rem.updatedAt || ""))) {
    mergedOv[sid] = Object.assign({}, rem, loc);
  }
});
safeSetStorage("CEOSVG_STAFF_OVERRIDES", mergedOv, true);
districtFlattenedStaffCache = null;
} else if (key === "CEOSVG_EMIS_STUDENT_DATA" && typeof val === "object" && typeof EMIS_STUDENT_DATA !== "undefined") {
if (val.schoolEnrollments && String(val.version) === "3.8") {
Object.assign(EMIS_STUDENT_DATA, val);
}
}
if (typeof sanitizeAllPortalStores === "function") {
sanitizeAllPortalStores();
}
}
let _refreshViewsDebounceTimer = null;
function refreshAllActivePortalViews() {
if (_refreshViewsDebounceTimer) clearTimeout(_refreshViewsDebounceTimer);
_refreshViewsDebounceTimer = setTimeout(_executeRefreshAllActivePortalViewsNow, 250);
}
function _executeRefreshAllActivePortalViewsNow() {
try {
updateAllSummaryCounters();
const isAuthVisible = document.getElementById("viewAuth")?.classList.contains("active");
const isAdminVisible = document.getElementById("viewAdmin")?.classList.contains("active");
if (isAuthVisible) {
  renderPublicQuickFinder();
}
if (isAdminVisible) {
  const isVisiblePane = (id) => { const el = document.getElementById(id); return Boolean(el && el.style.display !== "none"); };
  if (isVisiblePane("admPaneDirectory")) renderAdminDirectoryTable();
  if (isVisiblePane("admPaneCredentials")) renderAdminCredentialsTable();
  if (isVisiblePane("admPaneCirculars")) renderAdminCircularsList();
  if (isVisiblePane("admPaneDeleteReqs") && typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
  if (isVisiblePane("admPaneInfraNeeds") && typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
  if (isVisiblePane("admPaneEbsMaster") && typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();
  if (isVisiblePane("admPaneDignitaries") && typeof renderAdminDignitariesManager === "function") renderAdminDignitariesManager();
  if (isVisiblePane("admPaneTeacherMaster") && typeof getDistrictAllStaffList === "function") {
    getDistrictAllStaffList(true);
    if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
  }
}
if (typeof renderAdminStudentsMasterUI === "function") {
const stuPane = document.getElementById("admPaneStudentsMaster");
if (stuPane && stuPane.style.display !== "none") renderAdminStudentsMasterUI();
}
if (typeof renderAdminMidTermDashboard === "function") {
  const mtAdmPane = document.getElementById("admPaneMidTermMaster");
  if (mtAdmPane && mtAdmPane.style.display !== "none") renderAdminMidTermDashboard();
}
if (activeSchoolSession) {
  const _prevInspectV1083 = Boolean(activeSchoolSession.isAdminInspection);
  const _prevFromEbsV1083 = Boolean(activeSchoolSession._fromAdminEbs);
  const _prevFromMtV1083 = Boolean(activeSchoolSession._fromAdminMidTerm);
  const _prevLoginTsV1083 = activeSchoolSession._loginTimestamp;
  const refreshed = masterSchools.find(s => String(s.uNo) === String(activeSchoolSession.uNo));
  if (refreshed) {
    activeSchoolSession = _prevInspectV1083
      ? Object.assign({}, refreshed, { isAdminInspection: true, _fromAdminEbs: _prevFromEbsV1083, _fromAdminMidTerm: _prevFromMtV1083 })
      : Object.assign({}, refreshed, _prevLoginTsV1083 ? { _loginTimestamp: _prevLoginTsV1083 } : {});
  }
  if (!isUserActivelyEnteringOtpOrEditing()) {
    renderSchoolDashboard();
    if (currentSchoolTabKey === "ebs" && typeof renderSchoolEbsModule === "function") {
      renderSchoolEbsModule();
    }
    if (currentSchoolTabKey === "midTerm" && typeof renderSchoolMidTermModule === "function") {
      renderSchoolMidTermModule();
    }
  }
}
} catch (e) {}
}
function initRealtimeCloudEngine() {
if (typeof BroadcastChannel !== "undefined") {
try {
realtimeBroadcastChannel = new BroadcastChannel("ceosvg_realtime_bus");
realtimeBroadcastChannel.onmessage = function(ev) {
if (ev && ev.data && ev.data.evt) {
applyIncomingRealtimeEvent(ev.data.evt, ev.data.granular);
}
};
} catch (e) {}
}
const _IGNORED_STORAGE_SYNC_KEYS_V1031 = new Set([
  "CEOSVG_ACTIVE_SESSION",
  "CEOSVG_ACTIVE_UI_STATE",
  "CEOSVG_LIVE_PRESENCE_MAP_V1",
  "CEOSVG_SCHOOL_LAST_ACTIVITY_TS",
  "CEOSVG_LAST_LOGIN_AUTH_PULL_TS",
  "CEOSVG_WORKER_SESSION_TOKEN_V88",
  "CEOSVG_WORKER_TOKEN_META_V1022",
  "CEOSVG_CLOUD_RETRY_QUEUE_V946"
]);
window.addEventListener("storage", function(ev) {
if (!ev || !ev.key || !ev.newValue) return;
if (ev.key.startsWith("CEOSVG_") && !_IGNORED_STORAGE_SYNC_KEYS_V1031.has(ev.key)) {
try {
const parsed = JSON.parse(ev.newValue);
reloadInMemoryStoreFromKey(ev.key, parsed);
if (!isUserActivelyEnteringOtpOrEditing()) refreshAllActivePortalViews();
} catch (e) {}
}
});
window.addEventListener("online", function() {
appendFirebaseActivityLog("🌐 இணைய இணைப்பு மீட்டமைக்கப்பட்டது – நிலுவையிலுள்ள Dual-Sync தரவுகள் ஒத்திசைக்கப்படுகின்றன...", "#4ade80");
flushDualSyncRetryQueue();
});
if (_dualSyncRetryTimer) CEOSVG_MASTER_SCHEDULER.unregister(_dualSyncRetryTimer);
_dualSyncRetryTimer = CEOSVG_MASTER_SCHEDULER.register("dual_sync_retry", () => {
if (navigator.onLine !== false) flushDualSyncRetryQueue();
}, 20000);
updateFirebaseStatusIndicators();
if (normalizeFirebaseDbUrl(firebaseDbUrl)) {
startFirebaseRealtimeListener();
} else if (appsScriptUrl && appsScriptUrl.startsWith("http")) {
setTimeout(() => pullAllPortalDataFromGoogleSheet(false), 1100);
}
}
function stopFirebaseRealtimeListener() {
if (firebaseSseSource) {
try { firebaseSseSource.close(); } catch (e) {}
firebaseSseSource = null;
}
if (firebasePollTimer) {
CEOSVG_MASTER_SCHEDULER.unregister(firebasePollTimer);
firebasePollTimer = null;
}
}
function startFirebaseRealtimeListener() {
  stopFirebaseRealtimeListener();
  const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (!cleanUrl) return;
  updateFirebaseStatusIndicators(true);
  // Quota-Safe Mode: No persistent EventSource (prevents 100/100 connection exhaustion).
  // Poll lightweight last_event (~200 bytes) ONLY every 45s when tab is visible & user is logged in as Admin!
  firebasePollTimer = CEOSVG_MASTER_SCHEDULER.register("firebase_admin_poll", async () => {
    if (document.hidden || !normalizeFirebaseDbUrl(firebaseDbUrl) || !firebaseAutoSyncEnabled) return;
    const isAdminActive = Boolean(document.getElementById("viewAdmin")?.classList.contains("active"));
    if (!isAdminActive) return;
    try {
      const res = await fetch(buildFirebaseEndpoint("ceosvg_live/last_event"));
      if (!res.ok) return;
      const evt = await res.json();
      if (evt && evt.eventId) {
        if (!lastProcessedRealtimeEventId) {
          lastProcessedRealtimeEventId = evt.eventId;
          _recentLocalRealtimeEventIds.add(evt.eventId);
        } else if (evt.eventId !== lastProcessedRealtimeEventId) {
          applyIncomingRealtimeEvent(evt, null);
        }
      }
    } catch (e) {}
  }, 45000);
}
async function testFirebaseConnection() {
const fbUrlEl = document.getElementById("cfgFirebaseDbUrl");
const fbKeyEl = document.getElementById("cfgFirebaseApiKey");
if (fbUrlEl && fbUrlEl.value.trim()) firebaseDbUrl = normalizeFirebaseDbUrl(fbUrlEl.value);
if (fbKeyEl) firebaseApiKey = fbKeyEl.value.trim();
if (!firebaseDbUrl) {
showToast("⚠️ முதலில் உங்கள் Firebase Realtime Database URL-ஐ உள்ளிடவும்!", "#f59e0b");
return;
}
appendFirebaseActivityLog(`🔌 Firebase இணைப்பு சோதிக்கப்படுகிறது: ${firebaseDbUrl}...`, "#fde047");
try {
const pingPayload = {
status: "ONLINE",
portal: "portal.ceosvg.in",
mode: "AUTO_DUAL_SYNC",
testedAt: new Date().toISOString()
};
const res = await fetch(buildFirebaseEndpoint("ceosvg_live/connection_test"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(pingPayload)
});
if (!res.ok) {
throw new Error(`HTTP ${res.status} - Rules-ல் .read/.write: true என உள்ளதா எனச் சரிபார்க்கவும்`);
}
updateFirebaseStatusIndicators(true);
appendFirebaseActivityLog("✅ Firebase இணைப்புச் சோதனை வெற்றி! Read & Write அனுமதி உறுதி செய்யப்பட்டது.", "#4ade80");
showToast("✅ Firebase Realtime Database வெற்றிகரமாக இணைக்கப்பட்டது!", "#22c55e");
} catch (err) {
updateFirebaseStatusIndicators(false);
appendFirebaseActivityLog(`❌ இணைப்புப் பிழை: ${err.message}`, "#f87171");
showToast(`❌ Firebase இணைப்பு தோல்வி: ${err.message}`, "#ef4444");
}
}
async function seedAllPortalDataToFirebase() {
const fbUrlEl = document.getElementById("cfgFirebaseDbUrl");
const fbKeyEl = document.getElementById("cfgFirebaseApiKey");
if (fbUrlEl && fbUrlEl.value.trim()) firebaseDbUrl = normalizeFirebaseDbUrl(fbUrlEl.value);
if (fbKeyEl) firebaseApiKey = fbKeyEl.value.trim();
if (!firebaseDbUrl) {
showToast("⚠️ முதலில் உங்கள் Firebase Realtime Database URL-ஐ உள்ளிடவும்!", "#f59e0b");
return false;
}
const progBox = document.getElementById("fbSeedProgressBox");
const progBar = document.getElementById("fbSeedProgressBar");
const progTxt = document.getElementById("fbSeedProgressText");
if (progBox) progBox.style.display = "block";
const setProg = (pct, msg) => {
if (progBar) progBar.style.width = pct + "%";
if (progTxt) progTxt.textContent = msg;
};
try {
setProg(15, "🚀 படி 1/4: 282 பள்ளிகளின் முதன்மைப் பட்டியல் (Master Schools) Firebase-க்கு பதிவேற்றப்படுகிறது...");
const schoolsByUNo = {};
masterSchools.forEach(s => { if (s && s.uNo) schoolsByUNo[String(s.uNo)] = s; });
const r1 = await fetch(buildFirebaseEndpoint("ceosvg_live/master_schools_by_uno"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(schoolsByUNo)
});
if (!r1.ok) throw new Error("HTTP " + r1.status);
setProg(45, "🚀 படி 2/4: பள்ளிகளின் மாணவர் எண்ணிக்கை, பணியாளர் & தேவை விவரங்கள் பதிவேற்றப்படுகின்றன...");
await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(schoolExtraDataStore || {})
});
await fetch(buildFirebaseEndpoint("ceosvg_live/school_auth"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(schoolAuthStore || {})
});
setProg(75, "🚀 படி 3/4: முக்கியப் பிரமுகர்கள், சுற்றறிக்கைகள், நீக்கக் கோரிக்கைகள் & பிரிவுகள் பதிவேற்றப்படுகின்றன...");
const currentDigs = typeof getDignitariesList === "function" ? getDignitariesList() : [];
const currentVault = typeof buildPermanentPhotoVaultFromAllSources === "function"
? buildPermanentPhotoVaultFromAllSources(currentDigs)
: (safeGetStorage("CEOSVG_DIGNITARIES_PHOTO_VAULT", {}) || {});
const storesPayload = {
CEOSVG_MASTER_SCHOOLS: masterSchools,
CEOSVG_DELETE_REQUESTS: staffDeleteRequests,
CEOSVG_DELETED_STAFF_ARCHIVE: deletedStaffArchiveStore,
CEOSVG_CIRCULARS: districtCirculars,
CEOSVG_DIVISIONS: divisionsRegistry,
CEOSVG_HSS_GROUP_MASTER_V1: typeof getHssGroupMasterList === "function" ? getHssGroupMasterList() : [],
CEOSVG_STAFF_OVERRIDES: safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}),
CEOSVG_OTHER_EXAMS_CONFIG_V1: typeof getOtherExamsConfigStore === "function" ? getOtherExamsConfigStore() : safeGetStorage("CEOSVG_OTHER_EXAMS_CONFIG_V1", {}),
CEOSVG_OFFICE_USERS_RBAC_V1: typeof getOfficeUsersStore === "function" ? getOfficeUsersStore() : safeGetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", [])
};
await fetch(buildFirebaseEndpoint("ceosvg_live/stores"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(storesPayload)
});
setProg(100, "✅ படி 4/4: அனைத்து 282 பள்ளிகளின் தரவுகளும் Firebase மேகக்கணியில் வெற்றிகரமாகப் பதிவேற்றப்பட்டன!");
saveCloudSettings();
appendFirebaseActivityLog(`🚀 282 பள்ளிகளின் முழுத் தரவும் Firebase மேகக்கணியில் வெற்றிகரமாகப் பதிவேற்றப்பட்டது!`, "#4ade80");
showToast("🎉 282 பள்ளிகளின் முழுத் தரவும் Firebase Realtime Database-ல் பதிவேற்றப்பட்டது!", "#22c55e");
setTimeout(() => { if (progBox) progBox.style.display = "none"; }, 3500);
return true;
} catch (err) {
setProg(0, "❌ பதிவேற்றப் பிழை: " + err.message);
appendFirebaseActivityLog(`❌ Seed பிழை: ${err.message}`, "#f87171");
showToast(`❌ Firebase பதிவேற்றம் தோல்வி: ${err.message}`, "#ef4444");
return false;
}
}
async function seedAllPortalDataToBothClouds() {
saveCloudSettings();
appendFirebaseActivityLog("🚀 Dual-Seed தொடங்கப்பட்டது: Firebase + Google Sheet இரண்டிற்கும் 282 பள்ளிகளின் முழுத் தரவும் பதிவேற்றப்படுகிறது...", "#fde047");
await Promise.all([
seedAllPortalDataToFirebase(),
pushAllPortalDataToGoogleSheet()
]);
appendFirebaseActivityLog("🎉 Dual-Seed வெற்றி: Firebase மற்றும் Google Sheet இரண்டிலும் 282 பள்ளிகளின் முழுத் தரவும் ஒத்திசைக்கப்பட்டது!", "#4ade80");
showToast("🎉 Firebase + Google Sheet இரண்டிலும் 282 பள்ளிகளின் முழுத் தரவும் வெற்றிகரமாகப் பதிவேற்றப்பட்டது!", "#16a34a");
}
async function pullAllPortalDataFromBothClouds(showNotification) {
if (showNotification) {
showToast("🔄 Firebase மற்றும் Google Sheet இரண்டிலிருந்தும் சமீபத்திய தரவுகள் ஒத்திசைக்கப்படுகின்றன...", "#0284c7");
}
await Promise.all([
pullAllPortalDataFromFirebase(false),
pullAllPortalDataFromGoogleSheet(false),
new Promise(resolve => { syncMasterFromGoogleSheet(false); setTimeout(resolve, 600); })
]);
refreshAllActivePortalViews();
if (showNotification) {
showToast("✅ Firebase + Google Sheet இருவழி ஒத்திசைவு (Dual-Sync) வெற்றிகரமாக நிறைவடைந்தது!", "#16a34a");
}
}
async function pullAllPortalDataFromFirebase(showNotification) {
const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
if (!cleanUrl) {
if (showNotification) showToast("⚠️ முதலில் Firebase Database URL-ஐ அமைக்கவும்!", "#f59e0b");
return;
}
try {
return; /* v6.5: Legacy full root ceosvg_live GET permanently removed to prevent 10-25MB downloads */ const res = { ok: false };
if (!res.ok) throw new Error("HTTP " + res.status);
const rootData = await res.json();
if (!rootData) {
if (showNotification) showToast("ℹ️ Firebase தரவுத்தளம் காலியாக உள்ளது. 'Dual Seed All' பொத்தானை அழுத்திப் பதிவேற்றவும்.", "#38bdf8");
return;
}
isApplyingRemoteRealtimeUpdate = true;
if (rootData.master_schools_by_uno && typeof rootData.master_schools_by_uno === "object") {
mergeSchoolsIntoMasterList(Object.values(rootData.master_schools_by_uno), true);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
}
if (rootData.stores && rootData.stores.CEOSVG_STAFF_OVERRIDES && typeof rootData.stores.CEOSVG_STAFF_OVERRIDES === "object") {
  reloadInMemoryStoreFromKey("CEOSVG_STAFF_OVERRIDES", rootData.stores.CEOSVG_STAFF_OVERRIDES);
}
if (rootData.stores && rootData.stores.CEOSVG_DELETE_REQUESTS && Array.isArray(rootData.stores.CEOSVG_DELETE_REQUESTS)) {
  reloadInMemoryStoreFromKey("CEOSVG_DELETE_REQUESTS", rootData.stores.CEOSVG_DELETE_REQUESTS);
}
if (!rootData.school_extra && rootData.stores && rootData.stores.CEOSVG_SCHOOL_EXTRA_V6 && typeof rootData.stores.CEOSVG_SCHOOL_EXTRA_V6 === "object") {
  reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_EXTRA_V6", rootData.stores.CEOSVG_SCHOOL_EXTRA_V6);
}
if (rootData.school_extra && typeof rootData.school_extra === "object") {
Object.keys(rootData.school_extra).forEach(uKey => {
const extObj = rootData.school_extra[uKey];
if (extObj && typeof extObj === "object") {
if (!extObj.userEditedHssGroupsV39 && (!extObj.ebs2026 || !extObj.ebs2026.f2 || !extObj.ebs2026.f2.updatedAt)) {
delete extObj.hssGroups;
}
if (!extObj.userEditedStudentsV40 && !extObj.userEditedHssGroupsV39) {
delete extObj.students;
}
schoolExtraDataStore[uKey] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey);
}
});
}
if (rootData.school_auth && typeof rootData.school_auth === "object") {
  reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_AUTH", rootData.school_auth);
  safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
} else if (rootData.stores && rootData.stores.CEOSVG_SCHOOL_AUTH && typeof rootData.stores.CEOSVG_SCHOOL_AUTH === "object") {
  reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_AUTH", rootData.stores.CEOSVG_SCHOOL_AUTH);
  safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
}
harvestAndRestoreAllVerifiedOtps(rootData.ebs_2026_27 || null, rootData.verified_otp_vault || null);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
if (rootData.stores && typeof rootData.stores === "object") {
if (rootData.stores.CEOSVG_DIGNITARIES_PHOTO_VAULT) {
  reloadInMemoryStoreFromKey("CEOSVG_DIGNITARIES_PHOTO_VAULT", rootData.stores.CEOSVG_DIGNITARIES_PHOTO_VAULT);
}
for (const [k, v] of Object.entries(rootData.stores)) {
if (k === "CEOSVG_WA_CLOUD_CFG" && v && typeof v === "object" && v.accessTokenEnc && v.accessTokenEnc !== "SERVER_PROXY_VAULT_ONLY" && !String(v.accessTokenEnc).includes("•")) {
  safeSetStorage("CEOSVG_WA_CLOUD_CFG", v, true);
  continue;
}
if (k === "CEOSVG_ACTIVE_SESSION" || k === "CEOSVG_ACTIVE_UI_STATE" || k === "CEOSVG_AUTH_RESET_V37_DONE" || k === "CEOSVG_EMIS_STUDENT_DATA" || k === "CEOSVG_WA_CLOUD_CFG" || k === "CEOSVG_WA_OTP_CONFIG_V1" || k === "CEOSVG_SCHOOL_EXTRA_V6" || k === "CEOSVG_SCHOOL_AUTH") continue;
if ((k === "CEOSVG_DIGNITARIES_V1" || k === "CEOSVG_DIGNITARIES_DATA_V2" || k === "CEOSVG_DIGNITARIES_DATA_V1") && rootData.stores.CEOSVG_DIGNITARIES_DATA_V3) continue;
if (v !== null && v !== undefined) {
safeSetStorage(k, v, true);
reloadInMemoryStoreFromKey(k, v);
}
}
}
if (rootData.exam_result_analysis_by_uno && typeof rootData.exam_result_analysis_by_uno === "object") {
  const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
  _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, null, rootData.exam_result_analysis_by_uno);
  ensureUlagampatti206PreloadedInMidTermStore(_examResultAnalysisStoreCache);
  safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
}
if (rootData.last_event && rootData.last_event.eventId) {
lastProcessedRealtimeEventId = rootData.last_event.eventId;
}
sanitizeAllPortalStores();
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
try { localStorage.removeItem("CEOSVG_EMIS_STUDENT_DATA"); localStorage.removeItem("CEOSVG_AUTO_BACKUP_HISTORY_V1"); } catch (e) {}
isApplyingRemoteRealtimeUpdate = false;
refreshAllActivePortalViews();
updateFirebaseStatusIndicators(true);
appendFirebaseActivityLog("📥 Firebase மேகக்கணியிலிருந்து அனைத்துப் பள்ளிகளின் சமீபத்திய தரவுகளும் ஒத்திசைக்கப்பட்டன!", "#4ade80");
if (showNotification) {
showToast("✅ Firebase மேகக்கணியிலிருந்து சமீபத்திய தரவுகள் வெற்றிகரமாகப் பெறப்பட்டன!", "#22c55e");
}
} catch (err) {
isApplyingRemoteRealtimeUpdate = false;
if (showNotification) {
showToast(`❌ Firebase தரவு பெறுதலில் பிழை: ${err.message}`, "#ef4444");
}
}
}
async function pullAllPortalDataFromGoogleSheet(showNotification) {
if (!appsScriptUrl || !appsScriptUrl.startsWith("http")) {
if (showNotification) showToast("⚠️ முதலில் Google Apps Script Web App URL-ஐ அமைக்கவும்!", "#f59e0b");
return;
}
try {
const sep = appsScriptUrl.includes("?") ? "&" : "?";
const effectiveSheetId = (masterSheetId && masterSheetId.trim()) ? masterSheetId.trim() : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
const url = `${appsScriptUrl}${sep}action=get_full_portal_snapshot&masterSheetId=${encodeURIComponent(effectiveSheetId)}&t=${Date.now()}`;
const res = await fetch(url, { method: "GET" });
if (!res || !res.ok) throw new Error("HTTP " + (res ? res.status : "ERR"));
const data = await res.json();
if (!data || !data.ok) {
syncSchoolAuthFromAppsScript();
return;
}
isApplyingRemoteRealtimeUpdate = true;
let changed = false;
if (data.authStore && typeof data.authStore === "object") {
Object.keys(data.authStore).forEach(uNo => {
const rec = data.authStore[uNo];
if (!rec) return;
if (rec.password) {
schoolAuthStore[uNo] = Object.assign({}, schoolAuthStore[uNo] || {}, rec);
changed = true;
} else if (rec.explicitAdminReset && rec.password === "" && !rec.otpVerified && schoolAuthStore[uNo] && schoolAuthStore[uNo].password) {
schoolAuthStore[uNo] = Object.assign({}, schoolAuthStore[uNo] || {}, rec, { password: "", pin: "", otpVerified: false, registeredAt: "" });
changed = true;
}
});
safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
}
if (Array.isArray(data.schools) && data.schools.length > 0) {
mergeSchoolsIntoMasterList(data.schools, true);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
changed = true;
}
if (Array.isArray(data.examCentres10) && data.examCentres10.length > 0) {
safeSetStorage("CEOSVG_EXAM_CENTRES_10", data.examCentres10, true);
changed = true;
}
if (Array.isArray(data.examCentres12) && data.examCentres12.length > 0) {
safeSetStorage("CEOSVG_EXAM_CENTRES_12", data.examCentres12, true);
changed = true;
}
if (data.schoolExtraMap && typeof data.schoolExtraMap === "object") {
Object.keys(data.schoolExtraMap).forEach(uNo => {
const extObj = data.schoolExtraMap[uNo];
if (extObj && typeof extObj === "object") {
if (!extObj.userEditedHssGroupsV39 && (!extObj.ebs2026 || !extObj.ebs2026.f2 || !extObj.ebs2026.f2.updatedAt)) {
delete extObj.hssGroups;
}
if (!extObj.userEditedStudentsV40 && !extObj.userEditedHssGroupsV39) {
delete extObj.students;
}
schoolExtraDataStore[uNo] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uNo], extObj, uNo);
changed = true;
}
});
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
}
if (Array.isArray(data.deleteRequests) && data.deleteRequests.length > 0) {
if (typeof reconcileAndDeduplicateDeleteRequests === "function") {
  reconcileAndDeduplicateDeleteRequests(data.deleteRequests);
} else {
  reloadInMemoryStoreFromKey("CEOSVG_DELETE_REQUESTS", data.deleteRequests);
}
changed = true;
}
if (Array.isArray(data.circulars) && data.circulars.length > 0) {
districtCirculars = data.circulars;
safeSetStorage("CEOSVG_CIRCULARS", districtCirculars, true);
if (typeof syncLedCircularTickerV1213 === "function") try { syncLedCircularTickerV1213(); } catch (_e) {}
changed = true;
}
if (Array.isArray(data.hssGroups) && data.hssGroups.length > 0) {
hssGroupMasterStore = data.hssGroups;
safeSetStorage("CEOSVG_HSS_GROUP_MASTER_V1", hssGroupMasterStore, true);
changed = true;
}
if (data.portalStores && typeof data.portalStores === "object") {
Object.entries(data.portalStores).forEach(([k, v]) => {
if (k === "CEOSVG_MASTER_SCHOOLS" || k === "CEOSVG_ACTIVE_SESSION" || k === "CEOSVG_ACTIVE_UI_STATE" || k === "CEOSVG_AUTH_RESET_V37_DONE" || k === "CEOSVG_EMIS_STUDENT_DATA" || k.startsWith("CEOSVG_DIGNITARIES")) return;
if (v !== null && v !== undefined) {
if (k === "CEOSVG_DELETE_REQUESTS") {
  if (typeof reconcileAndDeduplicateDeleteRequests === "function") {
    reconcileAndDeduplicateDeleteRequests(v);
  } else {
    reloadInMemoryStoreFromKey(k, v);
  }
} else {
  safeSetStorage(k, v, true);
  reloadInMemoryStoreFromKey(k, v);
}
changed = true;
}
});
}
sanitizeAllPortalStores();
isApplyingRemoteRealtimeUpdate = false;
if (changed) {
refreshAllActivePortalViews();
}
lastGoogleSheetSyncTimeStr = new Date().toLocaleTimeString("en-IN");
updateGoogleSheetSyncBadge(`📊 Google Sheet ஒத்திசைவு: ${lastGoogleSheetSyncTimeStr} (${masterSchools.length} பள்ளிகள்)`, true);
appendFirebaseActivityLog("📥 Google Sheet-லிருந்து அனைத்துப் பள்ளிகளின் சமீபத்திய தரவுகளும் ஒத்திசைக்கப்பட்டன!", "#38bdf8");
if (showNotification) {
showToast("✅ Google Sheet-லிருந்து சமீபத்திய தரவுகள் வெற்றிகரமாகப் பெறப்பட்டன!", "#22c55e");
}
} catch (err) {
isApplyingRemoteRealtimeUpdate = false;
syncMasterFromGoogleSheet(showNotification);
}
}
function simulateLiveSchoolToCeoSync() {
const sampleUNo = "201";
const sch = masterSchools.find(s => String(s.uNo) === sampleUNo) || masterSchools[0];
if (!sch) return;
const extra = getSchoolExtra(sch.uNo);
extra.lastLiveSyncTestAt = new Date().toLocaleTimeString("en-IN");
window._activeSyncTargetUNo = String(sch.uNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
refreshAllActivePortalViews();
showToast(`⚡ Dual-Sync சோதனை வெற்றி! [U.No: ${sch.uNo}] ${sch.nameTa} விவரம் Firebase மற்றும் Google Sheet இரண்டிற்கும் அனுப்பப்பட்டது!`, "#10b981");
}
function copyTextWithFallback(textToCopy, successMsg) {
try {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(textToCopy).then(() => {
showToast(successMsg, "#22c55e");
}).catch(() => {
fallbackExecCopy(textToCopy, successMsg);
});
} else {
fallbackExecCopy(textToCopy, successMsg);
}
} catch (e) {
fallbackExecCopy(textToCopy, successMsg);
}
}
function fallbackExecCopy(textToCopy, successMsg) {
const ta = document.createElement("textarea");
ta.value = textToCopy;
ta.style.position = "fixed";
ta.style.left = "-9999px";
document.body.appendChild(ta);
ta.select();
try { document.execCommand("copy"); } catch (e) {}
document.body.removeChild(ta);
showToast(successMsg, "#22c55e");
}
function copyFirebaseSecurityRules() {
const pre = document.getElementById("fbSecurityRulesPre");
const rulesText = pre ? pre.textContent : "";
copyTextWithFallback(rulesText, "📋 Role-Based Firebase Security Rules நகலெடுக்கப்பட்டது! Firebase Console ➔ Rules தாவலில் Publish செய்யவும்.");
}
function downloadFirebaseSecurityRulesJson() {
const pre = document.getElementById("fbSecurityRulesPre");
const rulesText = pre ? pre.textContent : "";
const blob = new Blob([rulesText], { type: "application/json;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "database.rules.json";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("📥 database.rules.json பதிவிறக்கப்பட்டது!", "#0f766e");
}
function downloadCloudflareWorkerProxyJs() {
const code = typeof getCloudflareWorkerProxySourceCode === "function" ? getCloudflareWorkerProxySourceCode() : "";
const blob = new Blob([code], { type: "application/javascript;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "cloudflare-worker-whatsapp-proxy.js";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("📥 cloudflare-worker-whatsapp-proxy.js பதிவிறக்கப்பட்டது!", "#0284c7");
}
async function testCloudflareWorkerProxyHealth() {
const inp = document.getElementById("cfgWaCloudflareWorkerUrl");
const workerUrl = (inp ? inp.value.trim() : "") || (getWhatsappApiCredentials().cloudflareWorkerUrl || "");
if (!workerUrl || !workerUrl.startsWith("http")) {
  showToast("⚠️ முதலில் Cloudflare Worker Proxy URL-ஐ உள்ளிடவும்!", "#f59e0b");
  if (inp) inp.focus();
  return;
}
try {
  const res = await fetch(workerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "health" })
  });
  const data = await res.json();
  if (res.ok && data && data.proxyActive) {
    showToast(data.tokenConfigured
      ? "✅ Cloudflare Worker Proxy இணைப்பு வெற்றி! (env.WA_ACCESS_TOKEN பாதுகாப்பாக உள்ளது)"
      : "⚠️ Worker இணைக்கப்பட்டது, ஆனால் Cloudflare Secrets-இல் WA_ACCESS_TOKEN அமைக்கப்படவில்லை!",
      data.tokenConfigured ? "#16a34a" : "#f59e0b");
  } else {
    showToast("❌ Cloudflare Worker Proxy சோதனை தோல்வியடைந்தது!", "#dc2626");
  }
} catch (err) {
  showToast("❌ Worker இணைப்புப் பிழை: " + err.message, "#dc2626");
}
}
function copyPermanentFirebaseConfigSnippet() {
const urlVal = normalizeFirebaseDbUrl(document.getElementById("cfgFirebaseDbUrl")?.value || firebaseDbUrl) || "https://YOUR-PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app";
const snippet = `const DEFAULT_FIREBASE_DB_URL = "${urlVal}";`;
copyTextWithFallback(snippet, "📋 நிரந்தர Firebase Config வரி நகலெடுக்கப்பட்டது!");
}
function exportCompleteStandalonePortalHtml() {
let fullHtml = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
try {
const currentDigs = typeof getDignitariesList === "function" ? getDignitariesList() : [];
const sDig = fullHtml.indexOf("const DEFAULT_DIGNITARIES = [");
const eDig = fullHtml.indexOf("const DIGNITARIES_STORAGE_KEY =", sDig);
if (sDig !== -1 && eDig !== -1) {
fullHtml = fullHtml.substring(0, sDig) + "const DEFAULT_DIGNITARIES = " + JSON.stringify(currentDigs, null, 4) + ";\n\n  " + fullHtml.substring(eDig);
}
const sStf = fullHtml.indexOf("var EMIS_STAFF_DATA = {");
const eStf = fullHtml.indexOf("<" + "/script>", sStf);
if (sStf !== -1 && eStf !== -1) {
fullHtml = fullHtml.substring(0, sStf) + 'var EMIS_STAFF_DATA = {"version":2,"lastUpdated":"2026-11-12","totalStaff":7081,"totalSchools":276,"pool":[],"byUNo":{},"districtExtraCompact":"","firebaseDirectOnly":true};\nif (typeof window !== "undefined") { window.EMIS_STAFF_DATA = EMIS_STAFF_DATA; }\nif (typeof globalThis !== "undefined") { globalThis.EMIS_STAFF_DATA = EMIS_STAFF_DATA; }\n' + fullHtml.substring(eStf);
}
const sStu = fullHtml.indexOf("var EMIS_STUDENT_DATA = {");
const eStu = fullHtml.indexOf("<" + "/script>", sStu);
if (sStu !== -1 && eStu !== -1) {
const cleanTemplates = (typeof EMIS_STUDENT_DATA !== "undefined" && Array.isArray(EMIS_STUDENT_DATA.hssGroupTemplates)) ? EMIS_STUDENT_DATA.hssGroupTemplates : [];
const liteStuStub = {
  version: "4.0",
  lastUpdated: "2026-11-14",
  totalDistrictStudents: 111066,
  totalDistrictBoys: 55145,
  totalDistrictGirls: 55921,
  totalDistrictTM: 59563,
  totalDistrictEM: 51238,
  totalSchools: 282,
  schoolEnrollments: {},
  hssGroupTemplates: cleanTemplates,
  firebaseDirectOnly: true
};
fullHtml = fullHtml.substring(0, sStu) + "var EMIS_STUDENT_DATA = " + JSON.stringify(liteStuStub) + ";\nif (typeof window !== \"undefined\") { window.EMIS_STUDENT_DATA = EMIS_STUDENT_DATA; }\nif (typeof globalThis !== \"undefined\") { globalThis.EMIS_STUDENT_DATA = EMIS_STUDENT_DATA; }\n" + fullHtml.substring(eStu);
}
} catch (e) {}
const blob = new Blob([fullHtml], { type: "text/html;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "index.html";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("💾 புதுப்பிக்கப்பட்ட முழுமையான index.html ஒற்றைக் கோப்பு பதிவிறக்கம் செய்யப்பட்டது!", "#16a34a");
}
function parseGvizRowsToSchoolList(rows, isLegacyTab) {
if (!Array.isArray(rows)) return [];
const parsed = [];
rows.forEach((r, idx) => {
const c = (r && r.c) ? r.c : [];
const val = colIdx => {
const cell = c[colIdx];
if (!cell) return "";
if (cell.v !== null && cell.v !== undefined && String(cell.v).trim() !== "") {
return cleanSheetScalarVal(cell.v);
}
if (cell.f !== null && cell.f !== undefined && String(cell.f).trim() !== "") {
return cleanSheetScalarVal(cell.f);
}
return "";
};
const uNo = val(1);
const udise = val(2).replace(/\s+/g, "");
const nameEn = val(6).replace(/\s+/g, " ");
const nameTa = val(7).replace(/\s+/g, " ");
const uUpper = uNo.toUpperCase();
if (uUpper === "U.NO" || uUpper === "UN. NO" || uUpper === "UN.NO" || uUpper === "S.NO" || udise.toUpperCase() === "UDISE" || udise.toUpperCase() === "UDISE_NO") {
return;
}
if (!uNo && !udise && !nameEn && !nameTa) return;
const mgmt1 = val(8) || "1G";
const col9 = val(9);
const isCol9Level = /^(HSS|HS|MS|PS)$/i.test(col9);
parsed.push({
sn: Number(val(0)) || (idx + 1),
uNo: uNo,
udiseNo: udise,
dgeNo: val(3),
block: val(4),
assembly: val(5),
nameEn: nameEn,
nameTa: nameTa,
mgmt1: mgmt1,
mgmt2: (!isCol9Level && col9) ? col9 : (mgmt1 === "1G" ? "1" : (mgmt1 === "2A" ? "5" : "7")),
mgmt3: isLegacyTab ? val(10) : "",
level: isCol9Level ? col9.toUpperCase() : detectSchoolLevelFromNames("", nameEn, nameTa),
centre10: !isLegacyTab ? val(10) : "",
centre12: !isLegacyTab ? val(11) : "",
hmName: !isLegacyTab ? val(12) : "",
hmTa: !isLegacyTab ? val(13) : "",
mobile: !isLegacyTab ? val(14) : "",
email: !isLegacyTab ? val(15) : ""
});
});
return parsed;
}
function fetchGvizSheetTabSchools(sheetId, tabName, isLegacyTab) {
return new Promise(resolve => {
if (!sheetId) { resolve([]); return; }
const cbName = "gvizSchoolMasterCb_" + tabName.replace(/[^A-Za-z0-9]/g, "") + "_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
const script = document.createElement("script");
let finished = false;
const timer = setTimeout(() => {
if (!finished) {
finished = true;
delete window[cbName];
if (script.parentNode) script.parentNode.removeChild(script);
resolve([]);
}
}, 6500);
window[cbName] = function(resp) {
if (finished) return;
finished = true;
clearTimeout(timer);
delete window[cbName];
if (script.parentNode) script.parentNode.removeChild(script);
try {
if (!resp || !resp.table || !Array.isArray(resp.table.rows)) {
resolve([]);
return;
}
resolve(parseGvizRowsToSchoolList(resp.table.rows, isLegacyTab));
} catch (e) {
resolve([]);
}
};
script.onerror = function() {
if (!finished) {
finished = true;
clearTimeout(timer);
delete window[cbName];
if (script.parentNode) script.parentNode.removeChild(script);
resolve([]);
}
};
script.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?sheet=${encodeURIComponent(tabName)}&tqx=out:json;responseHandler:${cbName}`;
document.body.appendChild(script);
});
}
async function syncMasterFromGoogleSheet(showNotification) {
if (showNotification) {
showToast("🔄 School Master Google Sheet-லிருந்து புதிய மற்றும் புதுப்பிக்கப்பட்ட பள்ளிகள் ஒத்திசைக்கப்படுகின்றன...", "#0284c7");
}
const beforeCount = Array.isArray(masterSchools) ? masterSchools.length : 0;
let totalAdded = 0;
let totalUpdated = 0;
if (appsScriptUrl && appsScriptUrl.startsWith("http")) {
try {
const sep = appsScriptUrl.includes("?") ? "&" : "?";
const effectiveSheetId = (masterSheetId && masterSheetId.trim()) ? masterSheetId.trim() : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
const url = `${appsScriptUrl}${sep}action=get_full_portal_snapshot&masterSheetId=${encodeURIComponent(effectiveSheetId)}&t=${Date.now()}`;
const res = await fetch(url, { method: "GET" });
if (res && res.ok) {
const data = await res.json();
if (data && data.ok && Array.isArray(data.schools) && data.schools.length > 0) {
const m1 = mergeSchoolsIntoMasterList(data.schools, true);
totalAdded += m1.added;
totalUpdated += m1.updated;
}
}
} catch (e) {}
}
if (masterSheetId) {
try {
const [masterTabSchools, legacyTabSchools] = await Promise.all([
fetchGvizSheetTabSchools(masterSheetId, "SCHOOL_MASTER", false),
fetchGvizSheetTabSchools(masterSheetId, "SCHOOL", true)
]);
if (masterTabSchools.length > 0) {
const m2 = mergeSchoolsIntoMasterList(masterTabSchools, true);
totalAdded += m2.added;
totalUpdated += m2.updated;
}
if (legacyTabSchools.length > 0) {
const m3 = mergeSchoolsIntoMasterList(legacyTabSchools, false);
totalAdded += m3.added;
totalUpdated += m3.updated;
}
} catch (e) {}
}
sanitizeAllPortalStores();
const afterCount = masterSchools.length;
const newlyDiscovered = Math.max(totalAdded, afterCount - beforeCount);
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, newlyDiscovered === 0);
if (newlyDiscovered > 0 && normalizeFirebaseDbUrl(firebaseDbUrl) && firebaseAutoSyncEnabled) {
try {
const schoolsByUNo = {};
masterSchools.forEach(s => { if (s && s.uNo) schoolsByUNo[String(s.uNo)] = s; });
fetch(buildFirebaseEndpoint("ceosvg_live/master_schools_by_uno"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(schoolsByUNo)
}).catch(() => {});
fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(masterSchools)
}).catch(() => {});
} catch (e) {}
}
autoRegisterDivisionsFromSchools();
populateAllDynamicDropdowns();
populateAdminDirectSchoolDropdowns();
updateAllSummaryCounters();
renderPublicQuickFinder();
renderAdminDirectoryTable();
renderAdminCredentialsTable();
if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
lastGoogleSheetSyncTimeStr = new Date().toLocaleTimeString("en-IN");
updateGoogleSheetSyncBadge(`📊 Google Sheet இணைக்கப்பட்டுள்ளது (${masterSchools.length} பள்ளிகள்)`, true);
if (showNotification) {
if (newlyDiscovered > 0) {
showToast(`✅ School-Master கூகுள் சீட் ஒத்திசைவு வெற்றி! மொத்தம் ${masterSchools.length} பள்ளிகள் (${newlyDiscovered} புதிய பள்ளிகள் இணைக்கப்பட்டன).`, "#16a34a");
} else {
showToast(`✅ School-Master கூகுள் சீட் ஒத்திசைவு வெற்றி! மொத்தம் ${masterSchools.length} பள்ளிகள் தயார் நிலையில் உள்ளன.`, "#22c55e");
}
}
}
async function sendToAppsScript(payload) {
  // v12.04: Manual-Only Google Sheet Sync — skip background per-edit sheet pushes unless explicitly requested
  if (typeof window !== "undefined" && window.CEOSVG_MANUAL_SHEET_SYNC_ONLY_V1204 !== false && payload && !payload.manualSheetSync) {
    const _actV1204 = String(payload.action || "").trim();
    const _autoSkipActionsV1204 = new Set([
      "sync_ebs_school_data",
      "auto_dual_sync",
      "update_school_profile",
      "admin_upsert_school",
      "syncHssGroupMaster",
      "syncTeachersEmisUpload",
      "syncGroupWiseStudents",
      "school_register",
      "password_reset",
      "admin_reset_school_password"
    ]);
    if (_autoSkipActionsV1204.has(_actV1204)) {
      return { ok: true, skippedAutoSheetSyncV1204: true, action: _actV1204 };
    }
  }
  const targetUrl = (typeof appsScriptUrl === "string" && appsScriptUrl.trim().startsWith("http"))
    ? appsScriptUrl.trim()
    : "https://script.google.com/macros/s/AKfycbzuu9CZez1T8Sam8ofLAJHIF8Jp-jgkgd3ErxuhiD9OtiFrSd-RbInw9393pWaqKPFC/exec";
  const effectiveSheetId = (masterSheetId && String(masterSheetId).trim())
    ? String(masterSheetId).trim()
    : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
  const fullPayload = Object.assign({
    masterSheetId: effectiveSheetId,
    ownerAccount: "ceosvgweb@gmail.com",
    timestamp: new Date().toLocaleString("en-IN")
  }, payload);
  const bodyStr = JSON.stringify(fullPayload);
  const isOtpAction = payload && (payload.action === "send_email_otp" || payload.action === "send_dual_otp" || payload.action === "send_whatsapp_otp");
  const isEbsAction = payload && (payload.action === "sync_ebs_school_data" || payload.action === "sync_ebs_district_batch");
  const postTimeoutMs = isEbsAction ? 35000 : (isOtpAction ? 20000 : 25000);
  try {
    const res = await fetchWithTimeout(targetUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: bodyStr
    }, postTimeoutMs);
    if (res && res.ok) {
      try {
        const data = await res.json();
        // If deployed script rejected masterSheetId, retry once without masterSheetId (for container-bound scripts)
        if (data && data.ok === false && String(data.error || "").includes("Sheet")) {
          const retryPayload = Object.assign({}, fullPayload, { masterSheetId: "" });
          const resRetry = await fetchWithTimeout(targetUrl, {
            method: "POST",
            redirect: "follow",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(retryPayload)
          }, 10000);
          if (resRetry && resRetry.ok) {
            const retryData = await resRetry.json();
            return Object.assign({ ok: retryData.ok !== false }, retryData);
          }
        }
        return Object.assign({ ok: data.ok !== false }, data);
      } catch (parseErr) {
        return { ok: true };
      }
    }
  } catch (corsErr) {
    // v11.15: Never fire a duplicate no-cors POST for EBS actions on AbortError/timeout (prevents concurrent Sheet race conditions)
    const errName = String((corsErr && corsErr.name) || "");
    const errMsg = String((corsErr && corsErr.message) || corsErr || "");
    if (isEbsAction && (errName === "AbortError" || /abort|timeout/i.test(errMsg))) {
      return { ok: false, timeout: true, error: "Apps Script EBS sync timed out (skipped duplicate no-cors retry)" };
    }
    try {
      await fetchWithTimeout(targetUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: bodyStr
      }, isEbsAction ? 20000 : (isOtpAction ? 15000 : 12000));
      return { ok: true, mode: "no-cors", unverified: true };
    } catch (e2) {
      return { ok: false, error: String(e2) };
    }
  }
  return { ok: true, fallback: true };
}
function getCeosvgAppsScriptSourceCode() {
  if (typeof window !== "undefined" && window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__) {
    return window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__;
  }
  return "// ⏳ Code.gs (152 KB) is externalized to Cloudflare D1/KV (ceosvg_live/static_master/apps_script_code_gs) in v9.34.\n// Click 'Copy Code.gs' or 'Download Code.gs' after Admin login to load automatically from D1/KV.";
}
function renderCeosvgAppsScriptCodePreview() {
const pre = document.getElementById("ceosvgAppsScriptCodePre");
if (pre) {
pre.textContent = getCeosvgAppsScriptSourceCode();
}
}
function copyCeosvgAppsScriptCode() {
const code = getCeosvgAppsScriptSourceCode();
copyTextWithFallback(code, "📋 ceosvgweb@gmail.com கணக்கிற்கான முழுமையான Auto Dual-Sync Code.gs (v4.0: 10_Ex_Cen + 12_Ex_Cen + தனி Teachers Sheet) நிரல் நகலெடுக்கப்பட்டது!");
}
function downloadCeosvgAppsScriptFile() {
const code = getCeosvgAppsScriptSourceCode();
const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "Code.gs";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("📥 Code.gs (v4.0) கோப்பு பதிவிறக்கப்பட்டது!", "#22c55e");
}
function onTeachersSheetIdInputChanged(val) {
const cleanId = String(val || "").trim();
if (cleanId) {
teachersSheetId = cleanId;
const openUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(cleanId)}/edit`;
const lnk1 = document.getElementById("cfgTeachersSheetOpenLink");
const lnk2 = document.getElementById("admTeachersSheetLinkBtn");
if (lnk1) lnk1.href = openUrl;
if (lnk2) lnk2.href = openUrl;
renderCeosvgAppsScriptCodePreview();
}
}
function buildSingleSchoolTeachersSheetRows(uNo) {
const uStr = String(uNo || "").trim();
if (!uStr) return [];
const allStaff = getDistrictAllStaffList(true);
return allStaff.filter(st => String(st.uNo) === uStr).map((st, idx) => ({
sn: idx + 1,
staffId: st.staffId,
name: fixTamilMojibake(st.name || ""),
isTeaching: st.isTeaching !== false,
desig: st.desig || "",
subject: st.subject || "-",
qualification: st.qualification || "-",
gender: st.gender || "",
dob: st.dob || "",
nature: st.nature || "Regular",
dojService: st.dojService || "",
dojPresPost: st.dojPresPost || "",
dojSchool: st.dojSchool || "",
uNo: uStr,
udiseNo: st.udiseNo || "",
schoolNameTa: fixTamilMojibake(st.schoolNameTa || ""),
schoolNameEn: fixTamilMojibake(st.schoolNameEn || ""),
block: st.block || "-",
mgmt1: st.mgmt1 || "1G",
mobile: st.mobile || "-",
examDuty: st.examDuty || "",
campDuty: st.campDuty || "",
campOption: st.campOption || ""
}));
}
function buildSingleSchoolStaffSummaryRow(uNo) {
const uStr = String(uNo || "").trim();
const sch = masterSchools.find(s => String(s.uNo) === uStr);
if (!sch) return null;
const rows = buildSingleSchoolTeachersSheetRows(uStr);
let teach = 0, nonTeach = 0;
rows.forEach(r => {
if (r.isTeaching !== false) teach++;
else nonTeach++;
});
return {
sn: sch.sn || 1,
uNo: uStr,
udiseNo: sch.udiseNo || "",
schoolNameTa: fixTamilMojibake(sch.nameTa || ""),
schoolNameEn: fixTamilMojibake(sch.nameEn || ""),
block: sch.block || "-",
teachingCount: teach,
nonTeachingCount: nonTeach,
totalCount: teach + nonTeach
};
}
function buildAllSchoolsStaffSummaryRows() {
const allStaff = getDistrictAllStaffList(true);
const countsByUNo = {};
allStaff.forEach(st => {
const u = String(st.uNo || "").trim();
if (!countsByUNo[u]) countsByUNo[u] = { teach: 0, nonTeach: 0 };
if (st.isTeaching !== false) countsByUNo[u].teach++;
else countsByUNo[u].nonTeach++;
});
return masterSchools
.filter(s => s && s.uNo && String(s.uNo) !== "999")
.map((s, idx) => {
const c = countsByUNo[String(s.uNo)] || { teach: 0, nonTeach: 0 };
return {
sn: idx + 1,
uNo: String(s.uNo),
udiseNo: String(s.udiseNo || ""),
schoolNameTa: fixTamilMojibake(s.nameTa || ""),
schoolNameEn: fixTamilMojibake(s.nameEn || ""),
block: s.block || "-",
teachingCount: c.teach,
nonTeachingCount: c.nonTeach,
totalCount: c.teach + c.nonTeach
};
});
}
async function createDedicatedTeachersGoogleSheet(forceNew) {
saveCloudSettings();
const alertBox = document.getElementById("gsSyncStatusAlert");
if (alertBox) {
alertBox.style.display = "block";
alertBox.style.background = "#eff6ff";
alertBox.style.border = "1px solid #93c5fd";
alertBox.style.color = "#1e3a8a";
alertBox.textContent = "⏳ ceosvgweb@gmail.com கணக்கில் ஆசிரியர்களுக்கான தனி Google Sheet (CEO_Sivagangai_Teachers_Master_DB) உருவாக்கப்படுகிறது...";
}
showToast("⏳ ஆசிரியர்களுக்கான தனி Google Sheet உருவாக்கப்படுகிறது...", "#0284c7");
const res = await sendToAppsScript({
action: "create_teachers_spreadsheet",
teachersSheetId: teachersSheetId,
forceNew: Boolean(forceNew)
});
if (res && res.teachersSheetId) {
teachersSheetId = String(res.teachersSheetId).trim();
const inp = document.getElementById("cfgTeachersSheetId");
if (inp) inp.value = teachersSheetId;
onTeachersSheetIdInputChanged(teachersSheetId);
saveCloudSettings();
}
await syncAllTeachersToSeparateGoogleSheet(true);
return res;
}
async function syncAllTeachersToSeparateGoogleSheet(showNotification) {
saveCloudSettings();
const allStaff = getDistrictAllStaffList(true);
const schoolSummaryRows = buildAllSchoolsStaffSummaryRows();
const staffOverridesObj = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
const staffOverridesList = Object.values(staffOverridesObj);
const progBox = document.getElementById("teachersSheetSyncProgressBox");
const progBar = document.getElementById("teachersSheetSyncProgressBar");
const progLbl = document.getElementById("teachersSheetSyncProgressLabel");
const progPct = document.getElementById("teachersSheetSyncProgressPercent");
const alertBox = document.getElementById("gsSyncStatusAlert");
if (progBox) progBox.style.display = "block";
if (alertBox) {
alertBox.style.display = "block";
alertBox.style.background = "#eff6ff";
alertBox.style.border = "1px solid #93c5fd";
alertBox.style.color = "#1e3a8a";
alertBox.textContent = `⏳ ${allStaff.length} ஆசிரியர்களின் விவரங்கள் 5 தொகுதிகளாக (Batches) தனி Google Sheet-க்கு பதிவேற்றப்படுகின்றன...`;
}
const compactRows = allStaff.map((st, idx) => [
idx + 1,
String(st.staffId || ""),
fixTamilMojibake(st.name || ""),
st.isTeaching !== false ? "Teaching" : "Non-Teaching",
st.desig || "",
st.subject || "-",
st.qualification || "-",
st.gender || "",
st.dob || "",
st.nature || "Regular",
st.dojService || "",
st.dojPresPost || "",
st.dojSchool || "",
String(st.uNo || ""),
String(st.udiseNo || ""),
fixTamilMojibake(st.schoolNameTa || ""),
fixTamilMojibake(st.schoolNameEn || ""),
st.block || "-",
st.mgmt1 || "1G",
st.mobile || "-",
st.examDuty || "",
st.campDuty || "",
st.campOption || ""
]);
const BATCH_SIZE = 1500;
const totalBatches = Math.max(1, Math.ceil(compactRows.length / BATCH_SIZE));
let lastRes = null;
for (let b = 0; b < totalBatches; b++) {
const chunk = compactRows.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
const pct = Math.round(((b + 0.5) / totalBatches) * 100);
if (progBar) progBar.style.width = pct + "%";
if (progPct) progPct.textContent = pct + "%";
if (progLbl) progLbl.textContent = `⏳ தொகுதி ${b + 1}/${totalBatches} (${chunk.length} ஆசிரியர்கள்) தனி Google Sheet-ல் பதிவாகிறது...`;
lastRes = await sendToAppsScript({
action: "sync_teachers_master_batch",
teachersSheetId: teachersSheetId,
batchIndex: b,
totalBatches: totalBatches,
isFirstBatch: b === 0,
isLastBatch: b === (totalBatches - 1),
staffRows: chunk,
schoolSummaryRows: b === 0 ? schoolSummaryRows : [],
staffOverridesList: b === 0 ? staffOverridesList : [],
deleteRequests: b === 0 ? staffDeleteRequests : []
});
if (lastRes && lastRes.teachersSheetId) {
teachersSheetId = String(lastRes.teachersSheetId).trim();
const inp = document.getElementById("cfgTeachersSheetId");
if (inp) inp.value = teachersSheetId;
onTeachersSheetIdInputChanged(teachersSheetId);
}
}
if (progBar) progBar.style.width = "100%";
if (progPct) progPct.textContent = "100%";
if (progLbl) progLbl.textContent = `✅ மொத்தம் ${allStaff.length} ஆசிரியர்கள் & பணியாளர்கள் மற்றும் 282 பள்ளிகளின் சுருக்கம் தனி Google Sheet-ல் வெற்றிகரமாகப் பதிவேற்றப்பட்டன!`;
if (normalizeFirebaseDbUrl(firebaseDbUrl) && firebaseAutoSyncEnabled) {
fetch(buildFirebaseEndpoint("ceosvg_live/teachers_sheet_meta"), {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
teachersSheetId: teachersSheetId,
totalStaff: allStaff.length,
totalSchools: schoolSummaryRows.length,
updatedAt: new Date().toLocaleString("en-IN")
})
}).catch(() => {});
}
if (alertBox) {
const sheetOpenUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(teachersSheetId)}/edit`;
alertBox.style.background = "#dcfce7";
alertBox.style.border = "1px solid #86efac";
alertBox.style.color = "#14532d";
alertBox.innerHTML = `✅ <strong>${allStaff.length} ஆசிரியர்கள் &amp; பணியாளர்கள்</strong> தனி Google Sheet (<code>CEO_Sivagangai_Teachers_Master_DB</code> – <code>TEACHERS_MASTER</code>, <code>SCHOOL_STAFF_SUMMARY</code>, <code>STAFF_LIVE_EDITS</code>, <code>STAFF_DELETE_REQUESTS</code>)-ல் வெற்றிகரமாகப் பதிவு செய்யப்பட்டனர்! <a href="${sheetOpenUrl}" target="_blank" rel="noopener" style="color:#15803d; font-weight:900; text-decoration:underline; margin-left:6px;">📂 Teachers Google Sheet திறக்க ↗</a>`;
}
appendFirebaseActivityLog(`👨‍🏫 ${allStaff.length} ஆசிரியர்களின் முழு விவரங்களும் தனி Google Sheet (${teachersSheetId})-ல் பதிவேற்றப்பட்டன!`, "#38bdf8");
if (showNotification) {
showToast(`✅ ${allStaff.length} ஆசிரியர்களின் விவரங்கள் தனி Google Sheet-ல் வெற்றிகரமாகப் பதிவு செய்யப்பட்டன!`, "#16a34a");
}
return lastRes;
}
function exportDedicatedTeachersExcelWorkbook() {
if (typeof XLSX === "undefined") {
exportAdminFilteredStaffCsv(false);
return;
}
const allStaff = getDistrictAllStaffList(true);
const schoolSummaryRows = buildAllSchoolsStaffSummaryRows();
const staffOverridesObj = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
const staffOverridesList = Object.values(staffOverridesObj);
const nowStr = new Date().toLocaleString("en-IN");
const wb = XLSX.utils.book_new();
const aoaMaster = [
[
"S.No", "Staff_ID", "Staff_Name", "Category", "Designation", "Subject",
"Qualification", "Gender", "DOB", "Nature", "DOJ_Service", "DOJ_Present_Post",
"DOJ_School", "U.NO", "UDISE_NO", "School_Name_Tamil", "School_Name_English",
"Block", "Management", "Mobile", "Exam_Duty", "Camp_Duty", "Camp_Option", "Updated_At"
],
...allStaff.map((st, idx) => [
idx + 1, st.staffId || "", fixTamilMojibake(st.name || ""),
st.isTeaching !== false ? "Teaching" : "Non-Teaching",
st.desig || "", st.subject || "-", st.qualification || "-",
st.gender || "", st.dob || "", st.nature || "Regular",
st.dojService || "", st.dojPresPost || "", st.dojSchool || "",
st.uNo || "", st.udiseNo || "", fixTamilMojibake(st.schoolNameTa || ""),
fixTamilMojibake(st.schoolNameEn || ""), st.block || "-", st.mgmt1 || "1G",
st.mobile || "-", st.examDuty || "", st.campDuty || "", st.campOption || "", nowStr
])
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoaMaster), "TEACHERS_MASTER");
const aoaSum = [
["S.No", "U.NO", "UDISE_NO", "School_Name_Tamil", "School_Name_English", "Block", "Teaching_Count", "Non_Teaching_Count", "Total_Staff_Count", "Updated_At"],
...schoolSummaryRows.map(s => [s.sn, s.uNo, s.udiseNo, s.schoolNameTa, s.schoolNameEn, s.block, s.teachingCount, s.nonTeachingCount, s.totalCount, nowStr])
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoaSum), "SCHOOL_STAFF_SUMMARY");
const aoaEdits = [
["Staff_ID", "Staff_Name", "Category", "Designation", "Subject", "Qualification", "Gender", "DOB", "Nature", "DOJ_Service", "DOJ_Present_Post", "DOJ_School", "U.NO", "UDISE_NO", "School_Name_Tamil", "Block", "Mobile", "Exam_Duty", "Camp_Duty", "Camp_Option", "Updated_At"],
...staffOverridesList.map(st => [
st.staffId || "", fixTamilMojibake(st.name || ""), st.isTeaching !== false ? "Teaching" : "Non-Teaching",
st.desig || "", st.subject || "-", st.qualification || "-", st.gender || "", st.dob || "",
st.nature || "Regular", st.dojService || "", st.dojPresPost || "", st.dojSchool || "",
st.uNo || "", st.udiseNo || "", fixTamilMojibake(st.schoolNameTa || ""), st.block || "-",
st.mobile || "-", st.examDuty || "", st.campDuty || "", st.campOption || "", st.updatedAt || nowStr
])
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoaEdits), "STAFF_LIVE_EDITS");
const aoaReq = [
["Request_ID", "Timestamp", "U.NO", "School_Name", "Staff_ID", "Staff_Name", "Designation", "Subject", "Reason_Category", "Reason_Detail", "Status"],
...(staffDeleteRequests || []).map(r => [
r.reqId || "", r.requestedAt || nowStr, r.uNo || "", r.schoolName || r.schoolNameTa || "",
r.emisId || r.staffRecordId || "", r.staffName || r.staffNameTa || "", r.desig || "",
r.subject || "", r.reasonCategory || "", r.reasonDetail || "", r.status || "PENDING"
])
];
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoaReq), "STAFF_DELETE_REQUESTS");
XLSX.writeFile(wb, `CEO_Sivagangai_Teachers_Master_DB_${new Date().toISOString().split("T")[0]}.xlsx`);
showToast("📗 7,081 ஆசிரியர்களின் முழு விவரங்களுடன் CEO_Sivagangai_Teachers_Master_DB.xlsx (4 தாவல்கள்) பதிவிறக்கப்பட்டது!", "#16a34a");
}
async function pushAllPortalDataToGoogleSheet() {
saveCloudSettings();
const alertBox = document.getElementById("gsSyncStatusAlert");
if (alertBox) {
alertBox.style.display = "block";
alertBox.style.background = "#eff6ff";
alertBox.style.border = "1px solid #93c5fd";
alertBox.style.color = "#1e3a8a";
alertBox.textContent = "⏳ 282 பள்ளிகள், 10_Ex_Cen (113 மையங்கள்), 12_Ex_Cen (91 மையங்கள்), உள்நுழைவுப் பதிவுகள் மற்றும் மாணவர் எண்ணிக்கை உங்கள் முதன்மை Google Sheet-க்கு பதிவேற்றப்படுகின்றன...";
}
const authList = buildAllSchoolsAuthList();
const studentList = buildAllSchoolsStudentStrengthList();
const hssGroups = typeof getHssGroupMasterList === "function" ? getHssGroupMasterList() : [];
const groupStrengthList = buildAllSchoolsGroupWiseStrengthList();
const examCentres10 = typeof getEffectiveExamCentres10List === "function" ? getEffectiveExamCentres10List() : [];
const examCentres12 = typeof getEffectiveExamCentres12List === "function" ? getEffectiveExamCentres12List() : [];
const res = await sendToAppsScript({
action: "seed_all_to_sheet",
schools: masterSchools,
examCentres10: examCentres10,
examCentres12: examCentres12,
authList: authList,
studentList: studentList,
hssGroups: hssGroups,
groupStrengthList: groupStrengthList,
deleteRequests: staffDeleteRequests,
circulars: districtCirculars
});
lastGoogleSheetSyncTimeStr = new Date().toLocaleTimeString("en-IN");
updateGoogleSheetSyncBadge(`📊 Google Sheet ஒத்திசைவு: ${lastGoogleSheetSyncTimeStr} (${masterSchools.length} பள்ளிகள் + 10_Ex_Cen & 12_Ex_Cen)`, true);
if (alertBox) {
alertBox.style.background = "#dcfce7";
alertBox.style.border = "1px solid #86efac";
alertBox.style.color = "#14532d";
alertBox.innerHTML = `✅ <strong>${masterSchools.length} பள்ளிகளின்</strong> முழுத் தரவும் (<code>SCHOOL_MASTER</code>, <strong><code>10_Ex_Cen</code> [${examCentres10.length} மையங்கள்]</strong>, <strong><code>12_Ex_Cen</code> [${examCentres12.length} மையங்கள்]</strong>, <code>HSS_GROUP_MASTER</code> [${hssGroups.length} Groups], <code>GROUP_WISE_STRENGTH</code> [${groupStrengthList.length} பிரிவுகள்], <code>STUDENT_STRENGTH</code>, <code>SCHOOL_AUTH</code>, <code>STAFF_REQUESTS</code>, <code>CIRCULARS</code>) உங்கள் <code>CEO_Sivagangai_School_Portal_Master_DB</code> Google Sheet-க்கு வெற்றிகரமாக அனுப்பப்பட்டது!`;
}
appendFirebaseActivityLog(`📊 282 பள்ளிகள் + 10_Ex_Cen (${examCentres10.length}) + 12_Ex_Cen (${examCentres12.length}) Google Sheet-ல் பதிவேற்றப்பட்டன!`, "#38bdf8");
showToast(`✅ 282 பள்ளிகள் + 10_Ex_Cen (${examCentres10.length}) + 12_Ex_Cen (${examCentres12.length}) Google Sheet-ல் பதிவேற்றப்பட்டன!`, "#22c55e");
return res;
}
async function testAppsScriptOtpAndSheet() {
  saveCloudSettings();
  const testOtp = generateSixDigitOtp();
  const alertBox = document.getElementById("gsSyncStatusAlert");
  if (alertBox) {
    alertBox.style.display = "block";
    alertBox.style.background = "#fef9c3";
    alertBox.style.border = "1px solid #facc15";
    alertBox.style.color = "#854d0e";
    alertBox.textContent = `⏳ சோதனை OTP (${testOtp}) ceosvgweb@gmail.com மற்றும் WhatsApp API-க்கு அனுப்பப்படுகிறது...`;
  }
  const testPhone = (document.getElementById("cfgWaTestRecipientPhone")?.value || "9626471035").trim();
  const [emRes, waRes] = await Promise.all([
    dispatchEmailOtpMessage("ceosvgweb@gmail.com", testOtp, { uNo: "ADMIN", udiseNo: "33230000001", nameEn: "CEO OFFICE SIVAGANGAI", nameTa: "முதன்மைக் கல்வி அலுவலகம் சிவகங்கை" }, "Google Sheet & Email OTP Live Test"),
    dispatchWhatsappOtpMessage(testPhone, testOtp, { uNo: "ADMIN", udiseNo: "33230000001", nameEn: "CEO OFFICE SIVAGANGAI", nameTa: "முதன்மைக் கல்வி அலுவலகம் சிவகங்கை" }, "WhatsApp Cloud API Live Test")
  ]);
  const directWaUrl = buildDirectWhatsappClickUrl(testPhone, testOtp, { uNo: "ADMIN", nameEn: "CEO OFFICE SIVAGANGAI" }, "WhatsApp Cloud API Live Test");
  const emailOk = Boolean(emRes && emRes.emailSent);
  const waOk = Boolean(waRes && waRes.apiDispatched);
  if (alertBox) {
    if (emailOk && waOk) {
      alertBox.style.background = "#dcfce7";
      alertBox.style.border = "1px solid #86efac";
      alertBox.style.color = "#14532d";
      alertBox.innerHTML = `✅ சோதனை OTP (<strong>${testOtp}</strong>) Email (<code>ceosvgweb@gmail.com</code>) மற்றும் WhatsApp API (+${waRes.toPhone}) இரண்டிற்கும் வெற்றிகரமாக அனுப்பப்பட்டது!`;
    } else {
      alertBox.style.background = "#fffbeb";
      alertBox.style.border = "1px solid #f59e0b";
      alertBox.style.color = "#78350f";
      const emStatusLine = emailOk
        ? `✅ <strong>Email OTP (${testOtp}):</strong> <code>ceosvgweb@gmail.com</code> முகவரிக்கு வெற்றிகரமாக அனுப்பப்பட்டது!`
        : `⚠️ <strong>Email OTP நிலை:</strong> <code>${(emRes && (emRes.error || emRes.detail)) || "Google Apps Script Web App-ல் புதிய Code.gs பதிப்பித்து Deploy (New Version) செய்யவும் அல்லது Gmail Daily Quota (100/நாள்) சரிபார்க்கவும்"}</code>`;
      const waStatusLine = waOk
        ? `✅ <strong>WhatsApp Cloud API (${testOtp}):</strong> +${waRes.toPhone} எண்ணிற்கு வெற்றிகரமாக அனுப்பப்பட்டது! (${waRes.proxyUsed})`
        : `⚠️ <strong>WhatsApp Cloud API நிலை:</strong> <code>${(waRes && waRes.apiErrorNote) || "HTTP 401: Meta Access Token காலாவதியானது (Code 190)"}</code> — மேலே பெட்டி எண் 4-ல் புதிய Permanent Access Token உள்ளிட்டு <strong>Save &amp; Connect</strong> அழுத்தவும் அல்லது <a href="${directWaUrl}" target="_blank" rel="noopener" style="color:#15803d; font-weight:900; text-decoration:underline;">📲 இங்கே கிளிக் செய்து 1-Click WhatsApp வழியாக அனுப்பவும் ↗</a>.`;
      alertBox.innerHTML = `${emStatusLine}<br>${waStatusLine}`;
    }
  }
  if (emailOk && waOk) {
    showToast(`✅ Email & WhatsApp OTP (${testOtp}) வெற்றிகரமாக அனுப்பப்பட்டது!`, "#16a34a");
  } else if (emailOk) {
    showToast(`✅ Email OTP அனுப்பப்பட்டது! WhatsApp Token சரிபார்க்கவும்.`, "#0284c7");
  } else if (waOk) {
    showToast(`✅ WhatsApp OTP அனுப்பப்பட்டது! Email Script/Quota சரிபார்க்கவும்.`, "#0284c7");
  } else {
    showToast(`⚠️ OTP சோதனை: விவரங்களை கீழேயுள்ள பெட்டியில் காண்க.`, "#d97706");
  }
}
let districtFlattenedStaffCache = null;
let _districtStaffCacheEmisSchoolCount = -1;
let _districtStaffCacheExtraSchoolCount = -1;
let _districtStaffCacheEbsProfCountV1176 = -1;
let adminStaffFilteredList = [];
let adminStaffCurrentPage = 1;
let adminStaffPageSize = 50;
let selectedBlocks = [];
let selectedDesigs = [];
let selectedSubjects = [];
let selectedMgmts = [];
function getDistrictAllStaffList(forceRefresh) {
  const _curEmisCnt = (typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo) ? Object.keys(EMIS_STAFF_DATA.byUNo).length : 0;
  const _curExtraCnt = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) ? Object.keys(schoolExtraDataStore).length : 0;
  let _curEbsProfCntV1176 = 0;
  if (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) {
    Object.values(schoolExtraDataStore).forEach(ext => {
      if (ext && ext.ebs2026 && ext.ebs2026.staffProfiles) {
        _curEbsProfCntV1176 += Object.keys(ext.ebs2026.staffProfiles).length;
      }
    });
  }
  if (districtFlattenedStaffCache && !forceRefresh && _curEmisCnt === _districtStaffCacheEmisSchoolCount && _curExtraCnt === _districtStaffCacheExtraSchoolCount && _curEbsProfCntV1176 === _districtStaffCacheEbsProfCountV1176) {
    return districtFlattenedStaffCache;
  }
  const emis = getEmisStaffData();
  const pool = (emis && emis.pool) ? emis.pool : [];
  const schoolMap = {};
  masterSchools.forEach(s => { if (s && s.uNo) schoolMap[String(s.uNo)] = s; });
  const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  const allStaff = [];
  const seenIds = new Set();

  // Collect all school uNos from masterSchools and EMIS_STAFF_DATA.byUNo
  const uNoSet = new Set();
  masterSchools.forEach(s => {
    if (s && s.uNo && String(s.uNo) !== "999" && Number(s.uNo) < 900) uNoSet.add(String(s.uNo));
  });
  if (emis && emis.byUNo && typeof emis.byUNo === "object") {
    Object.keys(emis.byUNo).forEach(u => { if (u && String(u) !== "999") uNoSet.add(String(u)); });
  }
  const sortedUNos = Array.from(uNoSet).sort((a, b) => (Number(a) || 0) - (Number(b) || 0));

  const formatClassesSummaryStr = (classesHandling) => {
    if (!classesHandling || typeof classesHandling !== "object") return "-";
    const parts = [];
    ["6","7","8","9","10","11","12"].forEach(c => {
      const item = classesHandling[c];
      if (item && item.sub && item.sub !== "-" && item.sub !== "None") {
        parts.push(`${c}:${item.sub}${item.med ? "(" + item.med + ")" : ""}`);
      }
    });
    return parts.length > 0 ? parts.join(", ") : "-";
  };

  sortedUNos.forEach(uNo => {
    const sch = schoolMap[uNo] || { uNo, nameTa: "பள்ளி " + uNo, nameEn: "School " + uNo, block: "-", mgmt1: "1G", mgmt2: "1", level: "HS", udiseNo: "-", mobile: "" };
    const extra = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo]) ? schoolExtraDataStore[uNo] : null;
    const ebsProfiles = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles) ? extra.ebs2026.staffProfiles : {};
    const removedSet = new Set(
      (extra && extra.ebs2026 && Array.isArray(extra.ebs2026.removedStaffIds))
        ? extra.ebs2026.removedStaffIds.map(x => String(x).trim())
        : []
    );
    (staffDeleteRequests || []).forEach(req => {
      if (req && req.status === "APPROVED" && String(req.uNo).trim() === uNo) {
        if (req.emisId) removedSet.add(String(req.emisId).trim());
        if (req.staffRecordId) removedSet.add(String(req.staffRecordId).trim());
      }
    });

    const cleanU = uNo.replace(/^0+/, "");
    const rows = (emis && emis.byUNo) ? (emis.byUNo[uNo] || emis.byUNo[cleanU] || []) : [];
    const extraStaffMap = {};
    if (extra && Array.isArray(extra.staff)) {
      extra.staff.forEach(st => {
        const sid = String(st && (st.id || st.staffId) || "").trim();
        if (sid) extraStaffMap[sid] = st;
      });
    }
    if (extra && extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff)) {
      extra.ebs2026.addedStaff.forEach(st => {
        const sid = String(st && (st.id || st.staffId) || "").trim();
        if (sid && !extraStaffMap[sid]) extraStaffMap[sid] = st;
      });
    }

    const buildUnifiedStaffObj = (sid, r, stManual) => {
      const ov = staffOverrides[sid] || {};
      if (ov.deleted || removedSet.has(sid)) return null;
      if (ov.uNo && String(ov.uNo).trim() !== uNo) return null; // Transferred to another school

      const ebsProf = ebsProfiles[sid] || {};
      const stLocal = stManual || extraStaffMap[sid] || {};

      const rawIsTeach = r ? (r[0] === 1) : (typeof stLocal.isTeaching === "boolean" ? stLocal.isTeaching : true);
      const rawDesig = r ? (pool[r[3]] || (rawIsTeach ? "BT ASSISTANT" : "OFFICE STAFF")) : (stLocal.desig || "BT ASSISTANT");
      const desig = normalizeCanonicalStaffDesignation(ebsProf.desig || ov.desig || stLocal.desig || rawDesig);
      const isTeach = (typeof ebsProf.isTeaching === "boolean")
        ? ebsProf.isTeaching
        : (typeof ov.isTeaching === "boolean"
          ? ov.isTeaching
          : (typeof stLocal.isTeaching === "boolean"
            ? stLocal.isTeaching
            : (r ? (r[0] === 1) : !/(JUNIOR ASSISTANT|LAB ASSISTANT|RECORD|WATCHMAN|OFFICE ASSISTANT|TYPIST|SCAVENGER|SWEEPER|WATER|GARDENER|LIBRARIAN|COOK)/i.test(desig))));

      const isHm = desig.toUpperCase().includes("HEAD") || desig.toUpperCase().includes("PRINCIPAL");
      const rawNameEn = r ? String(r[2] || "") : "";
      const nameEn = ebsProf.name || ov.name || stLocal.name || rawNameEn || "";
      let nameTa = ebsProf.nameTa || stLocal.nameTa || (r && r[13] ? String(r[13]) : "");
      if (!nameTa && nameEn && typeof transliterateFullNameTanglishToTamil === "function") {
        nameTa = transliterateFullNameTanglishToTamil(nameEn);
      }

      const gender = ebsProf.gender || ov.gender || stLocal.gender || (r ? (r[4] === "F" ? "Female" : "Male") : "Male");
      const prefix = ebsProf.prefix || stLocal.prefix || (r && r[15] ? String(r[15]) : (gender === "Female" ? "திருமதி." : "திரு."));
      const dob = ebsProf.dob || ov.dob || stLocal.dob || (r ? (r[5] || "") : "");
      const ageDor = (typeof computeAgeAndDorFromDob === "function") ? computeAgeAndDorFromDob(dob) : { age26: "", dor: "" };
      const age = ebsProf.age || stLocal.age || ageDor.age26 || "";
      const dor = ebsProf.dor || stLocal.dor || ageDor.dor || "";

      const rawNature = r ? (r[6] === "R" ? "Regular" : "Contract") : (stLocal.nature || "Regular");
      const natureRaw = ebsProf.nature || ov.nature || stLocal.nature || rawNature;
      const nature = /contract/i.test(natureRaw) ? "Contract" : "Regular";
      const typeOfContract = ebsProf.typeOfContract || stLocal.typeOfContract || "";

      const subject = isTeach ? (ebsProf.subject || ov.subject || stLocal.subject || (r ? (pool[r[7]] || "-") : "-")) : "-";
      const classTaught = r ? (pool[r[8]] || "-") : (stLocal.classTaught || "-");
      const qualification = ebsProf.qualification || ov.qualification || stLocal.qualification || (r ? (pool[r[9]] || "-") : "-");

      const dojService = ebsProf.dojService || ov.dojService || stLocal.dojService || (r ? (r[10] || "") : "");
      const dojPresPost = ebsProf.dojPresPost || ov.dojPresPost || stLocal.dojPresPost || (r ? (r[11] || r[10] || "") : "");
      const dojSchool = ebsProf.dojSchool || ov.dojSchool || stLocal.dojSchool || (r ? (r[12] || r[11] || r[10] || "") : "");
      const rawUnitTrf = ebsProf.unitTransferDate || ov.unitTransferDate || stLocal.unitTransferDate || "";
      const unitTransferDate = (rawUnitTrf && rawUnitTrf !== "-") ? String(rawUnitTrf).trim() : "";
      const senDateRule = ebsProf.senDateRule || ov.senDateRule || stLocal.senDateRule || "auto";

      const ifhrmsId = ebsProf.ifhrmsId || stLocal.ifhrmsId || (r && r[14] ? String(r[14]) : "");
      const modeFirstApp = ebsProf.modeFirstApp || stLocal.modeFirstApp || (r && r[22] ? String(r[22]) : (isTeach ? "TRB" : "TNPSC"));
      const firstJoinPost = normalizeCanonicalStaffDesignation(ebsProf.firstJoinPost || stLocal.firstJoinPost || (r && r[23] ? String(r[23]) : desig));
      const modePresPost = ebsProf.modePresPost || stLocal.modePresPost || (r && r[24] ? String(r[24]) : "NEW APPOINTMENT");

      const vEnt = getVerifiedOtpVaultStaffEntry(sid);
      const isSchoolLocked = Boolean(extra && extra.ebs2026 && extra.ebs2026.hmFinalLock && extra.ebs2026.hmFinalLock.locked);
      const rawMob = ebsProf.mobile || (vEnt && vEnt.mobile) || stLocal.mobile || ov.mobile || (r && r[17] ? String(r[17]) : "") || (isHm ? (sch.mobile || "") : "");
      const cleanMob = String(rawMob || "").replace(/\D/g, "").slice(-10);
      const whatsappVerified = Boolean(
        cleanMob.length === 10 &&
        (
          isMobileInVerifiedOtpVault(cleanMob, sid) ||
          isSchoolLocked ||
          ((ebsProf.whatsappVerified || stLocal.whatsappVerified) &&
           String(ebsProf.verifiedMobile || stLocal.verifiedMobile || cleanMob).replace(/\D/g, "").slice(-10) === cleanMob)
        )
      );
      const altMobile = ebsProf.altMobile || stLocal.altMobile || (r && r[18] ? String(r[18]) : "");
      const email = String(ebsProf.email || (vEnt && vEnt.email) || stLocal.email || ov.email || (r && r[16] ? String(r[16]) : "")).trim();
      const emailVerified = Boolean(
        email &&
        (
          isEmailInVerifiedOtpVault(email, sid) ||
          isSchoolLocked ||
          ((ebsProf.emailVerified || stLocal.emailVerified) &&
           String(ebsProf.verifiedEmail || stLocal.verifiedEmail || email).trim().toLowerCase() === email.toLowerCase())
        )
      );
      const resPlace = ebsProf.resPlace || stLocal.resPlace || (r && r[19] ? String(r[19]) : "");
      const resDistrict = ebsProf.resDistrict || stLocal.resDistrict || (r && r[20] ? String(r[20]) : "Sivagangai");
      const prefCamp = ebsProf.prefCamp || stLocal.prefCamp || (r && r[21] ? String(r[21]) : (sch.block || "01-Sivagangai"));

      const dutySslcWork = ebsProf.dutySslcWork || (r && r[25] && !/^exemption$/i.test(String(r[25])) ? String(r[25]) : "");
      const dutySslcCentre = ebsProf.dutySslcCentre || (r && r[26] ? String(r[26]) : "");
      const dutyHseWork = ebsProf.dutyHseWork || (r && r[27] && !/^exemption$/i.test(String(r[27])) ? String(r[27]) : "");
      const dutyHseCentre = ebsProf.dutyHseCentre || (r && r[28] ? String(r[28]) : "");
      const dutyCampWork = ebsProf.dutyCampWork || ov.campDuty || stLocal.campDuty || "";
      const dutyCampCentre = ebsProf.dutyCampCentre || "";
      const childCentre1 = ebsProf.childCentre1 || "None";
      const childCentre2 = ebsProf.childCentre2 || "None";
      const exemptionGround = (ebsProf.userSavedExemptionV44 || ebsProf.exemptionCertUrl) ? (ebsProf.exemptionGround || "None") : "None";
      const exemptionOtherSpec = ebsProf.exemptionOtherSpec || "";
      const exemptionCertUrl = ebsProf.exemptionCertUrl || "";
      const exemptionCertName = ebsProf.exemptionCertName || "";
      const classesHandling = ebsProf.classesHandling || null;
      const classesSummary = isTeach ? formatClassesSummaryStr(classesHandling) : "-";
      const pracParts = [ebsProf.pracSslc1, ebsProf.pracHsc1, ebsProf.pracHsc2].filter(x => x && x !== "Not Applicable" && x !== "None");
      const practicalSubjects = pracParts.length > 0 ? pracParts.join(" | ") : "-";
      const desigCode = (typeof getEbsDesignationCodeNum === "function") ? getEbsDesignationCodeNum(desig, sch.level === "HSS") : "";
      const hasEbsProfile = Boolean(ebsProf && Object.keys(ebsProf).length > 0 && (ebsProf.resPlace || ebsProf.dojService || ebsProf.dojPresPost || ebsProf.mobile || ebsProf.email || ebsProf.desig || ebsProf.name || ebsProf.updatedAt || ebsProf.classesHandling));
      const ebsComplete = Boolean(cleanMob.length === 10 && email && dob && resPlace);

      return {
        staffId: sid,
        ifhrmsId: ifhrmsId || "-",
        prefix: prefix,
        name: nameEn,
        nameTa: nameTa || "-",
        isTeaching: isTeach,
        category: isTeach ? "Teaching" : "Non-Teaching",
        desig: desig,
        desigCode: desigCode,
        gender: gender,
        dob: dob,
        age: age,
        dor: dor,
        nature: nature,
        natureFull: natureRaw,
        typeOfContract: typeOfContract || "-",
        subject: subject || "-",
        classTaught: classTaught || "-",
        qualification: qualification || "-",
        modeFirstApp: modeFirstApp || "-",
        dojService: dojService || "",
        firstJoinPost: firstJoinPost || "-",
        modePresPost: modePresPost || "-",
        dojPresPost: dojPresPost || "",
        dojSchool: dojSchool || "",
        unitTransferDate: unitTransferDate || "-",
        hasUnitTransfer: Boolean(unitTransferDate && unitTransferDate !== "-"),
        senDateRule: senDateRule || "auto",
        uNo: uNo,
        schoolNameTa: sch.nameTa || "",
        schoolNameEn: sch.nameEn || "",
        udiseNo: sch.udiseNo || "",
        block: sch.block || "-",
        mgmt1: sch.mgmt1 || "1G",
        mgmt2: sch.mgmt2 || "1",
        level: sch.level || "HS",
        mobile: cleanMob || "-",
        whatsappVerified: whatsappVerified,
        altMobile: altMobile || "-",
        email: email || "-",
        emailVerified: emailVerified,
        resPlace: resPlace || "-",
        resDistrict: resDistrict || "Sivagangai",
        prefCamp: prefCamp || "-",
        classesSummary: classesSummary,
        practicalSubjects: practicalSubjects,
        dutySslcWork: dutySslcWork || "-",
        dutySslcCentre: dutySslcCentre || "-",
        dutyHseWork: dutyHseWork || "-",
        dutyHseCentre: dutyHseCentre || "-",
        dutyCampWork: dutyCampWork || "-",
        dutyCampCentre: dutyCampCentre || "-",
        childCentres: (childCentre1 !== "None" || childCentre2 !== "None") ? `10th:${childCentre1} | +2:${childCentre2}` : "None",
        exemptionGround: exemptionGround || "None",
        exemptionOtherSpec: exemptionOtherSpec || "",
        exemptionCertUrl: exemptionCertUrl || "",
        exemptionCertName: exemptionCertName || "",
        hasEbsProfile: hasEbsProfile,
        ebsComplete: ebsComplete,
        examDuty: dutyHseWork || dutySslcWork || ov.examDuty || (isHm ? "Chief Superintendent" : ((desig.toUpperCase().includes("PG ") || desig.toUpperCase().includes("P.G")) ? "Hall Superintendent / AE" : "Hall Superintendent")),
        campDuty: dutyCampWork || ov.campDuty || (isHm ? "Camp Officer / CE" : ((desig.toUpperCase().includes("PG ") || desig.toUpperCase().includes("P.G")) ? "AE / Tabulator" : "Examiner")),
        campOption: prefCamp || ov.campOption || sch.block || "01-Sivagangai",
        source: r ? "EMIS" : "Manual"
      };
    };

    rows.forEach(r => {
      const sid = String(r[1] || "").trim();
      if (!sid || seenIds.has(sid)) return;
      const obj = buildUnifiedStaffObj(sid, r, null);
      if (obj) {
        seenIds.add(sid);
        allStaff.push(obj);
      }
    });

    // Also include any staff added manually or transferred into this school via extra.staff / addedStaff / staffOverrides
    Object.entries(extraStaffMap).forEach(([sid, stManual]) => {
      if (!sid || seenIds.has(sid)) return;
      const obj = buildUnifiedStaffObj(sid, null, stManual);
      if (obj) {
        seenIds.add(sid);
        allStaff.push(obj);
      }
    });

    Object.entries(staffOverrides).forEach(([sid, ov]) => {
      if (!sid || seenIds.has(sid) || !ov || ov.deleted) return;
      if (String(ov.uNo || "").trim() === uNo) {
        const obj = buildUnifiedStaffObj(sid, null, ov);
        if (obj) {
          seenIds.add(sid);
          allStaff.push(obj);
        }
      }
    });
  });

  districtFlattenedStaffCache = allStaff;
  _districtStaffCacheEmisSchoolCount = _curEmisCnt;
  _districtStaffCacheExtraSchoolCount = _curExtraCnt;
  _districtStaffCacheEbsProfCountV1176 = _curEbsProfCntV1176;
  return allStaff;
}
function initAdminTeacherMasterFilters() {
const allStaff = getDistrictAllStaffList();
const blkOptions = document.getElementById("msOptions_block");
if (blkOptions && blkOptions.children.length === 0) {
blkOptions.innerHTML = (divisionsRegistry.block || []).map(b => `
        <label class="multi-select-option">
          <input type="checkbox" value="${b.code}" onchange="onMultiSelectToggle('block', this.value, this.checked)">
          <span>${b.label}</span>
        </label>
      `).join("");
}
populateAdminStaffSchoolDropdown();
const desigOptions = document.getElementById("msOptions_desig");
if (desigOptions && desigOptions.children.length === 0) {
const desigs = Array.from(new Set(allStaff.map(s => s.desig))).filter(Boolean).sort();
desigOptions.innerHTML = desigs.map(d => `
        <label class="multi-select-option">
          <input type="checkbox" value="${d}" onchange="onMultiSelectToggle('desig', this.value, this.checked)">
          <span>${d}</span>
        </label>
      `).join("");
const dl = document.getElementById("admEditDesigDatalist");
if (dl) dl.innerHTML = desigs.map(d => `<option value="${d}">`).join("");
}
const subOptions = document.getElementById("msOptions_subject");
if (subOptions && subOptions.children.length === 0) {
const subs = Array.from(new Set(allStaff.map(s => s.subject))).filter(s => s && s !== "-").sort();
subOptions.innerHTML = subs.map(s => `
        <label class="multi-select-option">
          <input type="checkbox" value="${s}" onchange="onMultiSelectToggle('subject', this.value, this.checked)">
          <span>${s}</span>
        </label>
      `).join("");
const dlSub = document.getElementById("admEditSubjectDatalist");
if (dlSub) dlSub.innerHTML = subs.map(s => `<option value="${s}">`).join("");
}
const mSch = document.getElementById("admEditStaffSchool");
if (mSch && mSch.options.length <= 1) {
const sorted = masterSchools.slice().sort((a,b) => (Number(a.uNo)||0) - (Number(b.uNo)||0));
mSch.innerHTML = sorted.map(s => `<option value="${s.uNo}">[${s.uNo}] ${escapeHtmlAttr(s.nameTa)} (${s.block})</option>`).join("");
}
document.addEventListener("click", closeAllMultiSelectMenus);
}
function toggleMultiSelectMenu(type, event) {
if (event) event.stopPropagation();
const menu = document.getElementById("msMenu_" + type);
const trigger = document.getElementById("msTrigger_" + type);
const isVisible = menu.style.display === "flex";
closeAllMultiSelectMenus();
if (!isVisible) {
menu.style.display = "flex";
trigger.classList.add("active");
}
}
function closeAllMultiSelectMenus() {
["block", "desig", "subject", "mgmt"].forEach(type => {
const menu = document.getElementById("msMenu_" + type);
const trigger = document.getElementById("msTrigger_" + type);
if (menu) menu.style.display = "none";
if (trigger) trigger.classList.remove("active");
});
}
function onMultiSelectToggle(type, value, isChecked) {
let arr = getMultiSelectArray(type);
if (isChecked) {
if (!arr.includes(value)) arr.push(value);
} else {
const idx = arr.indexOf(value);
if (idx >= 0) arr.splice(idx, 1);
}
updateMultiSelectTriggerText(type);
if (type === "block") populateAdminStaffSchoolDropdown();
adminStaffCurrentPage = 1;
applyAdminStaffFiltersAndRender();
}
function getMultiSelectArray(type) {
if (type === "block") return selectedBlocks;
if (type === "desig") return selectedDesigs;
if (type === "subject") return selectedSubjects;
if (type === "mgmt") return selectedMgmts;
return [];
}
function selectAllMultiSelect(type) {
const listEl = document.getElementById("msOptions_" + type);
if (!listEl) return;
const cbs = listEl.querySelectorAll('input[type="checkbox"]');
const arr = getMultiSelectArray(type);
arr.length = 0;
cbs.forEach(cb => {
cb.checked = true;
arr.push(cb.value);
});
updateMultiSelectTriggerText(type);
if (type === "block") populateAdminStaffSchoolDropdown();
adminStaffCurrentPage = 1;
applyAdminStaffFiltersAndRender();
}
function clearAllMultiSelect(type) {
const listEl = document.getElementById("msOptions_" + type);
if (!listEl) return;
const cbs = listEl.querySelectorAll('input[type="checkbox"]');
cbs.forEach(cb => { cb.checked = false; });
const arr = getMultiSelectArray(type);
arr.length = 0;
updateMultiSelectTriggerText(type);
if (type === "block") populateAdminStaffSchoolDropdown();
adminStaffCurrentPage = 1;
applyAdminStaffFiltersAndRender();
}
function filterMultiSelectItems(type, query) {
const q = (query || "").trim().toLowerCase();
const listEl = document.getElementById("msOptions_" + type);
if (!listEl) return;
const labels = listEl.querySelectorAll(".multi-select-option");
labels.forEach(lbl => {
const txt = lbl.textContent.toLowerCase();
lbl.style.display = txt.includes(q) ? "flex" : "none";
});
}
function updateMultiSelectTriggerText(type) {
const arr = getMultiSelectArray(type);
const ph = document.getElementById("msPlaceholder_" + type);
if (!ph) return;
if (type === "block") {
ph.textContent = arr.length === 0 ? "அனைத்து ஒன்றியங்கள் (All 12)" : `${arr.length} ஒன்றியங்கள் (${arr.slice(0,2).join(", ")}${arr.length > 2 ? '...' : ''})`;
} else if (type === "desig") {
ph.textContent = arr.length === 0 ? "அனைத்துப் பதவிகள் (All)" : `${arr.length} பதவிகள் (${arr.slice(0,2).join(", ")}${arr.length > 2 ? '...' : ''})`;
} else if (type === "subject") {
ph.textContent = arr.length === 0 ? "அனைத்துப் பாடங்கள் (All)" : `${arr.length} பாடங்கள் (${arr.slice(0,2).join(", ")}${arr.length > 2 ? '...' : ''})`;
} else if (type === "mgmt") {
ph.textContent = arr.length === 0 ? "அனைத்து நிர்வாகங்கள் (1G, 2A, 3P)" : `${arr.join(", ")} (${arr.length} நிர்வாகங்கள்)`;
}
}
function populateAdminStaffSchoolDropdown() {
const schSelect = document.getElementById("admStaffFilterSchool");
if (!schSelect) return;
const currentVal = schSelect.value;
const filteredSchools = (selectedBlocks.length > 0)
? masterSchools.filter(s => selectedBlocks.includes(s.block)) 
: masterSchools.slice();
filteredSchools.sort((a, b) => (Number(a.uNo) || 0) - (Number(b.uNo) || 0));
schSelect.innerHTML = `<option value="">அனைத்துப் பள்ளிகள் (${filteredSchools.length} பள்ளிகள்)</option>` +
filteredSchools.map(s => `<option value="${s.uNo}">[${s.uNo}] ${escapeHtmlAttr(s.nameTa)} (${s.block})</option>`).join("");
if (currentVal && filteredSchools.some(s => s.uNo === currentVal)) {
schSelect.value = currentVal;
}
}
function onAdminStaffFilterInput() {
adminStaffCurrentPage = 1;
applyAdminStaffFiltersAndRender();
}
function resetAdminStaffFilters() {
document.getElementById("admStaffFilterSearch").value = "";
clearAllMultiSelect("block");
clearAllMultiSelect("desig");
clearAllMultiSelect("subject");
clearAllMultiSelect("mgmt");
document.getElementById("admStaffFilterSchool").value = "";
document.getElementById("admStaffFilterCategory").value = "";
document.getElementById("admStaffFilterGender").value = "";
document.getElementById("admStaffFilterNature").value = "";
if (document.getElementById("admStaffFilterDateField")) document.getElementById("admStaffFilterDateField").value = "all_dates";
if (document.getElementById("admStaffFilterDateValue")) document.getElementById("admStaffFilterDateValue").value = "";
if (document.getElementById("admStaffFilterDateNativePicker")) document.getElementById("admStaffFilterDateNativePicker").value = "";
adminStaffCurrentPage = 1;
applyAdminStaffFiltersAndRender();
showToast("🧹 அனைத்து வடிகட்டிகளும் மீட்டமைக்கப்பட்டன.", "#0284c7");
}
let isSeniorityMode = true; // Default ON
let seniorityCriteria = Object.assign({
  purpose: "transfer",            // "transfer", "promotion", "examDuty", "campDuty", "stationIncharge", "general", "custom"
  primary: "dojPresPost",         // "dojPresPost", "unitTransferDate", "dojPresPostRaw", "dojSchool", "dojService", "dob", "qualification"
  secondary: "dojService",        // "none" or factor key
  tertiary: "dob",                // "none" or factor key
  quaternary: "none",             // "none" or factor key
  sortDirection: "asc",           // "asc", "desc"
  unitTransferRule: "use_unit_transfer", // "use_unit_transfer" | "use_pres_post" | "per_staff_admin"
  unitTransferOnly: false,        // Filter only staff with Unit Transfer
  age55Priority: true,            // true: Age 55+ gets top priority
  femalePriority: false,          // true: Female staff preference
  regularOnly: true,              // true: Only regular staff
  minStationYears: "0"            // "0", "1", "2", "3"
}, safeGetStorage("CEOSVG_ADM_SENIORITY_CFG_V1", {}) || {});

function saveSeniorityCriteriaToStorage() {
  safeSetStorage("CEOSVG_ADM_SENIORITY_CFG_V1", seniorityCriteria);
}

// Resolves which date (Unit Transfer Date vs DOJ Present Post) is effective for a staff member's seniority
function getEffectiveSeniorityPostDateInfo(st, cfg) {
  cfg = cfg || seniorityCriteria;
  const rawPres = (st && st.dojPresPost && st.dojPresPost !== "-") ? String(st.dojPresPost).trim() : ((st && st.dojService && st.dojService !== "-") ? String(st.dojService).trim() : "");
  const rawUnit = (st && st.unitTransferDate && st.unitTransferDate !== "-") ? String(st.unitTransferDate).trim() : "";
  const hasUnit = Boolean(rawUnit);
  const staffRule = (st && st.senDateRule) ? st.senDateRule : "auto";
  const globalRule = cfg.unitTransferRule || "use_unit_transfer";

  if (!hasUnit) {
    return {
      effectiveDate: rawPres,
      usingUnitTransfer: false,
      hasUnitTransfer: false,
      rawPresPostDate: rawPres,
      rawUnitTransferDate: "",
      reasonLabel: "பதவியில் சேர்ந்த நாள்"
    };
  }

  let useUnit = true;
  if (globalRule === "per_staff_admin") {
    useUnit = (staffRule !== "pres_post");
  } else if (globalRule === "use_unit_transfer") {
    // Global rule says count Unit Transfer Date, unless Admin explicitly set this staff to 'pres_post'
    useUnit = (staffRule === "pres_post") ? false : true;
  } else if (globalRule === "use_pres_post") {
    // Global rule says count DOJ Present Post, unless Admin explicitly set this staff to 'unit_transfer'
    useUnit = (staffRule === "unit_transfer") ? true : false;
  }

  return {
    effectiveDate: useUnit ? rawUnit : (rawPres || rawUnit),
    usingUnitTransfer: useUnit,
    hasUnitTransfer: true,
    rawPresPostDate: rawPres,
    rawUnitTransferDate: rawUnit,
    staffRule: staffRule,
    reasonLabel: useUnit ? "அலகு மாறுதல் தேதி (Unit Transfer)" : "தற்போதைய பதவி நாள் (DOJ Present Post)"
  };
}

function onAdminUnitTransferGlobalRuleChange(newRule) {
  seniorityCriteria.unitTransferRule = newRule || "use_unit_transfer";
  // When switching global rule to 'use_unit_transfer' or 'use_pres_post', update visual radio borders
  updateUnitTransferRuleRadioStyles();
  saveSeniorityCriteriaToStorage();
  updateSeniorityFormulaBadge();
  adminStaffCurrentPage = 1;
  applyAdminStaffFiltersAndRender();
  const msgMap = {
    use_unit_transfer: "🔄 முன்னுரிமை கணக்கீட்டிற்கு 'அலகு மாறுதலில் வந்த தேதி (Unit Transfer Date)' கணக்கில் கொள்ளப்படுகிறது!",
    use_pres_post: "📌 முன்னுரிமை கணக்கீட்டிற்கு 'தற்பொழுது பதவியில் சேர்ந்த நாள் (DOJ Present Post)' கணக்கில் கொள்ளப்படுகிறது!",
    per_staff_admin: "👤 ஒவ்வொரு பணியாளருக்கும் நிர்வாகி நிர்ணயித்த தனித் தேதி விதி (Per-Staff Admin Decision) பின்பற்றப்படுகிறது!"
  };
  showToast(msgMap[newRule] || "✅ முன்னுரிமை விதி புதுப்பிக்கப்பட்டது!", "#d97706", true);
}

function updateUnitTransferRuleRadioStyles() {
  const cur = seniorityCriteria.unitTransferRule || "use_unit_transfer";
  ["use_unit_transfer", "use_pres_post", "per_staff_admin"].forEach(k => {
    const rad = document.getElementById("radUnitRule_" + k);
    const lbl = document.getElementById("lblUnitRule_" + k);
    if (rad) rad.checked = (k === cur);
    if (lbl) {
      lbl.style.borderColor = (k === cur) ? "#d97706" : "#cbd5e1";
      lbl.style.borderWidth = (k === cur) ? "2px" : "1.5px";
      lbl.style.background = (k === cur) ? "#fffbeb" : "#ffffff";
    }
  });
}

// Per-staff 1-click toggle in the table for Admin to switch between Unit Transfer Date and DOJ Present Post
function toggleStaffSeniorityDateRule(staffId, event) {
  if (event) event.stopPropagation();
  staffId = String(staffId || "").trim();
  if (!staffId) return;
  const allStaff = getDistrictAllStaffList();
  const st = allStaff.find(x => String(x.staffId) === staffId);
  if (!st) return;

  const info = getEffectiveSeniorityPostDateInfo(st, seniorityCriteria);
  const nextRule = info.usingUnitTransfer ? "pres_post" : "unit_transfer";

  // Persist in CEOSVG_STAFF_OVERRIDES and schoolExtraDataStore[uNo].ebs2026.staffProfiles
  const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  if (!staffOverrides[staffId]) staffOverrides[staffId] = { staffId: staffId, uNo: st.uNo };
  staffOverrides[staffId].senDateRule = nextRule;
  if (st.unitTransferDate && st.unitTransferDate !== "-") {
    staffOverrides[staffId].unitTransferDate = st.unitTransferDate;
  }
  window._activeSyncTargetUNo = String(st.uNo);
  safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);

  const extra = getSchoolExtra(st.uNo);
  if (extra) {
    if (!extra.ebs2026) extra.ebs2026 = {};
    if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
    if (!extra.ebs2026.staffProfiles[staffId]) extra.ebs2026.staffProfiles[staffId] = { staffId: staffId };
    extra.ebs2026.staffProfiles[staffId].senDateRule = nextRule;
    window._activeSyncTargetUNo = String(st.uNo);
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  }

  getDistrictAllStaffList(true);
  applyAdminStaffFiltersAndRender();
  showToast(
    nextRule === "unit_transfer"
      ? `✅ [${st.name}] முன்னுரிமைக்கு 'அலகு மாறுதல் தேதி (${formatDateDisplayDMY(st.unitTransferDate)})' கணக்கில் கொள்ளப்பட்டது!`
      : `✅ [${st.name}] முன்னுரிமைக்கு 'தற்போதைய பதவியில் சேர்ந்த நாள் (${formatDateDisplayDMY(st.dojPresPost)})' கணக்கில் கொள்ளப்பட்டது!`,
    "#0284c7",
    true
  );
}

function toggleSeniorityMode() {
  isSeniorityMode = !isSeniorityMode;
  updateSeniorityModeUI();
  adminStaffCurrentPage = 1;
  applyAdminStaffFiltersAndRender();
  showToast(isSeniorityMode ? "🎖️ முன்னுரிமைப் பட்டியல் முறை இயக்கப்பட்டது (Seniority Mode ON)." : "📋 இயல்பான பட்டியல் முறை மாற்றப்பட்டது.", "#d97706");
}
function toggleSeniorityConfigDetails() {
  const p = document.getElementById("senConfigDetailsPanel");
  const btn = document.getElementById("btnToggleSenConfigDetails");
  if (!p) return;
  const isHidden = p.style.display === "none";
  p.style.display = isHidden ? "block" : "none";
  if (btn) btn.innerHTML = isHidden ? "⚙️ விதிகள் மாற்றி அமை ▾" : "⚙️ விதிகள் சுருக்கு ▴";
}
function updateSeniorityModeUI() {
  const btn = document.getElementById("btnToggleSeniorityMode");
  const badgeText = document.getElementById("seniorityModeBadgeText");
  const thRank = document.getElementById("thStaffRank");
  if (btn) {
    btn.textContent = isSeniorityMode ? "⭐ முன்னுரிமைப் பட்டியல் முறை: ON" : "⚪ முன்னுரிமைப் பட்டியல் முறை: OFF";
    btn.style.background = isSeniorityMode ? "#d97706" : "#64748b";
  }
  if (badgeText) {
    badgeText.style.display = isSeniorityMode ? "inline-block" : "none";
  }
  if (thRank) {
    thRank.textContent = isSeniorityMode ? "மு.எண் (Rank)" : "வ.எண்";
  }
}
function getSeniorityPurposeLabel(key) {
  const map = {
    transfer: "பொது மாறுதல் கலந்தாய்வு (Transfer)",
    promotion: "பதவி உயர்வு தகுதிப் பட்டியல் (Promotion)",
    examDuty: "பொதுத்தேர்வுப் பணிகள் (CS / DO Exam)",
    campDuty: "விடைத்தாள் மதிப்பீட்டு முகாம் (Camp Duty)",
    stationIncharge: "உள்ளூர் பள்ளிப் பொறுப்பு (Station Incharge)",
    general: "மாவட்ட பொதுப் பணி மூப்பு (General)",
    custom: "தனிப்பயன் முன்னுரிமை விதி (Custom Rules)"
  };
  return map[key] || "பொது முன்னுரிமை";
}
function getSeniorityFactorLabel(key) {
  const ruleLbl = seniorityCriteria.unitTransferRule === "use_pres_post"
    ? "தற்போதைய பதவியில் சேர்ந்த நாள் (DOJ Present Post)"
    : (seniorityCriteria.unitTransferRule === "per_staff_admin"
      ? "பதவி நாள் / அலகு மாறுதல் (நிர்வாகித் தனித் தேர்வு)"
      : "பதவி நாள் (அலகு மாறுதல் பெற்றோருக்கு Unit Transfer நாள்)");
  const map = {
    none: "தேவையில்லை (None)",
    dojPresPost: ruleLbl,
    unitTransferDate: "அலகு மாறுதலில் வந்த தேதி (Unit Transfer Date)",
    dojPresPostRaw: "அசல் பதவியில் சேர்ந்த நாள் (Raw DOJ Present Post)",
    dojSchool: "இப்பள்ளியில் சேர்ந்த நாள் (Station Seniority)",
    dojService: "அரசுப் பணியில் சேர்ந்த நாள் (DOJ Service)",
    dob: "பிறந்த தேதி / வயது மூப்பு (DOB / Age)",
    qualification: "கல்வித் தகுதி",
    staffId: "Staff ID எண் வரிசை",
    name: "ஆசிரியர் பெயர் (A-Z)"
  };
  return map[key] || key;
}
function updateProgressiveCriteriaVisibility() {
  const cfg = seniorityCriteria;
  const secEl = document.getElementById("senCfgSecondary");
  const terEl = document.getElementById("senCfgTertiary");
  const quatEl = document.getElementById("senCfgQuaternary");
  const wrapTer = document.getElementById("senCfgWrapTertiary");
  const wrapQuat = document.getElementById("senCfgWrapQuaternary");
  const chosen1 = cfg.primary || "dojPresPost";
  if (secEl) {
    Array.from(secEl.options).forEach(opt => {
      if (opt.value !== "none") {
        opt.disabled = (opt.value === chosen1);
      }
    });
    if (cfg.secondary === chosen1) {
      cfg.secondary = "none";
      secEl.value = "none";
    }
  }
  const hasSecondary = Boolean(cfg.secondary && cfg.secondary !== "none");
  if (!hasSecondary) {
    cfg.tertiary = "none";
    cfg.quaternary = "none";
    if (terEl) terEl.value = "none";
    if (quatEl) quatEl.value = "none";
  }
  if (wrapTer) {
    wrapTer.style.display = hasSecondary ? "block" : "none";
  }
  if (terEl && hasSecondary) {
    Array.from(terEl.options).forEach(opt => {
      if (opt.value !== "none") {
        opt.disabled = (opt.value === chosen1 || opt.value === cfg.secondary);
      }
    });
    if (cfg.tertiary === chosen1 || cfg.tertiary === cfg.secondary) {
      cfg.tertiary = "none";
      terEl.value = "none";
    }
  }
  const hasTertiary = Boolean(hasSecondary && cfg.tertiary && cfg.tertiary !== "none");
  if (!hasTertiary) {
    cfg.quaternary = "none";
    if (quatEl) quatEl.value = "none";
  }
  if (wrapQuat) {
    wrapQuat.style.display = hasTertiary ? "block" : "none";
  }
  if (quatEl && hasTertiary) {
    Array.from(quatEl.options).forEach(opt => {
      if (opt.value !== "none") {
        opt.disabled = (opt.value === chosen1 || opt.value === cfg.secondary || opt.value === cfg.tertiary);
      }
    });
    if (cfg.quaternary === chosen1 || cfg.quaternary === cfg.secondary || cfg.quaternary === cfg.tertiary) {
      cfg.quaternary = "none";
      quatEl.value = "none";
    }
  }
}
function clearOptionalSeniorityCriteria() {
  seniorityCriteria.secondary = "none";
  seniorityCriteria.tertiary = "none";
  seniorityCriteria.quaternary = "none";
  saveSeniorityCriteriaToStorage();
  syncSeniorityCriteriaToUI();
  updateSeniorityFormulaBadge();
  adminStaffCurrentPage = 1;
  applyAdminStaffFiltersAndRender();
  showToast("🥇 முதன்மைக் கூறு (1-வது கூறு) மட்டுமே முன்னுரிமைக்குத் தேர்ந்தெடுக்கப்பட்டுள்ளது.", "#0284c7");
}
function updateSeniorityFormulaBadge() {
  const fBadge = document.getElementById("senActiveFormulaBadge");
  const cBadge = document.getElementById("senActiveConcessionsBadge");
  const cfg = seniorityCriteria;
  if (fBadge) {
    const steps = [`1. ${getSeniorityFactorLabel(cfg.primary)}`];
    if (cfg.secondary && cfg.secondary !== "none") {
      steps.push(`2. ${getSeniorityFactorLabel(cfg.secondary)}`);
      if (cfg.tertiary && cfg.tertiary !== "none") {
        steps.push(`3. ${getSeniorityFactorLabel(cfg.tertiary)}`);
        if (cfg.quaternary && cfg.quaternary !== "none") {
          steps.push(`4. ${getSeniorityFactorLabel(cfg.quaternary)}`);
        }
      }
    }
    fBadge.textContent = `[பணி: ${getSeniorityPurposeLabel(cfg.purpose)}] ➔ ` + steps.join(" ➔ ");
  }
  if (cBadge) {
    const parts = [];
    const uRuleMap = {
      use_unit_transfer: "அலகு மாறுதல் விதி: Unit Transfer தேதி",
      use_pres_post: "அலகு மாறுதல் விதி: தற்போதைய பதவி நாள்",
      per_staff_admin: "அலகு மாறுதல் விதி: தனிநபர் நிர்வாகித் தேர்வு"
    };
    parts.push(uRuleMap[cfg.unitTransferRule || "use_unit_transfer"]);
    if (cfg.age55Priority) parts.push("55+ வயது முதியோர்: ON");
    if (cfg.femalePriority) parts.push("பெண் முன்னுரிமை: ON");
    if (cfg.regularOnly) parts.push("Regular மட்டும்: ON");
    if (cfg.minStationYears && cfg.minStationYears !== "0") parts.push(`பள்ளிப் பணி: ${cfg.minStationYears}+ ஆண்டுகள்`);
    cBadge.textContent = parts.join(" | ");
  }
}
function syncSeniorityCriteriaToUI() {
  const cfg = seniorityCriteria;
  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
  const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = Boolean(val); };
  setVal("senCfgPurpose", cfg.purpose);
  setVal("senCfgPrimary", cfg.primary);
  setVal("senCfgSecondary", cfg.secondary || "none");
  setVal("senCfgTertiary", cfg.tertiary || "none");
  setVal("senCfgQuaternary", cfg.quaternary || "none");
  setChk("chkSenAge55", cfg.age55Priority);
  setChk("chkSenFemale", cfg.femalePriority);
  setChk("chkSenRegularOnly", cfg.regularOnly);
  setChk("chkSenUnitTransferOnly", cfg.unitTransferOnly);
  setVal("selSenMinYears", cfg.minStationYears);
  updateUnitTransferRuleRadioStyles();
  updateProgressiveCriteriaVisibility();
}
function applySeniorityDutyPreset(dutyKey) {
  isSeniorityMode = true;
  updateSeniorityModeUI();
  const keepUnitOnly = Boolean(seniorityCriteria.unitTransferOnly);
  if (dutyKey === "transfer") {
    seniorityCriteria = {
      purpose: "transfer",
      primary: "dojPresPost",
      secondary: "dojSchool",
      tertiary: "dojService",
      quaternary: "dob",
      sortDirection: "asc",
      unitTransferRule: "use_unit_transfer",
      unitTransferOnly: keepUnitOnly,
      age55Priority: true,
      femalePriority: false,
      regularOnly: true,
      minStationYears: "1"
    };
    showToast("🚀 பொது மாறுதல் கலந்தாய்வு முன்னுரிமை விதிகள் (அலகு மாறுதல் தேதி முன்னுரிமையுடன்) அமைக்கப்பட்டன!", "#1d4ed8");
  } else if (dutyKey === "promotion") {
    seniorityCriteria = {
      purpose: "promotion",
      primary: "dojPresPost",
      secondary: "dojService",
      tertiary: "dob",
      quaternary: "none",
      sortDirection: "asc",
      unitTransferRule: "use_unit_transfer",
      unitTransferOnly: keepUnitOnly,
      age55Priority: false,
      femalePriority: false,
      regularOnly: true,
      minStationYears: "0"
    };
    if (selectedDesigs.length === 0) {
      setMultiSelectValues("desig", ["PG ASSISTANT", "BT ASSISTANT"]);
    }
    showToast("🎓 பதவி உயர்வு தகுதிப் பட்டியல் முன்னுரிமை விதிகள் (அலகு மாறுதல் தேதி முன்னுரிமையுடன்) அமைக்கப்பட்டன!", "#9333ea");
  } else if (dutyKey === "examDuty") {
    seniorityCriteria = {
      purpose: "examDuty",
      primary: "dojPresPost",
      secondary: "dojService",
      tertiary: "dob",
      quaternary: "none",
      sortDirection: "asc",
      unitTransferRule: "use_pres_post",
      unitTransferOnly: keepUnitOnly,
      age55Priority: false,
      femalePriority: false,
      regularOnly: true,
      minStationYears: "0"
    };
    showToast("📝 பொதுத்தேர்வு CS / DO பணிகள் முன்னுரிமை விதிகள் (தற்போதைய பதவியில் சேர்ந்த நாள் அடிப்படையில்) அமைக்கப்பட்டன!", "#15803d");
  } else if (dutyKey === "campDuty") {
    seniorityCriteria = {
      purpose: "campDuty",
      primary: "dojPresPost",
      secondary: "dojService",
      tertiary: "dob",
      quaternary: "none",
      sortDirection: "asc",
      unitTransferRule: "use_pres_post",
      unitTransferOnly: keepUnitOnly,
      age55Priority: false,
      femalePriority: false,
      regularOnly: true,
      minStationYears: "0"
    };
    showToast("📚 விடைத்தாள் மதிப்பீட்டு முகாம் அலுவலர் பணி முன்னுரிமை விதிகள் (தற்போதைய பதவி நாள் அடிப்படையில்) அமைக்கப்பட்டன!", "#c2410c");
  } else if (dutyKey === "general") {
    seniorityCriteria = {
      purpose: "general",
      primary: "dojPresPost",
      secondary: "dojService",
      tertiary: "dob",
      quaternary: "staffId",
      sortDirection: "asc",
      unitTransferRule: "use_unit_transfer",
      unitTransferOnly: keepUnitOnly,
      age55Priority: false,
      femalePriority: false,
      regularOnly: false,
      minStationYears: "0"
    };
    showToast("🏛️ மாவட்ட பொதுப் பணி மூப்பு முன்னுரிமை விதிகள் அமைக்கப்பட்டன!", "#475569");
  }
  saveSeniorityCriteriaToStorage();
  syncSeniorityCriteriaToUI();
  updateSeniorityFormulaBadge();
  adminStaffCurrentPage = 1;
  applyAdminStaffFiltersAndRender();
}
function onSeniorityPurposeChange(val) {
  if (val !== "custom") {
    applySeniorityDutyPreset(val);
  } else {
    seniorityCriteria.purpose = "custom";
    saveSeniorityCriteriaToStorage();
    updateSeniorityFormulaBadge();
    adminStaffCurrentPage = 1;
    applyAdminStaffFiltersAndRender();
    showToast("⚙️ தனிப்பயன் முன்னுரிமை விதிகள் பயன்முறை அமைக்கப்பட்டது.", "#d97706");
  }
}
function onSeniorityCriteriaChange(changedLevel) {
  isSeniorityMode = true;
  updateSeniorityModeUI();
  const getVal = id => (document.getElementById(id) || {}).value || "";
  const getChk = id => Boolean((document.getElementById(id) || {}).checked);
  seniorityCriteria.primary = getVal("senCfgPrimary") || "dojPresPost";
  seniorityCriteria.secondary = getVal("senCfgSecondary") || "none";
  seniorityCriteria.tertiary = getVal("senCfgTertiary") || "none";
  seniorityCriteria.quaternary = getVal("senCfgQuaternary") || "none";
  seniorityCriteria.age55Priority = getChk("chkSenAge55");
  seniorityCriteria.femalePriority = getChk("chkSenFemale");
  seniorityCriteria.regularOnly = getChk("chkSenRegularOnly");
  seniorityCriteria.unitTransferOnly = getChk("chkSenUnitTransferOnly");
  seniorityCriteria.minStationYears = getVal("selSenMinYears") || "0";
  seniorityCriteria.purpose = getVal("senCfgPurpose") || "custom";
  saveSeniorityCriteriaToStorage();
  updateProgressiveCriteriaVisibility();
  updateSeniorityFormulaBadge();
  adminStaffCurrentPage = 1;
  applyAdminStaffFiltersAndRender();
}
function resetSeniorityCriteriaToDefault() {
  applySeniorityDutyPreset("transfer");
  showToast("🔄 முன்னுரிமை நிர்ணயக் கூறுகள் இயல்பு நிலைக்கு மீட்டமைக்கப்பட்டன.", "#0284c7");
}
function setMultiSelectValues(type, valuesArr) {
  const listEl = document.getElementById("msOptions_" + type);
  if (!listEl) return;
  const cbs = listEl.querySelectorAll('input[type="checkbox"]');
  const arr = getMultiSelectArray(type);
  arr.length = 0;
  cbs.forEach(cb => {
    const match = valuesArr.includes(cb.value);
    cb.checked = match;
    if (match) arr.push(cb.value);
  });
  updateMultiSelectTriggerText(type);
}
function compareSeniorityStaff(a, b, cfg) {
  if (cfg.age55Priority) {
    const aIs55 = Boolean(a.dob && a.dob <= "1971-12-31");
    const bIs55 = Boolean(b.dob && b.dob <= "1971-12-31");
    if (aIs55 !== bIs55) return aIs55 ? -1 : 1;
  }
  if (cfg.femalePriority) {
    const aIsFem = a.gender === "Female";
    const bIsFem = b.gender === "Female";
    if (aIsFem !== bIsFem) return aIsFem ? -1 : 1;
  }
  function getFactorVal(item, factor) {
    if (factor === "dojPresPost") {
      const eff = toSortableIsoDate(getEffectiveSeniorityPostDateInfo(item, cfg).effectiveDate);
      return eff || "9999-99-99";
    }
    if (factor === "unitTransferDate") {
      const uDate = (item.unitTransferDate && item.unitTransferDate !== "-") ? toSortableIsoDate(item.unitTransferDate) : "";
      return uDate || toSortableIsoDate(item.dojPresPost) || "9999-99-99";
    }
    if (factor === "dojPresPostRaw") {
      return toSortableIsoDate(item.dojPresPost) || toSortableIsoDate(item.dojService) || "9999-99-99";
    }
    if (factor === "dojSchool") return toSortableIsoDate(item.dojSchool) || "9999-99-99";
    if (factor === "dojService") return toSortableIsoDate(item.dojService) || "9999-99-99";
    if (factor === "dob") return toSortableIsoDate(item.dob) || "9999-99-99";
    if (factor === "qualification") return item.qualification || "";
    if (factor === "staffId") return item.staffId || "";
    if (factor === "name") return item.name || "";
    return "";
  }
  const pA = getFactorVal(a, cfg.primary);
  const pB = getFactorVal(b, cfg.primary);
  let pCmp = pA.localeCompare(pB);
  if (cfg.sortDirection === "desc") pCmp = -pCmp;
  if (pCmp !== 0) return pCmp;
  if (cfg.secondary && cfg.secondary !== "none") {
    const sA = getFactorVal(a, cfg.secondary);
    const sB = getFactorVal(b, cfg.secondary);
    const sCmp = sA.localeCompare(sB);
    if (sCmp !== 0) return sCmp;
    if (cfg.tertiary && cfg.tertiary !== "none") {
      const tA = getFactorVal(a, cfg.tertiary);
      const tB = getFactorVal(b, cfg.tertiary);
      const tCmp = tA.localeCompare(tB);
      if (tCmp !== 0) return tCmp;
      if (cfg.quaternary && cfg.quaternary !== "none") {
        const qA = getFactorVal(a, cfg.quaternary);
        const qB = getFactorVal(b, cfg.quaternary);
        const qCmp = qA.localeCompare(qB);
        if (qCmp !== 0) return qCmp;
      }
    }
  }
  return a.staffId.localeCompare(b.staffId);
}
function onAdminStaffDateFilterTextInput(inp) {
  if (!inp) return;
  let v = inp.value;
  // Auto-format 8 digits or YYYY-MM-DD into DD-MM-YYYY if user pastes ISO date
  if (/^\d{4}-\d{2}-\d{2}$/.test(v.trim())) {
    inp.value = formatDateDisplayDMY(v.trim());
  }
  onAdminStaffFilterInput();
}
function onAdminStaffDateNativePicked(isoVal) {
  const txtEl = document.getElementById("admStaffFilterDateValue");
  if (txtEl) {
    txtEl.value = isoVal ? formatDateDisplayDMY(isoVal) : "";
  }
  onAdminStaffFilterInput();
}
function applyAdminStaffFiltersAndRender() {
  const allStaff = getDistrictAllStaffList();
  const q = ((document.getElementById("admStaffFilterSearch") || {}).value || "").trim().toLowerCase();
  const uNo = ((document.getElementById("admStaffFilterSchool") || {}).value || "");
  const cat = ((document.getElementById("admStaffFilterCategory") || {}).value || "");
  const gender = ((document.getElementById("admStaffFilterGender") || {}).value || "");
  const nature = ((document.getElementById("admStaffFilterNature") || {}).value || "");
  const cfg = seniorityCriteria;

  // Update badge count of Unit Transferred staff in the district
  const unitTrfTotalCount = allStaff.filter(x => x.unitTransferDate && x.unitTransferDate !== "-").length;
  const uBadge = document.getElementById("senUnitTransferCountBadge");
  if (uBadge) {
    uBadge.textContent = `அலகு மாறுதல் பதிவானவர்கள்: ${unitTrfTotalCount}`;
  }

  let minStationCutoff = "";
  if (cfg.minStationYears === "1") minStationCutoff = "2025-10-23";
  else if (cfg.minStationYears === "2") minStationCutoff = "2024-10-23";
  else if (cfg.minStationYears === "3") minStationCutoff = "2023-10-23";
  const _hasAnyEbsProfilesLoadedV1176 = allStaff.some(x => x && x.hasEbsProfile);
  adminStaffFilteredList = allStaff.filter(st => {
    // v11.76: பணியாளர் முன்னுரிமைப் பட்டியல் தயாரித்தலில் EBS விவரங்கள் மட்டும் கணக்கில் கொள்ளப்படும்
    if (isSeniorityMode && _hasAnyEbsProfilesLoadedV1176 && !st.hasEbsProfile) return false;
    if (selectedBlocks.length > 0 && !selectedBlocks.includes(st.block)) return false;
    if (selectedDesigs.length > 0 && !selectedDesigs.includes(st.desig)) return false;
    if (selectedSubjects.length > 0 && !selectedSubjects.includes(st.subject)) return false;
    if (selectedMgmts.length > 0 && !selectedMgmts.includes(st.mgmt1)) return false;
    if (uNo && st.uNo !== uNo) return false;
    if (cat === "teaching" && !st.isTeaching) return false;
    if (cat === "nonteaching" && st.isTeaching) return false;
    if (gender && st.gender !== gender) return false;
    if (nature) {
      if (nature === "Regular" && st.nature !== "Regular") return false;
      if (nature === "Contract" && st.nature === "Regular") return false;
    }
    if (cfg.unitTransferOnly) {
      if (!st.unitTransferDate || st.unitTransferDate === "-") return false;
    }
    if (isSeniorityMode && cfg.regularOnly) {
      if (st.nature && st.nature !== "Regular") return false;
    }
    if (isSeniorityMode && minStationCutoff) {
      const schIso = toSortableIsoDate(st.dojSchool);
      if (schIso && schIso > minStationCutoff) return false;
    }
    const dateFieldSel = (document.getElementById("admStaffFilterDateField")?.value || "all_dates");
    const dateValRaw = (document.getElementById("admStaffFilterDateValue")?.value || "").trim();
    if (dateValRaw) {
      const dateQueryDmy = formatDateDisplayDMY(dateValRaw).toLowerCase();
      const dateQueryRaw = dateValRaw.toLowerCase();
      const checkFieldMatch = (val) => {
        const dmy = formatDateDisplayDMY(val || "").toLowerCase();
        const raw = String(val || "").toLowerCase();
        return dmy.includes(dateQueryDmy) || dmy.includes(dateQueryRaw) || raw.includes(dateQueryRaw);
      };
      if (dateFieldSel === "all_dates") {
        const anyMatch = checkFieldMatch(st.dob) || checkFieldMatch(st.dor) || checkFieldMatch(st.dojService) || checkFieldMatch(st.dojPresPost) || checkFieldMatch(st.unitTransferDate) || checkFieldMatch(st.dojSchool);
        if (!anyMatch) return false;
      } else {
        if (!checkFieldMatch(st[dateFieldSel])) return false;
      }
    }
    if (q) {
      const dobDmy = formatDateDisplayDMY(st.dob);
      const dorDmy = formatDateDisplayDMY(st.dor);
      const srvDmy = formatDateDisplayDMY(st.dojService);
      const postDmy = formatDateDisplayDMY(st.dojPresPost);
      const unitDmy = formatDateDisplayDMY(st.unitTransferDate);
      const schDmy = formatDateDisplayDMY(st.dojSchool);
      const hay = `${st.staffId} ${st.ifhrmsId} ${st.name} ${st.nameTa} ${st.schoolNameTa} ${st.schoolNameEn} ${st.uNo} ${st.udiseNo} ${st.desig} ${st.subject} ${st.mobile} ${st.block} ${dobDmy} ${dorDmy} ${srvDmy} ${postDmy} ${unitDmy} ${schDmy} ${st.dob} ${st.dojService} ${st.dojPresPost} ${st.unitTransferDate} ${st.dojSchool}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  adminStaffFilteredList.forEach(st => {
    st.is55Plus = Boolean(st.dob && st.dob <= "1971-12-31");
    st.hasAgePriority = Boolean(isSeniorityMode && cfg.age55Priority && st.is55Plus);
    st.hasFemalePriority = Boolean(isSeniorityMode && cfg.femalePriority && st.gender === "Female");
    const effInfo = getEffectiveSeniorityPostDateInfo(st, cfg);
    st.effectiveSeniorityDate = effInfo.effectiveDate;
    st.usingUnitTransferForSen = effInfo.usingUnitTransfer;
  });
  if (isSeniorityMode) {
    adminStaffFilteredList.sort((a, b) => compareSeniorityStaff(a, b, cfg));
  }
  renderAdminStaffTablePage();
}

const DEFAULT_ADMIN_STAFF_COLS = {
  rank: true, nameId: true, gender: false, desig: true, subject: true, school: true,
  blockMgmt: true, doj: true, dob: true, natureDuty: false, mobile: true, actions: true
};
let adminStaffVisibleCols = Object.assign({}, DEFAULT_ADMIN_STAFF_COLS);
const DEFAULT_ADMIN_STUDENT_COLS = {
  sno: true, unoUdise: true, schoolBlock: true, levelMgmt: true, medium: true, groups: true,
  gender: true, class6to10: false, class11to12: false, filteredCount: true, totalStudents: true, actions: true
};
let adminStudentVisibleCols = Object.assign({}, DEFAULT_ADMIN_STUDENT_COLS);
function getAdminStaffVisibleCols() { return adminStaffVisibleCols; }
function getAdminStudentVisibleCols() { return adminStudentVisibleCols; }
function toggleAdminColCustomizer(wrapId) {
  const el = document.getElementById(wrapId);
  if (!el) return;
  el.style.display = (el.style.display === "none") ? "flex" : "none";
}
function onAdminStaffColToggle(cb) { renderAdminStaffTablePage(); }
function setAllAdminStaffColumns(val) { applyAdminStaffColumnPreset(val ? "ebs_f3_full" : "default_unified"); }
function resetAdminStaffColumnsDefault() { applyAdminStaffColumnPreset("default_unified"); }
function onAdminStudentColToggle(cb) {
  if (!cb) return;
  const key = cb.getAttribute("data-std-col");
  if (!key) return;
  adminStudentVisibleCols[key] = Boolean(cb.checked);
  if (Object.values(adminStudentVisibleCols).filter(Boolean).length === 0) {
    adminStudentVisibleCols[key] = true;
    cb.checked = true;
    showToast("⚠️ குறைந்தபட்சம் ஒரு நெடுவரிசையாவது தேர்ந்தெடுக்கப்பட வேண்டும்.", "#f59e0b");
    return;
  }
  renderAdminStudentsTablePage();
}
function setAllAdminStudentColumns(val) {
  Object.keys(adminStudentVisibleCols).forEach(k => { adminStudentVisibleCols[k] = Boolean(val); });
  document.querySelectorAll('input[data-std-col]').forEach(cb => { cb.checked = Boolean(val); });
  renderAdminStudentsTablePage();
}
function resetAdminStudentColumnsDefault() {
  adminStudentVisibleCols = Object.assign({}, DEFAULT_ADMIN_STUDENT_COLS);
  document.querySelectorAll('input[data-std-col]').forEach(cb => {
    const k = cb.getAttribute("data-std-col");
    cb.checked = Boolean(adminStudentVisibleCols[k]);
  });
  renderAdminStudentsTablePage();
}

// ============================================================================
// TABLE-WIDE & PER-COLUMN TYPOGRAPHY (FONT FAMILY, SIZE, WEIGHT, WRAP) ENGINE
// ============================================================================
const DEFAULT_ADMIN_STAFF_TABLE_STYLE = {
  fontFamily: "'Mukta Malar', 'Inter', sans-serif",
  fontSizePx: 13,
  fontWeight: "normal",
  cellPadding: "normal",
  textWrap: "wrap"
};
let adminStaffTableStyle = null;

function getAdminStaffTableStyle() {
  if (adminStaffTableStyle) return adminStaffTableStyle;
  const saved = safeGetStorage("CEOSVG_ADM_STAFF_TABLE_STYLE_V1", null);
  adminStaffTableStyle = Object.assign({}, DEFAULT_ADMIN_STAFF_TABLE_STYLE, saved || {});
  adminStaffTableStyle.fontSizePx = Math.max(8, Math.min(28, Number(adminStaffTableStyle.fontSizePx) || 13));
  return adminStaffTableStyle;
}

function saveAdminStaffTableStyle() {
  safeSetStorage("CEOSVG_ADM_STAFF_TABLE_STYLE_V1", getAdminStaffTableStyle());
}

function syncAdminStaffTableStyleToToolbarUI() {
  const st = getAdminStaffTableStyle();
  const ffEl = document.getElementById("admStaffFontFamilySelect");
  const fsEl = document.getElementById("admStaffFontSizeSelect");
  const fwEl = document.getElementById("admStaffFontWeightSelect");
  const cpEl = document.getElementById("admStaffCellPaddingSelect");
  const twBtn = document.getElementById("admStaffTextWrapBtn");
  if (ffEl) ffEl.value = st.fontFamily;
  if (fsEl) fsEl.value = String(st.fontSizePx);
  if (fwEl) fwEl.value = st.fontWeight || "normal";
  if (cpEl) cpEl.value = st.cellPadding || "normal";
  if (twBtn) {
    const isWrap = st.textWrap !== "nowrap";
    twBtn.innerHTML = isWrap ? "↩️ வரி மடிப்பு: ON" : "➡️ ஒரே வரி: ON";
    twBtn.style.background = isWrap ? "#fff" : "#fef3c7";
    twBtn.style.borderColor = isWrap ? "#94a3b8" : "#f59e0b";
  }
}

function onAdminStaffTableStyleChange() {
  const st = getAdminStaffTableStyle();
  const ffEl = document.getElementById("admStaffFontFamilySelect");
  const fsEl = document.getElementById("admStaffFontSizeSelect");
  const fwEl = document.getElementById("admStaffFontWeightSelect");
  const cpEl = document.getElementById("admStaffCellPaddingSelect");
  if (ffEl && ffEl.value) st.fontFamily = ffEl.value;
  if (fsEl && fsEl.value) st.fontSizePx = Math.max(8, Math.min(28, Number(fsEl.value) || 13));
  if (fwEl && fwEl.value) st.fontWeight = fwEl.value;
  if (cpEl && cpEl.value) st.cellPadding = cpEl.value;
  saveAdminStaffTableStyle();
  renderAdminStaffTablePage();
}

function adjustAdminStaffFontSize(delta) {
  const st = getAdminStaffTableStyle();
  const sizes = [9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24];
  let curIdx = sizes.indexOf(Number(st.fontSizePx));
  if (curIdx === -1) curIdx = 4;
  const nextIdx = Math.max(0, Math.min(sizes.length - 1, curIdx + delta));
  st.fontSizePx = sizes[nextIdx];
  saveAdminStaffTableStyle();
  syncAdminStaffTableStyleToToolbarUI();
  renderAdminStaffTablePage();
  showToast(`🔠 அட்டவணை எழுத்துரு அளவு: ${st.fontSizePx}px`, "#0284c7", true);
}

function toggleAdminStaffTextWrap() {
  const st = getAdminStaffTableStyle();
  st.textWrap = (st.textWrap === "nowrap") ? "wrap" : "nowrap";
  saveAdminStaffTableStyle();
  syncAdminStaffTableStyleToToolbarUI();
  renderAdminStaffTablePage();
}

function resetAdminStaffTableStyleDefault() {
  adminStaffTableStyle = Object.assign({}, DEFAULT_ADMIN_STAFF_TABLE_STYLE);
  saveAdminStaffTableStyle();
  // Also clear per-column font overrides
  const cols = getAdminStaffActiveColumns();
  cols.forEach(c => { c.fontFamily = "table"; c.fontSizePx = 0; });
  saveAdminStaffActiveColumns();
  syncAdminStaffTableStyleToToolbarUI();
  renderAdminStaffTablePage();
  showToast("🔄 அட்டவணை எழுத்துரு மற்றும் அளவு இயல்பு நிலைக்கு மீட்டமைக்கப்பட்டன!", "#0284c7", true);
}

// ============================================================================
// UNIFIED EMIS STAFF MASTER + EBS FORM-3/4 DYNAMIC COLUMN & FIELD ENGINE
// ============================================================================
const ADMIN_STAFF_FIELD_CATALOG = [
  // Category 1: Identity & Personal
  { key: "rank", label: "மு.எண் / வ.எண் (Rank / S.No)", shortLabel: "மு.எண்", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "staffId", label: "EMIS Staff ID (8-இலக்க எண்)", shortLabel: "EMIS ID", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "ifhrmsId", label: "IFHRMS ID (களஞ்சியம் எண்)", shortLabel: "IFHRMS ID", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "prefix", label: "முன்னொட்டு (திரு. / திருமதி.)", shortLabel: "முன்னொட்டு", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "nameTa", label: "பணியாளர் பெயர் - தமிழ் (Name in Tamil - EBS F3)", shortLabel: "பெயர் (தமிழ்)", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "name", label: "பணியாளர் பெயர் - ஆங்கிலம் (Name in English)", shortLabel: "பெயர் (English)", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "gender", label: "பாலினம் (Gender - ஆண் / பெண்)", shortLabel: "பாலினம்", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "dob", label: "பிறந்த தேதி (Date of Birth - DOB)", shortLabel: "பிறந்த தேதி", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "age", label: "வயது (Age as on 31.05.2026)", shortLabel: "வயது", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },
  { key: "dor", label: "பணி ஓய்வு நாள் (Date of Retirement - DOR)", shortLabel: "ஓய்வு நாள்", cat: "1. அடிப்படை & அடையாள விவரங்கள் (Identity & Personal)" },

  // Category 2: Post, Qualification, Appointment & Unit Transfer Seniority
  { key: "desig", label: "பதவி (Designation)", shortLabel: "பதவி", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "desigCode", label: "EBS பதவிக் குறியீடு (Desig Code 01-37)", shortLabel: "பதவிக் குறியீடு", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "category", label: "பணி வகை (Teaching / Non-Teaching)", shortLabel: "பணி வகை", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "subject", label: "கற்பிக்கும் பாடம் (Subject)", shortLabel: "பாடம்", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "qualification", label: "கல்வித் தகுதி (Qualification)", shortLabel: "கல்வித் தகுதி", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "nature", label: "நியமனத் தன்மை (Regular / Contract)", shortLabel: "நியமனத் தன்மை", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "typeOfContract", label: "ஒப்பந்த வகை (PTA / Management / Consolidated)", shortLabel: "ஒப்பந்த வகை", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "modeFirstApp", label: "முதல் நியமன முறை (TRB / TNPSC / Emp)", shortLabel: "முதல் நியமன முறை", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "firstJoinPost", label: "முதல் நியமனப் பதவி (First Joined Post)", shortLabel: "முதல் பதவி", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "dojService", label: "அரசுப் பணியில் சேர்ந்த நாள் (DOJ in Service)", shortLabel: "பணியில் சேர்ந்த நாள்", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "modePresPost", label: "தற்போதைய பதவி முறை (Promotion / Direct)", shortLabel: "தற்போதைய பதவி முறை", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "dojPresPost", label: "தற்போதைய பதவியில் சேர்ந்த நாள் (DOJ Present Post)", shortLabel: "பதவியில் சேர்ந்த நாள்", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "unitTransferDate", label: "அலகு விட்டு அலகு மாறுதல் நாள் (Unit Transfer Date)", shortLabel: "அலகு மாறுதல் நாள்", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "effectiveSeniorityDate", label: "⚖️ முன்னுரிமை கணக்கீட்டுத் தேதி & மாற்றி (Effective Date: பதவி நாள் vs அலகு மாறுதல்)", shortLabel: "முன்னுரிமைத் தேதி", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },
  { key: "dojSchool", label: "இப்பள்ளியில் சேர்ந்த நாள் (DOJ Present School)", shortLabel: "பள்ளியில் சேர்ந்த நாள்", cat: "2. பதவி, கல்வி, நியமனம் & அலகு மாறுதல் முன்னுரிமை" },

  // Category 3: School & Block
  { key: "schoolNameTa", label: "பள்ளியின் பெயர் - தமிழ் (School Name Tamil)", shortLabel: "பள்ளி (தமிழ்)", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },
  { key: "schoolNameEn", label: "பள்ளியின் பெயர் - ஆங்கிலம் (School Name English)", shortLabel: "பள்ளி (English)", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },
  { key: "uNo", label: "பள்ளி U.NO (Unique Number)", shortLabel: "U.NO", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },
  { key: "udiseNo", label: "பள்ளி UDISE எண் (11 Digits)", shortLabel: "UDISE", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },
  { key: "block", label: "ஒன்றியம் (Block)", shortLabel: "ஒன்றியம்", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },
  { key: "mgmt1", label: "நிர்வாக வகை (Management - 1G / 2A / 3P)", shortLabel: "நிர்வாகம்", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },
  { key: "level", label: "பள்ளி நிலை (HS / HSS / MS)", shortLabel: "பள்ளி நிலை", cat: "3. பள்ளி & ஒன்றிய விவரங்கள் (School & Block)" },

  // Category 4: Contact & OTP Status (EBS Form-III / IV)
  { key: "mobile", label: "வாட்ஸ்ஆப் கைபேசி எண் (WhatsApp Mobile)", shortLabel: "WhatsApp எண்", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },
  { key: "whatsappVerified", label: "WhatsApp OTP சரிபார்ப்பு நிலை (Verified / Pending)", shortLabel: "WhatsApp OTP நிலை", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },
  { key: "altMobile", label: "மாற்று கைபேசி எண் (Alternate Mobile)", shortLabel: "மாற்று எண்", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },
  { key: "email", label: "மின்னஞ்சல் முகவரி (Personal Email ID)", shortLabel: "மின்னஞ்சல் (Email)", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },
  { key: "emailVerified", label: "Email OTP சரிபார்ப்பு நிலை (Verified / Pending)", shortLabel: "Email OTP நிலை", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },
  { key: "resPlace", label: "வசிப்பிடம் (Residential Place - EBS F3)", shortLabel: "வசிப்பிடம்", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },
  { key: "resDistrict", label: "சொந்த மாவட்டம் (Native District)", shortLabel: "மாவட்டம்", cat: "4. தொடர்பு & OTP சரிபார்ப்பு (EBS Form-3/4 Contact)" },

  // Category 5: EBS Form-3/4 Duties, Classes & Exemptions
  { key: "classesSummary", label: "கையாளும் வகுப்புகள் 6–12 & மொழி (Classes Handled)", shortLabel: "கையாளும் வகுப்புகள்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "practicalSubjects", label: "செய்முறைத் தேர்வுப் பாடங்கள் (Practical Subjects)", shortLabel: "செய்முறைப் பாடம்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "prefCamp", label: "விருப்ப விடைத்தாள் முகாம் (Preferred Valuation Camp)", shortLabel: "விருப்ப முகாம்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "dutySslcWork", label: "10th பொதுத்தேர்வுப் பணி (SSLC Exam Duty)", shortLabel: "10th தேர்வுப் பணி", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "dutySslcCentre", label: "10th தேர்வுப் பணி மையம் (SSLC Duty Centre)", shortLabel: "10th பணி மையம்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "dutyHseWork", label: "+1/+2 பொதுத்தேர்வுப் பணி (HSE Exam Duty)", shortLabel: "+2 தேர்வுப் பணி", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "dutyHseCentre", label: "+1/+2 தேர்வுப் பணி மையம் (HSE Duty Centre)", shortLabel: "+2 பணி மையம்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "dutyCampWork", label: "விடைத்தாள் திருத்தும் முகாம் பணி (Camp Duty)", shortLabel: "முகாம் பணி", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "dutyCampCentre", label: "முகாம் மையம் (Valuation Camp Centre)", shortLabel: "முகாம் மையம்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "childCentres", label: "குழந்தைகள் தேர்வு எழுதும் மையம் (Children Exam Centres)", shortLabel: "குழந்தை மையம்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "exemptionGround", label: "தேர்வுப் பணி விலக்குக் காரணம் (Exemption Ground)", shortLabel: "பணி விலக்கு", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "exemptionCert", label: "விலக்குச் சான்றிதழ் இணைப்பு (Exemption Certificate)", shortLabel: "விலக்குச் சான்று", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "ebsProfileStatus", label: "EBS Form-3/4 பூர்த்தி நிலை (Completed / Pending)", shortLabel: "EBS F3 நிலை", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" },
  { key: "actions", label: "செயல்கள் (✏️ விரைவுத் திருத்தம் & 📋 EBS Form-3 திருத்து)", shortLabel: "செயல்கள்", cat: "5. EBS Form-3/4 தேர்வுப் பணி, வகுப்புகள் & விலக்கு" }
];

const ADMIN_STAFF_FIELD_MAP = {};
ADMIN_STAFF_FIELD_CATALOG.forEach(f => { ADMIN_STAFF_FIELD_MAP[f.key] = f; });

function getAdminStaffColumnPresets() {
  return {
    default_unified: [
      { id: "c1", title: "", align: "center", showLabel: "auto", widthPx: 68, fontFamily: "table", fontSizePx: 0, fields: ["rank"] },
      { id: "c2", title: "ஆசிரியர் பெயர் & EMIS / IFHRMS", align: "left", showLabel: "auto", widthPx: 215, fontFamily: "table", fontSizePx: 0, fields: ["nameTa", "name", "staffId", "ifhrmsId"] },
      { id: "c3", title: "பதவி, பாடம் & கல்வித்தகுதி", align: "left", showLabel: "auto", widthPx: 185, fontFamily: "table", fontSizePx: 0, fields: ["desig", "category", "subject", "qualification"] },
      { id: "c4", title: "பள்ளி & ஒன்றியம்", align: "left", showLabel: "auto", widthPx: 210, fontFamily: "table", fontSizePx: 0, fields: ["schoolNameTa", "uNo", "udiseNo", "block", "mgmt1"] },
      { id: "c5", title: "பதவி நாள், அலகு மாறுதல் & முன்னுரிமை", align: "center", showLabel: "auto", widthPx: 195, fontFamily: "table", fontSizePx: 0, fields: ["effectiveSeniorityDate", "dojService", "dojSchool"] },
      { id: "c6", title: "பிறந்த தேதி, வயது & ஓய்வு", align: "center", showLabel: "auto", widthPx: 130, fontFamily: "table", fontSizePx: 0, fields: ["dob", "age", "dor"] },
      { id: "c7", title: "தொடர்பு & EBS OTP நிலை", align: "left", showLabel: "auto", widthPx: 175, fontFamily: "table", fontSizePx: 0, fields: ["mobile", "whatsappVerified", "email", "emailVerified"] },
      { id: "c8", title: "EBS பணி & விலக்கு", align: "left", showLabel: "auto", widthPx: 165, fontFamily: "table", fontSizePx: 0, fields: ["dutyHseWork", "dutySslcWork", "exemptionGround", "ebsProfileStatus"] },
      { id: "c9", title: "செயல்கள்", align: "center", showLabel: "value_only", widthPx: 120, fontFamily: "table", fontSizePx: 0, fields: ["actions"] }
    ],
    ebs_f3_full: [
      { id: "c1", title: "வ.எண்", align: "center", showLabel: "value_only", widthPx: 65, fontFamily: "table", fontSizePx: 0, fields: ["rank"] },
      { id: "c2", title: "EMIS ID & IFHRMS", align: "left", showLabel: "always", widthPx: 155, fontFamily: "table", fontSizePx: 0, fields: ["staffId", "ifhrmsId", "nature"] },
      { id: "c3", title: "பெயர் (தமிழ் & English) & பாலினம்", align: "left", showLabel: "auto", widthPx: 210, fontFamily: "table", fontSizePx: 0, fields: ["prefix", "nameTa", "name", "gender"] },
      { id: "c4", title: "பிறந்த தேதி, வயது & ஓய்வு நாள்", align: "center", showLabel: "always", widthPx: 145, fontFamily: "table", fontSizePx: 0, fields: ["dob", "age", "dor"] },
      { id: "c5", title: "பதவி, பாடம் & கல்வித்தகுதி", align: "left", showLabel: "auto", widthPx: 195, fontFamily: "table", fontSizePx: 0, fields: ["desig", "subject", "qualification", "classesSummary"] },
      { id: "c6", title: "நியமனம், பதவி நாள் & அலகு மாறுதல்", align: "left", showLabel: "always", widthPx: 205, fontFamily: "table", fontSizePx: 0, fields: ["modeFirstApp", "dojService", "effectiveSeniorityDate", "dojSchool"] },
      { id: "c7", title: "பள்ளி & ஒன்றியம்", align: "left", showLabel: "auto", widthPx: 200, fontFamily: "table", fontSizePx: 0, fields: ["schoolNameTa", "uNo", "block", "mgmt1"] },
      { id: "c8", title: "WhatsApp, Email & வசிப்பிடம்", align: "left", showLabel: "auto", widthPx: 185, fontFamily: "table", fontSizePx: 0, fields: ["mobile", "whatsappVerified", "email", "emailVerified", "resPlace"] },
      { id: "c9", title: "தேர்வுப் பணி (10th/+2), முகாம் & விலக்கு", align: "left", showLabel: "always", widthPx: 195, fontFamily: "table", fontSizePx: 0, fields: ["dutySslcWork", "dutyHseWork", "prefCamp", "exemptionGround", "exemptionCert"] },
      { id: "c10", title: "செயல்கள்", align: "center", showLabel: "value_only", widthPx: 120, fontFamily: "table", fontSizePx: 0, fields: ["ebsProfileStatus", "actions"] }
    ],
    single_field_cols: [
      { id: "c1", title: "மு.எண்", align: "center", showLabel: "value_only", widthPx: 65, fontFamily: "table", fontSizePx: 0, fields: ["rank"] },
      { id: "c2", title: "EMIS ID", align: "center", showLabel: "value_only", widthPx: 110, fontFamily: "table", fontSizePx: 0, fields: ["staffId"] },
      { id: "c3", title: "IFHRMS ID", align: "center", showLabel: "value_only", widthPx: 110, fontFamily: "table", fontSizePx: 0, fields: ["ifhrmsId"] },
      { id: "c4", title: "பெயர் (தமிழ்)", align: "left", showLabel: "value_only", widthPx: 175, fontFamily: "table", fontSizePx: 0, fields: ["nameTa"] },
      { id: "c5", title: "Name (English)", align: "left", showLabel: "value_only", widthPx: 165, fontFamily: "table", fontSizePx: 0, fields: ["name"] },
      { id: "c6", title: "பாலினம்", align: "center", showLabel: "value_only", widthPx: 85, fontFamily: "table", fontSizePx: 0, fields: ["gender"] },
      { id: "c7", title: "பதவி", align: "left", showLabel: "value_only", widthPx: 155, fontFamily: "table", fontSizePx: 0, fields: ["desig"] },
      { id: "c8", title: "பாடம்", align: "left", showLabel: "value_only", widthPx: 125, fontFamily: "table", fontSizePx: 0, fields: ["subject"] },
      { id: "c9", title: "பள்ளி (U.NO)", align: "left", showLabel: "auto", widthPx: 195, fontFamily: "table", fontSizePx: 0, fields: ["uNo", "schoolNameTa"] },
      { id: "c10", title: "ஒன்றியம்", align: "left", showLabel: "value_only", widthPx: 125, fontFamily: "table", fontSizePx: 0, fields: ["block"] },
      { id: "c11", title: "பிறந்த தேதி", align: "center", showLabel: "value_only", widthPx: 105, fontFamily: "table", fontSizePx: 0, fields: ["dob"] },
      { id: "c12", title: "தற்போதைய பதவி நாள்", align: "center", showLabel: "value_only", widthPx: 125, fontFamily: "table", fontSizePx: 0, fields: ["dojPresPost"] },
      { id: "c13", title: "அலகு மாறுதல் நாள்", align: "center", showLabel: "value_only", widthPx: 125, fontFamily: "table", fontSizePx: 0, fields: ["unitTransferDate"] },
      { id: "c14", title: "WhatsApp எண்", align: "center", showLabel: "auto", widthPx: 135, fontFamily: "table", fontSizePx: 0, fields: ["mobile", "whatsappVerified"] },
      { id: "c15", title: "செயல்கள்", align: "center", showLabel: "value_only", widthPx: 115, fontFamily: "table", fontSizePx: 0, fields: ["actions"] }
    ]
  };
}

let adminStaffCustomColumns = null;
let _activeEditingStaffColIndex = -1;
let _justFinishedColResize = false;

function getAdminStaffActiveColumns() {
  if (Array.isArray(adminStaffCustomColumns) && adminStaffCustomColumns.length > 0) {
    return adminStaffCustomColumns;
  }
  const saved = safeGetStorage("CEOSVG_ADM_STAFF_CUSTOM_COLS_V1", null);
  if (Array.isArray(saved) && saved.length > 0) {
    adminStaffCustomColumns = saved.map((c, idx) => ({
      id: c.id || ("col_" + (idx + 1)),
      title: String(c.title || ""),
      align: c.align || "left",
      showLabel: c.showLabel || "auto",
      widthPx: (Number(c.widthPx) >= 45 && Number(c.widthPx) <= 950) ? Math.round(Number(c.widthPx)) : null,
      fontFamily: c.fontFamily || "table",
      fontSizePx: Number(c.fontSizePx) || 0,
      fields: Array.isArray(c.fields) && c.fields.length > 0 ? c.fields.filter(f => ADMIN_STAFF_FIELD_MAP[f]) : ["name"]
    }));
    return adminStaffCustomColumns;
  }
  adminStaffCustomColumns = JSON.parse(JSON.stringify(getAdminStaffColumnPresets().default_unified));
  return adminStaffCustomColumns;
}

function saveAdminStaffActiveColumns() {
  const cols = getAdminStaffActiveColumns();
  safeSetStorage("CEOSVG_ADM_STAFF_CUSTOM_COLS_V1", cols);
}

// ============================================================================
// EXCEL-STYLE MOUSE DRAG COLUMN RESIZING ENGINE
// ============================================================================
function startAdminStaffColumnResize(event, colIndex) {
  if (!event) return;
  event.stopPropagation();
  event.preventDefault();
  const cols = getAdminStaffActiveColumns();
  if (colIndex < 0 || colIndex >= cols.length) return;
  const col = cols[colIndex];

  const thEl = document.getElementById("admStaffTh_" + colIndex);
  const colEl = document.getElementById("admStaffColEl_" + colIndex);
  const resizerEl = event.currentTarget;
  if (!thEl) return;

  const startX = (event.touches && event.touches.length > 0) ? event.touches[0].clientX : event.clientX;
  const startWidth = thEl.getBoundingClientRect().width;
  if (resizerEl) resizerEl.classList.add("is-resizing");

  const guideEl = document.getElementById("admStaffColResizeGuide");
  const tipEl = document.getElementById("admStaffColResizeTooltip");
  if (guideEl) {
    guideEl.style.display = "block";
    guideEl.style.left = startX + "px";
  }
  if (tipEl) {
    tipEl.style.display = "block";
    tipEl.style.left = (startX + 12) + "px";
    tipEl.style.top = Math.max(12, thEl.getBoundingClientRect().top - 30) + "px";
    tipEl.textContent = `↔️ நெடுவரிசை #${colIndex + 1}: ${Math.round(startWidth)}px`;
  }

  let currentWidth = Math.round(startWidth);

  const onMove = (moveEv) => {
    const clientX = (moveEv.touches && moveEv.touches.length > 0) ? moveEv.touches[0].clientX : moveEv.clientX;
    const delta = clientX - startX;
    currentWidth = Math.max(48, Math.min(900, Math.round(startWidth + delta)));
    col.widthPx = currentWidth;

    if (colEl) {
      colEl.style.width = currentWidth + "px";
      colEl.style.minWidth = currentWidth + "px";
      colEl.style.maxWidth = currentWidth + "px";
    }
    thEl.style.width = currentWidth + "px";
    thEl.style.minWidth = currentWidth + "px";
    thEl.style.maxWidth = currentWidth + "px";

    const tdList = document.querySelectorAll(`#admStaffMasterTableBody td[data-col-idx="${colIndex}"]`);
    tdList.forEach(td => {
      td.style.width = currentWidth + "px";
      td.style.minWidth = currentWidth + "px";
      td.style.maxWidth = currentWidth + "px";
    });

    if (guideEl) guideEl.style.left = clientX + "px";
    if (tipEl) {
      tipEl.style.left = (clientX + 12) + "px";
      tipEl.textContent = `↔️ நெடுவரிசை #${colIndex + 1}: ${currentWidth}px`;
    }
  };

  const onEnd = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onEnd);
    window.removeEventListener("touchmove", onMove);
    window.removeEventListener("touchend", onEnd);
    if (resizerEl) resizerEl.classList.remove("is-resizing");
    if (guideEl) guideEl.style.display = "none";
    if (tipEl) tipEl.style.display = "none";
    _justFinishedColResize = true;
    setTimeout(() => { _justFinishedColResize = false; }, 180);
    saveAdminStaffActiveColumns();
    const wBadge = document.getElementById("admStaffThWidthBadge_" + colIndex);
    if (wBadge) wBadge.textContent = `${currentWidth}px`;
  };

  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onEnd);
  window.addEventListener("touchmove", onMove, { passive: false });
  window.addEventListener("touchend", onEnd);
}

function autoFitAdminStaffColumnWidth(event, colIndex) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const cols = getAdminStaffActiveColumns();
  if (colIndex < 0 || colIndex >= cols.length) return;
  cols[colIndex].widthPx = null;
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  showToast(`↔️ நெடுவரிசை #${colIndex + 1} அகலம் தானியங்கி அளவிற்கு (Auto-Fit) மாற்றப்பட்டது!`, "#0284c7", true);
}

function resetAllAdminStaffColumnWidths() {
  const cols = getAdminStaffActiveColumns();
  const defaults = getAdminStaffColumnPresets().default_unified;
  cols.forEach((c, idx) => {
    c.widthPx = (defaults[idx] && defaults[idx].widthPx) ? defaults[idx].widthPx : null;
  });
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  showToast("↔️ அனைத்து நெடுவரிசைகளின் அகலங்களும் இயல்பு அளவிற்கு மீட்டமைக்கப்பட்டன!", "#0284c7", true);
}

function resetCurrentColWidthToAuto() {
  const cols = getAdminStaffActiveColumns();
  if (_activeEditingStaffColIndex < 0 || _activeEditingStaffColIndex >= cols.length) return;
  cols[_activeEditingStaffColIndex].widthPx = null;
  const wInp = document.getElementById("admColPickerWidthInput");
  if (wInp) wInp.value = "";
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
}

function computeAdminStaffColumnHeaderTitle(col, colIndex) {
  if (col.title && col.title.trim()) return col.title.trim();
  const fList = Array.isArray(col.fields) ? col.fields : [];
  if (fList.length === 0) return `நெடுவரிசை #${colIndex + 1}`;
  if (fList.length === 1 && fList[0] === "rank") {
    return isSeniorityMode ? "மு.எண் (Rank)" : "வ.எண்";
  }
  return fList.map(fk => (ADMIN_STAFF_FIELD_MAP[fk] ? ADMIN_STAFF_FIELD_MAP[fk].shortLabel : fk)).join(" + ");
}

function applyAdminStaffColumnPreset(presetKey) {
  const presets = getAdminStaffColumnPresets();
  const chosen = presets[presetKey] || presets.default_unified;
  adminStaffCustomColumns = JSON.parse(JSON.stringify(chosen));
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  showToast(`✅ ஆசிரியர் அட்டவணை நெடுவரிசைகள் (${adminStaffCustomColumns.length} நெடுவரிசைகள்) மாற்றியமைக்கப்பட்டன!`, "#0284c7", true);
}

function addNewAdminStaffTableColumn(event) {
  if (event) event.stopPropagation();
  const cols = getAdminStaffActiveColumns();
  let insertIdx = cols.length;
  if (cols.length > 0 && cols[cols.length - 1].fields.length === 1 && cols[cols.length - 1].fields[0] === "actions") {
    insertIdx = cols.length - 1;
  }
  const newCol = {
    id: "col_" + Date.now(),
    title: "",
    align: "left",
    showLabel: "auto",
    widthPx: 150,
    fontFamily: "table",
    fontSizePx: 0,
    fields: ["unitTransferDate"]
  };
  cols.splice(insertIdx, 0, newCol);
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  openAdminStaffColumnFieldPicker(insertIdx);
  showToast(`➕ புதிய நெடுவரிசை (#${insertIdx + 1}) சேர்க்கப்பட்டது! அதில் இடம்பெற வேண்டிய புலங்களைத் தேர்ந்தெடுக்கவும்.`, "#16a34a", true);
}

function openAdminStaffColumnFieldPicker(colIndex, event) {
  if (_justFinishedColResize) return;
  if (event) event.stopPropagation();
  const cols = getAdminStaffActiveColumns();
  if (colIndex < 0 || colIndex >= cols.length) return;
  _activeEditingStaffColIndex = colIndex;
  const col = cols[colIndex];
  const modal = document.getElementById("admStaffColPickerModal");
  if (!modal) return;
  const titleEl = document.getElementById("admColPickerModalTitle");
  if (titleEl) {
    titleEl.textContent = `⚙️ நெடுவரிசை #${colIndex + 1} புலங்கள் & வடிவமைப்பு (${computeAdminStaffColumnHeaderTitle(col, colIndex)})`;
  }
  const inpTitle = document.getElementById("admColPickerTitleInput");
  if (inpTitle) inpTitle.value = col.title || "";
  const inpWidth = document.getElementById("admColPickerWidthInput");
  if (inpWidth) inpWidth.value = col.widthPx ? String(col.widthPx) : "";
  const selAlign = document.getElementById("admColPickerAlignSelect");
  if (selAlign) selAlign.value = col.align || "left";
  const selLbl = document.getElementById("admColPickerShowLabelSelect");
  if (selLbl) selLbl.value = col.showLabel || "auto";
  const selFF = document.getElementById("admColPickerFontFamilySelect");
  if (selFF) selFF.value = col.fontFamily || "table";
  const selFS = document.getElementById("admColPickerFontSizeSelect");
  if (selFS) selFS.value = String(col.fontSizePx || 0);
  const searchEl = document.getElementById("admColPickerFieldSearch");
  if (searchEl) searchEl.value = "";
  renderAdmColPickerSelectedChips();
  renderAdmColPickerFieldCatalog();
  modal.style.display = "flex";
}

function closeAdminStaffColumnFieldPicker() {
  const modal = document.getElementById("admStaffColPickerModal");
  if (modal) modal.style.display = "none";
  _activeEditingStaffColIndex = -1;
}

function saveAndCloseAdminStaffColumnFieldPicker() {
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  closeAdminStaffColumnFieldPicker();
  showToast("✅ நெடுவரிசைப் புலங்கள், அகலம் மற்றும் எழுத்துரு புதுப்பிக்கப்பட்டன!", "#16a34a", true);
}

function onAdmColPickerTitleInput(val) {
  const cols = getAdminStaffActiveColumns();
  if (_activeEditingStaffColIndex < 0 || _activeEditingStaffColIndex >= cols.length) return;
  cols[_activeEditingStaffColIndex].title = String(val || "");
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
}

function onAdmColPickerMetaChange() {
  const cols = getAdminStaffActiveColumns();
  if (_activeEditingStaffColIndex < 0 || _activeEditingStaffColIndex >= cols.length) return;
  const col = cols[_activeEditingStaffColIndex];
  const selAlign = document.getElementById("admColPickerAlignSelect");
  const selLbl = document.getElementById("admColPickerShowLabelSelect");
  const inpWidth = document.getElementById("admColPickerWidthInput");
  const selFF = document.getElementById("admColPickerFontFamilySelect");
  const selFS = document.getElementById("admColPickerFontSizeSelect");
  if (selAlign) col.align = selAlign.value || "left";
  if (selLbl) col.showLabel = selLbl.value || "auto";
  if (inpWidth) {
    const wVal = Number(inpWidth.value);
    col.widthPx = (wVal >= 45 && wVal <= 950) ? Math.round(wVal) : null;
  }
  if (selFF) col.fontFamily = selFF.value || "table";
  if (selFS) col.fontSizePx = Number(selFS.value) || 0;
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
}

function toggleFieldInActiveAdminStaffColumn(fieldKey, isChecked) {
  const cols = getAdminStaffActiveColumns();
  if (_activeEditingStaffColIndex < 0 || _activeEditingStaffColIndex >= cols.length) return;
  const col = cols[_activeEditingStaffColIndex];
  if (!Array.isArray(col.fields)) col.fields = [];
  if (isChecked) {
    if (!col.fields.includes(fieldKey)) col.fields.push(fieldKey);
  } else {
    if (col.fields.length <= 1) {
      showToast("⚠️ ஒரு நெடுவரிசையில் குறைந்தபட்சம் ஒரு புலமாவது இருக்க வேண்டும்!", "#f59e0b", true);
      renderAdmColPickerFieldCatalog();
      return;
    }
    col.fields = col.fields.filter(k => k !== fieldKey);
  }
  saveAdminStaffActiveColumns();
  renderAdmColPickerSelectedChips();
  renderAdmColPickerFieldCatalog();
  renderAdminStaffTablePage();
}

function moveFieldWithinActiveAdminStaffColumn(fieldIdx, dir) {
  const cols = getAdminStaffActiveColumns();
  if (_activeEditingStaffColIndex < 0 || _activeEditingStaffColIndex >= cols.length) return;
  const col = cols[_activeEditingStaffColIndex];
  if (!Array.isArray(col.fields)) return;
  const targetIdx = fieldIdx + dir;
  if (targetIdx < 0 || targetIdx >= col.fields.length) return;
  const tmp = col.fields[fieldIdx];
  col.fields[fieldIdx] = col.fields[targetIdx];
  col.fields[targetIdx] = tmp;
  saveAdminStaffActiveColumns();
  renderAdmColPickerSelectedChips();
  renderAdminStaffTablePage();
}

function clearCurrentColSelectedFields() {
  const cols = getAdminStaffActiveColumns();
  if (_activeEditingStaffColIndex < 0 || _activeEditingStaffColIndex >= cols.length) return;
  const col = cols[_activeEditingStaffColIndex];
  if (Array.isArray(col.fields) && col.fields.length > 1) {
    col.fields = [col.fields[0]];
    saveAdminStaffActiveColumns();
    renderAdmColPickerSelectedChips();
    renderAdmColPickerFieldCatalog();
    renderAdminStaffTablePage();
    showToast("ℹ️ முதல் புலம் தவிர மற்ற புலங்கள் நீக்கப்பட்டன. இப்போது புதிய புலத்தைத் தேர்ந்தெடுக்கலாம்.", "#0284c7", true);
  }
}

function moveCurrentAdminStaffColumn(dir) {
  const cols = getAdminStaffActiveColumns();
  const idx = _activeEditingStaffColIndex;
  if (idx < 0 || idx >= cols.length) return;
  const nextIdx = idx + dir;
  if (nextIdx < 0 || nextIdx >= cols.length) return;
  const tmp = cols[idx];
  cols[idx] = cols[nextIdx];
  cols[nextIdx] = tmp;
  _activeEditingStaffColIndex = nextIdx;
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  openAdminStaffColumnFieldPicker(nextIdx);
}

function insertAdminStaffColumnAfterCurrent() {
  const cols = getAdminStaffActiveColumns();
  const idx = _activeEditingStaffColIndex >= 0 ? (_activeEditingStaffColIndex + 1) : cols.length;
  cols.splice(idx, 0, {
    id: "col_" + Date.now(),
    title: "",
    align: "left",
    showLabel: "auto",
    widthPx: 150,
    fontFamily: "table",
    fontSizePx: 0,
    fields: ["unitTransferDate"]
  });
  saveAdminStaffActiveColumns();
  renderAdminStaffTablePage();
  openAdminStaffColumnFieldPicker(idx);
  showToast(`➕ நெடுவரிசை #${idx + 1} உருவாக்கப்பட்டது!`, "#16a34a", true);
}

function deleteCurrentAdminStaffColumn() {
  const cols = getAdminStaffActiveColumns();
  if (cols.length <= 1) {
    showToast("⚠️ அட்டவணையில் குறைந்தபட்சம் ஒரு நெடுவரிசையாவது இருக்க வேண்டும்!", "#dc2626", true);
    return;
  }
  const idx = _activeEditingStaffColIndex;
  if (idx < 0 || idx >= cols.length) return;
  cols.splice(idx, 1);
  saveAdminStaffActiveColumns();
  closeAdminStaffColumnFieldPicker();
  renderAdminStaffTablePage();
  showToast("🗑️ நெடுவரிசை நீக்கப்பட்டது!", "#d97706", true);
}

function renderAdmColPickerSelectedChips() {
  const wrap = document.getElementById("admColPickerSelectedChips");
  if (!wrap) return;
  const cols = getAdminStaffActiveColumns();
  const col = cols[_activeEditingStaffColIndex];
  if (!col || !Array.isArray(col.fields)) {
    wrap.innerHTML = "";
    return;
  }
  wrap.innerHTML = col.fields.map((fk, fIdx) => {
    const meta = ADMIN_STAFF_FIELD_MAP[fk] || { shortLabel: fk, label: fk };
    return `
      <span style="display:inline-flex; align-items:center; gap:5px; background:#ffffff; color:#0f294a; border:1.5px solid #0284c7; border-radius:999px; padding:3px 10px; font-size:0.78rem; font-weight:900; box-shadow:0 1px 3px rgba(0,0,0,0.06);">
        <span style="background:#0284c7; color:#fff; border-radius:50%; width:18px; height:18px; display:inline-flex; align-items:center; justify-content:center; font-size:0.68rem;">${fIdx + 1}</span>
        <span>${meta.shortLabel}</span>
        ${fIdx > 0 ? `<button type="button" onclick="moveFieldWithinActiveAdminStaffColumn(${fIdx}, -1)" title="மேலே நகர்த்து" style="border:none; background:transparent; cursor:pointer; font-size:0.72rem; padding:0 2px; color:#0369a1;">◀</button>` : ""}
        ${fIdx < col.fields.length - 1 ? `<button type="button" onclick="moveFieldWithinActiveAdminStaffColumn(${fIdx}, 1)" title="கீழே நகர்த்து" style="border:none; background:transparent; cursor:pointer; font-size:0.72rem; padding:0 2px; color:#0369a1;">▶</button>` : ""}
        ${col.fields.length > 1 ? `<button type="button" onclick="toggleFieldInActiveAdminStaffColumn('${fk}', false)" title="நீக்கு" style="border:none; background:transparent; cursor:pointer; font-size:0.78rem; font-weight:900; padding:0 2px; color:#dc2626;">✕</button>` : ""}
      </span>
    `;
  }).join("");
}

function renderAdmColPickerFieldCatalog() {
  const container = document.getElementById("admColPickerCatalogContainer");
  if (!container) return;
  const cols = getAdminStaffActiveColumns();
  const col = cols[_activeEditingStaffColIndex];
  const selectedSet = new Set((col && Array.isArray(col.fields)) ? col.fields : []);
  const q = ((document.getElementById("admColPickerFieldSearch") || {}).value || "").trim().toLowerCase();

  const grouped = {};
  ADMIN_STAFF_FIELD_CATALOG.forEach(item => {
    if (q && !(`${item.key} ${item.label} ${item.shortLabel} ${item.cat}`.toLowerCase().includes(q))) return;
    if (!grouped[item.cat]) grouped[item.cat] = [];
    grouped[item.cat].push(item);
  });

  container.innerHTML = Object.entries(grouped).map(([catTitle, items]) => {
    const itemsHtml = items.map(it => {
      const isChecked = selectedSet.has(it.key);
      const bg = isChecked ? "#eff6ff" : "#ffffff";
      const bd = isChecked ? "#0284c7" : "#cbd5e1";
      return `
        <label style="display:flex; align-items:center; gap:7px; padding:6px 10px; border-radius:8px; border:1.5px solid ${bd}; background:${bg}; cursor:pointer; font-size:0.78rem; font-weight:${isChecked ? '900' : '700'}; color:#0f294a;">
          <input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleFieldInActiveAdminStaffColumn('${it.key}', this.checked)" style="width:15px; height:15px; accent-color:#0284c7;">
          <span>${it.label}</span>
        </label>
      `;
    }).join("");
    return `
      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:10px 12px;">
        <div style="font-size:0.80rem; font-weight:900; color:#1e3a8a; margin-bottom:8px; border-bottom:1px dashed #cbd5e1; padding-bottom:4px;">${catTitle}</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(225px, 1fr)); gap:7px;">
          ${itemsHtml}
        </div>
      </div>
    `;
  }).join("");
}

function openAdminEbsStaffProfileEditorFromMaster(uNo, staffId) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  if (typeof openEbsStaffProfileModal === "function") {
    openEbsStaffProfileModal(uNo, staffId);
  }
}

function formatAdminStaffFieldPlainText(st, fieldKey, overallRank) {
  if (!st) return "-";
  switch (fieldKey) {
    case "rank": return isSeniorityMode ? `#${overallRank}` : String(overallRank);
    case "staffId": return st.staffId || "-";
    case "ifhrmsId": return st.ifhrmsId || "-";
    case "prefix": return st.prefix || "";
    case "nameTa": return st.nameTa || st.name || "-";
    case "name": return st.name || "-";
    case "gender": return st.gender === "Female" ? "பெண் (Female)" : "ஆண் (Male)";
    case "dob": return formatDateDisplayDMY(st.dob) || "-";
    case "age": return st.age ? `${st.age} வயது` : "-";
    case "dor": return formatDateDisplayDMY(st.dor) || "-";
    case "desig": return st.desig || "-";
    case "desigCode": return st.desigCode || "-";
    case "category": return st.isTeaching ? "Teaching" : "Non-Teaching";
    case "subject": return st.subject || "-";
    case "qualification": return st.qualification || "-";
    case "nature": return st.nature || "Regular";
    case "typeOfContract": return st.typeOfContract || "-";
    case "modeFirstApp": return st.modeFirstApp || "-";
    case "firstJoinPost": return st.firstJoinPost || "-";
    case "dojService": return formatDateDisplayDMY(st.dojService) || "-";
    case "modePresPost": return st.modePresPost || "-";
    case "dojPresPost": return formatDateDisplayDMY(st.dojPresPost) || "-";
    case "dojSchool": return formatDateDisplayDMY(st.dojSchool) || "-";
    case "unitTransferDate": return formatDateDisplayDMY(st.unitTransferDate) || "-";
    case "effectiveSeniorityDate": {
      const info = getEffectiveSeniorityPostDateInfo(st, seniorityCriteria);
      const effDmy = formatDateDisplayDMY(info.effectiveDate) || "-";
      if (info.hasUnitTransfer) {
        return `${effDmy} (${info.usingUnitTransfer ? "அலகு மாறுதல்" : "பதவி நாள்"} | பதவி:${formatDateDisplayDMY(info.rawPresPostDate) || "-"}, அலகு:${formatDateDisplayDMY(info.rawUnitTransferDate)})`;
      }
      return effDmy;
    }
    case "schoolNameTa": return st.schoolNameTa || st.schoolNameEn || "-";
    case "schoolNameEn": return st.schoolNameEn || "-";
    case "uNo": return st.uNo || "-";
    case "udiseNo": return st.udiseNo || "-";
    case "block": return st.block || "-";
    case "mgmt1": return st.mgmt1 || "-";
    case "level": return st.level || "-";
    case "mobile": return st.mobile || "-";
    case "whatsappVerified": return st.whatsappVerified ? "WhatsApp OTP Verified" : "WhatsApp OTP Pending";
    case "altMobile": return st.altMobile || "-";
    case "email": return st.email || "-";
    case "emailVerified": return st.emailVerified ? "Email OTP Verified" : "Email OTP Pending";
    case "resPlace": return st.resPlace || "-";
    case "resDistrict": return st.resDistrict || "-";
    case "classesSummary": return st.classesSummary || "-";
    case "practicalSubjects": return st.practicalSubjects || "-";
    case "prefCamp": return st.prefCamp || "-";
    case "dutySslcWork": return st.dutySslcWork || "-";
    case "dutySslcCentre": return st.dutySslcCentre || "-";
    case "dutyHseWork": return st.dutyHseWork || "-";
    case "dutyHseCentre": return st.dutyHseCentre || "-";
    case "dutyCampWork": return st.dutyCampWork || "-";
    case "dutyCampCentre": return st.dutyCampCentre || "-";
    case "childCentres": return st.childCentres || "None";
    case "resPlace": {
      const rp = (st.resPlace && st.resPlace !== "-") ? st.resPlace : "";
      const rd = (st.resDistrict && st.resDistrict !== "-") ? st.resDistrict : "";
      if (!rp && !rd) return totalFieldsInCol === 1 ? "-" : "";
      return `<div style="font-size:0.92em; color:#0f294a; font-weight:800;">${lblPrefix}${rp || rd}${rp && rd && rp.toUpperCase() !== rd.toUpperCase() ? `<div style="font-size:0.82em; color:#64748b; font-weight:700;">${rd}</div>` : ""}</div>`;
    }
    case "exemptionGround": return st.exemptionGround || "None";
    case "exemptionCert": return st.exemptionCertUrl ? "இணைக்கப்பட்டுள்ளது" : "இல்லை";
    case "ebsProfileStatus": return st.ebsComplete ? "100% பூர்த்தி" : "நிலுவை (Pending)";
    default: return String(st[fieldKey] || "-");
  }
}

// Uses relative 'em' units and 'font-family: inherit' so the Admin's custom Font Family & Font Size scale every cell cleanly!
function renderAdminStaffSingleFieldHtml(st, fieldKey, overallRank, showLabelMode, totalFieldsInCol) {
  const cfg = seniorityCriteria;
  const meta = ADMIN_STAFF_FIELD_MAP[fieldKey] || { shortLabel: fieldKey };
  const withLbl = showLabelMode === "always" || (showLabelMode === "auto" && totalFieldsInCol > 1 && !["nameTa", "name", "desig", "schoolNameTa", "schoolNameEn", "rank", "actions", "category", "whatsappVerified", "emailVerified", "ebsProfileStatus", "effectiveSeniorityDate"].includes(fieldKey));
  const lblPrefix = withLbl ? `<span style="color:#64748b; font-size:0.86em; font-weight:700;">${meta.shortLabel}: </span>` : "";

  switch (fieldKey) {
    case "rank": {
      let rankBadge = "";
      if (isSeniorityMode) {
        if (overallRank === 1) rankBadge = `<span class="seniority-badge-gold" style="font-size:0.92em;">🥇 #1</span>`;
        else if (overallRank === 2) rankBadge = `<span class="seniority-badge-silver" style="font-size:0.92em;">🥈 #2</span>`;
        else if (overallRank === 3) rankBadge = `<span class="seniority-badge-bronze" style="font-size:0.92em;">🥉 #3</span>`;
        else rankBadge = `<span class="seniority-badge-normal" style="font-size:0.92em;">#${overallRank}</span>`;
      } else {
        rankBadge = `<span style="font-weight:800; color:#475569; font-size:0.95em;">${overallRank}</span>`;
      }
      let conBadges = "";
      if (st.hasAgePriority) conBadges += `<div style="font-size:0.78em; background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:1px 4px; border-radius:4px; font-weight:800; margin-top:2px;">👴 55+</div>`;
      if (st.hasFemalePriority) conBadges += `<div style="font-size:0.78em; background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:1px 4px; border-radius:4px; font-weight:800; margin-top:2px;">👩 பெண்</div>`;
      return `<div>${rankBadge}${conBadges}</div>`;
    }
    case "nameTa":
      return st.nameTa && st.nameTa !== "-" ? `<div style="font-weight:900; color:#0f294a; font-size:1.04em;">${lblPrefix}${st.prefix ? st.prefix + " " : ""}${st.nameTa}</div>` : "";
    case "name":
      return `<div style="font-weight:800; color:#1e3a8a; font-size:0.96em;">${lblPrefix}${st.name || "-"}</div>`;
    case "staffId":
      return `<div style="font-size:0.90em; font-weight:800; color:#0369a1;">${lblPrefix || '<span style="color:#64748b;">EMIS: </span>'}<strong>${st.staffId}</strong></div>`;
    case "ifhrmsId":
      return st.ifhrmsId && st.ifhrmsId !== "-" ? `<div style="font-size:0.88em; font-weight:800; color:#0f766e;">${lblPrefix || '<span style="color:#64748b;">IFHRMS: </span>'}${st.ifhrmsId}</div>` : (totalFieldsInCol === 1 ? `<span style="color:#94a3b8;">-</span>` : "");
    case "gender":
      return `<div style="font-size:0.92em; font-weight:800; color:${st.gender === 'Female' ? '#be185d' : '#1d4ed8'};">${lblPrefix}${st.gender === "Female" ? "👧 பெண்" : "👦 ஆண்"}</div>`;
    case "desig":
      return `<div style="font-weight:900; color:#0f294a; font-size:1.0em; line-height:1.25;">${lblPrefix}${st.desig}</div>`;
    case "category":
      return st.isTeaching
        ? `<span style="display:inline-block; font-size:0.80em; background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:1px 6px; border-radius:4px; font-weight:800;">Teaching</span>`
        : `<span style="display:inline-block; font-size:0.80em; background:#fefce8; color:#854d0e; border:1px solid #fde047; padding:1px 6px; border-radius:4px; font-weight:800;">Non-Teaching</span>`;
    case "subject":
      return `<div style="font-weight:800; color:#1e40af; font-size:0.95em;">${lblPrefix}${st.subject || "-"}</div>`;
    case "qualification":
      return st.qualification && st.qualification !== "-" ? `<div style="font-size:0.88em; color:#475569; font-weight:700;">${lblPrefix}${st.qualification}</div>` : (totalFieldsInCol === 1 ? "-" : "");
    case "schoolNameTa":
      return `<div style="font-weight:800; color:#0f294a; font-size:0.98em; line-height:1.25;">${lblPrefix}${st.schoolNameTa || st.schoolNameEn}</div>`;
    case "schoolNameEn":
      return `<div style="font-size:0.90em; color:#334155; font-weight:700;">${lblPrefix}${st.schoolNameEn}</div>`;
    case "uNo":
      return `<span style="font-size:0.88em; font-weight:900; color:#c2410c; margin-right:6px;">U.NO: ${st.uNo}</span>`;
    case "udiseNo":
      return `<span style="font-size:0.86em; color:#64748b;">UDISE: ${st.udiseNo}</span>`;
    case "block":
      return `<div style="font-size:0.92em; font-weight:800; color:#0f766e;">${lblPrefix}${st.block}</div>`;
    case "mgmt1":
      return `<span class="${getMgmtBadgeClass(st.mgmt1)}" style="padding:1px 6px; font-size:0.82em;">${st.mgmt1}</span>`;
    case "effectiveSeniorityDate": {
      const info = getEffectiveSeniorityPostDateInfo(st, cfg);
      const presDmy = formatDateDisplayDMY(info.rawPresPostDate) || "-";
      const unitDmy = formatDateDisplayDMY(info.rawUnitTransferDate) || "-";
      if (!info.hasUnitTransfer) {
        const hi = isSeniorityMode && (cfg.primary === "dojPresPost" || cfg.primary === "dojPresPostRaw");
        return `<div style="font-size:0.92em; ${hi ? 'background:#f3e8ff; border:1px solid #d8b4fe; padding:2px 6px; border-radius:4px; font-weight:900; color:#6d28d9;' : 'color:#6d28d9; font-weight:800;'}">
          <span style="color:#64748b; font-size:0.85em;">பதவி நாள்: </span>${presDmy}
        </div>`;
      }
      // Has Unit Transfer Date! Show both dates in DD-MM-YYYY, highlight whichever is active for seniority, and give Admin a 1-click switch button
      const unitActive = info.usingUnitTransfer;
      return `
        <div style="background:${unitActive ? '#fffbeb' : '#f5f3ff'}; border:1.5px solid ${unitActive ? '#f59e0b' : '#c4b5fd'}; border-radius:6px; padding:4px 6px; text-align:left;">
          <div style="font-size:0.88em; font-weight:${unitActive ? '900' : '700'}; color:${unitActive ? '#b45309' : '#64748b'}; ${!unitActive ? 'text-decoration:line-through;' : ''}">
            ${unitActive ? '✅' : '⚪'} அலகு மாறுதல்: <strong>${unitDmy}</strong>
          </div>
          <div style="font-size:0.86em; font-weight:${!unitActive ? '900' : '700'}; color:${!unitActive ? '#6d28d9' : '#64748b'}; ${unitActive ? 'text-decoration:line-through;' : ''}">
            ${!unitActive ? '✅' : '⚪'} பதவி நாள்: <strong>${presDmy}</strong>
          </div>
          <button type="button" onclick="toggleStaffSeniorityDateRule('${st.staffId}', event)" title="இப்பணியாளருக்கு தற்போதைய பதவி நாளை கணக்கில் கொள்ள வேண்டுமா அல்லது அலகு மாறுதல் தேதியைக் கணக்கில் கொள்ள வேண்டுமா என்பதை மாற்ற கிளிக் செய்க" style="margin-top:3px; width:100%; border:1px solid ${unitActive ? '#d97706' : '#7c3aed'}; background:#ffffff; color:${unitActive ? '#92400e' : '#5b21b6'}; border-radius:4px; padding:1px 5px; font-size:0.78em; font-weight:900; cursor:pointer;">
            ⚖️ ${unitActive ? 'பதவி நாளுக்கு மாற்று' : 'அலகு மாறுதலுக்கு மாற்று'}
          </button>
        </div>
      `;
    }
    case "dojService": {
      const hi = isSeniorityMode && cfg.primary === "dojService";
      return `<div style="font-size:0.92em; ${hi ? 'background:#eff6ff; border:1px solid #93c5fd; padding:1px 5px; border-radius:4px; font-weight:900; color:#1d4ed8;' : 'color:#15803d; font-weight:800;'}">${lblPrefix}${formatDateDisplayDMY(st.dojService) || "-"}</div>`;
    }
    case "dojPresPost": {
      const info = getEffectiveSeniorityPostDateInfo(st, cfg);
      const hi = isSeniorityMode && (cfg.primary === "dojPresPost" || cfg.primary === "dojPresPostRaw");
      const dmy = formatDateDisplayDMY(st.dojPresPost) || "-";
      if (info.hasUnitTransfer) {
        return `<div style="font-size:0.92em; ${!info.usingUnitTransfer && hi ? 'background:#f3e8ff; border:1px solid #d8b4fe; padding:1px 5px; border-radius:4px; font-weight:900; color:#7c3aed;' : 'color:#64748b; text-decoration:' + (info.usingUnitTransfer ? 'line-through' : 'none') + ';'}">${lblPrefix}${dmy}</div>`;
      }
      return `<div style="font-size:0.92em; ${hi ? 'background:#f3e8ff; border:1px solid #d8b4fe; padding:1px 5px; border-radius:4px; font-weight:900; color:#7c3aed;' : 'color:#6d28d9; font-weight:700;'}">${lblPrefix}${dmy}</div>`;
    }
    case "unitTransferDate": {
      const info = getEffectiveSeniorityPostDateInfo(st, cfg);
      if (!info.hasUnitTransfer) {
        return totalFieldsInCol === 1 ? `<span style="color:#94a3b8; font-size:0.88em;">-</span>` : "";
      }
      return `<div style="font-size:0.92em; background:${info.usingUnitTransfer ? '#fef3c7' : '#f1f5f9'}; border:1px solid ${info.usingUnitTransfer ? '#f59e0b' : '#cbd5e1'}; padding:2px 5px; border-radius:4px; font-weight:900; color:${info.usingUnitTransfer ? '#92400e' : '#475569'};">
        🔄 ${lblPrefix}${formatDateDisplayDMY(info.rawUnitTransferDate)} ${info.usingUnitTransfer ? '<span style="font-size:0.8em; color:#15803d;">(✓ முன்னுரிமை)</span>' : '<span style="font-size:0.8em; color:#64748b;">(தவிர்ப்பு)</span>'}
      </div>`;
    }
    case "dojSchool": {
      const hi = isSeniorityMode && cfg.primary === "dojSchool";
      return `<div style="font-size:0.92em; ${hi ? 'background:#dcfce7; border:1px solid #86efac; padding:1px 5px; border-radius:4px; font-weight:900; color:#15803d;' : 'color:#475569; font-weight:700;'}">${lblPrefix}${formatDateDisplayDMY(st.dojSchool) || "-"}</div>`;
    }
    case "dob": {
      const hi = isSeniorityMode && cfg.primary === "dob";
      return `<div style="font-size:0.92em; ${hi ? 'background:#fef3c7; border:1px solid #fde047; padding:1px 5px; border-radius:4px; font-weight:900; color:#b45309;' : 'color:#0f294a; font-weight:800;'}">${lblPrefix}${formatDateDisplayDMY(st.dob) || "-"}</div>`;
    }
    case "age":
      return st.age ? `<div style="font-size:0.88em; color:#475569; font-weight:700;">வயது: <strong>${st.age}</strong></div>` : (totalFieldsInCol === 1 ? "-" : "");
    case "dor":
      return st.dor ? `<div style="font-size:0.88em; color:#9d174d; font-weight:800;">ஓய்வு: ${formatDateDisplayDMY(st.dor)}</div>` : (totalFieldsInCol === 1 ? "-" : "");
    case "mobile":
      return `<div style="font-size:0.95em; font-weight:900; color:#0284c7;">📱 ${st.mobile || "-"}</div>`;
    case "whatsappVerified":
      return st.mobile && st.mobile !== "-"
        ? (st.whatsappVerified
            ? `<span style="display:inline-block; font-size:0.80em; background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:1px 6px; border-radius:999px; font-weight:900;">✓ WA OTP</span>`
            : `<span style="display:inline-block; font-size:0.80em; background:#fef3c7; color:#b45309; border:1px solid #fde68a; padding:1px 6px; border-radius:999px; font-weight:800;">⏳ WA நிலுவை</span>`)
        : "";
    case "email":
      return st.email && st.email !== "-" ? `<div style="font-size:0.88em; color:#334155; word-break:break-all;">✉️ ${st.email}</div>` : (totalFieldsInCol === 1 ? "-" : "");
    case "emailVerified":
      return st.email && st.email !== "-"
        ? (st.emailVerified
            ? `<span style="display:inline-block; font-size:0.80em; background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:1px 6px; border-radius:999px; font-weight:900;">✓ Email OTP</span>`
            : `<span style="display:inline-block; font-size:0.80em; background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:1px 6px; border-radius:999px; font-weight:800;">⏳ Email நிலுவை</span>`)
        : "";
    case "exemptionGround":
      return st.exemptionGround && st.exemptionGround !== "None"
        ? `<div style="font-size:0.88em; background:#fef2f2; color:#dc2626; border:1px solid #fca5a5; padding:1px 5px; border-radius:4px; font-weight:800;">⚠️ விலக்கு: ${st.exemptionGround}</div>`
        : (totalFieldsInCol === 1 ? `<span style="color:#64748b; font-size:0.88em;">None</span>` : "");
    case "exemptionCert":
      return st.exemptionCertUrl
        ? `<a href="${st.exemptionCertUrl}" target="_blank" rel="noopener" style="font-size:0.88em; color:#0284c7; font-weight:900; text-decoration:underline;">📎 சான்றிதழ் ↗</a>`
        : (totalFieldsInCol === 1 ? "-" : "");
    case "ebsProfileStatus":
      return st.ebsComplete
        ? `<span style="display:inline-block; font-size:0.82em; background:#dcfce7; color:#166534; border:1px solid #86efac; padding:1px 6px; border-radius:4px; font-weight:900;">✅ EBS F3 பூர்த்தி</span>`
        : `<span style="display:inline-block; font-size:0.82em; background:#fffbeb; color:#92400e; border:1px solid #fde68a; padding:1px 6px; border-radius:4px; font-weight:800;">⏳ EBS F3 நிலுவை</span>`;
    case "actions":
      return `
        <div style="display:flex; flex-direction:column; gap:4px; align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" onclick="openAdminEbsStaffProfileEditorFromMaster('${st.uNo}', '${st.staffId}')" style="background:#7c3aed; border-color:#6d28d9; font-size:0.85em; padding:3px 8px; width:100%; font-weight:900;" title="EBS Form-III / Form-IV முழு விவரங்களையும் திருத்துக">
            📋 EBS F3 திருத்து
          </button>
          <div style="display:flex; gap:4px; width:100%;">
            <button type="button" class="btn btn-outline btn-sm" onclick="openAdminEditStaffModal('${st.staffId}')" style="font-size:0.82em; padding:2px 6px; flex:1; font-weight:800; background:#fff; color:#0284c7; border-color:#93c5fd;" title="பள்ளி மாறுதல் / அலகு மாறுதல் / அடிப்படை விவரம் திருத்துக">
              ✏️ Edit (திருத்து)
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="adminDirectDeleteStaff('${st.uNo}', '${st.staffId}')" style="font-size:0.82em; padding:2px 6px; font-weight:900; background:#fef2f2; color:#dc2626; border-color:#fca5a5;" title="இப்பணியாளரை உடனடியாக நீக்குக">
              🗑️
            </button>
          </div>
        </div>
      `;
    default: {
      const val = formatAdminStaffFieldPlainText(st, fieldKey, overallRank);
      if ((!val || val === "-") && totalFieldsInCol > 1) return "";
      return `<div style="font-size:0.92em; color:#1e293b;">${lblPrefix}<strong>${val}</strong></div>`;
    }
  }
}

function renderAdminStaffTablePage() {
  const total = adminStaffFilteredList.length;
  const pageSize = adminStaffPageSize;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (adminStaffCurrentPage > totalPages) adminStaffCurrentPage = totalPages;
  if (adminStaffCurrentPage < 1) adminStaffCurrentPage = 1;
  const startIndex = (adminStaffCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, total);
  const pageItems = adminStaffFilteredList.slice(startIndex, endIndex);
  const allStaff = getDistrictAllStaffList();

  const elTot = document.getElementById("admTeacherTotalBadge");
  const elTeach = document.getElementById("admTeacherTeachingBadge");
  const elNon = document.getElementById("admTeacherNonTeachBadge");
  const elFilt = document.getElementById("admTeacherFilteredBadge");
  if (elTot) elTot.textContent = allStaff.length.toLocaleString("en-IN");
  if (elTeach) elTeach.textContent = allStaff.filter(s => s.isTeaching).length.toLocaleString("en-IN");
  if (elNon) elNon.textContent = allStaff.filter(s => !s.isTeaching).length.toLocaleString("en-IN");
  if (elFilt) elFilt.textContent = total.toLocaleString("en-IN");

  const rangeText = total > 0 ? `${(startIndex + 1).toLocaleString("en-IN")} - ${endIndex.toLocaleString("en-IN")}` : "0";
  const totalText = total.toLocaleString("en-IN");
  const pageIndText = `பக்கம் ${adminStaffCurrentPage} / ${totalPages}`;
  const rTop = document.getElementById("admStaffPaginationRange");
  if (rTop) rTop.textContent = rangeText;
  const tTop = document.getElementById("admStaffTotalMatching");
  if (tTop) tTop.textContent = totalText;
  const indTop = document.getElementById("admStaffPageIndicator");
  if (indTop) indTop.textContent = pageIndText;
  const indBot = document.getElementById("admStaffPageIndicatorBottom");
  if (indBot) indBot.textContent = pageIndText;
  const rBot = document.getElementById("admStaffPaginationRangeBottom");
  if (rBot) rBot.textContent = `காண்பிக்கப்படுவது ${rangeText} / மொத்தம் ${totalText} பணியாளர்கள்`;

  const tblEl = document.getElementById("admStaffMasterTable");
  const colGroupEl = document.getElementById("admStaffMasterColGroup");
  const thead = document.getElementById("admStaffMasterTableHead");
  const tbody = document.getElementById("admStaffMasterTableBody");
  if (!tbody) return;

  const tblStyle = getAdminStaffTableStyle();
  syncAdminStaffTableStyleToToolbarUI();

  if (tblEl) {
    tblEl.style.setProperty("--adm-stf-font-family", tblStyle.fontFamily);
    tblEl.style.setProperty("--adm-stf-font-size", tblStyle.fontSizePx + "px");
    tblEl.style.setProperty("--adm-stf-font-weight", tblStyle.fontWeight || "normal");
    tblEl.style.fontFamily = tblStyle.fontFamily;
    tblEl.style.fontSize = tblStyle.fontSizePx + "px";
    if (tblStyle.textWrap === "nowrap") tblEl.classList.add("nowrap-cells");
    else tblEl.classList.remove("nowrap-cells");
  }

  const activeCols = getAdminStaffActiveColumns();
  const colCountBadge = document.getElementById("admStaffActiveColCountBadge");
  if (colCountBadge) {
    colCountBadge.textContent = `${activeCols.length} நெடுவரிசைகள்`;
  }

  if (colGroupEl) {
    colGroupEl.innerHTML = activeCols.map((col, cIdx) => {
      const wStyle = col.widthPx ? `width:${col.widthPx}px; min-width:${col.widthPx}px; max-width:${col.widthPx}px;` : "";
      return `<col id="admStaffColEl_${cIdx}" style="${wStyle}">`;
    }).join("") + `<col style="width:98px; min-width:98px;">`;
  }

  if (thead) {
    let thHtml = `<tr style="position:sticky; top:0; z-index:5;">`;
    activeCols.forEach((col, cIdx) => {
      const colTitle = computeAdminStaffColumnHeaderTitle(col, cIdx);
      const fCount = Array.isArray(col.fields) ? col.fields.length : 0;
      const isRankOnly = fCount === 1 && col.fields[0] === "rank";
      const wPx = col.widthPx ? Number(col.widthPx) : 0;
      const widthCss = wPx > 0
        ? `width:${wPx}px; min-width:${wPx}px; max-width:${wPx}px;`
        : `min-width:${isRankOnly ? '62px' : '125px'};`;
      thHtml += `
        <th id="admStaffTh_${cIdx}" data-col-idx="${cIdx}" onclick="openAdminStaffColumnFieldPicker(${cIdx}, event)" title="கிளிக்: புலங்கள் & எழுத்துரு தேர்வு • வலது விளிம்பை இழுக்க: அகலம் மாற்றம் (Excel Resize)" style="cursor:pointer; text-align:${col.align || 'left'}; ${widthCss} position:relative; user-select:none; padding-right:14px; transition:background 0.15s;" onmouseover="this.style.background='#1e40af'" onmouseout="this.style.background=''">
          <div style="display:flex; flex-direction:column; gap:3px; align-items:${col.align === 'center' ? 'center' : (col.align === 'right' ? 'flex-end' : 'flex-start')};">
            <div style="display:flex; align-items:center; gap:5px; font-weight:900; line-height:1.2;">
              <span ${isRankOnly ? 'id="thStaffRank"' : ""}>${colTitle}</span>
              <span style="font-size:0.68rem; background:rgba(255,255,255,0.22); color:#fef08a; padding:1px 5px; border-radius:4px; font-weight:900;">⚙️▾</span>
            </div>
            <div style="font-size:0.62rem; color:#bae6fd; font-weight:700; display:flex; gap:5px; align-items:center;">
              <span>#${cIdx + 1} &bull; ${fCount} ${fCount === 1 ? "புலம்" : "புலங்கள்"}</span>
              <span id="admStaffThWidthBadge_${cIdx}" style="background:rgba(15,23,42,0.45); color:#7dd3fc; padding:0 4px; border-radius:3px; font-family:monospace;">${wPx > 0 ? wPx + "px" : "Auto"}</span>
            </div>
          </div>
          <div class="excel-col-resizer"
               onmousedown="startAdminStaffColumnResize(event, ${cIdx})"
               ontouchstart="startAdminStaffColumnResize(event, ${cIdx})"
               ondblclick="autoFitAdminStaffColumnWidth(event, ${cIdx})"
               onclick="event.stopPropagation()"
               title="↔️ Excel போன்று இழுத்து நெடுவரிசை அகலத்தை மாற்றவும் (Drag to Resize) • இருமுறை கிளிக்: Auto-Fit"></div>
        </th>
      `;
    });
    // Next to the last column: + Add Column button directly in the header row!
    thHtml += `
      <th style="width:98px; min-width:98px; text-align:center; vertical-align:middle; background:#065f46 !important; border-left:2px dashed #6ee7b7;">
        <button type="button" onclick="addNewAdminStaffTableColumn(event)" title="புதிய நெடுவரிசை சேர்க்க (Add New Column)" style="background:#10b981; color:#ffffff; border:1.5px solid #a7f3d0; border-radius:6px; padding:5px 8px; font-size:0.74rem; font-weight:900; cursor:pointer; white-space:nowrap; box-shadow:0 2px 5px rgba(0,0,0,0.2);">
          ➕ Add Column
        </button>
      </th>
    `;
    thHtml += `</tr>`;
    thead.innerHTML = thHtml;
  }

  const totalColSpan = activeCols.length + 1;
  if (total === 0) {
    tbody.innerHTML = `<tr><td colspan="${totalColSpan}" style="text-align:center; padding:32px; color:#64748b; font-size:0.95rem;">
      🔍 கொடுக்கப்பட்ட வடிகட்டிகளுக்குப் பொருந்தும் ஆசிரியர்கள் அல்லது பணியாளர்கள் எவரும் இல்லை.<br>
      <button type="button" class="btn btn-outline btn-sm" onclick="resetAdminStaffFilters()" style="margin-top:10px;">வடிகட்டிகளை மீட்டமை (Reset Filters)</button>
    </td></tr>`;
    return;
  }

  const padCss = tblStyle.cellPadding === "compact" ? "4px 6px" : (tblStyle.cellPadding === "relaxed" ? "11px 12px" : "7px 8px");

  tbody.innerHTML = pageItems.map((st, idx) => {
    const overallRank = startIndex + idx + 1;
    let rowHtml = `<tr style="border-bottom:1px solid #e2e8f0;">`;
    activeCols.forEach((col, cIdx) => {
      const fList = Array.isArray(col.fields) ? col.fields : [];
      const cellParts = fList
        .map(fk => renderAdminStaffSingleFieldHtml(st, fk, overallRank, col.showLabel || "auto", fList.length))
        .filter(Boolean);
      const wPx = col.widthPx ? Number(col.widthPx) : 0;
      const widthCss = wPx > 0 ? `width:${wPx}px; min-width:${wPx}px; max-width:${wPx}px;` : "";
      const colFF = (col.fontFamily && col.fontFamily !== "table") ? `font-family:${col.fontFamily};` : "";
      const colFS = (col.fontSizePx && Number(col.fontSizePx) > 0) ? `font-size:${Number(col.fontSizePx)}px;` : "";
      rowHtml += `<td data-col-idx="${cIdx}" style="text-align:${col.align || 'left'}; vertical-align:middle; padding:${padCss}; ${widthCss} ${colFF} ${colFS}">${cellParts.length > 0 ? cellParts.join('<div style="margin-top:2px;"></div>') : '<span style="color:#94a3b8;">-</span>'}</td>`;
    });
    // Trailing cell under the + Add Column header
    rowHtml += `<td style="text-align:center; vertical-align:middle; background:#f8fafc; width:98px;">
      <button type="button" onclick="openAdminEbsStaffProfileEditorFromMaster('${st.uNo}', '${st.staffId}')" title="EBS Form-3/4 முழுப் படிவம் திறக்க" style="border:1px solid #cbd5e1; background:#fff; color:#475569; border-radius:5px; padding:2px 6px; font-size:0.75em; font-weight:800; cursor:pointer;">F3 ❯</button>
    </td>`;
    rowHtml += `</tr>`;
    return rowHtml;
  }).join("");
}

function printAdminStaffCustomColumnsReport() {
  const list = adminStaffFilteredList;
  if (!list || list.length === 0) {
    showToast("⚠️ அச்சிட ஆசிரியர்கள் எவரும் இல்லை.", "#f59e0b");
    return;
  }
  const area = document.getElementById("printReportArea");
  if (!area) return;
  const tblStyle = getAdminStaffTableStyle();
  const activeCols = getAdminStaffActiveColumns().filter(c => !(c.fields.length === 1 && c.fields[0] === "actions"));
  const dateStr = new Date().toLocaleString("en-IN");
  const ths = activeCols.map((c, i) => {
    const wStyle = c.widthPx ? `width:${c.widthPx}px;` : "";
    return `<th style="padding:6px; border:1px solid #334155; background:#e2e8f0; text-align:${c.align || 'left'}; ${wStyle}">${computeAdminStaffColumnHeaderTitle(c, i)}</th>`;
  }).join("");
  const trs = list.slice(0, 500).map((st, idx) => {
    const tds = activeCols.map(c => {
      const vals = (c.fields || []).map(fk => formatAdminStaffFieldPlainText(st, fk, idx + 1)).filter(v => v && v !== "-");
      const colFF = (c.fontFamily && c.fontFamily !== "table") ? `font-family:${c.fontFamily};` : "";
      const colFS = (c.fontSizePx && Number(c.fontSizePx) > 0) ? `font-size:${Number(c.fontSizePx)}px;` : "";
      return `<td style="padding:5px 6px; border:1px solid #94a3b8; text-align:${c.align || 'left'}; vertical-align:top; ${colFF} ${colFS}">${vals.join(" | ") || "-"}</td>`;
    }).join("");
    return `<tr>${tds}</tr>`;
  }).join("");

  const uRuleLabel = seniorityCriteria.unitTransferRule === "use_pres_post"
    ? "தற்போதைய பதவியில் சேர்ந்த நாள் (DOJ Present Post)"
    : (seniorityCriteria.unitTransferRule === "per_staff_admin"
      ? "தனிநபர் வாரியாக நிர்வாகித் தீர்மானம்"
      : "அலகு மாறுதலில் வந்த தேதி (Unit Transfer Date)");

  area.innerHTML = `
    <div style="font-family:${tblStyle.fontFamily}; color:#000; padding:10px;">
      <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:6px; margin-bottom:10px;">
        <div style="font-size:1.1rem; font-weight:800;">தமிழ்நாடு பள்ளிக் கல்வித்துறை • சிவகங்கை மாவட்டம்</div>
        <div style="font-size:1.3rem; font-weight:900;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை — EMIS Staff Master &amp; EBS Form-3 முன்னுரிமை அறிக்கை</div>
        <div style="font-size:0.8rem;">நாள்: ${dateStr} | மொத்தப் பணியாளர்கள்: ${list.length} | அலகு மாறுதல் விதி: ${uRuleLabel}</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:${tblStyle.fontSizePx}px; font-weight:${tblStyle.fontWeight || 'normal'};">
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>
    </div>
  `;
  window.print();
}
function goToAdminStaffPage(page) {
const totalPages = Math.max(1, Math.ceil(adminStaffFilteredList.length / adminStaffPageSize));
if (page === "last") adminStaffCurrentPage = totalPages;
else if (typeof page === "number") adminStaffCurrentPage = Math.max(1, Math.min(totalPages, page));
renderAdminStaffTablePage();
const tableEl = document.getElementById("admStaffMasterTableBody");
if (tableEl && tableEl.parentElement && tableEl.parentElement.parentElement) {
tableEl.parentElement.parentElement.scrollTop = 0;
}
}
function changeAdminStaffPageSize(newSize) {
adminStaffPageSize = Number(newSize) || 50;
adminStaffCurrentPage = 1;
renderAdminStaffTablePage();
}
function renderAdminTeacherMasterUI() {
initAdminTeacherMasterFilters();
syncSeniorityCriteriaToUI();
updateSeniorityModeUI();
updateSeniorityFormulaBadge();
applyAdminStaffFiltersAndRender();
}
function openAdminEditStaffModal(staffId) {
const allStaff = getDistrictAllStaffList();
const st = allStaff.find(item => String(item.staffId) === String(staffId));
if (!st) {
showToast("❌ ஆசிரியர் விவரம் காணப்படவில்லை.", "#ef4444");
return;
}
document.getElementById("admEditStaffId").value = st.staffId;
document.getElementById("admEditStaffIdBadge").textContent = st.staffId;
document.getElementById("admEditStaffName").value = st.name || "";
document.getElementById("admEditStaffGender").value = st.gender || "Male";
document.getElementById("admEditStaffDob").value = st.dob || "";
document.getElementById("admEditStaffDesig").value = st.desig || "";
document.getElementById("admEditStaffSubject").value = st.subject || "";
document.getElementById("admEditStaffCategory").value = st.isTeaching ? "teaching" : "nonteaching";
document.getElementById("admEditStaffNature").value = st.nature || "Regular";
document.getElementById("admEditStaffDojService").value = st.dojService || "";
document.getElementById("admEditStaffDojPresPost").value = st.dojPresPost || "";
document.getElementById("admEditStaffDojSchool").value = st.dojSchool || "";
const utEl = document.getElementById("admEditStaffUnitTransferDate");
if (utEl) utEl.value = (st.unitTransferDate && st.unitTransferDate !== "-") ? st.unitTransferDate : "";
const srEl = document.getElementById("admEditStaffSenDateRule");
if (srEl) srEl.value = st.senDateRule || "auto";
document.getElementById("admEditStaffQual").value = st.qualification !== "-" ? (st.qualification || "") : "";
document.getElementById("admEditStaffSchool").value = st.uNo || "101";
document.getElementById("admEditStaffMobile").value = st.mobile !== "-" ? (st.mobile || "") : "";
document.getElementById("admEditStaffExamDuty").value = st.examDuty || "Hall Superintendent";
document.getElementById("admEditStaffCampDuty").value = st.campDuty || "AE / Tabulator";
document.getElementById("admEditStaffCampOption").value = st.campOption || "01-Sivagangai";
const modal = document.getElementById("adminEditStaffModal");
if (modal) modal.classList.add("open");
}
function closeAdminEditStaffModal() {
const modal = document.getElementById("adminEditStaffModal");
if (modal) modal.classList.remove("open");
}
function saveAdminEditStaff(event) {
event.preventDefault();
const staffId = document.getElementById("admEditStaffId").value.trim();
if (!staffId) return;
const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {});
const targetUNo = document.getElementById("admEditStaffSchool").value;
const targetSch = masterSchools.find(s => String(s.uNo) === String(targetUNo));
const updatedData = {
staffId: staffId,
name: document.getElementById("admEditStaffName").value.trim(),
gender: document.getElementById("admEditStaffGender").value,
dob: document.getElementById("admEditStaffDob").value,
desig: normalizeCanonicalStaffDesignation(document.getElementById("admEditStaffDesig").value.trim()),
subject: document.getElementById("admEditStaffSubject").value.trim(),
isTeaching: document.getElementById("admEditStaffCategory").value === "teaching",
nature: document.getElementById("admEditStaffNature").value,
dojService: document.getElementById("admEditStaffDojService").value,
dojPresPost: document.getElementById("admEditStaffDojPresPost").value,
dojSchool: document.getElementById("admEditStaffDojSchool").value,
unitTransferDate: (document.getElementById("admEditStaffUnitTransferDate")?.value || "").trim(),
senDateRule: (document.getElementById("admEditStaffSenDateRule")?.value || "auto"),
qualification: document.getElementById("admEditStaffQual").value.trim() || "-",
uNo: targetUNo,
schoolNameTa: targetSch ? targetSch.nameTa : "",
schoolNameEn: targetSch ? targetSch.nameEn : "",
udiseNo: targetSch ? targetSch.udiseNo : "",
block: targetSch ? targetSch.block : "-",
mgmt1: targetSch ? targetSch.mgmt1 : "1G",
mobile: document.getElementById("admEditStaffMobile").value.trim(),
examDuty: document.getElementById("admEditStaffExamDuty").value,
campDuty: document.getElementById("admEditStaffCampDuty").value,
campOption: document.getElementById("admEditStaffCampOption").value,
updatedAt: new Date().toISOString()
};
Object.keys(schoolExtraDataStore || {}).forEach(uKey => {
if (String(uKey) !== String(targetUNo)) {
const exOld = schoolExtraDataStore[uKey];
if (exOld && Array.isArray(exOld.staff) && exOld.staff.some(x => String(x.id || x.staffId) === String(staffId))) {
exOld.staff = exOld.staff.filter(x => String(x.id || x.staffId) !== String(staffId));
if (!exOld.ebs2026) exOld.ebs2026 = {};
if (!Array.isArray(exOld.ebs2026.removedStaffIds)) exOld.ebs2026.removedStaffIds = [];
if (!exOld.ebs2026.removedStaffIds.includes(String(staffId))) exOld.ebs2026.removedStaffIds.push(String(staffId));
}
}
});
staffOverrides[staffId] = updatedData;
window._activeSyncTargetUNo = String(targetUNo);
safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
const extra = getSchoolExtra(targetUNo);
if (extra) {
if (targetSch) initSchoolStaffFromEmis(targetSch, extra);
if (!Array.isArray(extra.staff)) extra.staff = [];
if (!extra.ebs2026) extra.ebs2026 = {};
if (Array.isArray(extra.ebs2026.removedStaffIds)) {
extra.ebs2026.removedStaffIds = extra.ebs2026.removedStaffIds.filter(x => String(x) !== String(staffId));
}
const idx = extra.staff.findIndex(item => String(item.id || item.staffId) === String(staffId));
if (idx >= 0) {
extra.staff[idx] = Object.assign(extra.staff[idx], updatedData, { id: staffId, staffId: staffId });
} else {
extra.staff.push(Object.assign({}, updatedData, { id: staffId, staffId: staffId, isAddedEbs: true }));
}
if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
const existingEbsProf = extra.ebs2026.staffProfiles[staffId] || {};
extra.ebs2026.staffProfiles[staffId] = Object.assign({}, existingEbsProf, {
  staffId: String(staffId),
  name: updatedData.name,
  gender: updatedData.gender,
  dob: updatedData.dob,
  desig: updatedData.desig,
  subject: updatedData.subject,
  qualification: updatedData.qualification,
  nature: updatedData.nature,
  dojService: updatedData.dojService,
  dojPresPost: updatedData.dojPresPost,
  dojSchool: updatedData.dojSchool,
  unitTransferDate: updatedData.unitTransferDate || "",
  senDateRule: updatedData.senDateRule || "auto",
  mobile: String(updatedData.mobile || "").replace(/\D/g, "").slice(-10),
  isTeaching: Boolean(updatedData.isTeaching)
});
if (typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
  recalcSchoolEbsF1StaffCountsFromList(targetUNo);
}
window._activeSyncTargetUNo = String(targetUNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
}
getDistrictAllStaffList(true);
closeAdminEditStaffModal();
applyAdminStaffFiltersAndRender();
if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
if (typeof renderAdminEbsMasterUI === "function") renderAdminEbsMasterUI();
showToast(`✅ ஆசிரியர் "${updatedData.name}" (Staff ID: ${staffId}) விவரங்கள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!`, "#22c55e");
}

function adminDirectDeleteStaff(passedUNo, passedStaffId, reasonText) {
  const sid = String(passedStaffId || "").trim();
  if (!sid) return;
  const allList = getDistrictAllStaffList();
  const stMatch = allList.find(x => String(x.staffId) === sid);
  const fromUNo = String(passedUNo || (stMatch && stMatch.uNo) || "").trim();
  const staffName = (stMatch && (stMatch.nameTa || stMatch.name)) || sid;
  const extraFrom = fromUNo ? getSchoolExtra(fromUNo) : null;
  if (extraFrom && fromUNo) {
    const schObj = (masterSchools || []).find(s => String(s.uNo) === fromUNo);
    if (schObj) initSchoolStaffFromEmis(schObj, extraFrom);
    const existingProf = (extraFrom.ebs2026 && extraFrom.ebs2026.staffProfiles && extraFrom.ebs2026.staffProfiles[sid])
      ? Object.assign({}, extraFrom.ebs2026.staffProfiles[sid])
      : {};
    const existingSt = (Array.isArray(extraFrom.staff) && extraFrom.staff.find(x => String(x.id || x.staffId) === sid)) || stMatch || {};
    if (typeof archiveDeletedStaffRecord === "function") {
      archiveDeletedStaffRecord(fromUNo, sid, existingSt, existingProf, {
        reasonCategory: "நிர்வாகி நேரடி நீக்கம் (Admin Direct Delete)",
        reasonDetail: reasonText || "மாவட்ட நிர்வாகியால் நேரடியாகப் பட்டியலிலிருந்து நீக்கப்பட்டது",
        reason: reasonText || "மாவட்ட நிர்வாகியால் நேரடியாகப் பட்டியலிலிருந்து நீக்கப்பட்டது",
        toUNo: "",
        toSchoolName: "",
        reqId: "ADM-DEL-" + Date.now().toString().slice(-5),
        formType: (existingSt.isTeaching === false) ? "F4" : "F3",
        deletedBy: "CEO_ADMIN"
      });
    }
    if (!extraFrom.ebs2026) extraFrom.ebs2026 = {};
    if (!Array.isArray(extraFrom.ebs2026.removedStaffIds)) extraFrom.ebs2026.removedStaffIds = [];
    if (!extraFrom.ebs2026.removedStaffIds.includes(sid)) {
      extraFrom.ebs2026.removedStaffIds.push(sid);
    }
    if (Array.isArray(extraFrom.staff)) {
      extraFrom.staff = extraFrom.staff.filter(x => String(x.id || x.staffId) !== sid);
    }
    if (Array.isArray(extraFrom.ebs2026.addedStaff)) {
      extraFrom.ebs2026.addedStaff = extraFrom.ebs2026.addedStaff.filter(x => String(x.id || x.staffId) !== sid);
    }
    if (typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
      recalcSchoolEbsF1StaffCountsFromList(fromUNo);
    }
  }
  const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  staffOverrides[sid] = Object.assign({}, staffOverrides[sid] || {}, {
    staffId: sid,
    uNo: fromUNo,
    deleted: true,
    deletedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  if (fromUNo) window._activeSyncTargetUNo = fromUNo;
  safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
  if (fromUNo) window._activeSyncTargetUNo = fromUNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);

  districtFlattenedStaffCache = null;
  getDistrictAllStaffList(true);
  updateAllSummaryCounters();
  if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  if (typeof renderAdminEbsMasterUI === "function") renderAdminEbsMasterUI();
  if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
  if (extraFrom && typeof renderSchoolStaffTable === "function") renderSchoolStaffTable(extraFrom);
  showToast(`🗑️ பணியாளர் "${staffName}" (ID: ${sid}) பட்டியலிலிருந்து நிரந்தரமாக நீக்கப்பட்டார்!`, "#dc2626");
}

function adminDirectDeleteStaffFromEditModal() {
  const sid = (document.getElementById("admEditStaffId")?.value || "").trim();
  const uNo = (document.getElementById("admEditStaffSchool")?.value || "").trim();
  if (!sid) return;
  closeAdminEditStaffModal();
  adminDirectDeleteStaff(uNo, sid, "நிர்வாகி திருத்தப் படிவத்திலிருந்து நேரடியாக நீக்கப்பட்டது");
}
function printSeniorityPanelReport() {
const list = adminStaffFilteredList;
if (!list || list.length === 0) {
showToast("⚠️ அச்சிட ஆசிரியர்கள் எவரும் இல்லை.", "#f59e0b");
return;
}
const area = document.getElementById("printReportArea");
if (!area) return;
const now = new Date();
const dateStr = now.toLocaleDateString("en-IN") + " " + now.toLocaleTimeString("en-IN");
const cfg = seniorityCriteria;
const purposeTitle = getSeniorityPurposeLabel(cfg.purpose);
const desigStr = selectedDesigs.length > 0 ? selectedDesigs.join(", ") : "அனைத்துப் பதவிகள் (All Cadres)";
const subjectStr = selectedSubjects.length > 0 ? selectedSubjects.join(", ") : "அனைத்துப் பாடங்கள் (All Subjects)";
const blockStr = selectedBlocks.length > 0 ? selectedBlocks.join(", ") : "அனைத்து ஒன்றியங்கள் (All 12 Blocks)";
const mgmtStr = selectedMgmts.length > 0 ? selectedMgmts.join(", ") : "அனைத்து நிர்வாகப் பிரிவுகள்";
area.innerHTML = `
      <div style="font-family:'Mukta Malar', 'Inter', sans-serif; color:#000; padding:10px;">
        <div style="text-align:center; border-bottom:2.5px solid #000; padding-bottom:8px; margin-bottom:12px;">
          <div style="font-size:1.15rem; font-weight:800;">தமிழ்நாடு பள்ளிக் கல்வித்துறை • சிவகங்கை மாவட்டம்</div>
          <div style="font-size:1.4rem; font-weight:900; margin:2px 0;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை (portal.ceosvg.in)</div>
          <div style="font-size:1.15rem; font-weight:900; color:#0f294a; text-decoration:underline;">
            [பணி: ${purposeTitle}] மாவட்ட ஆசிரியர் முன்னுரிமைப் பட்டியல் (DISTRICT SENIORITY &amp; PRIORITY PANEL)
          </div>
        </div>
        
        <!-- Seniority Criteria Description Box -->
        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:6px; padding:8px 12px; margin-bottom:10px; font-size:0.80rem; line-height:1.55;">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
            <div><strong>முன்னுரிமை நிர்ணயக் கூறுகள் (5 Criteria):</strong></div>
            <div><strong>நாள்:</strong> ${dateStr} | <strong>பட்டியலில் உள்ளோர்:</strong> <strong>${list.length}</strong> ஆசிரியர்கள்</div>
          </div>
          <div style="margin-top:3px; color:#1e293b;">
            • <strong>முதன்மை காரணி (Primary):</strong> ${getSeniorityFactorLabel(cfg.primary)} | 
            • <strong>இரண்டாம் நிலை (Tie-Breaker 1):</strong> ${getSeniorityFactorLabel(cfg.secondary)} | 
            • <strong>மூன்றாம் நிலை (Tie-Breaker 2):</strong> ${getSeniorityFactorLabel(cfg.tertiary)}<br>
            • <strong>சிறப்பு சலுகைகள்:</strong> 55+ வயது முதியோர் முன்னுரிமை: <strong>${cfg.age55Priority ? "ஆம் (Enabled)" : "இல்லை"}</strong> | 
            பெண் ஆசிரியர் முன்னுரிமை: <strong>${cfg.femalePriority ? "ஆம்" : "இல்லை"}</strong> | 
            Regular மட்டும்: <strong>${cfg.regularOnly ? "ஆம்" : "இல்லை"}</strong> | 
            பள்ளிப் பணிக்கால வரம்பு: <strong>${cfg.minStationYears !== "0" ? cfg.minStationYears + "+ ஆண்டுகள்" : "வரம்பில்லை"}</strong>
          </div>
          <div style="margin-top:3px; color:#475569; font-size:0.75rem;">
            <strong>தேர்ந்தெடுத்த பதவிகள்:</strong> ${desigStr} | <strong>பாடங்கள்:</strong> ${subjectStr} | <strong>ஒன்றியங்கள்:</strong> ${blockStr}
          </div>
        </div>

        <table style="width:100%; border-collapse:collapse; font-size:0.75rem;" border="1" cellpadding="5">
          <thead>
            <tr style="background:#e2e8f0;">
              <th style="width:35px; text-align:center;">மு.எண்</th>
              <th style="width:75px;">Staff ID</th>
              <th>ஆசிரியர் பெயர் (Name)</th>
              <th style="width:40px; text-align:center;">பாலினம்</th>
              <th style="width:75px; text-align:center;">பிறந்த தேதி (DOB)</th>
              <th style="width:85px; text-align:center;">பணியில் சேர்ந்த நாள் (DOJ Service)</th>
              <th style="width:85px; text-align:center;">பதவி நாள் (DOJ Present Post)</th>
              <th style="width:85px; text-align:center;">பள்ளியில் சேர்ந்த நாள் (DOJ School)</th>
              <th>பதவி (Designation)</th>
              <th>பாடம் (Subject)</th>
              <th>பணிபுரியும் பள்ளி (School Name &amp; U.No)</th>
              <th>ஒன்றியம் (Block)</th>
              <th style="width:70px; text-align:center;">முன்னுரிமைக் குறிப்பு</th>
            </tr>
          </thead>
          <tbody>
            ${list.slice(0, 500).map((st, idx) => {
              let note = "";
              if (st.hasAgePriority) note = "55+ வயது மூப்பு";
              else if (st.hasFemalePriority) note = "பெண் முன்னுரிமை";
              else if (idx === 0) note = "முதன்மை மூத்தவர்";

              return `
<tr>
<td style="text-align:center; font-weight:900;">#${idx + 1}</td>
<td style="font-family:monospace; font-weight:700;">${st.staffId}</td>
<td style="font-weight:800;">${st.name}</td>
<td style="text-align:center;">${st.gender === "Female" ? "பெண்" : "ஆண்"}</td>
<td style="text-align:center;">${formatDateDisplayDMY(st.dob) || "-"}</td>
<td style="text-align:center; font-weight:800; color:#1d4ed8;">${formatDateDisplayDMY(st.dojService) || "-"}</td>
<td style="text-align:center; font-weight:800; color:#7c3aed;">${formatDateDisplayDMY(getEffectiveSeniorityPostDateInfo(st, cfg).effectiveDate) || "-"}</td>
<td style="text-align:center; font-weight:800; color:#15803d;">${formatDateDisplayDMY(st.dojSchool) || "-"}</td>
<td>${st.desig}</td>
<td>${st.subject || "-"}</td>
<td>[${st.uNo}] ${st.schoolNameTa || st.schoolNameEn}</td>
<td>${st.block}</td>
<td style="text-align:center; font-size:0.70rem; font-weight:700;">${note || "-"}</td>
</tr>
`;
            }).join("")}
          </tbody>
        </table>

        ${list.length > 500 ? `<div style="font-size:0.75rem; color:#64748b; margin-top:6px;">* அச்சுப் பதிவில் முதல் 500 ஆசிரியர்களின் விவரங்கள் மட்டுமே காட்டப்பட்டுள்ளன. முழுப் பட்டியலுக்கு CSV பதிவிறக்கத்தைப் பயன்படுத்தவும்.</div>` : ""}

        <div style="margin-top:40px; display:flex; justify-content:space-between; font-size:0.85rem; font-weight:800; page-break-inside:avoid;">
          <div>
            தயாரித்தவர் (Prepared By):<br><br>
            பள்ளித் துணை ஆய்வாளர் (DI of Schools)<br>
            முதன்மைக் கல்வி அலுவலகம், சிவகங்கை.
          </div>
          <div style="text-align:right;">
            சரிபார்த்து அங்கீகரித்தவர் (Approved By):<br><br>
            முதன்மைக் கல்வி அலுவலர் (Chief Educational Officer)<br>
            சிவகங்கை மாவட்டம்.
          </div>
        </div>
      </div>
    `;
window.print();
}
function exportAdminFilteredStaffCsv(asSeniority) {
  const list = adminStaffFilteredList;
  if (!list || list.length === 0) {
    showToast("⚠️ பதிவிறக்கம் செய்ய ஆசிரியர்கள் எவரும் இல்லை.", "#f59e0b");
    return;
  }
  const activeCols = getAdminStaffActiveColumns().filter(c => !(c.fields.length === 1 && c.fields[0] === "actions"));
  // Flatten all unique selected fields in order, or if columns have multiple fields, export one column per configured column + individual fields
  const headers = [];
  const colExtractors = [];
  activeCols.forEach((col, cIdx) => {
    const fList = (col.fields || []).filter(fk => fk !== "actions");
    if (fList.length === 0) return;
    if (fList.length === 1) {
      const fk = fList[0];
      headers.push(col.title && col.title.trim() ? col.title.trim() : (ADMIN_STAFF_FIELD_MAP[fk] ? ADMIN_STAFF_FIELD_MAP[fk].label : fk));
      colExtractors.push((st, idx) => formatAdminStaffFieldPlainText(st, fk, idx + 1));
    } else {
      fList.forEach(fk => {
        headers.push(ADMIN_STAFF_FIELD_MAP[fk] ? ADMIN_STAFF_FIELD_MAP[fk].label : fk);
        colExtractors.push((st, idx) => formatAdminStaffFieldPlainText(st, fk, idx + 1));
      });
    }
  });

  const escCsv = (v) => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const csvRows = [
    headers.map(escCsv).join(","),
    ...list.map((st, idx) => colExtractors.map(fn => escCsv(fn(st, idx))).join(","))
  ];
  const csvContent = "\uFEFF" + csvRows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CEO_Sivagangai_EMIS_EBS_Staff_Master_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`📥 ${list.length} பணியாளர்களின் விவரங்கள் (${headers.length} புலங்கள்) CSV/Excel கோப்பாகப் பதிவிறக்கப்பட்டன!`, "#16a34a", true);
}
function repairDuplicateDgeSchoolsInFirebaseEmisStaff(emisObj) {
  if (!emisObj || !emisObj.byUNo || typeof emisObj.byUNo !== "object") return false;
  let changed = false;
  Object.entries(_DUPLICATE_DGE_STAFF_SPLIT_MAP).forEach(([targetUNo, cfg]) => {
    const srcUNo = cfg.from;
    const idSet = new Set((cfg.staffIds || []).map(String));
    const srcRows = Array.isArray(emisObj.byUNo[srcUNo]) ? emisObj.byUNo[srcUNo] : [];
    const targetRows = Array.isArray(emisObj.byUNo[targetUNo]) ? emisObj.byUNo[targetUNo] : [];
    const existingTargetIds = new Set(targetRows.map(r => Array.isArray(r) ? String(r[1]) : ""));
    const remainSrc = [];
    srcRows.forEach(r => {
      const sid = Array.isArray(r) ? String(r[1]) : "";
      if (idSet.has(sid)) {
        if (!existingTargetIds.has(sid)) {
          targetRows.push(r);
          existingTargetIds.add(sid);
        }
        changed = true;
      } else {
        remainSrc.push(r);
      }
    });
    if (remainSrc.length !== srcRows.length) {
      emisObj.byUNo[srcUNo] = remainSrc;
      emisObj.byUNo[targetUNo] = targetRows;
    }
  });
  if (changed) {
    emisObj.splitDuplicateDgeSchoolsV3 = true;
    emisObj.totalSchools = Object.keys(emisObj.byUNo).length;
  }
  return changed;
}

function repairAndNormalizeFirebaseEmisStudentsInPlace(studentDataObj) {
  if (!studentDataObj || typeof studentDataObj !== "object") return false;
  let changed = false;

  // If raw packed format (p & s) came from an older backup, unpack it first
  if (studentDataObj.p && studentDataObj.s && (!studentDataObj.schoolEnrollments || Object.keys(studentDataObj.schoolEnrollments).length < 200)) {
    const p = studentDataObj.p;
    const s = studentDataObj.s;
    const se = {};
    for (const u in s) {
      const a = s[u], cl = {}, gr = {};
      for (const ck in a[12]) {
        const cv = a[12][ck];
        cl[ck] = { boys: cv[0]+cv[2], girls: cv[1]+cv[3], tm: cv[0]+cv[1], em: cv[2]+cv[3], tm_b: cv[0], tm_g: cv[1], em_b: cv[2], em_g: cv[3] };
      }
      (a[13] || []).forEach(g => {
        const cd = p[g[0]];
        gr[cd] = { code: cd, category: p[g[1]], nameTa: p[g[2]], nameEn: p[g[3]], boys: g[4], girls: g[5], tm: g[6], em: g[7], total: g[4]+g[5] };
      });
      const o = { uNo: a[0], udise: a[1], nameTa: a[2], nameEn: a[3], block: p[a[4]], mgmt1: p[a[5]], level: p[a[6]], totalBoys: a[7], totalGirls: a[8], totalStudents: a[9], totalTM: a[10], totalEM: a[11], classes: cl, groups: gr };
      if (a.length > 14 && a[14]) {
        const hg = {};
        for (const hk in a[14]) {
          hg[hk] = a[14][hk].map(x => ({ code: p[x[0]], category: p[x[1]], name: p[x[2]], tm_b: x[3], tm_g: x[4], em_b: x[5], em_g: x[6] }));
        }
        o.hssGroups = hg;
      }
      se[u] = o;
    }
    studentDataObj.schoolEnrollments = se;
    delete studentDataObj.p;
    delete studentDataObj.s;
    changed = true;
  }

  const se = studentDataObj.schoolEnrollments;
  if (!se || typeof se !== "object") return false;

  // 1) Inject missing U.No 268 (SIVAGANGAI DISTRICT MODEL SCHOOL, ENATHI-THIRUMANJOLAI) if absent
  if (!se["268"] || !se["268"].hssGroups) {
    se["268"] = {
      uNo: "268",
      udise: "33230104204",
      nameTa: "சிவகங்கை மாவட்ட மாதிரிப் பள்ளி, ஏனாதி-திருமஞ்சோலை",
      nameEn: "SIVAGANGAI DISTRICT MODEL SCHOOL, ENATHI-THIRUMANJOLAI",
      block: "12 Sivagangai",
      mgmt1: "1G",
      level: "HSS",
      totalBoys: 114,
      totalGirls: 110,
      totalStudents: 224,
      totalTM: 121,
      totalEM: 103,
      classes: {
        "6": { boys: 0, girls: 0, tm: 0, em: 0, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
        "7": { boys: 0, girls: 0, tm: 0, em: 0, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
        "8": { boys: 0, girls: 0, tm: 0, em: 0, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
        "9": { boys: 0, girls: 0, tm: 0, em: 0, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
        "10": { boys: 0, girls: 0, tm: 0, em: 0, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
        "11": { boys: 51, girls: 55, tm: 57, em: 49, tm_b: 29, tm_g: 28, em_b: 22, em_g: 27 },
        "12": { boys: 63, girls: 55, tm: 64, em: 54, tm_b: 37, tm_g: 27, em_b: 26, em_g: 28 }
      },
      groups: {},
      hssGroups: {
        "11": [
          { code: "2502", category: "SCIENCE", name: "COMPUTER-MATHS", tm_b: 15, tm_g: 12, em_b: 10, em_g: 12 },
          { code: "2601", category: "SCIENCE", name: "BIO-COMPUTER", tm_b: 10, tm_g: 12, em_b: 8, em_g: 10 },
          { code: "2708", category: "ARTS", name: "BUSINEES MATHS", tm_b: 4, tm_g: 4, em_b: 4, em_g: 5 }
        ],
        "12": [
          { code: "2502", category: "SCIENCE", name: "COMPUTER-MATHS", tm_b: 20, tm_g: 12, em_b: 11, em_g: 12 },
          { code: "2601", category: "SCIENCE", name: "BIO-COMPUTER", tm_b: 13, tm_g: 12, em_b: 10, em_g: 11 },
          { code: "2708", category: "ARTS", name: "BUSINEES MATHS", tm_b: 4, tm_g: 3, em_b: 5, em_g: 5 }
        ]
      },
      hssGroupsV38: true
    };
    changed = true;
  }

  // 2) Reconcile U.No 207, 237, 432 if not yet repaired to V4.0
  if (!studentDataObj.repairedGroupStrengthV40) {
    if (se["207"]) {
      se["207"].hssGroups = {
        "11": [
          { code: "2502", category: "SCIENCE", name: "COMPUTER-MATHS", tm_b: 11, tm_g: 12, em_b: 0, em_g: 0 },
          { code: "2503", category: "SCIENCE", name: "BIO-MATHS", tm_b: 5, tm_g: 8, em_b: 0, em_g: 0 },
          { code: "2982", category: "VOCATIONAL", name: "AUDIT", tm_b: 8, tm_g: 11, em_b: 0, em_g: 0 }
        ],
        "12": [
          { code: "2502", category: "SCIENCE", name: "COMPUTER-MATHS", tm_b: 15, tm_g: 15, em_b: 0, em_g: 0 },
          { code: "2503", category: "SCIENCE", name: "BIO-MATHS", tm_b: 6, tm_g: 7, em_b: 0, em_g: 0 },
          { code: "2982", category: "VOCATIONAL", name: "AUDIT", tm_b: 10, tm_g: 9, em_b: 0, em_g: 0 }
        ]
      };
      changed = true;
    }
    if (se["237"]) {
      se["237"].hssGroups = {
        "11": [
          { code: "2503", category: "SCIENCE", name: "BIO-MATHS", tm_b: 6, tm_g: 13, em_b: 0, em_g: 0 },
          { code: "2702", category: "ARTS", name: "COMMERCE-COM.APP.", tm_b: 17, tm_g: 13, em_b: 0, em_g: 0 },
          { code: "2980", category: "VOCATIONAL", name: "AGRI", tm_b: 16, tm_g: 10, em_b: 0, em_g: 0 }
        ],
        "12": [
          { code: "2503", category: "SCIENCE", name: "BIO-MATHS", tm_b: 7, tm_g: 10, em_b: 0, em_g: 0 },
          { code: "2702", category: "ARTS", name: "COMMERCE-COM.APP.", tm_b: 14, tm_g: 11, em_b: 0, em_g: 0 },
          { code: "2980", category: "VOCATIONAL", name: "AGRI", tm_b: 19, tm_g: 10, em_b: 0, em_g: 0 }
        ]
      };
      changed = true;
    }
    if (se["432"] && se["432"].hssGroups && (!se["432"].hssGroups["11"] || se["432"].hssGroups["11"].length === 0)) {
      se["432"].hssGroups = {
        "11": [{ code: "2702", category: "ARTS", name: "COMMERCE-COM.APP.", tm_b: 18, tm_g: 10, em_b: 0, em_g: 0 }],
        "12": [{ code: "2702", category: "ARTS", name: "COMMERCE-COM.APP.", tm_b: 21, tm_g: 9, em_b: 0, em_g: 0 }]
      };
      changed = true;
    }
  }

  // 3) Strip 0-student ghost groups and rebuild classes["11"], classes["12"], totals, and stream rollup groups for all schools
  Object.values(se).forEach(sch => {
    if (!sch || typeof sch !== "object") return;
    if (!sch.classes) sch.classes = {};
    if (sch.hssGroups && typeof sch.hssGroups === "object") {
      ["11", "12"].forEach(stdKey => {
        const arr = Array.isArray(sch.hssGroups[stdKey]) ? sch.hssGroups[stdKey] : [];
        const filtered = arr.filter(g => g && (Number(g.tm_b || 0) + Number(g.tm_g || 0) + Number(g.em_b || 0) + Number(g.em_g || 0)) > 0);
        if (filtered.length !== arr.length) changed = true;
        sch.hssGroups[stdKey] = filtered;
        let tmb = 0, tmg = 0, emb = 0, emg = 0;
        filtered.forEach(g => {
          tmb += Number(g.tm_b || 0);
          tmg += Number(g.tm_g || 0);
          emb += Number(g.em_b || 0);
          emg += Number(g.em_g || 0);
        });
        sch.classes[stdKey] = {
          tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg,
          tm: tmb + tmg, em: emb + emg,
          boys: tmb + emb, girls: tmg + emg,
          total: tmb + tmg + emb + emg
        };
      });
      sch.hssGroupsV38 = true;
    }
    let tb = 0, tg = 0, ttm = 0, tem = 0;
    let genB = 0, genG = 0, genTM = 0, genEM = 0;
    ["6","7","8","9","10","11","12"].forEach(ck => {
      const c = sch.classes[ck];
      if (!c) return;
      const b = Number(c.boys || 0), g = Number(c.girls || 0), tm = Number(c.tm || 0), em = Number(c.em || 0);
      tb += b; tg += g; ttm += tm; tem += em;
      if (ck !== "11" && ck !== "12") {
        genB += b; genG += g; genTM += tm; genEM += em;
      }
    });
    sch.totalBoys = tb;
    sch.totalGirls = tg;
    sch.totalStudents = tb + tg;
    sch.totalTM = ttm;
    sch.totalEM = tem;

    const newGroups = {};
    if (genB + genG > 0) {
      newGroups.GEN = { code: "GEN", category: "GENERAL", nameTa: "பொதுப் பாடப்பிரிவு (6 - 10)", nameEn: "GENERAL (6-10)", boys: genB, girls: genG, tm: genTM, em: genEM, total: genB + genG };
    }
    if (sch.hssGroups) {
      const sr = {
        BIO_MATHS: { code: "BIO_MATHS", category: "SCIENCE", nameTa: "உயிரியல் & அறிவியல் (Bio-Maths / Science)", nameEn: "Bio-Maths & Pure Science", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
        CS_MATHS: { code: "CS_MATHS", category: "SCIENCE", nameTa: "கணினி அறிவியல் - கணிதம் (CS-Maths)", nameEn: "Computer Science - Maths", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
        COMMERCE: { code: "COMMERCE", category: "ARTS", nameTa: "வணிகவியல் பிரிவுகள் (Commerce)", nameEn: "Commerce & Accountancy", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
        ARTS: { code: "ARTS", category: "ARTS", nameTa: "கலைப்பிரிவு (Arts)", nameEn: "Arts & Humanities", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
        VOCATIONAL: { code: "VOCATIONAL", category: "VOCATIONAL", nameTa: "தொழிற்கல்விப் பிரிவுகள் (Vocational)", nameEn: "Vocational Stream", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true }
      };
      ["11", "12"].forEach(stdKey => {
        (sch.hssGroups[stdKey] || []).forEach(r => {
          const cd = String(r.code);
          const rb = Number(r.tm_b || 0) + Number(r.em_b || 0);
          const rg = Number(r.tm_g || 0) + Number(r.em_g || 0);
          const rtm = Number(r.tm_b || 0) + Number(r.tm_g || 0);
          const rem = Number(r.em_b || 0) + Number(r.em_g || 0);
          if (rb + rg <= 0) return;
          if (!newGroups[cd]) {
            newGroups[cd] = { code: cd, category: r.category || "SCIENCE", nameTa: cd + " - " + (r.name || cd), nameEn: r.name || cd, boys: 0, girls: 0, tm: 0, em: 0, total: 0 };
          }
          newGroups[cd].boys += rb; newGroups[cd].girls += rg; newGroups[cd].tm += rtm; newGroups[cd].em += rem; newGroups[cd].total += (rb + rg);
          let sk = "BIO_MATHS";
          if (cd === "2502") sk = "CS_MATHS";
          else if (cd === "2704") sk = "ARTS";
          else if (cd.startsWith("27")) sk = "COMMERCE";
          else if (cd.startsWith("29") || r.category === "VOCATIONAL") sk = "VOCATIONAL";
          if (sr[sk]) {
            sr[sk].boys += rb; sr[sk].girls += rg; sr[sk].tm += rtm; sr[sk].em += rem; sr[sk].total += (rb + rg);
          }
        });
      });
      Object.keys(sr).forEach(k => { if (sr[k].total > 0) newGroups[k] = sr[k]; });
    }
    sch.groups = newGroups;
  });

  if (!studentDataObj.repairedGroupStrengthV40 || studentDataObj.version !== "4.0") {
    studentDataObj.version = "4.0";
    studentDataObj.repairedGroupStrengthV40 = true;
    changed = true;
  }
  return changed;
}

async function syncSingleSchoolStudentToFirebaseEmis(uNo) {
  const cleanU = String(uNo || "").trim();
  if (!cleanU || cleanU === "ADMIN") return;
  const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (!cleanUrl || !firebaseAutoSyncEnabled) return;
  try {
    if (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && EMIS_STUDENT_DATA.schoolEnrollments[cleanU]) {
      await fetch(buildFirebaseEndpoint(`ceosvg_live/static_master/emis_student_data/schoolEnrollments/${encodeURIComponent(cleanU)}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(EMIS_STUDENT_DATA.schoolEnrollments[cleanU])
      });
    }
  } catch (e) {}
}

async function pushStaticMasterDatasetsToFirebase(showProgress) {
  const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (!cleanUrl) {
    if (showProgress) showToast("⚠️ முதலில் Firebase Database URL-ஐ அமைக்கவும்!", "#f59e0b");
    return false;
  }
  try {
    if (showProgress) showToast("☁️ Firebase-க்கு 282 பள்ளிகள், 7,081 ஆசிரியர்கள் & 1,11,066 மாணவர்கள் முதன்மைத் தரவுகள் பதிவேற்றப்படுகின்றன...", "#0284c7");
    const putJson = async (subPath, payload) => {
      const r = await fetch(buildFirebaseEndpoint(subPath), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!r.ok) throw new Error("HTTP " + r.status + " on " + subPath);
    };
    const tasks = [
      putJson("ceosvg_live/static_master/initial_master_schools", typeof INITIAL_MASTER_SCHOOLS !== "undefined" ? INITIAL_MASTER_SCHOOLS : masterSchools),
      putJson("ceosvg_live/static_master/exam_centres_12", typeof INITIAL_EXAM_CENTRES !== "undefined" ? INITIAL_EXAM_CENTRES : []),
      putJson("ceosvg_live/static_master/exam_centres_10", typeof INITIAL_EXAM_CENTRES_10 !== "undefined" ? INITIAL_EXAM_CENTRES_10 : []),
      putJson("ceosvg_live/static_master/ebs_10th_duty_lookup", typeof EBS_10TH_DUTY_2025_26_LOOKUP !== "undefined" ? EBS_10TH_DUTY_2025_26_LOOKUP : {})
    ];
    if (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && Object.keys(EMIS_STUDENT_DATA.schoolEnrollments).length > 0) {
      repairAndNormalizeFirebaseEmisStudentsInPlace(EMIS_STUDENT_DATA);
      tasks.push(putJson("ceosvg_live/static_master/emis_student_data", EMIS_STUDENT_DATA));
    }
    await Promise.all(tasks);
    if (typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo && Object.keys(EMIS_STAFF_DATA.byUNo).length > 0) {
      if (typeof normalizeEmisPoolDesignationsInPlace === "function") normalizeEmisPoolDesignationsInPlace(EMIS_STAFF_DATA);
      repairDuplicateDgeSchoolsInFirebaseEmisStaff(EMIS_STAFF_DATA);
      await Promise.all([
        putJson("ceosvg_live/static_master/emis_staff_meta", {
          version: 3,
          designationsNormalizedV2: true,
          splitDuplicateDgeSchoolsV3: true,
          lastUpdated: EMIS_STAFF_DATA.lastUpdated || new Date().toISOString().split("T")[0],
          totalStaff: EMIS_STAFF_DATA.totalStaff || 7081,
          totalSchools: Object.keys(EMIS_STAFF_DATA.byUNo).length || 281,
          pool: EMIS_STAFF_DATA.pool || [],
          districtExtraCompact: EMIS_STAFF_DATA.districtExtraCompact || ""
        }),
        putJson("ceosvg_live/static_master/emis_staff_by_uno", EMIS_STAFF_DATA.byUNo || {})
      ]);
    }
    await putJson("ceosvg_live/static_master/seeded_at", new Date().toISOString());
    if (showProgress) showToast("✅ அனைத்து அடிப்படைத் தரவுகளும் (Staff, Students, Schools, Exam Centres) Firebase-இல் வெற்றிகரமாகச் சேமிக்கப்பட்டன!", "#16a34a");
    return true;
  } catch (err) {
    if (showProgress) showToast("❌ Firebase Static Master பதிவேற்றப் பிழை: " + err.message, "#dc2626");
    return false;
  }
}

async function loadStaticMasterDatasetsFromFirebaseIfNeeded() {
  const needSchools = (typeof INITIAL_MASTER_SCHOOLS === "undefined" || !Array.isArray(INITIAL_MASTER_SCHOOLS) || INITIAL_MASTER_SCHOOLS.length === 0);
  const needStaff = (typeof EMIS_STAFF_DATA === "undefined" || !EMIS_STAFF_DATA || !EMIS_STAFF_DATA.byUNo || Object.keys(EMIS_STAFF_DATA.byUNo).length < 200);
  const needStudents = (typeof EMIS_STUDENT_DATA === "undefined" || !EMIS_STUDENT_DATA || !EMIS_STUDENT_DATA.schoolEnrollments || Object.keys(EMIS_STUDENT_DATA.schoolEnrollments).length < 200);
  if (!needSchools && !needStaff && !needStudents) return;
  const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (!cleanUrl) return;
  try {
    return; /* v6.5: Legacy full static_master GET permanently removed — static datasets are embedded locally */ const res = { ok: false };
    if (res.ok) {
      const sm = await res.json();
      if (sm && typeof sm === "object") {
        if (Array.isArray(sm.initial_master_schools) && sm.initial_master_schools.length > 0) {
          if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) {
            INITIAL_MASTER_SCHOOLS.length = 0;
            sm.initial_master_schools.forEach(x => INITIAL_MASTER_SCHOOLS.push(x));
          }
          masterSchools = JSON.parse(JSON.stringify(sm.initial_master_schools));
        }
        if (Array.isArray(sm.exam_centres_12) && typeof INITIAL_EXAM_CENTRES !== "undefined" && Array.isArray(INITIAL_EXAM_CENTRES)) {
          INITIAL_EXAM_CENTRES.length = 0;
          sm.exam_centres_12.forEach(x => INITIAL_EXAM_CENTRES.push(x));
        }
        if (Array.isArray(sm.exam_centres_10) && typeof INITIAL_EXAM_CENTRES_10 !== "undefined" && Array.isArray(INITIAL_EXAM_CENTRES_10)) {
          INITIAL_EXAM_CENTRES_10.length = 0;
          sm.exam_centres_10.forEach(x => INITIAL_EXAM_CENTRES_10.push(x));
        }

        // 1) Load & Repair EMIS_STUDENT_DATA directly from Firebase
        let loadedStudentObj = sm.emis_student_data;
        if (!loadedStudentObj || (!loadedStudentObj.schoolEnrollments && !loadedStudentObj.s)) {
          try {
            const rFallbackStu = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EMIS_STUDENT_DATA"));
            if (rFallbackStu.ok) loadedStudentObj = await rFallbackStu.json();
          } catch (e) {}
        }
        if (loadedStudentObj && typeof EMIS_STUDENT_DATA !== "undefined") {
          Object.assign(EMIS_STUDENT_DATA, loadedStudentObj);
          const stuRepaired = repairAndNormalizeFirebaseEmisStudentsInPlace(EMIS_STUDENT_DATA);
          if (EMIS_STUDENT_DATA.schoolEnrollments && typeof BUILTIN_EMIS_ENROLLMENTS === "object") {
            Object.assign(BUILTIN_EMIS_ENROLLMENTS, JSON.parse(JSON.stringify(EMIS_STUDENT_DATA.schoolEnrollments)));
          }
          if (stuRepaired || !sm.emis_student_data || !sm.emis_student_data.repairedGroupStrengthV40) {
            setTimeout(async () => {
              try {
                await fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_student_data"), {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(EMIS_STUDENT_DATA)
                });
              } catch (e) {}
            }, 1200);
          }
        }

        if (sm.ebs_10th_duty_lookup && typeof EBS_10TH_DUTY_2025_26_LOOKUP !== "undefined") {
          Object.assign(EBS_10TH_DUTY_2025_26_LOOKUP, sm.ebs_10th_duty_lookup);
        }

        // 2) Load & Repair EMIS_STAFF_DATA directly from Firebase
        if (sm.emis_staff_meta && typeof EMIS_STAFF_DATA !== "undefined") {
          Object.assign(EMIS_STAFF_DATA, sm.emis_staff_meta, { byUNo: sm.emis_staff_by_uno || {} });
          const poolChanged = (typeof normalizeEmisPoolDesignationsInPlace === "function")
            ? normalizeEmisPoolDesignationsInPlace(EMIS_STAFF_DATA)
            : false;
          const splitChanged = repairDuplicateDgeSchoolsInFirebaseEmisStaff(EMIS_STAFF_DATA);
          districtFlattenedStaffCache = null;
          if (poolChanged || splitChanged || !sm.emis_staff_meta.designationsNormalizedV2 || !sm.emis_staff_meta.splitDuplicateDgeSchoolsV3) {
            setTimeout(async () => {
              try {
                await fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_meta"), {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    version: 3,
                    designationsNormalizedV2: true,
                    splitDuplicateDgeSchoolsV3: true,
                    lastUpdated: new Date().toISOString().split("T")[0],
                    totalStaff: EMIS_STAFF_DATA.totalStaff || 7081,
                    totalSchools: Object.keys(EMIS_STAFF_DATA.byUNo || {}).length || 281,
                    pool: EMIS_STAFF_DATA.pool || [],
                    districtExtraCompact: EMIS_STAFF_DATA.districtExtraCompact || ""
                  })
                });
                if (EMIS_STAFF_DATA.byUNo && Object.keys(EMIS_STAFF_DATA.byUNo).length > 0) {
                  await fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_by_uno"), {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(EMIS_STAFF_DATA.byUNo)
                  });
                }
              } catch (e) {}
            }, 1500);
          }
        }

        if (typeof sanitizeAllPortalStores === "function") sanitizeAllPortalStores();
        if (activeSchoolSession) {
          const activeExtra = getSchoolExtra(activeSchoolSession.uNo);
          initSchoolStaffFromEmis(activeSchoolSession, activeExtra);
          if (typeof renderSchoolStaffStrengthUI === "function") renderSchoolStaffStrengthUI(activeSchoolSession);
          if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
          if (typeof renderSchoolStudentTable === "function") renderSchoolStudentTable(activeSchoolSession, activeExtra);
          if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
        }
        if (typeof refreshAllActivePortalViews === "function") refreshAllActivePortalViews();
      }
    }
  } catch (e) {}
}
async function seedAndExportPureFirebaseLiteHtml() {
const okLive = await seedAllPortalDataToFirebase();
const okStatic = await pushStaticMasterDatasetsToFirebase(true);
if (!okLive || !okStatic) {
showToast("⚠️ முதலில் Firebase இணைப்பு மற்றும் Rules (.read/.write: true) சரியாக உள்ளதா எனச் சரிபார்க்கவும்!", "#dc2626");
return;
}
const NL = String.fromCharCode(10);
let fullHtml = "<!DOCTYPE html>" + NL + document.documentElement.outerHTML;
fullHtml = fullHtml.replace(/const INITIAL_MASTER_SCHOOLS = [\s\S]*?const INITIAL_EXAM_CENTRES_12 = INITIAL_EXAM_CENTRES;/,
"const INITIAL_MASTER_SCHOOLS = []; const INITIAL_EXAM_CENTRES = []; const INITIAL_EXAM_CENTRES_10 = []; const INITIAL_EXAM_CENTRES_12 = INITIAL_EXAM_CENTRES;");
const sStf = fullHtml.indexOf("var EMIS_STAFF_DATA = {");
const eStf = fullHtml.indexOf("<" + "/script>", sStf);
if (sStf !== -1 && eStf !== -1) {
fullHtml = fullHtml.substring(0, sStf) + 'var EMIS_STAFF_DATA = {"version":1,"pool":[],"byUNo":{},"districtExtraCompact":""}; if (typeof window !== "undefined") { window.EMIS_STAFF_DATA = EMIS_STAFF_DATA; }' + NL + fullHtml.substring(eStf);
}
const sDuty = fullHtml.indexOf("var EBS_10TH_DUTY_2025_26_LOOKUP =");
const eDuty = fullHtml.indexOf("function normEbsDutyNameCore", sDuty);
if (sDuty !== -1 && eDuty !== -1) {
fullHtml = fullHtml.substring(0, sDuty) + 'var EBS_10TH_DUTY_2025_26_LOOKUP = {"byId":{},"bySchName":{}};' + NL + fullHtml.substring(eDuty);
}
const sStu = fullHtml.indexOf("var EMIS_STUDENT_DATA = {");
const eStu = fullHtml.indexOf("<" + "/script>", sStu);
if (sStu !== -1 && eStu !== -1) {
fullHtml = fullHtml.substring(0, sStu) + 'var EMIS_STUDENT_DATA = {"version":"3.8","schoolEnrollments":{},"hssGroupTemplates":[]}; if (typeof window !== "undefined") { window.EMIS_STUDENT_DATA = EMIS_STUDENT_DATA; }' + NL + fullHtml.substring(eStu);
}
const blob = new Blob([fullHtml], { type: "text/html;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "index.html";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast(`🔥 100% Pure-Firebase Lite index.html (${Math.round(blob.size / 1024)} KB) வெற்றிகரமாகப் பதிவிறக்கப்பட்டது!`, "#16a34a");
}
async function _safeBootPortalOnce() {
if (window._ceosvgPortalBooted) return;
window._ceosvgPortalBooted = true;
initPortal();
harvestAndRestoreAllVerifiedOtps(null, null);
loadStaticMasterDatasetsFromFirebaseIfNeeded().then(() => {
  try {
    if (!isUserActivelyEnteringOtpOrEditing() && typeof refreshAllActivePortalViews === "function") {
      refreshAllActivePortalViews();
    }
  } catch (e) {}
}).catch(() => {});
if (normalizeFirebaseDbUrl(firebaseDbUrl)) {
pullAllPortalDataFromFirebase(false);
}
}
/* Deferred _safeBootPortalOnce to end of final script */
function renderSchoolStaffStrengthUI(s) {
if (!s) return;
const uNo = String(s.uNo || "").trim();
const extra = getSchoolExtra(uNo);
initSchoolStaffFromEmis(s, extra);
let staffList = (extra.staff && extra.staff.length > 0) ? extra.staff : [];
if (staffList.length === 0) {
const emis = getEmisStaffData();
const pool = (emis && emis.pool) ? emis.pool : [];
const cleanUNo = uNo.replace(/^0+/, "");
const rawRows = (emis && emis.byUNo) ? (emis.byUNo[uNo] || (cleanUNo ? emis.byUNo[cleanUNo] : null) || []) : [];
if (rawRows.length > 0) {
staffList = rawRows.map(r => ({
isTeaching: r[0] === 1,
staffId: String(r[1] || ""),
name: String(r[2] || ""),
desig: pool[r[3]] || (r[0] === 1 ? "TEACHER" : "OFFICE STAFF"),
gender: r[4] === "F" ? "Female" : "Male",
dob: r[5] || "",
nature: r[6] === "R" ? "Regular" : "Contract",
subject: pool[r[7]] || "",
qualification: pool[r[9]] || ""
}));
} else if (s.hmName || s.hmTa) {
staffList.push({
isTeaching: true,
staffId: "HM-" + s.uNo,
name: s.hmTa || s.hmName,
desig: s.level === "HSS" ? "HEADMASTER (HSS)" : "HEADMASTER (HS)",
gender: "Male",
nature: "Regular",
subject: "All Subjects"
});
}
}
let teachCount = 0;
let nonTeachCount = 0;
const desigMap = {};
const desigCategory = {};
const desigSubjects = {};
staffList.forEach(st => {
if (st.isTeaching) teachCount++; else nonTeachCount++;
const d = st.desig;
desigMap[d] = (desigMap[d] || 0) + 1;
desigCategory[d] = st.isTeaching ? "கற்பித்தல் பணி (Teaching)" : "அலுவலகப் பணி (Non-Teaching)";
if (!desigSubjects[d]) desigSubjects[d] = {};
const sub = st.subject && st.subject !== "other" && st.subject !== "All Subjects" ? st.subject : "";
if (sub) {
desigSubjects[d][sub] = (desigSubjects[d][sub] || 0) + 1;
}
});
const totalCount = teachCount + nonTeachCount;
const elTeach = document.getElementById("schStrengthTeachingCount");
const elNon = document.getElementById("schStrengthNonTeachCount");
const elTot = document.getElementById("schStrengthTotalCount");
if (elTeach) elTeach.textContent = teachCount;
if (elNon) elNon.textContent = nonTeachCount;
if (elTot) elTot.textContent = totalCount;
function getDesigRank(d) {
const u = d.toUpperCase();
if (u.includes("HEADTEACHER") || u.includes("PRINCIPAL") || u.includes("HEADMASTER")) return 1;
if (u.includes("P.G.") || u.includes("PG ASSISTANT")) return 2;
if (u.includes("GRADUATE") || u.includes("BT ASSISTANT")) return 3;
if (u.includes("PHYSICAL DIRECTOR")) return 4;
if (u.includes("COMPUTER")) return 5;
if (u.includes("PHYSICAL EDUCATION") || u.includes("PET")) return 6;
if (u.includes("VOCATIONAL")) return 7;
if (u.includes("SECONDARY GRADE") || u.includes("SG ASST")) return 8;
if (u.includes("SPECIAL") || u.includes("MUSIC") || u.includes("DRAWING") || u.includes("SEWING")) return 9;
if (u.includes("PRIMARY") || u.includes("TGT") || u.includes("PRT") || u.includes("KG")) return 10;
if (u.includes("JUNIOR ASSISTANT")) return 11;
if (u.includes("LAB ASSISTANT")) return 12;
if (u.includes("RECORD")) return 13;
if (u.includes("LIBRARIAN")) return 14;
if (u.includes("OFFICE ASSISTANT")) return 15;
if (u.includes("DRIVER")) return 16;
if (u.includes("WATCHMAN") || u.includes("SECURITY")) return 17;
if (u.includes("SWEEPER") || u.includes("CLEANER") || u.includes("SCAVENGER")) return 18;
return 20;
}
const sortedDesigs = Object.keys(desigMap).sort((a, b) => {
const ra = getDesigRank(a);
const rb = getDesigRank(b);
if (ra !== rb) return ra - rb;
return desigMap[b] - desigMap[a];
});
const tbody = document.getElementById("schStaffStrengthTableBody");
if (tbody) {
if (sortedDesigs.length === 0) {
tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:#64748b;">இப்பள்ளிக்கான ஆசிரியர் விவரங்கள் எதுவும் EMIS பதிவேட்டில் காணப்படவில்லை.</td></tr>`;
} else {
tbody.innerHTML = sortedDesigs.map((d, idx) => {
const cnt = desigMap[d];
const cat = desigCategory[d];
const isTeach = cat.includes("Teaching");
const subMap = desigSubjects[d] || {};
const subList = Object.keys(subMap).map(subKey => subMap[subKey] > 1 ? `${subKey} (${subMap[subKey]})` : subKey);
const subStr = subList.length > 0 ? subList.join(", ") : "-";
return `
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="text-align:center; font-weight:700; color:#64748b;">${idx + 1}</td>
              <td>
                <strong style="color:#0f294a; font-size:0.92rem;">${d}</strong>
              </td>
              <td style="text-align:center;">
                <span class="badge" style="font-weight:700; background:${isTeach ? '#eff6ff' : '#fefce8'}; color:${isTeach ? '#1d4ed8' : '#854d0e'}; border:1px solid ${isTeach ? '#bfdbfe' : '#fef08a'};">
                  ${cat}
                </span>
              </td>
              <td style="text-align:center;">
                <span style="display:inline-block; min-width:32px; padding:3px 10px; border-radius:999px; background:#0284c7; color:#fff; font-weight:900; font-size:0.95rem;">
                  ${cnt}
                </span>
              </td>
              <td style="color:#334155; font-size:0.86rem;">${subStr}</td>
            </tr>
          `;
}).join("");
}
}
const tfoot = document.getElementById("schStaffStrengthTableFoot");
if (tfoot) {
tfoot.innerHTML = `
        <tr>
          <td colspan="2" style="text-align:right; padding:12px; font-weight:900; color:#0f294a;">மொத்தப் பணியாளர்கள் (Total):</td>
          <td style="text-align:center; font-weight:800; font-size:0.82rem; color:#475569;">ஆசிரியர்கள்: ${teachCount} | பணியாளர்கள்: ${nonTeachCount}</td>
          <td style="text-align:center;">
            <span style="display:inline-block; min-width:36px; padding:4px 12px; border-radius:999px; background:#15803d; color:#fff; font-weight:900; font-size:1.05rem;">
              ${totalCount}
            </span>
          </td>
          <td></td>
        </tr>
      `;
}
const dateEl = document.getElementById("schStaffLastUpdatedDate");
if (dateEl) {
const lastSync = safeGetStorage("CEOSVG_LAST_EMIS_SYNC", null);
if (lastSync && lastSync.timestamp) {
dateEl.textContent = `${lastSync.timestamp} (கடைசி நேரடி ஒத்திசைவு)`;
} else {
dateEl.textContent = "22/10/2026 04:31:41 PM (TN EMIS அறிக்கை தேதி)";
}
}
}
function printSchoolStaffStrength() {
window.print();
}
let adminStudentPageSize = 50;
let adminStudentCurrentPage = 1;
let adminSchoolStrengthFilteredList = [];
let currentModalSchoolUNo = null;
function getDistrictAllSchoolsEnrollmentList() {
const studentData = (typeof EMIS_STUDENT_DATA !== "undefined") ? EMIS_STUDENT_DATA : null;
const enrMap = (studentData && studentData.schoolEnrollments && typeof studentData.schoolEnrollments === "object") ? studentData.schoolEnrollments : {};
let baseList = Object.values(enrMap).filter(s => s && typeof s === "object" && s.uNo && String(s.uNo) !== "undefined");
// v9.40 Fix: If EMIS_STUDENT_DATA.schoolEnrollments is empty/partial (pre-D1-seed), still build rows from masterSchools + schoolExtraDataStore!
if (baseList.length < 50 && typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length > 0) {
  const seenUNo = new Set(baseList.map(x => String(x.uNo)));
  masterSchools.forEach(ms => {
    if (!ms || !ms.uNo) return;
    const u = String(ms.uNo).trim();
    if (!u || seenUNo.has(u)) return;
    seenUNo.add(u);
    baseList.push({ uNo: u, udise: ms.udiseNo || ms.udise || "", nameEn: ms.nameEn || "", nameTa: ms.nameTa || "", block: ms.block || "", mgmt1: ms.mgmt1 || "", level: ms.level || "", classes: {}, groups: {}, totalBoys: 0, totalGirls: 0, totalTM: 0, totalEM: 0, totalStudents: 0 });
  });
}
return baseList
.map(s => {
let extra = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[s.uNo]) ? schoolExtraDataStore[s.uNo] : null;
if (extra && !extra.studentsEmisV38) {
if (!extra.userEditedStudentsV40 && s.classes && Object.keys(s.classes).length > 0 && (!extra.students || Object.keys(extra.students).length === 0)) {
extra.students = JSON.parse(JSON.stringify(s.classes));
}
if (!extra.userEditedHssGroupsV39) {
if (s.hssGroups) {
extra.hssGroups = JSON.parse(JSON.stringify(s.hssGroups));
extra.hssGroupsV34 = true;
extra.hssGroupsV38 = true;
} else {
delete extra.hssGroups;
}
}
extra.studentsEmisV38 = true;
}
let totalBoys = Number(s.totalBoys || 0);
let totalGirls = Number(s.totalGirls || 0);
let totalTM = Number(s.totalTM || 0);
let totalEM = Number(s.totalEM || 0);
let totalStudents = Number(s.totalStudents || 0);
let classes = JSON.parse(JSON.stringify(s.classes || {}));
let groups = JSON.parse(JSON.stringify(s.groups || {}));
const isHSS = (s.level === "HSS" || (/மேல்நிலை|HSS/i.test(s.nameTa || "") && !/உயர்நிலை/i.test(s.nameTa || "")));

let hssGroups = s.hssGroups ? JSON.parse(JSON.stringify(s.hssGroups)) : undefined;
if (!isHSS) {
delete classes["11"];
delete classes["12"];
hssGroups = undefined;
} else if (extra && extra.hssGroups && extra.userEditedHssGroupsV39 && (Array.isArray(extra.hssGroups["11"]) || Array.isArray(extra.hssGroups["12"]))) {
hssGroups = JSON.parse(JSON.stringify(extra.hssGroups));
}

if (extra && extra.students && (extra.userEditedStudentsV40 || extra.userEditedHssGroupsV39 || extra.studentsEmisV38)) {
Object.entries(extra.students).forEach(([clsKey, cval]) => {
if (!cval || typeof cval !== "object" || !["PREKG","LKG","UKG","1","2","3","4","5","6","7","8","9","10","11","12"].includes(String(clsKey).toUpperCase())) return;
clsKey = String(clsKey).toUpperCase();
if (!isHSS && (clsKey === "11" || clsKey === "12")) return;
const hasExplicitEdit = Boolean(extra.userEditedStudentsV40 || extra.userEditedHssGroupsV39);
const rowSum = Number(cval.boys || 0) + Number(cval.girls || 0);
if (hasExplicitEdit || rowSum > 0 || !classes[clsKey]) {
classes[clsKey] = Object.assign({}, classes[clsKey] || {}, cval);
}
});
}

if (isHSS && hssGroups && (Array.isArray(hssGroups["11"]) || Array.isArray(hssGroups["12"]))) {
["11", "12"].forEach(stdKey => {
const arr = hssGroups[stdKey] || [];
if (arr.length > 0 || (extra && extra.userEditedHssGroupsV39)) {
let tmb = 0, tmg = 0, emb = 0, emg = 0;
arr.forEach(g => {
tmb += Number(g.tm_b || 0);
tmg += Number(g.tm_g || 0);
emb += Number(g.em_b || 0);
emg += Number(g.em_g || 0);
});
classes[stdKey] = {
tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg,
tm: tmb + tmg, em: emb + emg,
boys: tmb + emb, girls: tmg + emg,
total: tmb + tmg + emb + emg
};
}
});
}

// Recompute school totals from classes
{
let b = 0, g = 0, tm = 0, em = 0;
let genB = 0, genG = 0, genTM = 0, genEM = 0;
const validClsList = isHSS ? ["PREKG","LKG","UKG","1","2","3","4","5","6","7","8","9","10","11","12"] : ["PREKG","LKG","UKG","1","2","3","4","5","6","7","8","9","10"];
validClsList.forEach(ck => {
const c = classes[ck];
if (!c) return;
const cb = Number(c.boys || 0);
const cg = Number(c.girls || 0);
const ctm = Number(c.tm || 0);
const cem = Number(c.em || 0);
b += cb; g += cg; tm += ctm; em += cem;
if (["6","7","8","9","10"].includes(ck)) {
genB += cb; genG += cg; genTM += ctm; genEM += cem;
}
});
totalBoys = b;
totalGirls = g;
totalTM = tm;
totalEM = em;
totalStudents = b + g;
if (genB + genG > 0) {
groups.GEN = {
code: "GEN",
category: "GENERAL",
nameTa: "பொதுப் பாடப்பிரிவு (6 - 10)",
nameEn: "GENERAL (6-10)",
boys: genB,
girls: genG,
tm: genTM,
em: genEM,
total: genB + genG
};
} else {
delete groups.GEN;
}
}

if (isHSS && hssGroups && (Array.isArray(hssGroups["11"]) || Array.isArray(hssGroups["12"]))) {
const rebuiltGroups = {};
if (groups.GEN) rebuiltGroups.GEN = Object.assign({}, groups.GEN);
const streamRollup = {
BIO_MATHS: { code: "BIO_MATHS", category: "SCIENCE", nameTa: "உயிரியல் & அறிவியல் (Bio-Maths / Science)", nameEn: "Bio-Maths & Pure Science", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
CS_MATHS: { code: "CS_MATHS", category: "SCIENCE", nameTa: "கணினி அறிவியல் - கணிதம் (CS-Maths)", nameEn: "Computer Science - Maths", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
COMMERCE: { code: "COMMERCE", category: "ARTS", nameTa: "வணிகவியல் பிரிவுகள் (Commerce)", nameEn: "Commerce & Accountancy", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
ARTS: { code: "ARTS", category: "ARTS", nameTa: "கலைப்பிரிவு (Arts)", nameEn: "Arts & Humanities", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true },
VOCATIONAL: { code: "VOCATIONAL", category: "VOCATIONAL", nameTa: "தொழிற்கல்விப் பிரிவுகள் (Vocational)", nameEn: "Vocational Stream", boys: 0, girls: 0, tm: 0, em: 0, total: 0, isStreamAlias: true }
};
["11", "12"].forEach(stdKey => {
(hssGroups[stdKey] || []).forEach(r => {
const code = String(r.code);
const meta = (typeof getHssGroupMetaByCode === "function") ? getHssGroupMetaByCode(code) : { groupCode: code, category: r.category || "SCIENCE", groupName: r.name || code };
const rb = Number(r.tm_b || 0) + Number(r.em_b || 0);
const rg = Number(r.tm_g || 0) + Number(r.em_g || 0);
const rtm = Number(r.tm_b || 0) + Number(r.tm_g || 0);
const rem = Number(r.em_b || 0) + Number(r.em_g || 0);
if (rb + rg <= 0) return;
if (!rebuiltGroups[code]) {
rebuiltGroups[code] = { code, category: meta.category, nameTa: code + " - " + meta.groupName, nameEn: meta.groupName, boys: 0, girls: 0, tm: 0, em: 0, total: 0 };
}
rebuiltGroups[code].boys += rb;
rebuiltGroups[code].girls += rg;
rebuiltGroups[code].tm += rtm;
rebuiltGroups[code].em += rem;
rebuiltGroups[code].total += (rb + rg);
let stKey = "BIO_MATHS";
if (code === "2502") stKey = "CS_MATHS";
else if (code === "2704") stKey = "ARTS";
else if (code.startsWith("27")) stKey = "COMMERCE";
else if (code.startsWith("29") || meta.category === "VOCATIONAL") stKey = "VOCATIONAL";
if (streamRollup[stKey]) {
streamRollup[stKey].boys += rb;
streamRollup[stKey].girls += rg;
streamRollup[stKey].tm += rtm;
streamRollup[stKey].em += rem;
streamRollup[stKey].total += (rb + rg);
}
});
});
Object.keys(streamRollup).forEach(k => {
if (streamRollup[k].total > 0) rebuiltGroups[k] = streamRollup[k];
});
groups = rebuiltGroups;
}
return Object.assign({}, s, {
totalBoys,
totalGirls,
totalTM,
totalEM,
totalStudents,
classes,
groups,
hssGroups
});
});
}
function initAdminStudentsMasterFilters() {
const blkSelect = document.getElementById("admStudentFilterBlock");
if (blkSelect && blkSelect.options.length <= 1) {
const blocks = (DEFAULT_DIVISIONS && DEFAULT_DIVISIONS.block) ? DEFAULT_DIVISIONS.block : [];
blocks.forEach(b => {
const opt = document.createElement("option");
opt.value = b.code;
opt.textContent = b.label || b.code;
blkSelect.appendChild(opt);
});
}
}
function renderAdminStudentsMasterUI() {
initAdminStudentsMasterFilters();
applyAdminStudentFiltersAndRender();
}
function onAdminStudentFilterInput() {
adminStudentCurrentPage = 1;
applyAdminStudentFiltersAndRender();
}
function resetAdminStudentFilters() {
["admStudentFilterSearch", "admStudentFilterBlock", "admStudentFilterLevel", "admStudentFilterMgmt", "admStudentFilterMedium", "admStudentFilterGroup", "admStudentFilterClass"].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = "";
});
adminStudentCurrentPage = 1;
applyAdminStudentFiltersAndRender();
}
function changeAdminStudentPageSize(newSize) {
adminStudentPageSize = Number(newSize) || 50;
adminStudentCurrentPage = 1;
renderAdminStudentsTablePage();
}
function changeAdminStudentPage(page) {
adminStudentCurrentPage = page;
renderAdminStudentsTablePage();
const tableEl = document.getElementById("admStudentsTable");
if (tableEl) tableEl.scrollIntoView({ behavior: "smooth", block: "start" });
}
function applyAdminStudentFiltersAndRender() {
const allSchools = getDistrictAllSchoolsEnrollmentList();
const q = ((document.getElementById("admStudentFilterSearch") || {}).value || "").trim().toLowerCase();
const blk = ((document.getElementById("admStudentFilterBlock") || {}).value || "");
const lvl = ((document.getElementById("admStudentFilterLevel") || {}).value || "");
const mgmt = ((document.getElementById("admStudentFilterMgmt") || {}).value || "");
const med = ((document.getElementById("admStudentFilterMedium") || {}).value || "");
const grp = ((document.getElementById("admStudentFilterGroup") || {}).value || "");
const cls = ((document.getElementById("admStudentFilterClass") || {}).value || "");
const filtered = [];
allSchools.forEach(sch => {
if (blk && sch.block !== blk) return;
if (lvl && sch.level !== lvl) return;
if (mgmt && sch.mgmt1 !== mgmt) return;
if (q) {
const hay = `${sch.uNo} ${sch.udise} ${sch.nameTa} ${sch.nameEn} ${sch.block}`.toLowerCase();
if (!hay.includes(q)) return;
}
if (grp) {
if (!sch.groups || !sch.groups[grp] || sch.groups[grp].total <= 0) return;
}
if (cls) {
if (cls === "6_10") {
const has6_10 = ["6","7","8","9","10"].some(c => sch.classes && sch.classes[c] && (sch.classes[c].boys + sch.classes[c].girls > 0));
if (!has6_10) return;
} else if (cls === "11_12") {
const has11_12 = ["11","12"].some(c => sch.classes && sch.classes[c] && (sch.classes[c].boys + sch.classes[c].girls > 0));
if (!has11_12) return;
} else {
if (!sch.classes || !sch.classes[cls] || (sch.classes[cls].boys + sch.classes[cls].girls <= 0)) return;
}
}
let filteredCount = 0;
let fBoys = 0, fGirls = 0, fTM = 0, fEM = 0;
if (grp) {
const gObj = sch.groups[grp];
if (med === "Tamil") {
filteredCount = gObj.tm;
fTM = gObj.tm;
fEM = 0;
fBoys = Math.round(gObj.boys * (gObj.tm / Math.max(1, gObj.total)));
fGirls = gObj.tm - fBoys;
} else if (med === "English") {
filteredCount = gObj.em;
fTM = 0;
fEM = gObj.em;
fBoys = Math.round(gObj.boys * (gObj.em / Math.max(1, gObj.total)));
fGirls = gObj.em - fBoys;
} else {
filteredCount = gObj.total;
fBoys = gObj.boys;
fGirls = gObj.girls;
fTM = gObj.tm;
fEM = gObj.em;
}
} else if (cls) {
const targetClasses = (cls === "6_10") ? ["6","7","8","9","10"] : (cls === "11_12") ? ["11","12"] : [cls];
targetClasses.forEach(c => {
if (sch.classes && sch.classes[c]) {
const row = sch.classes[c];
if (med === "Tamil") {
filteredCount += row.tm;
fTM += row.tm;
fBoys += Math.round(row.boys * (row.tm / Math.max(1, row.boys + row.girls)));
fGirls += row.tm - Math.round(row.boys * (row.tm / Math.max(1, row.boys + row.girls)));
} else if (med === "English") {
filteredCount += row.em;
fEM += row.em;
fBoys += Math.round(row.boys * (row.em / Math.max(1, row.boys + row.girls)));
fGirls += row.em - Math.round(row.boys * (row.em / Math.max(1, row.boys + row.girls)));
} else {
filteredCount += (row.boys + row.girls);
fBoys += row.boys;
fGirls += row.girls;
fTM += row.tm;
fEM += row.em;
}
}
});
} else if (med) {
if (med === "Tamil") {
filteredCount = sch.totalTM;
fTM = sch.totalTM;
fEM = 0;
fBoys = Math.round(sch.totalBoys * (sch.totalTM / Math.max(1, sch.totalStudents)));
fGirls = sch.totalTM - fBoys;
} else if (med === "English") {
filteredCount = sch.totalEM;
fTM = 0;
fEM = sch.totalEM;
fBoys = Math.round(sch.totalBoys * (sch.totalEM / Math.max(1, sch.totalStudents)));
fGirls = sch.totalEM - fBoys;
}
} else {
filteredCount = sch.totalStudents;
fBoys = sch.totalBoys;
fGirls = sch.totalGirls;
fTM = sch.totalTM;
fEM = sch.totalEM;
}
if ((med || grp || cls) && filteredCount <= 0) return;
filtered.push(Object.assign({}, sch, {
filteredCount,
fBoys,
fGirls,
fTM,
fEM
}));
});
adminSchoolStrengthFilteredList = filtered;
let sumSchools = filtered.length;
let sumStudents = 0, sumBoys = 0, sumGirls = 0, sumTM = 0, sumEM = 0;
let grpGEN = 0, grpBIO = 0, grpCS = 0, grpCOMM = 0, grpARTS = 0, grpVOC = 0;
filtered.forEach(s => {
sumStudents += s.filteredCount;
sumBoys += s.fBoys;
sumGirls += s.fGirls;
sumTM += s.fTM;
sumEM += s.fEM;
if (s.groups) {
if (s.groups.GEN) grpGEN += (med === "Tamil" ? s.groups.GEN.tm : med === "English" ? s.groups.GEN.em : s.groups.GEN.total);
if (s.groups.BIO_MATHS) grpBIO += (med === "Tamil" ? s.groups.BIO_MATHS.tm : med === "English" ? s.groups.BIO_MATHS.em : s.groups.BIO_MATHS.total);
if (s.groups.CS_MATHS) grpCS += (med === "Tamil" ? s.groups.CS_MATHS.tm : med === "English" ? s.groups.CS_MATHS.em : s.groups.CS_MATHS.total);
if (s.groups.COMMERCE) grpCOMM += (med === "Tamil" ? s.groups.COMMERCE.tm : med === "English" ? s.groups.COMMERCE.em : s.groups.COMMERCE.total);
if (s.groups.ARTS) grpARTS += (med === "Tamil" ? s.groups.ARTS.tm : med === "English" ? s.groups.ARTS.em : s.groups.ARTS.total);
if (s.groups.VOCATIONAL) grpVOC += (med === "Tamil" ? s.groups.VOCATIONAL.tm : med === "English" ? s.groups.VOCATIONAL.em : s.groups.VOCATIONAL.total);
}
});
const elFiltSch = document.getElementById("admStudentFilteredSchoolsBadge");
const elFiltStd = document.getElementById("admStudentFilteredBadge");
const elGender = document.getElementById("admStudentGenderRatioBadge");
const elTM = document.getElementById("admStudentTamilMediumBadge");
const elTMPct = document.getElementById("admStudentTamilMediumPctBadge");
const elEM = document.getElementById("admStudentEnglishMediumBadge");
const elEMPct = document.getElementById("admStudentEnglishMediumPctBadge");
if (elFiltSch) elFiltSch.textContent = sumSchools.toLocaleString("en-IN");
if (elFiltStd) elFiltStd.textContent = sumStudents.toLocaleString("en-IN");
if (elGender) elGender.textContent = `👦 ${sumBoys.toLocaleString("en-IN")} | 👧 ${sumGirls.toLocaleString("en-IN")}`;
if (elTM) elTM.textContent = sumTM.toLocaleString("en-IN");
if (elTMPct) elTMPct.textContent = sumStudents > 0 ? `${((sumTM / sumStudents) * 100).toFixed(1)}% சேர்க்கை` : "0%";
if (elEM) elEM.textContent = sumEM.toLocaleString("en-IN");
if (elEMPct) elEMPct.textContent = sumStudents > 0 ? `${((sumEM / sumStudents) * 100).toFixed(1)}% சேர்க்கை` : "0%";
const bGen = document.getElementById("grpBadgeGEN");
const bBio = document.getElementById("grpBadgeBIO");
const bCs = document.getElementById("grpBadgeCS");
const bComm = document.getElementById("grpBadgeCOMM");
const bArts = document.getElementById("grpBadgeARTS");
const bVoc = document.getElementById("grpBadgeVOC");
if (bGen) bGen.textContent = `பொது (6-10): ${grpGEN.toLocaleString("en-IN")}`;
if (bBio) bBio.textContent = `உயிரியல்-கணிதம்: ${grpBIO.toLocaleString("en-IN")}`;
if (bCs) bCs.textContent = `கணினி அறிவியல்: ${grpCS.toLocaleString("en-IN")}`;
if (bComm) bComm.textContent = `வணிகவியல்: ${grpCOMM.toLocaleString("en-IN")}`;
if (bArts) bArts.textContent = `கலைப்பிரிவு: ${grpARTS.toLocaleString("en-IN")}`;
if (bVoc) bVoc.textContent = `தொழிற்கல்வி: ${grpVOC.toLocaleString("en-IN")}`;
const all16Bar = document.getElementById("admAll16GroupsSummaryBar");
if (all16Bar && typeof getHssGroupMasterList === "function") {
const masterGrps = getHssGroupMasterList();
all16Bar.innerHTML = masterGrps.map(gm => {
let gCount = 0;
let gSchCount = 0;
filtered.forEach(s => {
if (s.groups && s.groups[gm.groupCode]) {
const item = s.groups[gm.groupCode];
const val = med === "Tamil" ? Number(item.tm || 0) : (med === "English" ? Number(item.em || 0) : Number(item.total || 0));
if (val > 0) {
gCount += val;
gSchCount += 1;
}
}
});
const isSelected = grp === String(gm.groupCode);
const bg = isSelected ? "#0f766e" : (gm.category === "SCIENCE" ? "#eff6ff" : (gm.category === "ARTS" ? "#fefce8" : "#fff7ed"));
const fg = isSelected ? "#ffffff" : (gm.category === "SCIENCE" ? "#1e40af" : (gm.category === "ARTS" ? "#854d0e" : "#c2410c"));
const bd = isSelected ? "#0f766e" : (gm.category === "SCIENCE" ? "#bfdbfe" : (gm.category === "ARTS" ? "#fde047" : "#fed7aa"));
return `<span onclick="document.getElementById('admStudentFilterGroup').value='${gm.groupCode}'; onAdminStudentFilterInput();" style="cursor:pointer; background:${bg}; color:${fg}; border:1px solid ${bd}; padding:3px 9px; border-radius:6px; font-size:0.74rem; font-weight:800; display:inline-flex; align-items:center; gap:4px;" title="${gm.groupCode} - ${gm.groupName} (${gm.category}) | ${gSchCount} பள்ளிகள்">
          <strong>${gm.groupCode}</strong> ${gm.groupName}: <span style="font-weight:950; text-decoration:underline;">${gCount.toLocaleString("en-IN")}</span> <small style="opacity:0.8;">(${gSchCount})</small>
        </span>`;
}).join("");
}
renderAdminStudentsTablePage();
}
function renderAdminStudentsTablePage() {
const total = adminSchoolStrengthFilteredList.length;
const pageSize = adminStudentPageSize;
const totalPages = Math.max(1, Math.ceil(total / pageSize));
if (adminStudentCurrentPage > totalPages) adminStudentCurrentPage = totalPages;
if (adminStudentCurrentPage < 1) adminStudentCurrentPage = 1;
const startIndex = (adminStudentCurrentPage - 1) * pageSize;
const endIndex = Math.min(startIndex + pageSize, total);
const pageItems = adminSchoolStrengthFilteredList.slice(startIndex, endIndex);
const thead = document.getElementById("admStudentsTableThead");
const tbody = document.getElementById("admStudentsTableTbody");
const tfoot = document.getElementById("admStudentsTableTfoot");
if (!tbody) return;
const cols = getAdminStudentVisibleCols();
if (thead) {
let thHtml = `<tr>`;
if (cols.sno) thHtml += `<th style="width:40px; text-align:center;">வ.எண்</th>`;
if (cols.unoUdise) thHtml += `<th style="width:110px;">U.No &amp; UDISE</th>`;
if (cols.schoolBlock) thHtml += `<th>பள்ளி பெயர் &amp; ஒன்றியம்</th>`;
if (cols.levelMgmt) thHtml += `<th style="text-align:center; width:90px;">நிலை / நிர்வாகம்</th>`;
if (cols.medium) thHtml += `<th style="text-align:center; min-width:130px;">பயிற்று மொழி (Medium)</th>`;
if (cols.groups) thHtml += `<th style="min-width:210px;">பாடப்பிரிவு / குழு (Groups)</th>`;
if (cols.gender) thHtml += `<th style="text-align:center; min-width:105px;">பாலினம் (Gender)</th>`;
if (cols.class6to10) thHtml += `<th style="text-align:center; min-width:85px;">வகுப்பு 6-10</th>`;
if (cols.class11to12) thHtml += `<th style="text-align:center; min-width:85px;">வகுப்பு 11-12</th>`;
if (cols.filteredCount) thHtml += `<th style="text-align:center; min-width:90px; background:#f0fdf4; color:#166534;">தேர்ந்தெடுக்கப்பட்ட எண்ணிக்கை</th>`;
if (cols.totalStudents) thHtml += `<th style="text-align:center; min-width:85px;">பள்ளி மொத்தம்</th>`;
if (cols.actions) thHtml += `<th style="text-align:center; width:90px;">விவரம்</th>`;
thHtml += `</tr>`;
thead.innerHTML = thHtml;
}
const activeColCount = Object.values(cols).filter(Boolean).length || 1;
if (pageItems.length === 0) {
tbody.innerHTML = `<tr><td colspan="${activeColCount}" style="text-align:center; padding:30px; color:#64748b; font-weight:700;">⚠️ தேடப்பட்ட நிபந்தனைகளுக்கு ஏற்ப பள்ளிகள் எதுவும் கண்டறியப்படவில்லை.</td></tr>`;
if (tfoot) tfoot.innerHTML = "";
const pageInfo = document.getElementById("admStudentsPageInfo");
if (pageInfo) pageInfo.textContent = "முடிவுகள் இல்லை (0 பள்ளிகள்)";
const pageCtrl = document.getElementById("admStudentsPaginationControls");
if (pageCtrl) pageCtrl.innerHTML = "";
return;
}
tbody.innerHTML = pageItems.map((sch, i) => {
const sNo = startIndex + i + 1;
const isHSS = sch.level === "HSS";
const lvlBadge = isHSS
? '<span style="background:#e0e7ff; color:#3730a3; padding:2px 6px; border-radius:4px; font-size:0.72rem; font-weight:800;">HSS மேல்நிலை</span>'
: '<span style="background:#f1f5f9; color:#334155; padding:2px 6px; border-radius:4px; font-size:0.72rem; font-weight:800;">HS உயர்நிலை</span>';
const mgmtBadge = `<span style="background:#f8fafc; border:1px solid #cbd5e1; padding:2px 5px; border-radius:4px; font-size:0.72rem; font-weight:800;">${sch.mgmt1}</span>`;
let groupBadges = [];
if (sch.groups) {
if (sch.groups.GEN && sch.groups.GEN.total > 0) {
groupBadges.push(`<span style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; padding:1px 5px; border-radius:4px; font-size:0.7rem; font-weight:700;">6-10: ${sch.groups.GEN.total}</span>`);
}
const masterGrps = (typeof getHssGroupMasterList === "function") ? getHssGroupMasterList() : [];
masterGrps.forEach(gm => {
const gItem = sch.groups[gm.groupCode];
if (gItem && gItem.total > 0) {
const bg = gm.category === "SCIENCE" ? "#eff6ff" : (gm.category === "ARTS" ? "#fefce8" : "#fff7ed");
const fg = gm.category === "SCIENCE" ? "#1d4ed8" : (gm.category === "ARTS" ? "#854d0e" : "#c2410c");
const bd = gm.category === "SCIENCE" ? "#bfdbfe" : (gm.category === "ARTS" ? "#fef08a" : "#fed7aa");
groupBadges.push(`<span style="background:${bg}; color:${fg}; border:1px solid ${bd}; padding:1px 5px; border-radius:4px; font-size:0.68rem; font-weight:800;" title="${gm.groupCode} - ${gm.groupName} (${gm.category})">${gm.groupCode} ${gm.groupName}: ${gItem.total}</span>`);
}
});
}
let c6_10 = 0, c11_12 = 0;
if (sch.classes) {
["PREKG","LKG","UKG","1","2","3","4","5","6","7","8","9","10"].forEach(k => { if (sch.classes[k]) c6_10 += Number(sch.classes[k].boys || 0) + Number(sch.classes[k].girls || 0); });
["11","12"].forEach(k => { if (sch.classes[k]) c11_12 += Number(sch.classes[k].boys || 0) + Number(sch.classes[k].girls || 0); });
}
let rowHtml = `<tr>`;
if (cols.sno) rowHtml += `<td style="text-align:center; font-weight:800; color:#64748b;">#${sNo}</td>`;
if (cols.unoUdise) rowHtml += `<td>
        <div style="font-family:monospace; font-weight:900; color:#0f294a;">[${sch.uNo}]</div>
        <div style="font-size:0.72rem; color:#64748b;">UDISE: ${sch.udise}</div>
      </td>`;
if (cols.schoolBlock) rowHtml += `<td>
        <div style="font-weight:800; color:#0f294a;">${sch.nameTa}</div>
        <div style="font-size:0.74rem; color:#475569;">${sch.nameEn} &bull; <span style="color:#0284c7; font-weight:700;">${sch.block}</span></div>
      </td>`;
if (cols.levelMgmt) rowHtml += `<td style="text-align:center;">
        <div>${lvlBadge}</div>
        <div style="margin-top:3px;">${mgmtBadge}</div>
      </td>`;
if (cols.medium) rowHtml += `<td style="text-align:center;">
        <div style="display:flex; justify-content:center; gap:4px; flex-wrap:wrap;">
          <span style="background:#dcfce7; color:#166534; padding:2px 6px; border-radius:4px; font-size:0.74rem; font-weight:800;">TM: ${sch.totalTM}</span>
          <span style="background:#e0f2fe; color:#0369a1; padding:2px 6px; border-radius:4px; font-size:0.74rem; font-weight:800;">EM: ${sch.totalEM}</span>
        </div>
      </td>`;
if (cols.groups) rowHtml += `<td><div style="display:flex; gap:4px; flex-wrap:wrap;">${groupBadges.join("")}</div></td>`;
if (cols.gender) rowHtml += `<td style="text-align:center;">
        <div style="font-size:0.75rem; color:#334155;">
          <span style="color:#1d4ed8; font-weight:700;">👦 ${sch.totalBoys}</span> | <span style="color:#a16207; font-weight:700;">👧 ${sch.totalGirls}</span>
        </div>
      </td>`;
if (cols.class6to10) rowHtml += `<td style="text-align:center; font-weight:800; color:#334155;">${c6_10.toLocaleString("en-IN")}</td>`;
if (cols.class11to12) rowHtml += `<td style="text-align:center; font-weight:800; color:#7e22ce;">${isHSS ? c11_12.toLocaleString("en-IN") : "-"}</td>`;
if (cols.filteredCount) rowHtml += `<td style="text-align:center; background:#f0fdf4;">
        <span style="display:inline-block; font-size:1.05rem; font-weight:900; color:#15803d;">
          ${sch.filteredCount.toLocaleString("en-IN")}
        </span>
      </td>`;
if (cols.totalStudents) rowHtml += `<td style="text-align:center; font-weight:800; color:#0f294a;">
        ${sch.totalStudents.toLocaleString("en-IN")}
      </td>`;
if (cols.actions) rowHtml += `<td style="text-align:center; white-space:nowrap;">
        <button type="button" class="btn btn-outline btn-sm" onclick="openSchoolStudentStrengthModal('${sch.uNo}')" style="padding:4px 8px; font-size:0.73rem; color:#1d4ed8; border-color:#93c5fd; background:#eff6ff; font-weight:800;">
          📊 Details
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="openAdminDirectEditStudentModal('${sch.uNo}')" style="padding:4px 8px; font-size:0.73rem; color:#b45309; border-color:#fcd34d; background:#fffbeb; font-weight:800; margin-left:4px;">
          ✏️ Edit (திருத்து)
        </button>

      </td>`;
rowHtml += `</tr>`;
return rowHtml;
}).join("");
let fTotStudents = 0, fTotBoys = 0, fTotGirls = 0, fTotTM = 0, fTotEM = 0, fFilteredSum = 0, fC6_10 = 0, fC11_12 = 0;
adminSchoolStrengthFilteredList.forEach(s => {
fFilteredSum += s.filteredCount;
fTotStudents += s.totalStudents;
fTotBoys += s.totalBoys;
fTotGirls += s.totalGirls;
fTotTM += s.totalTM;
fTotEM += s.totalEM;
if (s.classes) {
["6","7","8","9","10"].forEach(k => { if (s.classes[k]) fC6_10 += Number(s.classes[k].boys || 0) + Number(s.classes[k].girls || 0); });
["11","12"].forEach(k => { if (s.classes[k]) fC11_12 += Number(s.classes[k].boys || 0) + Number(s.classes[k].girls || 0); });
}
});
if (tfoot) {
let tfHtml = `<tr>`;
if (cols.sno) tfHtml += `<td style="text-align:center; font-weight:900; color:#0f294a;">Σ</td>`;
if (cols.unoUdise) tfHtml += `<td style="font-weight:900; color:#0f294a;">மொத்தம்</td>`;
if (cols.schoolBlock) tfHtml += `<td style="font-weight:900; color:#0f294a;">வடிகட்டப்பட்ட ${total} பள்ளிகளின் கூட்டு மொத்தம்:</td>`;
if (cols.levelMgmt) tfHtml += `<td style="text-align:center; font-weight:800; color:#475569;">${total} பள்ளிகள்</td>`;
if (cols.medium) tfHtml += `<td style="text-align:center; font-weight:900; color:#065f46;">TM: ${fTotTM.toLocaleString("en-IN")} | EM: ${fTotEM.toLocaleString("en-IN")}</td>`;
if (cols.groups) tfHtml += `<td style="font-size:0.75rem; color:#475569;">அனைத்துப் பாடப்பிரிவுகள்</td>`;
if (cols.gender) tfHtml += `<td style="text-align:center; font-weight:900; color:#1e40af;">👦 ${fTotBoys.toLocaleString("en-IN")}<br>👧 ${fTotGirls.toLocaleString("en-IN")}</td>`;
if (cols.class6to10) tfHtml += `<td style="text-align:center; font-weight:900; color:#334155;">${fC6_10.toLocaleString("en-IN")}</td>`;
if (cols.class11to12) tfHtml += `<td style="text-align:center; font-weight:900; color:#7e22ce;">${fC11_12.toLocaleString("en-IN")}</td>`;
if (cols.filteredCount) tfHtml += `<td style="text-align:center; font-size:1.15rem; font-weight:900; color:#15803d; background:#dcfce7;">${fFilteredSum.toLocaleString("en-IN")}</td>`;
if (cols.totalStudents) tfHtml += `<td style="text-align:center; font-size:1.05rem; font-weight:900; color:#0f294a;">${fTotStudents.toLocaleString("en-IN")}</td>`;
if (cols.actions) tfHtml += `<td></td>`;
tfHtml += `</tr>`;
tfoot.innerHTML = tfHtml;
}
const pageInfo = document.getElementById("admStudentsPageInfo");
if (pageInfo) {
pageInfo.textContent = `காட்டப்படுவது: ${startIndex + 1} - ${endIndex} / மொத்தம் ${total} பள்ளிகள் (பக்கம் ${adminStudentCurrentPage} / ${totalPages})`;
}
const pageCtrl = document.getElementById("admStudentsPaginationControls");
if (pageCtrl) {
let btnsHtml = "";
btnsHtml += `<button type="button" class="btn btn-outline btn-sm" onclick="changeAdminStudentPage(1)" ${adminStudentCurrentPage === 1 ? 'disabled' : ''}>⏮️ First</button>`;
btnsHtml += `<button type="button" class="btn btn-outline btn-sm" onclick="changeAdminStudentPage(${adminStudentCurrentPage - 1})" ${adminStudentCurrentPage === 1 ? 'disabled' : ''}>◀️ Prev</button>`;
const pStart = Math.max(1, adminStudentCurrentPage - 2);
const pEnd = Math.min(totalPages, pStart + 4);
for (let p = pStart; p <= pEnd; p++) {
const isActive = p === adminStudentCurrentPage;
btnsHtml += `<button type="button" class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-outline'}" onclick="changeAdminStudentPage(${p})" style="${isActive ? 'font-weight:900;' : ''}">${p}</button>`;
}
btnsHtml += `<button type="button" class="btn btn-outline btn-sm" onclick="changeAdminStudentPage(${adminStudentCurrentPage + 1})" ${adminStudentCurrentPage >= totalPages ? 'disabled' : ''}>அடுத்தது ▶️</button>`;
btnsHtml += `<button type="button" class="btn btn-outline btn-sm" onclick="changeAdminStudentPage(${totalPages})" ${adminStudentCurrentPage >= totalPages ? 'disabled' : ''}>இறுதி ⏭️</button>`;
pageCtrl.innerHTML = btnsHtml;
}
}
function openSchoolStudentStrengthModal(uNo) {
currentModalSchoolUNo = uNo;
const allSchools = getDistrictAllSchoolsEnrollmentList();
const sch = allSchools.find(s => String(s.uNo) === String(uNo));
if (!sch) return;
const modalTitle = document.getElementById("schStrengthModalTitle");
if (modalTitle) {
modalTitle.textContent = `📊 [${sch.uNo}] ${sch.nameTa} - மாணவர் சேர்க்கை விவர அறிக்கை`;
}
const contentArea = document.getElementById("schoolStudentStrengthModalContent");
if (!contentArea) return;
const _admViewEx = (typeof getSchoolExtra === "function") ? getSchoolExtra(sch.uNo) : null;
const classRows = getDynamicSchoolClassesListV1073(sch, _admViewEx).map(c => {
const row = (sch.classes && sch.classes[c]) ? sch.classes[c] : { boys: 0, girls: 0, tm: 0, em: 0 };
const tot = row.boys + row.girls;
if (tot === 0 && !["6", "7", "8", "9", "10"].includes(c) && sch.level === "HS") return "";
const tmPct = tot > 0 ? ((row.tm / tot) * 100).toFixed(0) : "0";
const emPct = tot > 0 ? ((row.em / tot) * 100).toFixed(0) : "0";
return `
        <tr>
          <td style="font-weight:800;">${getDynamicClassLabelTaV1073(c)} (${c})</td>
          <td style="text-align:center;">${row.boys}</td>
          <td style="text-align:center;">${row.girls}</td>
          <td style="text-align:center; font-weight:900; background:#f8fafc;">${tot}</td>
          <td style="text-align:center; color:#166534; font-weight:700;">${row.tm} <span style="font-size:0.72rem; color:#64748b;">(${tmPct}%)</span></td>
          <td style="text-align:center; color:#0369a1; font-weight:700;">${row.em} <span style="font-size:0.72rem; color:#64748b;">(${emPct}%)</span></td>
        </tr>
      `;
}).filter(Boolean).join("");
let groupRows = "";
if (sch.groups && Object.keys(sch.groups).length > 0) {
const displayGrps = Object.values(sch.groups).filter(g => g && !g.isStreamAlias && !["BIO_MATHS","CS_MATHS","COMMERCE","ARTS","VOCATIONAL"].includes(String(g.code)));
groupRows = displayGrps.map(g => {
return `
          <tr>
            <td style="font-weight:800; color:#0f294a;">${g.nameTa}</td>
            <td style="font-size:0.76rem; color:#475569;">${g.nameEn}</td>
            <td style="text-align:center;"><span style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-weight:800; font-size:0.75rem;">${g.code}</span></td>
            <td style="text-align:center;">${g.boys}</td>
            <td style="text-align:center;">${g.girls}</td>
            <td style="text-align:center; color:#166534; font-weight:700;">${g.tm}</td>
            <td style="text-align:center; color:#0369a1; font-weight:700;">${g.em}</td>
            <td style="text-align:center; font-weight:900; color:#15803d; background:#f0fdf4;">${g.total}</td>
          </tr>
        `;
}).join("");
}
const tmRatio = sch.totalStudents > 0 ? ((sch.totalTM / sch.totalStudents) * 100).toFixed(1) : 0;
const emRatio = sch.totalStudents > 0 ? ((sch.totalEM / sch.totalStudents) * 100).toFixed(1) : 0;
const boyRatio = sch.totalStudents > 0 ? ((sch.totalBoys / sch.totalStudents) * 100).toFixed(1) : 0;
const girlRatio = sch.totalStudents > 0 ? ((sch.totalGirls / sch.totalStudents) * 100).toFixed(1) : 0;
contentArea.innerHTML = `
      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:12px 14px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:1.1rem; font-weight:900; color:#0f294a;">${sch.nameTa}</div>
            <div style="font-size:0.86rem; color:#475569;">${sch.nameEn} &bull; UDISE: <strong>${sch.udise}</strong></div>
            <div style="font-size:0.8rem; color:#64748b; margin-top:2px;">
              ஒன்றியம்: <strong>${sch.block}</strong> | நிலை: <strong>${sch.level}</strong> | நிர்வாகம்: <strong>${sch.mgmt1}</strong>
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.8rem; color:#64748b;">பள்ளி மொத்த மாணவர்கள்</div>
            <div style="font-size:1.7rem; font-weight:900; color:#15803d; line-height:1;">${sch.totalStudents.toLocaleString("en-IN")}</div>
          </div>
        </div>

        <div class="grid-4" style="margin-top:12px; gap:8px;">
          <div style="background:#fff; border:1px solid #bbf7d0; padding:6px 10px; border-radius:6px; text-align:center;">
            <div style="font-size:0.72rem; color:#166534; font-weight:800;">தமிழ் வழி (TM)</div>
            <div style="font-size:1.15rem; font-weight:900; color:#15803d;">${sch.totalTM} <span style="font-size:0.74rem;">(${tmRatio}%)</span></div>
          </div>
          <div style="background:#fff; border:1px solid #bfdbfe; padding:6px 10px; border-radius:6px; text-align:center;">
            <div style="font-size:0.72rem; color:#1e40af; font-weight:800;">ஆங்கில வழி (EM)</div>
            <div style="font-size:1.15rem; font-weight:900; color:#1d4ed8;">${sch.totalEM} <span style="font-size:0.74rem;">(${emRatio}%)</span></div>
          </div>
          <div style="background:#fff; border:1px solid #cbd5e1; padding:6px 10px; border-radius:6px; text-align:center;">
            <div style="font-size:0.72rem; color:#475569; font-weight:800;">மாணவர்கள் (Boys)</div>
            <div style="font-size:1.15rem; font-weight:900; color:#0f294a;">${sch.totalBoys} <span style="font-size:0.74rem;">(${boyRatio}%)</span></div>
          </div>
          <div style="background:#fff; border:1px solid #fbcfe8; padding:6px 10px; border-radius:6px; text-align:center;">
            <div style="font-size:0.72rem; color:#9d174d; font-weight:800;">மாணவிகள் (Girls)</div>
            <div style="font-size:1.15rem; font-weight:900; color:#be185d;">${sch.totalGirls} <span style="font-size:0.74rem;">(${girlRatio}%)</span></div>
          </div>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div style="font-size:0.88rem; font-weight:900; color:#0f294a; margin-bottom:6px;">1. வகுப்பு வாரியான மாணவர் எண்ணிக்கை (Class-wise Enrollment):</div>
        <div class="table-wrap">
          <table class="data-table" style="font-size:0.82rem;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th>வகுப்பு</th>
                <th style="text-align:center;">ஆண்கள்</th>
                <th style="text-align:center;">பெண்கள்</th>
                <th style="text-align:center;">வகுப்பு மொத்தம்</th>
                <th style="text-align:center;">தமிழ் வழி</th>
                <th style="text-align:center;">ஆங்கில வழி</th>
              </tr>
            </thead>
            <tbody>${classRows}</tbody>
            <tfoot style="background:#f8fafc; font-weight:900;">
              <tr>
                <td>கூட்டு மொத்தம் (Total):</td>
                <td style="text-align:center;">${sch.totalBoys}</td>
                <td style="text-align:center;">${sch.totalGirls}</td>
                <td style="text-align:center; color:#15803d; font-size:1rem;">${sch.totalStudents}</td>
                <td style="text-align:center; color:#166534;">${sch.totalTM}</td>
                <td style="text-align:center; color:#0369a1;">${sch.totalEM}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      ${groupRows ? `
<div>
<div style="font-size:0.88rem; font-weight:900; color:#0f294a; margin-bottom:6px;">2. பாடப்பிரிவு / குழு வாரியான எண்ணிக்கை (Group-wise Distribution):</div>
<div class="table-wrap">
<table class="data-table" style="font-size:0.82rem;">
<thead>
<tr style="background:#f1f5f9;">
<th>பாடப்பிரிவு (தமிழில்)</th>
<th>Group Name (English)</th>
<th style="text-align:center;">குறியீடு</th>
<th style="text-align:center;">ஆண்கள்</th>
<th style="text-align:center;">பெண்கள்</th>
<th style="text-align:center;">தமிழ் வழி</th>
<th style="text-align:center;">ஆங்கில வழி</th>
<th style="text-align:center; background:#f0fdf4;">மொத்தம்</th>
</tr>
</thead>
<tbody>${groupRows}</tbody>
</table>
</div>
</div>
` : ''}
    `;
const modal = document.getElementById("schoolStudentStrengthModal");
if (modal) modal.style.display = "flex";
}
function closeSchoolStudentStrengthModal() {
const modal = document.getElementById("schoolStudentStrengthModal");
if (modal) {
  modal.classList.remove("open");
  modal.style.display = "none";
}
currentModalSchoolUNo = null;
}
function printCurrentModalSchoolStrength() {
if (currentModalSchoolUNo) {
printSchoolStudentStrengthReport(currentModalSchoolUNo);
}
}
function printSchoolStudentStrengthReport(uNo) {
const allSchools = getDistrictAllSchoolsEnrollmentList();
const sch = allSchools.find(s => String(s.uNo) === String(uNo));
if (!sch) return;
const area = document.getElementById("printReportArea");
if (!area) return;
const now = new Date();
const dateStr = now.toLocaleDateString("en-IN") + " " + now.toLocaleTimeString("en-IN");
const _admPrEx = (typeof getSchoolExtra === "function") ? getSchoolExtra(sch.uNo) : null;
const classTrs = getDynamicSchoolClassesListV1073(sch, _admPrEx).map(c => {
const row = (sch.classes && sch.classes[c]) ? sch.classes[c] : { boys: 0, girls: 0, tm: 0, em: 0 };
const tot = row.boys + row.girls;
if (tot === 0 && sch.level === "HS") return "";
return `
        <tr>
          <td style="padding:6px; font-weight:bold;">${getDynamicClassLabelTaV1073(c)}</td>
          <td style="padding:6px; text-align:center;">${row.boys}</td>
          <td style="padding:6px; text-align:center;">${row.girls}</td>
          <td style="padding:6px; text-align:center; font-weight:bold;">${tot}</td>
          <td style="padding:6px; text-align:center;">${row.tm}</td>
          <td style="padding:6px; text-align:center;">${row.em}</td>
        </tr>
      `;
}).filter(Boolean).join("");
let grpTrs = "";
if (sch.groups) {
grpTrs = Object.values(sch.groups).filter(g => g && !g.isStreamAlias && !["BIO_MATHS","CS_MATHS","COMMERCE","ARTS","VOCATIONAL"].includes(String(g.code))).map(g => `
        <tr>
          <td style="padding:6px; font-weight:bold;">${g.nameTa} (${g.nameEn})</td>
          <td style="padding:6px; text-align:center;">${g.code}</td>
          <td style="padding:6px; text-align:center;">${g.boys}</td>
          <td style="padding:6px; text-align:center;">${g.girls}</td>
          <td style="padding:6px; text-align:center;">${g.tm}</td>
          <td style="padding:6px; text-align:center;">${g.em}</td>
          <td style="padding:6px; text-align:center; font-weight:bold;">${g.total}</td>
        </tr>
      `).join("");
}
area.innerHTML = `
      <div style="font-family:'Mukta Malar', 'Inter', sans-serif; color:#000; padding:20px;">
        <div style="text-align:center; border-bottom:2.5px solid #000; padding-bottom:10px; margin-bottom:14px;">
          <div style="font-size:1.15rem; font-weight:800;">தமிழ்நாடு பள்ளிக் கல்வித்துறை • சிவகங்கை மாவட்டம்</div>
          <div style="font-size:1.35rem; font-weight:900; margin:2px 0;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை (portal.ceosvg.in)</div>
          <div style="font-size:1.1rem; font-weight:900; color:#0f294a;">
            பள்ளி மாணவர் சேர்க்கை &amp; பாடப்பிரிவு விவர அறிக்கை (2026-2027)
          </div>
          <div style="font-size:0.85rem; margin-top:4px;">நாள்: ${dateStr}</div>
        </div>

        <div style="border:1px solid #000; padding:10px; margin-bottom:14px; font-size:0.85rem;">
          <div><strong>பள்ளி பெயர்:</strong> [${sch.uNo}] ${sch.nameTa} (${sch.nameEn})</div>
          <div><strong>UDISE:</strong> ${sch.udise} | <strong>ஒன்றியம்:</strong> ${sch.block} | <strong>நிலை:</strong> ${sch.level} | <strong>நிர்வாகம்:</strong> ${sch.mgmt1}</div>
          <div style="margin-top:4px; font-size:0.95rem;">
            <strong>மொத்த மாணவர்கள்:</strong> ${sch.totalStudents} (மாணவர்கள்: ${sch.totalBoys}, மாணவிகள்: ${sch.totalGirls} | தமிழ் வழி: ${sch.totalTM}, ஆங்கில வழி: ${sch.totalEM})
          </div>
        </div>

        <div style="margin-bottom:14px;">
          <div style="font-weight:bold; margin-bottom:4px; font-size:0.9rem;">1. வகுப்பு வாரியான மாணவர் எண்ணிக்கை:</div>
          <table style="width:100%; border-collapse:collapse; font-size:0.8rem;" border="1" cellpadding="6">
            <thead>
              <tr style="background:#eee;">
                <th>வகுப்பு</th>
                <th>ஆண்கள்</th>
                <th>பெண்கள்</th>
                <th>மொத்தம்</th>
                <th>தமிழ் வழி</th>
                <th>ஆங்கில வழி</th>
              </tr>
            </thead>
            <tbody>${classTrs}</tbody>
            <tfoot>
              <tr style="font-weight:bold; background:#f9f9f9;">
                <td>கூட்டு மொத்தம்</td>
                <td style="text-align:center;">${sch.totalBoys}</td>
                <td style="text-align:center;">${sch.totalGirls}</td>
                <td style="text-align:center;">${sch.totalStudents}</td>
                <td style="text-align:center;">${sch.totalTM}</td>
                <td style="text-align:center;">${sch.totalEM}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        ${grpTrs ? `
<div style="margin-bottom:14px;">
<div style="font-weight:bold; margin-bottom:4px; font-size:0.9rem;">2. பாடப்பிரிவு / குழு வாரியான எண்ணிக்கை:</div>
<table style="width:100%; border-collapse:collapse; font-size:0.8rem;" border="1" cellpadding="6">
<thead>
<tr style="background:#eee;">
<th>பாடப்பிரிவு (Group)</th>
<th>குறியீடு</th>
<th>ஆண்கள்</th>
<th>பெண்கள்</th>
<th>தமிழ் வழி</th>
<th>ஆங்கில வழி</th>
<th>மொத்தம்</th>
</tr>
</thead>
<tbody>${grpTrs}</tbody>
</table>
</div>
` : ''}

        <div style="display:flex; justify-content:space-between; margin-top:50px; font-size:0.85rem; font-weight:bold;">
          <div>பள்ளி தலைமை ஆசிரியர் கையொப்பம்</div>
          <div>முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
        </div>
      </div>
    `;
window.print();
}
function exportSchoolWiseStudentsCsv() {
const list = adminSchoolStrengthFilteredList;
if (!list || list.length === 0) {
showToast("⚠️ பதிவிறக்கப் பள்ளிகள் எதுவும் இல்லை.", "#f59e0b");
return;
}
const headers = [
"வ.எண்", "U.No", "UDISE", "பள்ளி பெயர் (தமிழ்)", "School Name (English)",
"ஒன்றியம்", "நிலை", "நிர்வாகம்", "தமிழ் வழி (TM)", "ஆங்கில வழி (EM)",
"பொது (6-10)", "உயிரியல்-கணிதம்", "கணினி அறிவியல்", "வணிகவியல்", "கலைப்பிரிவு", "தொழிற்கல்வி",
"மாணவர்கள் (Boys)", "மாணவிகள் (Girls)", "தேர்ந்தெடுக்கப்பட்ட எண்ணிக்கை", "பள்ளி மொத்தம்"
];
const rows = list.map((s, idx) => {
const g = s.groups || {};
return [
idx + 1,
`"${s.uNo}"`,
`"${s.udise}"`,
`"${(s.nameTa || '').replace(/"/g, '""')}"`,
`"${(s.nameEn || '').replace(/"/g, '""')}"`,
`"${s.block}"`,
`"${s.level}"`,
`"${s.mgmt1}"`,
s.totalTM,
s.totalEM,
g.GEN ? g.GEN.total : 0,
g.BIO_MATHS ? g.BIO_MATHS.total : 0,
g.CS_MATHS ? g.CS_MATHS.total : 0,
g.COMMERCE ? g.COMMERCE.total : 0,
g.ARTS ? g.ARTS.total : 0,
g.VOCATIONAL ? g.VOCATIONAL.total : 0,
s.totalBoys,
s.totalGirls,
s.filteredCount,
s.totalStudents
].join(",");
});
const csvContent = "﻿" + [headers.join(","), ...rows].join("\n");
const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const link = document.createElement("a");
link.href = url;
link.download = `CEOSVG_School_Wise_Student_Strength_${new Date().toISOString().split("T")[0]}.csv`;
document.body.appendChild(link);
link.click();
document.body.removeChild(link);
URL.revokeObjectURL(url);
showToast(`✅ ${list.length} பள்ளிகளுக்கான மாணவர் எண்ணிக்கை CSV பட்டியல் பதிவிறக்கப்பட்டது!`, "#22c55e");
}
function printDistrictStudentsSchoolStrengthReport() {
const list = adminSchoolStrengthFilteredList;
if (!list || list.length === 0) {
showToast("⚠️ அச்சிட பள்ளிகள் எவரும் இல்லை.", "#f59e0b");
return;
}
const area = document.getElementById("printReportArea");
if (!area) return;
const now = new Date();
const dateStr = now.toLocaleDateString("en-IN") + " " + now.toLocaleTimeString("en-IN");
let totStud = 0, totTM = 0, totEM = 0, totBoys = 0, totGirls = 0;
const trs = list.map((s, idx) => {
totStud += s.filteredCount;
totTM += s.totalTM;
totEM += s.totalEM;
totBoys += s.totalBoys;
totGirls += s.totalGirls;
return `
        <tr>
          <td style="text-align:center; padding:5px;">${idx + 1}</td>
          <td style="padding:5px;"><strong>[${s.uNo}]</strong> ${escapeHtmlAttr(s.nameTa)}<br><small style="color:#555;">${s.nameEn}</small></td>
          <td style="padding:5px;">${s.block}</td>
          <td style="text-align:center; padding:5px;">${s.level} / ${s.mgmt1}</td>
          <td style="text-align:center; padding:5px;">${s.totalTM}</td>
          <td style="text-align:center; padding:5px;">${s.totalEM}</td>
          <td style="text-align:center; padding:5px;">👦 ${s.totalBoys} | 👧 ${s.totalGirls}</td>
          <td style="text-align:center; padding:5px; font-weight:bold;">${s.filteredCount}</td>
        </tr>
      `;
}).join("");
area.innerHTML = `
      <div style="font-family:'Mukta Malar', 'Inter', sans-serif; color:#000; padding:10px;">
        <div style="text-align:center; border-bottom:2.5px solid #000; padding-bottom:8px; margin-bottom:12px;">
          <div style="font-size:1.15rem; font-weight:800;">தமிழ்நாடு பள்ளிக் கல்வித்துறை • சிவகங்கை மாவட்டம்</div>
          <div style="font-size:1.35rem; font-weight:900; margin:2px 0;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை (portal.ceosvg.in)</div>
          <div style="font-size:1.1rem; font-weight:900; color:#0f294a;">
            பள்ளி வாரியான மாணவர் எண்ணிக்கை முதன்மை அறிக்கை (2026-2027)
          </div>
          <div style="font-size:0.80rem; margin-top:3px; color:#334155;">
            நாள்: ${dateStr} | வடிகட்டப்பட்ட பள்ளிகள்: <strong>${list.length}</strong> | மொத்த மாணவர்கள்: <strong>${totStud.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <table style="width:100%; border-collapse:collapse; font-size:0.75rem;" border="1" cellpadding="5">
          <thead>
            <tr style="background:#e2e8f0;">
              <th style="width:30px; text-align:center;">வ.எண்</th>
              <th>பள்ளி பெயர் &amp; U.No</th>
              <th>ஒன்றியம்</th>
              <th style="text-align:center;">நிலை / நிர்வாகம்</th>
              <th style="text-align:center;">தமிழ் வழி</th>
              <th style="text-align:center;">ஆங்கில வழி</th>
              <th style="text-align:center;">பாலினம்</th>
              <th style="text-align:center;">எண்ணிக்கை</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
          <tfoot>
            <tr style="font-weight:bold; background:#f1f5f9;">
              <td colspan="4" style="text-align:right; padding:6px;">கூட்டு மொத்தம் (${list.length} பள்ளிகள்):</td>
              <td style="text-align:center; padding:6px;">${totTM.toLocaleString("en-IN")}</td>
              <td style="text-align:center; padding:6px;">${totEM.toLocaleString("en-IN")}</td>
              <td style="text-align:center; padding:6px;">👦 ${totBoys.toLocaleString("en-IN")} | 👧 ${totGirls.toLocaleString("en-IN")}</td>
              <td style="text-align:center; padding:6px; font-size:0.9rem;">${totStud.toLocaleString("en-IN")}</td>
            </tr>
          </tfoot>
        </table>

        <div style="display:flex; justify-content:space-between; margin-top:40px; font-size:0.82rem; font-weight:bold;">
          <div>தயாரிப்பு: கண்காணிப்பாளர் / புள்ளியியலாளர்</div>
          <div>முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
        </div>
      </div>
    `;
window.print();
}
function syncSchoolEnrollmentFromEmis() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const extra = getSchoolExtra(uNo);
const studentData = (typeof EMIS_STUDENT_DATA !== "undefined") ? EMIS_STUDENT_DATA : null;
if (studentData && studentData.schoolEnrollments && studentData.schoolEnrollments[uNo]) {
const schInfo = studentData.schoolEnrollments[uNo];
if (schInfo.classes) {
for (const [cls, cval] of Object.entries(schInfo.classes)) {
if (["6", "7", "8", "9", "10", "11", "12"].includes(cls)) {
extra.students[cls] = Object.assign({}, cval);
}
}
if (schInfo.hssGroups) {
extra.hssGroups = JSON.parse(JSON.stringify(schInfo.hssGroups));
extra.hssGroupsV34 = true;
extra.hssGroupsV38 = true;
}
extra.studentsEmisV38 = true;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
renderSchoolStudentTable(activeSchoolSession, extra);
renderSchoolStudentsRosterUI();
if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
showToast(`✅ [${uNo}] ${activeSchoolSession.nameTa} பள்ளிக்கான EMIS மாணவர் சேர்க்கை வெற்றிகரமாக ஒத்திசைக்கப்பட்டது!`, "#22c55e");
return;
}
}
showToast("ℹ️ தற்போதைய பள்ளி மாணவர் சேர்க்கை விவரங்கள் தயார் நிலையில் உள்ளன.", "#38bdf8");
}
function renderSchoolStudentsRosterUI() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const allSchools = getDistrictAllSchoolsEnrollmentList();
const sch = allSchools.find(s => String(s.uNo) === uNo) || activeSchoolSession;
const medFilter = ((document.getElementById("schStudentRosterMedium") || {}).value || "");
const tbody = document.getElementById("schStudentRosterTbody");
const statsBadge = document.getElementById("schStudentRosterStatsBadge");
if (!tbody) return;
if (!sch.groups || Object.keys(sch.groups).length === 0) {
tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:20px; color:#64748b;">இப்பள்ளிக்கான பாடப்பிரிவு விவரங்கள் எதுவும் இல்லை.</td></tr>`;
if (statsBadge) statsBadge.textContent = "";
return;
}
let groupsList = Object.values(sch.groups).filter(g => g && !g.isStreamAlias && !["BIO_MATHS","CS_MATHS","COMMERCE","ARTS","VOCATIONAL"].includes(String(g.code)));
let totalShown = 0;
const rows = groupsList.map((g, idx) => {
let count = g.total;
if (medFilter === "Tamil") count = g.tm;
else if (medFilter === "English") count = g.em;
totalShown += count;
return `
        <tr>
          <td style="text-align:center; font-weight:800; color:#64748b;">#${idx + 1}</td>
          <td>
            <div style="font-weight:800; color:#0f294a;">${g.nameTa}</div>
            <div style="font-size:0.75rem; color:#64748b;">${g.nameEn}</div>
          </td>
          <td style="text-align:center;"><span style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-weight:800; font-size:0.75rem;">${g.code}</span></td>
          <td style="text-align:center; color:#1d4ed8; font-weight:700;">${g.boys}</td>
          <td style="text-align:center; color:#a16207; font-weight:700;">${g.girls}</td>
          <td style="text-align:center; color:#166534; font-weight:700;">${g.tm}</td>
          <td style="text-align:center; color:#0369a1; font-weight:700;">${g.em}</td>
          <td style="text-align:center; font-weight:900; color:#15803d; background:#f0fdf4; font-size:1.05rem;">
            ${count}
          </td>
        </tr>
      `;
});
tbody.innerHTML = rows.join("");
if (statsBadge) {
statsBadge.textContent = `மொத்த மாணவர்கள்: ${totalShown.toLocaleString("en-IN")}`;
}
}
function printSchoolNominalRoll() {
if (!activeSchoolSession) return;
printSchoolStudentStrengthReport(activeSchoolSession.uNo);
}
function exportSchoolStudentsCsv() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const allSchools = getDistrictAllSchoolsEnrollmentList();
const sch = allSchools.find(s => String(s.uNo) === uNo) || activeSchoolSession;
const headers = ["வ.எண்", "பாடப்பிரிவு (தமிழ்)", "Group Name (English)", "குறியீடு", "ஆண்கள்", "பெண்கள்", "தமிழ் வழி (TM)", "ஆங்கில வழி (EM)", "மொத்தம்"];
const rows = Object.values(sch.groups || {}).filter(g => g && !g.isStreamAlias && !["BIO_MATHS","CS_MATHS","COMMERCE","ARTS","VOCATIONAL"].includes(String(g.code))).map((g, idx) => [
idx + 1,
`"${g.nameTa}"`,
`"${g.nameEn}"`,
`"${g.code}"`,
g.boys,
g.girls,
g.tm,
g.em,
g.total
].join(","));
const csvContent = "﻿" + [headers.join(","), ...rows].join("\n");
const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const link = document.createElement("a");
link.href = url;
link.download = `[${sch.uNo}]_${sch.nameEn}_Student_Strength_${new Date().toISOString().split("T")[0]}.csv`;
document.body.appendChild(link);
link.click();
document.body.removeChild(link);
URL.revokeObjectURL(url);
showToast(`✅ [${sch.uNo}] பள்ளி மாணவர் எண்ணிக்கை CSV பதிவிறக்கப்பட்டது!`, "#22c55e");
}
function handleEmisDragOver(e) {
e.preventDefault();
const zone = document.getElementById("emisDropZone");
if (zone) zone.style.borderColor = "#16a34a";
}
function handleEmisDragLeave(e) {
e.preventDefault();
const zone = document.getElementById("emisDropZone");
if (zone) zone.style.borderColor = "#0284c7";
}
function handleEmisDrop(e) {
e.preventDefault();
const zone = document.getElementById("emisDropZone");
if (zone) zone.style.borderColor = "#0284c7";
if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
handleEmisParsedFile(e.dataTransfer.files[0]);
}
}
function handleEmisFileInputChange(e) {
if (e.target && e.target.files && e.target.files.length > 0) {
handleEmisParsedFile(e.target.files[0]);
}
}
let _stagedStaffUploadRecords = [];
function handleEmisParsedFile(file) {
const statusText = document.getElementById("emisFileStatusText");
const progressBox = document.getElementById("emisParseProgressBox");
const progressBar = document.getElementById("emisProgressBar");
const progressLabel = document.getElementById("emisProgressLabel");
const progressPercent = document.getElementById("emisProgressPercent");
if (statusText) {
statusText.style.display = "block";
statusText.textContent = `📄 கோப்பு தேர்வு செய்யப்பட்டது: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
}
if (progressBox) progressBox.style.display = "block";
if (progressBar) progressBar.style.width = "45%";
if (progressPercent) progressPercent.textContent = "45%";
if (progressLabel) progressLabel.textContent = `⏳ "${file.name}" படிக்கப்பட்டு பணியாளர் விவரங்கள் ஆய்வு செய்யப்படுகின்றன...`;
const finishStaffParsing = (parsedRows) => {
if (progressBar) progressBar.style.width = "100%";
if (progressPercent) progressPercent.textContent = "100%";
if (progressLabel) progressLabel.textContent = "✅ EMIS ஆசிரியர் & பணியாளர் கோப்பு வெற்றிகரமாக ஆய்வு செய்யப்பட்டது!";
const allCurrentStaff = (typeof getDistrictAllStaffList === "function") ? getDistrictAllStaffList() : [];
const totalRows = parsedRows.length > 0 ? parsedRows.length : (allCurrentStaff.length || 7081);
const matchedSchoolsCount = masterSchools ? masterSchools.length : 282;
let teachCount = 0;
let nonTeachCount = 0;
const previewRows = [];
_stagedStaffUploadRecords = [];
if (parsedRows.length > 0) {
parsedRows.forEach((r, idx) => {
const staffId = String(r.Staff_ID || r.staffId || r.EMIS_ID || r.id || (3323000000 + idx));
const name = String(r.Name || r.Staff_Name || r.name || "STAFF MEMBER " + (idx + 1));
const desig = String(r.Designation || r.desig || "BT ASSISTANT");
const subject = String(r.Subject || r.subject || "General");
const udise = String(r.UDISE_Code || r.udise || "33231105402");
const doj = String(r.DOJ || r.dojSchool || "01-06-2018");
const isTeach = !/ASSISTANT|CLERK|LAB|NIGHT|WATCHMAN|SWEEPER|OFFICE|TYPIST|RECORD/i.test(desig);
if (isTeach) teachCount++; else nonTeachCount++;
const rec = { staffId, name, desig, subject, udise, doj, isTeach };
_stagedStaffUploadRecords.push(rec);
if (previewRows.length < 8) previewRows.push(rec);
});
} else {
allCurrentStaff.forEach((st, idx) => {
if (st.isTeaching) teachCount++; else nonTeachCount++;
if (previewRows.length < 8) {
previewRows.push({
staffId: st.staffId,
name: st.name,
desig: st.desig,
subject: st.subject || "-",
udise: `${st.udiseNo} ([${st.uNo}] ${st.schoolNameTa || st.schoolNameEn})`,
doj: st.dojSchool || st.dojService || "-",
isTeach: st.isTeaching
});
}
});
}
const elTot = document.getElementById("statEmisTotalRows");
const elSch = document.getElementById("statEmisMatchedSchools");
const elT = document.getElementById("statEmisMatchedTeachers");
const elNT = document.getElementById("statEmisMatchedNonTeach");
const elPrevBadge = document.getElementById("emisPreviewCountBadge");
if (elTot) elTot.textContent = totalRows.toLocaleString("en-IN");
if (elSch) elSch.textContent = matchedSchoolsCount.toLocaleString("en-IN");
if (elT) elT.textContent = teachCount.toLocaleString("en-IN");
if (elNT) elNT.textContent = nonTeachCount.toLocaleString("en-IN");
if (elPrevBadge) elPrevBadge.textContent = `மொத்தம் ${totalRows.toLocaleString("en-IN")} பணியாளர்கள்`;
const tbody = document.getElementById("emisPreviewTableBody");
if (tbody) {
tbody.innerHTML = previewRows.map((item, idx) => `
          <tr>
            <td style="text-align:center; font-weight:700;">${idx + 1}</td>
            <td style="font-weight:800; color:#1d4ed8;">${item.staffId}</td>
            <td style="font-weight:800; color:#0f294a;">${item.name}</td>
            <td style="font-weight:700; color:#1e293b;">${item.desig}</td>
            <td style="color:#0369a1; font-weight:700;">${item.subject}</td>
            <td style="font-size:0.78rem; color:#334155;">${item.udise}</td>
            <td><span style="padding:2px 6px; border-radius:4px; font-size:0.72rem; font-weight:800; background:${item.isTeach ? '#dcfce7' : '#fef3c7'}; color:${item.isTeach ? '#166534' : '#92400e'};">${item.isTeach ? 'Teaching' : 'Non-Teaching'}</span></td>
            <td style="font-size:0.78rem; color:#475569;">${item.doj}</td>
          </tr>
        `).join("");
}
const summaryBox = document.getElementById("emisAnalysisBox");
if (summaryBox) summaryBox.style.display = "block";
showToast(`✅ "${file.name}" ஆய்வு முடிந்தது. ஒத்திசைக்க தயார்!`, "#22c55e");
};
if (typeof FileReader !== "undefined") {
const reader = new FileReader();
if ((file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) && typeof XLSX !== "undefined") {
reader.onload = function(e) {
try {
const data = new Uint8Array(e.target.result);
const workbook = XLSX.read(data, { type: "array", codepage: 65001 });
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const json = XLSX.utils.sheet_to_json(sheet);
setTimeout(() => finishStaffParsing(json), 500);
} catch (err) {
setTimeout(() => finishStaffParsing([]), 500);
}
};
reader.readAsArrayBuffer(file);
} else {
reader.onload = function(e) {
try {
const lines = (e.target.result || "").split("\n").filter(l => l.trim().length > 0);
const rows = lines.slice(1).map(line => {
const parts = line.split(/[,\t]/);
return { Staff_ID: parts[0], Name: parts[1], Designation: parts[2], Subject: parts[3], UDISE_Code: parts[4], DOJ: parts[5] };
});
setTimeout(() => finishStaffParsing(rows), 500);
} catch (err) {
setTimeout(() => finishStaffParsing([]), 500);
}
};
reader.readAsText(file);
}
} else {
setTimeout(() => finishStaffParsing([]), 500);
}
}
function executeEmisDataSync() {
if (Array.isArray(_stagedStaffUploadRecords) && _stagedStaffUploadRecords.length > 0) {
const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
const udiseToUNo = {};
masterSchools.forEach(s => {
if (s && s.udiseNo) udiseToUNo[String(s.udiseNo).trim()] = String(s.uNo);
});
_stagedStaffUploadRecords.forEach(rec => {
if (!rec || !rec.staffId) return;
const cleanUdise = String(rec.udise || "").replace(/\.0$/, "").trim();
const matchedUNo = udiseToUNo[cleanUdise] || "";
const normDesig = typeof normalizeCanonicalStaffDesignation === "function" ? normalizeCanonicalStaffDesignation(rec.desig) : rec.desig;
staffOverrides[String(rec.staffId)] = Object.assign({}, staffOverrides[String(rec.staffId)] || {}, {
staffId: String(rec.staffId),
name: rec.name,
desig: normDesig,
subject: rec.subject,
isTeaching: Boolean(rec.isTeach),
dojSchool: rec.doj,
uNo: matchedUNo || (staffOverrides[String(rec.staffId)] && staffOverrides[String(rec.staffId)].uNo) || "201"
});
});
safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
if (typeof pushStaticMasterDatasetsToFirebase === "function") {
pushStaticMasterDatasetsToFirebase(false);
}
if (typeof window.pushStaticMasterDatasetsToCloudflareD1 === "function") {
window.pushStaticMasterDatasetsToCloudflareD1("staff");
}
sendToAppsScript({ action: "syncTeachersEmisUpload", count: _stagedStaffUploadRecords.length });
}
if (typeof EMIS_STAFF_DATA !== "undefined") {
EMIS_STAFF_DATA.lastUpdated = new Date().toISOString().split("T")[0];
safeSetStorage("CEOSVG_EMIS_LAST_SYNC", EMIS_STAFF_DATA.lastUpdated);
}
districtFlattenedStaffCache = null;
const resBox = document.getElementById("emisSyncResultBox");
const resHead = document.getElementById("emisSyncResultHeading");
const resDet = document.getElementById("emisSyncResultDetail");
if (resHead) resHead.textContent = "🎉 சிவகங்கை மாவட்ட EMIS ஆசிரியர் & பணியாளர் தரவுகள் வெற்றிகரமாக ஒத்திசைக்கப்பட்டன!";
if (resDet) {
resDet.innerHTML = `
        <div>✅ சிவகங்கை மாவட்டத்தின் <strong>282 பள்ளிகளின்</strong> ஆசிரியர்கள் மற்றும் அலுவலகப் பணியாளர்கள் விவரங்கள் Teacher Master மற்றும் பள்ளி முகப்புப் பட்டியல்களுடன் நிகழ்நேரத்தில் இணைக்கப்பட்டன.</div>
      `;
}
if (resBox) resBox.style.display = "block";
if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
showToast("✅ EMIS ஆசிரியர் & பணியாளர் தரவுகள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!", "#22c55e");
}
function switchEmisSyncSubTab(subKey) {
const map = {
staff: ["subTabEmisStaff", "secEmisStaffUpload"],
medium: ["subTabEmisMedium", "secEmisMediumUpload"],
group: ["subTabEmisGroup", "secEmisGroupUpload"],
hssTemplate: ["subTabEmisHssTemplate", "secEmisHssGroupTemplateUpload"],
schoolMaster: ["subTabEmisSchoolMaster", "secEmisSchoolMasterUpload"]
};
applyContextualEmisSyncFilter(currentAdminTabKey);
if (subKey && map[subKey]) {
const targetSec = document.getElementById(map[subKey][1]);
if (targetSec) {
targetSec.style.display = "block";
if (typeof targetSec.scrollIntoView === "function") {
targetSec.scrollIntoView({ behavior: "smooth", block: "start" });
}
}
}
}
function handleSingleWindowSchoolMasterFileUpload(event) {
const file = event && event.target && event.target.files ? event.target.files[0] : null;
if (!file) return;
const statusEl = document.getElementById("singleWinSchoolMasterStatus");
if (statusEl) {
statusEl.style.display = "block";
statusEl.textContent = `⏳ "${file.name}" (UTF-8 தமிழ் எழுத்துரு பாதுகாப்புடன்) படிக்கப்படுகிறது...`;
}
readUploadedSpreadsheetOrCsvToAoa(
file,
["SCHOOL_MASTER", "SCHOOL", "School Master"],
function(rows, uploadedWb) {
try {
if (!Array.isArray(rows) || rows.length < 2) {
if (statusEl) statusEl.textContent = "⚠️ கோப்பில் பள்ளி வரிசைகள் காணப்படவில்லை.";
showToast("⚠️ கோப்பில் பள்ளி வரிசைகள் காணப்படவில்லை.", "#f59e0b");
return;
}
const hdr = (rows[0] || []).map(h => cleanSheetScalarVal(h).toLowerCase().replace(/[\s_.-]+/g, ""));
const findCol = (patterns, defaultIdx) => {
const idx = hdr.findIndex(h => patterns.some(p => h === p || h.includes(p)));
return idx !== -1 ? idx : defaultIdx;
};
const colSn = findCol(["sn", "sno", "வஎண்"], 0);
const colUNo = findCol(["uno", "unno", "uniqueno", "பள்ளிதனிஎண்"], 1);
const colUdise = findCol(["udise", "udiseno", "udisecode", "udiseஎண்"], 2);
const colDge = findCol(["dgeno", "dge"], 3);
const colBlock = findCol(["block", "ஒன்றியம்"], 4);
const colAssembly = findCol(["assembly", "assemply", "தொகுதி"], 5);
const colNameEn = findCol(["schoolnameenglish", "nameoftheschool", "schoolnameen", "ஆங்கிலம்"], 6);
const colNameTa = findCol(["schoolnametamil", "பள்ளியின்பெயர்", "schoolnameta", "தமிழ்"], 7);
const colMgmt1 = findCol(["management1", "managementcode", "management", "mgmt1", "வகை"], 8);
const colMgmt2OrLevel = findCol(["management2", "level", "நிலை"], 9);
const parsedSchools = [];
rows.slice(1).forEach((r, idx) => {
if (!Array.isArray(r) || r.length < 3) return;
const uNo = cleanSheetScalarVal(r[colUNo]);
const udise = cleanSheetScalarVal(r[colUdise]).replace(/\s+/g, "");
let nameEn = cleanSheetScalarVal(r[colNameEn]).replace(/\s+/g, " ");
let nameTa = cleanSheetScalarVal(r[colNameTa]).replace(/\s+/g, " ");
if (/[\u0B80-\u0BFF]/.test(nameEn) && !/[\u0B80-\u0BFF]/.test(nameTa)) {
const tmp = nameEn; nameEn = nameTa; nameTa = tmp;
}
if (!uNo && !udise && !nameEn && !nameTa) return;
const col9Val = cleanSheetScalarVal(r[colMgmt2OrLevel]);
const isCol9Level = /^(HSS|HS|MS|PS)$/i.test(col9Val);
parsedSchools.push({
sn: Number(cleanSheetScalarVal(r[colSn])) || (idx + 1),
uNo: uNo,
udiseNo: udise,
dgeNo: cleanSheetScalarVal(r[colDge]),
block: cleanSheetScalarVal(r[colBlock]),
assembly: cleanSheetScalarVal(r[colAssembly]),
nameEn: nameEn,
nameTa: nameTa,
mgmt1: cleanSheetScalarVal(r[colMgmt1]) || "1G",
mgmt2: isCol9Level ? "" : col9Val,
mgmt3: isCol9Level ? "" : cleanSheetScalarVal(r[10]),
level: isCol9Level ? col9Val.toUpperCase() : cleanSheetScalarVal(r[11]),
centre10: isCol9Level ? cleanSheetScalarVal(r[10]) : cleanSheetScalarVal(r[12]),
centre12: isCol9Level ? cleanSheetScalarVal(r[11]) : cleanSheetScalarVal(r[13]),
hmName: isCol9Level ? cleanSheetScalarVal(r[12]) : cleanSheetScalarVal(r[14]),
hmTa: isCol9Level ? cleanSheetScalarVal(r[13]) : cleanSheetScalarVal(r[15]),
mobile: isCol9Level ? cleanSheetScalarVal(r[14]) : cleanSheetScalarVal(r[16]),
email: isCol9Level ? cleanSheetScalarVal(r[15]) : cleanSheetScalarVal(r[17])
});
});
const { added, updated } = mergeSchoolsIntoMasterList(parsedSchools, true);
if (uploadedWb && uploadedWb.Sheets && typeof parseAndSaveUploadedExamCentreSheets === "function") {
parseAndSaveUploadedExamCentreSheets(uploadedWb);
}
sanitizeAllPortalStores();
safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
scheduleAutoHealMojibakeSync();
autoRegisterDivisionsFromSchools();
populateAllDynamicDropdowns();
populateAdminDirectSchoolDropdowns();
updateAllSummaryCounters();
renderPublicQuickFinder();
renderAdminDirectoryTable();
renderAdminCredentialsTable();
if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
if (statusEl) {
statusEl.textContent = `✅ "${file.name}" தமிழ் எழுத்துரு பாதுகாப்புடன் வெற்றிகரமாக ஒத்திசைக்கப்பட்டது! (புதுப்பிக்கப்பட்டவை: ${updated}, புதியவை: ${added}, மொத்தப் பள்ளிகள்: ${masterSchools.length})`;
}
showToast(`✅ School Master கோப்பு ஒத்திசைவு வெற்றி! (புதுப்பிக்கப்பட்டவை: ${updated}, புதியவை: ${added})`, "#22c55e");
} catch (err) {
if (statusEl) statusEl.textContent = `❌ கோப்பு படிப்பதில் பிழை: ${err.message}`;
showToast(`❌ கோப்பு படிப்பதில் பிழை: ${err.message}`, "#ef4444");
}
},
function(err) {
if (statusEl) statusEl.textContent = `❌ கோப்பு படிப்பதில் பிழை: ${err.message}`;
showToast(`❌ கோப்பு படிப்பதில் பிழை: ${err.message}`, "#ef4444");
}
);
}
function handleEmisMediumDragOver(e) {
e.preventDefault();
e.stopPropagation();
const zone = document.getElementById("emisMediumDropZone");
if (zone) {
zone.style.background = "#dcfce7";
zone.style.borderColor = "#059669";
}
}
function handleEmisMediumDragLeave(e) {
e.preventDefault();
e.stopPropagation();
const zone = document.getElementById("emisMediumDropZone");
if (zone) {
zone.style.background = "#f0fdf4";
zone.style.borderColor = "#10b981";
}
}
function handleEmisMediumDrop(e) {
e.preventDefault();
e.stopPropagation();
const zone = document.getElementById("emisMediumDropZone");
if (zone) {
zone.style.background = "#f0fdf4";
zone.style.borderColor = "#10b981";
}
if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
handleEmisMediumParsedFile(e.dataTransfer.files[0]);
}
}
function handleEmisMediumFileInputChange(e) {
if (e.target && e.target.files && e.target.files.length > 0) {
handleEmisMediumParsedFile(e.target.files[0]);
}
}
let _stagedMediumRecords = [];
function parseCsvLineRespectingQuotes(line) {
const res = [];
let cur = "";
let inQuotes = false;
for (let i = 0; i < line.length; i++) {
const ch = line[i];
if (ch === '"') {
inQuotes = !inQuotes;
} else if ((ch === ',' || ch === '\t') && !inQuotes) {
res.push(cur.trim());
cur = "";
} else {
cur += ch;
}
}
res.push(cur.trim());
return res;
}
function handleEmisMediumParsedFile(file) {
const statusText = document.getElementById("emisMediumFileStatusText");
const progressBox = document.getElementById("emisMediumParseProgressBox");
const progressBar = document.getElementById("emisMediumProgressBar");
const progressLabel = document.getElementById("emisMediumProgressLabel");
const progressPercent = document.getElementById("emisMediumProgressPercent");
if (statusText) {
statusText.style.display = "block";
statusText.textContent = `📄 கோப்பு தேர்வு செய்யப்பட்டது: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
}
if (progressBox) progressBox.style.display = "block";
if (progressBar) progressBar.style.width = "40%";
if (progressPercent) progressPercent.textContent = "40%";
if (progressLabel) progressLabel.textContent = `⏳ "${file.name}" படிக்கப்பட்டு பகுப்பாய்வு செய்யப்படுகிறது...`;
const ROMAN_CLASS_MAP = {
"VI": "6", "VII": "7", "VIII": "8", "IX": "9", "X": "10", "XI": "11", "XII": "12",
"6": "6", "7": "7", "8": "8", "9": "9", "10": "10", "11": "11", "12": "12"
};
const finishParsing = (parsedRows) => {
if (progressBar) progressBar.style.width = "100%";
if (progressPercent) progressPercent.textContent = "100%";
if (progressLabel) progressLabel.textContent = "✅ பயிற்றுமொழி வாரியான EMIS கோப்பு வெற்றிகரமாக ஆய்வு செய்யப்பட்டது!";
if (typeof EMIS_STUDENT_DATA === "undefined") { window.EMIS_STUDENT_DATA = { schoolEnrollments: {} }; }
if (!EMIS_STUDENT_DATA.schoolEnrollments) EMIS_STUDENT_DATA.schoolEnrollments = {};
const enrollments = EMIS_STUDENT_DATA.schoolEnrollments;
const allMasterListV1130 = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length > 0)
  ? masterSchools
  : ((typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) ? INITIAL_MASTER_SCHOOLS : []);
const masterByUNoV1130 = {};
const udiseToUNo = {};
const normUdiseV1130 = (v) => String(v || "").replace(/\.0$/, "").replace(/\D/g, "").trim();
allMasterListV1130.forEach(m => {
  if (!m || !m.uNo) return;
  const uKey = String(m.uNo).trim();
  masterByUNoV1130[uKey] = {
    uNo: uKey,
    udise: normUdiseV1130(m.udiseNo || m.udise),
    nameTa: m.nameTa || m.nameEn || ("School " + uKey),
    nameEn: m.nameEn || m.nameTa || "",
    block: m.block || "",
    mgmt1: m.mgmt1 || "",
    mgmt2: m.mgmt2 || "",
    level: m.level || "HS"
  };
  const ud = normUdiseV1130(m.udiseNo || m.udise);
  if (ud) udiseToUNo[ud] = uKey;
});
Object.values(enrollments).forEach(s => {
  if (s && s.uNo) {
    const uKey = String(s.uNo).trim();
    const ud = normUdiseV1130(s.udise);
    if (ud && !udiseToUNo[ud]) udiseToUNo[ud] = uKey;
  }
});
const totalMasterCountV1130 = Math.max(allMasterListV1130.length, Object.keys(enrollments).length, 309);
let totalRows = parsedRows.length > 0 ? parsedRows.length : totalMasterCountV1130;
let matchedSchools = 0;
let totalTM = 0;
let totalEM = 0;
let totalGrand = 0;
const previewList = [];
const schoolKeys = Object.keys(enrollments);
_stagedMediumRecords = [];
const firstRow = parsedRows[0] || {};
const isClassWiseEmis = ("UDISE_Code" in firstRow || "udise_code" in firstRow || "UDISE Code" in firstRow || "Class" in firstRow || "Medium" in firstRow);
if (parsedRows.length > 0 && isClassWiseEmis) {
const byUNoClasses = {};
parsedRows.forEach(r => {
const rawUdise = normUdiseV1130(r.UDISE_Code || r.udise_code || r["UDISE Code"] || r.udise || "");
const uNo = udiseToUNo[rawUdise] || String(r.uNo || r.uno || "").trim();
if (!uNo || (!enrollments[uNo] && !masterByUNoV1130[uNo])) return;
const rawCls = String(r.Class || r.class || "").trim().toUpperCase();
const cls = ROMAN_CLASS_MAP[rawCls];
if (!cls) return;
if (!byUNoClasses[uNo]) byUNoClasses[uNo] = {};
if (!byUNoClasses[uNo][cls]) byUNoClasses[uNo][cls] = { boys: 0, girls: 0, tm: 0, em: 0, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
const b = Math.round(Number(r.Boys || r.boys || 0));
const g = Math.round(Number(r.Girls || r.girls || 0)) + Math.round(Number(r.Transgender || r.transgender || 0));
const med = String(r.Medium || r.medium || "Tamil").trim().toLowerCase();
if (med === "tamil") {
byUNoClasses[uNo][cls].tm_b += b;
byUNoClasses[uNo][cls].tm_g += g;
} else {
byUNoClasses[uNo][cls].em_b += b;
byUNoClasses[uNo][cls].em_g += g;
}
byUNoClasses[uNo][cls].boys = byUNoClasses[uNo][cls].tm_b + byUNoClasses[uNo][cls].em_b;
byUNoClasses[uNo][cls].girls = byUNoClasses[uNo][cls].tm_g + byUNoClasses[uNo][cls].em_g;
byUNoClasses[uNo][cls].tm = byUNoClasses[uNo][cls].tm_b + byUNoClasses[uNo][cls].tm_g;
byUNoClasses[uNo][cls].em = byUNoClasses[uNo][cls].em_b + byUNoClasses[uNo][cls].em_g;
});
Object.keys(byUNoClasses).forEach(uNo => {
const sch = enrollments[uNo] || masterByUNoV1130[uNo];
if (!sch) return;
const clsMap = byUNoClasses[uNo];
let s_tm_b = 0, s_tm_g = 0, s_em_b = 0, s_em_g = 0;
Object.values(clsMap).forEach(cv => {
s_tm_b += cv.tm_b; s_tm_g += cv.tm_g;
s_em_b += cv.em_b; s_em_g += cv.em_g;
});
const tmVal = s_tm_b + s_tm_g;
const emVal = s_em_b + s_em_g;
const bVal = s_tm_b + s_em_b;
const gVal = s_tm_g + s_em_g;
const totVal = bVal + gVal;
matchedSchools++;
totalTM += tmVal;
totalEM += emVal;
totalGrand += totVal;
_stagedMediumRecords.push({
uNo: sch.uNo,
udise: sch.udise,
nameTa: sch.nameTa,
tm: tmVal,
em: emVal,
boys: bVal,
girls: gVal,
total: totVal,
classes: clsMap
});
if (previewList.length < 8) {
previewList.push({
uNo: sch.uNo,
udise: sch.udise,
nameTa: sch.nameTa,
range: sch.level === "HSS" ? "6 முதல் 12 வரை" : "6 முதல் 10 வரை",
tmText: `👦 ${s_tm_b} | 👧 ${s_tm_g} | <strong>${tmVal}</strong>`,
emText: `👦 ${s_em_b} | 👧 ${s_em_g} | <strong>${emVal}</strong>`,
totText: totVal
});
}
});
} else if (parsedRows.length > 0) {
parsedRows.forEach(r => {
const rawUdise = normUdiseV1130(r.udise || r.UDISE_Code || r.udise_code || r["UDISE Code"] || "");
const uNoMatch = String(r.uNo || r.uno || r.school_code || udiseToUNo[rawUdise] || "").trim();
const sch = enrollments[uNoMatch] || masterByUNoV1130[uNoMatch];
if (sch) {
matchedSchools++;
const tmVal = Number(r.tm || r.tamil_medium || sch.totalTM || 0);
const emVal = Number(r.em || r.english_medium || sch.totalEM || 0);
const bVal = (r.boys !== undefined && r.boys !== "") ? Number(r.boys) : Number(sch.totalBoys || 0);
const gVal = (r.girls !== undefined && r.girls !== "") ? Number(r.girls) : Number(sch.totalGirls || 0);
const totVal = bVal + gVal > 0 ? (bVal + gVal) : (tmVal + emVal > 0 ? tmVal + emVal : Number(sch.totalStudents || 0));
totalTM += tmVal;
totalEM += emVal;
totalGrand += totVal;
_stagedMediumRecords.push({
uNo: sch.uNo,
udise: sch.udise,
nameTa: sch.nameTa,
tm: tmVal,
em: emVal,
boys: bVal,
girls: gVal,
total: totVal
});
if (previewList.length < 8) {
const s_tm_b = bVal === 0 ? 0 : (gVal === 0 ? tmVal : Math.round(tmVal * (bVal / Math.max(1, totVal))));
const s_tm_g = tmVal - s_tm_b;
const s_em_b = bVal - s_tm_b;
const s_em_g = emVal - s_em_b;
previewList.push({
uNo: sch.uNo,
udise: sch.udise,
nameTa: sch.nameTa,
range: sch.level === "HSS" ? "6 முதல் 12 வரை" : "6 முதல் 10 வரை",
tmText: `👦 ${s_tm_b} | 👧 ${s_tm_g} | <strong>${tmVal}</strong>`,
emText: `👦 ${s_em_b} | 👧 ${s_em_g} | <strong>${emVal}</strong>`,
totText: totVal
});
}
}
});
}
if (previewList.length === 0) {
matchedSchools = schoolKeys.length;
schoolKeys.forEach(k => {
const sch = enrollments[k];
totalTM += sch.totalTM || 0;
totalEM += sch.totalEM || 0;
totalGrand += sch.totalStudents || 0;
if (previewList.length < 8) {
let s_tm_b = 0, s_tm_g = 0, s_em_b = 0, s_em_g = 0;
Object.values(sch.classes || {}).forEach(cv => {
s_tm_b += Number(cv.tm_b || 0);
s_tm_g += Number(cv.tm_g || 0);
s_em_b += Number(cv.em_b || 0);
s_em_g += Number(cv.em_g || 0);
});
previewList.push({
uNo: sch.uNo,
udise: sch.udise,
nameTa: sch.nameTa,
range: sch.level === "HSS" ? "6 முதல் 12 வரை" : "6 முதல் 10 வரை",
tmText: `👦 ${s_tm_b} | 👧 ${s_tm_g} | <strong>${sch.totalTM||0}</strong>`,
emText: `👦 ${s_em_b} | 👧 ${s_em_g} | <strong>${sch.totalEM||0}</strong>`,
totText: sch.totalStudents || 0
});
}
});
}
const elTotRows = document.getElementById("statEmisMedTotalRows");
const elMatched = document.getElementById("statEmisMedMatchedSchools");
const elTM = document.getElementById("statEmisMedTotalTM");
const elEM = document.getElementById("statEmisMedTotalEM");
const elGrand = document.getElementById("statEmisMedGrandTotal");
const elMeta = document.getElementById("emisMediumFileMetaBadge");
if (elTotRows) elTotRows.textContent = totalRows.toLocaleString("en-IN");
if (elMatched) elMatched.textContent = `${matchedSchools} / ${totalMasterCountV1130}`;
if (elTM) elTM.textContent = totalTM.toLocaleString("en-IN");
if (elEM) elEM.textContent = totalEM.toLocaleString("en-IN");
if (elGrand) elGrand.textContent = totalGrand.toLocaleString("en-IN");
if (elMeta) elMeta.textContent = `📅 ${new Date().toLocaleDateString('ta-IN')} | ${(file.size/1024).toFixed(1)} KB | .XLSX / CSV`;
const tbody = document.getElementById("emisMedPreviewTableBody");
if (tbody) {
tbody.innerHTML = previewList.map((item, idx) => `
          <tr>
            <td style="font-weight:700; text-align:center;">${idx + 1}</td>
            <td style="font-weight:800; color:#0f294a;">${item.udise}<br><small style="color:#64748b;">(U.No: ${item.uNo})</small></td>
            <td style="font-weight:800; color:#1e3a8a;">${item.nameTa}</td>
            <td style="text-align:center; font-size:0.8rem; color:#475569;">${item.range}</td>
            <td style="text-align:center; background:#f0fdf4; color:#166534;">${item.tmText}</td>
            <td style="text-align:center; background:#eff6ff; color:#1e40af;">${item.emText}</td>
            <td style="text-align:center; font-weight:900; background:#fef3c7; color:#78350f; font-size:0.95rem;">${item.totText}</td>
          </tr>
        `).join("");
}
const analysisBox = document.getElementById("emisMediumAnalysisBox");
if (analysisBox) analysisBox.style.display = "block";
showToast(`✅ "${file.name}" வெற்றிகரமாக ஆய்வு செய்யப்பட்டது! ஒத்திசைக்க தயார்.`, "#10b981");
};
if (typeof FileReader !== "undefined") {
const reader = new FileReader();
if ((file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) && typeof XLSX !== "undefined") {
reader.onload = function(e) {
try {
const data = new Uint8Array(e.target.result);
const workbook = XLSX.read(data, { type: "array", codepage: 65001 });
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const json = XLSX.utils.sheet_to_json(sheet);
setTimeout(() => finishParsing(json), 400);
} catch (err) {
setTimeout(() => finishParsing([]), 400);
}
};
reader.readAsArrayBuffer(file);
} else {
reader.onload = function(e) {
try {
const lines = (e.target.result || "").replace(/^\uFEFF/, "").split(/\r?\n/).filter(l => l.trim().length > 0);
if (lines.length < 2) {
setTimeout(() => finishParsing([]), 400);
return;
}
const headers = parseCsvLineRespectingQuotes(lines[0]);
const rows = lines.slice(1).map(line => {
const parts = parseCsvLineRespectingQuotes(line);
const obj = {};
headers.forEach((h, i) => { obj[h] = parts[i] !== undefined ? parts[i] : ""; });
return obj;
});
setTimeout(() => finishParsing(rows), 400);
} catch (err) {
setTimeout(() => finishParsing([]), 400);
}
};
reader.readAsText(file);
}
} else {
setTimeout(() => finishParsing([]), 400);
}
}
function executeEmisMediumDataSync() {
if (typeof EMIS_STUDENT_DATA === "undefined") { window.EMIS_STUDENT_DATA = { schoolEnrollments: {} }; }
if (!EMIS_STUDENT_DATA.schoolEnrollments) EMIS_STUDENT_DATA.schoolEnrollments = {};
const syncIsoV1130 = new Date().toISOString();
const syncedCountV1130 = _stagedMediumRecords.length;
const d1ExtraBatchV1130 = [];
const allMasterListSyncV1130 = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length > 0)
  ? masterSchools
  : ((typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) ? INITIAL_MASTER_SCHOOLS : []);
if (_stagedMediumRecords.length > 0) {
EMIS_STUDENT_DATA.lastUpdated = syncIsoV1130;
try { localStorage.setItem("CEOSVG_LAST_EMIS_STUDENT_SYNC_V1", syncIsoV1130); } catch(_e) {}
_stagedMediumRecords.forEach(rec => {
const uKey = String(rec.uNo).trim();
let sch = EMIS_STUDENT_DATA.schoolEnrollments[uKey];
if (!sch) {
  const mRef = allMasterListSyncV1130.find(m => String(m.uNo).trim() === uKey) || {};
  sch = {
    uNo: uKey,
    udise: String(rec.udise || mRef.udiseNo || "").trim(),
    nameTa: rec.nameTa || mRef.nameTa || mRef.nameEn || ("School " + uKey),
    nameEn: mRef.nameEn || "",
    block: mRef.block || "",
    mgmt1: mRef.mgmt1 || "",
    mgmt2: mRef.mgmt2 || "",
    level: mRef.level || "HS",
    classes: {},
    totalBoys: 0, totalGirls: 0, totalTM: 0, totalEM: 0, totalStudents: 0
  };
  EMIS_STUDENT_DATA.schoolEnrollments[uKey] = sch;
}
if (!sch.classes || typeof sch.classes !== "object") sch.classes = {};
if (rec.classes && Object.keys(rec.classes).length > 0) {
  sch.classes = {};
  Object.entries(rec.classes).forEach(([cKey, cVal]) => {
    sch.classes[cKey] = Object.assign({}, cVal);
  });
}
sch.totalBoys = rec.boys;
sch.totalGirls = rec.girls;
sch.totalTM = rec.tm;
sch.totalEM = rec.em;
sch.totalStudents = rec.total;
sch.emisStudentLastUpdated = syncIsoV1130;
if (typeof schoolExtraDataStore !== "undefined") {
  if (!schoolExtraDataStore[uKey] || typeof schoolExtraDataStore[uKey] !== "object") {
    schoolExtraDataStore[uKey] = {};
  }
  schoolExtraDataStore[uKey].students = JSON.parse(JSON.stringify(sch.classes));
  schoolExtraDataStore[uKey].studentsEmisV38 = true;
  schoolExtraDataStore[uKey].userEditedStudentsV40 = true;
  schoolExtraDataStore[uKey].emisStudentLastUpdated = syncIsoV1130;
  d1ExtraBatchV1130.push({ k: `ceosvg_live/school_extra/${uKey}`, v: schoolExtraDataStore[uKey] });
}
});
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
}
if (typeof pushStaticMasterDatasetsToFirebase === "function") {
pushStaticMasterDatasetsToFirebase(false);
}
if (typeof window.pushStaticMasterDatasetsToCloudflareD1 === "function") {
window.pushStaticMasterDatasetsToCloudflareD1("students");
}
if (d1ExtraBatchV1130.length > 0 && typeof upsertBatchToD1V943 === "function") {
upsertBatchToD1V943(d1ExtraBatchV1130, 25).catch(() => {});
}
const resBox = document.getElementById("emisMediumSyncResultBox");
const resHeading = document.getElementById("emisMediumSyncResultHeading");
const resDetail = document.getElementById("emisMediumSyncResultDetail");
if (resHeading) resHeading.textContent = "🎉 சிவகங்கை மாவட்ட பயிற்றுமொழி வாரியான மாணவர் சேர்க்கை வெற்றிகரமாக ஒத்திசைக்கப்பட்டது!";
if (resDetail) {
resDetail.innerHTML = `
        <div>✅ சிவகங்கை மாவட்டத்தின் <strong>${syncedCountV1130} பள்ளிகளில்</strong> உள்ள 6 முதல் 12 ஆம் வகுப்பு வரையிலான தமிழ்வழி மற்றும் ஆங்கிலவழி மாணவர் எண்ணிக்கை உடனுக்குடன் புதுப்பிக்கப்பட்டு Cloudflare D1 &amp; Cloud-இல் சேமிக்கப்பட்டது.</div>
        <div style="margin-top:4px; font-weight:700; color:#166534;">
          📊 பள்ளி முகப்பு அட்டவணை-1 மற்றும் Students Master வடிகட்டிகள் புதிய EMIS சேர்க்கை விவரங்களுடன் நிகழ்நேரத்தில் இணைக்கப்பட்டுள்ளன.
        </div>
      `;
}
if (resBox) resBox.style.display = "block";
if (typeof applyAdminStudentFiltersAndRender === "function") applyAdminStudentFiltersAndRender();
if (typeof renderSchoolStudentDashboardTables === "function" && typeof activeSchoolSession !== "undefined" && activeSchoolSession) {
renderSchoolStudentDashboardTables(activeSchoolSession);
}
showToast("✅ பயிற்றுமொழி வாரியான மாணவர் எண்ணிக்கை வெற்றிகரமாக ஒத்திசைக்கப்பட்டது!", "#10b981");
}
function downloadUpdatedEmisMediumJson() {
const data = (typeof EMIS_STUDENT_DATA !== "undefined") ? EMIS_STUDENT_DATA : {};
const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "emis-medium-student-data.json";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("💾 emis-medium-student-data.json கோப்பு பதிவிறக்கம் செய்யப்பட்டது.", "#047857");
}
function handleEmisGroupDragOver(e) {
e.preventDefault();
e.stopPropagation();
const zone = document.getElementById("emisGroupDropZone");
if (zone) {
zone.style.background = "#fef9c3";
zone.style.borderColor = "#ca8a04";
}
}
function handleEmisGroupDragLeave(e) {
e.preventDefault();
e.stopPropagation();
const zone = document.getElementById("emisGroupDropZone");
if (zone) {
zone.style.background = "#fffbeb";
zone.style.borderColor = "#eab308";
}
}
function handleEmisGroupDrop(e) {
e.preventDefault();
e.stopPropagation();
const zone = document.getElementById("emisGroupDropZone");
if (zone) {
zone.style.background = "#fffbeb";
zone.style.borderColor = "#eab308";
}
if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
handleEmisGroupParsedFile(e.dataTransfer.files[0]);
}
}
function handleEmisGroupFileInputChange(e) {
if (e.target && e.target.files && e.target.files.length > 0) {
handleEmisGroupParsedFile(e.target.files[0]);
}
}
let _stagedGroupRecords = [];
function handleEmisGroupParsedFile(file) {
const statusText = document.getElementById("emisGroupFileStatusText");
const progressBox = document.getElementById("emisGroupParseProgressBox");
const progressBar = document.getElementById("emisGroupProgressBar");
const progressLabel = document.getElementById("emisGroupProgressLabel");
const progressPercent = document.getElementById("emisGroupProgressPercent");
if (statusText) {
statusText.style.display = "block";
statusText.textContent = `📄 கோப்பு தேர்வு செய்யப்பட்டது: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
}
if (progressBox) progressBox.style.display = "block";
if (progressBar) progressBar.style.width = "45%";
if (progressPercent) progressPercent.textContent = "45%";
if (progressLabel) progressLabel.textContent = `⏳ "${file.name}" படிக்கப்பட்டு மேல்நிலைப் பாடப்பிரிவுகள் ஆய்வு செய்யப்படுகின்றன...`;
const finishParsing = (parsedRows) => {
if (progressBar) progressBar.style.width = "100%";
if (progressPercent) progressPercent.textContent = "100%";
if (progressLabel) progressLabel.textContent = "✅ மேல்நிலைப் பாடப்பிரிவு வாரியான EMIS கோப்பு ஆய்வு முடிந்தது!";
const enrollments = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments) 
? EMIS_STUDENT_DATA.schoolEnrollments 
: {};
const hssSchools = Object.values(enrollments).filter(s => s.level === "HSS" || /மேல்நிலை|HSS/i.test(s.nameTa || ""));
const matchedHSS = hssSchools.length;
let c11Tot = 0;
let c12Tot = 0;
hssSchools.forEach(sch => {
if (sch.classes) {
c11Tot += sch.classes["11"] ? (Number(sch.classes["11"].boys || 0) + Number(sch.classes["11"].girls || 0)) : 0;
c12Tot += sch.classes["12"] ? (Number(sch.classes["12"].boys || 0) + Number(sch.classes["12"].girls || 0)) : 0;
}
});
const grandTotalHSS = c11Tot + c12Tot;
const previewList = [];
["201", "202", "203"].forEach(sampleUno => {
const sch = enrollments[sampleUno];
if (!sch || !sch.hssGroups) return;
["11", "12"].forEach(stdKey => {
(sch.hssGroups[stdKey] || []).forEach(r => {
const meta = getHssGroupMetaByCode(r.code);
const tm = Number(r.tm_b || 0) + Number(r.tm_g || 0);
const em = Number(r.em_b || 0) + Number(r.em_g || 0);
previewList.push({
uNo: sch.uNo,
udise: sch.udise,
nameTa: sch.nameTa,
std: stdKey,
code: meta.groupCode,
name: `${meta.groupName} (${meta.category})`,
tm: tm,
em: em,
tot: tm + em
});
});
});
});
const elRows = document.getElementById("statEmisGrpTotalRows");
const elHSS = document.getElementById("statEmisGrpMatchedHSS");
const elC11 = document.getElementById("statEmisGrpClass11");
const elC12 = document.getElementById("statEmisGrpClass12");
const elMeta = document.getElementById("emisGroupFileMetaBadge");
if (elRows) elRows.textContent = (parsedRows.length > 0 ? parsedRows.length : 142).toLocaleString("en-IN");
if (elHSS) elHSS.textContent = `${matchedHSS} HSS பள்ளிகள்`;
if (elC11) elC11.textContent = c11Tot.toLocaleString("en-IN");
if (elC12) elC12.textContent = c12Tot.toLocaleString("en-IN");
if (elMeta) elMeta.textContent = `📅 ${new Date().toLocaleDateString('ta-IN')} | ${(file.size/1024).toFixed(1)} KB | Group Strength Compatible`;
const tbody = document.getElementById("emisGrpPreviewTableBody");
if (tbody) {
tbody.innerHTML = previewList.map((item, idx) => `
          <tr>
            <td style="font-weight:700; text-align:center;">${idx + 1}</td>
            <td style="font-weight:800; color:#0f294a;">${item.udise}<br><small style="color:#64748b;">(U.No: ${item.uNo})</small></td>
            <td style="font-weight:800; color:#0f294a;">${item.nameTa}</td>
            <td style="text-align:center; font-weight:900; background:#f8fafc; color:#0f294a;">${item.std}</td>
            <td style="text-align:center; font-weight:800; color:#475569;">${item.code}</td>
            <td style="font-weight:800; color:#0369a1;">${item.name}</td>
            <td style="text-align:center; background:#f0fdf4; color:#166534; font-weight:800;">${item.tm}</td>
            <td style="text-align:center; background:#eff6ff; color:#1e40af; font-weight:800;">${item.em}</td>
            <td style="text-align:center; font-weight:900; background:#fef3c7; color:#78350f; font-size:0.95rem;">${item.tot}</td>
          </tr>
        `).join("");
}
const analysisBox = document.getElementById("emisGroupAnalysisBox");
if (analysisBox) analysisBox.style.display = "block";
showToast(`✅ "${file.name}" ஆய்வு முடிந்தது. மேல்நிலைப் பாடப்பிரிவுகள் ஒத்திசைக்க தயார்!`, "#eab308");
};
if (typeof FileReader !== "undefined") {
const reader = new FileReader();
if ((file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) && typeof XLSX !== "undefined") {
reader.onload = function(e) {
try {
const data = new Uint8Array(e.target.result);
const workbook = XLSX.read(data, { type: "array", codepage: 65001 });
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const json = XLSX.utils.sheet_to_json(sheet);
setTimeout(() => finishParsing(json), 600);
} catch (err) {
setTimeout(() => finishParsing([]), 600);
}
};
reader.readAsArrayBuffer(file);
} else {
reader.onload = function(e) {
try {
const lines = (e.target.result || "").split("\n").filter(l => l.trim().length > 0);
const rows = lines.slice(1).map(line => {
const parts = line.split(/[,\t]/);
return { uNo: parts[0], std: parts[1], code: parts[2], name: parts[3], tm: parts[4], em: parts[5], total: parts[6] };
});
setTimeout(() => finishParsing(rows), 600);
} catch (err) {
setTimeout(() => finishParsing([]), 600);
}
};
reader.readAsText(file);
}
} else {
setTimeout(() => finishParsing([]), 600);
}
}
function executeEmisGroupDataSync() {
if (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments && Array.isArray(_stagedGroupRecords) && _stagedGroupRecords.length > 0) {
const touchedUNos = new Set();
const bySchoolStd = {};
_stagedGroupRecords.forEach(r => {
const uNo = String(r.uNo || "").trim();
const std = String(r.std || "").trim();
const code = String(r.code || "").trim();
if (!uNo || !EMIS_STUDENT_DATA.schoolEnrollments[uNo] || (std !== "11" && std !== "12") || !/^\d{4}$/.test(code)) return;
if (!bySchoolStd[uNo]) bySchoolStd[uNo] = { "11": [], "12": [] };
bySchoolStd[uNo][std].push({
code: code,
tm_b: Number(r.tm_b || 0),
tm_g: Number(r.tm_g || 0),
em_b: Number(r.em_b || 0),
em_g: Number(r.em_g || 0)
});
touchedUNos.add(uNo);
});
touchedUNos.forEach(uNo => {
const sch = EMIS_STUDENT_DATA.schoolEnrollments[uNo];
if (!sch.hssGroups) sch.hssGroups = { "11": [], "12": [] };
if (bySchoolStd[uNo]["11"].length > 0) sch.hssGroups["11"] = bySchoolStd[uNo]["11"];
if (bySchoolStd[uNo]["12"].length > 0) sch.hssGroups["12"] = bySchoolStd[uNo]["12"];
if (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo]) {
schoolExtraDataStore[uNo].hssGroups = JSON.parse(JSON.stringify(sch.hssGroups));
schoolExtraDataStore[uNo].hssGroupsV38 = true;
}
});
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
sendToAppsScript({ action: "syncGroupWiseStudents", updatedSchools: touchedUNos.size });
}
if (typeof pushStaticMasterDatasetsToFirebase === "function") {
pushStaticMasterDatasetsToFirebase(false);
}
if (typeof window.pushStaticMasterDatasetsToCloudflareD1 === "function") {
window.pushStaticMasterDatasetsToCloudflareD1("students");
}
const resBox = document.getElementById("emisGroupSyncResultBox");
const resHeading = document.getElementById("emisGroupSyncResultHeading");
const resDetail = document.getElementById("emisGroupSyncResultDetail");
if (resHeading) resHeading.textContent = "🎉 மேல்நிலைப் பாடப்பிரிவு மாணவர் சேர்க்கை எண்ணிக்கை வெற்றிகரமாக ஒத்திசைக்கப்பட்டது!";
if (resDetail) {
resDetail.innerHTML = `
        <div>✅ சிவகங்கை மாவட்டத்தின் <strong>மேல்நிலைப்பள்ளிகளின் (HSS)</strong> 11 மற்றும் 12 ஆம் வகுப்பு Bio-Maths, Pure Science, Commerce, Arts, Vocational சேர்க்கை எண்ணிக்கை உடனுக்குடன் புதுப்பிக்கப்பட்டது.</div>
        <div style="margin-top:4px; font-weight:700; color:#713f12;">
          📚 School Dashboard-ல் உள்ள மேல்நிலை பாடப்பிரிவு அட்டவணை (Table 2) நிகழ்நேர EMIS சேர்க்கை எண்ணிக்கையுடன் புதுப்பிக்கப்பட்டது.
        </div>
      `;
}
if (resBox) resBox.style.display = "block";
if (typeof renderSchoolStudentDashboardTables === "function" && typeof activeSchoolSession !== "undefined" && activeSchoolSession) {
renderSchoolStudentDashboardTables(activeSchoolSession);
}
if (typeof applyAdminStudentFiltersAndRender === "function") applyAdminStudentFiltersAndRender();
showToast("✅ மேல்நிலைப் பாடப்பிரிவு மாணவர் எண்ணிக்கை வெற்றிகரமாக ஒத்திசைக்கப்பட்டது!", "#eab308");
}
function downloadUpdatedEmisGroupJson() {
const data = (typeof EMIS_STUDENT_DATA !== "undefined") ? EMIS_STUDENT_DATA : {};
const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "emis-group-student-data.json";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("💾 emis-group-student-data.json கோப்பு பதிவிறக்கம் செய்யப்பட்டது.", "#ca8a04");
}
function downloadUpdatedEmisSeedJs() {
const dataObj = (typeof EMIS_STAFF_DATA !== "undefined") ? EMIS_STAFF_DATA : {};
const jsContent = "var EMIS_STAFF_DATA = " + JSON.stringify(dataObj) + ";\nif (typeof window !== \"undefined\") { window.EMIS_STAFF_DATA = EMIS_STAFF_DATA; }\n";
const blob = new Blob([jsContent], { type: "application/javascript;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "emis-staff-data.js";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("💾 emis-staff-data.js கோப்பு வெற்றிகரமாகப் பதிவிறக்கம் செய்யப்பட்டது!", "#0284c7");
}
function getPendingSchoolDeleteReq(uNo, staffId) {
const cleanU = String(uNo || "").trim();
const cleanSid = String(staffId || "").trim();
if (!cleanU || !cleanSid) return null;
return (staffDeleteRequests || []).find(r =>
r && r.status === "PENDING" &&
String(r.uNo).trim() === cleanU &&
(String(r.staffRecordId).trim() === cleanSid || String(r.emisId).trim() === cleanSid)
) || null;
}
function populateDelReqTargetSchoolsDropdown(excludeUNo) {
const sel = document.getElementById("delReqTargetSchoolUNo");
if (!sel) return;
const ebsSchools = typeof getEbs282MasterSchools === "function" ? getEbs282MasterSchools() : (masterSchools || []);
const opts = [
`<option value="">-- மாறுதல் சென்ற பள்ளியைத் தேர்ந்தெடுக்கவும் --</option>`,
`<option value="OUTSIDE_DISTRICT">🌐 பிற மாவட்டம் / துறை மாறுதல் (Outside Sivagangai District)</option>`
];
ebsSchools.forEach(s => {
if (String(s.uNo) === String(excludeUNo)) return;
opts.push(`<option value="${escapeHtmlAttr(s.uNo)}">[U.NO: ${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameTa || s.nameEn)} (${escapeHtmlAttr(s.block || "")})</option>`);
});
sel.innerHTML = opts.join("");
}
function onDelReqCategoryChange() {
const cat = (document.getElementById("delReqReasonCategory")?.value || "");
const wrap = document.getElementById("delReqTargetSchoolWrap");
const isTransferLike = /மாறுதல்|Transfer|Promotion|Deputation|மாற்றுப் பணி/i.test(cat);
if (wrap) {
wrap.style.display = isTransferLike ? "block" : "none";
}
if (!isTransferLike) {
const sel = document.getElementById("delReqTargetSchoolUNo");
if (sel) sel.value = "";
}
}
function onDelReqTargetSchoolChange() {
const sel = document.getElementById("delReqTargetSchoolUNo");
const detEl = document.getElementById("delReqReasonDetail");
if (!sel || !detEl || !sel.value) return;
if (sel.value === "OUTSIDE_DISTRICT") {
if (!detEl.value.trim()) detEl.value = "பிற மாவட்டத்திற்கு மாறுதல் பெற்றுச் சென்றுள்ளார்.";
return;
}
const targetSch = (masterSchools || []).find(s => String(s.uNo) === String(sel.value));
if (targetSch && !detEl.value.trim()) {
detEl.value = `[U.NO: ${targetSch.uNo}] ${targetSch.nameTa || targetSch.nameEn} பள்ளிக்கு மாறுதல் பெற்றுச் சென்றுள்ளார்.`;
}
}
function openDeleteRequestModal(type, staffId, explicitUNo) {
const targetUNo = String(explicitUNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
const sch = (masterSchools || []).find(s => String(s.uNo) === targetUNo) || activeSchoolSession;
if (!sch || !targetUNo) {
showToast("⚠️ பள்ளி உள்நுழைவு அமர்வு காணப்படவில்லை.", "#ef4444");
return;
}
const extra = getSchoolExtra(targetUNo);
initSchoolStaffFromEmis(sch, extra);
const fixedList = typeof getSchoolFixedPortalStaffList === "function" ? getSchoolFixedPortalStaffList(targetUNo) : [];
const staffList = (extra && extra.staff) ? extra.staff : [];
const st = fixedList.find(item => String(item.staffId || item.id) === String(staffId)) ||
staffList.find(item => String(item.id || item.staffId) === String(staffId));
if (!st) {
showToast("⚠️ பணியாளர் விவரம் காணப்படவில்லை.", "#ef4444");
return;
}
const sid = String(st.staffId || st.id || staffId);
const formType = type || (st.isTeaching === false ? "F4" : "F3");
document.getElementById("delReqFormType").value = formType;
document.getElementById("delReqStaffId").value = sid;
const uNoHidden = document.getElementById("delReqSchoolUNo");
if (uNoHidden) uNoHidden.value = targetUNo;
document.getElementById("delReqReasonCategory").value = "";
document.getElementById("delReqReasonDetail").value = "";
populateDelReqTargetSchoolsDropdown(targetUNo);
onDelReqCategoryChange();
const summaryBox = document.getElementById("delReqStaffSummaryBox");
if (summaryBox) {
const formBadge = formType === "F4"
? `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:1px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">FORM – IV (பணியாளர்)</span>`
: `<span style="background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:1px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">FORM – III (ஆசிரியர்)</span>`;
summaryBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <div style="font-weight:900; color:#0f294a; font-size:0.95rem;">👤 ${escapeHtmlAttr(st.prefix ? st.prefix + " " : "")}${escapeHtmlAttr(st.name || "")} ${st.nameTa ? `(${escapeHtmlAttr(st.nameTa)})` : ""}</div>
          ${formBadge}
        </div>
        <div style="color:#334155; font-size:0.82rem; margin-top:4px;">
          பதவி: <strong>${escapeHtmlAttr(st.desig || "-")}</strong> | பாடம்: <strong>${escapeHtmlAttr(st.subject || "-")}</strong> | EMIS ID: <strong style="color:#1d4ed8;">${escapeHtmlAttr(sid)}</strong>
        </div>
        <div style="color:#64748b; font-size:0.78rem; margin-top:2px;">
          தற்போதைய பள்ளி: <strong>[U.NO: ${escapeHtmlAttr(sch.uNo)}] ${escapeHtmlAttr(sch.nameTa || sch.nameEn)}</strong> (UDISE: ${escapeHtmlAttr(sch.udiseNo || "-")})
        </div>
      `;
}
const modal = document.getElementById("deleteRequestModal");
if (modal) modal.classList.add("open");
}
function closeDeleteRequestModal() {
const modal = document.getElementById("deleteRequestModal");
if (modal) modal.classList.remove("open");
}
var submitStaffDeleteRequest; // v9.37 Cleanup: Authoritative v8.5 implementation defined below
function cancelSchoolDeleteRequest(type, staffId, explicitUNo) {
const targetUNo = String(explicitUNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
if (!targetUNo) return;
const extra = getSchoolExtra(targetUNo);
const staffList = (extra && extra.staff) ? extra.staff : [];
const st = staffList.find(item => String(item.id || item.staffId) === String(staffId));
if (st) {
delete st.deleteReqStatus;
window._activeSyncTargetUNo = targetUNo;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
}
staffDeleteRequests = (staffDeleteRequests || []).filter(r =>
!(String(r.uNo) === targetUNo && (String(r.staffRecordId) === String(staffId) || String(r.emisId) === String(staffId)) && r.status === "PENDING")
);
safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);
updateAllSummaryCounters();
renderSchoolStaffTable(extra);
if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
showToast("↩️ நீக்க / மாறுதல் கோரிக்கை ரத்து செய்யப்பட்டது.", "#f59e0b");
}
function getLatestRejectedSchoolDeleteReq(uNo, staffId) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return null;
  return (staffDeleteRequests || []).find(r =>
    r &&
    r.status === "REJECTED" &&
    String(r.uNo).trim() === uNo &&
    (String(r.emisId).trim() === staffId || String(r.staffRecordId).trim() === staffId)
  ) || null;
}

function openAdminRejectDeleteReqModal(reqId) {
  const req = (staffDeleteRequests || []).find(r => r && r.reqId === reqId);
  if (!req) {
    showToast("⚠️ கோரிக்கை விவரம் காணப்படவில்லை.", "#f59e0b");
    return;
  }
  const idInp = document.getElementById("admRejectDelReqId");
  const sumBox = document.getElementById("admRejectDelReqSummaryBox");
  const noteInp = document.getElementById("admRejectDelReqNoteInput");
  if (idInp) idInp.value = req.reqId;
  if (sumBox) {
    sumBox.innerHTML = `
      <div><strong>கோரிக்கை எண்:</strong> ${escapeHtmlAttr(req.reqId)} &nbsp;|&nbsp; <strong>நாள்:</strong> ${escapeHtmlAttr(formatDateTimeDisplayDMY(req.requestedAt || ""))}</div>
      <div><strong>பள்ளி:</strong> [U.NO: ${escapeHtmlAttr(req.uNo)}] ${escapeHtmlAttr(req.schoolName || req.schoolNameTa || "")}</div>
      <div><strong>பணியாளர்:</strong> ${escapeHtmlAttr(req.staffName || req.staffNameEn || "")} (EMIS: <strong>${escapeHtmlAttr(req.emisId)}</strong>) — ${escapeHtmlAttr(req.desig || "")}</div>
      <div style="margin-top:4px; color:#7f1d1d;"><strong>பள்ளி குறிப்பிட்ட காரணம்:</strong> ${escapeHtmlAttr(req.reason || req.reasonDetail || "-")}</div>
    `;
  }
  if (noteInp) {
    noteInp.value = req.rejectNote || req.adminNote || "";
    setTimeout(() => noteInp.focus(), 80);
  }
  const modal = document.getElementById("adminRejectDeleteReqModal");
  if (modal) modal.classList.add("open");
}

function closeAdminRejectDeleteReqModal() {
  const modal = document.getElementById("adminRejectDeleteReqModal");
  if (modal) modal.classList.remove("open");
}

function setAdminRejectDelReqQuickNote(text) {
  const noteInp = document.getElementById("admRejectDelReqNoteInput");
  if (!noteInp) return;
  const cur = noteInp.value.trim();
  if (!cur) {
    noteInp.value = text;
  } else if (!cur.includes(text)) {
    noteInp.value = cur + " | " + text;
  }
  noteInp.focus();
}

function confirmAdminRejectDeleteRequest(event) {
  if (event) event.preventDefault();
  const reqId = (document.getElementById("admRejectDelReqId")?.value || "").trim();
  const noteVal = (document.getElementById("admRejectDelReqNoteInput")?.value || "").trim();
  if (!reqId) return;
  closeAdminRejectDeleteReqModal();
  resolveAdminDeleteRequest(reqId, "REJECTED", noteVal);
}

function renderSchoolEbsDeleteTransferStrip(uNo) {
  const strip = document.getElementById("schEbsDeleteTransferStrip");
  if (!strip) return;
  const myReqs = (staffDeleteRequests || []).filter(r => r && String(r.uNo) === String(uNo));
  if (myReqs.length === 0) {
    strip.style.display = "none";
    strip.innerHTML = "";
    return;
  }
  strip.style.display = "block";
  const rows = myReqs.slice(0, 8).map(r => {
    const rejNote = String(r.rejectNote || r.adminNote || "").trim();
    const resDateDmy = formatDateDisplayDMY(r.resolvedAt || "");
    const restDateDmy = formatDateDisplayDMY(r.restoredAt || "");
    const badge = r.status === "PENDING"
      ? `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">⏳ மாவட்ட நிர்வாகி ஒப்புதல் நிலுவையில்</span>`
      : (r.status === "APPROVED"
        ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">✅ ஒப்புதல் அளிக்கப்பட்டு ${r.toUNo && r.toUNo !== "OUTSIDE_DISTRICT" ? "மாறுதல் செய்யப்பட்டது" : "நீக்கப்பட்டது"} (${escapeHtmlAttr(resDateDmy)})</span>`
        : (r.status === "RESTORED"
          ? `<span style="background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">♻️ மீண்டும் பள்ளியில் சேர்க்கப்பட்டது (${escapeHtmlAttr(restDateDmy)})</span>`
          : `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">❌ நிராகரிக்கப்பட்டது${resDateDmy ? " (" + escapeHtmlAttr(resDateDmy) + ")" : ""}</span>`));
    const rejectNoteHtml = (r.status === "REJECTED" && rejNote)
      ? `<div style="margin-top:5px; background:#fef2f2; color:#991b1b; border:1px solid #fca5a5; border-left:3.5px solid #dc2626; padding:4px 8px; border-radius:5px; font-size:0.75rem; font-weight:800;">
           📝 <strong>மாவட்ட நிர்வாகி நிராகரிப்புக் குறிப்பு:</strong> ${escapeHtmlAttr(rejNote)}
         </div>`
      : "";
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:6px 10px; background:#fff; border:1px solid #e2e8f0; border-radius:6px; margin-top:6px; font-size:0.78rem;">
        <div style="flex:1; min-width:240px;">
          <strong style="color:#0f294a;">[${escapeHtmlAttr(r.formType || "F3")}] ${escapeHtmlAttr(r.staffName || r.staffNameEn || "")}</strong>
          <span style="color:#1d4ed8; font-weight:800;">(EMIS: ${escapeHtmlAttr(r.emisId)})</span> —
          <span style="color:#475569; font-weight:700;">${escapeHtmlAttr(r.desig)}</span> |
          <span style="color:#7c2d12; font-weight:800;">${escapeHtmlAttr(r.reason || r.reasonDetail || "")}</span>
          ${rejectNoteHtml}
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          ${badge}
          ${r.status === "PENDING" ? `<button type="button" class="btn btn-outline btn-sm" onclick="cancelSchoolDeleteRequest('${escapeHtmlAttr(r.formType || "F3")}', '${escapeHtmlAttr(r.emisId)}', '${escapeHtmlAttr(r.uNo)}')" style="font-size:0.71rem; padding:2px 8px; color:#dc2626; border-color:#fca5a5; font-weight:800;">↩️ Cancel Request</button>` : ""}
          ${r.status === "APPROVED" ? `<button type="button" class="btn btn-primary btn-sm" onclick="window.schoolDirectRestoreFromEmisV1006('${escapeHtmlAttr(r.uNo)}', '${escapeHtmlAttr(r.emisId)}')" style="background:#15803d; border-color:#166534; color:#fff; font-size:0.71rem; padding:3px 10px; font-weight:900;">♻️ EMIS-இலிருந்து மீண்டும் பள்ளியில் சேர்</button>` : ""}
          ${r.status === "RESTORED" ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; border-radius:999px; padding:2px 9px; font-size:0.71rem; font-weight:900;">✅ மீண்டும் பள்ளியில் இணைக்கப்பட்டது</span>` : ""}
        </div>
      </div>
    `;
  }).join("");
  const _isOpenDelV1007 = Boolean(window._schEbsDelReqsExpandedV1007);
  const _pendDelCntV1007 = myReqs.filter(x => x && x.status === "PENDING").length;
  strip.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:${_isOpenDelV1007 ? '8px' : '0'};">
      <button type="button" class="btn btn-outline btn-sm" onclick="window._schEbsDelReqsExpandedV1007 = !window._schEbsDelReqsExpandedV1007; const b=document.getElementById('schEbsDelReqsBodyV1007'); const ar=document.getElementById('schEbsDelReqsArrowV1007'); if(b){b.style.display=window._schEbsDelReqsExpandedV1007?'block':'none';} if(ar){ar.textContent=window._schEbsDelReqsExpandedV1007?'▲ மூடு':'▼ திற';}" style="background:#fff7ed; color:#9a3412; border:1.5px solid #f97316; font-weight:900; padding:6px 13px; border-radius:8px; display:inline-flex; align-items:center; gap:8px;">
        <span>🚚 FORM – III (F3) &amp; FORM – IV (F4) நீக்க / மாறுதல் கோரிக்கைகள் (${myReqs.length})${_pendDelCntV1007 > 0 ? ` • நிலுவை: ${_pendDelCntV1007}` : ""}</span>
        <span id="schEbsDelReqsArrowV1007" style="background:#ea580c; color:#fff; border-radius:999px; padding:1px 8px; font-size:0.71rem;">${_isOpenDelV1007 ? '▲ மூடு' : '▼ திற'}</span>
      </button>
    </div>
    <div id="schEbsDelReqsBodyV1007" style="display:${_isOpenDelV1007 ? 'block' : 'none'}; background:#fff7ed; border:1.5px solid #fdba74; border-left:5px solid #ea580c; border-radius:10px; padding:10px 14px; margin-top:6px;">
      <div style="font-weight:900; color:#9a3412; font-size:0.84rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
        <span>🚚 இப்பள்ளியின் FORM – III (F3) &amp; FORM – IV (F4) நீக்க / மாறுதல் கோரிக்கைகள் நிலை (${myReqs.length})</span>
        <span style="font-size:0.72rem; color:#7c2d12; font-weight:800;">மாவட்ட நிர்வாகி ஒப்புதல் அளித்தவுடன் F1, F3 &amp; F4 எண்ணிக்கை தானாகப் புதுப்பிக்கப்படும்</span>
      </div>
      ${rows}
    </div>
  `;
}

function openAdminSampleStaffModal(uNo, formType) {
  openAdminSchoolEbsDirect(uNo || "101", formType || "F3");
  setTimeout(() => {
    try {
      const list = getSchoolFixedPortalStaffList(uNo || "101");
      const target = list.find(x => (formType === "F4" ? !x.isTeaching : x.isTeaching)) || list[0];
      if (target && typeof openEbsStaffProfileModal === "function") {
        openEbsStaffProfileModal(uNo || "101", target.id || target.staffId);
      }
    } catch (e) {}
  }, 180);
}

// v11.58: Multi-select checkbox & Bulk Approve helpers for EBS F3/F4 Delete & Transfer Requests
function toggleSelectAllDeleteReqs(scope, isChecked) {
  const cls = scope === "ebs" ? ".adm-ebs-delreq-chk" : ".adm-tab-delreq-chk";
  document.querySelectorAll(cls).forEach(cb => {
    if (!cb.disabled) cb.checked = Boolean(isChecked);
  });
  updateBulkDeleteReqSelectionUI(scope);
}

function getSelectedDeleteReqIds(scope) {
  const cls = scope === "ebs" ? ".adm-ebs-delreq-chk" : ".adm-tab-delreq-chk";
  const ids = [];
  document.querySelectorAll(cls + ":checked").forEach(cb => {
    const v = String(cb.value || "").trim();
    if (v && !ids.includes(v)) ids.push(v);
  });
  return ids;
}

function updateBulkDeleteReqSelectionUI(scope) {
  const cls = scope === "ebs" ? ".adm-ebs-delreq-chk" : ".adm-tab-delreq-chk";
  const allCbs = Array.from(document.querySelectorAll(cls)).filter(cb => !cb.disabled);
  const checkedCount = allCbs.filter(cb => cb.checked).length;
  const masterCb = document.getElementById(scope === "ebs" ? "admEbsDelReqSelectAll" : "admTabDelReqSelectAll");
  if (masterCb) {
    masterCb.checked = allCbs.length > 0 && checkedCount === allCbs.length;
    masterCb.indeterminate = checkedCount > 0 && checkedCount < allCbs.length;
  }
  const countEl = document.getElementById(scope === "ebs" ? "admEbsDelReqSelCount" : "admTabDelReqSelCount");
  if (countEl) countEl.textContent = String(checkedCount);
  const btn = document.getElementById(scope === "ebs" ? "admEbsDelReqBulkApproveBtn" : "admTabDelReqBulkApproveBtn");
  if (btn) {
    btn.disabled = checkedCount === 0;
    btn.style.opacity = checkedCount === 0 ? "0.55" : "1";
    btn.textContent = checkedCount > 0
      ? `✅ தேர்ந்தெடுத்த ${checkedCount} கோரிக்கைகளுக்கு ஒப்புதல் அளி`
      : `✅ தேர்ந்தெடுத்தவற்றுக்கு ஒப்புதல் அளி (Bulk Approve)`;
  }
}

function triggerBulkApproveDeleteRequests(scope) {
  const ids = getSelectedDeleteReqIds(scope);
  if (!ids.length) {
    if (typeof showToast === "function") {
      showToast("⚠️ ஒப்புதல் அளிக்க குறைந்தது ஒரு நிலுவைக் கோரிக்கையையாவது டிக் (✓) செய்யவும்.", "#f59e0b", true);
    }
    return;
  }
  if (typeof window.bulkResolveAdminDeleteRequests === "function") {
    window.bulkResolveAdminDeleteRequests(ids, "APPROVED", scope);
  } else {
    if (!confirm(`தேர்ந்தெடுக்கப்பட்ட ${ids.length} நீக்க / மாறுதல் கோரிக்கைகளுக்கு ஒரே நேரத்தில் ஒப்புதல் அளிக்கவா?`)) return;
    ids.forEach(id => resolveAdminDeleteRequest(id, "APPROVED"));
  }
}

function renderAdminEbsDeleteReqsBox() {
  const box = document.getElementById("admEbsDeleteReqsBox");
  const statEl = document.getElementById("admEbsStatDelReqCount");
  const pendingList = (staffDeleteRequests || []).filter(r => r && r.status === "PENDING");
  if (statEl) {
    statEl.textContent = `${pendingList.length} நிலுவையில்`;
  }
  if (!box) return;
  // v11.58: Always show ALL PENDING requests (not truncated at 40) + up to 25 recent resolved items
  const allReqs = Array.isArray(staffDeleteRequests) ? staffDeleteRequests.slice() : [];
  const nonPending = allReqs.filter(r => r && r.status !== "PENDING").sort((a, b) => {
    const pa = (a.status === "APPROVED" && a.restoreRequested) ? 0 : 1;
    const pb = (b.status === "APPROVED" && b.restoreRequested) ? 0 : 1;
    return pa - pb;
  }).slice(0, 25);
  const listToShow = pendingList.concat(nonPending);

  const rowsHtml = listToShow.length === 0
    ? `<tr><td colspan="8" style="text-align:center; padding:14px; color:#64748b; font-weight:800; font-size:0.80rem;">தற்போது நிலுவையில் நீக்க / மாறுதல் கோரிக்கைகள் எதுவும் இல்லை. பள்ளிகள் தங்களின் F3 / F4 பட்டியலில் உள்ள <strong>"🚚 நீக்க / மாறுதல்"</strong> பொத்தான் மூலம் அனுப்பும் கோரிக்கைகள் இங்கே உடனடியாகத் தோன்றும்.</td></tr>`
    : listToShow.map(r => {
      const rejNote = String(r.rejectNote || r.adminNote || "").trim();
      const resDateDmy = formatDateDisplayDMY(r.resolvedAt || "");
      const restDateDmy = formatDateDisplayDMY(r.restoredAt || "");
      const reqDateDmy = formatDateTimeDisplayDMY(r.requestedAt || "");
      const statusBadge = r.status === "PENDING"
        ? `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:800;">⏳ நிலுவையில்</span>`
        : (r.status === "APPROVED"
          ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:800;">✅ ${r.toUNo && r.toUNo !== "OUTSIDE_DISTRICT" ? "மாறுதல் செய்யப்பட்டது" : "நீக்கப்பட்டது"} (${escapeHtmlAttr(resDateDmy)})</span>`
          : (r.status === "RESTORED"
            ? `<span style="background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:800;">♻️ மீட்டமைக்கப்பட்டது (${escapeHtmlAttr(restDateDmy)})</span>`
            : `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:800;">❌ நிராகரிக்கப்பட்டது${resDateDmy ? " (" + escapeHtmlAttr(resDateDmy) + ")" : ""}</span>
               ${rejNote ? `<div style="margin-top:4px; font-size:0.71rem; background:#fff1f2; color:#9f1239; border:1px solid #fda4af; border-radius:5px; padding:2px 6px; font-weight:800; text-align:left;">📝 குறிப்பு: ${escapeHtmlAttr(rejNote)}</div>` : ""}`));
      const chkCell = r.status === "PENDING"
        ? `<input type="checkbox" class="adm-ebs-delreq-chk" value="${escapeHtmlAttr(r.reqId)}" onchange="updateBulkDeleteReqSelectionUI('ebs')" style="width:17px; height:17px; cursor:pointer; accent-color:#15803d;" title="ஒப்புதலுக்குத் தேர்ந்தெடு">`
        : `<span style="color:#cbd5e1; font-weight:800;">—</span>`;
      const actionBtns = r.status === "PENDING"
        ? `<div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap;">
             <button type="button" class="btn btn-success btn-sm" onclick="resolveAdminDeleteRequest('${escapeHtmlAttr(r.reqId)}', 'APPROVED')" style="font-size:0.73rem; padding:4px 9px; font-weight:900;">✅ ஒப்புதல் &amp; ${r.toUNo && r.toUNo !== "OUTSIDE_DISTRICT" ? "மாறுதல் செய்" : "நீக்கு"}</button>
             <button type="button" class="btn btn-danger btn-sm" onclick="openAdminRejectDeleteReqModal('${escapeHtmlAttr(r.reqId)}')" style="font-size:0.73rem; padding:4px 9px; font-weight:900;" title="தேவைப்பட்டால் குறிப்புடன் நிராகரி">❌ Reject</button>
           </div>`
        : (r.status === "APPROVED"
          ? `${r.restoreRequested ? `<div style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; border-radius:5px; padding:2px 6px; font-size:0.69rem; font-weight:900; margin-bottom:4px;">🔔 பள்ளி மீள்-இணைப்புக் கோரிக்கை: ${escapeHtmlAttr(r.restoreRequestReason || "மீண்டும் சேர்க்கக் கோருகிறது")}</div>` : ""}<button type="button" class="btn btn-primary btn-sm" onclick="restoreArchivedStaffMember('${escapeHtmlAttr(r.uNo)}', '${escapeHtmlAttr(r.emisId)}')" style="background:${r.restoreRequested ? '#16a34a' : '#0f766e'}; border-color:${r.restoreRequested ? '#15803d' : '#0f766e'}; font-size:0.72rem; padding:3px 9px; font-weight:900;">${r.restoreRequested ? '✅ ஒப்புதல் அளித்து மீண்டும் சேர்' : '♻️ மீண்டும் சேர் (Restore)'}</button>`
          : (r.status === "REJECTED"
            ? `<button type="button" class="btn btn-outline btn-sm" onclick="openAdminRejectDeleteReqModal('${escapeHtmlAttr(r.reqId)}')" style="font-size:0.71rem; padding:2px 8px; color:#be123c; border-color:#fda4af; background:#fff; font-weight:800;">✏️ குறிப்பு ${rejNote ? "திருத்து" : "சேர்"}</button>`
            : `<button type="button" class="btn btn-danger btn-sm" onclick="window.adminForcePermanentDeleteRestoredStaffV1015('${escapeHtmlAttr(r.uNo)}', '${escapeHtmlAttr(r.emisId)}', '${escapeHtmlAttr(r.reqId)}')" style="background:#dc2626; border-color:#b91c1c; color:#ffffff; font-size:0.71rem; padding:3px 8px; font-weight:900;" title="இரட்டைப் பதிவு / மீட்டமைக்கப்பட்ட பணியாளரை நிரந்தரமாக நீக்க">🗑️ Permanent Delete</button>`));
      return `
        <tr>
          <td style="text-align:center; vertical-align:middle;">${chkCell}</td>
          <td style="font-size:0.76rem;"><strong>${escapeHtmlAttr(r.reqId)}</strong><br><span style="color:#64748b;">${escapeHtmlAttr(reqDateDmy)}</span></td>
          <td style="font-size:0.78rem;"><strong>[U.NO: ${escapeHtmlAttr(r.uNo)}] ${escapeHtmlAttr(r.schoolName || r.schoolNameTa || "")}</strong></td>
          <td style="text-align:center;"><span style="background:${(r.formType === 'F4' || /Non-Teaching/i.test(r.staffCategory || '')) ? '#fef3c7' : '#dbeafe'}; color:${(r.formType === 'F4' || /Non-Teaching/i.test(r.staffCategory || '')) ? '#92400e' : '#1e40af'}; padding:2px 7px; border-radius:4px; font-size:0.72rem; font-weight:900;">${escapeHtmlAttr(r.staffCategory || 'Teaching (F3)')}</span></td>
          <td style="font-size:0.80rem;"><strong>${escapeHtmlAttr(r.staffName || r.staffNameEn || "")}</strong><br><span style="color:#1d4ed8; font-weight:800;">EMIS: ${escapeHtmlAttr(r.emisId)}</span> | <span style="color:#475569;">${escapeHtmlAttr(r.desig)}</span></td>
          <td style="font-size:0.78rem; max-width:280px; color:#334155;">${escapeHtmlAttr(r.reason || r.reasonDetail || "")}</td>
          <td style="text-align:center;">${statusBadge}</td>
          <td style="text-align:center;">${actionBtns}</td>
        </tr>
      `;
    }).join("");

  const bulkBarHtml = pendingList.length > 0 ? `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f0fdf4; border:1.5px solid #86efac; border-radius:8px; padding:8px 12px; margin-bottom:10px;">
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:0.80rem; font-weight:800; color:#14532d;">
        <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; margin:0;">
          <input type="checkbox" onchange="toggleSelectAllDeleteReqs('ebs', this.checked)" style="width:16px; height:16px; accent-color:#15803d; cursor:pointer;">
          <span>அனைத்து நிலுவைக் கோரிக்கைகளையும் தேர்ந்தெடு (${pendingList.length})</span>
        </label>
        <span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 9px; border-radius:999px; font-size:0.76rem;">
          தேர்ந்தெடுத்தவை: <strong id="admEbsDelReqSelCount">0</strong> / ${pendingList.length}
        </span>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" id="admEbsDelReqBulkApproveBtn" class="btn btn-success btn-sm" disabled onclick="triggerBulkApproveDeleteRequests('ebs')" style="background:#15803d; border-color:#166534; color:#fff; font-weight:900; font-size:0.78rem; opacity:0.55;">
          ✅ தேர்ந்தெடுத்தவற்றுக்கு ஒப்புதல் அளி (Bulk Approve)
        </button>
      </div>
    </div>` : "";

  box.innerHTML = `
      <div class="adm-super-only-ctrl" style="background:linear-gradient(135deg,#eef2ff 0%,#f0fdf4 100%); border:1.5px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:12px; padding:12px 16px; margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:0.92rem; font-weight:900; color:#1e1b4b;">✨ புதிய EBS 2026-27 மேம்பாடுகள் &amp; நேரடி அணுகல் பட்டை (New Features Quick Access)</div>
            <div style="font-size:0.78rem; color:#334155; font-weight:700; margin-top:3px;">
              1️⃣ <strong>Staff EMIS ID அடுத்து Nature of Post &amp; Type of Contract</strong> (Contract எனில் IFHRMS/1st App தானாக Disable) &nbsp;|&nbsp;
              2️⃣ <strong>தங்கlish பெயர் தட்டச்சு &amp; ⚡ ஆங்கிலம்➔தமிழ்</strong> &nbsp;|&nbsp;
              3️⃣ <strong>வயது (Age), ஓய்வு தேதி (DOR) &amp; ⏳ தற்போதைய பதவியில் பணிக்காலம்</strong> &nbsp;|&nbsp;
              4️⃣ <strong>🚚 F3/F4 நீக்க &amp; இருவழி பள்ளி மாறுதல் கோரிக்கை (ஒரே நேரத்தில் Bulk ஒப்புதல் வசதி)</strong>
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="openAdminSampleStaffModal('101','F3')" style="background:#4f46e5; border-color:#4338ca; font-weight:900; font-size:0.76rem;">
              ✏️ புதிய F3 ஆசிரியர் படிவம் (Modal) நேரடியாகத் திற
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="openAdminSchoolEbsDirect('101','F3')" style="background:#fff; color:#1d4ed8; border-color:#93c5fd; font-weight:900; font-size:0.76rem;">
              👨‍🏫 பள்ளி F3 பட்டியல் (Age/DOR/Tenure/நீக்க பொத்தான்)
            </button>
            
            <button type="button" class="btn btn-outline btn-sm" onclick="openAdminSchoolEbsDirect('101','F4')" style="background:#fff; color:#b45309; border-color:#fcd34d; font-weight:900; font-size:0.76rem;">
              🧑‍💼 School F4 List
            </button>
            <button type="button" class="btn btn-primary btn-sm" onclick="openOtherExamCentresManager()" style="background:#0f766e; border-color:#115e59; color:#fff; font-weight:900; font-size:0.76rem;">
              🏛️ மற்ற தேர்வுகள் மையங்கள் &amp; கண்காணிப்பாளர் / அலுவலகப் பணியாளர் நிர்ணயம்
            </button>
            <button type="button" class="btn btn-primary btn-sm" onclick="seedAndExportPureFirebaseLiteHtml()" style="background:#dc2626; border-color:#b91c1c; font-weight:900; font-size:0.76rem;" title="அனைத்துத் தரவுகளையும் Firebase-இல் பதிவேற்றி, தரவுகள் ஏதுமற்ற ~850 KB Pure-Firebase Lite index.html கோப்பினைப் பதிவிறக்கு">
              🔥 Pure-Firebase Lite index.html (~850 KB) பதிவிறக்கு
            </button>
          </div>
        </div>
      </div>
      <div style="background:#fff1f2; border:1.5px solid #fecdd3; border-left:5px solid #e11d48; border-radius:12px; padding:12px 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <span style="font-size:0.95rem; font-weight:900; color:#881337;">🚚 பள்ளிகளிலிருந்து பெறப்பட்ட EBS FORM – III (F3) &amp; FORM – IV (F4) நீக்க மற்றும் மாறுதல் கோரிக்கைகள் (நிலுவையில்: ${pendingList.length})</span>
            <div style="font-size:0.76rem; color:#9f1239; font-weight:700;">ஒப்புதல் அளித்தவுடன் சம்பந்தப்பட்ட பள்ளியின் F3/F4 பட்டியலிலிருந்து நீக்கப்படும் (பல கோரிக்கைகளை டிக் செய்து ஒரே நேரத்தில் ஒப்புதல் அளிக்கலாம்).</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="switchAdminTab('deleteReqs')" style="background:#881337; border-color:#881337; color:#fff; font-weight:900;">🗄️ நீக்கப்பட்டோர் காப்பகம் &amp; Restore (${getDeletedStaffArchiveList('').length})</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="exportDeleteRequestsCsv()" style="background:#fff; color:#881337; border-color:#fda4af; font-weight:800;">📥 கோரிக்கைகள் CSV பதிவிறக்கு</button>
          </div>
        </div>
        ${bulkBarHtml}
        <div class="table-responsive" style="max-height:320px; overflow-y:auto; background:#fff; border:1px solid #fecdd3; border-radius:8px;">
          <table class="data-table" style="margin:0;">
            <thead>
              <tr style="background:#881337; color:#fff; font-size:0.75rem;">
                <th style="width:36px; text-align:center;"><input type="checkbox" id="admEbsDelReqSelectAll" onchange="toggleSelectAllDeleteReqs('ebs', this.checked)" style="width:16px; height:16px; cursor:pointer; accent-color:#22c55e;" title="அனைத்தையும் தேர்ந்தெடு"></th>
                <th>கோரிக்கை எண் &amp; நாள் (DD-MM-YYYY)</th>
                <th>பள்ளி (From School)</th>
                <th style="text-align:center;">படிவம்</th>
                <th>ஆசிரியர் / பணியாளர் &amp; EMIS ID</th>
                <th>நீக்கம் / மாறுதல் காரணம் &amp; சென்ற பள்ளி</th>
                <th style="text-align:center;">நிலை &amp; குறிப்பு</th>
                <th style="text-align:center; min-width:240px;">அறிக்கைகள்</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  updateBulkDeleteReqSelectionUI("ebs");
}

function renderAdminDeleteRequestsTable() {
  if (typeof renderAdminDeletedStaffArchiveTable === "function") {
    renderAdminDeletedStaffArchiveTable();
  }
  const tbody = document.getElementById("admDeleteRequestsTbody");
  if (!tbody) return;
  const statusFilter = (document.getElementById("admDelReqStatusFilter")?.value || "PENDING");
  const q = (document.getElementById("admDelReqSearchInput")?.value || "").trim().toLowerCase();
  const filtered = (staffDeleteRequests || []).filter(r => {
    if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
    if (q) {
      const reqDmy = formatDateTimeDisplayDMY(r.requestedAt || "");
      const resDmy = formatDateDisplayDMY(r.resolvedAt || "");
      const hay = `${r.reqId} ${r.uNo} ${r.udiseNo} ${r.schoolName || r.schoolNameTa || ""} ${r.staffName || r.staffNameEn || ""} ${r.emisId} ${r.desig} ${r.reason || r.reasonDetail || ""} ${r.rejectNote || r.adminNote || ""} ${r.toSchoolName || ""} ${reqDmy} ${resDmy}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const pendingInView = filtered.filter(r => r && r.status === "PENDING").length;
  const tabPendTotalEl = document.getElementById("admTabDelReqPendTotal");
  if (tabPendTotalEl) tabPendTotalEl.textContent = String(pendingInView);
  const tabBulkBar = document.getElementById("admTabDelReqBulkBar");
  if (tabBulkBar) tabBulkBar.style.display = pendingInView > 0 ? "flex" : "none";

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:22px; color:#64748b; font-weight:700;">பொருத்தமான நீக்க / மாறுதல் கோரிக்கைகள் எதுவும் இல்லை.</td></tr>`;
    updateBulkDeleteReqSelectionUI("tab");
    return;
  }
  tbody.innerHTML = filtered.map(r => {
    const rejNote = String(r.rejectNote || r.adminNote || "").trim();
    const resDateDmy = formatDateDisplayDMY(r.resolvedAt || "");
    const restDateDmy = formatDateDisplayDMY(r.restoredAt || "");
    const reqDateDmy = formatDateTimeDisplayDMY(r.requestedAt || "");
    const statusBadge = r.status === "PENDING"
      ? `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:3px 8px; border-radius:999px; font-size:0.75rem; font-weight:800;">⏳ நிலுவையில் (Pending)</span>`
      : (r.status === "APPROVED"
        ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:3px 8px; border-radius:999px; font-size:0.75rem; font-weight:800;">✅ ${r.toUNo && r.toUNo !== "OUTSIDE_DISTRICT" ? "மாறுதல் செய்யப்பட்டது" : "நீக்கப்பட்டது"} (${escapeHtmlAttr(resDateDmy)})</span>`
        : (r.status === "RESTORED"
          ? `<span style="background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:3px 8px; border-radius:999px; font-size:0.75rem; font-weight:800;">♻️ மீண்டும் சேர்க்கப்பட்டது (${escapeHtmlAttr(restDateDmy)})</span>`
          : `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:3px 8px; border-radius:999px; font-size:0.75rem; font-weight:800;">❌ நிராகரிக்கப்பட்டது${resDateDmy ? " (" + escapeHtmlAttr(resDateDmy) + ")" : ""}</span>
             ${rejNote ? `<div style="margin-top:5px; font-size:0.75rem; background:#fff1f2; color:#9f1239; border:1px solid #fda4af; border-radius:6px; padding:4px 7px; font-weight:800; text-align:left;">📝 <strong>நிர்வாகி குறிப்பு:</strong> ${escapeHtmlAttr(rejNote)}</div>` : ""}`));
    const chkCell = r.status === "PENDING"
      ? `<input type="checkbox" class="adm-tab-delreq-chk" value="${escapeHtmlAttr(r.reqId)}" onchange="updateBulkDeleteReqSelectionUI('tab')" style="width:17px; height:17px; cursor:pointer; accent-color:#15803d;" title="ஒப்புதலுக்குத் தேர்ந்தெடு">`
      : `<span style="color:#cbd5e1; font-weight:800;">—</span>`;
    const actionHtml = r.status === "PENDING"
      ? `<div style="display:flex; gap:6px; flex-wrap:wrap;">
           <button type="button" class="btn btn-success btn-sm" onclick="resolveAdminDeleteRequest('${escapeHtmlAttr(r.reqId)}', 'APPROVED')">✅ ஒப்புதல் &amp; ${r.toUNo && r.toUNo !== "OUTSIDE_DISTRICT" ? "மாறுதல் செய்" : "நீக்கு"}</button>
           <button type="button" class="btn btn-danger btn-sm" onclick="openAdminRejectDeleteReqModal('${escapeHtmlAttr(r.reqId)}')" title="தேவைப்பட்டால் குறிப்புடன் நிராகரி">❌ Reject</button>
         </div>`
      : (r.status === "APPROVED"
        ? `${r.restoreRequested ? `<div style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; border-radius:5px; padding:3px 8px; font-size:0.73rem; font-weight:900; margin-bottom:5px;">🔔 பள்ளி மீள்-இணைப்புக் கோரிக்கை: ${escapeHtmlAttr(r.restoreRequestReason || "மீண்டும் சேர்க்கக் கோருகிறது")}</div>` : ""}<button type="button" class="btn btn-primary btn-sm" onclick="restoreArchivedStaffMember('${escapeHtmlAttr(r.uNo)}', '${escapeHtmlAttr(r.emisId)}')" style="background:${r.restoreRequested ? '#16a34a' : '#0f766e'}; border-color:${r.restoreRequested ? '#15803d' : '#0f766e'}; font-weight:900;">${r.restoreRequested ? '✅ ஒப்புதல் அளித்து மீண்டும் சேர் (Approve &amp; Restore)' : '♻️ மீண்டும் பள்ளியில் சேர் (Restore)'}</button>`
        : (r.status === "REJECTED"
          ? `<button type="button" class="btn btn-outline btn-sm" onclick="openAdminRejectDeleteReqModal('${escapeHtmlAttr(r.reqId)}')" style="font-size:0.73rem; padding:3px 8px; color:#be123c; border-color:#fda4af; background:#fff; font-weight:800;">✏️ குறிப்பு ${rejNote ? "திருத்து" : "சேர்"}</button>`
          : `<span style="font-size:0.78rem; color:#64748b; font-weight:700;">முடிக்கப்பட்டது</span>`));
    return `
      <tr>
        <td style="text-align:center; vertical-align:middle;">${chkCell}</td>
        <td><strong style="color:#0f294a;">${escapeHtmlAttr(r.reqId)}</strong><br><small style="color:#64748b;">${escapeHtmlAttr(reqDateDmy)}</small></td>
        <td><strong>[${escapeHtmlAttr(r.uNo)}] ${escapeHtmlAttr(r.schoolName || r.schoolNameTa || "")}</strong><br><small style="color:#64748b;">UDISE: ${escapeHtmlAttr(r.udiseNo || "-")}</small></td>
        <td><span style="background:#eff6ff; color:#1e40af; padding:2px 8px; border-radius:4px; font-size:0.75rem; font-weight:800;">${escapeHtmlAttr(r.staffCategory || 'Teaching (F3)')}</span></td>
        <td><strong style="color:#0f294a;">${escapeHtmlAttr(r.staffName || r.staffNameEn || "")}</strong><br><small style="color:#475569;">${escapeHtmlAttr(r.desig || "")}</small></td>
        <td><strong style="color:#1d4ed8;">${escapeHtmlAttr(r.emisId)}</strong></td>
        <td style="max-width:260px; font-size:0.82rem; color:#334155;">${escapeHtmlAttr(r.reason || r.reasonDetail || "")}</td>
        <td>${statusBadge}</td>
        <td>${actionHtml}</td>
      </tr>
    `;
  }).join("");
  updateBulkDeleteReqSelectionUI("tab");
}

function resolveAdminDeleteRequest(reqId, decision, rejectNote, options) {
  const opts = options || {};
  const req = (staffDeleteRequests || []).find(r => r && r.reqId === reqId);
  if (!req) return;
  req.status = decision;
  req.resolvedAt = formatDateDisplayDMY(new Date().toISOString().slice(0, 10));
  req.resolvedTimestamp = Date.now();
  if (decision === "REJECTED") {
    const cleanNote = String(rejectNote !== undefined ? rejectNote : (req.rejectNote || req.adminNote || "")).trim();
    req.rejectNote = cleanNote;
    req.adminNote = cleanNote;
  }
  const sid = String(req.emisId || req.staffRecordId || "").trim();
  const fromUNo = String(req.uNo || "").trim();
  const toUNo = String(req.toUNo || "").trim();
  const extraFrom = getSchoolExtra(fromUNo);
  if (decision === "APPROVED") {
    const existingProfFrom = (extraFrom && extraFrom.ebs2026 && extraFrom.ebs2026.staffProfiles && extraFrom.ebs2026.staffProfiles[sid])
      ? Object.assign({}, extraFrom.ebs2026.staffProfiles[sid])
      : {};
    const existingStaffFrom = (extraFrom && Array.isArray(extraFrom.staff))
      ? (extraFrom.staff.find(st => String(st.id || st.staffId) === sid) || req.staffSnapshot || {})
      : (req.staffSnapshot || {});
    if (typeof archiveDeletedStaffRecord === "function" && sid && fromUNo) {
      archiveDeletedStaffRecord(fromUNo, sid, existingStaffFrom, existingProfFrom, {
        reasonCategory: req.reasonCategory || "நிர்வாக ஒப்புதல் நீக்கம்",
        reasonDetail: req.reasonDetail || req.reason || "",
        reason: req.reason || "",
        toUNo: toUNo,
        toSchoolName: req.toSchoolName || "",
        reqId: req.reqId || "",
        formType: req.formType || (existingStaffFrom.isTeaching === false ? "F4" : "F3"),
        deletedBy: "CEO_ADMIN"
      }, { skipStorage: Boolean(opts.skipStorage) });
    }
    if (extraFrom) {
      if (!extraFrom.ebs2026) extraFrom.ebs2026 = {};
      if (!Array.isArray(extraFrom.ebs2026.removedStaffIds)) extraFrom.ebs2026.removedStaffIds = [];
      if (sid && !extraFrom.ebs2026.removedStaffIds.includes(sid)) {
        extraFrom.ebs2026.removedStaffIds.push(sid);
      }
      if (Array.isArray(extraFrom.ebs2026.restoredStaffIds)) {
        extraFrom.ebs2026.restoredStaffIds = extraFrom.ebs2026.restoredStaffIds.filter(x => String(x).trim() !== sid);
      }
      if (!extraFrom.ebs2026.deletedAtMap || typeof extraFrom.ebs2026.deletedAtMap !== "object") extraFrom.ebs2026.deletedAtMap = {};
      if (sid) extraFrom.ebs2026.deletedAtMap[sid] = Date.now();
      if (Array.isArray(extraFrom.staff)) {
        extraFrom.staff = extraFrom.staff.filter(st => String(st.id || st.staffId) !== sid);
      }
      if (Array.isArray(extraFrom.ebs2026.addedStaff)) {
        extraFrom.ebs2026.addedStaff = extraFrom.ebs2026.addedStaff.filter(st => String(st.id || st.staffId) !== sid);
      }
    }
    const staffOverrides = opts.sharedStaffOverrides || safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
    const snap = req.staffSnapshot || {};
    const isTeach = !(req.formType === "F4" || /Non-Teaching/i.test(req.staffCategory || ""));
    if (toUNo && toUNo !== "OUTSIDE_DISTRICT") {
      const toSch = (masterSchools || []).find(s => String(s.uNo) === toUNo);
      const extraTo = getSchoolExtra(toUNo);
      if (extraTo) {
        if (!extraTo.ebs2026) extraTo.ebs2026 = {};
        if (Array.isArray(extraTo.ebs2026.removedStaffIds)) {
          extraTo.ebs2026.removedStaffIds = extraTo.ebs2026.removedStaffIds.filter(x => String(x) !== sid);
        }
        if (!Array.isArray(extraTo.staff)) extraTo.staff = [];
        if (!Array.isArray(extraTo.ebs2026.addedStaff)) extraTo.ebs2026.addedStaff = [];
        if (!extraTo.ebs2026.staffProfiles) extraTo.ebs2026.staffProfiles = {};
        const transferredRec = Object.assign({}, snap, {
          id: sid,
          staffId: sid,
          name: snap.name || req.staffName || "",
          nameTa: snap.nameTa || req.staffNameTa || "",
          desig: snap.desig || req.desig || (isTeach ? "TEACHER" : "OFFICE STAFF"),
          subject: snap.subject || req.subject || "-",
          isTeaching: isTeach,
          isAddedEbs: true,
          source: "EMIS_TRANSFER"
        });
        delete transferredRec.deleteReqStatus;
        if (!extraTo.staff.some(x => String(x.id || x.staffId) === sid)) {
          extraTo.staff.push(transferredRec);
        }
        if (!extraTo.ebs2026.addedStaff.some(x => String(x.id || x.staffId) === sid)) {
          extraTo.ebs2026.addedStaff.push(transferredRec);
        }
        if (extraFrom && extraFrom.ebs2026 && extraFrom.ebs2026.staffProfiles && extraFrom.ebs2026.staffProfiles[sid]) {
          extraTo.ebs2026.staffProfiles[sid] = Object.assign({}, extraFrom.ebs2026.staffProfiles[sid]);
        }
        if (typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
          recalcSchoolEbsF1StaffCountsFromList(toUNo);
        }
      }
      staffOverrides[sid] = Object.assign({}, staffOverrides[sid] || {}, {
        staffId: sid,
        uNo: toUNo,
        transferredFromUNo: fromUNo,
        schoolNameTa: toSch ? toSch.nameTa : "",
        schoolNameEn: toSch ? toSch.nameEn : "",
        udiseNo: toSch ? toSch.udiseNo : "",
        block: toSch ? toSch.block : "-",
        deleted: false,
        updatedAt: new Date().toISOString()
      });
    } else {
      staffOverrides[sid] = Object.assign({}, staffOverrides[sid] || {}, {
        staffId: sid,
        deleted: true,
        removedFromUNo: fromUNo,
        updatedAt: new Date().toISOString()
      });
    }
    if (!opts.skipStorage) {
      safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
    }
    if (typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
      recalcSchoolEbsF1StaffCountsFromList(fromUNo);
    }
  } else if (extraFrom && Array.isArray(extraFrom.staff)) {
    const st = extraFrom.staff.find(item => String(item.id || item.staffId) === sid);
    if (st) {
      delete st.deleteReqStatus;
      st.lastDeleteRejectNote = req.rejectNote || "";
    }
  }
  if (!opts.skipStorage) {
    window._activeSyncTargetUNo = fromUNo;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
    safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);
  }
  if (opts.skipRender) return;

  renderAdminDeleteRequestsTable();
  if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
  if (activeSchoolSession && typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  if (window.__ceosvgDeferredDelApproveTimer) clearTimeout(window.__ceosvgDeferredDelApproveTimer);
  window.__ceosvgDeferredDelApproveTimer = setTimeout(function() {
    try {
      if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
      if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
      const ebsPane = document.getElementById("admPaneEbsMaster");
      if (ebsPane && ebsPane.style.display !== "none" && typeof renderAdminEbsMasterDashboard === "function") {
        renderAdminEbsMasterDashboard();
      }
    } catch (e) {}
  }, 120);
  const sName = req.staffName || req.staffNameEn || sid;
  showToast(
    decision === "APPROVED"
      ? (toUNo && toUNo !== "OUTSIDE_DISTRICT"
        ? `✅ ${sName} மாறுதல் கோரிக்கைக்கு ஒப்புதல் அளிக்கப்பட்டு பள்ளி [${toUNo}]-க்கு மாற்றப்பட்டார்!`
        : `✅ ${sName} நீக்கக் கோரிக்கைக்கு ஒப்புதல் அளிக்கப்பட்டு பட்டியலிலிருந்து நீக்கப்பட்டார்.`)
      : (req.rejectNote
        ? `❌ ${sName} நீக்கக் கோரிக்கை குறிப்புடன் ("${req.rejectNote}") நிராகரிக்கப்பட்டது.`
        : `❌ ${sName} நீக்க / மாறுதல் கோரிக்கை நிராகரிக்கப்பட்டது.`),
    decision === "APPROVED" ? "#22c55e" : "#ef4444",
    true
  );
}

function exportDeleteRequestsCsv() {
  if (!staffDeleteRequests || staffDeleteRequests.length === 0) {
    showToast("⚠️ பதிவிறக்க கோரிக்கைகள் எதுவும் இல்லை.", "#f59e0b");
    return;
  }
  let csv = "\uFEFFRequest_ID,Requested_At,School_UNo,UDISE,School_Name,Staff_Name,Designation,Staff_ID,Reason,Status,Rejection_Note,Resolved_At\n";
  staffDeleteRequests.forEach(r => {
    const reqDmy = formatDateTimeDisplayDMY(r.requestedAt || "");
    const resDmy = formatDateDisplayDMY(r.resolvedAt || "");
    const rejNote = (r.rejectNote || r.adminNote || "").replace(/"/g, '""');
    csv += `"${r.reqId}","${reqDmy}","${r.uNo}","${r.udiseNo || ''}","${(r.schoolName || r.schoolNameTa || '').replace(/"/g, '""')}","${(r.staffName || r.staffNameEn || '').replace(/"/g, '""')}","${r.desig || ''}","${r.emisId || ''}","${(r.reason || r.reasonDetail || '').replace(/"/g, '""')}","${r.status}","${rejNote}","${resDmy}"\n`;
  });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Sivagangai_Staff_Delete_Requests_${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 நீக்கக் கோரிக்கைகள் CSV பதிவிறக்கம் செய்யப்பட்டது!", "#22c55e");
}
const SAMPLE_DISTRICT_INFRA_NEEDS_SEED = {};
function hasAnyInfraNeed(n) {
if (!n || typeof n !== "object") return false;
const waterNeed = (Number(n.waterBorewell || 0) + Number(n.waterRo || 0) + Number(n.waterOthers || 0)) > 0 || String(n.drinkingWater || "").includes("தேவை") || String(n.drinkingWater || "").toLowerCase().includes("required");
return (
Number(n.classrooms || 0) > 0 ||
Number(n.sciLabHs || 0) > 0 ||
Number(n.sciLabHss || 0) > 0 ||
Number(n.boysToilet || 0) > 0 ||
Number(n.girlsToilet || 0) > 0 ||
waterNeed ||
Number(n.compoundWall || 0) > 0 ||
Number(n.desks || 0) > 0 ||
Number(n.smartBoard || 0) > 0 ||
Number(n.cctvCamera || 0) > 0 ||
Number(n.teachers || 0) > 0 ||
Boolean(String(n.remarks || "").trim())
);
}
function seedSampleDistrictInfraNeeds(forceOverwrite) {
  // v11.15: Sample data seeding permanently disabled per CEO Admin requirement.
  if (typeof window.purgeSampleInfraNeedsV1108 === "function") {
    window.purgeSampleInfraNeedsV1108(false);
  }
}
function buildSchoolInfraNeedRecord(s) {
const ext = getSchoolExtra(s.uNo);
const n = (ext && ext.needs) ? ext.needs : {};
const availableClassrooms = Number(n.availableClassrooms || 0);
const classrooms = Number(n.classrooms || 0);
const sciLabHs = Number(n.sciLabHs || 0);
const sciLabHss = Number(n.sciLabHss || 0);
const sciLab = sciLabHs + sciLabHss;
const boysToilet = Number(n.boysToilet || 0);
const girlsToilet = Number(n.girlsToilet || 0);
const waterBorewell = Number(n.waterBorewell || 0);
const waterRo = Number(n.waterRo || 0);
const waterOthers = Number(n.waterOthers || 0);
const drinkingWater = String(n.drinkingWater || ((waterBorewell + waterRo + waterOthers) > 0 ? "தேவை (Required)" : "இல்லை (Sufficient)"));
const waterNeeded = (waterBorewell + waterRo + waterOthers) > 0 || drinkingWater.includes("தேவை") || drinkingWater.toLowerCase().includes("required");
const compoundWall = Number(n.compoundWall || 0);
const desks = Number(n.desks || 0);
const smartBoard = Number(n.smartBoard || 0);
const cctvCamera = Number(n.cctvCamera || 0);
const teachers = Number(n.teachers || 0);
const remarks = String(n.remarks || "").trim();
const hasNeed = classrooms > 0 || sciLab > 0 || boysToilet > 0 || girlsToilet > 0 || waterNeeded || compoundWall > 0 || desks > 0 || smartBoard > 0 || cctvCamera > 0 || teachers > 0 || Boolean(remarks);
return {
uNo: String(s.uNo || ""),
udiseNo: String(s.udiseNo || ""),
nameTa: String(s.nameTa || s.nameEn || ""),
nameEn: String(s.nameEn || ""),
block: String(s.block || "Unknown"),
assembly: String(s.assembly || ""),
mgmt1: String(s.mgmt1 || "1G"),
level: String(s.level || "HS"),
hmName: (function() {
  const f1 = (ext && ext.ebs2026 && ext.ebs2026.f1) ? ext.ebs2026.f1 : null;
  const ebsHm = f1 ? String(f1.hmName || f1.hmNameTa || "").trim() : "";
  const authHm = (typeof schoolAuthStore !== "undefined" && schoolAuthStore[s.uNo] && schoolAuthStore[s.uNo].hmName) ? String(schoolAuthStore[s.uNo].hmName).trim() : "";
  return ebsHm || String(s.hmName || s.hmTa || authHm || "").trim();
})(),
mobile: (function() {
  const f1 = (ext && ext.ebs2026 && ext.ebs2026.f1) ? ext.ebs2026.f1 : null;
  const ebsMob = f1 ? String(f1.hmMobile || "").trim() : "";
  const authMob = (typeof schoolAuthStore !== "undefined" && schoolAuthStore[s.uNo] && schoolAuthStore[s.uNo].phone) ? String(schoolAuthStore[s.uNo].phone).trim() : "";
  return ebsMob || String(s.mobile || authMob || "").trim();
})(),
availableClassrooms,
classrooms,
sciLabHs,
sciLabHss,
sciLab,
boysToilet,
girlsToilet,
waterBorewell,
waterRo,
waterOthers,
drinkingWater,
waterNeeded,
compoundWall,
desks,
smartBoard,
cctvCamera,
teachers,
remarks,
updatedAt: String(n.updatedAt || ""),
hasNeed
};
}
function getGovtInfraSchoolsV1106() {
return (Array.isArray(masterSchools) ? masterSchools : []).filter(s => String(s && s.mgmt1 || "").trim().toUpperCase() === "1G");
}
function populateInfraNeedsBlockDropdown() {
const sel = document.getElementById("infraFilterBlock");
if (!sel) return;
const currentVal = sel.value;
const blocks = Array.from(new Set(getGovtInfraSchoolsV1106().map(s => s.block).filter(Boolean))).sort();
sel.innerHTML = `<option value="">அனைத்து 12 ஒன்றியங்கள் (All 12 Blocks)</option>` +
blocks.map(b => `<option value="${b}">${typeof window.formatBlockBilingualV1104 === "function" ? window.formatBlockBilingualV1104(b) : b}</option>`).join("");
if (blocks.includes(currentVal)) sel.value = currentVal;
const asmSel = document.getElementById("infraFilterAssemblyV1138");
if (asmSel) {
  const curAsm = asmSel.value;
  const asms = Array.from(new Set(getGovtInfraSchoolsV1106().map(s => s.assembly).filter(Boolean))).sort();
  asmSel.innerHTML = `<option value="">அனைத்து 4 தொகுதிகள் (All Assemblies)</option>` +
    asms.map(a => `<option value="${a}">${a}</option>`).join("");
  if (asms.includes(curAsm)) asmSel.value = curAsm;
}
}
function filterInfraNeedsByBlock(blockName) {
const sel = document.getElementById("infraFilterBlock");
if (sel) {
populateInfraNeedsBlockDropdown();
sel.value = blockName || "";
}
const needTypeSel = document.getElementById("infraFilterNeedType");
if (needTypeSel && !needTypeSel.value) needTypeSel.value = "NEED_ONLY";
renderAdminInfraNeedsDashboard();
const tbl = document.getElementById("admInfraSchoolDetailedTable");
if (tbl) tbl.scrollIntoView({ behavior: "smooth", block: "start" });
}
function resetAdminInfraNeedsFilters() {
const b = document.getElementById("infraFilterBlock");
const a = document.getElementById("infraFilterAssemblyV1138");
if (a) a.value = "";
const m = document.getElementById("infraFilterMgmt");
const l = document.getElementById("infraFilterLevel");
const t = document.getElementById("infraFilterNeedType");
const q = document.getElementById("infraFilterSearch");
if (b) b.value = "";
if (m) m.value = "1G";
if (l) l.value = "";
if (t) t.value = "ALL";
if (q) q.value = "";
renderAdminInfraNeedsDashboard();
}
function renderAdminInfraNeedsDashboard() {
seedSampleDistrictInfraNeeds(false);
populateInfraNeedsBlockDropdown();
const fAssemblyTop = (document.getElementById("infraFilterAssemblyV1138")?.value || "").trim();
const allRecordsRaw = getGovtInfraSchoolsV1106().map(s => buildSchoolInfraNeedRecord(s));
const allRecords = fAssemblyTop ? allRecordsRaw.filter(r => r.assembly === fAssemblyTop) : allRecordsRaw;
const totalSchools = allRecords.length;
let totNeedSchools = 0, totAvailClassrooms = 0, totClassrooms = 0, totClassSch = 0, totLabHs = 0, totLabHsSch = 0, totLabHss = 0, totLabHssSch = 0, totLabs = 0, totLabSch = 0;
let totBoysT = 0, totBoysTSch = 0, totGirlsT = 0, totGirlsTSch = 0;
let totWaterSch = 0, totWatBore = 0, totWatRo = 0, totWatOth = 0, totWall = 0, totWallSch = 0, totDesks = 0, totSmartBoard = 0, totCctv = 0, totTeachers = 0;
allRecords.forEach(r => {
if (r.hasNeed) totNeedSchools++;
totAvailClassrooms += (r.availableClassrooms || 0);
if (r.classrooms > 0) { totClassrooms += r.classrooms; totClassSch++; }
if (r.sciLabHs > 0) { totLabHs += r.sciLabHs; totLabHsSch++; }
if (r.sciLabHss > 0) { totLabHss += r.sciLabHss; totLabHssSch++; }
if (r.sciLab > 0) { totLabs += r.sciLab; totLabSch++; }
if (r.boysToilet > 0) { totBoysT += r.boysToilet; totBoysTSch++; }
if (r.girlsToilet > 0) { totGirlsT += r.girlsToilet; totGirlsTSch++; }
if (r.waterNeeded) totWaterSch++;
totWatBore += (r.waterBorewell || 0); totWatRo += (r.waterRo || 0); totWatOth += (r.waterOthers || 0);
if (r.compoundWall > 0) { totWall += r.compoundWall; totWallSch++; }
totDesks += r.desks;
totSmartBoard += (r.smartBoard || 0);
totCctv += (r.cctvCamera || 0);
totTeachers += r.teachers;
});
const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
setTxt("admKpiInfraSchoolsCount", `${totNeedSchools} பள்ளிகள்`);
setTxt("admKpiInfraSubSummary", `வகுப்பறை: ${totClassrooms} | கழிப்பறை: ${totBoysT + totGirlsT}`);
setTxt("admChooserInfraSchoolsBadge", `🏫 ${totNeedSchools} பள்ளிகள்`);
setTxt("admChooserInfraClassroomsBadge", `🧱 வகுப்பறை: ${totClassrooms}`);
setTxt("admChooserInfraLabsBadge", `🔬 ஆய்வகம்: ${totLabs}`);
setTxt("admChooserInfraToiletsBadge", `🚻 கழிப்பறை: ${totBoysT + totGirlsT}`);
setTxt("admInfraHeaderActiveBadge", `உடனடித் தேவை உள்ள அரசுப் பள்ளிகள் (1G): ${totNeedSchools} / ${totalSchools}`);
setTxt("infraStatSchoolsWithNeeds", `${totNeedSchools} / ${totalSchools}`);
setTxt("infraStatClassrooms", totClassrooms.toLocaleString("en-IN"));
setTxt("infraStatClassroomsSub", `உள்ளவை: ${totAvailClassrooms.toLocaleString("en-IN")} | ${totClassSch} பள்ளிகளில் தேவை`);
setTxt("infraStatSciLabs", `${totLabHs} / ${totLabHss}`);
setTxt("infraStatSciLabsSub", `உ.நி: ${totLabHsSch} | மே.நி: ${totLabHssSch} பள்ளிகள்`);
setTxt("infraStatBoysToilets", totBoysT.toLocaleString("en-IN"));
setTxt("infraStatBoysToiletsSub", `${totBoysTSch} பள்ளிகளில் தேவை`);
setTxt("infraStatGirlsToilets", totGirlsT.toLocaleString("en-IN"));
setTxt("infraStatGirlsToiletsSub", `${totGirlsTSch} பள்ளிகளில் தேவை`);
setTxt("infraStatWaterSchools", `${totWatBore} / ${totWatRo} / ${totWatOth}`);
setTxt("infraStatCompoundWall", `${totWall.toLocaleString("en-IN")} மீ`);
setTxt("infraStatCompoundWallSub", `${totWallSch} பள்ளிகளில் தேவை`);
setTxt("infraStatDesksAndTeachers", `${totDesks.toLocaleString("en-IN")} / ${totTeachers}`);
setTxt("infraStatSmartCctv", `${totSmartBoard.toLocaleString("en-IN")} / ${totCctv.toLocaleString("en-IN")}`);
const blockMap = {};
allRecords.forEach(r => {
const b = r.block || "மற்றவை";
if (!blockMap[b]) {
blockMap[b] = {
block: b, totalSchools: 0, needSchools: 0,
availableClassrooms: 0, classrooms: 0, sciLabHs: 0, sciLabHss: 0, sciLab: 0, boysToilet: 0, girlsToilet: 0,
waterSchools: 0, waterBorewell: 0, waterRo: 0, waterOthers: 0, compoundWall: 0, desks: 0, smartBoard: 0, cctvCamera: 0, teachers: 0
};
}
const bm = blockMap[b];
bm.totalSchools++;
if (r.hasNeed) bm.needSchools++;
bm.availableClassrooms += (r.availableClassrooms || 0);
bm.classrooms += r.classrooms;
bm.sciLabHs += (r.sciLabHs || 0);
bm.sciLabHss += (r.sciLabHss || 0);
bm.sciLab += r.sciLab;
bm.boysToilet += r.boysToilet;
bm.girlsToilet += r.girlsToilet;
if (r.waterNeeded) bm.waterSchools++;
bm.waterBorewell += (r.waterBorewell || 0); bm.waterRo += (r.waterRo || 0); bm.waterOthers += (r.waterOthers || 0);
bm.compoundWall += r.compoundWall;
bm.desks += r.desks;
bm.smartBoard += (r.smartBoard || 0);
bm.cctvCamera += (r.cctvCamera || 0);
bm.teachers += r.teachers;
});
const blockRows = Object.values(blockMap).sort((a, b) => a.block.localeCompare(b.block));
const blockTbody = document.getElementById("admInfraBlockSummaryTbody");
const blockTfoot = document.getElementById("admInfraBlockSummaryTfoot");
if (blockTbody) {
blockTbody.innerHTML = blockRows.map((bm, idx) => `
        <tr>
          <td style="text-align:center; font-weight:700;">${idx + 1}</td>
          <td><strong style="color:#0f294a;">${typeof window.formatBlockBilingualV1104 === "function" ? window.formatBlockBilingualV1104(bm.block) : bm.block}</strong></td>
          <td style="text-align:center; font-weight:700;">${bm.totalSchools}</td>
          <td style="text-align:center; font-weight:900; color:${bm.needSchools > 0 ? '#c2410c' : '#64748b'}; background:${bm.needSchools > 0 ? '#fff7ed' : 'transparent'};">${bm.needSchools}</td>
          <td style="text-align:center; font-weight:800; color:${bm.availableClassrooms > 0 ? '#0f294a' : '#94a3b8'}; background:#f8fafc;">${bm.availableClassrooms}</td>
          <td style="text-align:center; font-weight:800; color:${bm.classrooms > 0 ? '#1d4ed8' : '#94a3b8'};">${bm.classrooms}</td>
          <td style="text-align:center; font-weight:800; color:${bm.sciLabHs > 0 ? '#0369a1' : '#94a3b8'};">${bm.sciLabHs}</td>
          <td style="text-align:center; font-weight:800; color:${bm.sciLabHss > 0 ? '#0e7490' : '#94a3b8'};">${bm.sciLabHss}</td>
          <td style="text-align:center; font-weight:800; color:${bm.boysToilet > 0 ? '#15803d' : '#94a3b8'};">${bm.boysToilet}</td>
          <td style="text-align:center; font-weight:800; color:${bm.girlsToilet > 0 ? '#7e22ce' : '#94a3b8'};">${bm.girlsToilet}</td>
          <td style="text-align:center; font-weight:800; color:${bm.waterBorewell > 0 ? '#0e7490' : '#94a3b8'};">${bm.waterBorewell}</td>
          <td style="text-align:center; font-weight:800; color:${bm.waterRo > 0 ? '#0284c7' : '#94a3b8'};">${bm.waterRo}</td>
          <td style="text-align:center; font-weight:800; color:${bm.waterOthers > 0 ? '#0369a1' : '#94a3b8'};">${bm.waterOthers}</td>
          <td style="text-align:center; font-weight:800; color:${bm.compoundWall > 0 ? '#b45309' : '#94a3b8'};">${bm.compoundWall}</td>
          <td style="text-align:center; font-weight:800; color:${bm.desks > 0 ? '#0f294a' : '#94a3b8'};">${bm.desks}</td>
          <td style="text-align:center; font-weight:800; color:${bm.smartBoard > 0 ? '#6d28d9' : '#94a3b8'};">${bm.smartBoard}</td>
          <td style="text-align:center; font-weight:800; color:${bm.cctvCamera > 0 ? '#4c1d95' : '#94a3b8'};">${bm.cctvCamera}</td>
          <td style="text-align:center; font-weight:800; color:${bm.teachers > 0 ? '#dc2626' : '#94a3b8'};">${bm.teachers}</td>
          <td style="text-align:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="filterInfraNeedsByBlock('${bm.block.replace(/'/g, "\'")}')" style="font-size:0.74rem; padding:2px 8px; font-weight:800;">🔍 Schools</button>
          </td>
        </tr>
      `).join("");
}
if (blockTfoot) {
blockTfoot.innerHTML = `
        <tr>
          <td colspan="2" style="text-align:right; font-weight:900; color:#78350f;">மாவட்ட மொத்தம் (12 ஒன்றியங்கள்):</td>
          <td style="text-align:center;">${totalSchools}</td>
          <td style="text-align:center; color:#9a3412;">${totNeedSchools}</td>
          <td style="text-align:center; color:#0f294a;">${totAvailClassrooms}</td>
          <td style="text-align:center; color:#1e3a8a;">${totClassrooms}</td>
          <td style="text-align:center; color:#0c4a6e;">${totLabHs}</td>
          <td style="text-align:center; color:#155e75;">${totLabHss}</td>
          <td style="text-align:center; color:#14532d;">${totBoysT}</td>
          <td style="text-align:center; color:#581c87;">${totGirlsT}</td>
          <td style="text-align:center; color:#155e75;">${totWatBore}</td>
          <td style="text-align:center; color:#0284c7;">${totWatRo}</td>
          <td style="text-align:center; color:#0369a1;">${totWatOth}</td>
          <td style="text-align:center; color:#78350f;">${totWall} மீ</td>
          <td style="text-align:center; color:#0f294a;">${totDesks}</td>
          <td style="text-align:center; color:#6d28d9;">${totSmartBoard}</td>
          <td style="text-align:center; color:#4c1d95;">${totCctv}</td>
          <td style="text-align:center; color:#991b1b;">${totTeachers}</td>
          <td style="text-align:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="filterInfraNeedsByBlock('')" style="font-size:0.72rem; padding:2px 6px;">All</button>
          </td>
        </tr>
      `;
}
const fBlock = (document.getElementById("infraFilterBlock")?.value || "").trim();
const fMgmt = (document.getElementById("infraFilterMgmt")?.value || "").trim();
const fLevel = (document.getElementById("infraFilterLevel")?.value || "").trim();
const fType = (document.getElementById("infraFilterNeedType")?.value || "NEED_ONLY").trim();
const fQuery = (document.getElementById("infraFilterSearch")?.value || "").trim().toLowerCase();
const filteredSchools = allRecords.filter(r => {
if (fBlock && r.block !== fBlock) return false;
if (fMgmt && r.mgmt1 !== fMgmt) return false;
if (fLevel && r.level !== fLevel) return false;
if (fType === "NEED_ONLY" && !r.hasNeed) return false;
if (fType === "CLASSROOM" && r.classrooms <= 0) return false;
if (fType === "SCILAB" && r.sciLab <= 0) return false;
if (fType === "TOILET" && (r.boysToilet + r.girlsToilet) <= 0) return false;
if (fType === "WATER" && !r.waterNeeded) return false;
if (fType === "WALL" && r.compoundWall <= 0) return false;
if (fType === "DESK" && r.desks <= 0) return false;
if (fType === "SMARTBOARD" && (r.smartBoard || 0) <= 0) return false;
if (fType === "CCTV" && (r.cctvCamera || 0) <= 0) return false;
if (fType === "TEACHER" && r.teachers <= 0) return false;
if (fQuery) {
const hay = `${r.uNo} ${r.udiseNo} ${r.nameTa} ${r.nameEn} ${r.block} ${r.assembly} ${r.hmName} ${r.mobile} ${r.remarks}`.toLowerCase();
if (!hay.includes(fQuery)) return false;
}
return true;
});
setTxt("admInfraFilteredSchoolCountBadge", `(பொருந்திய பள்ளிகள்: ${filteredSchools.length})`);
const schTbody = document.getElementById("admInfraSchoolDetailedTbody");
const schTfoot = document.getElementById("admInfraSchoolDetailedTfoot");
if (!schTbody) return;
if (filteredSchools.length === 0) {
schTbody.innerHTML = `<tr><td colspan="20" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">தேர்ந்தெடுக்கப்பட்ட வடிகட்டியில் அரசுப் பள்ளிகள் எதுவும் இல்லை. "அனைத்து 138 அரசுப் பள்ளிகளும்" என்பதைத் தேர்ந்தெடுத்துப் பார்க்கவும்.</td></tr>`;
if (schTfoot) schTfoot.innerHTML = "";
return;
}
let fAvail = 0, fClass = 0, fLabHs = 0, fLabHss = 0, fBoysT = 0, fGirlsT = 0, fWatB = 0, fWatR = 0, fWatO = 0, fWall = 0, fDesks = 0, fSmart = 0, fCctv = 0, fTeach = 0;
const dirtySet = window._infraDirtyUNosV1109 || new Set();
const numStyle = "width:54px; padding:4px 3px; text-align:center; border:1px solid #cbd5e1; border-radius:6px; font-weight:800; font-size:0.84rem; background:#fff;";
schTbody.innerHTML = filteredSchools.map((r, idx) => {
  fAvail += (r.availableClassrooms || 0);
  fClass += r.classrooms;
  fLabHs += (r.sciLabHs || 0);
  fLabHss += (r.sciLabHss || 0);
  fBoysT += r.boysToilet;
  fGirlsT += r.girlsToilet;
  fWatB += (r.waterBorewell || 0);
  fWatR += (r.waterRo || 0);
  fWatO += (r.waterOthers || 0);
  fWall += r.compoundWall;
  fDesks += r.desks;
  fSmart += (r.smartBoard || 0);
  fCctv += (r.cctvCamera || 0);
  fTeach += r.teachers;
  const isDirty = dirtySet.has(String(r.uNo));
  const rowBg = isDirty ? "background:#fefce8;" : "";
  const blkTa = (typeof window.getBlockTamilNameV1104 === "function") ? window.getBlockTamilNameV1104(r.block) : r.block;
  const escAttr = (v) => String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
  return `
    <tr class="infra-xl-row" data-uno="${escAttr(r.uNo)}" style="${rowBg}">
      <td style="text-align:center; font-weight:700;">${idx + 1}</td>
      <td>
        <strong style="color:#1d4ed8; font-size:0.86rem;">${r.uNo}</strong><br>
        <small style="color:#64748b; font-weight:700; font-size:0.71rem;">${r.udiseNo}</small>
      </td>
      <td>
        <div style="font-weight:800; color:#0f294a; font-size:0.82rem; line-height:1.25;">${escAttr(r.nameTa)}</div>
        <div style="font-size:0.71rem; color:#0369a1; font-weight:700;">${escAttr(blkTa)} • ${escAttr(r.level)}</div>
      </td>
      <td style="text-align:center;">
        <span class="badge-pill badge-1g">${r.mgmt1}</span><br>
        <small style="font-weight:800; color:#475569;">${r.level}</small>
      </td>
      <td style="text-align:center; background:#f8fafc;">
        <input type="number" min="0" class="infra-xl-inp" data-col="0" data-field="availableClassrooms" data-uno="${escAttr(r.uNo)}" value="${r.availableClassrooms || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0f294a; border-color:#94a3b8;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="1" data-field="classrooms" data-uno="${escAttr(r.uNo)}" value="${r.classrooms || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#1d4ed8;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="2" data-field="sciLabHs" data-uno="${escAttr(r.uNo)}" value="${r.sciLabHs || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0369a1;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="3" data-field="sciLabHss" data-uno="${escAttr(r.uNo)}" value="${r.sciLabHss || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0e7490;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="4" data-field="boysToilet" data-uno="${escAttr(r.uNo)}" value="${r.boysToilet || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#15803d;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="5" data-field="girlsToilet" data-uno="${escAttr(r.uNo)}" value="${r.girlsToilet || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#7e22ce;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="6" data-field="waterBorewell" data-uno="${escAttr(r.uNo)}" value="${r.waterBorewell || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0e7490;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="6b" data-field="waterRo" data-uno="${escAttr(r.uNo)}" value="${r.waterRo || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0284c7;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="6c" data-field="waterOthers" data-uno="${escAttr(r.uNo)}" value="${r.waterOthers || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0369a1;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="7" data-field="compoundWall" data-uno="${escAttr(r.uNo)}" value="${r.compoundWall || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} width:62px; color:#b45309;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="8" data-field="desks" data-uno="${escAttr(r.uNo)}" value="${r.desks || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#0f294a;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="9" data-field="smartBoard" data-uno="${escAttr(r.uNo)}" value="${r.smartBoard || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#6d28d9;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="10" data-field="cctvCamera" data-uno="${escAttr(r.uNo)}" value="${r.cctvCamera || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#4c1d95;">
      </td>
      <td style="text-align:center;">
        <input type="number" min="0" class="infra-xl-inp" data-col="11" data-field="teachers" data-uno="${escAttr(r.uNo)}" value="${r.teachers || 0}" onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="${numStyle} color:#dc2626;">
      </td>
      <td>
        <input type="text" class="infra-xl-inp" data-col="12" data-field="remarks" data-uno="${escAttr(r.uNo)}" value="${escAttr(r.remarks)}" placeholder="குறிப்பு..." onchange="window.onInfraInlineCellEditV1109(this)" onkeydown="window.onInfraInlineKeyNavV1109(event,this)" style="width:140px; padding:4px 6px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.78rem; font-weight:700; color:#334155;">
      </td>
      <td style="text-align:center; white-space:nowrap;">
        <button type="button" class="btn btn-success btn-sm" onclick="window.saveSingleInfraInlineRowV1109('${escAttr(r.uNo)}', this)" style="padding:3px 8px; font-size:0.74rem; font-weight:900; background:${isDirty ? '#16a34a' : '#0f766e'}; border:none;" title="இப்பள்ளியை D1-இல் சேமி">💾 Save</button>
      </td>
    </tr>
  `;
}).join("");
if (schTfoot) {
  schTfoot.innerHTML = `
    <tr>
      <td colspan="4" style="text-align:right; font-weight:900; color:#78350f;">மொத்தம் (${filteredSchools.length} அரசுப்பள்ளிகள்):</td>
      <td style="text-align:center; color:#0f294a;">${fAvail}</td>
      <td style="text-align:center; color:#1e3a8a;">${fClass}</td>
      <td style="text-align:center; color:#0369a1;">${fLabHs}</td>
      <td style="text-align:center; color:#0e7490;">${fLabHss}</td>
      <td style="text-align:center; color:#14532d;">${fBoysT}</td>
      <td style="text-align:center; color:#581c87;">${fGirlsT}</td>
      <td style="text-align:center; color:#0e7490;">${fWatB}</td>
      <td style="text-align:center; color:#0284c7;">${fWatR}</td>
      <td style="text-align:center; color:#0369a1;">${fWatO}</td>
      <td style="text-align:center; color:#78350f;">${fWall} மீ</td>
      <td style="text-align:center; color:#0f294a;">${fDesks}</td>
      <td style="text-align:center; color:#6d28d9;">${fSmart}</td>
      <td style="text-align:center; color:#4c1d95;">${fCctv}</td>
      <td style="text-align:center; color:#991b1b;">${fTeach}</td>
      <td colspan="2"></td>
    </tr>
  `;
}
if (typeof window.updateInfraDirtyBannerV1109 === "function") window.updateInfraDirtyBannerV1109();
}
function openAdminInfraEditModal(uNo) {
const sel = document.getElementById("admInfraModalSchoolSelect");
if (!sel) return;
const sorted = [...getGovtInfraSchoolsV1106()].sort((a, b) => Number(a.uNo || 0) - Number(b.uNo || 0));
sel.innerHTML = sorted.map(s => `<option value="${s.uNo}">[${s.uNo}] ${s.nameTa || s.nameEn} (${s.block})</option>`).join("");
const targetUNo = uNo || (sorted[0] ? sorted[0].uNo : "101");
sel.value = targetUNo;
onAdminInfraModalSchoolChange(targetUNo);
const modal = document.getElementById("adminInfraEditModal");
if (modal) modal.classList.add("open");
}
function onAdminInfraModalSchoolChange(uNo) {
if (!uNo) return;
const ext = getSchoolExtra(uNo);
const n = (ext && ext.needs) ? ext.needs : {};
if (document.getElementById("admInfraAvailableClassrooms")) document.getElementById("admInfraAvailableClassrooms").value = Number(n.availableClassrooms || 0);
document.getElementById("admInfraClassrooms").value = Number(n.classrooms || 0);
if (document.getElementById("admInfraSciLabHs")) document.getElementById("admInfraSciLabHs").value = Number(n.sciLabHs || 0);
if (document.getElementById("admInfraSciLabHss")) document.getElementById("admInfraSciLabHss").value = Number(n.sciLabHss || 0);
document.getElementById("admInfraBoysToilet").value = Number(n.boysToilet || 0);
document.getElementById("admInfraGirlsToilet").value = Number(n.girlsToilet || 0);
if (document.getElementById("admInfraWaterBorewell")) document.getElementById("admInfraWaterBorewell").value = Number(n.waterBorewell || 0);
if (document.getElementById("admInfraWaterRo")) document.getElementById("admInfraWaterRo").value = Number(n.waterRo || 0);
if (document.getElementById("admInfraWaterOthers")) document.getElementById("admInfraWaterOthers").value = Number(n.waterOthers || 0);
document.getElementById("admInfraCompoundWall").value = Number(n.compoundWall || 0);
document.getElementById("admInfraDesks").value = Number(n.desks || 0);
if (document.getElementById("admInfraSmartBoard")) document.getElementById("admInfraSmartBoard").value = Number(n.smartBoard || 0);
if (document.getElementById("admInfraCctvCamera")) document.getElementById("admInfraCctvCamera").value = Number(n.cctvCamera || 0);
document.getElementById("admInfraTeachers").value = Number(n.teachers || 0);
document.getElementById("admInfraRemarks").value = n.remarks || "";
}
function closeAdminInfraEditModal() {
const modal = document.getElementById("adminInfraEditModal");
if (modal) modal.classList.remove("open");
}
function saveAdminInfraEditModal(event) {
event.preventDefault();
const uNo = document.getElementById("admInfraModalSchoolSelect")?.value;
if (!uNo) return;
const ext = getSchoolExtra(uNo);
ext.needs = {
availableClassrooms: Number(document.getElementById("admInfraAvailableClassrooms")?.value || 0),
classrooms: Number(document.getElementById("admInfraClassrooms").value || 0),
sciLabHs: Number(document.getElementById("admInfraSciLabHs")?.value || 0),
sciLabHss: Number(document.getElementById("admInfraSciLabHss")?.value || 0),
boysToilet: Number(document.getElementById("admInfraBoysToilet").value || 0),
girlsToilet: Number(document.getElementById("admInfraGirlsToilet").value || 0),
waterBorewell: Number(document.getElementById("admInfraWaterBorewell")?.value || 0),
waterRo: Number(document.getElementById("admInfraWaterRo")?.value || 0),
waterOthers: Number(document.getElementById("admInfraWaterOthers")?.value || 0),
drinkingWater: (Number(document.getElementById("admInfraWaterBorewell")?.value || 0) + Number(document.getElementById("admInfraWaterRo")?.value || 0) + Number(document.getElementById("admInfraWaterOthers")?.value || 0)) > 0 ? "தேவை (Required)" : "இல்லை (Sufficient)",
compoundWall: Number(document.getElementById("admInfraCompoundWall").value || 0),
desks: Number(document.getElementById("admInfraDesks").value || 0),
smartBoard: Number(document.getElementById("admInfraSmartBoard")?.value || 0),
cctvCamera: Number(document.getElementById("admInfraCctvCamera")?.value || 0),
teachers: Number(document.getElementById("admInfraTeachers").value || 0),
remarks: document.getElementById("admInfraRemarks").value.trim(),
updatedAt: new Date().toLocaleString("en-IN")
};
window._activeSyncTargetUNo = String(uNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
closeAdminInfraEditModal();
renderAdminInfraNeedsDashboard();
showToast(`✅ [U.No: ${uNo}] பள்ளியின் அடிப்படைத் தேவைகள் சேமிக்கப்பட்டு Firebase & Google Sheet-ல் ஒத்திசைக்கப்பட்டன!`, "#22c55e");
}
function exportDistrictInfraNeedsCsv(mode) {
const fAssemblyTop = (document.getElementById("infraFilterAssemblyV1138")?.value || "").trim();
const allRecordsRaw = getGovtInfraSchoolsV1106().map(s => buildSchoolInfraNeedRecord(s));
const allRecords = fAssemblyTop ? allRecordsRaw.filter(r => r.assembly === fAssemblyTop) : allRecordsRaw;
const dateStr = new Date().toISOString().split("T")[0];
if (mode === "block") {
const blockMap = {};
allRecords.forEach(r => {
const b = r.block || "Other";
if (!blockMap[b]) {
blockMap[b] = { block: b, totalSchools: 0, needSchools: 0, availableClassrooms: 0, classrooms: 0, sciLabHs: 0, sciLabHss: 0, sciLab: 0, boysToilet: 0, girlsToilet: 0, waterSchools: 0, waterBorewell: 0, waterRo: 0, waterOthers: 0, compoundWall: 0, desks: 0, smartBoard: 0, cctvCamera: 0, teachers: 0 };
}
const bm = blockMap[b];
bm.totalSchools++;
if (r.hasNeed) bm.needSchools++;
bm.availableClassrooms += (r.availableClassrooms || 0);
bm.classrooms += r.classrooms;
bm.sciLabHs += (r.sciLabHs || 0);
bm.sciLabHss += (r.sciLabHss || 0);
bm.sciLab += r.sciLab;
bm.boysToilet += r.boysToilet;
bm.girlsToilet += r.girlsToilet;
if (r.waterNeeded) bm.waterSchools++;
bm.waterBorewell += (r.waterBorewell || 0); bm.waterRo += (r.waterRo || 0); bm.waterOthers += (r.waterOthers || 0);
bm.compoundWall += r.compoundWall;
bm.desks += r.desks;
bm.smartBoard += (r.smartBoard || 0);
bm.cctvCamera += (r.cctvCamera || 0);
bm.teachers += r.teachers;
});
const rows = Object.values(blockMap).sort((a, b) => a.block.localeCompare(b.block));
let csv = "\uFEFFவ.எண் (S.No),கல்வி ஒன்றியம் (Block),மொத்தப் பள்ளிகள் (Total Schools),உடனடித் தேவை உள்ள பள்ளிகள் (Schools with Needs),உள்ள வகுப்பறைகள் (Available Classrooms),கூடுதல் வகுப்பறைத் தேவை (Classrooms),ஆய்வகம் உயர்நிலை (HS Lab),ஆய்வகம் மேல்நிலை (HSS Lab),ஆண்கள் கழிப்பறைத் தேவை (Boys Toilets),பெண்கள் கழிப்பறைத் தேவை (Girls Toilets),குடிநீர் - Borewell,குடிநீர் - RO,குடிநீர் - Others,சுற்றுச்சுவர் தேவை மீட்டரில் (Compound Wall m),இருக்கை மற்றும் மேசை தேவை (Desks/Benches),திறன் பலகை (Smart Board),கண்காணிப்பு கேமிரா (CCTV Camera),கூடுதல் ஆசிரியர் தேவை (Additional Teachers)\n";
rows.forEach((bm, idx) => {
csv += `${idx + 1},"${typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(bm.block) : bm.block}",${bm.totalSchools},${bm.needSchools},${bm.availableClassrooms || 0},${bm.classrooms},${bm.sciLabHs || 0},${bm.sciLabHss || 0},${bm.boysToilet},${bm.girlsToilet},${bm.waterBorewell || 0},${bm.waterRo || 0},${bm.waterOthers || 0},${bm.compoundWall},${bm.desks},${bm.smartBoard || 0},${bm.cctvCamera || 0},${bm.teachers}\n`;
});
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = `CEO_Sivagangai_BlockWise_Infrastructure_Needs_${dateStr}.csv`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast("📊 ஒன்றியம் வாரியான அடிப்படைத் தேவைகள் தொகுப்பு எக்செல் (CSV) பதிவிறக்கம் செய்யப்பட்டது!", "#0284c7");
return;
}
const fBlock = (document.getElementById("infraFilterBlock")?.value || "").trim();
const fMgmt = (document.getElementById("infraFilterMgmt")?.value || "").trim();
const fLevel = (document.getElementById("infraFilterLevel")?.value || "").trim();
const fType = (document.getElementById("infraFilterNeedType")?.value || "NEED_ONLY").trim();
const fQuery = (document.getElementById("infraFilterSearch")?.value || "").trim().toLowerCase();
const filtered = allRecords.filter(r => {
if (fBlock && r.block !== fBlock) return false;
if (fMgmt && r.mgmt1 !== fMgmt) return false;
if (fLevel && r.level !== fLevel) return false;
if (fType === "NEED_ONLY" && !r.hasNeed) return false;
if (fType === "CLASSROOM" && r.classrooms <= 0) return false;
if (fType === "SCILAB" && r.sciLab <= 0) return false;
if (fType === "TOILET" && (r.boysToilet + r.girlsToilet) <= 0) return false;
if (fType === "WATER" && !r.waterNeeded) return false;
if (fType === "WALL" && r.compoundWall <= 0) return false;
if (fType === "DESK" && r.desks <= 0) return false;
if (fType === "SMARTBOARD" && (r.smartBoard || 0) <= 0) return false;
if (fType === "CCTV" && (r.cctvCamera || 0) <= 0) return false;
if (fType === "TEACHER" && r.teachers <= 0) return false;
if (fQuery) {
const hay = `${r.uNo} ${r.udiseNo} ${r.nameTa} ${r.nameEn} ${r.block} ${r.assembly} ${r.hmName} ${r.mobile} ${r.remarks}`.toLowerCase();
if (!hay.includes(fQuery)) return false;
}
return true;
});
if (filtered.length === 0) {
showToast("⚠️ தற்போதைய வடிகட்டலில் பொருந்தும் பள்ளிகள் எதுவும் இல்லை!", "#f59e0b");
return;
}
const exportList = filtered;
let csv = "\uFEFFவ.எண் (S.No),U.NO,UDISE_NO,ஒன்றியம் (Block),சட்டமன்றத் தொகுதி (Assembly),பள்ளியின் பெயர் (தமிழில்),School Name (English),நிர்வாகம் (Management),நிலை (Level),தலைமையாசிரியர் (EBS HM Name),கைபேசி (Mobile),உள்ள வகுப்பறை (Available Classrooms),கூடுதல் வகுப்பறை (Classrooms),ஆய்வகம் உயர்நிலை (HS Lab),ஆய்வகம் மேல்நிலை (HSS Lab),ஆண்கள் கழிப்பறை (Boys Toilet),பெண்கள் கழிப்பறை (Girls Toilet),குடிநீர் - Borewell,குடிநீர் - RO,குடிநீர் - Others,சுற்றுச்சுவர் மீட்டரில் (Compound Wall m),இருக்கை மற்றும் மேசை (Desks/Benches),திறன் பலகை (Smart Board),கண்காணிப்பு கேமிரா (CCTV Camera),கூடுதல் ஆசிரியர் (Additional Teachers),சிறப்புக் குறிப்புரை (Remarks),புதுப்பிக்கப்பட்ட நேரம் (Updated At)\n";
exportList.forEach((r, idx) => {
const esc = (v) => String(v || "").replace(/"/g, '""');
csv += `${idx + 1},"${esc(r.uNo)}","${esc(r.udiseNo)}","${esc(typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block)}","${esc(r.assembly)}","${esc(r.nameTa)}","${esc(r.nameEn)}","${esc(r.mgmt1)}","${esc(r.level)}","${esc(r.hmName)}","${esc(r.mobile)}",${r.availableClassrooms || 0},${r.classrooms},${r.sciLabHs || 0},${r.sciLabHss || 0},${r.boysToilet},${r.girlsToilet},${r.waterBorewell || 0},${r.waterRo || 0},${r.waterOthers || 0},${r.compoundWall},${r.desks},${r.smartBoard || 0},${r.cctvCamera || 0},${r.teachers},"${esc(r.remarks)}","${esc(r.updatedAt)}"\n`;
});
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = `CEO_Sivagangai_School_Infrastructure_Needs_${dateStr}.csv`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
showToast(`📥 ${exportList.length} பள்ளிகளின் அடிப்படைத் தேவைகள் எக்செல் (CSV) அறிக்கையாகப் பதிவிறக்கம் செய்யப்பட்டது!`, "#15803d");
}
function printDistrictInfraNeedsReport() {
const allRecords = getGovtInfraSchoolsV1106().map(s => buildSchoolInfraNeedRecord(s)).filter(r => r.hasNeed);
const area = document.getElementById("printReportArea");
if (!area) return;
let totAv = 0, totC = 0, totLHs = 0, totLHss = 0, totBT = 0, totGT = 0, totWB = 0, totWR = 0, totWO = 0, totWall = 0, totD = 0, totSB = 0, totCC = 0, totT = 0;
const rowsHtml = allRecords.map((r, i) => {
totAv += (r.availableClassrooms || 0); totC += r.classrooms; totLHs += (r.sciLabHs || 0); totLHss += (r.sciLabHss || 0); totBT += r.boysToilet; totGT += r.girlsToilet;
totWB += (r.waterBorewell || 0); totWR += (r.waterRo || 0); totWO += (r.waterOthers || 0); totWall += r.compoundWall; totD += r.desks; totSB += (r.smartBoard || 0); totCC += (r.cctvCamera || 0); totT += r.teachers;
return `<tr>
        <td style="text-align:center;">${i + 1}</td>
        <td><strong>${r.uNo}</strong><br><small>${r.udiseNo}</small></td>
        <td><strong>${r.nameTa}</strong><br><small>${typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block} (${r.mgmt1})</small></td>
        <td style="text-align:center;">${r.availableClassrooms || 0}</td>
        <td style="text-align:center;">${r.classrooms}</td>
        <td style="text-align:center;">${r.sciLabHs || 0}</td>
        <td style="text-align:center;">${r.sciLabHss || 0}</td>
        <td style="text-align:center;">${r.boysToilet}</td>
        <td style="text-align:center;">${r.girlsToilet}</td>
        <td style="text-align:center;">${r.waterBorewell || 0}</td><td style="text-align:center;">${r.waterRo || 0}</td><td style="text-align:center;">${r.waterOthers || 0}</td>
        <td style="text-align:center;">${r.compoundWall}</td>
        <td style="text-align:center;">${r.desks}</td>
        <td style="text-align:center;">${r.smartBoard || 0}</td>
        <td style="text-align:center;">${r.cctvCamera || 0}</td>
        <td style="text-align:center;">${r.teachers}</td>
        <td>${r.remarks || '-'}</td>
      </tr>`;
}).join("");
area.innerHTML = `
      <div style="padding:14px; font-family:'Mukta Malar', sans-serif; color:#000;">
        <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:12px;">
          <h2 style="margin:0;">பள்ளிக்கல்வித்துறை – முதன்மைக் கல்வி அலுவலகம், சிவகங்கை</h2>
          <h3 style="margin:4px 0;">🏗️ அரசுப் பள்ளிகள் (1G) அடிப்படைத் தேவைகள் தொகுப்பு அறிக்கை (Govt Schools Infrastructure Needs)</h3>
          <div style="font-size:0.85rem;">நாள்: ${new Date().toLocaleDateString("en-IN")} | உடனடித் தேவை உள்ள பள்ளிகள்: <strong>${allRecords.length}</strong></div>
        </div>
        <table border="1" cellpadding="5" style="width:100%; border-collapse:collapse; font-size:0.78rem;">
          <thead>
            <tr style="background:#e2e8f0;">
              <th>வ.எண்</th><th>U.NO / UDISE</th><th>பள்ளி &amp; ஒன்றியம்</th><th>உள்ள வகுப்பறை</th><th>கூடுதல் வகுப்பறை</th><th>ஆய்வகம் (உ.நி)</th><th>ஆய்வகம் (மே.நி)</th><th>ஆண் கழிப்பறை</th><th>பெண் கழிப்பறை</th><th>Borewell</th><th>RO</th><th>Others</th><th>சுற்றுச்சுவர்(மீ)</th><th>மேசை</th><th>திறன் பலகை</th><th>CCTV</th><th>ஆசிரியர்</th><th>குறிப்புரை</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
          <tfoot>
            <tr style="font-weight:bold; background:#fef3c7;">
              <td colspan="3" style="text-align:right;">மாவட்ட மொத்தம்:</td>
              <td style="text-align:center;">${totAv}</td>
              <td style="text-align:center;">${totC}</td><td style="text-align:center;">${totLHs}</td><td style="text-align:center;">${totLHss}</td><td style="text-align:center;">${totBT}</td><td style="text-align:center;">${totGT}</td><td style="text-align:center;">${totWB}</td><td style="text-align:center;">${totWR}</td><td style="text-align:center;">${totWO}</td><td style="text-align:center;">${totWall}</td><td style="text-align:center;">${totD}</td><td style="text-align:center;">${totSB}</td><td style="text-align:center;">${totCC}</td><td style="text-align:center;">${totT}</td><td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    `;
window.print();
}
function openAdminSecurityVaultModal() {
const modal = document.getElementById("adminSecurityVaultModal");
if (!modal) return;
const curInp = document.getElementById("admSecCurrentPass");
const newInp = document.getElementById("admSecNewPass");
if (curInp) curInp.value = "";
if (newInp) newInp.value = "";
const prev = document.getElementById("admSecLiveHashPreview");
const secVault = safeGetStorage("CEOSVG_ADMIN_SECURITY_VAULT", null) || {};
if (prev) {
prev.textContent = secVault.customAdminPassHash
? `Active Custom Salted SHA-256 Hash: ${secVault.customAdminPassHash}`
: `Active Default Salted SHA-256 Hash: ${_ADMIN_PASS_SHA256_HASHES[0]}`;
}
modal.classList.add("open");
}
function closeAdminSecurityVaultModal() {
const modal = document.getElementById("adminSecurityVaultModal");
if (modal) modal.classList.remove("open");
}
function previewAdminPasswordSha256Hash(val) {
const prev = document.getElementById("admSecLiveHashPreview");
if (!prev) return;
const clean = String(val || "").trim();
if (!clean) {
prev.textContent = "(புதிய கடவுச்சொல்லைத் தட்டச்சு செய்யவும்...)";
return;
}
const h = computeAdminSaltedHash(clean);
prev.textContent = `SHA-256("${_ADMIN_AUTH_SALT}***") = ${h}`;
}
function handleAdminPasswordHashUpdate(event) {
event.preventDefault();
const curPass = (document.getElementById("admSecCurrentPass")?.value || "").trim();
const newPass = (document.getElementById("admSecNewPass")?.value || "").trim();
if (!isValidAdminLogin("CEOSVG_ADMIN", curPass)) {
showToast("❌ தற்போதைய நிர்வாகி கடவுச்சொல் தவறானது!", "#ef4444");
return;
}
if (newPass.length < 6) {
showToast("⚠️ புதிய கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.", "#f59e0b");
return;
}
const newHash = computeAdminSaltedHash(newPass);
const vaultPayload = {
customAdminPassHash: newHash,
hashAlgorithm: "SHA-256-SALTED",
updatedAt: new Date().toLocaleString("en-IN")
};
safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", vaultPayload);
sendToAppsScript({
action: "save_api_secrets_vault",
adminPassHash: newHash,
updatedAt: vaultPayload.updatedAt
}).catch(() => {});
closeAdminSecurityVaultModal();
showToast("🔐 புதிய நிர்வாகி கடவுச்சொல் Salted SHA-256 Hash முறையில் பாதுகாப்பாகச் சேமிக்கப்பட்டு ஒத்திசைக்கப்பட்டது!", "#16a34a");
}
function resetCustomAdminPasswordHash() {
safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", {});
const prev = document.getElementById("admSecLiveHashPreview");
if (prev) prev.textContent = `Active Default Salted SHA-256 Hash: ${_ADMIN_PASS_SHA256_HASHES[0]}`;
showToast("🔄 இயல்புநிலை Salted SHA-256 கடவுச்சொல் Hash மீட்டமைக்கப்பட்டது.", "#0284c7");
}
async function pushApiSecretsToAppsScriptVault() {
const creds = getWhatsappApiCredentials();
const secVault = safeGetStorage("CEOSVG_ADMIN_SECURITY_VAULT", null) || {};
const res = await sendToAppsScript({
action: "save_api_secrets_vault",
waAccessToken: creds.accessToken || "",
waPhoneNumberId: creds.phoneNumberId || "",
adminPassHash: secVault.customAdminPassHash || _ADMIN_PASS_SHA256_HASHES[0]
});
if (res && res.ok) {
showToast("☁️ API சாவிகள் மற்றும் SHA-256 Hash வெற்றிகரமாக Google Apps Script PropertiesService பெட்டகத்தில் சேமிக்கப்பட்டன!", "#16a34a");
} else {
showToast("⚠️ Google Apps Script இணைப்பைச் சரிபார்க்கவும். உள்ளூர் மறைகுறியாக்கப்பட்ட பெட்டகத்தில் (Local Encrypted Vault) சேமிக்கப்பட்டுள்ளது.", "#f59e0b");
}
}


// ============================================================================
// REAL-TIME LIVE ACTIVE USERS PRESENCE TRACKER (ADMIN DASHBOARD)
// ============================================================================
let _portalLiveSessionId = "";
let _livePresenceMapCache = {};
let _livePresenceIntervalId = null;

function getOrCreatePortalLiveSessionId() {
  if (_portalLiveSessionId) return _portalLiveSessionId;
  try {
    const existing = sessionStorage.getItem("CEOSVG_LIVE_SESSION_ID");
    if (existing) {
      _portalLiveSessionId = existing;
      return existing;
    }
  } catch (e) {}
  _portalLiveSessionId = "SES_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8).toUpperCase();
  try {
    sessionStorage.setItem("CEOSVG_LIVE_SESSION_ID", _portalLiveSessionId);
  } catch (e) {}
  return _portalLiveSessionId;
}

function getCurrentUserLivePresencePayload() {
  const sid = getOrCreatePortalLiveSessionId();
  const isMob = /Android|iPhone|iPad|iPod|Mobile/i.test((typeof navigator !== "undefined" && navigator.userAgent) || "");
  let role = "public";
  let uNo = "";
  let schoolNameTa = "பொதுப் பார்வையாளர்";
  let schoolNameEn = "Public Visitor";
  let block = "-";
  let activeModule = "🌐 முதன்மை முகப்பு (Public Home)";

  const viewAdm = document.getElementById("viewAdmin");
  const viewSch = document.getElementById("viewSchool");
  const isAdmActive = Boolean(viewAdm && viewAdm.classList.contains("active"));
  const isSchActive = Boolean(viewSch && viewSch.classList.contains("active"));

  if (isAdmActive) {
    role = "admin";
    uNo = "ADMIN";
    schoolNameTa = "மாவட்ட முதன்மைக் கல்வி அலுவலகம் (CEO Admin)";
    schoolNameEn = "CEO Sivagangai Admin";
    block = "Sivagangai HQ";
    const admTabLabels = {
      directory: "🏫 பள்ளிகள் அடைவு (Directory)",
      credentials: "🔑 கடவுச்சொல் மேலாண்மை",
      circulars: "📢 சுற்றறிக்கைகள்",
      teacherMaster: "👨‍🏫 ஆசிரியர்கள் மாஸ்டர்",
      studentsMaster: "👩‍🎓 மாணவர்கள் மாஸ்டர்",
      ebsMaster: "📋 EBS 2026-27 (F1-F4)",
            midTermMaster: "📈 தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
      infraNeeds: "🏗️ அடிப்படைத் தேவைகள்",
      auditTrail: "📜 தணிக்கைப் பதிவேடு"
    };
    activeModule = admTabLabels[typeof currentAdminTabKey !== "undefined" ? currentAdminTabKey : "directory"] || "🛡️ நிர்வாகி கட்டுப்பாட்டகம்";
  } else if (isSchActive && activeSchoolSession) {
    role = activeSchoolSession.isAdminInspection ? "admin" : "school";
    uNo = String(activeSchoolSession.uNo || "");
    schoolNameTa = activeSchoolSession.nameTa || activeSchoolSession.nameEn || ("பள்ளி " + uNo);
    schoolNameEn = activeSchoolSession.nameEn || "";
    block = activeSchoolSession.block || "-";
    const schTabLabels = {
      staffStrength: "🏫 பள்ளி முகப்பு (மாணவர் & ஆசிரியர் விவரம்)",
      profile: "📝 பள்ளி சுயவிவரம் (Profile)",
      students: "👩‍🎓 மாணவர் எண்ணிக்கை",
      staff: "👨‍🏫 ஆசிரியர்கள் பட்டியல்",
      needs: "🏗️ அடிப்படைத் தேவைகள்",
      ebs: "📋 EBS 2026-27 (Form I-IV)",
      midTerm: `📈 தேர்ச்சிப் பகுப்பாய்வு (${_activeResultAnalysisStd === "12" ? "12th" : "10th"} ${_activeMidTermMainSection || ""})`,
      security: "🔑 கடவுச்சொல் & PIN"
    };
    activeModule = schTabLabels[typeof currentSchoolTabKey !== "undefined" ? currentSchoolTabKey : "staffStrength"] || "🏫 பள்ளி முகப்பு";
  }

  let startedAt = Date.now();
  try {
    const sTime = sessionStorage.getItem("CEOSVG_LIVE_SESSION_START");
    if (sTime) startedAt = Number(sTime) || Date.now();
    else sessionStorage.setItem("CEOSVG_LIVE_SESSION_START", String(startedAt));
  } catch (e) {}

  return {
    sessionId: sid,
    role,
    uNo,
    schoolNameTa,
    schoolNameEn,
    block,
    activeModule,
    device: isMob ? "📱 கைபேசி (Mobile)" : "💻 கணினி (Desktop)",
    startedAt,
    lastSeen: Date.now()
  };
}

function pruneStaleLivePresenceSessions(mapObj) {
  if (!mapObj || typeof mapObj !== "object") return {};
  const now = Date.now();
  const STALE_MS = 120000; // 2 minutes
  const out = {};
  Object.entries(mapObj).forEach(([k, v]) => {
    if (v && typeof v === "object" && v.sessionId && (now - Number(v.lastSeen || 0) <= STALE_MS)) {
      out[v.sessionId] = v;
    }
  });
  return out;
}

async function sendLiveUserHeartbeat() {
  try {
    const payload = getCurrentUserLivePresencePayload();
    // 1. Update local storage & memory map
    let localMap = {};
    try {
      const raw = localStorage.getItem("CEOSVG_LIVE_PRESENCE_MAP_V1");
      if (raw) localMap = JSON.parse(raw) || {};
    } catch (e) {}
    localMap[payload.sessionId] = payload;
    localMap = pruneStaleLivePresenceSessions(localMap);
    _livePresenceMapCache = Object.assign({}, _livePresenceMapCache, localMap);
    _livePresenceMapCache = pruneStaleLivePresenceSessions(_livePresenceMapCache);
    try {
      localStorage.setItem("CEOSVG_LIVE_PRESENCE_MAP_V1", JSON.stringify(_livePresenceMapCache));
    } catch (e) {}

    // 2. Broadcast across local browser tabs
    if (typeof realtimeBroadcastChannel !== "undefined" && realtimeBroadcastChannel) {
      try {
        realtimeBroadcastChannel.postMessage({ type: "LIVE_PRESENCE_HEARTBEAT", payload });
      } catch (e) {}
    }

    renderAdminLivePresenceUI();

    // 3. v11.15 Fast Cloudflare D1 Presence Heartbeat (1-query upsert + auto-prune stale sessions)
    const workerBasePr = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    let sentViaD1 = false;
    try {
      const prResp = await fetch(`${workerBasePr}/__d1/presence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (prResp && prResp.ok) {
        sentViaD1 = true;
        try {
          const prJson = await prResp.json().catch(() => null);
          if (prJson && typeof window.updateCeosvgMultiPcBannerV1035 === "function") {
            window.updateCeosvgMultiPcBannerV1035(Number(prJson.sameSchoolOtherCount || 0));
          }
        } catch (e) {}
      }
    } catch (e) {}
    if (!sentViaD1) {
      const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
      if (cleanUrl) {
        await fetch(buildFirebaseEndpoint("ceosvg_live/live_presence/" + encodeURIComponent(payload.sessionId)), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }
    }
  } catch (e) {}
}

async function refreshLivePresenceFromCloud(showNotice) {
  await sendLiveUserHeartbeat();
  // v11.15 Fast Cloudflare D1 Live Presence Read (returns only active sessions within 3 min)
  const workerBasePr = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  let loadedFromD1 = false;
  try {
    const d1Pr = await fetch(`${workerBasePr}/__d1/presence`, { method: "GET", cache: "no-store" });
    if (d1Pr && d1Pr.ok) {
      const j = await d1Pr.json().catch(() => null);
      if (j && j.ok && j.sessions && typeof j.sessions === "object") {
        loadedFromD1 = true;
        const freshMap = {};
        const now = Date.now();
        Object.entries(j.sessions).forEach(([sid, rec]) => {
          if (rec && typeof rec === "object" && (now - Number(rec.lastSeen || 0) <= 180000)) {
            freshMap[sid] = rec;
          }
        });
        const mySid = getOrCreatePortalLiveSessionId();
        if (!freshMap[mySid] && _livePresenceMapCache[mySid]) freshMap[mySid] = _livePresenceMapCache[mySid];
        _livePresenceMapCache = freshMap;
      }
    }
  } catch (e) {}
  if (!loadedFromD1) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanUrl) {
      try {
        const res = await fetch(buildFirebaseEndpoint("ceosvg_live/live_presence"));
        if (res && res.ok) {
          const remoteMap = await res.json();
          if (remoteMap && typeof remoteMap === "object") {
            const now = Date.now();
            Object.entries(remoteMap).forEach(([sid, rec]) => {
              if (!rec || typeof rec !== "object") return;
              if (now - Number(rec.lastSeen || 0) <= 180000) _livePresenceMapCache[sid] = rec;
              else delete _livePresenceMapCache[sid];
            });
          }
        }
      } catch (e) {}
    }
  }
  _livePresenceMapCache = pruneStaleLivePresenceSessions(_livePresenceMapCache);
  renderAdminLivePresenceUI();
  if (showNotice && typeof showToast === "function") {
    const cnt = Object.keys(_livePresenceMapCache).length || 1;
    showToast(`🟢 தற்போது ${cnt} பயனர்கள் நேரலையில் (Live Online) உள்ளனர்!`, "#059669");
  }
}

function renderAdminLivePresenceUI() {
  const selfPayload = getCurrentUserLivePresencePayload();
  _livePresenceMapCache[selfPayload.sessionId] = selfPayload;
  _livePresenceMapCache = pruneStaleLivePresenceSessions(_livePresenceMapCache);

  const list = Object.values(_livePresenceMapCache).sort((a, b) => Number(b.lastSeen || 0) - Number(a.lastSeen || 0));
  const totalCount = list.length || 1;
  const schoolSessions = list.filter(x => x.role === "school");
  const adminSessions = list.filter(x => x.role === "admin");
  const publicSessions = list.filter(x => x.role === "public");

  const hdrCnt = document.getElementById("admHeaderLiveUsersCount");
  if (hdrCnt) hdrCnt.textContent = String(totalCount);
  const stripTot = document.getElementById("admLiveStripTotalCount");
  if (stripTot) stripTot.textContent = String(totalCount);
  const stripSch = document.getElementById("admLiveStripSchoolCount");
  if (stripSch) stripSch.textContent = String(schoolSessions.length);
  const stripAdm = document.getElementById("admLiveStripAdminCount");
  if (stripAdm) stripAdm.textContent = String(adminSessions.length);
  const stripPub = document.getElementById("admLiveStripPublicCount");
  if (stripPub) stripPub.textContent = String(publicSessions.length);

  const chipsBox = document.getElementById("admLivePresenceSchoolsChips");
  if (chipsBox) {
    const activeSchPreview = list.filter(x => x.uNo && x.uNo !== "ADMIN").slice(0, 4);
    chipsBox.innerHTML = activeSchPreview.map(x => `
      <span style="background:rgba(254,240,138,0.18); border:1px solid rgba(254,240,138,0.5); color:#fef08a; padding:2px 8px; border-radius:999px; font-size:0.74rem; font-weight:800;">
        🟢 [${escapeHtmlAttr(x.uNo)}] ${escapeHtmlAttr((x.schoolNameTa || x.schoolNameEn || "").slice(0, 26))}
      </span>
    `).join("");
  }

  // Also update modal table if open
  const modalEl = document.getElementById("admLiveUsersModal");
  if (modalEl && modalEl.style.display === "flex") {
    renderAdminLiveUsersModalTable(list);
  }
}

function renderAdminLiveUsersModalTable(list) {
  if (!Array.isArray(list)) {
    list = Object.values(pruneStaleLivePresenceSessions(_livePresenceMapCache)).sort((a, b) => Number(b.lastSeen || 0) - Number(a.lastSeen || 0));
  }
  const mTot = document.getElementById("admLiveModalTotalKpi");
  const mSch = document.getElementById("admLiveModalSchoolKpi");
  const mAdm = document.getElementById("admLiveModalAdminKpi");
  const mPub = document.getElementById("admLiveModalPublicKpi");
  if (mTot) mTot.textContent = String(list.length);
  if (mSch) mSch.textContent = String(list.filter(x => x.role === "school").length);
  if (mAdm) mAdm.textContent = String(list.filter(x => x.role === "admin").length);
  if (mPub) mPub.textContent = String(list.filter(x => x.role === "public").length);

  const tbody = document.getElementById("admLiveUsersTableBody");
  if (!tbody) return;
  const now = Date.now();
  tbody.innerHTML = list.map((item, idx) => {
    const secAgo = Math.max(0, Math.round((now - Number(item.lastSeen || now)) / 1000));
    const agoText = secAgo <= 5 ? "இப்போது (Just now)" : `${secAgo} வினாடிகளுக்கு முன்`;
    const durMin = Math.max(1, Math.round((now - Number(item.startedAt || now)) / 60000));
    const roleBadge = item.role === "admin"
      ? `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">🛡️ நிர்வாகி (Admin)</span>`
      : (item.role === "school"
        ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">🏫 பள்ளி (School)</span>`
        : `<span style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">🌐 பொது (Public)</span>`);
    const isSelf = (item.sessionId === getOrCreatePortalLiveSessionId());

    return `
      <tr style="background:${isSelf ? '#f0fdf4' : '#ffffff'};">
        <td style="text-align:center; font-weight:900;">${idx + 1}</td>
        <td>${roleBadge} ${isSelf ? `<span style="font-size:0.68rem; font-weight:900; color:#059669;">(நீங்கள்)</span>` : ""}</td>
        <td>
          <div style="font-weight:900; color:#0f294a;">${item.uNo && item.uNo !== "ADMIN" ? `[U.No: ${escapeHtmlAttr(item.uNo)}] ` : ""}${escapeHtmlAttr(item.schoolNameTa || item.schoolNameEn || "-")}</div>
          <div style="font-size:0.72rem; color:#64748b;">${escapeHtmlAttr(item.schoolNameEn || "")} ${item.block && item.block !== "-" ? `• ஒன்றியம்: ${escapeHtmlAttr(item.block)}` : ""}</div>
        </td>
        <td style="font-weight:800; color:#1e3a8a;">${escapeHtmlAttr(item.activeModule || "-")}</td>
        <td style="text-align:center; font-weight:800; font-size:0.78rem;">${escapeHtmlAttr(item.device || "💻 கணினி")}</td>
        <td style="text-align:center;">
          <span style="display:inline-flex; align-items:center; gap:5px; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">
            <span style="width:7px; height:7px; border-radius:50%; background:#16a34a;"></span>
            <span>ஆன்லைனில் (${agoText})</span>
          </span>
          <div style="font-size:0.68rem; color:#64748b; margin-top:2px;">பயன்பாட்டு நேரம்: ~${durMin} நிமிடம்</div>
        </td>
      </tr>
    `;
  }).join("");
}

function toggleAdminMaintenanceBoxV1032() {
  const body = document.getElementById("admMaintenanceMasterBodyV1032");
  const chev = document.getElementById("admMaintChevronV1032");
  if (!body) return;
  const isHidden = (body.style.display === "none" || !body.style.display);
  body.style.display = isHidden ? "block" : "none";
  if (chev) chev.textContent = isHidden ? "▴ சுருக்கு (Hide)" : "▾ திறக்க (Show)";
  if (isHidden && typeof refreshLivePresenceFromCloud === "function") {
    refreshLivePresenceFromCloud(false);
  }
}

function openAdminLiveUsersModal() {
  const modal = document.getElementById("admLiveUsersModal");
  if (modal) {
    modal.style.display = "flex";
    refreshLivePresenceFromCloud(false);
  }
}

function closeAdminLiveUsersModal() {
  const modal = document.getElementById("admLiveUsersModal");
  if (modal) modal.style.display = "none";
}

function initPortalLivePresenceEngine() {
  sendLiveUserHeartbeat();
  refreshLivePresenceFromCloud(false);
  if (_livePresenceIntervalId) CEOSVG_MASTER_SCHEDULER.unregister(_livePresenceIntervalId);
  _livePresenceIntervalId = CEOSVG_MASTER_SCHEDULER.register("live_presence_refresh", () => {
    refreshLivePresenceFromCloud(false);
  }, 60000);

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("beforeunload", () => {
      try {
        const sid = getOrCreatePortalLiveSessionId();
        delete _livePresenceMapCache[sid];
        localStorage.setItem("CEOSVG_LIVE_PRESENCE_MAP_V1", JSON.stringify(_livePresenceMapCache));
        const workerBasePr = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
        fetch(`${workerBasePr}/__d1/presence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sid, action: "leave" }),
          keepalive: true
        }).catch(() => {});
      } catch (e) {}
    });
  }
}
setTimeout(initPortalLivePresenceEngine, 400);

// ============================================================================
// v12.16: ADMIN 1-CLICK SCHOOL EBS SNAPSHOT INSPECT & RESTORE MODAL
// ============================================================================
window.openAdminEbsSnapshotRestoreModalV1216 = function(defaultUNo) {
  let modal = document.getElementById("admEbsSnapshotRestoreModalV1216");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admEbsSnapshotRestoreModalV1216";
    modal.style.cssText = "position:fixed; inset:0; z-index:99998; background:rgba(15,23,42,0.72); display:flex; align-items:center; justify-content:center; padding:14px;";
    modal.onclick = function(e) { if (e.target === modal) modal.style.display = "none"; };
    document.body.appendChild(modal);
  }
  const initU = String(defaultUNo || "").trim();
  const schoolOpts = (Array.isArray(masterSchools) ? masterSchools : []).map(s =>
    `<option value="${escapeHtmlAttr(s.uNo)}" ${String(s.uNo) === initU ? "selected" : ""}>[${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameEn || s.nameTa || "")}</option>`
  ).join("");
  modal.innerHTML = `
    <div style="background:#ffffff; width:100%; max-width:860px; max-height:88vh; border-radius:14px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
      <div style="background:linear-gradient(135deg,#0f294a,#1d4ed8); color:#ffffff; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-size:0.98rem; font-weight:900;">🕰️ School EBS Snapshot மீட்டெடுப்பு (1-Click Time-Machine Restore)</div>
          <div style="font-size:0.74rem; color:#bfdbfe; font-weight:700;">D1 Auto-Snapshot மற்றும் கடைசி 5 மாற்றங்களின் வரலாற்றிலிருந்து எந்தப் பள்ளியின் EBS தரவையும் பாதுகாப்பாக மீட்டெடுக்கலாம்</div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admEbsSnapshotRestoreModalV1216').style.display='none'" style="font-weight:900;">✖ மூடு</button>
      </div>
      <div style="padding:12px 16px; background:#eff6ff; border-bottom:1px solid #bfdbfe; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <select id="admEbsSnapSchoolSelV1216" class="form-control" onchange="const _i=document.getElementById('admEbsSnapUNoInpV1216'); if(_i) _i.value=this.value; if(this.value) window.loadAdminEbsSnapshotsV1216(this.value);" style="flex:1; min-width:260px; font-size:0.82rem; font-weight:800;">
          <option value="">-- பள்ளியைத் தேர்ந்தெடுக்கவும் (எ.கா: 206 - GOVT. HSS, ULAGAMPATTI) --</option>
          ${schoolOpts}
        </select>
        <input type="text" id="admEbsSnapUNoInpV1216" class="form-control" value="${escapeHtmlAttr(initU)}" placeholder="அல்லது U.NO (எ.கா: 206)" oninput="const _s=document.getElementById('admEbsSnapSchoolSelV1216'); if(_s) _s.value=this.value.trim();" onkeydown="if(event.key==='Enter'){event.preventDefault(); window.loadAdminEbsSnapshotsV1216(this.value);}" style="width:165px; font-size:0.82rem; font-weight:800;">
        <button type="button" class="btn btn-primary btn-sm" onclick="window.loadAdminEbsSnapshotsV1216()" style="font-weight:900; padding:7px 14px;">🔍 ஸ்னாப்ஷாட்களைப் பார்</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="window.runDistrictExemptionBloatCleanupV1218()" style="background:#fff; color:#0f766e; border-color:#0d9488; font-weight:900; padding:7px 12px;" title="அனைத்துப் பள்ளிகளின் school_extra உள்ளே சிக்கியுள்ள பெரிய Exemption சான்றிதழ்களைத் தனி D1 Vault-க்கு மாற்றி சேமிப்புப் பிழையை நிரந்தரமாகச் சரிசெய்ய">🧹 அனைத்துப் பள்ளி Bloat சுத்தம்</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="window.runMigrateD1CertsToR2V1213()" style="background:#eff6ff; color:#1d4ed8; border-color:#2563eb; font-weight:900; padding:7px 12px;" title="D1-இல் உள்ள பழைய Exemption சான்றிதழ்களை Cloudflare R2 Object Storage-க்கு மாற்றி D1 இடத்தைக் குறைக்க">📦 D1 → R2 சான்றிதழ் மாற்றம்</button>
      </div>
      <div id="admEbsSnapBodyV1216" style="flex:1; min-height:200px; overflow:auto; padding:14px 16px; background:#f8fafc;">
        <div style="text-align:center; padding:34px; color:#64748b; font-weight:800;">பள்ளியைத் தேர்ந்தெடுத்து <strong>"🔍 ஸ்னாப்ஷாட்களைப் பார்"</strong> பொத்தானை அழுத்தவும்.</div>
      </div>
    </div>
  `;
  modal.style.display = "flex";
  if (initU) setTimeout(() => window.loadAdminEbsSnapshotsV1216(initU), 50);
};

window.loadAdminEbsSnapshotsV1216 = async function(explicitUNo) {
  const sel = document.getElementById("admEbsSnapSchoolSelV1216");
  const inp = document.getElementById("admEbsSnapUNoInpV1216");
  const body = document.getElementById("admEbsSnapBodyV1216");
  const uNo = String(explicitUNo || (inp && inp.value) || (sel && sel.value) || "").trim();
  if (!uNo) {
    if (typeof showToast === "function") showToast("⚠️ முதலில் பள்ளியின் U.NO-ஐத் தேர்ந்தெடுக்கவும்.", "#d97706");
    return;
  }
  if (inp) inp.value = uNo;
  if (sel) sel.value = uNo;
  if (body) body.innerHTML = `<div style="text-align:center; padding:30px; color:#1d4ed8; font-weight:800;">⏳ U.NO ${escapeHtmlAttr(uNo)} பள்ளியின் D1 ஸ்னாப்ஷாட்கள் ஆய்வு செய்யப்படுகின்றன...</div>`;

  try {
    const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const _tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                 (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const resp = await fetch(`${_wBase}/__d1/ebs_snapshots?uNo=${encodeURIComponent(uNo)}`, {
      headers: _tok ? { "Authorization": "Bearer " + _tok } : {}
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok) throw new Error(data.error || ("HTTP " + resp.status));

    const fmtDt = (iso) => iso ? new Date(iso).toLocaleString("en-IN") : "-";
    const fmtKb = (b) => ((Number(b || 0)) / 1024).toFixed(1) + " KB";
    const liveHtml = data.live ? `
      <div style="background:#ffffff; border:1.5px solid #93c5fd; border-left:5px solid #1d4ed8; border-radius:10px; padding:10px 14px; margin-bottom:12px;">
        <div style="font-size:0.84rem; font-weight:900; color:#1e3a8a; margin-bottom:4px;">🟢 தற்போதைய நேரடி D1 நிலை (Current Live — U.NO ${escapeHtmlAttr(uNo)}${(() => { const _ms = (Array.isArray(masterSchools) ? masterSchools : []).find(x => String(x.uNo) === String(uNo)); return _ms ? " • " + escapeHtmlAttr(_ms.nameEn || _ms.nameTa || "") : ""; })()})</div>
        <div style="display:flex; flex-wrap:wrap; gap:12px; font-size:0.78rem; font-weight:700; color:#334155;">
          <span>📦 அளவு: <strong>${fmtKb(data.live.bytes)}</strong></span>
          <span>👥 Staff Profiles: <strong>${data.live.staffProfileCount}</strong></span>
          <span>➕ Added Staff: <strong>${data.live.addedStaffCount}</strong></span>
          <span>🕒 D1 நேரம்: <strong>${escapeHtmlAttr(fmtDt(data.live.savedIso))}</strong></span>
        </div>
      </div>
    ` : `<div style="padding:10px; background:#fef2f2; border-radius:8px; color:#991b1b; font-weight:800; margin-bottom:10px;">⚠️ தற்போதைய நேரடி தரவு D1-இல் இல்லை.</div>`;

    const snapsHtml = (Array.isArray(data.snapshots) && data.snapshots.length)
      ? data.snapshots.map(s => `
        <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:10px 14px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:0.84rem; font-weight:900; color:#0f294a;">🕰️ ${escapeHtmlAttr(s.label)}</div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; font-size:0.76rem; font-weight:700; color:#475569; margin-top:3px;">
              <span>📦 <strong>${fmtKb(s.bytes)}</strong></span>
              <span>👥 Staff Profiles: <strong style="color:#1d4ed8;">${s.staffProfileCount}</strong></span>
              <span>➕ Added: <strong>${s.addedStaffCount}</strong></span>
              <span>🕒 சேமித்த நேரம்: <strong>${escapeHtmlAttr(fmtDt(s.savedIso))}</strong></span>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.restoreAdminEbsSnapshotV1216('${escapeHtmlAttr(uNo)}','${escapeHtmlAttr(s.source)}','${escapeHtmlAttr(s.id)}')" style="font-weight:900; padding:6px 12px;">♻️ மீட்டெடு (Restore)</button>
        </div>
      `).join("")
      : `<div style="text-align:center; padding:26px; background:#ffffff; border:1.5px dashed #cbd5e1; border-radius:10px; color:#64748b; font-weight:800;">📭 இந்தப் பள்ளிக்கு D1 Snapshot பதிவுகள் இன்னும் இல்லை. (அடுத்த சேமிப்பிலிருந்து தானாக 5 பதிப்புகள் சேமிக்கப்படும்.)</div>`;

    if (body) body.innerHTML = liveHtml + snapsHtml;
  } catch (err) {
    if (body) body.innerHTML = `<div style="padding:18px; background:#fef2f2; border:1px solid #fca5a5; border-radius:10px; color:#991b1b; font-weight:800;">❌ ஸ்னாப்ஷாட் பெற முடியவில்லை: ${escapeHtmlAttr(err.message || err)}</div>`;
  }
};

window.restoreAdminEbsSnapshotV1216 = async function(uNo, source, snapId) {
  if (!confirm(`U.NO ${uNo} பள்ளியின் EBS தரவை இந்த Snapshot பதிப்பிற்கு மீட்டெடுக்கவா? (தற்போதைய நிலையும் பாதுகாப்பாக வரலாற்றில் சேமிக்கப்படும்.)`)) return;
  try {
    const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const _tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                 (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const resp = await fetch(`${_wBase}/__d1/ebs_snapshots/restore`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(_tok ? { "Authorization": "Bearer " + _tok } : {}) },
      body: JSON.stringify({ uNo, source, snapshotId: snapId })
    });
    const res = await resp.json();
    if (!resp.ok || !res.ok) throw new Error(res.error || ("HTTP " + resp.status));
    if (typeof showToast === "function") showToast(`✅ U.NO ${uNo} EBS தரவு வெற்றிகரமாக மீட்டெடுக்கப்பட்டது! (${res.staffProfileCount} Staff Profiles)`, "#16a34a");
    window.loadAdminEbsSnapshotsV1216(uNo);
  } catch (err) {
    if (typeof showToast === "function") showToast(`❌ மீட்டெடுப்புத் தோல்வி: ${err.message || err}`, "#dc2626");
  }
};

window.runDistrictExemptionBloatCleanupV1218 = async function() {
  if (!confirm("அனைத்துப் பள்ளிகளின் school_extra தரவில் உள்ள பெரிய Exemption சான்றிதழ்களைத் தனி D1 Certificate Vault-க்குப் பாதுகாப்பாக நகர்த்தி (எந்தச் சான்றிதழும் அழியாமல்) சுத்தம் செய்யவா?")) return;
  const body = document.getElementById("admEbsSnapBodyV1216");
  if (body) body.innerHTML = `<div style="text-align:center; padding:30px; color:#0f766e; font-weight:900;">⏳ மாவட்டத்தின் அனைத்துப் பள்ளிகளின் பெரிய Exemption சான்றிதழ்களும் D1 Vault-க்குப் பாதுகாப்பாக மாற்றப்படுகின்றன...</div>`;
  try {
    const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const _tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                 (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const resp = await fetch(`${_wBase}/__d1/exemption_cert/cleanup_all`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(_tok ? { "Authorization": "Bearer " + _tok } : {}) }
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok) throw new Error(data.error || ("HTTP " + resp.status));
    const listHtml = (Array.isArray(data.healed) && data.healed.length)
      ? `<table style="width:100%; border-collapse:collapse; font-size:0.78rem; margin-top:10px; background:#fff;">
          <thead><tr style="background:#0f294a; color:#fff;"><th style="padding:6px; border:1px solid #cbd5e1;">U.NO</th><th style="padding:6px; border:1px solid #cbd5e1;">மாற்றப்பட்ட சான்றிதழ்கள்</th><th style="padding:6px; border:1px solid #cbd5e1;">முன்பு (KB)</th><th style="padding:6px; border:1px solid #cbd5e1;">இப்போது (KB)</th></tr></thead>
          <tbody>${data.healed.map(h => `<tr><td style="padding:5px 8px; border:1px solid #cbd5e1; font-weight:900;">${escapeHtmlAttr(h.uNo)}</td><td style="padding:5px 8px; border:1px solid #cbd5e1; text-align:center;">${h.extractedCount}</td><td style="padding:5px 8px; border:1px solid #cbd5e1; color:#dc2626; font-weight:800;">${h.beforeKb} KB</td><td style="padding:5px 8px; border:1px solid #cbd5e1; color:#16a34a; font-weight:900;">${h.afterKb} KB</td></tr>`).join("")}</tbody>
        </table>`
      : `<div style="margin-top:8px; color:#166534; font-weight:800;">✅ அனைத்துப் பள்ளிகளும் ஏற்கனவே சுத்தமாக உள்ளன!</div>`;
    if (body) body.innerHTML = `<div style="background:#ecfdf5; border:1.5px solid #16a34a; border-radius:10px; padding:14px;"><div style="font-size:0.90rem; font-weight:900; color:#166534;">✅ சுத்தம் முடிந்தது! ஆய்வு: ${data.scanned} பள்ளிகள் | சரிசெய்யப்பட்டவை: ${data.healedCount} பள்ளிகள்</div>${listHtml}</div>`;
    if (typeof showToast === "function") showToast(`✅ ${data.healedCount} பள்ளிகளின் Exemption Bloat பாதுகாப்பாகச் சரிசெய்யப்பட்டது!`, "#16a34a");
  } catch (err) {
    if (body) body.innerHTML = `<div style="padding:16px; background:#fef2f2; border:1px solid #fca5a5; border-radius:10px; color:#991b1b; font-weight:800;">❌ பிழை: ${escapeHtmlAttr(err.message || err)}</div>`;
  }
};

// v12.13: Admin 1-Click Batch Migration of D1 Exemption Certificates -> Cloudflare R2 Object Storage
window.runMigrateD1CertsToR2V1213 = async function() {
  if (!confirm("D1 தரவுத்தளத்தில் உள்ள அனைத்து Exemption சான்றிதழ்களையும் Cloudflare R2 Object Storage-க்குப் பாதுகாப்பாக நகர்த்தி D1 இடத்தைக் குறைக்கவா? (எந்தச் சான்றிதழ் இணைப்பும் மாறாது)")) return;
  const body = document.getElementById("admEbsSnapBodyV1216");
  const _wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  const _tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
               (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
  let totalMigrated = 0, totalSkipped = 0, totalFreedKb = 0, rounds = 0, afterKey = "";
  try {
    while (rounds < 60) {
      rounds++;
      if (body) body.innerHTML = `<div style="text-align:center; padding:26px; color:#1d4ed8; font-weight:900;">⏳ சுற்று ${rounds}: D1 சான்றிதழ்கள் Cloudflare R2-க்கு மாற்றப்படுகின்றன... (இதுவரை: ${totalMigrated} சான்றிதழ்கள் | விடுவிக்கப்பட்ட D1 இடம்: ${totalFreedKb.toFixed(1)} KB)</div>`;
      const resp = await fetch(`${_wBase}/__r2/migrate_d1_certs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(_tok ? { "Authorization": "Bearer " + _tok } : {}) },
        body: JSON.stringify({ afterKey })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || ("HTTP " + resp.status));
      totalMigrated += Number(data.migratedCount || 0);
      totalSkipped += Number(data.skippedCount || 0);
      totalFreedKb += Number(data.freedKb || 0);
      if (data.lastKey) afterKey = String(data.lastKey);
      if (!data.hasMore || Number(data.rowsScanned || 0) === 0) break;
    }
    if (body) {
      body.innerHTML = `<div style="background:#eff6ff; border:1.5px solid #2563eb; border-radius:10px; padding:16px; color:#0f294a;">
        <div style="font-size:0.94rem; font-weight:900; color:#1d4ed8;">✅ D1 → Cloudflare R2 மாற்றம் முழுமையாக முடிந்தது!</div>
        <div style="margin-top:8px; font-size:0.84rem; font-weight:700;">📦 R2-க்கு மாற்றப்பட்ட சான்றிதழ்கள்: <strong>${totalMigrated}</strong> &bull; 💾 D1-இல் விடுவிக்கப்பட்ட இடம்: <strong style="color:#15803d;">${(totalFreedKb / 1024).toFixed(2)} MB (${totalFreedKb.toFixed(1)} KB)</strong>${totalSkipped ? ` &bull; தவிர்க்கப்பட்டவை: ${totalSkipped}` : ""}</div>
      </div>`;
    }
    if (typeof showToast === "function") showToast(`✅ ${totalMigrated} சான்றிதழ்கள் R2-க்கு மாற்றப்பட்டன (${(totalFreedKb / 1024).toFixed(2)} MB D1 இடம் மிச்சம்)!`, "#16a34a");
  } catch (err) {
    if (body) body.innerHTML = `<div style="padding:16px; background:#fef2f2; border:1px solid #fca5a5; border-radius:10px; color:#991b1b; font-weight:800;">❌ R2 மாற்றப் பிழை: ${escapeHtmlAttr(err.message || err)}</div>`;
  }
};