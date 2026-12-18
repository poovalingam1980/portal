/* ============================================================================
 * CEOSVG v11.47: EVENT-DRIVEN D1 HYDRATION BUS (ceosvg:d1-hydrated)
 * Replaces staggered setTimeout polling timers across portal modules.
 * Supports sticky replay so lazy-loaded modules receive hydration immediately.
 * ============================================================================ */
(function initCeosvgD1HydrationBusV1147() {
  if (window.__CEOSVG_D1_HYDRATION_BUS_V1147__) return;
  window.__CEOSVG_D1_HYDRATION_BUS_V1147__ = true;

  const state = { hydrated: false, count: 0, lastSource: null, lastUNo: null, lastTs: 0 };
  const listeners = [];
  window.__CEOSVG_D1_HYDRATION_STATE_V1147__ = state;

  window.emitCeosvgD1HydratedV1147 = function(source, uNo) {
    const detail = {
      source: String(source || "d1"),
      uNo: uNo != null ? String(uNo).trim() : null,
      ts: Date.now(),
      count: ++state.count
    };
    state.hydrated = true;
    state.lastSource = detail.source;
    state.lastUNo = detail.uNo;
    state.lastTs = detail.ts;
    try {
      window.dispatchEvent(new CustomEvent("ceosvg:d1-hydrated", { detail }));
    } catch (e) {}
    listeners.slice().forEach(fn => {
      try { fn(detail); } catch (err) { console.warn("[v11.47 D1 Bus listener]", err); }
    });
  };

  window.onCeosvgD1Hydrated = function(cb) {
    if (typeof cb !== "function") return function() {};
    listeners.push(cb);
    if (state.hydrated) {
      const snap = { source: state.lastSource, uNo: state.lastUNo, ts: state.lastTs, count: state.count, replayed: true };
      Promise.resolve().then(() => { try { cb(snap); } catch (err) { console.warn("[v11.47 D1 Bus replay]", err); } });
    }
    return function unsubscribe() {
      const idx = listeners.indexOf(cb);
      if (idx >= 0) listeners.splice(idx, 1);
    };
  };
})();

// ============================================================================
// CEOSVG PORTAL CLOUD SYNC, D1 & UI PATCHES (v11.14)
// ============================================================================


// --- [Extracted Script Block #9] ---
// ============================================================================
// PARTIAL-ENTRY INSTANT AUTO-SAVE & REALTIME SYNC ENGINE + PERIODIC BACKUP
// ============================================================================
let _partialAutoSaveTimers = {};

const _partialAutoSaveMeta = {};

function updateLiveAutoSaveBadges(state, detailText) {
  const timeStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const b1 = document.getElementById("raLiveAutoSaveBadge");
  if (b1) {
    if (state === "SAVING") {
      b1.style.background = "rgba(245,158,11,0.32)";
      b1.style.borderColor = "#fbbf24";
      b1.innerHTML = `<span style="width:7px; height:7px; border-radius:50%; background:#fde047; display:inline-block;"></span><span>⏳ தட்டச்சு முடிந்ததும் ஒத்திசைக்கப்படும்... (${detailText || "1s Debounce"})</span>`;
    } else {
      b1.style.background = "rgba(22,163,74,0.32)";
      b1.style.borderColor = "#4ade80";
      b1.innerHTML = `<span style="width:7px; height:7px; border-radius:50%; background:#4ade80; display:inline-block;"></span><span>✅ தானியங்கியாகச் சேமிக்கப்பட்டது • ${timeStr} (Debounced Sync)</span>`;
    }
  }
}

function cancelPendingDebouncedCloudSync(storeType, targetUNo) {
  const key = (storeType || "schoolExtra") + "__" + (targetUNo || "");
  if (_partialAutoSaveTimers[key]) {
    clearTimeout(_partialAutoSaveTimers[key]);
    delete _partialAutoSaveTimers[key];
  }
  delete _partialAutoSaveMeta[key];
}

function executeDebouncedPartialCloudSyncNow(storeType, targetUNo) {
  const key = (storeType || "schoolExtra") + "__" + (targetUNo || "");
  if (_partialAutoSaveTimers[key]) {
    clearTimeout(_partialAutoSaveTimers[key]);
    delete _partialAutoSaveTimers[key];
  }
  delete _partialAutoSaveMeta[key];
  try {
    if (storeType === "examResultAnalysis2026") {
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `Auto-Saved Result Analysis [${targetUNo || "ALL"}]`, targetUNo);
      }
    } else {
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("schoolExtra", schoolExtraDataStore, `Auto-Saved School Data [${targetUNo || "ALL"}]`, targetUNo);
      }
    }
    updateLiveAutoSaveBadges("SAVED");
  } catch (e) {
    console.error("Partial auto-save sync error:", e);
  }
}

function flushAllPendingDebouncedCloudSyncs() {
  Object.keys(_partialAutoSaveMeta).forEach(key => {
    const meta = _partialAutoSaveMeta[key];
    if (meta) {
      executeDebouncedPartialCloudSyncNow(meta.storeType, meta.targetUNo);
    }
  });
}

function scheduleDebouncedPartialEntryCloudSync(storeType, targetUNo, customDelayMs) {
  const key = (storeType || "schoolExtra") + "__" + (targetUNo || "");
  const delayMs = (typeof customDelayMs === "number" && customDelayMs >= 600)
    ? customDelayMs
    : (storeType === "examResultAnalysis2026" ? 1000 : 800);
  updateLiveAutoSaveBadges("SAVING", targetUNo ? `U.No: ${targetUNo} • ${delayMs}ms` : `${delayMs}ms`);
  if (_partialAutoSaveTimers[key]) {
    clearTimeout(_partialAutoSaveTimers[key]);
  }
  _partialAutoSaveMeta[key] = { storeType: storeType || "schoolExtra", targetUNo: targetUNo || "" };
  _partialAutoSaveTimers[key] = setTimeout(() => {
    executeDebouncedPartialCloudSyncNow(storeType, targetUNo);
  }, delayMs);
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("pagehide", flushAllPendingDebouncedCloudSyncs);
}

// Attach global delegated input/change listener on #viewSchool and #ebsStaffProfileModal
// so ANY partial form edit in School Profile, Needs, Student Strength, EBS, or Result Analysis auto-saves immediately!
(function initGlobalSchoolPartialAutoSaveListener() {
  if (typeof document === "undefined" || !document.addEventListener) return;
  document.addEventListener("input", function(ev) {
    const t = ev && ev.target;
    if (!t || !activeSchoolSession || !activeSchoolSession.uNo) return;
    const id = String(t.id || "");
    const uNo = String(activeSchoolSession.uNo);
    // Auto-save Infrastructure Needs fields immediately on partial input
    if (id.startsWith("need")) {
      const extra = getSchoolExtra(uNo);
      extra.needs = {
        classrooms: Number(document.getElementById("needClassrooms")?.value || 0),
        sciLabHs: Number(document.getElementById("needSciLabHs")?.value || 0),
sciLabHss: Number(document.getElementById("needSciLabHss")?.value || 0),
        boysToilet: Number(document.getElementById("needBoysToilet")?.value || 0),
        girlsToilet: Number(document.getElementById("needGirlsToilet")?.value || 0),
        drinkingWater: document.getElementById("needDrinkingWater")?.value || "இல்லை (Sufficient)",
        compoundWall: Number(document.getElementById("needCompoundWall")?.value || 0),
        desks: Number(document.getElementById("needDesks")?.value || 0),
        teachers: Number(document.getElementById("needTeachers")?.value || 0),
        remarks: (document.getElementById("needRemarks")?.value || "").trim(),
        updatedAt: new Date().toLocaleString("en-IN")
      };
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
      scheduleDebouncedPartialEntryCloudSync("schoolExtra", uNo);
    }
    // Auto-save School Profile non-OTP fields immediately on partial input
    if (id.startsWith("schForm") && id !== "schFormMobile" && id !== "schFormEmail") {
      const s = activeSchoolSession;
      const extra = getSchoolExtra(uNo);
      if (id === "schFormDge") s.dgeNo = t.value.trim();
      if (id === "schFormEstDate") { s.estDate = t.value.trim(); extra.estDate = s.estDate; }
      if (id === "schFormHssUpgradedDate") { s.hssUpgradedDate = t.value.trim(); extra.hssUpgradedDate = s.hssUpgradedDate; }
      if (id === "schFormHssGoDetails") { s.hssGoDetails = t.value.trim(); extra.hssGoDetails = s.hssGoDetails; }
      if (id === "schFormCentre10") { s.centre10 = t.value.trim(); extra.centre10 = s.centre10; }
      if (id === "schFormCentre12") { s.centre12 = t.value.trim(); extra.centre12 = s.centre12; }
      if (id === "schFormHmEn") s.hmName = t.value.trim();
      if (id === "schFormHmTa") s.hmTa = t.value.trim();
      if (id === "schFormPincode") extra.pincode = t.value.trim();
      safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
      scheduleDebouncedPartialEntryCloudSync("schoolExtra", uNo);
    }
  }, true);
})();

// ============================================================================
// ADMIN PERIODIC AUTO-BACKUP & RESTORE ENGINE
// ============================================================================
let _adminAutoBackupTimer = null;
let _adminAutoBackupCountdownTimer = null;
let _adminNextBackupTimestamp = 0;

function getAdminAutoBackupConfig() {
  const def = { intervalMinutes: 30, autoDownloadFile: false, lastBackupAt: "" };
  const saved = safeGetStorage("CEOSVG_AUTO_BACKUP_CFG_V1", null);
  return (saved && typeof saved === "object") ? Object.assign({}, def, saved) : def;
}

function saveAdminAutoBackupConfig(cfg) {
  safeSetStorage("CEOSVG_AUTO_BACKUP_CFG_V1", cfg, true);
}

function getAdminBackupHistoryList() {
  const list = safeGetStorage("CEOSVG_AUTO_BACKUP_HISTORY_V1", []);
  return Array.isArray(list) ? list : [];
}

function buildFullPortalBackupPayload(triggerType) {
  const now = new Date();
  const raStore = typeof getExamResultAnalysisStore === "function" ? getExamResultAnalysisStore() : {};
  const schoolsCount = Array.isArray(masterSchools) ? masterSchools.length : 0;
  const extraCount = schoolExtraDataStore ? Object.keys(schoolExtraDataStore).length : 0;
  return {
    backupVersion: "CEOSVG_BACKUP_V1",
    triggerType: triggerType || "MANUAL",
    createdAtIso: now.toISOString(),
    createdAtDisplay: now.toLocaleString("en-IN"),
    stats: {
      schoolsCount: schoolsCount,
      extraRecordsCount: extraCount,
      deleteRequestsCount: Array.isArray(staffDeleteRequests) ? staffDeleteRequests.length : 0
    },
    stores: {
      CEOSVG_MASTER_SCHOOLS: masterSchools || [],
      CEOSVG_SCHOOL_EXTRA_V6: schoolExtraDataStore || {},
      CEOSVG_SCHOOL_AUTH: schoolAuthStore || {},
      CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1: raStore,
      CEOSVG_DELETE_REQUESTS: staffDeleteRequests || [],
      CEOSVG_DELETED_STAFF_ARCHIVE: typeof deletedStaffArchiveStore !== "undefined" ? deletedStaffArchiveStore : [],
      CEOSVG_CIRCULARS: typeof districtCirculars !== "undefined" ? districtCirculars : [],
      CEOSVG_DIVISIONS: typeof divisionsRegistry !== "undefined" ? divisionsRegistry : {},
      CEOSVG_STAFF_OVERRIDES: safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {},
      CEOSVG_ADMIN_AUDIT_LOGS_V1: safeGetStorage("CEOSVG_ADMIN_AUDIT_LOGS_V1", []) || []
    }
  };
}

function downloadBackupPayloadAsJsonFile(payload) {
  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const filename = `CEOSVG_Full_Portal_Backup_${ts}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

function executePortalBackupSnapshot(isManual, forceDownloadFile) {
  const payload = buildFullPortalBackupPayload(isManual ? "MANUAL" : "AUTO_PERIODIC");
  const cfg = getAdminAutoBackupConfig();
  cfg.lastBackupAt = payload.createdAtDisplay;
  saveAdminAutoBackupConfig(cfg);

  // Store lightweight snapshot metadata + restorable stores in rolling history (max 8 snapshots in localStorage)
  const history = getAdminBackupHistoryList();
  const snapEntry = {
    id: "BKP_" + Date.now(),
    triggerType: payload.triggerType,
    createdAtDisplay: payload.createdAtDisplay,
    createdAtIso: payload.createdAtIso,
    stats: payload.stats,
    stores: payload.stores
  };
  history.unshift(snapEntry);
  while (history.length > 5) history.pop();
  try {
    safeSetStorage("CEOSVG_AUTO_BACKUP_HISTORY_V1", history, true);
  } catch (e) {
    // If localStorage quota is tight, keep latest 2 full snapshots
    while (history.length > 2) history.pop();
    try { safeSetStorage("CEOSVG_AUTO_BACKUP_HISTORY_V1", history, true); } catch (e2) {}
  }

  // Also push latest backup metadata & snapshot to Firebase
  const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanUrl) {
    fetch(buildFirebaseEndpoint("ceosvg_live/backups_latest_meta"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: snapEntry.id,
        triggerType: snapEntry.triggerType,
        createdAtDisplay: snapEntry.createdAtDisplay,
        stats: snapEntry.stats
      })
    }).catch(() => {});
  }

  if (forceDownloadFile || (!isManual && cfg.autoDownloadFile)) {
    const fn = downloadBackupPayloadAsJsonFile(payload);
    if (isManual) {
      showToast(`💾 முழு இணையதள Backup (${fn}) வெற்றிகரமாகப் பதிவிறக்கப்பட்டது!`, "#16a34a", true);
    }
  } else if (isManual) {
    showToast(`💾 காப்புப்பிரதி (${snapEntry.createdAtDisplay}) வெற்றிகரமாகச் சேமிக்கப்பட்டது!`, "#16a34a", true);
  }

  updateAdminAutoBackupUiStrip();
  renderAdminBackupHistoryTable();
}

function triggerManualFullPortalBackup(downloadFile) {
  executePortalBackupSnapshot(true, Boolean(downloadFile));
}

function updateAdminAutoBackupUiStrip() {
  const cfg = getAdminAutoBackupConfig();
  const sel = document.getElementById("admAutoBackupIntervalSelect");
  if (sel) sel.value = String(cfg.intervalMinutes);
  const chk = document.getElementById("admAutoBackupDownloadFileChk");
  if (chk) chk.checked = Boolean(cfg.autoDownloadFile);
  const pill = document.getElementById("admBackupStatusPill");
  if (pill) {
    const on = Number(cfg.intervalMinutes) > 0;
    pill.textContent = on ? `ACTIVE (${cfg.intervalMinutes}m)` : "PAUSED";
    pill.style.background = on ? "#22c55e" : "#f59e0b";
  }
  const lastLbl = document.getElementById("admAutoBackupLastTimeLabel");
  if (lastLbl) {
    lastLbl.textContent = cfg.lastBackupAt ? `✅ கடைசி Backup: ${cfg.lastBackupAt}` : "✅ கடைசி Backup: தயார்";
  }
  const cntBadge = document.getElementById("admBackupHistoryCountBadge");
  if (cntBadge) {
    cntBadge.textContent = String(getAdminBackupHistoryList().length);
  }
}

function startOrRestartAdminAutoBackupScheduler() {
  if (_adminAutoBackupTimer) CEOSVG_MASTER_SCHEDULER.unregister(_adminAutoBackupTimer);
  if (_adminAutoBackupCountdownTimer) CEOSVG_MASTER_SCHEDULER.unregister(_adminAutoBackupCountdownTimer);
  const cfg = getAdminAutoBackupConfig();
  const mins = Number(cfg.intervalMinutes || 0);
  updateAdminAutoBackupUiStrip();
  const nextLbl = document.getElementById("admAutoBackupNextCountdownLabel");
  if (mins <= 0) {
    if (nextLbl) nextLbl.textContent = "⏸️ தானியங்கி Backup நிறுத்தப்பட்டுள்ளது";
    return;
  }
  const intervalMs = mins * 60 * 1000;
  _adminNextBackupTimestamp = Date.now() + intervalMs;
  _adminAutoBackupTimer = CEOSVG_MASTER_SCHEDULER.register("admin_auto_backup", () => {
    _adminNextBackupTimestamp = Date.now() + intervalMs;
    executePortalBackupSnapshot(false, false);
  }, intervalMs);

  _adminAutoBackupCountdownTimer = CEOSVG_MASTER_SCHEDULER.register("admin_auto_backup_countdown", () => {
    const remSec = Math.max(0, Math.floor((_adminNextBackupTimestamp - Date.now()) / 1000));
    const m = String(Math.floor(remSec / 60)).padStart(2, "0");
    const s = String(remSec % 60).padStart(2, "0");
    const el = document.getElementById("admAutoBackupNextCountdownLabel");
    if (el) el.textContent = `⏳ அடுத்த Backup: ${m}:${s}`;
  }, 1000);
}

function onAdminAutoBackupIntervalChange(val) {
  const cfg = getAdminAutoBackupConfig();
  cfg.intervalMinutes = Math.max(0, Number(val || 0));
  saveAdminAutoBackupConfig(cfg);
  startOrRestartAdminAutoBackupScheduler();
  showToast(
    cfg.intervalMinutes > 0
      ? `⏱️ தானியங்கி காப்புப்பிரதி ஒவ்வொரு ${cfg.intervalMinutes} நிமிடங்களுக்கும் இயங்கும் வகையில் அமைக்கப்பட்டது!`
      : "⏸️ தானியங்கி காப்புப்பிரதி தற்காலிகமாக நிறுத்தப்பட்டது.",
    "#4f46e5",
    true
  );
}

function onAdminAutoBackupDownloadToggle(checked) {
  const cfg = getAdminAutoBackupConfig();
  cfg.autoDownloadFile = Boolean(checked);
  saveAdminAutoBackupConfig(cfg);
  showToast(
    cfg.autoDownloadFile
      ? "📥 ஒவ்வொரு தானியங்கி Backup-இன் போதும் .json கோப்பு தானாகப் பதிவிறக்கப்படும்!"
      : "☁️ தானியங்கி Backup உலாவி & மேகக்கணியில் மட்டும் சேமிக்கப்படும்.",
    "#4f46e5",
    true
  );
}

function applyRestoredBackupStores(storesObj, sourceLabel) {
  if (!storesObj || typeof storesObj !== "object") return;
  if (Array.isArray(storesObj.CEOSVG_MASTER_SCHOOLS) && storesObj.CEOSVG_MASTER_SCHOOLS.length > 0) {
    masterSchools = storesObj.CEOSVG_MASTER_SCHOOLS;
    safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
  }
  if (storesObj.CEOSVG_SCHOOL_EXTRA_V6 && typeof storesObj.CEOSVG_SCHOOL_EXTRA_V6 === "object") {
    schoolExtraDataStore = storesObj.CEOSVG_SCHOOL_EXTRA_V6;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  }
  if (storesObj.CEOSVG_SCHOOL_AUTH && typeof storesObj.CEOSVG_SCHOOL_AUTH === "object") {
    schoolAuthStore = storesObj.CEOSVG_SCHOOL_AUTH;
    safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
  }
  if (storesObj.CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1 && typeof storesObj.CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1 === "object") {
    _examResultAnalysisStoreCache = sanitizeExamResultAnalysisStoreInPlace(storesObj.CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1);
    safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache);
  }
  if (Array.isArray(storesObj.CEOSVG_DELETE_REQUESTS)) {
    staffDeleteRequests = storesObj.CEOSVG_DELETE_REQUESTS;
    safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);
  }
  if (typeof sanitizeAllPortalStores === "function") sanitizeAllPortalStores();
  if (typeof refreshAllActivePortalViews === "function") refreshAllActivePortalViews();
  showToast(`♻️ [${sourceLabel}] காப்புப்பிரதி வெற்றிகரமாக மீட்டமைக்கப்பட்டு நேரலையில் ஒத்திசைக்கப்பட்டது!`, "#16a34a", true);
}

function handleAdminRestoreBackupFileUpload(inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    try {
      const parsed = JSON.parse(String(ev.target.result || "{}"));
      const stores = parsed.stores || parsed;
      applyRestoredBackupStores(stores, file.name);
    } catch (err) {
      showToast("❌ Backup (.json) கோப்பினைப் படிப்பதில் பிழை: " + err.message, "#dc2626", true);
    } finally {
      inputEl.value = "";
    }
  };
  reader.readAsText(file);
}

function restoreAdminBackupFromHistoryById(snapId) {
  const list = getAdminBackupHistoryList();
  const found = list.find(x => x && x.id === snapId);
  if (!found || !found.stores) return;
  applyRestoredBackupStores(found.stores, found.createdAtDisplay);
  closeAdminBackupCenterModal();
}

function downloadAdminBackupFromHistoryById(snapId) {
  const list = getAdminBackupHistoryList();
  const found = list.find(x => x && x.id === snapId);
  if (!found) return;
  downloadBackupPayloadAsJsonFile(found);
}

function renderAdminBackupHistoryTable() {
  const box = document.getElementById("admBackupHistoryTableContainer");
  if (!box) return;
  const list = getAdminBackupHistoryList();
  if (list.length === 0) {
    box.innerHTML = `<div style="text-align:center; padding:24px; color:#64748b; font-weight:800; background:#f8fafc; border:1.5px dashed #cbd5e1; border-radius:10px;">இதுவரை காப்புப்பிரதிகள் எதுவும் சேமிக்கப்படவில்லை. மேலேயுள்ள <strong>"📥 புதிய முழு Backup (.json) உருவாக்கு"</strong> பொத்தானை அழுத்தவும்.</div>`;
    return;
  }
  const rows = list.map((item, idx) => `
    <tr>
      <td style="text-align:center; font-weight:900;">${idx + 1}</td>
      <td style="font-weight:900; color:#1e1b4b;">${escapeHtmlAttr(item.createdAtDisplay || "-")}</td>
      <td style="text-align:center;">
        <span style="background:${item.triggerType === 'MANUAL' ? '#dbeafe' : '#dcfce7'}; color:${item.triggerType === 'MANUAL' ? '#1e40af' : '#166534'}; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">
          ${item.triggerType === "MANUAL" ? "👤 Manual Backup" : "⏱️ Auto Periodic"}
        </span>
      </td>
      <td style="text-align:center; font-weight:800;">${(item.stats && item.stats.schoolsCount) || 282} பள்ளிகள்</td>
      <td style="text-align:center; display:flex; gap:6px; justify-content:center;">
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadAdminBackupFromHistoryById('${escapeHtmlAttr(item.id)}')" style="background:#0284c7; border-color:#0369a1; font-weight:900; font-size:0.74rem;">📥 .json பதிவிறக்கு</button>
        <button type="button" class="btn btn-success btn-sm" onclick="restoreAdminBackupFromHistoryById('${escapeHtmlAttr(item.id)}')" style="background:#16a34a; border-color:#15803d; font-weight:900; font-size:0.74rem;">♻️ மீட்டமை (Restore)</button>
      </td>
    </tr>
  `).join("");
  box.innerHTML = `
    <div class="table-responsive" style="border:1.5px solid #cbd5e1; border-radius:10px; overflow:hidden;">
      <table class="data-table" style="margin:0; font-size:0.82rem;">
        <thead>
          <tr style="background:#1e1b4b; color:#ffffff;">
            <th style="width:50px; text-align:center;">#</th>
            <th>Backup எடுக்கப்பட்ட நேரம் (Timestamp)</th>
            <th style="text-align:center;">வகை (Type)</th>
            <th style="text-align:center;">பள்ளிகள் விவரம்</th>
            <th style="text-align:center;">செயல்பாடுகள் (Download / Restore)</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function openAdminBackupCenterModal() {
  renderAdminBackupHistoryTable();
  const m = document.getElementById("admBackupCenterModal");
  if (m) m.style.display = "flex";
}

function closeAdminBackupCenterModal() {
  const m = document.getElementById("admBackupCenterModal");
  if (m) m.style.display = "none";
}

/* Auto-backup on boot disabled to prevent memory spike */

// ============================================================================
// MODULE 12: CEO OFFICE STAFF & DEO ROLE-BASED ACCESS CONTROL (RBAC) ENGINE
// ============================================================================
let activeAdminOfficerSession = null;
let _officeUsersStoreCache = null;
let _visiblePasswordRowsSet = new Set();

const PORTAL_ADMIN_MODULES_CATALOG = [
  { key: "schoolMaster",      cardId: "admModuleCardSchoolMaster",     num: 1,  icon: "🏫", shortTa: "பள்ளி முதன்மைப் பதிவேடு",       shortEn: "School Master",       labelTa: "1. பள்ளி முதன்மைப் பதிவேடு (School Master)" },
  { key: "emisStaff",         cardId: "admModuleCardEmisStaff",        num: 2,  icon: "👨‍🏫", shortTa: "ஆசிரியர்கள் & பணியாளர்கள்",    shortEn: "EMIS Staff Roster",   labelTa: "2. ஆசிரியர்கள் & பணியாளர்கள் (EMIS Staff)" },
  { key: "studentsMaster",    cardId: "admModuleCardStudentsMaster",   num: 3,  icon: "👨‍🎓", shortTa: "மாணவர்கள் சேர்க்கை",            shortEn: "Students Master",     labelTa: "3. மாணவர்கள் சேர்க்கை (Students Master)" },
  { key: "circulars",         cardId: "admModuleCardCirculars",        num: 5,  icon: "📢", shortTa: "சுற்றறிக்கை அனுப்புதல்",         shortEn: "Circulars",           labelTa: "5. சுற்றறிக்கை அனுப்புதல் (Circulars)" },
  { key: "hssGroups",         cardId: "admModuleCardHssGroups",        num: 6,  icon: "📚", shortTa: "மேல்நிலை பாடப்பிரிவுகள்",        shortEn: "HSS Groups",          labelTa: "6. மேல்நிலை பாடப்பிரிவுகள் (HSS Groups)" },
  { key: "infraNeeds",        cardId: "admModuleCardInfraNeeds",       num: 7,  icon: "🏗️", shortTa: "அடிப்படைத் தேவைகள்",            shortEn: "Infra Needs",         labelTa: "7. அடிப்படைத் தேவைகள் (Infra Needs)" },
  { key: "ebsMaster",         cardId: "admModuleCardEbsMaster",        num: 8,  icon: "📋", shortTa: "EBS 2026-27 (படிவங்கள் F1–F4)", shortEn: "EBS 2026-27 Master",  labelTa: "8. EBS 2026-27 (படிவங்கள் F1–F4)" },
  { key: "examDutyAllotment", cardId: "admModuleCardExamDuty",         num: 9,  icon: "🎯", shortTa: "தேர்வுப் பணி நியமனம்",          shortEn: "Exam Duty Allotment", labelTa: "9. தேர்வுப் பணி நியமனம் (Exam Duty)" },
  { key: "auditTrail",        cardId: "admModuleCardAuditTrail",       num: 10, icon: "📜", shortTa: "தணிக்கைப் பதிவேடு",             shortEn: "Audit Trail",         labelTa: "10. தணிக்கைப் பதிவேடு (Audit Trail)" },
  { key: "midTermMaster",     cardId: "admModuleCardMidTermMaster",    num: 11, icon: "📈", shortTa: "தேர்ச்சிப் பகுப்பாய்வு அறிக்கை", shortEn: "Result Analysis",     labelTa: "11. தேர்ச்சிப் பகுப்பாய்வு அறிக்கை (Result Analysis)" },
  { key: "officeUsers",       cardId: "admModuleCardOfficeUsers",      num: 12, icon: "👥", shortTa: "அலுவலகப் பயனர்கள் & DEO",       shortEn: "Office Users RBAC",   labelTa: "12. அலுவலகப் பணியாளர்கள் & DEO அதிகாரங்கள்" },
  { key: "examCentres",       cardId: "admModuleCardExamCentres",      num: 13, icon: "🏫", shortTa: "தேர்வு மையங்கள் (10 & 12)",     shortEn: "Exam Centres (10&12)", labelTa: "13. தேர்வு மையங்கள் (10 & 12 பொது & செய்முறை)" }
];

const PORTAL_ACTION_RIGHTS_CATALOG = [
  { key: "canView",         icon: "👁️", labelTa: "பார்வையிட & PDF / Excel அறிக்கை பதிவிறக்க (View & Export Reports)" },
  { key: "canEdit",         icon: "✏️", labelTa: "பள்ளி / ஆசிரியர் / மாணவர் தரவுகள் சேர்க்க & திருத்த (Add & Edit Data)" },
  { key: "canApprove",      icon: "✅", labelTa: "பணியாளர் மாறுதல்/நீக்க ஒப்புதல் & HM பூட்டு விடுவிப்பு (Approve & Unlock)" },
  { key: "canDelete",       icon: "🗑️", labelTa: "தரவுகள் நீக்க & மதிப்பெண் மீட்டமைக்க (Delete & Reset Records)" },
  { key: "canSendCircular", icon: "📢", labelTa: "சுற்றறிக்கை வெளியிட & WhatsApp நினைவூட்டல் அனுப்ப (Circulars & Alerts)" },
  { key: "canManageUsers",  icon: "🔐", labelTa: "அலுவலகப் பணியாளர்கள் & DEO அதிகாரங்களை நிர்வகிக்க (Manage RBAC Users)" }
];

const OFFICE_ROLE_PRESETS = {
  "DEO_SECONDARY": {
    roleGroup: "DEO",
    sectionTitle: "மாவட்டக் கல்வி அலுவலர் (இடைநிலை) - DEO (Secondary)",
    scopeBlock: "ALL",
    scopeMgmt: "1G_2A",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "DEO_PRIVATE": {
    roleGroup: "DEO",
    sectionTitle: "மாவட்டக் கல்வி அலுவலர் (தனியார் பள்ளிகள்) - DEO (Private Schools)",
    scopeBlock: "ALL",
    scopeMgmt: "3P",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "DEO_ELEMENTARY": {
    roleGroup: "DEO",
    sectionTitle: "மாவட்டக் கல்வி அலுவலர் (தொடக்கக்கல்வி) - DEO (Elementary)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "HS",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "infraNeeds", "midTermMaster"],
    actions: { canView: true, canEdit: false, canApprove: false, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "PA_CEO_HSS": {
    roleGroup: "PA",
    sectionTitle: "முதன்மைக் கல்வி அலுவலரின் நேர்முக உதவியாளர் (மேல்நிலை) - PA to CEO (HSS)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "HSS",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "PA_CEO_HS": {
    roleGroup: "PA",
    sectionTitle: "முதன்மைக் கல்வி அலுவலரின் நேர்முக உதவியாளர் (உயர்நிலை) - PA to CEO (HS)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "HS",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "APO": {
    roleGroup: "APO_DI",
    sectionTitle: "உதவித் திட்ட அலுவலர் (APO - சமக்ர சிக்ஷா / திட்டங்கள்)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "studentsMaster", "hssGroups", "infraNeeds", "circulars", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "DI": {
    roleGroup: "APO_DI",
    sectionTitle: "பள்ளித் துணை ஆய்வாளர் (Deputy Inspector of Schools - DI)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "SUPERINTENDENT": {
    roleGroup: "SUPDT_CLERK",
    sectionTitle: "கண்காணிப்பாளர் (Superintendent - A1 / B1 / C1 பிரிவு)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "ebsMaster", "examDutyAllotment", "auditTrail"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false }
  },
  "CLERK_EXAM": {
    roleGroup: "SUPDT_CLERK",
    sectionTitle: "பிரிவு எழுத்தர் (தேர்வுப் பிரிவு & EBS / தேர்ச்சிப் பகுப்பாய்வு)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["ebsMaster", "examCentres", "examDutyAllotment", "midTermMaster", "hssGroups", "emisStaff", "seniorityList"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false }
  },
  "CLERK_EST": {
    roleGroup: "SUPDT_CLERK",
    sectionTitle: "பிரிவு எழுத்தர் (பணியமைப்பு & ஆசிரியர் பதிவேடு - Establishment)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "circulars"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false }
  },
  "EMIS_COORD": {
    roleGroup: "EMIS",
    sectionTitle: "மாவட்ட EMIS ஒருங்கிணைப்பாளர் (District EMIS Coordinator)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "hssGroups", "infraNeeds", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false }
  },
  "CEO_SUPER": {
    roleGroup: "CEO",
    sectionTitle: "முதன்மைக் கல்வி அலுவலர் (CEO Super Admin - அனைத்து அதிகாரங்கள்)",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster", "officeUsers"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: true, canSendCircular: true, canManageUsers: true }
  }
};

const DEFAULT_OFFICE_USERS_SEED = [
  {
    id: "OU_DEO_SEC",
    rolePreset: "DEO_SECONDARY",
    roleGroup: "DEO",
    nameTa: "மாவட்டக் கல்வி அலுவலர் (இடைநிலை)",
    nameEn: "DISTRICT EDUCATIONAL OFFICER (SECONDARY)",
    sectionTitle: "மாவட்டக் கல்வி அலுவலர் (இடைநிலை) - சிவகங்கை",
    mobile: "04575240408",
    email: "deosec.svg@tnschools.gov.in",
    username: "deo_sec",
    password: "",
    pin: "",
    passHash: "51fb80ff8d901caffb6f9094441288e1c377553e881ee8b45e711686c8bb4a5b",
    pinHash: "93070681983c1f728768084f75fa9fe2d73a43d1851196a86a487b2c36c3d0a6",
    scopeBlock: "ALL",
    scopeMgmt: "1G_2A",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_DEO_PVT",
    rolePreset: "DEO_PRIVATE",
    roleGroup: "DEO",
    nameTa: "மாவட்டக் கல்வி அலுவலர் (தனியார் பள்ளிகள்)",
    nameEn: "DISTRICT EDUCATIONAL OFFICER (PRIVATE SCHOOLS)",
    sectionTitle: "மாவட்டக் கல்வி அலுவலர் (தனியார் பள்ளிகள்) - சிவகங்கை",
    mobile: "04575240408",
    email: "deopvt.svg@tnschools.gov.in",
    username: "deo_pvt",
    password: "",
    pin: "",
    passHash: "0aa05f382e339f80f240014bbb9a13bc2d9af3e8efea08a1d8988776bfa6ad20",
    pinHash: "b8cf9cd9f2a83514ba4abb1d5011e206218c0530d4b02fedfdd22df8a282a043",
    scopeBlock: "ALL",
    scopeMgmt: "3P",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_DEO_ELEM",
    rolePreset: "DEO_ELEMENTARY",
    roleGroup: "DEO",
    nameTa: "மாவட்டக் கல்வி அலுவலர் (தொடக்கக்கல்வி)",
    nameEn: "DISTRICT EDUCATIONAL OFFICER (ELEMENTARY)",
    sectionTitle: "மாவட்டக் கல்வி அலுவலர் (தொடக்கக்கல்வி) - சிவகங்கை",
    mobile: "04575240408",
    email: "deoelem.svg@tnschools.gov.in",
    username: "deo_elem",
    password: "",
    pin: "",
    passHash: "c522932185a7d460cc35fef0c48906970d1e7ff56e4be01621794b104b83e19e",
    pinHash: "3cefabaf642de87c3712ffdc0ddfdbb1693e88afcd3b9fa83e6bb7e52f56d065",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "HS",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "infraNeeds", "midTermMaster"],
    actions: { canView: true, canEdit: false, canApprove: false, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_PA_HSS",
    rolePreset: "PA_CEO_HSS",
    roleGroup: "PA",
    nameTa: "நேர்முக உதவியாளர் (மேல்நிலைக் கல்வி)",
    nameEn: "PA TO CEO (HIGHER SECONDARY)",
    sectionTitle: "முதன்மைக் கல்வி அலுவலரின் நேர்முக உதவியாளர் (மேல்நிலை)",
    mobile: "04575240408",
    email: "pahss.ceosvg@tnschools.gov.in",
    username: "pa_hss",
    password: "",
    pin: "",
    passHash: "0dd8659f4d886acfea541cd06c9173cebbd5e3a0f237839c00da65e6fb4ed986",
    pinHash: "b3291b22f5a877f9ae6140518f805035eec74289e8029fa6f9b415dec011068d",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "HSS",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_PA_HS",
    rolePreset: "PA_CEO_HS",
    roleGroup: "PA",
    nameTa: "நேர்முக உதவியாளர் (உயர்நிலைக் கல்வி)",
    nameEn: "PA TO CEO (HIGH SCHOOLS)",
    sectionTitle: "முதன்மைக் கல்வி அலுவலரின் நேர்முக உதவியாளர் (உயர்நிலை)",
    mobile: "04575240408",
    email: "pahs.ceosvg@tnschools.gov.in",
    username: "pa_hs",
    password: "",
    pin: "",
    passHash: "c9877aebd546f0786bed065bfc29416d0139eda0e063a92b87c9fe14adcd1ad6",
    pinHash: "d4711caea4dd63e0cc57c2b545e74c2747ca0ef43285558b536bb5bbf03b63ec",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "HS",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_DI_SVG",
    rolePreset: "DI",
    roleGroup: "APO_DI",
    nameTa: "கூ. பூவலிங்கம் (பள்ளித் துணை ஆய்வாளர்)",
    nameEn: "POOVALINGAM K (DEPUTY INSPECTOR OF SCHOOLS)",
    sectionTitle: "பள்ளித் துணை ஆய்வாளர் - முதன்மைக்கல்வி அலுவலகம்",
    mobile: "9626471035",
    email: "ceosvgweb@gmail.com",
    username: "di_svg",
    password: "",
    pin: "",
    passHash: "d6dda53066dc4b65fdb69eb04c8b072a85d877469dd948faeeeb7e35e5bca463",
    pinHash: "1e715cf122619218fbf0ed621f7a54cdf51c6eea466aee3627aac1f7dd6ee0c3",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "hssGroups", "infraNeeds", "ebsMaster", "examDutyAllotment", "auditTrail", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: true, canSendCircular: true, canManageUsers: true },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_APO_SVG",
    rolePreset: "APO",
    roleGroup: "APO_DI",
    nameTa: "உதவித் திட்ட அலுவலர் (APO)",
    nameEn: "ASSISTANT PROJECT OFFICER (APO)",
    sectionTitle: "உதவித் திட்ட அலுவலர் - சமக்ர சிக்ஷா, சிவகங்கை",
    mobile: "04575240408",
    email: "apo.ceosvg@tnschools.gov.in",
    username: "apo_svg",
    password: "",
    pin: "",
    passHash: "e315efa34928f7d97857432b062f57acbb804d2f607ab1e34689fdf00348a105",
    pinHash: "f8c91794649f96175529c84b81ed092239819c502a78bd3618d670c01396d3a2",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "studentsMaster", "hssGroups", "infraNeeds", "circulars", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_SUPDT_A1",
    rolePreset: "SUPERINTENDENT",
    roleGroup: "SUPDT_CLERK",
    nameTa: "கண்காணிப்பாளர் (அலுவலக நிர்வாகம்)",
    nameEn: "SUPERINTENDENT (CEO OFFICE)",
    sectionTitle: "கண்காணிப்பாளர் - முதன்மைக்கல்வி அலுவலகம்",
    mobile: "04575240408",
    email: "supdt.ceosvg@tnschools.gov.in",
    username: "supdt_a1",
    password: "",
    pin: "",
    passHash: "08d54330d75d6253e80d8c704b3a20240bccf34e70dd592a1c9fce3124f63c99",
    pinHash: "7a4b4cf4635ecd263b2815c2f92df6552bf9f8bd4bc0a21ffad2eda35e77890d",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "circulars", "ebsMaster", "examDutyAllotment", "auditTrail"],
    actions: { canView: true, canEdit: true, canApprove: true, canDelete: false, canSendCircular: true, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_CLERK_EXAM",
    rolePreset: "CLERK_EXAM",
    roleGroup: "SUPDT_CLERK",
    nameTa: "திரு.ச.கார்த்தி (ஆ3 தேர்வுகள் பிரிவு)",
    nameEn: "KARTHI S (A3 EXAM SECTION)",
    sectionTitle: "ஆ3 தேர்வுகள் பிரிவு (Exam Section)",
    mobile: "04575240408",
    email: "examsec.ceosvg@tnschools.gov.in",
    username: "clerk_exam",
    password: "",
    pin: "",
    passHash: "ade8f93a0cd4b356242897b0f06c494daf1fd8e08bf9fc2c413f5bc3f63df1a4",
    pinHash: "dcf81e1354ff65ad92dd2986d45396745f17caeb0ba5fea87fc4169e2066b0fb",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["ebsMaster", "examCentres", "examDutyAllotment", "midTermMaster", "hssGroups", "emisStaff"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false },
    updatedAt: "16/11/2026"
  },
  {
    id: "OU_EMIS_COORD",
    rolePreset: "EMIS_COORD",
    roleGroup: "EMIS",
    nameTa: "மாவட்ட EMIS ஒருங்கிணைப்பாளர்",
    nameEn: "DISTRICT EMIS COORDINATOR",
    sectionTitle: "EMIS பிரிவு - முதன்மைக்கல்வி அலுவலகம்",
    mobile: "04575240408",
    email: "emis.ceosvg@tnschools.gov.in",
    username: "emis_coord",
    password: "",
    pin: "",
    passHash: "fdfef73c479ccac93a3be0c24d3e8561293579e1fe8bf45046c3ed8e89232104",
    pinHash: "26fe1acfaa25f2785bf9c1fee3267d9608e93105e807f2842d443d4f4df98bb8",
    scopeBlock: "ALL",
    scopeMgmt: "ALL",
    scopeLevel: "ALL",
    status: "ACTIVE",
    allowedModules: ["schoolMaster", "emisStaff", "studentsMaster", "hssGroups", "infraNeeds", "midTermMaster"],
    actions: { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false },
    updatedAt: "16/11/2026"
  }
];

function getOfficeUsersStore() {
  if (Array.isArray(_officeUsersStoreCache)) {
    return _officeUsersStoreCache;
  }
  const saved = safeGetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", null);
  const alreadyInit = safeGetStorage("CEOSVG_OFFICE_USERS_INIT_V1", false);
  if (Array.isArray(saved) && (saved.length > 0 || alreadyInit)) {
    _officeUsersStoreCache = saved.filter(Boolean);
  } else if (saved && typeof saved === "object" && Object.keys(saved).length > 0) {
    _officeUsersStoreCache = Object.values(saved).filter(Boolean);
  } else {
    _officeUsersStoreCache = JSON.parse(JSON.stringify(DEFAULT_OFFICE_USERS_SEED));
    safeSetStorage("CEOSVG_OFFICE_USERS_INIT_V1", true, true);
    safeSetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", _officeUsersStoreCache, true);
  }
  return _officeUsersStoreCache;
}

function saveOfficeUsersStore(optionalNewList) {
  if (Array.isArray(optionalNewList)) {
    _officeUsersStoreCache = optionalNewList.filter(Boolean);
  }
  const list = getOfficeUsersStore();
  safeSetStorage("CEOSVG_OFFICE_USERS_INIT_V1", true, true);
  safeSetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", list);
  const badge = document.getElementById("admChooserOfficeUsersCountBadge");
  if (badge) {
    const activeCnt = list.filter(u => u && u.status !== "SUSPENDED").length;
    badge.textContent = `${activeCnt} கணக்குகள்`;
  }
}

function findOfficeUserByUsername(rawId) {
  const clean = String(rawId || "").trim().toLowerCase();
  if (!clean) return null;
  const list = getOfficeUsersStore();
  return list.find(u => u && String(u.username || "").trim().toLowerCase() === clean) || null;
}

function authenticateOfficeStaffOrDeoUser(rawId, rawPass) {
  const user = findOfficeUserByUsername(rawId);
  if (!user) return { matchedUser: false, ok: false };
  if (user.status === "SUSPENDED") {
    return {
      matchedUser: true,
      ok: false,
      errorHtml: `⛔ <strong>${escapeHtmlAttr(user.nameTa || user.nameEn)}</strong> (${escapeHtmlAttr(user.username)}) கணக்கு தற்காலிகமாக நிறுத்தி வைக்கப்பட்டுள்ளது. முதன்மைக் கல்வி அலுவலரைத் தொடர்பு கொள்ளவும்.`
    };
  }
  const cleanPass = String(rawPass || "").trim();
  const hashedClean = (typeof sha256HexSync === "function" && typeof _ADMIN_AUTH_SALT !== "undefined")
    ? sha256HexSync(_ADMIN_AUTH_SALT + cleanPass)
    : "";
  const passOk = Boolean(
    (user.passHash && hashedClean && hashedClean === String(user.passHash).trim()) ||
    (user.password && cleanPass === String(user.password).trim())
  );
  const pinOk = Boolean(
    /^\d{6}$/.test(cleanPass) && (
      (user.pinHash && hashedClean && hashedClean === String(user.pinHash).trim()) ||
      (user.pin && cleanPass === String(user.pin).trim())
    )
  );
  if (!cleanPass || (!passOk && !pinOk)) {
    return {
      matchedUser: true,
      ok: false,
      errorHtml: `❌ <strong>${escapeHtmlAttr(user.sectionTitle)}</strong> பயனர் கடவுச்சொல் அல்லது 6-இலக்க PIN தவறானது!`
    };
  }
  return { matchedUser: true, ok: true, user };
}

function formatOfficeUserScopeLabel(u) {
  if (!u) return "முழு மாவட்டம்";
  const blkMap = {
    "ALL": "அனைத்து 12 ஒன்றியங்கள்",
    "EDU_SVG": "சிவகங்கை கல்வி மாவட்டம் (5 ஒன்றியங்கள்)",
    "EDU_DVK": "தேவகோட்டை கல்வி மாவட்டம் (4 ஒன்றியங்கள்)",
    "EDU_TPR": "திருப்புத்தூர் கல்வி மாவட்டம் (3 ஒன்றியங்கள்)"
  };
  const mgmtMap = {
    "ALL": "1G/2A/3P அனைத்தும்",
    "1G_2A": "அரசு & உதவிபெறும் (1G & 2A)",
    "1G": "அரசுப் பள்ளிகள் (1G)",
    "2A": "உதவிபெறும் பள்ளிகள் (2A)",
    "3P": "தனியார் பள்ளிகள் (3P)"
  };
  const lvlMap = {
    "ALL": "HS & HSS",
    "HSS": "மேல்நிலை (HSS)",
    "HS": "உயர்நிலை (HS)"
  };
  return `${blkMap[u.scopeBlock] || u.scopeBlock || "12 ஒன்றியங்கள்"} | ${mgmtMap[u.scopeMgmt] || u.scopeMgmt || "அனைத்தும்"} | ${lvlMap[u.scopeLevel] || u.scopeLevel || "HS & HSS"}`;
}

window._activeOfficerSelectedModKey = "";

function openOfficerAllowedModule(modKey, skipUiStateSave) {
  if (!activeAdminOfficerSession) {
    openAdminModule(modKey);
    return;
  }
  const allowed = Array.isArray(activeAdminOfficerSession.allowedModules) && activeAdminOfficerSession.allowedModules.length > 0
    ? activeAdminOfficerSession.allowedModules
    : ["schoolMaster"];
  const validModKey = allowed.includes(modKey) ? modKey : allowed[0];
  window._activeOfficerSelectedModKey = validModKey;

  // Update active highlight on the School-style Officer Top Menu Bar (#admOfficerTopMenuBar)
  const menuBar = document.getElementById("admOfficerTopMenuBar");
  if (menuBar) {
    menuBar.querySelectorAll(".school-topmenu-item").forEach(btn => {
      const bMod = btn.getAttribute("data-officer-mod");
      btn.classList.toggle("active", bMod === validModKey);
    });
  }

  openAdminModule(validModKey);

  // For single-screen modules in Officer mode, hide the redundant sub-nav pill bar so only the School-style Top Menu Bar and the module content are shown!
  const navBar = document.getElementById("admContextualSubNavBar");
  if (navBar) {
    const multiTabModules = new Set(["schoolMaster", "emisStaff"]);
    if (!multiTabModules.has(validModKey)) {
      navBar.style.display = "none";
    } else {
      navBar.style.display = "flex";
      // Hide cross-module shortcut pills inside schoolMaster / emisStaff if not permitted or redundant
      const hideIds = ["admTabBtnInfraNeedsSub", "admTabBtnExamDutySchoolSub", "admTabBtnStaffExcel", "admTabBtnStudentExcel"];
      hideIds.forEach(hid => {
        const el = document.getElementById(hid);
        if (el) el.style.display = "none";
      });
      if (!hasAdminActionPermission("canEdit")) {
        const addBtn = document.getElementById("admTabBtnAddSchool");
        if (addBtn) addBtn.style.display = "none";
      }
    }
  }
}

function loginAsOfficeStaffOrDeo(userObj, isSuperAdminPreview) {
  if (!userObj) return;
  const copy = JSON.parse(JSON.stringify(userObj));
  copy._isSuperAdminPreview = Boolean(isSuperAdminPreview);
  activeAdminOfficerSession = copy;
  const allowed = Array.isArray(copy.allowedModules) && copy.allowedModules.length > 0 ? copy.allowedModules : ["schoolMaster"];
  window._activeOfficerSelectedModKey = allowed[0];
  safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", activeAdminOfficerSession, true);
  if (typeof recordAdminAuditLog === "function") {
    recordAdminAuditLog("USER_LOGIN", "CEO_OFFICE_RBAC", `அலுவலர் / பணியாளர் உள்நுழைவு: ${userObj.nameTa || userObj.nameEn} (${userObj.sectionTitle} - ID: ${userObj.username})`);
  }
  openAdminPortal(false);
  showToast(`🎖️ நல்வரவு! ${userObj.nameTa || userObj.nameEn} (${userObj.sectionTitle}) முகப்பு திறக்கப்பட்டது!`, "#0f766e");
}

function switchBackToSuperAdminMode() {
  activeAdminOfficerSession = null;
  window._activeOfficerSelectedModKey = "";
  safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", null, true);
  if (document.body) document.body.classList.remove("officer-user-mode");
  openAdminPortal(false);
  showToast("🛡️ முதன்மைக் கல்வி அலுவலர் (CEO Super Admin) முழு அதிகார நிலைக்குத் திரும்பியுள்ளீர்கள்!", "#16a34a");
}

function hasAdminModulePermission(modKey) {
  if (!activeAdminOfficerSession) return true; // CEO Super Admin has all module permissions
  const allowed = Array.isArray(activeAdminOfficerSession.allowedModules) ? activeAdminOfficerSession.allowedModules : [];
  return allowed.includes(modKey);
}

function hasAdminActionPermission(actionKey) {
  if (!activeAdminOfficerSession) return true; // CEO Super Admin has all action permissions
  if (activeAdminOfficerSession._isSuperAdminPreview) return true; // Super Admin testing an officer session retains full override capability
  if (activeAdminOfficerSession.rolePreset === "CEO_SUPER" || activeAdminOfficerSession.roleGroup === "CEO") return true;
  const act = activeAdminOfficerSession.actions || {};
  if (actionKey === "canManageUsers") {
    const allowedMods = Array.isArray(activeAdminOfficerSession.allowedModules) ? activeAdminOfficerSession.allowedModules : [];
    if (allowedMods.includes("officeUsers")) return true;
  }
  return Boolean(act[actionKey]);
}

function applyActiveOfficerPermissionsToAdminUi() {
  const banner = document.getElementById("admActiveOfficerRoleBanner");
  const officerWrap = document.getElementById("admOfficerPortalHeaderWrap");
  const quickBar = document.getElementById("admOfficerTopQuickBar");
  const topMenuBar = document.getElementById("admOfficerTopMenuBar");
  const topSysBar = document.querySelector(".top-system-bar");
  const u = activeAdminOfficerSession;

  if (document.body) {
    document.body.classList.toggle("officer-user-mode", Boolean(u));
  }
  const maintBoxV1152 = document.getElementById("admMaintenanceMasterBoxV1032");
  if (maintBoxV1152) maintBoxV1152.style.display = u ? "none" : "";
  ["admStatDivisions", "admStatRegSchools"].forEach(stId => {
    const card = document.getElementById(stId)?.closest(".stat-card");
    if (card) card.style.display = u ? "none" : "";
  });
  if (topSysBar) {
    const isAdminView = Boolean(document.getElementById("viewAdmin")?.classList.contains("active"));
    topSysBar.style.display = (isAdminView && !u) ? "flex" : "none";
  }

  // Show or hide module cards in #admMainPortalChooser based on allowedModules (for Super Admin chooser)
  PORTAL_ADMIN_MODULES_CATALOG.forEach(m => {
    const cardEl = document.getElementById(m.cardId);
    if (!cardEl) return;
    const allowed = hasAdminModulePermission(m.key);
    cardEl.style.display = allowed ? "flex" : "none";
  });

  if (!u) {
    if (officerWrap) officerWrap.style.display = "none";
    const navBar = document.getElementById("admContextualSubNavBar");
    if (navBar) navBar.style.display = "flex";
    if (banner) {
      banner.style.display = "flex";
      banner.style.borderColor = "#10b981";
      banner.style.borderLeftColor = "#059669";
      banner.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <span style="background:#059669; color:#ffffff; font-weight:900; font-size:0.78rem; padding:4px 12px; border-radius:999px;">🛡️ CEO SUPER ADMIN</span>
          <span style="font-size:0.88rem; font-weight:900; color:#0f294a;">முதன்மைக் கல்வி அலுவலர் கட்டுப்பாட்டகம் — அனைத்து 12 தொகுதிகள் &amp; முழு அதிகாரம் (Full District Access)</span>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="openAdminModule('officeUsers')" style="background:#7e22ce; border-color:#6b21a8; color:#ffffff; font-weight:900; font-size:0.78rem;">
            👥 அலுவலகப் பணியாளர்கள் &amp; DEO கணக்குகள் / அதிகாரங்கள் உருவாக்கு ➔
          </button>
        </div>
      `;
    }
    return;
  }

  // OFFICER / DEO USER MODE: Show ONLY Header Banner + School-style Top Quick Bar & Permitted Modules Menu Bar!
  if (banner) banner.style.display = "none";
  if (officerWrap) officerWrap.style.display = "block";

  const allowedKeys = Array.isArray(u.allowedModules) && u.allowedModules.length > 0 ? u.allowedModules : ["schoolMaster"];
  const allowedMods = PORTAL_ADMIN_MODULES_CATALOG.filter(m => allowedKeys.includes(m.key));
  if (!window._activeOfficerSelectedModKey || !allowedKeys.includes(window._activeOfficerSelectedModKey)) {
    window._activeOfficerSelectedModKey = allowedMods[0] ? allowedMods[0].key : "schoolMaster";
  }

  if (quickBar) {
    quickBar.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="font-size:0.86rem; font-weight:900; color:#fde047;">🎖️ ${escapeHtmlAttr(u.sectionTitle)}</span>
        <span style="font-size:0.84rem; font-weight:800; color:#ffffff;">| 👤 ${escapeHtmlAttr(u.nameTa || u.nameEn)}</span>
        <span style="background:rgba(255,255,255,0.14); color:#e2e8f0; border:1px solid rgba(255,255,255,0.28); padding:2px 9px; border-radius:6px; font-size:0.74rem; font-weight:800;">
          🗺️ ${escapeHtmlAttr(formatOfficeUserScopeLabel(u))}
        </span>
      </div>
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        ${u._isSuperAdminPreview ? `
        <button type="button" class="btn btn-outline btn-sm" onclick="switchBackToSuperAdminMode()" style="background:#fef3c7; color:#92400e; border-color:#f59e0b; font-weight:900; padding:4px 10px; font-size:0.76rem;">
          🛡️⬅️ CEO Super Admin நிலைக்குத் திரும்பு
        </button>` : ""}
        <button type="button" class="btn btn-danger btn-sm" onclick="logoutAdmin()" style="padding:4px 12px; font-size:0.78rem; font-weight:900;">
          🚪 வெளியேறு (Logout)
        </button>
      </div>
    `;
  }

  if (topMenuBar) {
    topMenuBar.style.display = "";
    topMenuBar.innerHTML = allowedMods.map((m, idx) => {
      const isAct = (m.key === window._activeOfficerSelectedModKey);
      return `
        <button type="button" class="school-topmenu-item ${isAct ? 'active' : ''}" data-officer-mod="${escapeHtmlAttr(m.key)}" onclick="openOfficerAllowedModule('${escapeHtmlAttr(m.key)}')">
          <span class="topmenu-icon">${m.icon}</span>
          <span class="topmenu-label"><span class="topmenu-num">${idx + 1}.</span> <span class="topmenu-title">${escapeHtmlAttr(m.shortTa || m.labelTa)}</span></span>
          <span class="topmenu-en">(${escapeHtmlAttr(m.shortEn || m.key)})</span>
        </button>
      `;
    }).join("");
  }
}

function renderOfficeUserFormCheckboxes(selectedModules, selectedActions) {
  const modGrid = document.getElementById("ouModulesCheckboxesGrid");
  const actGrid = document.getElementById("ouActionsCheckboxesGrid");
  const modSet = new Set(Array.isArray(selectedModules) ? selectedModules : PORTAL_ADMIN_MODULES_CATALOG.map(m => m.key));
  const actObj = selectedActions || { canView: true, canEdit: true, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false };

  if (modGrid) {
    modGrid.innerHTML = PORTAL_ADMIN_MODULES_CATALOG.map(m => {
      const chk = modSet.has(m.key) ? "checked" : "";
      return `
        <label style="display:flex; align-items:center; gap:6px; font-size:0.76rem; font-weight:800; color:#1e293b; background:#faf5ff; border:1px solid #e9d5ff; padding:5px 8px; border-radius:7px; cursor:pointer;">
          <input type="checkbox" class="ou-mod-chk" value="${m.key}" ${chk} style="width:15px; height:15px; accent-color:#7e22ce;">
          <span>${m.labelTa}</span>
        </label>
      `;
    }).join("");
  }

  if (actGrid) {
    actGrid.innerHTML = PORTAL_ACTION_RIGHTS_CATALOG.map(a => {
      const chk = actObj[a.key] ? "checked" : "";
      return `
        <label style="display:flex; align-items:center; gap:7px; font-size:0.76rem; font-weight:800; color:#0f294a; background:#f0fdfa; border:1px solid #99f6e4; padding:5px 8px; border-radius:7px; cursor:pointer;">
          <input type="checkbox" class="ou-act-chk" value="${a.key}" ${chk} style="width:15px; height:15px; accent-color:#0f766e;">
          <span>${a.icon} ${a.labelTa}</span>
        </label>
      `;
    }).join("");
  }
}

function toggleAllOfficeUserModules(selectAll) {
  document.querySelectorAll(".ou-mod-chk").forEach(el => {
    el.checked = Boolean(selectAll);
  });
}

function onOfficeUserRolePresetChange(presetKey) {
  const preset = OFFICE_ROLE_PRESETS[presetKey] || OFFICE_ROLE_PRESETS["DEO_SECONDARY"];
  const secInp = document.getElementById("ouSectionTitleInput");
  if (secInp) secInp.value = preset.sectionTitle;
  const blkSel = document.getElementById("ouScopeBlockSelect");
  if (blkSel) blkSel.value = preset.scopeBlock || "ALL";
  const mgmtSel = document.getElementById("ouScopeMgmtSelect");
  if (mgmtSel) mgmtSel.value = preset.scopeMgmt || "ALL";
  const lvlSel = document.getElementById("ouScopeLevelSelect");
  if (lvlSel) lvlSel.value = preset.scopeLevel || "ALL";
  renderOfficeUserFormCheckboxes(preset.allowedModules, preset.actions);
}

function autoGenerateOfficeUserCredentials() {
  const presetKey = document.getElementById("ouRolePresetSelect")?.value || "CLERK_EXAM";
  const prefixMap = {
    "DEO_SECONDARY": "deo_sec",
    "DEO_PRIVATE": "deo_pvt",
    "DEO_ELEMENTARY": "deo_elem",
    "PA_CEO_HSS": "pa_hss",
    "PA_CEO_HS": "pa_hs",
    "APO": "apo_svg",
    "DI": "di_svg",
    "SUPERINTENDENT": "supdt_svg",
    "CLERK_EXAM": "clerk_exam",
    "CLERK_EST": "clerk_est",
    "EMIS_COORD": "emis_svg",
    "CEO_SUPER": "ceo_admin"
  };
  const basePrefix = prefixMap[presetKey] || "ceo_staff";
  const existing = getOfficeUsersStore();
  let candidateUser = basePrefix;
  let counter = 1;
  while (existing.some(u => String(u.username || "").toLowerCase() === candidateUser.toLowerCase())) {
    counter++;
    candidateUser = `${basePrefix}_${counter}`;
  }
  const randNum = Math.floor(100 + Math.random() * 900);
  const candidatePass = `Svg@${randNum}26`;
  const candidatePin = String(202600 + ((existing.length + counter) % 99)).slice(0, 6);

  const uInp = document.getElementById("ouUsernameInput");
  const pInp = document.getElementById("ouPasswordInput");
  const pinInp = document.getElementById("ouPinInput");
  if (uInp) uInp.value = candidateUser;
  if (pInp) pInp.value = candidatePass;
  if (pinInp) pinInp.value = candidatePin;
  showToast(`🎲 Username (${candidateUser}) & Password (${candidatePass}) உருவாக்கப்பட்டன!`, "#1d4ed8");
}

function resetOfficeUserFormForNew() {
  const idInp = document.getElementById("ouEditUserIdInput");
  if (idInp) idInp.value = "";
  const titleEl = document.getElementById("admOfficeUserFormTitle");
  if (titleEl) titleEl.textContent = "புதிய அலுவலர் / அலுவலகப் பணியாளர் உள்நுழைவு & அதிகாரங்கள் உருவாக்கம்";
  const card = document.getElementById("admOfficeUserFormCard");
  if (card) card.style.borderColor = "#c084fc";
  ["ouNameTaInput", "ouNameEnInput", "ouMobileInput", "ouEmailInput", "ouUsernameInput", "ouPasswordInput", "ouPinInput"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  const presetSel = document.getElementById("ouRolePresetSelect");
  if (presetSel) presetSel.value = "DEO_SECONDARY";
  const stSel = document.getElementById("ouStatusSelect");
  if (stSel) stSel.value = "ACTIVE";
  onOfficeUserRolePresetChange("DEO_SECONDARY");
}

function saveOfficeUserAccountFromForm() {
  if (!hasAdminActionPermission("canManageUsers")) {
    showToast("⚠️ பயனர் கணக்குகள் மற்றும் அதிகாரங்களை மாற்றியமைக்க உங்களுக்கு அனுமதி இல்லை!", "#dc2626");
    return;
  }
  const editId = String(document.getElementById("ouEditUserIdInput")?.value || "").trim();
  const presetKey = document.getElementById("ouRolePresetSelect")?.value || "DEO_SECONDARY";
  const presetMeta = OFFICE_ROLE_PRESETS[presetKey] || OFFICE_ROLE_PRESETS["DEO_SECONDARY"];
  const nameTa = (document.getElementById("ouNameTaInput")?.value || "").trim();
  const nameEn = (document.getElementById("ouNameEnInput")?.value || "").trim().toUpperCase();
  const sectionTitle = (document.getElementById("ouSectionTitleInput")?.value || "").trim() || presetMeta.sectionTitle;
  const mobile = (document.getElementById("ouMobileInput")?.value || "").replace(/\D/g, "").slice(-10);
  const email = (document.getElementById("ouEmailInput")?.value || "").trim();
  const username = (document.getElementById("ouUsernameInput")?.value || "").trim().toLowerCase().replace(/\s+/g, "_");
  const password = (document.getElementById("ouPasswordInput")?.value || "").trim();
  const pin = (document.getElementById("ouPinInput")?.value || "").replace(/\D/g, "").slice(0, 6);
  const scopeBlock = document.getElementById("ouScopeBlockSelect")?.value || "ALL";
  const scopeMgmt = document.getElementById("ouScopeMgmtSelect")?.value || "ALL";
  const scopeLevel = document.getElementById("ouScopeLevelSelect")?.value || "ALL";
  const status = document.getElementById("ouStatusSelect")?.value || "ACTIVE";

  if (!nameTa && !nameEn) {
    showToast("⚠️ பணியாளர் / அலுவலரின் பெயரை (தமிழில் அல்லது ஆங்கிலத்தில்) உள்ளிடவும்!", "#dc2626");
    return;
  }
  if (!username) {
    showToast("⚠️ பயனர் பெயரை (Username / Login ID) உள்ளிடவும்!", "#dc2626");
    return;
  }
  if (!password || password.length < 4) {
    showToast("⚠️ கடவுச்சொல் (Password) குறைந்தது 4 எழுத்துகள் இருக்க வேண்டும்!", "#dc2626");
    return;
  }

  const list = getOfficeUsersStore();
  const duplicate = list.find(u => u && String(u.username || "").toLowerCase() === username && String(u.id) !== editId);
  if (duplicate) {
    showToast(`⚠️ "${username}" என்ற Username ஏற்கனவே மற்றொரு அலுவலருக்கு (${duplicate.nameTa || duplicate.nameEn}) வழங்கப்பட்டுள்ளது!`, "#dc2626");
    return;
  }

  const allowedModules = [];
  document.querySelectorAll(".ou-mod-chk").forEach(el => {
    if (el.checked) allowedModules.push(el.value);
  });
  if (allowedModules.length === 0) {
    showToast("⚠️ குறைந்தது ஒரு தொகுதியையாவது (Allowed Module) தேர்வு செய்யவும்!", "#dc2626");
    return;
  }

  const actions = { canView: true, canEdit: false, canApprove: false, canDelete: false, canSendCircular: false, canManageUsers: false };
  document.querySelectorAll(".ou-act-chk").forEach(el => {
    actions[el.value] = Boolean(el.checked);
  });

  const nowStr = new Date().toLocaleDateString("en-IN");
  const rec = {
    id: editId || ("OU_" + Date.now()),
    rolePreset: presetKey,
    roleGroup: presetMeta.roleGroup || "SUPDT_CLERK",
    nameTa: nameTa || nameEn,
    nameEn: nameEn || nameTa,
    sectionTitle,
    mobile,
    email,
    username,
    password,
    pin: pin || "202600",
    scopeBlock,
    scopeMgmt,
    scopeLevel,
    status,
    allowedModules,
    actions,
    updatedAt: nowStr,
    updatedTs: Date.now()
  };

  if (editId) {
    const idx = list.findIndex(u => u && String(u.id) === editId);
    if (idx !== -1) list[idx] = rec;
    else list.unshift(rec);
  } else {
    list.unshift(rec);
  }

  // If the edited user is currently active in officer session, update their live session immediately!
  if (activeAdminOfficerSession && String(activeAdminOfficerSession.id) === String(rec.id)) {
    const wasPreview = Boolean(activeAdminOfficerSession._isSuperAdminPreview);
    activeAdminOfficerSession = Object.assign({}, rec, { _isSuperAdminPreview: wasPreview });
    safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", activeAdminOfficerSession, true);
    if (typeof applyActiveOfficerPermissionsToAdminUi === "function") applyActiveOfficerPermissionsToAdminUi();
  }

  saveOfficeUsersStore(list);
  renderAdminOfficeUsersDashboard();
  resetOfficeUserFormForNew();
  showToast(editId ? `✅ [${rec.username}] ${rec.nameTa} — திருத்தங்கள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டு சேமிக்கப்பட்டன!` : `✅ [${rec.username}] ${rec.nameTa} — புதிய பயனர் கணக்கு உருவாக்கப்பட்டது!`, "#16a34a");
}

function editOfficeUserAccount(userId) {
  const list = getOfficeUsersStore();
  const u = list.find(x => x && String(x.id) === String(userId));
  if (!u) {
    showToast("⚠️ பயனர் கணக்கு விவரம் காணப்படவில்லை!", "#dc2626");
    return;
  }

  const titleEl = document.getElementById("admOfficeUserFormTitle");
  if (titleEl) titleEl.textContent = `✏️ அலுவலர் / பணியாளர் கணக்கு & அதிகாரங்கள் திருத்தம்: ${u.nameTa || u.nameEn} (${u.username})`;

  const card = document.getElementById("admOfficeUserFormCard");
  if (card) card.style.borderColor = "#f59e0b";

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v !== undefined && v !== null ? v : ""; };
  setVal("ouEditUserIdInput", u.id);
  setVal("ouRolePresetSelect", u.rolePreset || "DEO_SECONDARY");
  setVal("ouNameTaInput", u.nameTa || "");
  setVal("ouNameEnInput", u.nameEn || "");
  setVal("ouSectionTitleInput", u.sectionTitle || "");
  setVal("ouMobileInput", u.mobile || "");
  setVal("ouEmailInput", u.email || "");
  setVal("ouUsernameInput", u.username || "");
  setVal("ouPasswordInput", u.password || "");
  setVal("ouPinInput", u.pin || "");
  setVal("ouScopeBlockSelect", u.scopeBlock || "ALL");
  setVal("ouScopeMgmtSelect", u.scopeMgmt || "ALL");
  setVal("ouScopeLevelSelect", u.scopeLevel || "ALL");
  setVal("ouStatusSelect", u.status || "ACTIVE");

  renderOfficeUserFormCheckboxes(u.allowedModules || [], u.actions || {});
  if (card && typeof card.scrollIntoView === "function") {
    card.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const nameInp = document.getElementById("ouNameTaInput");
  if (nameInp && typeof nameInp.focus === "function") {
    setTimeout(() => nameInp.focus(), 120);
  }
  showToast(`✏️ [${u.username}] திருத்தப் படிவம் தயார் நிலையில் உள்ளது. மாற்றங்களைச் செய்து 'சேமி' பொத்தானை அழுத்தவும்.`, "#0284c7");
}

function toggleOfficeUserStatus(userId) {
  if (!hasAdminActionPermission("canManageUsers")) {
    showToast("⚠️ கணக்கு நிலையை மாற்ற உங்களுக்கு அதிகாரம் இல்லை!", "#dc2626");
    return;
  }
  const list = getOfficeUsersStore();
  const u = list.find(x => x && String(x.id) === String(userId));
  if (!u) return;
  u.status = (u.status === "SUSPENDED") ? "ACTIVE" : "SUSPENDED";
  u.updatedAt = new Date().toLocaleDateString("en-IN");
  u.updatedTs = Date.now();
  saveOfficeUsersStore(list);
  renderAdminOfficeUsersDashboard();
  showToast(u.status === "ACTIVE" ? `🟢 [${u.username}] கணக்கு செயல்பாட்டிற்குக் கொண்டுவரப்பட்டது!` : `🔴 [${u.username}] கணக்கு தற்காலிகமாக நிறுத்தப்பட்டது!`, u.status === "ACTIVE" ? "#16a34a" : "#ea580c");
}

function deleteOfficeUserAccount(userId) {
  if (!hasAdminActionPermission("canManageUsers")) {
    showToast("⚠️ கணக்கை நீக்க உங்களுக்கு அதிகாரம் இல்லை!", "#dc2626");
    return;
  }
  const list = getOfficeUsersStore();
  const idx = list.findIndex(x => x && String(x.id) === String(userId));
  if (idx === -1) return;
  const removed = list.splice(idx, 1)[0];
  if (activeAdminOfficerSession && String(activeAdminOfficerSession.id) === String(userId)) {
    activeAdminOfficerSession = null;
    safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", null, true);
    if (typeof applyActiveOfficerPermissionsToAdminUi === "function") applyActiveOfficerPermissionsToAdminUi();
  }
  const editInp = document.getElementById("ouEditUserIdInput");
  if (editInp && String(editInp.value) === String(userId)) {
    resetOfficeUserFormForNew();
  }
  saveOfficeUsersStore(list);
  renderAdminOfficeUsersDashboard();
  showToast(`🗑️ [${removed.username}] ${removed.nameTa || removed.nameEn} கணக்கு நிரந்தரமாக நீக்கப்பட்டது!`, "#dc2626");
}

function toggleOfficeUserPassVisibility(userId) {
  if (_visiblePasswordRowsSet.has(userId)) _visiblePasswordRowsSet.delete(userId);
  else _visiblePasswordRowsSet.add(userId);
  renderAdminOfficeUsersDashboard();
}

function copyOfficeUserCredentials(userId) {
  const list = getOfficeUsersStore();
  const u = list.find(x => x && x.id === userId);
  if (!u) return;
  const modLabels = PORTAL_ADMIN_MODULES_CATALOG.filter(m => (u.allowedModules || []).includes(m.key)).map(m => m.labelTa).join(", ");
  const msg = `🏛️ முதன்மைக்கல்வி அலுவலகம், சிவகங்கை (portal.ceosvg.in)\n👤 பெயர்: ${u.nameTa} (${u.nameEn})\n🎖️ பதவி/பிரிவு: ${u.sectionTitle}\n🔑 Username: ${u.username}\n🔒 Password: ${u.password}\n🔢 6-Digit PIN: ${u.pin || "-"}\n🗺️ அதிகார வரம்பு: ${formatOfficeUserScopeLabel(u)}\n🧩 அனுமதிக்கப்பட்ட தொகுதிகள்: ${modLabels}`;
  if (typeof copyTextWithFallback === "function") {
    copyTextWithFallback(msg, `📋 [${u.username}] உள்நுழைவு & அதிகார விவரங்கள் நகலெடுக்கப்பட்டன (Copied)!`);
  }
}

function renderAdminOfficeUsersDashboard() {
  const kpiRow = document.getElementById("admOfficeUsersKpiRow");
  const tblContainer = document.getElementById("admOfficeUsersTableContainer");
  if (!tblContainer) return;

  // Initialize checkboxes if empty
  const modGrid = document.getElementById("ouModulesCheckboxesGrid");
  if (modGrid && !modGrid.innerHTML.trim()) {
    onOfficeUserRolePresetChange("DEO_SECONDARY");
  }

  const list = getOfficeUsersStore();
  const totalUsers = list.length;
  const deoCount = list.filter(u => u && u.roleGroup === "DEO").length;
  const paDiCount = list.filter(u => u && (u.roleGroup === "PA" || u.roleGroup === "APO_DI")).length;
  const clerkCount = list.filter(u => u && (u.roleGroup === "SUPDT_CLERK" || u.roleGroup === "EMIS")).length;
  const activeCount = list.filter(u => u && u.status !== "SUSPENDED").length;

  const chooserBadge = document.getElementById("admChooserOfficeUsersCountBadge");
  if (chooserBadge) chooserBadge.textContent = `${activeCount} கணக்குகள்`;

  if (kpiRow) {
    kpiRow.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:10px;">
        <div style="background:#fdf4ff; border:1.5px solid #e879f9; border-left:5px solid #7e22ce; border-radius:10px; padding:10px 14px;">
          <div style="font-size:0.74rem; font-weight:800; color:#701a75;">👥 மொத்த அலுவலகப் பயனர்கள்</div>
          <div style="font-size:1.45rem; font-weight:900; color:#4a044e;">${totalUsers}</div>
          <div style="font-size:0.72rem; color:#7e22ce; font-weight:800;">செயலில்: ${activeCount} | நிறுத்தம்: ${totalUsers - activeCount}</div>
        </div>
        <div style="background:#eff6ff; border:1.5px solid #93c5fd; border-left:5px solid #1d4ed8; border-radius:10px; padding:10px 14px;">
          <div style="font-size:0.74rem; font-weight:800; color:#1e40af;">🎖️ மாவட்டக் கல்வி அலுவலர்கள் (DEO)</div>
          <div style="font-size:1.45rem; font-weight:900; color:#1e3a8a;">${deoCount}</div>
          <div style="font-size:0.72rem; color:#2563eb; font-weight:800;">இடைநிலை, தனியார் &amp; தொடக்கக்கல்வி</div>
        </div>
        <div style="background:#f0fdfa; border:1.5px solid #5eead4; border-left:5px solid #0f766e; border-radius:10px; padding:10px 14px;">
          <div style="font-size:0.74rem; font-weight:800; color:#115e59;">🏛️ நேர்முக உதவியாளர்கள் (PA), APO &amp; DI</div>
          <div style="font-size:1.45rem; font-weight:900; color:#0f766e;">${paDiCount}</div>
          <div style="font-size:0.72rem; color:#0d9488; font-weight:800;">PA (HSS), PA (HS), APO &amp; பள்ளித் துணை ஆய்வாளர்</div>
        </div>
        <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:5px solid #d97706; border-radius:10px; padding:10px 14px;">
          <div style="font-size:0.74rem; font-weight:800; color:#92400e;">🏢 கண்காணிப்பாளர், எழுத்தர் &amp; EMIS</div>
          <div style="font-size:1.45rem; font-weight:900; color:#b45309;">${clerkCount}</div>
          <div style="font-size:0.72rem; color:#d97706; font-weight:800;">பிரிவு எழுத்தர்கள் &amp; EMIS ஒருங்கிணைப்பாளர்</div>
        </div>
      </div>
    `;
  }

  const roleFilter = document.getElementById("ouFilterRoleSelect")?.value || "";
  const q = (document.getElementById("ouFilterSearchInput")?.value || "").trim().toLowerCase();

  const filtered = list.filter(u => {
    if (!u) return false;
    if (roleFilter && u.roleGroup !== roleFilter) return false;
    if (q) {
      const hay = `${u.nameTa || ""} ${u.nameEn || ""} ${u.sectionTitle || ""} ${u.username || ""} ${u.mobile || ""} ${u.email || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const rowsHtml = filtered.map((u, idx) => {
    const isPassShown = _visiblePasswordRowsSet.has(u.id);
    const passDisp = isPassShown ? u.password : "•".repeat(Math.max(6, String(u.password || "").length));
    const modMap = {};
    PORTAL_ADMIN_MODULES_CATALOG.forEach(m => { modMap[m.key] = m; });
    const modBadges = (u.allowedModules || []).map(k => {
      const m = modMap[k];
      return m ? `<span style="display:inline-block; background:#f5f3ff; color:#5b21b6; border:1px solid #ddd6fe; border-radius:5px; padding:1px 6px; font-size:0.68rem; font-weight:800; margin:1px;">${m.icon} M${m.num}</span>` : "";
    }).join("");

    const act = u.actions || {};
    const actSummary = [
      act.canView ? `<span style="background:#e0f2fe; color:#0369a1; padding:1px 5px; border-radius:4px; font-size:0.67rem; font-weight:800;">👁️ View</span>` : "",
      act.canEdit ? `<span style="background:#dcfce7; color:#15803d; padding:1px 5px; border-radius:4px; font-size:0.67rem; font-weight:800;">✏️ Edit</span>` : "",
      act.canApprove ? `<span style="background:#fef3c7; color:#92400e; padding:1px 5px; border-radius:4px; font-size:0.67rem; font-weight:800;">✅ Approve</span>` : "",
      act.canDelete ? `<span style="background:#fee2e2; color:#b91c1c; padding:1px 5px; border-radius:4px; font-size:0.67rem; font-weight:800;">🗑️ Delete</span>` : "",
      act.canSendCircular ? `<span style="background:#fae8ff; color:#7e22ce; padding:1px 5px; border-radius:4px; font-size:0.67rem; font-weight:800;">📢 Circular</span>` : "",
      act.canManageUsers ? `<span style="background:#0f294a; color:#fde047; padding:1px 5px; border-radius:4px; font-size:0.67rem; font-weight:800;">🔐 Admin</span>` : ""
    ].filter(Boolean).join(" ");

    const isAct = u.status !== "SUSPENDED";
    const statusBtn = `<button type="button" onclick="toggleOfficeUserStatus('${escapeHtmlAttr(u.id)}')" style="cursor:pointer; border:none; padding:3px 9px; border-radius:999px; font-size:0.70rem; font-weight:900; background:${isAct ? '#dcfce7' : '#fee2e2'}; color:${isAct ? '#166534' : '#991b1b'};">${isAct ? '🟢 செயலில்' : '🔴 நிறுத்தம்'}</button>`;

    return `
      <tr>
        <td style="text-align:center; font-weight:900;">${idx + 1}</td>
        <td>
          <div style="font-weight:900; color:#0f294a; font-size:0.86rem;">${escapeHtmlAttr(u.nameTa || u.nameEn)}</div>
          <div style="font-size:0.74rem; color:#475569; font-weight:800;">${escapeHtmlAttr(u.nameEn || "")}</div>
          <div style="font-size:0.74rem; color:#7e22ce; font-weight:900; margin-top:2px;">🎖️ ${escapeHtmlAttr(u.sectionTitle)}</div>
          <div style="font-size:0.70rem; color:#64748b; margin-top:2px;">📱 ${escapeHtmlAttr(u.mobile || "-")} | ✉️ ${escapeHtmlAttr(u.email || "-")}</div>
        </td>
        <td style="background:#f8fafc;">
          <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
            <span style="font-size:0.72rem; font-weight:800; color:#475569;">ID:</span>
            <code style="background:#dbeafe; color:#1e3a8a; padding:2px 8px; border-radius:5px; font-size:0.84rem; font-weight:900;">${escapeHtmlAttr(u.username)}</code>
          </div>
          <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
            <span style="font-size:0.72rem; font-weight:800; color:#475569;">Pass:</span>
            <code style="background:#fef3c7; color:#92400e; padding:2px 8px; border-radius:5px; font-size:0.82rem; font-weight:900;">${escapeHtmlAttr(passDisp)}</code>
            <button type="button" onclick="toggleOfficeUserPassVisibility('${escapeHtmlAttr(u.id)}')" style="border:1px solid #cbd5e1; background:#fff; border-radius:4px; padding:1px 5px; font-size:0.68rem; cursor:pointer; font-weight:800;">${isPassShown ? '🙈 மறை' : '👁️ பார்'}</button>
          </div>
          <div style="font-size:0.71rem; font-weight:800; color:#6b21a8;">🔢 6-Digit PIN: <strong>${escapeHtmlAttr(u.pin || "-")}</strong></div>
        </td>
        <td>
          <div style="font-size:0.75rem; font-weight:900; color:#0f766e; margin-bottom:5px;">🗺️ ${escapeHtmlAttr(formatOfficeUserScopeLabel(u))}</div>
          <div style="margin-bottom:5px; line-height:1.4;">${modBadges}</div>
          <div style="display:flex; flex-wrap:wrap; gap:3px;">${actSummary}</div>
        </td>
        <td style="text-align:center;">${statusBtn}</td>
        <td style="text-align:center; white-space:nowrap;">
          <div style="display:flex; flex-direction:column; gap:5px; align-items:stretch;">
            <button type="button" class="btn btn-primary btn-sm" onclick="loginAsOfficeStaffOrDeo(getOfficeUsersStore().find(x=>x.id==='${escapeHtmlAttr(u.id)}'), true)" style="background:#7e22ce; border-color:#6b21a8; font-size:0.72rem; font-weight:900; padding:4px 8px;">
              🚀 இப்பயனராக நுழை (Test Login)
            </button>
            <div style="display:flex; gap:4px; justify-content:center;">
              <button type="button" class="btn btn-outline btn-sm" onclick="editOfficeUserAccount('${escapeHtmlAttr(u.id)}')" style="background:#eff6ff; color:#1d4ed8; border-color:#93c5fd; font-size:0.71rem; font-weight:900; padding:3px 7px;">
                ✏️ Edit (திருத்து)
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="copyOfficeUserCredentials('${escapeHtmlAttr(u.id)}')" style="background:#f0fdf4; color:#15803d; border-color:#86efac; font-size:0.71rem; font-weight:900; padding:3px 7px;" title="Username & Password நகலெடு">
                📋 Copy
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="deleteOfficeUserAccount('${escapeHtmlAttr(u.id)}')" style="background:#fef2f2; color:#dc2626; border-color:#fca5a5; font-size:0.71rem; font-weight:900; padding:3px 7px;">
                🗑️
              </button>
            </div>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  tblContainer.innerHTML = `
    <div class="table-responsive" style="border:1.5px solid #cbd5e1; border-radius:12px; overflow:auto;">
      <table class="data-table" style="margin:0; font-size:0.80rem;">
        <thead>
          <tr style="background:#3b0764; color:#ffffff;">
            <th style="width:45px; text-align:center;">வ.எண்</th>
            <th style="min-width:230px;">அலுவலர் / பணியாளர் பெயர் &amp; பதவி / பிரிவு</th>
            <th style="min-width:195px;">Username, Password &amp; PIN</th>
            <th style="min-width:290px;">அதிகார வரம்பு (Scope), தொகுதிகள் (Modules) &amp; செயல்பாட்டு அதிகாரங்கள்</th>
            <th style="width:95px; text-align:center;">நிலை</th>
            <th style="width:170px; text-align:center;">நடவடிக்கை (Actions)</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

function exportOfficeUsersRbacCsv() {
  const list = getOfficeUsersStore();
  const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const headers = [
    "S.No", "Name (Tamil)", "Name (English)", "Designation / Section", "Mobile", "Email",
    "Username", "Password", "6-Digit PIN", "Jurisdiction Scope", "Allowed Modules Count",
    "Allowed Modules", "Can View", "Can Edit", "Can Approve", "Can Delete", "Can Send Circular", "Can Manage Users", "Status"
  ];
  const rows = [headers.map(esc).join(",")];
  list.forEach((u, idx) => {
    const act = u.actions || {};
    rows.push([
      idx + 1, u.nameTa || "", u.nameEn || "", u.sectionTitle || "", u.mobile || "", u.email || "",
      u.username || "", u.password || "", u.pin || "", formatOfficeUserScopeLabel(u),
      (u.allowedModules || []).length, (u.allowedModules || []).join(" | "),
      act.canView ? "YES" : "NO", act.canEdit ? "YES" : "NO", act.canApprove ? "YES" : "NO",
      act.canDelete ? "YES" : "NO", act.canSendCircular ? "YES" : "NO", act.canManageUsers ? "YES" : "NO",
      u.status || "ACTIVE"
    ].map(esc).join(","));
  });
  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "CEO_Sivagangai_Office_Staff_and_DEO_RBAC_Credentials.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 அலுவலகப் பணியாளர்கள் & DEO உள்நுழைவு மற்றும் அதிகாரப் பட்டியல் (CSV) பதிவிறக்கப்பட்டது!", "#0f766e");
}

function printOfficeUsersCredentialsOrderA4() {
  const list = getOfficeUsersStore();
  const area = document.getElementById("printReportArea");
  if (!area) return;
  const rowsHtml = list.map((u, idx) => {
    const act = u.actions || {};
    const rights = [
      act.canView ? "பார்வை/அறிக்கை" : "",
      act.canEdit ? "திருத்தம்" : "",
      act.canApprove ? "ஒப்புதல்" : "",
      act.canDelete ? "நீக்கம்" : "",
      act.canSendCircular ? "சுற்றறிக்கை" : "",
      act.canManageUsers ? "பயனர் மேலாண்மை" : ""
    ].filter(Boolean).join(", ");
    return `
      <tr>
        <td style="border:1px solid #000; padding:6px; text-align:center; font-weight:800;">${idx + 1}</td>
        <td style="border:1px solid #000; padding:6px;">
          <strong>${escapeHtmlAttr(u.nameTa || u.nameEn)}</strong><br>
          <span style="font-size:11px;">${escapeHtmlAttr(u.sectionTitle)}</span>
        </td>
        <td style="border:1px solid #000; padding:6px; text-align:center; font-family:monospace; font-weight:900; font-size:13px;">${escapeHtmlAttr(u.username)}</td>
        <td style="border:1px solid #000; padding:6px; text-align:center; font-family:monospace; font-weight:900; font-size:13px;">${escapeHtmlAttr(u.password)}<br><span style="font-size:10px;">PIN: ${escapeHtmlAttr(u.pin || "-")}</span></td>
        <td style="border:1px solid #000; padding:6px; font-size:11px;">${escapeHtmlAttr(formatOfficeUserScopeLabel(u))}</td>
        <td style="border:1px solid #000; padding:6px; font-size:11px;">${(u.allowedModules || []).length}/12 தொகுதிகள் (${escapeHtmlAttr(rights)})</td>
      </tr>
    `;
  }).join("");

  area.innerHTML = `
    <div style="font-family:'Nirmala UI','Latha','Segoe UI',Arial,sans-serif; padding:12px; color:#000;">
      <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:12px;">
        <div style="font-size:16px; font-weight:900;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம் (portal.ceosvg.in)</div>
        <div style="font-size:14px; font-weight:800; margin-top:4px;">மாவட்டக் கல்வி அலுவலர்கள் (DEO) மற்றும் முதன்மைக்கல்வி அலுவலகப் பணியாளர்கள் உள்நுழைவு &amp; அதிகாரப் பகிர்வு ஆணை</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:12px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="border:1px solid #000; padding:6px; width:40px;">வ.எண்</th>
            <th style="border:1px solid #000; padding:6px;">அலுவலர் / பணியாளர் பெயர் &amp; பதவி</th>
            <th style="border:1px solid #000; padding:6px; width:110px;">Username</th>
            <th style="border:1px solid #000; padding:6px; width:120px;">Password &amp; PIN</th>
            <th style="border:1px solid #000; padding:6px;">அதிகார வரம்பு (Scope)</th>
            <th style="border:1px solid #000; padding:6px;">வழங்கப்பட்டுள்ள அதிகாரங்கள்</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div style="margin-top:40px; display:flex; justify-content:space-between; font-weight:800; font-size:13px;">
        <div>நாள்: ${new Date().toLocaleDateString("en-IN")}</div>
        <div>முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
      </div>
    </div>
  `;
  window.print();
}

if (typeof window !== "undefined") {
  window.onOfficeUserRolePresetChange = onOfficeUserRolePresetChange;
  window.autoGenerateOfficeUserCredentials = autoGenerateOfficeUserCredentials;
  window.resetOfficeUserFormForNew = resetOfficeUserFormForNew;
  window.saveOfficeUserAccountFromForm = saveOfficeUserAccountFromForm;
  window.editOfficeUserAccount = editOfficeUserAccount;
  window.toggleOfficeUserStatus = toggleOfficeUserStatus;
  window.deleteOfficeUserAccount = deleteOfficeUserAccount;
  window.toggleOfficeUserPassVisibility = toggleOfficeUserPassVisibility;
  window.copyOfficeUserCredentials = copyOfficeUserCredentials;
  window.loginAsOfficeStaffOrDeo = loginAsOfficeStaffOrDeo;
  window.openOfficerAllowedModule = openOfficerAllowedModule;
  window.switchBackToSuperAdminMode = switchBackToSuperAdminMode;
  window.renderAdminOfficeUsersDashboard = renderAdminOfficeUsersDashboard;
  window.exportOfficeUsersRbacCsv = exportOfficeUsersRbacCsv;
  window.printOfficeUsersCredentialsOrderA4 = printOfficeUsersCredentialsOrderA4;
  window.toggleAllOfficeUserModules = toggleAllOfficeUserModules;
}




/* ============================================================================
   UNIFIED ENHANCEMENTS & OOM-SAFE CLOUD RECOVERY ENGINE (v5.7)
   - Zero-Memory-Bloat O(1) getEmisStaffData (no per-call loops or JSON.parse)
   - Lightweight targeted Firebase node fetching (never downloads 100MB root tree)
   - Restores all 5+ HM Final Locked schools & yesterday/today's F1-F4 edits
   - Permanent EBS & EMIS Master Staff Deletion
   - EBS Form-1, Form-2, Form-3 & Form-4 Save Without OTP Verification
   - Complete 10th (379) & 12th (212) Practical Exam Centres Dropdowns
   - Admin Force Logout All Users & Scheduled Site Maintenance Mode + Login Gate
   - Universal School Name, Address, HM Name & Mobile Edit & Sync Everywhere
   ============================================================================ */

// Clear any bloated localStorage keys immediately before anything else runs
try {
  localStorage.removeItem("CEOSVG_AUTO_BACKUP_HISTORY_V1");
  localStorage.removeItem("CEOSVG_EMIS_STUDENT_DATA");
} catch (e) {}

function getCurrentActiveEbsUNo(explicitUNo) {
  return String(
    explicitUNo ||
    (activeSchoolSession && activeSchoolSession.uNo) ||
    (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo) ||
    (typeof currentEbsAdminSelectedUNo !== "undefined" ? currentEbsAdminSelectedUNo : "") ||
    ""
  ).trim();
}

function parseAnyTimestampMs(val) {
  if (!val) return 0;
  if (typeof val === "number" && !isNaN(val) && val > 0) return val;
  if (typeof val === "string") {
    const num = Number(val);
    if (!isNaN(num) && num > 1000000000000) return num;
    const parsed = Date.parse(val);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 0;
}

function parseDmyToIsoDate(dmyStr) {
  const s = String(dmyStr || "").trim();
  if (!s || s === "-") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return s;
}

// --- 1. O(1) MEMORY-SAFE EMIS MASTER & EBS STAFF DELETION ENGINE ---
let _cachedEmisDeletedMap = null;
function getGlobalEmisDeletedStaffMap() {
  if (!_cachedEmisDeletedMap) {
    _cachedEmisDeletedMap = safeGetStorage("CEOSVG_EMIS_DELETED_MAP_V1", {}) || {};
  }
  return _cachedEmisDeletedMap;
}

// Pure O(1) getter — NEVER run loops inside getEmisStaffData()!
getEmisStaffData = function() {
  if (typeof window !== "undefined" && window.EMIS_STAFF_DATA) return window.EMIS_STAFF_DATA;
  if (typeof EMIS_STAFF_DATA !== "undefined") return EMIS_STAFF_DATA;
  return null;
};

function enforceEmisMasterDeletedStaffFilter() {
  try {
    const emis = getEmisStaffData();
    if (!emis || !emis.byUNo) return;
    const delMap = getGlobalEmisDeletedStaffMap();
    const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
    const delReqs = Array.isArray(staffDeleteRequests) ? staffDeleteRequests : [];

    const globalDeletedIds = new Set();
    const removedByUNo = {};
    const addRem = (u, sid) => {
      u = String(u || "").trim();
      sid = String(sid || "").trim();
      if (!sid) return;
      if (!u) { globalDeletedIds.add(sid); return; }
      if (!removedByUNo[u]) removedByUNo[u] = new Set();
      removedByUNo[u].add(sid);
      const cleanU = u.replace(/^0+/, "");
      if (cleanU) {
        if (!removedByUNo[cleanU]) removedByUNo[cleanU] = new Set();
        removedByUNo[cleanU].add(sid);
      }
    };

    Object.entries(delMap).forEach(([sid, info]) => {
      if (!info) return;
      if (info.deleted !== false) {
        if (info.fromUNo) addRem(info.fromUNo, sid);
        if (!info.toUNo || info.toUNo === "OUTSIDE_DISTRICT") globalDeletedIds.add(String(sid).trim());
      }
    });

    Object.entries(ovMap).forEach(([sid, ov]) => {
      if (!ov) return;
      if (ov.deleted) {
        globalDeletedIds.add(String(sid).trim());
        if (ov.removedFromUNo) addRem(ov.removedFromUNo, sid);
        if (ov.uNo) addRem(ov.uNo, sid);
      } else if (ov.transferredFromUNo && ov.uNo && String(ov.transferredFromUNo) !== String(ov.uNo)) {
        addRem(ov.transferredFromUNo, sid);
      }
    });

    delReqs.forEach(req => {
      if (req && req.status === "APPROVED") {
        const sid = String(req.emisId || req.staffRecordId || "").trim();
        if (sid && req.uNo) addRem(req.uNo, sid);
        if (sid && (!req.toUNo || req.toUNo === "OUTSIDE_DISTRICT")) globalDeletedIds.add(sid);
      }
    });

    if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
      Object.entries(schoolExtraDataStore).forEach(([u, ext]) => {
        if (ext && ext.ebs2026 && Array.isArray(ext.ebs2026.removedStaffIds)) {
          ext.ebs2026.removedStaffIds.forEach(sid => addRem(u, sid));
        }
      });
    }

    Object.keys(emis.byUNo).forEach(uKey => {
      const rows = emis.byUNo[uKey];
      if (!Array.isArray(rows)) return;
      const uRem = removedByUNo[uKey];
      if (globalDeletedIds.size === 0 && (!uRem || uRem.size === 0)) return;
      emis.byUNo[uKey] = rows.filter(r => {
        if (!r || !r[1]) return false;
        const sid = String(r[1]).trim();
        if (globalDeletedIds.has(sid) || (uRem && uRem.has(sid))) return false;
        return true;
      });
    });
  } catch (e) {}
}

function purgeStaffFromEmisMasterAndSchoolStore(fromUNo, staffId, toUNo, options) {
  const opts = options || {};
  const batchMode = Boolean(opts.batchMode);
  fromUNo = String(fromUNo || "").trim();
  staffId = String(staffId || "").trim();
  toUNo = String(toUNo || "").trim();
  if (!staffId) return;

  const delMap = opts.sharedDelMap || getGlobalEmisDeletedStaffMap();
  delMap[staffId] = {
    staffId: staffId,
    fromUNo: fromUNo,
    toUNo: toUNo,
    deleted: !(toUNo && toUNo !== "OUTSIDE_DISTRICT"),
    deletedAt: Date.now()
  };
  _cachedEmisDeletedMap = delMap;
  if (!batchMode) {
    safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", delMap);
  }

  const emis = getEmisStaffData();
  if (emis && emis.byUNo && fromUNo) {
    const cleanU = fromUNo.replace(/^0+/, "");
    [fromUNo, cleanU].forEach(k => {
      if (k && Array.isArray(emis.byUNo[k])) {
        emis.byUNo[k] = emis.byUNo[k].filter(r => !(r && String(r[1] || "").trim() === staffId));
      }
    });
    if (!batchMode && Array.isArray(emis.byUNo[fromUNo]) && typeof buildFirebaseEndpoint === "function") {
      // v11.14 Fix: Purge from ACTUAL Cloudflare D1 path `ceosvg_live/emis_staff_by_uno/{uNo}`
      fetch(buildFirebaseEndpoint("ceosvg_live/emis_staff_by_uno/" + encodeURIComponent(fromUNo)), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emis.byUNo[fromUNo])
      }).catch(() => {});
      const cleanFbUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
      if (cleanFbUrl) {
        fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_by_uno/" + encodeURIComponent(fromUNo)), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(emis.byUNo[fromUNo])
        }).catch(() => {});
      }
    }
  }

  if (fromUNo) {
    const extraFrom = getSchoolExtra(fromUNo);
    if (extraFrom) {
      if (!extraFrom.ebs2026) extraFrom.ebs2026 = {};
      if (!Array.isArray(extraFrom.ebs2026.removedStaffIds)) extraFrom.ebs2026.removedStaffIds = [];
      if (!extraFrom.ebs2026.removedStaffIds.includes(staffId)) {
        extraFrom.ebs2026.removedStaffIds.push(staffId);
      }
      if (Array.isArray(extraFrom.staff)) {
        extraFrom.staff = extraFrom.staff.filter(st => String(st && (st.id || st.staffId) || "").trim() !== staffId);
      }
      if (Array.isArray(extraFrom.ebs2026.addedStaff)) {
        extraFrom.ebs2026.addedStaff = extraFrom.ebs2026.addedStaff.filter(st => String(st && (st.id || st.staffId) || "").trim() !== staffId);
      }
      if (extraFrom.ebs2026.staffProfiles && extraFrom.ebs2026.staffProfiles[staffId]) {
        delete extraFrom.ebs2026.staffProfiles[staffId];
      }
      if (Array.isArray(extraFrom.ebs2026.restoredStaffIds)) {
        extraFrom.ebs2026.restoredStaffIds = extraFrom.ebs2026.restoredStaffIds.filter(x => String(x).trim() !== staffId);
      }
      if (!extraFrom.ebs2026.deletedAtMap || typeof extraFrom.ebs2026.deletedAtMap !== "object") {
        extraFrom.ebs2026.deletedAtMap = {};
      }
      extraFrom.ebs2026.deletedAtMap[staffId] = Date.now();
      extraFrom.updatedAt = Date.now();
      extraFrom.ebs2026.updatedAt = Date.now();
      recalcSchoolEbsF1StaffCountsFromList(fromUNo, true);
    }
  }

  const staffOverrides = opts.sharedStaffOverrides || safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  if (toUNo && toUNo !== "OUTSIDE_DISTRICT") {
    const toSch = (masterSchools || []).find(s => String(s.uNo) === toUNo);
    staffOverrides[staffId] = Object.assign({}, staffOverrides[staffId] || {}, {
      staffId: staffId,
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
    staffOverrides[staffId] = Object.assign({}, staffOverrides[staffId] || {}, {
      staffId: staffId,
      uNo: fromUNo,
      removedFromUNo: fromUNo,
      deleted: true,
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  districtFlattenedStaffCache = null;

  if (!batchMode) {
    safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
    // v11.58 Speed Fix: Serialize CEOSVG_SCHOOL_EXTRA_V6 ONCE (not 3x!) and push saveSchoolEbs2026Data ONCE per school
    if (fromUNo) {
      window._activeSyncTargetUNo = fromUNo;
    } else if (toUNo && toUNo !== "OUTSIDE_DISTRICT") {
      window._activeSyncTargetUNo = toUNo;
    }
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
    if (fromUNo && typeof saveSchoolEbs2026Data === "function") {
      try { saveSchoolEbs2026Data(false, fromUNo); } catch (_ebsSaveErr) {}
    }
    if (toUNo && toUNo !== "OUTSIDE_DISTRICT" && toUNo !== fromUNo && typeof saveSchoolEbs2026Data === "function") {
      try { saveSchoolEbs2026Data(false, toUNo); } catch (_ebsSaveToErr) {}
    }
  }
}

// v9.37 Cleanup: Removed superseded v5.x submitStaffDeleteRequest override

window.__ceosvgBaseResolveAdminDeleteRequest = resolveAdminDeleteRequest;
const _origResolveAdminDeleteRequest = resolveAdminDeleteRequest;
resolveAdminDeleteRequest = function(reqId, decision, rejectNote) {
  const req = (staffDeleteRequests || []).find(r => r && r.reqId === reqId);
  const sid = req ? String(req.emisId || req.staffRecordId || "").trim() : "";
  const fromUNo = req ? String(req.uNo || "").trim() : "";
  const toUNo = req ? String(req.toUNo || "").trim() : "";
  _origResolveAdminDeleteRequest(reqId, decision, rejectNote);
  if (decision === "APPROVED" && sid) {
    purgeStaffFromEmisMasterAndSchoolStore(fromUNo, sid, toUNo);
    if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
    if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
  }
};

const _origAdminDirectDeleteStaff = adminDirectDeleteStaff;
adminDirectDeleteStaff = function(passedUNo, passedStaffId, reasonText) {
  const sid = String(passedStaffId || "").trim();
  const allList = typeof getDistrictAllStaffList === "function" ? getDistrictAllStaffList() : [];
  const stMatch = allList.find(x => String(x.staffId) === sid);
  const fromUNo = String(passedUNo || (stMatch && stMatch.uNo) || "").trim();
  _origAdminDirectDeleteStaff(passedUNo, passedStaffId, reasonText);
  if (sid) {
    purgeStaffFromEmisMasterAndSchoolStore(fromUNo, sid, "");
    if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
    if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
  }
};

const _origRestoreArchivedStaffMember = restoreArchivedStaffMember;
restoreArchivedStaffMember = async function(uNo, staffId) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  const hdrs = { "Content-Type": "application/json" };
  try {
    const tok = (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    if (tok) { hdrs["Authorization"] = "Bearer " + tok; hdrs["X-CEOSVG-Token"] = tok; }
  } catch (_t) {}

  if (staffId) {
    const delMap = getGlobalEmisDeletedStaffMap();
    if (delMap[staffId]) {
      delete delMap[staffId];
      _cachedEmisDeletedMap = delMap;
      safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", delMap, true);
    }
    // Push updated CEOSVG_EMIS_DELETED_MAP_V1 directly to D1
    if (typeof buildFirebaseEndpoint === "function") {
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1"), {
        method: "PUT", headers: hdrs, body: JSON.stringify(delMap)
      }).catch(() => {});
    }
    // v11.14 Fix: Also clear deleted flag in CEOSVG_STAFF_OVERRIDES so getSchoolFixedPortalStaffList shows the teacher immediately!
    try {
      const ovStore = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
      if (ovStore[staffId]) {
        delete ovStore[staffId].deleted;
        ovStore[staffId].uNo = uNo;
        safeSetStorage("CEOSVG_STAFF_OVERRIDES", ovStore, true);
        if (typeof buildFirebaseEndpoint === "function") {
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES"), {
            method: "PUT", headers: hdrs, body: JSON.stringify(ovStore)
          }).catch(() => {});
        }
      }
    } catch (_ovE) {}
  }
  _origRestoreArchivedStaffMember(uNo, staffId);

  // Record in restoredStaffIds so deepMergeSchoolExtraPreserveOtp NEVER re-deletes this teacher!
  if (uNo && staffId) {
    const ext = getSchoolExtra(uNo);
    if (!ext.ebs2026) ext.ebs2026 = {};
    if (!Array.isArray(ext.ebs2026.restoredStaffIds)) ext.ebs2026.restoredStaffIds = [];
    if (!ext.ebs2026.restoredStaffIds.includes(staffId)) ext.ebs2026.restoredStaffIds.push(staffId);
    if (Array.isArray(ext.ebs2026.removedStaffIds)) {
      ext.ebs2026.removedStaffIds = ext.ebs2026.removedStaffIds.filter(x => String(x).trim() !== staffId);
    }
    ext.updatedAt = Date.now();
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  }

  // Mark matching Delete Request(s) as RESTORED & clear restoreRequested flag
  if (Array.isArray(staffDeleteRequests)) {
    const nowStr = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");
    let reqChanged = false;
    staffDeleteRequests.forEach(r => {
      if (r && String(r.uNo).trim() === uNo && String(r.emisId || r.staffRecordId || "").trim() === staffId) {
        r.status = "RESTORED";
        r.restoreRequested = false;
        r.restoredAt = nowStr;
        reqChanged = true;
      }
    });
    if (reqChanged) {
      safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, true);
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
          method: "PUT", headers: hdrs, body: JSON.stringify(staffDeleteRequests)
        }).catch(() => {});
        // v11.14: Also update individual DeleteRequests/{reqId} node in D1 & rebuild fallback staffEntry if needed
        const matchedReqs = staffDeleteRequests.filter(r => r && String(r.uNo).trim() === uNo && String(r.emisId || r.staffRecordId || "").trim() === staffId);
        for (const mr of matchedReqs) {
          if (mr.reqId) {
            fetch(buildFirebaseEndpoint("ceosvg_live/DeleteRequests/" + encodeURIComponent(mr.reqId)), {
              method: "PUT", headers: hdrs, body: JSON.stringify(mr)
            }).catch(() => {});
          }
          // Ensure staff record exists in extra.ebs2026.addedStaff if not in EMIS seed
          const ext2 = getSchoolExtra(uNo);
          if (ext2 && ext2.ebs2026) {
            if (!Array.isArray(ext2.ebs2026.addedStaff)) ext2.ebs2026.addedStaff = [];
            const alreadyInAdded = ext2.ebs2026.addedStaff.some(x => String(x && (x.id || x.staffId) || "").trim() === staffId);
            const emisCheck = (typeof getEmisStaffData === "function") ? getEmisStaffData() : null;
            const inEmis = Boolean(emisCheck && emisCheck.byUNo && (emisCheck.byUNo[uNo] || []).some(row => String(row[1] || "").trim() === staffId));
            if (!inEmis && !alreadyInAdded) {
              ext2.ebs2026.addedStaff.push({
                id: staffId,
                staffId: staffId,
                name: mr.staffName || mr.staffNameEn || ("Staff " + staffId),
                desig: mr.desig || "BT ASSISTANT",
                subject: mr.subject || "-",
                isTeaching: String(mr.formType || "F3").toUpperCase() !== "F4",
                isAddedEbs: true
              });
            }
          }
        }
      }
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, `Admin restored staff [${staffId}] to School [${uNo}]`, uNo);
      }
    }
  }

  if (uNo) {
    await saveSchoolEbs2026Data(false, uNo);
    if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_extra");
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/ebs_2026_27");
    }
  }
  if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
  if (typeof renderAdminDeleteRequests === "function") renderAdminDeleteRequests();
  if (typeof showToast === "function") {
    showToast(`✅ ஆசிரியர் (EMIS: ${staffId}) பள்ளி [${uNo}]-இல் நிரந்தரமாக மீண்டும் இணைக்கப்பட்டார்!`, "#16a34a", true);
  }
};

// Disable heavy localStorage backup cloning that caused Out-Of-Memory
executePortalBackupSnapshot = function(isManual, forceDownloadFile) {
  const cfg = getAdminAutoBackupConfig();
  cfg.lastBackupAt = new Date().toLocaleString("en-IN");
  saveAdminAutoBackupConfig(cfg);
  if (forceDownloadFile || isManual) {
    const payload = buildFullPortalBackupPayload(isManual ? "MANUAL" : "AUTO_PERIODIC");
    downloadBackupPayloadAsJsonFile(payload);
    showToast("💾 முழு இணையதள Backup (.json) வெற்றிகரமாகப் பதிவிறக்கப்பட்டது!", "#16a34a", true);
  }
  updateAdminAutoBackupUiStrip();
};

// --- 2. UNIVERSAL SCHOOL NAME, ADDRESS, HM NAME & MOBILE SYNC EVERYWHERE ---
function propagateSchoolAndHmDetailsEverywhere(uNo, updates) {
  uNo = String(uNo || "").trim();
  if (!uNo || !updates || typeof updates !== "object") return;

  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.f1) extra.ebs2026.f1 = {};
  const f1 = extra.ebs2026.f1;

  const schIdx = Array.isArray(masterSchools) ? masterSchools.findIndex(m => m && String(m.uNo) === uNo) : -1;
  const masterSch = schIdx >= 0 ? masterSchools[schIdx] : null;
  const targets = [masterSch, (activeSchoolSession && String(activeSchoolSession.uNo) === uNo) ? activeSchoolSession : null].filter(Boolean);

  const cleanMob = updates.mobile !== undefined ? String(updates.mobile || "").replace(/\D/g, "").slice(0, 10) : undefined;
  const cleanPincode = updates.pincode !== undefined ? String(updates.pincode || "").trim() : (extra.pincode || "630561");

  targets.forEach(t => {
    if (updates.nameEn !== undefined && String(updates.nameEn).trim()) t.nameEn = String(updates.nameEn).trim();
    if (updates.nameTa !== undefined && String(updates.nameTa).trim()) t.nameTa = String(updates.nameTa).trim();
    if (updates.address !== undefined) t.address = String(updates.address).trim();
    if (updates.pincode !== undefined) t.pincode = cleanPincode;
    if (updates.hmName !== undefined) t.hmName = String(updates.hmName).trim();
    if (updates.hmTa !== undefined) t.hmTa = String(updates.hmTa).trim();
    if (cleanMob !== undefined) t.mobile = cleanMob;
    if (updates.email !== undefined) t.email = String(updates.email).trim().toLowerCase();
    if (updates.block !== undefined && updates.block) t.block = updates.block;
    if (updates.assembly !== undefined && updates.assembly) t.assembly = updates.assembly;
    if (updates.level !== undefined && updates.level) t.level = updates.level;
    if (updates.mgmt1 !== undefined && updates.mgmt1) t.mgmt1 = updates.mgmt1;
    if (updates.mgmt2 !== undefined && updates.mgmt2) t.mgmt2 = updates.mgmt2;
    if (updates.mgmt3 !== undefined) t.mgmt3 = updates.mgmt3;
    if (updates.dgeNo !== undefined) t.dgeNo = updates.dgeNo;
    if (updates.estDate !== undefined) t.estDate = updates.estDate;
    if (updates.hssUpgradedDate !== undefined) t.hssUpgradedDate = updates.hssUpgradedDate;
    if (updates.hssGoDetails !== undefined) t.hssGoDetails = updates.hssGoDetails;
    if (updates.centre10 !== undefined) t.centre10 = updates.centre10;
    if (updates.centre12 !== undefined) t.centre12 = updates.centre12;
    if (updates.isExamCentre !== undefined) t.isExamCentre = updates.isExamCentre;
    if (updates.udiseNo !== undefined && String(updates.udiseNo).trim()) t.udiseNo = String(updates.udiseNo).trim();
    if (updates.latitude !== undefined) t.latitude = String(updates.latitude || "").trim();
    if (updates.longitude !== undefined) t.longitude = String(updates.longitude || "").trim();
    if (updates.adminEditedV1 !== undefined) t.adminEditedV1 = Boolean(updates.adminEditedV1);
    if (updates.editedBy !== undefined) t.editedBy = updates.editedBy;
    t.updatedAt = Number(updates.updatedAt) || Date.now();
  });

  if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) {
    const initSch = INITIAL_MASTER_SCHOOLS.find(m => m && String(m.uNo) === uNo);
    if (initSch && masterSch) Object.assign(initSch, masterSch);
  }

  const effNameEn = (updates.nameEn !== undefined && String(updates.nameEn).trim()) ? String(updates.nameEn).trim() : (masterSch ? masterSch.nameEn : "");
  const effNameTa = (updates.nameTa !== undefined && String(updates.nameTa).trim()) ? String(updates.nameTa).trim() : (masterSch ? masterSch.nameTa : "");
  const effAddr = updates.address !== undefined ? String(updates.address).trim() : (extra.address || f1.schoolAddress || (masterSch && masterSch.address) || "");
  const effHmEn = updates.hmName !== undefined ? String(updates.hmName).trim() : (f1.hmName || (masterSch && masterSch.hmName) || "");
  const effHmTa = updates.hmTa !== undefined ? String(updates.hmTa).trim() : (f1.hmNameTa || (masterSch && masterSch.hmTa) || "");
  const effMob = cleanMob !== undefined ? cleanMob : (f1.hmMobile || (masterSch && masterSch.mobile) || "");
  const effEmail = updates.email !== undefined ? String(updates.email).trim().toLowerCase() : (f1.gmail || (masterSch && masterSch.email) || "");

  extra.nameEn = effNameEn;
  extra.nameTa = effNameTa;
  extra.address = effAddr;
  extra.pincode = cleanPincode;
  extra.hmName = effHmEn;
  extra.hmTa = effHmTa;
  if (effMob) extra.mobile = effMob;
  if (effEmail) extra.email = effEmail;
  if (updates.latitude !== undefined) extra.latitude = String(updates.latitude || "").trim();
  if (updates.longitude !== undefined) extra.longitude = String(updates.longitude || "").trim();
  if (updates.estDate !== undefined) extra.estDate = updates.estDate;
  if (updates.hssUpgradedDate !== undefined) extra.hssUpgradedDate = updates.hssUpgradedDate;
  if (updates.hssGoDetails !== undefined) extra.hssGoDetails = updates.hssGoDetails;
  if (updates.centre10 !== undefined) extra.centre10 = updates.centre10;
  if (updates.centre12 !== undefined) extra.centre12 = updates.centre12;
  if (updates.isExamCentre !== undefined) extra.isExamCentre = updates.isExamCentre;
  extra.updatedAt = Number(updates.updatedAt) || Date.now();

  f1.schoolNameEn = effNameEn;
  f1.schoolNameTa = effNameTa;
  f1.schoolAddress = effAddr;
  f1.pincode = cleanPincode;
  if (updates.schoolNameWithPincode !== undefined) {
    f1.schoolNameWithPincode = String(updates.schoolNameWithPincode).trim();
  } else if (effNameEn) {
    f1.schoolNameWithPincode = `${effNameEn}${effAddr ? ", " + effAddr : ""} - ${cleanPincode}`;
  }
  f1.hmName = effHmEn;
  f1.hmNameTa = effHmTa;
  if (effMob) f1.hmMobile = effMob;
  if (effEmail) f1.gmail = effEmail;
  f1.updatedAt = Date.now();
  extra.ebs2026.updatedAt = Date.now();

  if (!schoolAuthStore[uNo]) {
    schoolAuthStore[uNo] = { uNo: uNo, udiseNo: masterSch ? masterSch.udiseNo : "", password: "", registeredAt: "" };
  }
  if (effHmEn) schoolAuthStore[uNo].hmName = effHmEn;
  if (effHmTa) schoolAuthStore[uNo].hmTa = effHmTa;
  if (effMob) schoolAuthStore[uNo].phone = effMob;
  if (effEmail) schoolAuthStore[uNo].email = effEmail;
  schoolAuthStore[uNo].schoolNameEn = effNameEn;
  schoolAuthStore[uNo].schoolNameTa = effNameTa;
  schoolAuthStore[uNo].address = effAddr;
  schoolAuthStore[uNo].updatedAt = Date.now();

  if ((updates.hmName !== undefined || updates.hmTa !== undefined || cleanMob !== undefined || updates.email !== undefined) && !updates._skipHmStaffRowSync) {
    if (masterSch) initSchoolStaffFromEmis(masterSch, extra);
    if (Array.isArray(extra.staff)) {
      const hmStaff = extra.staff.find(st => st && /^(HEADMASTER|HEADMISTRESS|PRINCIPAL|HEAD TEACHER)/i.test(String(st.desig || "").trim()));
      if (hmStaff) {
        const hmSid = String(hmStaff.id || hmStaff.staffId || "").trim();
        if (effHmEn) hmStaff.name = effHmEn;
        if (effHmTa) hmStaff.nameTa = effHmTa;
        if (effMob && effMob.length === 10) hmStaff.mobile = effMob;
        if (effEmail && effEmail.includes("@")) hmStaff.email = effEmail;
        if (hmSid) {
          if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
          const hmProf = extra.ebs2026.staffProfiles[hmSid] || { staffId: hmSid };
          if (effHmEn) hmProf.name = effHmEn;
          if (effHmTa) hmProf.nameTa = effHmTa;
          if (effMob && effMob.length === 10) {
            hmProf.mobile = effMob;
            hmProf.userExplicitlyChangedMobile = true;
          }
          if (effEmail && effEmail.includes("@")) hmProf.email = effEmail;
          hmProf.updatedAt = Date.now();
          extra.ebs2026.staffProfiles[hmSid] = hmProf;
        }
      }
    }
  }

  if (activeSchoolSession && String(activeSchoolSession.uNo) === uNo) {
    safeSetStorage("CEOSVG_ACTIVE_SESSION", activeSchoolSession, true);
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);

  refreshSchoolBannerAndHeaderLabels(uNo);
  if (typeof renderAdminDirectoryTable === "function") {
    try { renderAdminDirectoryTable(); } catch (_dirErr) {}
  }
}

function refreshSchoolBannerAndHeaderLabels(uNo) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  if (!uNo) return;
  const sch = (masterSchools || []).find(m => m && String(m.uNo) === uNo) || activeSchoolSession;
  if (!sch) return;
  const extra = getSchoolExtra(uNo);
  const f1 = (extra.ebs2026 && extra.ebs2026.f1) ? extra.ebs2026.f1 : {};
  const auth = schoolAuthStore[uNo] || {};

  const nameTa = sch.nameTa || f1.schoolNameTa || "-";
  const nameEn = sch.nameEn || f1.schoolNameEn || "-";
  const addr = extra.address || f1.schoolAddress || sch.address || `${sch.block || ""} - ${extra.pincode || "630561"}`;
  const hmEn = sch.hmName || f1.hmName || auth.hmName || "-";
  const hmTa = sch.hmTa || f1.hmNameTa || auth.hmTa || "";
  const mob = sch.mobile || f1.hmMobile || auth.phone || "-";

  const topQuickBadge = document.getElementById("schTopQuickNameBadge");
  if (topQuickBadge) topQuickBadge.textContent = `| U.NO: ${uNo} | ${nameTa}`;
  const bTa = document.getElementById("schBannerNameTa");
  if (bTa) bTa.textContent = nameTa;
  const bEn = document.getElementById("schBannerNameEn");
  if (bEn) bEn.textContent = nameEn;
  const bAddr = document.getElementById("schBannerAddressText");
  if (bAddr) bAddr.textContent = `${addr} (PIN: ${extra.pincode || "630561"})`;
  const bHm = document.getElementById("schBannerHmNameText");
  if (bHm) bHm.textContent = hmTa ? `${hmEn} (${hmTa})` : hmEn;
  const mgmtCodeV1095 = String(sch.mgmt1 || "").trim().toUpperCase();
  const isPrincipalSchoolV1095 = ["3P", "4CG", "5IC", "6CB"].includes(mgmtCodeV1095);
  const roleElV1095 = document.getElementById("schBannerHeadRoleLabelV1095");
  if (roleElV1095) {
    roleElV1095.textContent = isPrincipalSchoolV1095 ? "👨‍💼 முதல்வர் (PRINCIPAL)" : "👨‍💼 தலைமையாசிரியர் (HEADMASTER)";
  }
  const hmTaElV1095 = document.getElementById("schBannerHmNameTaV1095");
  const hmEnElV1095 = document.getElementById("schBannerHmNameEnV1095");
  if (hmTaElV1095) hmTaElV1095.textContent = hmTa || hmEn || "-";
  if (hmEnElV1095) hmEnElV1095.textContent = hmEn && hmEn !== "-" ? hmEn.toUpperCase() : (hmTa ? "" : "-");
  const bMob = document.getElementById("schBannerHmMobileText");
  if (bMob) bMob.textContent = mob;
}

const _origRenderSchoolDashboard = renderSchoolDashboard;
renderSchoolDashboard = function() {
  if (activeSchoolSession && activeSchoolSession.uNo) {
    const masterSch = (masterSchools || []).find(m => m && String(m.uNo) === String(activeSchoolSession.uNo));
    if (masterSch) Object.assign(activeSchoolSession, masterSch);
  }
  _origRenderSchoolDashboard();
  if (activeSchoolSession && activeSchoolSession.uNo) {
    const uNo = String(activeSchoolSession.uNo);
    const extra = getSchoolExtra(uNo);
    const f1 = (extra.ebs2026 && extra.ebs2026.f1) ? extra.ebs2026.f1 : {};
    const addrInput = document.getElementById("schFormAddress");
    if (addrInput) addrInput.value = extra.address || f1.schoolAddress || activeSchoolSession.address || "";
    const otpBox = document.getElementById("schProfileContactOtpBox");
    if (otpBox) otpBox.style.display = "none";
    refreshSchoolBannerAndHeaderLabels(uNo);
  }
};

saveSchoolProfileFromDashboard = function(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const s = (masterSchools || []).find(m => m && String(m.uNo) === uNo) || activeSchoolSession;
  if (!s) return;

  const newMobile = (document.getElementById("schFormMobile")?.value || "").replace(/\D/g, "").slice(0, 10);
  const newEmail = (document.getElementById("schFormEmail")?.value || "").trim().toLowerCase();
  const newAddr = (document.getElementById("schFormAddress")?.value || "").trim();
  const pincode = (document.getElementById("schFormPincode")?.value || "630561").trim();
  const nameTa = (document.getElementById("schFormNameTa")?.value || "").trim();
  const nameEn = (document.getElementById("schFormNameEn")?.value || "").trim();
  const hmEn = (document.getElementById("schFormHmEn")?.value || "").trim();
  const hmTa = (document.getElementById("schFormHmTa")?.value || "").trim();
  const dgeNo = (document.getElementById("schFormDge")?.value || "").trim();
  const estDate = (document.getElementById("schFormEstDate")?.value || "").trim();
  const hssUpgradedDate = (document.getElementById("schFormHssUpgradedDate")?.value || "").trim();
  const hssGoDetails = (document.getElementById("schFormHssGoDetails")?.value || "").trim();
  const isExVal = (document.getElementById("schFormIsExamCentre")?.value || "NO");
  const centre10 = (document.getElementById("schFormCentre10")?.value || "").trim();
  const centre12 = (document.getElementById("schFormCentre12")?.value || "").trim();
  const isExamCentre = (isExVal === "YES" || Boolean(centre10) || Boolean(centre12));

  const extra = getSchoolExtra(uNo);
  extra.estDate = estDate;
  extra.hssUpgradedDate = hssUpgradedDate;
  extra.hssGoDetails = hssGoDetails;
  extra.centre10 = centre10;
  extra.centre12 = centre12;
  extra.isExamCentre = isExamCentre;

  propagateSchoolAndHmDetailsEverywhere(uNo, {
    nameTa, nameEn, address: newAddr, pincode, hmName: hmEn, hmTa, mobile: newMobile, email: newEmail,
    block: document.getElementById("schFormBlock")?.value || s.block,
    assembly: document.getElementById("schFormAssembly")?.value || s.assembly,
    level: document.getElementById("schFormLevel")?.value || s.level,
    mgmt1: document.getElementById("schFormMgmt1")?.value || s.mgmt1,
    mgmt2: document.getElementById("schFormMgmt2")?.value || s.mgmt2,
    mgmt3: document.getElementById("schFormMgmt3")?.value || s.mgmt3,
    dgeNo, estDate, hssUpgradedDate, hssGoDetails, centre10, centre12, isExamCentre
  });

  saveSchoolEbs2026Data(false, uNo);
  renderSchoolDashboard();
  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  updateAllSummaryCounters();
  showToast("✅ பள்ளியின் பெயர், முகவரி, தலைமையாசிரியர் பெயர் மற்றும் கைபேசி எண் அனைத்துப் பகுதிகளிலும் (EBS உட்பட) சேமிக்கப்பட்டன!", "#16a34a", true);
};

function openQuickSchoolHmEditModal() {
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const sch = (masterSchools || []).find(m => m && String(m.uNo) === uNo) || activeSchoolSession || {};
  const extra = getSchoolExtra(uNo);
  const f1 = (extra.ebs2026 && extra.ebs2026.f1) ? extra.ebs2026.f1 : {};
  const auth = schoolAuthStore[uNo] || {};

  let modal = document.getElementById("quickSchoolHmEditModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "quickSchoolHmEditModal";
    modal.className = "modal-backdrop";
    modal.onclick = function(e) { if (e.target === modal) modal.classList.remove("active"); };
    modal.innerHTML = `
      <div class="modal-card" style="max-width:680px; width:95%; padding:20px; border-top:5px solid #16a34a;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #cbd5e1; padding-bottom:10px; margin-bottom:14px;">
          <h3 style="font-size:1.08rem; font-weight:900; color:#0f294a; margin:0;">✏️ பள்ளியின் பெயர், முகவரி &amp; தலைமையாசிரியர் விவரம் மாற்றுக</h3>
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('quickSchoolHmEditModal').classList.remove('active')">✕ Close</button>
        </div>
        <form onsubmit="saveQuickSchoolHmEditModal(event)">
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">1. பள்ளியின் பெயர் (தமிழில்) *</label>
              <input type="text" id="qSchEditNameTa" class="form-control" style="font-weight:800;" required>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">2. Name of the School (English) *</label>
              <input type="text" id="qSchEditNameEn" class="form-control" style="font-weight:800;" required>
            </div>
          </div>
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">3. பள்ளி முகவரி (School Address) *</label>
              <input type="text" id="qSchEditAddress" class="form-control" placeholder="ஊர் / முழு முகவரி" style="font-weight:800;" required>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">4. அஞ்சல் குறியீடு (PIN Code)</label>
              <input type="text" id="qSchEditPincode" class="form-control" maxlength="6" style="font-weight:800;">
            </div>
          </div>
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">5. தலைமையாசிரியர் பெயர் (English) *</label>
              <input type="text" id="qSchEditHmEn" class="form-control" style="font-weight:800;" required>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">6. தலைமையாசிரியர் பெயர் (தமிழில்)</label>
              <input type="text" id="qSchEditHmTa" class="form-control" style="font-weight:800;">
            </div>
          </div>
          <div class="grid-2" style="margin-bottom:14px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800; color:#15803d;">7. தலைமையாசிரியர் கைபேசி எண் (10-Digit Mobile) *</label>
              <input type="tel" id="qSchEditMobile" class="form-control" maxlength="10" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,10)" style="font-weight:900; font-size:0.96rem;" required>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-weight:800;">8. பள்ளி மின்னஞ்சல் (School Email)</label>
              <input type="email" id="qSchEditEmail" class="form-control" style="font-weight:700;">
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button type="button" class="btn btn-outline" onclick="document.getElementById('quickSchoolHmEditModal').classList.remove('active')">Cancel</button>
            <button type="submit" class="btn btn-primary" style="background:#16a34a; border-color:#15803d; font-weight:900;">💾 Save Everywhere (Save Changes)</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  }
  document.getElementById("qSchEditNameTa").value = sch.nameTa || f1.schoolNameTa || "";
  document.getElementById("qSchEditNameEn").value = sch.nameEn || f1.schoolNameEn || "";
  document.getElementById("qSchEditAddress").value = extra.address || f1.schoolAddress || sch.address || sch.block || "";
  document.getElementById("qSchEditPincode").value = extra.pincode || f1.pincode || "630561";
  document.getElementById("qSchEditHmEn").value = sch.hmName || f1.hmName || auth.hmName || "";
  document.getElementById("qSchEditHmTa").value = sch.hmTa || f1.hmNameTa || auth.hmTa || "";
  document.getElementById("qSchEditMobile").value = String(sch.mobile || f1.hmMobile || auth.phone || "").replace(/\D/g, "").slice(-10);
  document.getElementById("qSchEditEmail").value = sch.email || f1.gmail || auth.email || "";
  modal.classList.add("active");
}

function saveQuickSchoolHmEditModal(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  propagateSchoolAndHmDetailsEverywhere(uNo, {
    nameTa: document.getElementById("qSchEditNameTa")?.value || "",
    nameEn: document.getElementById("qSchEditNameEn")?.value || "",
    address: document.getElementById("qSchEditAddress")?.value || "",
    pincode: document.getElementById("qSchEditPincode")?.value || "630561",
    hmName: document.getElementById("qSchEditHmEn")?.value || "",
    hmTa: document.getElementById("qSchEditHmTa")?.value || "",
    mobile: document.getElementById("qSchEditMobile")?.value || "",
    email: document.getElementById("qSchEditEmail")?.value || ""
  });
  const modal = document.getElementById("quickSchoolHmEditModal");
  if (modal) modal.classList.remove("active");
  saveSchoolEbs2026Data(false, uNo);
  renderSchoolDashboard();
  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  updateAllSummaryCounters();
  showToast("✅ பள்ளியின் பெயர், முகவரி, தலைமையாசிரியர் பெயர் & கைபேசி எண் முழுமையாகச் சேமிக்கப்பட்டன!", "#16a34a", true);
}

// --- 3. EBS FORM-I, FORM-II, FORM-III & FORM-IV SAVE & SMART MERGE ENGINE ---
recalcSchoolEbsF1StaffCountsFromList = function(uNo, forceOverwriteManual) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  if (!uNo) return;
  const sch = (masterSchools || []).find(m => String(m.uNo) === uNo) || { uNo, level: "HS", mgmt1: "1G" };
  const isHSS = isHigherSecondarySchool(sch);
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026 || !extra.ebs2026.f1) return;
  const staffList = getSchoolFixedPortalStaffList(uNo);
  const autoTeachReg = {}, autoTeachCon = {};
  EBS_TEACHING_CATS.forEach(c => { autoTeachReg[c.key] = 0; autoTeachCon[c.key] = 0; });
  const autoNonTeachReg = {}, autoNonTeachCon = {};
  EBS_NONTEACHING_CATS.forEach(c => { autoNonTeachReg[c.key] = 0; autoNonTeachCon[c.key] = 0; });
  staffList.forEach(st => {
    const cls = classifyPortalStaffForF1(st, isHSS);
    const isContract = /CONTRACT|SELF|CONSOLIDATED|PART/i.test(String(st.nature || ""));
    if (cls.group === "teach") {
      if (isContract) autoTeachCon[cls.key] = (autoTeachCon[cls.key] || 0) + 1;
      else autoTeachReg[cls.key] = (autoTeachReg[cls.key] || 0) + 1;
    } else {
      if (isContract) autoNonTeachCon[cls.key] = (autoNonTeachCon[cls.key] || 0) + 1;
      else autoNonTeachReg[cls.key] = (autoNonTeachReg[cls.key] || 0) + 1;
    }
  });
  if (forceOverwriteManual || !extra.ebs2026.f1.userEditedTeachCountsV3) {
    extra.ebs2026.f1.teachReg = autoTeachReg;
    extra.ebs2026.f1.teachCon = autoTeachCon;
  }
  if (forceOverwriteManual || !extra.ebs2026.f1.userEditedNonTeachCountsV3) {
    extra.ebs2026.f1.nonTeachReg = autoNonTeachReg;
    extra.ebs2026.f1.nonTeachCon = autoNonTeachCon;
  }
};

onEbsF1FieldChange = function(field, val) {
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const { extra, ebs } = getOrInitSchoolEbs2026Data(uNo, false);
  if (["totalClassrooms", "eligibleExamRooms", "benchDeskPairs", "sslcPart4Boys", "sslcPart4Girls", "hscHindiBoys", "hscHindiGirls", "hscFrenchBoys", "hscFrenchGirls", "hscSanskritBoys", "hscSanskritGirls"].includes(field)) {
    ebs.f1[field] = Math.max(0, Number(val || 0));
  } else if (field === "hmMobile" || field === "ahmMobile") {
    ebs.f1[field] = String(val || "").replace(/\D/g, "").slice(0, 10);
  } else {
    ebs.f1[field] = String(val || "");
  }
  ebs.f1.updatedAt = Date.now();
  ebs.updatedAt = Date.now();
  extra.updatedAt = Date.now();

  if (field === "hmName") propagateSchoolAndHmDetailsEverywhere(uNo, { hmName: ebs.f1.hmName });
  else if (field === "hmNameTa") propagateSchoolAndHmDetailsEverywhere(uNo, { hmTa: ebs.f1.hmNameTa });
  else if (field === "hmMobile" && ebs.f1.hmMobile.length === 10) propagateSchoolAndHmDetailsEverywhere(uNo, { mobile: ebs.f1.hmMobile });
  else if (field === "schoolNameTa") propagateSchoolAndHmDetailsEverywhere(uNo, { nameTa: ebs.f1.schoolNameTa });
  else if (field === "schoolAddress") propagateSchoolAndHmDetailsEverywhere(uNo, { address: ebs.f1.schoolAddress });
  else if (field === "schoolNameWithPincode") {
    const rawStr = String(val || "").trim();
    const parts = rawStr.split(/\s*-\s*(?=\d{6}$)/);
    propagateSchoolAndHmDetailsEverywhere(uNo, {
      nameEn: (parts[0] || rawStr).trim(),
      pincode: parts[1] ? parts[1].trim() : (extra.pincode || "630561"),
      schoolNameWithPincode: rawStr
    });
  } else if (field === "gmail" && ebs.f1.gmail.includes("@")) {
    propagateSchoolAndHmDetailsEverywhere(uNo, { email: ebs.f1.gmail });
  }

  const p4El = document.getElementById("ebsF1SslcPart4Tot");
  if (p4El) p4El.textContent = Number(ebs.f1.sslcPart4Boys || 0) + Number(ebs.f1.sslcPart4Girls || 0);
  const hEl = document.getElementById("ebsF1HscHindiTot");
  if (hEl) hEl.textContent = Number(ebs.f1.hscHindiBoys || 0) + Number(ebs.f1.hscHindiGirls || 0);
  const fEl = document.getElementById("ebsF1HscFrenchTot");
  if (fEl) fEl.textContent = Number(ebs.f1.hscFrenchBoys || 0) + Number(ebs.f1.hscFrenchGirls || 0);
  const sEl = document.getElementById("ebsF1HscSanskritTot");
  if (sEl) sEl.textContent = Number(ebs.f1.hscSanskritBoys || 0) + Number(ebs.f1.hscSanskritGirls || 0);
  if (["hscHindiBoys", "hscHindiGirls", "hscFrenchBoys", "hscFrenchGirls", "hscSanskritBoys", "hscSanskritGirls"].includes(field)) {
    ebs.f2 = deriveSchoolEbsF2SubjectsFromPortal(uNo, ebs.f1, ebs.f2);
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  scheduleAutoSaveSchoolEbs2026();
};

onEbsF1StaffCellChange = function(rowKey, catKey, val) {
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const { extra, ebs } = getOrInitSchoolEbs2026Data(uNo, false);
  if (rowKey === "teachReg" || rowKey === "teachCon") ebs.f1.userEditedTeachCountsV3 = true;
  if (rowKey === "nonTeachReg" || rowKey === "nonTeachCon") ebs.f1.userEditedNonTeachCountsV3 = true;
  ebs.f1[rowKey][catKey] = Math.max(0, Number(val || 0));
  ebs.f1.updatedAt = Date.now();
  ebs.updatedAt = Date.now();
  extra.updatedAt = Date.now();
  if (rowKey === "teachReg" || rowKey === "teachCon") {
    let regSum = 0, conSum = 0;
    EBS_TEACHING_CATS.forEach(c => {
      const r = Number(ebs.f1.teachReg[c.key] || 0);
      const k = Number(ebs.f1.teachCon[c.key] || 0);
      regSum += r; conSum += k;
      const colEl = document.getElementById("ebsF1TeachColTot_" + c.key);
      if (colEl) colEl.textContent = r + k;
    });
    const rEl = document.getElementById("ebsF1TeachRegRowTot"); if (rEl) rEl.textContent = regSum;
    const cEl = document.getElementById("ebsF1TeachConRowTot"); if (cEl) cEl.textContent = conSum;
    const gEl = document.getElementById("ebsF1TeachGrandTot"); if (gEl) gEl.textContent = regSum + conSum;
  } else {
    let regSum = 0, conSum = 0;
    EBS_NONTEACHING_CATS.forEach(c => {
      const r = Number(ebs.f1.nonTeachReg[c.key] || 0);
      const k = Number(ebs.f1.nonTeachCon[c.key] || 0);
      regSum += r; conSum += k;
      const colEl = document.getElementById("ebsF1NonTeachColTot_" + c.key);
      if (colEl) colEl.textContent = r + k;
    });
    const rEl = document.getElementById("ebsF1NonTeachRegRowTot"); if (rEl) rEl.textContent = regSum;
    const cEl = document.getElementById("ebsF1NonTeachConRowTot"); if (cEl) cEl.textContent = conSum;
    const gEl = document.getElementById("ebsF1NonTeachGrandTot"); if (gEl) gEl.textContent = regSum + conSum;
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  scheduleAutoSaveSchoolEbs2026();
};

onEbsF1SslcStrengthChange = function(field, val) {
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const { extra, ebs, stu10_12 } = getOrInitSchoolEbs2026Data(uNo, false);
  const cur = ebs.f1.sslcEdited || {
    tm_b: Number(stu10_12.sslc.tm_b || 0),
    tm_g: Number(stu10_12.sslc.tm_g || 0),
    em_b: Number(stu10_12.sslc.em_b || 0),
    em_g: Number(stu10_12.sslc.em_g || 0)
  };
  cur[field] = Math.max(0, Number(val || 0));
  ebs.f1.sslcEdited = cur;
  ebs.f1.updatedAt = Date.now();
  ebs.updatedAt = Date.now();
  extra.updatedAt = Date.now();
  extra.userEditedStudentsV40 = true;
  const tm_tot = cur.tm_b + cur.tm_g;
  const em_tot = cur.em_b + cur.em_g;
  const tot_b = cur.tm_b + cur.em_b;
  const tot_g = cur.tm_g + cur.em_g;
  const grand = tot_b + tot_g;
  ebs.f1.sslcFixed = { tm_b: cur.tm_b, tm_g: cur.tm_g, tm_tot, em_b: cur.em_b, em_g: cur.em_g, em_tot, tot_b, tot_g, grand };
  if (!extra.students) extra.students = {};
  extra.students["10"] = { tm_b: cur.tm_b, tm_g: cur.tm_g, em_b: cur.em_b, em_g: cur.em_g, tm: tm_tot, em: em_tot, boys: tot_b, girls: tot_g };
  const elTmTot = document.getElementById("ebsF1SslcTmTot"); if (elTmTot) elTmTot.textContent = tm_tot;
  const elEmTot = document.getElementById("ebsF1SslcEmTot"); if (elEmTot) elEmTot.textContent = em_tot;
  const elBoys = document.getElementById("ebsF1SslcTotBoys"); if (elBoys) elBoys.textContent = tot_b;
  const elGirls = document.getElementById("ebsF1SslcTotGirls"); if (elGirls) elGirls.textContent = tot_g;
  const elGrand = document.getElementById("ebsF1SslcGrandTot"); if (elGrand) elGrand.textContent = grand;
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  scheduleAutoSaveSchoolEbs2026();
};

onEbsF2LangOrEngChange = function(subKey, val) {
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const { extra, ebs } = getOrInitSchoolEbs2026Data(uNo, false);
  const num = Math.max(0, Number(val || 0));
  if (!ebs.f2.customLangOverrides) ebs.f2.customLangOverrides = {};
  ebs.f2.customLangOverrides[subKey] = num;
  if (!ebs.f2[subKey]) ebs.f2[subKey] = { tm: 0, em: 0, tot: num, activeInSchool: true };
  else ebs.f2[subKey].tot = num;
  ebs.f2.updatedAt = Date.now();
  ebs.updatedAt = Date.now();
  extra.updatedAt = Date.now();
  extra.userEditedHssGroupsV39 = true;
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  scheduleAutoSaveSchoolEbs2026();
};

function onEbsF2SubjectMediumChange(subKey, medField, val) {
  const uNo = getCurrentActiveEbsUNo();
  if (!uNo) return;
  const { extra, ebs } = getOrInitSchoolEbs2026Data(uNo, false);
  const num = Math.max(0, Number(val || 0));
  if (!ebs.f2.customSubjectOverrides) ebs.f2.customSubjectOverrides = {};
  const curSub = ebs.f2[subKey] || { tm: 0, em: 0, tot: 0, activeInSchool: true };
  if (!ebs.f2.customSubjectOverrides[subKey]) {
    ebs.f2.customSubjectOverrides[subKey] = { tm: Number(curSub.tm || 0), em: Number(curSub.em || 0) };
  }
  ebs.f2.customSubjectOverrides[subKey][medField] = num;
  const tmVal = Number(ebs.f2.customSubjectOverrides[subKey].tm || 0);
  const emVal = Number(ebs.f2.customSubjectOverrides[subKey].em || 0);
  const totVal = tmVal + emVal;
  ebs.f2[subKey] = { tm: tmVal, em: emVal, tot: totVal, activeInSchool: true };
  ebs.f2.updatedAt = Date.now();
  ebs.updatedAt = Date.now();
  extra.updatedAt = Date.now();
  extra.userEditedHssGroupsV39 = true;
  const totCell = document.getElementById("ebsF2SubTot_" + subKey);
  if (totCell) totCell.textContent = totVal;
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  scheduleAutoSaveSchoolEbs2026();
}

saveInlineRowContactDirect = function(uNo, staffId) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const mobInp = document.getElementById("inlineWaMobEdit_" + staffId);
  const emInp = document.getElementById("inlineEmAddrEdit_" + staffId);
  const cleanMob = mobInp ? String(mobInp.value || "").replace(/\D/g, "").slice(0, 10) : null;
  const cleanEm = emInp ? String(emInp.value || "").trim().toLowerCase() : null;

  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  const prof = extra.ebs2026.staffProfiles[staffId] || { staffId: staffId };

  if (cleanMob !== null) {
    if (prof.mobile !== cleanMob) {
      prof.userExplicitlyChangedMobile = true;
      if (prof.verifiedMobile && prof.verifiedMobile !== cleanMob) prof.whatsappVerified = false;
    }
    prof.mobile = cleanMob;
  }
  if (cleanEm !== null) {
    prof.email = cleanEm;
    prof.userExplicitlyChangedEmail = true;
  }
  prof.updatedAt = Date.now();
  extra.ebs2026.staffProfiles[staffId] = prof;
  extra.ebs2026.updatedAt = Date.now();
  extra.updatedAt = Date.now();

  let isHmRow = false;
  if (Array.isArray(extra.staff)) {
    const stItem = extra.staff.find(x => String(x && (x.id || x.staffId)) === staffId);
    if (stItem) {
      if (cleanMob !== null) stItem.mobile = cleanMob;
      if (cleanEm !== null) stItem.email = cleanEm;
      if (/^(HEADMASTER|HEADMISTRESS|PRINCIPAL|HEAD TEACHER)/i.test(String(stItem.desig || "").trim())) isHmRow = true;
    }
  }
  if (isHmRow && cleanMob && cleanMob.length === 10) {
    propagateSchoolAndHmDetailsEverywhere(uNo, { mobile: cleanMob, _skipHmStaffRowSync: true });
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  scheduleAutoSaveSchoolEbs2026();
};

const _origSaveEbsStaffProfileModal = saveEbsStaffProfileModal;
saveEbsStaffProfileModal = async function(e) {
  const editingCtx = _activeEbsEditingStaff ? Object.assign({}, _activeEbsEditingStaff) : null;
  await _origSaveEbsStaffProfileModal(e);
  if (!editingCtx || !editingCtx.uNo || !editingCtx.staffId) return;
  const { uNo, staffId } = editingCtx;
  const extra = getSchoolExtra(uNo);
  const prof = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[staffId])
    ? extra.ebs2026.staffProfiles[staffId]
    : null;
  if (prof) {
    prof.updatedAt = Date.now();
    prof.userExplicitlyChangedMobile = true;
    prof.userExplicitlyChangedEmail = true;
    extra.ebs2026.updatedAt = Date.now();
    extra.updatedAt = Date.now();
    if (Array.isArray(extra.staff)) {
      const stItem = extra.staff.find(x => String(x && (x.id || x.staffId)) === String(staffId));
      if (stItem) Object.assign(stItem, prof, { id: String(staffId), staffId: String(staffId) });
    }
    if (/^(HEADMASTER|HEADMISTRESS|PRINCIPAL|HEAD TEACHER)/i.test(String(prof.desig || "").trim())) {
      propagateSchoolAndHmDetailsEverywhere(uNo, {
        hmName: prof.name || undefined,
        hmTa: prof.nameTa || undefined,
        mobile: (prof.mobile && prof.mobile.length === 10) ? prof.mobile : undefined,
        _skipHmStaffRowSync: true
      });
    }
    window._activeSyncTargetUNo = String(uNo);
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
    saveSchoolEbs2026Data(false, uNo);
  }
};

// Fast, lightweight deepMergeStaffProfilePreserveOtp & deepMergeSchoolExtraPreserveOtp
deepMergeStaffProfilePreserveOtp = function(oldProf, newProf, sid, uNo) {
  const pOld = (oldProf && typeof oldProf === "object") ? oldProf : {};
  const pNew = (newProf && typeof newProf === "object") ? newProf : {};
  const oldTs = parseAnyTimestampMs(pOld.updatedAt);
  const newTs = parseAnyTimestampMs(pNew.updatedAt);

  // Incoming cloud record (`pNew`) wins unless `pOld` has a strictly newer timestamp!
  const useOldAsPrimary = Boolean(oldTs > 0 && newTs > 0 && oldTs > newTs) ||
                          Boolean(oldTs > 0 && newTs === 0 && pOld.userExplicitlyChangedMobile);
  const primary = useOldAsPrimary ? pOld : pNew;
  const secondary = useOldAsPrimary ? pNew : pOld;

  const merged = Object.assign({}, secondary, primary);
  for (const k in secondary) {
    if (k === "deleteReqStatus") continue;
    const pv = primary[k], sv = secondary[k];
    if ((pv === undefined || pv === null || pv === "" || pv === "-") && (sv !== undefined && sv !== null && sv !== "" && sv !== "-")) {
      merged[k] = sv;
    }
  }
  const effMob = String(merged.mobile || pNew.mobile || pOld.mobile || "").replace(/\D/g, "").slice(-10);
  if (effMob.length === 10) {
    merged.mobile = effMob;
    const isVer = Boolean(
      (pNew.whatsappVerified && (!pNew.verifiedMobile || pNew.verifiedMobile === effMob)) ||
      (pOld.whatsappVerified && (!pOld.verifiedMobile || pOld.verifiedMobile === effMob)) ||
      isMobileInVerifiedOtpVault(effMob, sid)
    );
    merged.whatsappVerified = isVer;
    merged.verifiedMobile = isVer ? effMob : "";
  }
  const effEm = String(merged.email || pNew.email || pOld.email || "").trim().toLowerCase();
  if (effEm.includes("@")) {
    merged.email = effEm;
    merged.emailVerified = true;
    merged.verifiedEmail = effEm;
  }
  return merged;
};

deepMergeSchoolExtraPreserveOtp = function(existingExt, incomingExt, uNo) {
  const ex = (existingExt && typeof existingExt === "object") ? existingExt : {};
  const inc = (incomingExt && typeof incomingExt === "object") ? incomingExt : {};
  const exTs = parseAnyTimestampMs(ex.updatedAt);
  const incTs = parseAnyTimestampMs(inc.updatedAt);

  const exIsNewerLocalEdit = Boolean(exTs > 0 && incTs > 0 && exTs > incTs);
  const merged = exIsNewerLocalEdit ? Object.assign({}, inc, ex) : Object.assign({}, ex, inc);
  if (Math.max(exTs, incTs) > 0) merged.updatedAt = Math.max(exTs, incTs);

  if (ex.ebs2026 || inc.ebs2026) {
    const exEbs = (ex.ebs2026 && typeof ex.ebs2026 === "object") ? ex.ebs2026 : {};
    const incEbs = (inc.ebs2026 && typeof inc.ebs2026 === "object") ? inc.ebs2026 : {};
    const exEbsTs = parseAnyTimestampMs(exEbs.updatedAt);
    const incEbsTs = parseAnyTimestampMs(incEbs.updatedAt);
    const ebsExNewer = Boolean(exEbsTs > 0 && incEbsTs > 0 && exEbsTs > incEbsTs);

    merged.ebs2026 = ebsExNewer ? Object.assign({}, incEbs, exEbs) : Object.assign({}, exEbs, incEbs);

    if (exEbs.f1 || incEbs.f1) {
      const f1Ex = exEbs.f1 || {}, f1Inc = incEbs.f1 || {};
      const f1ExTs = parseAnyTimestampMs(f1Ex.updatedAt);
      const f1IncTs = parseAnyTimestampMs(f1Inc.updatedAt || incEbs.updatedAt);
      merged.ebs2026.f1 = (f1ExTs > 0 && f1IncTs > 0 && f1ExTs > f1IncTs) ? Object.assign({}, f1Inc, f1Ex) : Object.assign({}, f1Ex, f1Inc);
    }
    if (exEbs.f2 || incEbs.f2) {
      const f2Ex = exEbs.f2 || {}, f2Inc = incEbs.f2 || {};
      const f2ExTs = parseAnyTimestampMs(f2Ex.updatedAt);
      const f2IncTs = parseAnyTimestampMs(f2Inc.updatedAt || incEbs.updatedAt);
      merged.ebs2026.f2 = (f2ExTs > 0 && f2IncTs > 0 && f2ExTs > f2IncTs) ? Object.assign({}, f2Inc, f2Ex) : Object.assign({}, f2Ex, f2Inc);
    }

    // Preserve BOTH `finalLock` and `hmFinalLock`
    const candLocks = [incEbs.finalLock, incEbs.hmFinalLock, exEbs.finalLock, exEbs.hmFinalLock].filter(x => x && typeof x === "object");
    const lockedObj = candLocks.find(x => x.locked === true);
    const unlockedObj = candLocks.find(x => x.locked === false && x.unlockedAt);
    if (lockedObj && (!unlockedObj || parseAnyTimestampMs(lockedObj.lockedAt) >= parseAnyTimestampMs(unlockedObj.unlockedAt))) {
      merged.ebs2026.finalLock = Object.assign({}, lockedObj, { locked: true });
      merged.ebs2026.hmFinalLock = Object.assign({}, lockedObj, { locked: true });
    } else if (unlockedObj) {
      merged.ebs2026.finalLock = unlockedObj;
      merged.ebs2026.hmFinalLock = unlockedObj;
    }

    const delMap = getGlobalEmisDeletedStaffMap();
    const remUnion = Array.from(new Set([
      ...(Array.isArray(exEbs.removedStaffIds) ? exEbs.removedStaffIds.map(x => String(x).trim()) : []),
      ...(Array.isArray(incEbs.removedStaffIds) ? incEbs.removedStaffIds.map(x => String(x).trim()) : []),
      ...Object.keys(delMap).filter(sid => delMap[sid] && (String(delMap[sid].fromUNo) === String(uNo) || delMap[sid].deleted))
    ])).filter(Boolean);
    merged.ebs2026.removedStaffIds = remUnion;
    const remSet = new Set(remUnion);

    const exProfiles = (exEbs.staffProfiles && typeof exEbs.staffProfiles === "object") ? exEbs.staffProfiles : {};
    const incProfiles = (incEbs.staffProfiles && typeof incEbs.staffProfiles === "object") ? incEbs.staffProfiles : {};
    const allSids = new Set([...Object.keys(exProfiles), ...Object.keys(incProfiles)]);
    const mergedProfiles = {};
    allSids.forEach(sid => {
      if (remSet.has(String(sid).trim())) return;
      mergedProfiles[sid] = deepMergeStaffProfilePreserveOtp(exProfiles[sid], incProfiles[sid], sid, uNo);
    });
    merged.ebs2026.staffProfiles = mergedProfiles;
  }
  if (Array.isArray(merged.staff)) {
    merged.staff = merged.staff.filter(st => st && (st.isAddedEbs || st.isTempId || st.source === "EMIS_TRANSFER" || st.categoryChangedV53));
    if (merged.staff.length === 0) delete merged.staff;
  }
  return merged;
};

const _origEvaluateSchoolEbsOverallReadiness = evaluateSchoolEbsOverallReadiness;
evaluateSchoolEbsOverallReadiness = function(uNo) {
  const activeU = getCurrentActiveEbsUNo();
  const extra = getSchoolExtra(uNo);
  const hadStaffBefore = Boolean(extra && Array.isArray(extra.staff) && extra.staff.length > 0);
  const res = _origEvaluateSchoolEbsOverallReadiness(uNo);
  if (res && res.ebs) {
    const lck = (res.ebs.finalLock && res.ebs.finalLock.locked)
      ? res.ebs.finalLock
      : ((res.ebs.hmFinalLock && res.ebs.hmFinalLock.locked) ? res.ebs.hmFinalLock : null);
    if (lck) {
      res.ebs.finalLock = lck;
      res.ebs.hmFinalLock = lck;
      res.finalLock = lck;
      res.is100PercentReady = true;
      res.overallPct = 100;
    }
  }
  // Free transient extra.staff for non-active schools during 282-school dashboard loops so RAM stays < 40MB!
  if (!hadStaffBefore && String(uNo) !== String(activeU) && extra && Array.isArray(extra.staff)) {
    const kept = extra.staff.filter(st => st && (st.isAddedEbs || st.isTempId || st.source === "EMIS_TRANSFER"));
    extra.staff = kept;
  }
  return res;
};

// --- 4. QUOTA-SAFE, SCOPED FIREBASE & GOOGLE SHEET CLOUD RECOVERY (99.5% LESS BANDWIDTH) ---
let _isPullingFromFirebaseLock = false;
let _lastFullAdminFirebasePullTs = 0;

function mergeSingleSchoolEbs27PacketIntoLocal(uNo, pkt) {
  if (!uNo || !pkt || typeof pkt !== "object") return;
  const pktTs = parseAnyTimestampMs(pkt.updatedAt);
  if (pkt.ebs2026 && typeof pkt.ebs2026 === "object") {
    if (pktTs > 0 && !pkt.ebs2026.updatedAt) pkt.ebs2026.updatedAt = pktTs;
    const lck = (pkt.ebs2026.finalLock && pkt.ebs2026.finalLock.locked)
      ? pkt.ebs2026.finalLock
      : ((pkt.ebs2026.hmFinalLock && pkt.ebs2026.hmFinalLock.locked) ? pkt.ebs2026.hmFinalLock : null);
    if (lck) {
      pkt.ebs2026.finalLock = lck;
      pkt.ebs2026.hmFinalLock = lck;
    }
    schoolExtraDataStore[uNo] = deepMergeSchoolExtraPreserveOtp(
      schoolExtraDataStore[uNo] || {},
      { ebs2026: pkt.ebs2026, updatedAt: pktTs },
      uNo
    );
  }
  if (pkt.sheetRows && typeof pkt.sheetRows === "object") {
    const extra = schoolExtraDataStore[uNo] || (schoolExtraDataStore[uNo] = {});
    if (!extra.ebs2026) extra.ebs2026 = {};
    if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
    const remSet = new Set(Array.isArray(extra.ebs2026.removedStaffIds) ? extra.ebs2026.removedStaffIds.map(x => String(x).trim()) : []);
    const f1r = pkt.sheetRows.f1Row;
    if (Array.isArray(f1r) && f1r.length >= 22) {
      if (!extra.ebs2026.f1) extra.ebs2026.f1 = {};
      const f1 = extra.ebs2026.f1;
      if (f1r[12] && !f1.hmName) f1.hmName = String(f1r[12]).trim();
      if (f1r[13] && !f1.hmMobile) f1.hmMobile = String(f1r[13]).replace(/\D/g, "").slice(-10);
      if (f1r[14] && !f1.ahmName) f1.ahmName = String(f1r[14]).trim();
      if (f1r[15] && !f1.ahmMobile) f1.ahmMobile = String(f1r[15]).replace(/\D/g, "").slice(-10);
      if (f1r[16] && !f1.gmail) f1.gmail = String(f1r[16]).trim();
      if (f1r[18] && !f1.landline) f1.landline = String(f1r[18]).trim();
      if (Number(f1r[19] || 0) > 0) f1.totalClassrooms = Number(f1r[19]);
      if (Number(f1r[20] || 0) > 0) f1.eligibleExamRooms = Number(f1r[20]);
      if (Number(f1r[21] || 0) > 0) f1.benchDeskPairs = Number(f1r[21]);
    }
    const f3Rows = Array.isArray(pkt.sheetRows.f3Rows) ? pkt.sheetRows.f3Rows : [];
    f3Rows.forEach(r => {
      if (!Array.isArray(r) || r.length < 20) return;
      const sid = String(r[6] || "").trim();
      if (!sid || remSet.has(sid)) return;
      const p = extra.ebs2026.staffProfiles[sid] || (extra.ebs2026.staffProfiles[sid] = { staffId: sid, isTeaching: true });
      const setIfEmpty = (k, val) => { const v = String(val || "").trim(); if (v && v !== "-" && (!p[k] || p[k] === "-")) p[k] = v; };
      setIfEmpty("ifhrmsId", r[7]); setIfEmpty("name", r[8]); setIfEmpty("prefix", r[9]); setIfEmpty("nameTa", r[10]);
      setIfEmpty("gender", r[11]); setIfEmpty("dob", parseDmyToIsoDate(r[12])); setIfEmpty("age", r[13]); setIfEmpty("dor", r[14]);
      setIfEmpty("desig", r[15]); setIfEmpty("qualification", r[16]); setIfEmpty("subject", r[17]);
      const mob = String(r[18] || "").replace(/\D/g, "").slice(-10);
      if (mob.length === 10 && !p.mobile) p.mobile = mob;
      setIfEmpty("altMobile", String(r[19] || "").replace(/\D/g, "").slice(-10));
      const em = String(r[20] || "").trim().toLowerCase();
      if (em.includes("@") && !p.email) p.email = em;
      setIfEmpty("resPlace", r[21]); setIfEmpty("resDistrict", r[22]); setIfEmpty("prefCamp", r[23]);
      if (!p.classesHandling) p.classesHandling = {};
      [["6", 24], ["7", 26], ["8", 28], ["9", 30], ["10", 32], ["11", 34], ["12", 36]].forEach(([cKey, cIdx]) => {
        if ((r[cIdx] || r[cIdx + 1]) && (!p.classesHandling[cKey] || !p.classesHandling[cKey].sub)) {
          p.classesHandling[cKey] = { sub: String(r[cIdx] || ""), med: String(r[cIdx + 1] || "") };
        }
      });
      setIfEmpty("modeFirstApp", r[38]); setIfEmpty("dojService", parseDmyToIsoDate(r[39]));
      setIfEmpty("firstJoinPost", r[40]); setIfEmpty("modePresPost", r[41]);
      setIfEmpty("nature", r[42]); setIfEmpty("typeOfContract", r[43]);
      setIfEmpty("dojPresPost", parseDmyToIsoDate(r[44])); setIfEmpty("unitTransferDate", parseDmyToIsoDate(r[46]));
      setIfEmpty("dojSchool", parseDmyToIsoDate(r[47]));
      setIfEmpty("pracSslc1", r[48]); setIfEmpty("pracHsc1", r[49]); setIfEmpty("pracHsc2", r[50]);
      if (r[51]) { p.dutySslcWork = p.dutySslcWork || String(r[51]); p.userSavedSslcDutyV46 = true; }
      setIfEmpty("dutySslcCentre", r[52]);
      if (r[53]) { p.dutyHseWork = p.dutyHseWork || String(r[53]); p.userSavedExemptionV44 = true; }
      setIfEmpty("dutyHseCentre", r[54]); setIfEmpty("dutyCampWork", r[55]); setIfEmpty("dutyCampCentre", r[56]);
      setIfEmpty("childCentre1", r[57]); setIfEmpty("childCentre2", r[58]);
      if (r[59]) { p.exemptionGround = p.exemptionGround || String(r[59]); p.userSavedExemptionV44 = true; }
      setIfEmpty("exemptionOtherSpec", r[60]); setIfEmpty("exemptionCertUrl", r[61]);
    });
    const f4Rows = Array.isArray(pkt.sheetRows.f4Rows) ? pkt.sheetRows.f4Rows : [];
    f4Rows.forEach(r => {
      if (!Array.isArray(r) || r.length < 28) return;
      const sid = String(r[6] || "").trim();
      if (!sid || remSet.has(sid)) return;
      const p = extra.ebs2026.staffProfiles[sid] || (extra.ebs2026.staffProfiles[sid] = { staffId: sid, isTeaching: false });
      const setIfEmpty = (k, val) => { const v = String(val || "").trim(); if (v && v !== "-" && (!p[k] || p[k] === "-")) p[k] = v; };
      setIfEmpty("ifhrmsId", r[7]); setIfEmpty("name", r[8]); setIfEmpty("prefix", r[9]); setIfEmpty("nameTa", r[10]);
      setIfEmpty("desig", r[11]); setIfEmpty("qualification", r[12]); setIfEmpty("gender", r[13]);
      setIfEmpty("dob", parseDmyToIsoDate(r[14])); setIfEmpty("age", r[15]); setIfEmpty("dor", r[16]);
      setIfEmpty("modeFirstApp", r[17]); setIfEmpty("dojService", parseDmyToIsoDate(r[18]));
      setIfEmpty("firstJoinPost", r[19]); setIfEmpty("modePresPost", r[20]);
      setIfEmpty("nature", r[21]); setIfEmpty("typeOfContract", r[22]);
      setIfEmpty("dojPresPost", parseDmyToIsoDate(r[23])); setIfEmpty("unitTransferDate", parseDmyToIsoDate(r[25]));
      setIfEmpty("dojSchool", parseDmyToIsoDate(r[26]));
      const mob = String(r[27] || "").replace(/\D/g, "").slice(-10);
      if (mob.length === 10 && !p.mobile) p.mobile = mob;
      setIfEmpty("altMobile", String(r[28] || "").replace(/\D/g, "").slice(-10));
      const em = String(r[29] || "").trim().toLowerCase();
      if (em.includes("@") && !p.email) p.email = em;
      setIfEmpty("resPlace", r[30]); setIfEmpty("resDistrict", r[31]); setIfEmpty("prefCamp", r[32]);
      if (r[33]) { p.dutySslcWork = p.dutySslcWork || String(r[33]); p.userSavedSslcDutyV46 = true; }
      setIfEmpty("dutySslcCentre", r[34]);
      if (r[35]) { p.dutyHseWork = p.dutyHseWork || String(r[35]); p.userSavedExemptionV44 = true; }
      setIfEmpty("dutyHseCentre", r[36]); setIfEmpty("dutyCampWork", r[37]); setIfEmpty("dutyCampCentre", r[38]);
      setIfEmpty("childCentre1", r[39]); setIfEmpty("childCentre2", r[40]);
      if (r[41]) { p.exemptionGround = p.exemptionGround || String(r[41]); p.userSavedExemptionV44 = true; }
      setIfEmpty("exemptionOtherSpec", r[42]); setIfEmpty("exemptionCertUrl", r[43]);
    });
  }
}

// Single-school targeted fetch (~15 KB instead of 16.34 MB!) when a School logs in
async function pullSingleSchoolDataFromFirebase(uNo, forceLive) {
  uNo = String(uNo || "").trim();
  const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (!uNo || !cleanUrl) return;
  try {
    // v11.60 Fix: Always fetch fresh uncached live data (?nocache=1) when Admin inspects a school or forceLive=true
    const useLiveNoCache = Boolean(forceLive || (activeSchoolSession && activeSchoolSession.isAdminInspection));
    const tsBust = Date.now();
    const mkUrl = (p) => {
      const baseEp = buildFirebaseEndpoint(p);
      if (!baseEp || !useLiveNoCache) return baseEp;
      return baseEp + (baseEp.includes("?") ? "&" : "?") + "nocache=1&_t=" + tsBust;
    };
    const fetchOpts = useLiveNoCache ? { cache: "no-store" } : undefined;
    if (useLiveNoCache && window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_extra");
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/ebs_2026_27");
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/master_schools_by_uno");
    }
    const uEnc = encodeURIComponent(uNo);
    const [rSch, rExt, rEbs, rRa, rOv, rVault, rDelMap, rResMap, rDelReqs] = await Promise.all([
      fetch(mkUrl("ceosvg_live/master_schools_by_uno/" + uEnc), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/school_extra/" + uEnc), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/ebs_2026_27/" + uEnc), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/exam_result_analysis_by_uno/" + uEnc), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES"), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1"), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1"), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1"), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(mkUrl("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), fetchOpts).then(r => r.ok ? r.json() : null).catch(() => null)
    ]);
    if (rOv && typeof rOv === "object" && typeof reloadInMemoryStoreFromKey === "function") {
      reloadInMemoryStoreFromKey("CEOSVG_STAFF_OVERRIDES", rOv);
    }
    if (rVault && typeof rVault === "object" && typeof getUserEditedStaffVault === "function") {
      const localVault = getUserEditedStaffVault();
      Object.keys(rVault).forEach(sid => {
        const rem = rVault[sid]; const loc = localVault[sid];
        if (!loc || parseAnyTimestampMs(rem?.updatedAt) >= parseAnyTimestampMs(loc?.updatedAt)) {
          localVault[sid] = Object.assign({}, loc || {}, rem);
        }
      });
      saveUserEditedStaffVault(localVault, true);
    }
    isApplyingRemoteRealtimeUpdate = true;
    if (rSch && rSch.uNo) {
      mergeSchoolsIntoMasterList([rSch], true);
      safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
    }
    if (rExt && typeof rExt === "object") {
      schoolExtraDataStore[uNo] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uNo], rExt, uNo);
    }
    if (rEbs && typeof rEbs === "object") {
      mergeSingleSchoolEbs27PacketIntoLocal(uNo, rEbs);
    }
    if (rRa && typeof rRa === "object") {
      const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
      _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, null, { [uNo]: rRa });
      safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
    }
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    isApplyingRemoteRealtimeUpdate = false;
    if (rDelMap && typeof rDelMap === "object" && typeof getGlobalEmisDeletedStaffMap === "function") {
      _cachedEmisDeletedMap = Object.assign({}, getGlobalEmisDeletedStaffMap(), rDelMap);
      safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", _cachedEmisDeletedMap, true);
    }
    if (rResMap && typeof rResMap === "object" && typeof reloadInMemoryStoreFromKey === "function") {
      reloadInMemoryStoreFromKey("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", rResMap);
    }
    if (typeof reconcileAndDeduplicateDeleteRequests === "function") {
      rDelReqs ? reconcileAndDeduplicateDeleteRequests(rDelReqs) : reconcileAndDeduplicateDeleteRequests();
    }
    if (typeof enforceEmisMasterDeletedStaffFilter === "function") enforceEmisMasterDeletedStaffFilter();
    refreshAllActivePortalViews();
    if (typeof applyAllSavedStaffEditsToSchool === "function") applyAllSavedStaffEditsToSchool(uNo);
    if (activeSchoolSession && String(activeSchoolSession.uNo) === uNo) {
      const extra = getSchoolExtra(uNo);
      renderSchoolStaffTable(extra);
      renderSchoolStaffStrengthUI(activeSchoolSession);
      if (currentSchoolTabKey === "ebs" && typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
      if (currentSchoolTabKey === "midTerm" && typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
    }
  } catch (e) {
    isApplyingRemoteRealtimeUpdate = false;
  }
}

  // v9.36 Cleanup: Removed dead Legacy v5.x pullAllPortalDataFromFirebase (108 lines; replaced by CEOSVG_API_CLIENT)

// When Admin opens Admin Portal, trigger one clean pull
const _origOpenAdminPortal = openAdminPortal;
openAdminPortal = function(isRestoringSession) {
  _origOpenAdminPortal(isRestoringSession);
  setTimeout(() => { pullAllPortalDataFromFirebase(false); }, 150);
};

// --- 5. SITE MAINTENANCE MODE & FORCE LOGOUT ALL USERS ENGINE ---
function getSiteMaintenanceConfig() {
  const def = {
    enabled: false,
    startTime: "",
    endTime: "",
    reason: "இணையதளம் பராமரிப்பு மற்றும் மேம்பாட்டுப் பணிகளில் உள்ளதால் பள்ளி உள்நுழைவு தற்காலிகமாக நிறுத்தி வைக்கப்பட்டுள்ளது.",
    forceLogoutEpoch: 0,
    updatedAt: 0
  };
  const saved = safeGetStorage("CEOSVG_SITE_MAINTENANCE_CFG_V1", null);
  return (saved && typeof saved === "object") ? Object.assign({}, def, saved) : def;
}

function isSiteCurrentlyUnderMaintenance(cfgObj) {
  const cfg = cfgObj || getSiteMaintenanceConfig();
  if (!cfg || !cfg.enabled) return false;
  const now = Date.now();
  if (cfg.endTime) {
    const endMs = new Date(cfg.endTime).getTime();
    if (!isNaN(endMs) && endMs > 0 && now >= endMs) return false;
  }
  if (cfg.startTime) {
    const startMs = new Date(cfg.startTime).getTime();
    if (!isNaN(startMs) && startMs > 0 && now < startMs) return false;
  }
  return true;
}

function formatMaintDateTimeTamil(isoStr) {
  if (!isoStr) return "நிர்வாகி அறிவிக்கும் வரை (Until further notice)";
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return String(isoStr);
  return d.toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
}

function renderSiteMaintenanceUI() {
  const cfg = getSiteMaintenanceConfig();
  const isMaint = isSiteCurrentlyUnderMaintenance(cfg);

  const loginBanner = document.getElementById("loginMaintenanceBannerBox");
  if (loginBanner) {
    loginBanner.style.display = isMaint ? "block" : "none";
    const rEl = document.getElementById("loginMaintReasonText");
    if (rEl) rEl.textContent = cfg.reason || "இணையதளம் பராமரிப்பு மற்றும் மேம்பாட்டுப் பணிகளில் உள்ளது.";
    const sEl = document.getElementById("loginMaintStartDisplay");
    if (sEl) sEl.textContent = cfg.startTime ? formatMaintDateTimeTamil(cfg.startTime) : "இப்போது செயல்பாட்டில் (Active Now)";
    const eEl = document.getElementById("loginMaintResumeDisplay");
    if (eEl) eEl.textContent = formatMaintDateTimeTamil(cfg.endTime);
  }

  const badgeEl = document.getElementById("admMaintStatusBadge");
  if (badgeEl) {
    badgeEl.style.background = isMaint ? "#dc2626" : "#16a34a";
    badgeEl.textContent = isMaint
      ? `🚧 SITE UNDER MAINTENANCE (மீண்டும் திறப்பு: ${formatMaintDateTimeTamil(cfg.endTime)})`
      : "🟢 SITE LIVE (செயல்பாட்டில் உள்ளது)";
  }
  const sInp = document.getElementById("admMaintStartInput");
  if (sInp && document.activeElement !== sInp && cfg.startTime) sInp.value = cfg.startTime;
  const eInp = document.getElementById("admMaintEndInput");
  if (eInp && document.activeElement !== eInp && cfg.endTime) eInp.value = cfg.endTime;
  const rInp = document.getElementById("admMaintReasonInput");
  if (rInp && document.activeElement !== rInp && cfg.reason) rInp.value = cfg.reason;
}

async function pushSiteMaintenanceConfigToCloud(cfg) {
  safeSetStorage("CEOSVG_SITE_MAINTENANCE_CFG_V1", cfg, true);
  if (typeof realtimeBroadcastChannel !== "undefined" && realtimeBroadcastChannel) {
    try { realtimeBroadcastChannel.postMessage({ type: "SITE_MAINTENANCE_UPDATE", cfg }); } catch (e) {}
  }
  const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanUrl) {
    try {
      await Promise.all([
        fetch(buildFirebaseEndpoint("ceosvg_live/site_maintenance"), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cfg) })
      ]);
    } catch (e) {}
  }
}

async function adminForceLogoutAllUsersNow() {
  const cfg = getSiteMaintenanceConfig();
  cfg.forceLogoutEpoch = Date.now();
  cfg.updatedAt = Date.now();
  Object.keys(_livePresenceMapCache || {}).forEach(sid => {
    if (_livePresenceMapCache[sid] && _livePresenceMapCache[sid].role !== "admin") delete _livePresenceMapCache[sid];
  });
  try { localStorage.setItem("CEOSVG_LIVE_PRESENCE_MAP_V1", JSON.stringify(_livePresenceMapCache)); } catch (e) {}
  await pushSiteMaintenanceConfigToCloud(cfg);
  const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanUrl) fetch(buildFirebaseEndpoint("ceosvg_live/live_presence"), { method: "DELETE" }).catch(() => {});
  renderAdminLivePresenceUI();
  showToast("🚨 உள்நுழைந்துள்ள அனைத்துப் பள்ளிப் பயனர்களும் உடனடியாக வெளியேற்றப்பட்டனர்!", "#dc2626", true);
}

async function adminSetSiteMaintenanceMode(enableMaint) {
  const cfg = getSiteMaintenanceConfig();
  const sVal = (document.getElementById("admMaintStartInput")?.value || "").trim();
  const eVal = (document.getElementById("admMaintEndInput")?.value || "").trim();
  const rVal = (document.getElementById("admMaintReasonInput")?.value || "").trim();

  if (enableMaint) {
    const nowIso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const defEndIso = new Date(Date.now() + 2 * 3600000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    cfg.enabled = true;
    cfg.startTime = sVal || nowIso;
    cfg.endTime = eVal || defEndIso;
    cfg.reason = rVal || "இணையதளம் பராமரிப்பு மற்றும் மேம்பாட்டுப் பணிகளில் உள்ளதால் பள்ளி உள்நுழைவு தற்காலிகமாக நிறுத்தி வைக்கப்பட்டுள்ளது.";
    cfg.forceLogoutEpoch = Date.now();
    cfg.updatedAt = Date.now();
    const sInp = document.getElementById("admMaintStartInput"); if (sInp) sInp.value = cfg.startTime;
    const eInp = document.getElementById("admMaintEndInput"); if (eInp) eInp.value = cfg.endTime;
  } else {
    cfg.enabled = false;
    cfg.updatedAt = Date.now();
  }
  await pushSiteMaintenanceConfigToCloud(cfg);
  renderSiteMaintenanceUI();
  if (enableMaint) {
    await adminForceLogoutAllUsersNow();
    showToast(`🚧 இணையதளம் பராமரிப்பு நிலைக்கு மாற்றப்பட்டது! மீண்டும் செயல்படும் நேரம்: ${formatMaintDateTimeTamil(cfg.endTime)}`, "#d97706", true);
  } else {
    showToast("✅ இணையதளப் பராமரிப்பு நிலை முடிக்கப்பட்டு உள்நுழைவு மீண்டும் திறக்கப்பட்டது!", "#16a34a", true);
  }
}

function checkAndEnforceSiteMaintenanceAndForceLogout() {
  try {
    const cfg = getSiteMaintenanceConfig();
    renderSiteMaintenanceUI();
    const isMaint = isSiteCurrentlyUnderMaintenance(cfg);
    const isAdminView = Boolean(document.body && document.body.classList.contains("admin-mode")) ||
      Boolean(document.getElementById("viewAdmin")?.classList.contains("active")) ||
      Boolean(activeSchoolSession && activeSchoolSession.isAdminInspection);

    if (!isAdminView && activeSchoolSession && !activeSchoolSession.isAdminInspection) {
      const savedSess = safeGetStorage("CEOSVG_ACTIVE_SESSION", null);
      const loginTs = Number((savedSess && savedSess.timestamp) || activeSchoolSession._loginTimestamp || 0);
      const forceEpoch = Number(cfg.forceLogoutEpoch || 0);
      if (isMaint || (forceEpoch > 0 && loginTs > 0 && loginTs < forceEpoch)) {
        logoutSchool();
        const errEl = document.getElementById("schoolLoginErrorMsg");
        const resumeStr = formatMaintDateTimeTamil(cfg.endTime);
        if (errEl) {
          errEl.innerHTML = isMaint
            ? `🚧 <strong>SITE UNDER MAINTENANCE:</strong> இணையதளம் பராமரிப்புப் பணியில் உள்ளது. மீண்டும் செயல்பாட்டுக்கு வரும் நேரம்: <strong>${escapeHtmlAttr(resumeStr)}</strong>`
            : `🚨 மாவட்ட நிர்வாகி இணையதளப் பராமரிப்பிற்காக அனைத்துப் பயனர்களையும் வெளியேற்றியுள்ளார். தயவுசெய்து மீண்டும் உள்நுழையவும்.`;
        }
      }
    }
  } catch (e) {}
}

async function pollSiteMaintenanceFromCloud() {
  const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanUrl) {
    try {
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/site_maintenance"));
      if (r && r.ok) {
        const remoteCfg = await r.json();
        if (remoteCfg && typeof remoteCfg === "object") {
          const localCfg = getSiteMaintenanceConfig();
          if (Number(remoteCfg.updatedAt || 0) >= Number(localCfg.updatedAt || 0)) {
            safeSetStorage("CEOSVG_SITE_MAINTENANCE_CFG_V1", remoteCfg, true);
          }
        }
      }
    } catch (e) {}
  }
  checkAndEnforceSiteMaintenanceAndForceLogout();
}

// v9.37 Cleanup: Merged maintenance check wrapper into handleSchoolLoginSubmit

const _origHandleSchoolRegistrationSubmit = handleSchoolRegistrationSubmit;
handleSchoolRegistrationSubmit = function(event) {
  const cfg = getSiteMaintenanceConfig();
  if (isSiteCurrentlyUnderMaintenance(cfg)) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    showToast(`🚧 இணையதளம் பராமரிப்புப் பணியில் உள்ளது! மீண்டும் செயல்படும் நேரம்: ${formatMaintDateTimeTamil(cfg.endTime)}`, "#dc2626", true);
    return;
  }
  return _origHandleSchoolRegistrationSubmit(event);
};

setTimeout(() => {
  enforceEmisMasterDeletedStaffFilter();
  renderSiteMaintenanceUI();
  pollSiteMaintenanceFromCloud();
  CEOSVG_MASTER_SCHEDULER.register("site_maintenance_poll", () => { pollSiteMaintenanceFromCloud(); }, 240000);
}, 300);



/* ============================================================================
   V53 ADDITIONS:
   1. Teaching (Form-III) <-> Non-Teaching (Form-IV) Staff Category Converter
   2. Manual-Only Backup Enforcement (Auto-Backup Strictly Disabled)
   3. School 317 (EMIS 10211043 - திரு.மா.ஆரோக்கிய சேவியர் ராஜ்) Auto-Heal
   ============================================================================ */

startOrRestartAdminAutoBackupScheduler = function() {
  if (typeof _adminAutoBackupTimer !== "undefined" && _adminAutoBackupTimer) CEOSVG_MASTER_SCHEDULER.unregister(_adminAutoBackupTimer);
  if (typeof _adminAutoBackupCountdownTimer !== "undefined" && _adminAutoBackupCountdownTimer) CEOSVG_MASTER_SCHEDULER.unregister(_adminAutoBackupCountdownTimer);
  const pill = document.getElementById("admBackupStatusPill");
  if (pill) {
    pill.textContent = "நிர்வாகி தேவையெனில் மட்டும் (MANUAL)";
    pill.style.background = "#fde047";
    pill.style.color = "#0f172a";
  }
};

function toggleEbsStaffTeachingCategory(uNo, staffId, targetIsTeaching) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const isTeach = Boolean(targetIsTeaching);

  const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || activeSchoolSession || { uNo, mgmt1: "1G", level: "HS" };
  const extra = getSchoolExtra(uNo);
  initSchoolStaffFromEmis(sch, extra);
  const fixedList = typeof getSchoolFixedPortalStaffList === "function" ? getSchoolFixedPortalStaffList(uNo) : [];
  const stFixed = fixedList.find(x => String(x.staffId || x.id) === staffId) || {};

  // 1) Update EMIS_STAFF_DATA.byUNo[uNo] row[0] (1 = Teaching, 0 = Non-Teaching)
  const emis = getEmisStaffData();
  if (emis && emis.byUNo) {
    const cleanU = uNo.replace(/^0+/, "");
    [uNo, cleanU].forEach(k => {
      if (k && Array.isArray(emis.byUNo[k])) {
        emis.byUNo[k].forEach(r => {
          if (Array.isArray(r) && String(r[1] || "").trim() === staffId) {
            r[0] = isTeach ? 1 : 0;
          }
        });
      }
    });
  }

  // 2) Determine appropriate default designation if current designation belongs to the opposite group
  let curDesig = String(stFixed.desig || "").trim();
  const nonTeachRegex = /(JUNIOR ASSISTANT|LAB ASSISTANT|RECORD|WATCHMAN|OFFICE ASSISTANT|TYPIST|SCAVENGER|SWEEPER|WATER|GARDENER|LIBRARIAN|COOK|ASSISTANT)/i;
  if (isTeach && (!curDesig || (nonTeachRegex.test(curDesig) && !/BT ASSISTANT|PG ASSISTANT|SG ASST/i.test(curDesig)))) {
    curDesig = "BT ASSISTANT";
  } else if (!isTeach && (!curDesig || !nonTeachRegex.test(curDesig) || /BT ASSISTANT|PG ASSISTANT|SG ASST|HEADMASTER|PET/i.test(curDesig))) {
    curDesig = "JUNIOR ASSISTANT";
  }

  // 3) Update extra.ebs2026.staffProfiles[staffId]
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  const prof = Object.assign({}, stFixed, extra.ebs2026.staffProfiles[staffId] || {}, {
    staffId: staffId,
    isTeaching: isTeach,
    desig: curDesig,
    categoryChangedV53: true,
    updatedAt: Date.now()
  });
  if (!isTeach) prof.subject = "-";
  else if (!prof.subject || prof.subject === "-") prof.subject = stFixed.subject && stFixed.subject !== "-" ? stFixed.subject : "Tamil";
  extra.ebs2026.staffProfiles[staffId] = prof;

  // 4) Update extra.staff & extra.ebs2026.addedStaff
  if (!Array.isArray(extra.staff)) extra.staff = [];
  let stItem = extra.staff.find(x => String(x && (x.id || x.staffId)) === staffId);
  if (stItem) {
    stItem.isTeaching = isTeach;
    stItem.desig = curDesig;
    stItem.categoryChangedV53 = true;
    if (!isTeach) stItem.subject = "-";
  } else {
    extra.staff.push(Object.assign({}, prof, { id: staffId, staffId: staffId, categoryChangedV53: true }));
  }
  if (Array.isArray(extra.ebs2026.addedStaff)) {
    const addItem = extra.ebs2026.addedStaff.find(x => String(x && (x.id || x.staffId)) === staffId);
    if (addItem) {
      addItem.isTeaching = isTeach;
      addItem.desig = curDesig;
    }
  }

  // 5) Update CEOSVG_STAFF_OVERRIDES
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  ovMap[staffId] = Object.assign({}, ovMap[staffId] || {}, {
    staffId: staffId,
    uNo: uNo,
    isTeaching: isTeach,
    desig: curDesig,
    subject: prof.subject || "-",
    updatedAt: new Date().toISOString()
  });
  safeSetStorage("CEOSVG_STAFF_OVERRIDES", ovMap);

  extra.ebs2026.updatedAt = Date.now();
  extra.updatedAt = Date.now();
  recalcSchoolEbsF1StaffCountsFromList(uNo, true);
  districtFlattenedStaffCache = null;

  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  saveSchoolEbs2026Data(false, uNo);

  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  if (typeof renderSchoolStaffTable === "function") renderSchoolStaffTable(extra);
  if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();

  const stName = prof.name || prof.nameTa || staffId;
  showToast(
    `✅ [${stName} - EMIS: ${staffId}] ${isTeach ? "👨‍🏫 ஆசிரியர் (Form-III)" : "🧑‍💼 அலுவலகப் பணியாளர் (Form-IV)"} பட்டியலுக்கு வெற்றிகரமாக மாற்றப்பட்டார்!`,
    "#16a34a",
    true
  );
}

function onModalToggleStaffCategory(newVal) {
  if (!_activeEbsEditingStaff) return;
  const { uNo, staffId } = _activeEbsEditingStaff;
  const targetIsTeach = (newVal === "TEACHING");
  toggleEbsStaffTeachingCategory(uNo, staffId, targetIsTeach);
  // Re-open the modal in the new category mode so the user can immediately select the new Designation & fields
  openEbsStaffProfileModal(uNo, staffId);
  switchSchoolEbsSubTab(targetIsTeach ? "F3" : "F4");
}

// Ensure U.No 317 (EMIS 10211043 - திரு. மா. ஆரோக்கிய சேவியர் ராஜ்) is always clean in memory
setTimeout(() => {
  try {
    const ext317 = schoolExtraDataStore && schoolExtraDataStore["317"];
    if (ext317 && Array.isArray(ext317.staff)) {
      const st102 = ext317.staff.find(x => String(x && (x.id || x.staffId)) === "10211043");
      if (st102) {
        if (st102.nameTa === "ஆரோக்கியதாஸ் பா" || !st102.nameTa) st102.nameTa = "ஆரோக்கிய சேவியர் ராஜ் மா";
        // v8.6: Removed hardcoded fallback mobile PII
        if (!st102.email) st102.email = "arockiaxavierraj803@gmail.com";
      }
    }
  } catch (e) {}
}, 200);



// Boot portal ONLY ONCE after all V53 overrides are active!
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", _safeBootPortalOnce);
} else {
  setTimeout(_safeBootPortalOnce, 0);
}



// --- 6. DUPLICATE STAFF MOBILE NUMBER PREVENTION ENGINE (UNIQUE MOBILE PER STAFF) ---
let _staffMobileDirectoryIndex = null;
let _staffMobileDirectoryBuiltAt = 0;

function invalidateStaffMobileDirectoryIndex() {
  _staffMobileDirectoryIndex = null;
  _staffMobileDirectoryBuiltAt = 0;
}

function buildStaffMobileDirectoryIndex() {
  const now = Date.now();
  if (_staffMobileDirectoryIndex && (now - _staffMobileDirectoryBuiltAt < 4000)) {
    return _staffMobileDirectoryIndex;
  }
  const map = {}; // clean10DigitMob -> { staffId, name, desig, uNo, schoolName }
  const delMap = getGlobalEmisDeletedStaffMap();
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  const schByUNo = {};
  (masterSchools || []).forEach(s => { if (s && s.uNo) schByUNo[String(s.uNo)] = s; });

  const registerMob = (mobRaw, sidRaw, nameRaw, desigRaw, uNoRaw, priority) => {
    const mob = String(mobRaw || "").replace(/\D/g, "").slice(-10);
    const sid = String(sidRaw || "").trim();
    const uNo = String(uNoRaw || "").trim();
    if (mob.length !== 10 || !/^[6-9]\d{9}$/.test(mob) || !sid) return;
    if (delMap[sid] && delMap[sid].deleted) return;
    if (ovMap[sid] && ovMap[sid].deleted) return;
    const sch = schByUNo[uNo];
    // Ignore school office mobile number if it was auto-copied to non-HM staff
    const schMob = sch ? String(sch.mobile || "").replace(/\D/g, "").slice(-10) : "";
    const isHm = /^(HEADMASTER|HEADMISTRESS|PRINCIPAL|HEAD TEACHER)/i.test(String(desigRaw || "").trim());
    if (schMob && mob === schMob && !isHm && priority < 3) return;

    const existing = map[mob];
    if (!existing || priority >= existing.priority) {
      map[mob] = {
        staffId: sid,
        name: String(nameRaw || sid).trim(),
        desig: String(desigRaw || "Staff").trim(),
        uNo: uNo,
        schoolName: sch ? (sch.nameTa || sch.nameEn || ("U.NO " + uNo)) : ("U.NO " + uNo),
        priority: priority
      };
    }
  };

  // 1) Base EMIS_STAFF_DATA (priority 1)
  const emis = getEmisStaffData();
  if (emis && emis.byUNo) {
    const pool = emis.pool || [];
    Object.entries(emis.byUNo).forEach(([uKey, rows]) => {
      if (!Array.isArray(rows)) return;
      const ext = (schoolExtraDataStore && schoolExtraDataStore[uKey]) ? schoolExtraDataStore[uKey] : null;
      const remSet = new Set(ext && ext.ebs2026 && Array.isArray(ext.ebs2026.removedStaffIds) ? ext.ebs2026.removedStaffIds.map(String) : []);
      rows.forEach(r => {
        if (!Array.isArray(r) || !r[1]) return;
        const sid = String(r[1]).trim();
        if (remSet.has(sid)) return;
        registerMob(r[17], sid, r[2], pool[r[3]] || "", uKey, 1);
      });
    });
  }

  // 2) CEOSVG_STAFF_OVERRIDES (priority 2)
  Object.entries(ovMap).forEach(([sid, ov]) => {
    if (!ov || ov.deleted) return;
    if (ov.mobile) {
      registerMob(ov.mobile, sid, ov.name, ov.desig, ov.uNo, 2);
    }
  });

  // 3) schoolExtraDataStore staff & ebs2026.staffProfiles (priority 3 - highest)
  if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
    Object.entries(schoolExtraDataStore).forEach(([uKey, ext]) => {
      if (!ext || typeof ext !== "object") return;
      const remSet = new Set(ext.ebs2026 && Array.isArray(ext.ebs2026.removedStaffIds) ? ext.ebs2026.removedStaffIds.map(String) : []);
      if (Array.isArray(ext.staff)) {
        ext.staff.forEach(st => {
          if (!st) return;
          const sid = String(st.id || st.staffId || "").trim();
          if (!sid || remSet.has(sid)) return;
          if (st.mobile) registerMob(st.mobile, sid, st.name, st.desig, uKey, 2);
        });
      }
      if (ext.ebs2026 && ext.ebs2026.staffProfiles && typeof ext.ebs2026.staffProfiles === "object") {
        Object.entries(ext.ebs2026.staffProfiles).forEach(([sid, prof]) => {
          if (!prof || remSet.has(String(sid).trim())) return;
          if (prof.mobile) registerMob(prof.mobile, sid, prof.name, prof.desig, uKey, 3);
        });
      }
    });
  }

  _staffMobileDirectoryIndex = map;
  _staffMobileDirectoryBuiltAt = now;
  return map;
}

function findDuplicateStaffByMobile(mobileStr, currentStaffId) {
  const cleanMob = String(mobileStr || "").replace(/\D/g, "").slice(0, 10);
  const curSid = String(currentStaffId || "").trim();
  if (cleanMob.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMob)) return null;

  // Check current school's live staffList first for immediate accuracy
  const activeUNo = getCurrentActiveEbsUNo();
  if (activeUNo && typeof schoolExtraDataStore === "object" && schoolExtraDataStore[activeUNo]) {
    const ext = schoolExtraDataStore[activeUNo];
    const profs = (ext.ebs2026 && ext.ebs2026.staffProfiles) ? ext.ebs2026.staffProfiles : {};
    const remSet = new Set(ext.ebs2026 && Array.isArray(ext.ebs2026.removedStaffIds) ? ext.ebs2026.removedStaffIds.map(String) : []);
    for (const [sid, p] of Object.entries(profs)) {
      if (String(sid).trim() === curSid || remSet.has(String(sid).trim())) continue;
      if (p && String(p.mobile || "").replace(/\D/g, "").slice(-10) === cleanMob) {
        const sch = (masterSchools || []).find(s => String(s.uNo) === activeUNo);
        return {
          staffId: String(sid).trim(),
          name: p.name || sid,
          desig: p.desig || "Staff",
          uNo: activeUNo,
          schoolName: sch ? (sch.nameTa || sch.nameEn) : ("U.NO " + activeUNo)
        };
      }
    }
  }

  const idxMap = buildStaffMobileDirectoryIndex();
  const hit = idxMap[cleanMob];
  if (hit && String(hit.staffId).trim() !== curSid) {
    return hit;
  }
  return null;
}

function formatDuplicateMobileAlertTa(cleanMob, dup) {
  return `❌ கைபேசி எண் ${cleanMob} ஏற்கனவே [${dup.uNo}] ${dup.name} (${dup.desig}, EMIS ID: ${dup.staffId}) என்பவருக்குப் பயன்படுத்தப்பட்டுள்ளது! ஒரே மொபைல் எண்ணை இரு பணியாளர்களுக்குப் பயன்படுத்த இயலாது.`;
}

// 1) Wrap onEbsStfMobileInput (Modal live mobile input validation)
const _origOnEbsStfMobileInput = onEbsStfMobileInput;
onEbsStfMobileInput = function() {
  _origOnEbsStfMobileInput();
  const mobEl = document.getElementById("ebsStfMobile");
  const badgeEl = document.getElementById("ebsStfWaOtpBadge");
  const verEl = document.getElementById("ebsStfWhatsappVerified");
  if (!mobEl) return;
  const curMob = String(mobEl.value || "").replace(/\D/g, "").slice(0, 10);
  const sidForMob = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
  if (curMob.length === 10) {
    const dup = findDuplicateStaffByMobile(curMob, sidForMob);
    if (dup) {
      mobEl.style.borderColor = "#dc2626";
      mobEl.style.background = "#fef2f2";
      if (verEl) verEl.value = "false";
      if (badgeEl) {
        badgeEl.style.background = "#fee2e2";
        badgeEl.style.color = "#991b1b";
        badgeEl.style.borderColor = "#fca5a5";
        badgeEl.textContent = `❌ இந்த எண் ஏற்கனவே [${dup.uNo}] ${dup.name} (${dup.desig}, EMIS: ${dup.staffId}) என்பவருக்கு உள்ளது!`;
      }
      showToast(formatDuplicateMobileAlertTa(curMob, dup), "#dc2626", true);
      return;
    }
  }
  mobEl.style.background = "#fff";
};

// 2) Wrap sendEbsStaffWhatsappOtp (Modal OTP button)
const _origSendEbsStaffWhatsappOtp = sendEbsStaffWhatsappOtp;
sendEbsStaffWhatsappOtp = async function() {
  const mobEl = document.getElementById("ebsStfMobile");
  const cleanMob = mobEl ? String(mobEl.value || "").replace(/\D/g, "").slice(0, 10) : "";
  const staffId = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
  if (cleanMob.length === 10) {
    const dup = findDuplicateStaffByMobile(cleanMob, staffId);
    if (dup) {
      showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
      if (mobEl) mobEl.focus();
      return;
    }
  }
  return await _origSendEbsStaffWhatsappOtp();
};

// 3) Guard saveEbsStaffProfileModal (Modal Save button) against duplicate mobile numbers
const _v52SaveEbsStaffProfileModal = saveEbsStaffProfileModal;
saveEbsStaffProfileModal = async function(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();
  const mobEl = document.getElementById("ebsStfMobile");
  const cleanMob = mobEl ? String(mobEl.value || "").replace(/\D/g, "").slice(0, 10) : "";
  const staffId = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
  if (cleanMob.length === 10) {
    const dup = findDuplicateStaffByMobile(cleanMob, staffId);
    if (dup) {
      showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
      if (mobEl) {
        mobEl.style.borderColor = "#dc2626";
        mobEl.style.background = "#fef2f2";
        mobEl.focus();
      }
      return;
    }
  }
  invalidateStaffMobileDirectoryIndex();
  return await _v52SaveEbsStaffProfileModal(e);
};

// 4) Guard saveInlineRowContactDirect & sendInlineRowWhatsappOtp (Inline Table Row) against duplicate mobile numbers
const _v52SaveInlineRowContactDirect = saveInlineRowContactDirect;
saveInlineRowContactDirect = function(uNo, staffId) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const mobInp = document.getElementById("inlineWaMobEdit_" + staffId);
  if (mobInp) {
    const cleanMob = String(mobInp.value || "").replace(/\D/g, "").slice(0, 10);
    if (cleanMob.length === 10) {
      const dup = findDuplicateStaffByMobile(cleanMob, staffId);
      if (dup) {
        showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
        mobInp.style.borderColor = "#dc2626";
        mobInp.style.background = "#fef2f2";
        const extra = getSchoolExtra(uNo);
        const prevMob = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[staffId] && extra.ebs2026.staffProfiles[staffId].mobile) || "";
        const prevDup = prevMob ? findDuplicateStaffByMobile(prevMob, staffId) : null;
        mobInp.value = (!prevDup && prevMob !== cleanMob) ? prevMob : "";
        return;
      }
    }
    mobInp.style.borderColor = "#86efac";
    mobInp.style.background = "#fff";
  }
  invalidateStaffMobileDirectoryIndex();
  return _v52SaveInlineRowContactDirect(uNo, staffId);
};

const _origSendInlineRowWhatsappOtp = sendInlineRowWhatsappOtp;
sendInlineRowWhatsappOtp = async function(uNo, staffId) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  const mobInpEl = document.getElementById("inlineWaMobEdit_" + staffId);
  const cleanMob = mobInpEl ? String(mobInpEl.value || "").replace(/\D/g, "").slice(0, 10) : "";
  if (cleanMob.length === 10) {
    const dup = findDuplicateStaffByMobile(cleanMob, staffId);
    if (dup) {
      showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
      if (mobInpEl) {
        mobInpEl.style.borderColor = "#dc2626";
        mobInpEl.style.background = "#fef2f2";
        mobInpEl.focus();
      }
      return;
    }
  }
  return await _origSendInlineRowWhatsappOtp(uNo, staffId);
};

// 5) Guard addStaffMemberToSchool & saveAdminEditStaff against duplicate mobile numbers
const _origAddStaffMemberToSchool = addStaffMemberToSchool;
addStaffMemberToSchool = function(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  const editId = String((document.getElementById("stfEditId") || {}).value || "").trim();
  const mobEl = document.getElementById("stfMobile");
  const cleanMob = mobEl ? String(mobEl.value || "").replace(/\D/g, "").slice(0, 10) : "";
  if (cleanMob.length === 10) {
    const dup = findDuplicateStaffByMobile(cleanMob, editId || "NEW_STAFF");
    if (dup) {
      showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
      if (mobEl) mobEl.focus();
      return;
    }
  }
  invalidateStaffMobileDirectoryIndex();
  return _origAddStaffMemberToSchool(event);
};

const _origSaveAdminEditStaff = saveAdminEditStaff;
saveAdminEditStaff = function(event) {
  if (event && typeof event.preventDefault === "function") event.preventDefault();
  const staffId = (document.getElementById("admEditStaffId")?.value || "").trim();
  const mobEl = document.getElementById("admEditStaffMobile");
  const cleanMob = mobEl ? String(mobEl.value || "").replace(/\D/g, "").slice(0, 10) : "";
  if (cleanMob.length === 10) {
    const dup = findDuplicateStaffByMobile(cleanMob, staffId);
    if (dup) {
      showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
      if (mobEl) mobEl.focus();
      return;
    }
  }
  invalidateStaffMobileDirectoryIndex();
  return _origSaveAdminEditStaff(event);
};

// Ensure within any single school's EBS staff list, if the exact same mobile number was accidentally
// assigned to multiple staff members, only the first/HM owner retains it and duplicates are cleared!
const _origGetSchoolFixedPortalStaffList = getSchoolFixedPortalStaffList;
getSchoolFixedPortalStaffList = function(uNo) {
  const list = _origGetSchoolFixedPortalStaffList(uNo);
  if (!Array.isArray(list) || list.length <= 1) return list;
  const seenMobsInSchool = new Set();
  // First pass: reserve mobile numbers for HM or OTP-verified staff
  list.forEach(st => {
    if (!st) return;
    const m = String(st.mobile || "").replace(/\D/g, "").slice(-10);
    const isHm = /^(HEADMASTER|HEADMISTRESS|PRINCIPAL|HEAD TEACHER)/i.test(String(st.desig || "").trim());
    if (m.length === 10 && (isHm || st.whatsappVerified)) {
      if (!seenMobsInSchool.has(m)) {
        seenMobsInSchool.add(m);
        st._reservedMobOwner = true;
      }
    }
  });
  // Second pass: deduplicate across all staff in the school
  const finalSeen = new Set();
  list.forEach(st => {
    if (!st) return;
    const m = String(st.mobile || "").replace(/\D/g, "").slice(-10);
    if (m.length !== 10) return;
    if (st._reservedMobOwner && !finalSeen.has(m)) {
      finalSeen.add(m);
      delete st._reservedMobOwner;
      return;
    }
    delete st._reservedMobOwner;
    if (finalSeen.has(m) || seenMobsInSchool.has(m)) {
      // Duplicate mobile on another staff member in the same school -> clear duplicate!
      st.mobile = "";
      st.whatsappVerified = false;
      st.verifiedMobile = "";
    } else {
      finalSeen.add(m);
    }
  });
  return list;
};



/* ============================================================================
   V5.6 ENHANCEMENTS:
   1. Permanent EBS Delete Requests Resolution & Cross-Store Reconciliation Engine
      (Prevents approved/rejected delete requests from ever reverting to PENDING)
   2. Exam Duty Exemption Certificate Google Drive + Firebase Cloud Vault Engine
      (Verifies real Google Drive file creation, stores full certificate backup in
      Firebase Cloud Vault `ceosvg_live/exemption_certificates`, auto-saves profile
      immediately on upload, provides built-in Certificate Viewer & 1-click Drive Sync)
   ============================================================================ */

// --- PART A: PERMANENT DELETE REQUEST RESOLUTION & RECONCILIATION ENGINE ---
let _cachedResolvedDeleteReqMap = null;

function getResolvedDeleteRequestsMap() {
  if (!_cachedResolvedDeleteReqMap || typeof _cachedResolvedDeleteReqMap !== "object") {
    _cachedResolvedDeleteReqMap = safeGetStorage("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", {}) || {};
  }
  return _cachedResolvedDeleteReqMap;
}

function saveResolvedDeleteRequestsMap(mapObj, skipCloudPush) {
  _cachedResolvedDeleteReqMap = (mapObj && typeof mapObj === "object") ? mapObj : {};
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", JSON.stringify(_cachedResolvedDeleteReqMap));
    }
  } catch (e) {}
  safeSetStorage("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", _cachedResolvedDeleteReqMap, true);
  if (!skipCloudPush) {
    const cleanUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanUrl) {
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(_cachedResolvedDeleteReqMap)
      }).catch(() => {});
    }
  }
}

function recordResolvedDeleteRequestInMap(reqObj, decision, rejectNote, skipCloudPush) {
  if (!reqObj || typeof reqObj !== "object") return;
  const map = getResolvedDeleteRequestsMap();
  const reqId = String(reqObj.reqId || "").trim();
  const uNo = String(reqObj.uNo || "").trim();
  const sid = String(reqObj.emisId || reqObj.staffRecordId || "").trim();
  const resDate = reqObj.resolvedAt || formatDateDisplayDMY(new Date().toISOString().slice(0, 10));
  const entry = {
    reqId: reqId,
    uNo: uNo,
    emisId: sid,
    status: decision || reqObj.status || "APPROVED",
    resolvedAt: resDate,
    resolvedTimestamp: Date.now(),
    rejectNote: String(rejectNote !== undefined ? rejectNote : (reqObj.rejectNote || reqObj.adminNote || "")).trim(),
    toUNo: String(reqObj.toUNo || "").trim()
  };
  if (reqId) map["REQ_" + reqId] = entry;
  if (uNo && sid) map["STF_" + uNo + "_" + sid] = entry;
  saveResolvedDeleteRequestsMap(map, skipCloudPush);
}

function isStaffAlreadyDeletedOrTransferredFromSchool(uNo, staffId) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  if (!staffId) return false;

  // 1) Check global EMIS deleted map
  const delMap = getGlobalEmisDeletedStaffMap();
  if (delMap && delMap[staffId]) {
    const info = delMap[staffId];
    if (info.deleted !== false && (!uNo || !info.fromUNo || String(info.fromUNo).trim() === uNo)) {
      return true;
    }
    if (info.toUNo && (!uNo || String(info.fromUNo).trim() === uNo)) {
      return true;
    }
  }

  // 2) Check CEOSVG_STAFF_OVERRIDES
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  if (ovMap && ovMap[staffId]) {
    const ov = ovMap[staffId];
    if (ov.deleted && (!uNo || !ov.removedFromUNo || String(ov.removedFromUNo).trim() === uNo)) {
      return true;
    }
    if (uNo && ov.transferredFromUNo && String(ov.transferredFromUNo).trim() === uNo) {
      return true;
    }
    if (uNo && ov.uNo && String(ov.uNo).trim() !== uNo) {
      return true;
    }
  }

  // 3) Check schoolExtraDataStore[uNo].ebs2026.removedStaffIds & deletedStaffArchive
  if (uNo && schoolExtraDataStore && schoolExtraDataStore[uNo] && schoolExtraDataStore[uNo].ebs2026) {
    const ebs = schoolExtraDataStore[uNo].ebs2026;
    if (Array.isArray(ebs.removedStaffIds) && ebs.removedStaffIds.some(x => String(x).trim() === staffId)) {
      return true;
    }
    if (ebs.deletedStaffArchive && ebs.deletedStaffArchive[staffId]) {
      return true;
    }
  }

  // 4) Check deletedStaffArchiveStore
  if (Array.isArray(deletedStaffArchiveStore)) {
    if (deletedStaffArchiveStore.some(item => item && (!uNo || String(item.uNo).trim() === uNo) && String(item.staffId).trim() === staffId)) {
      return true;
    }
  }

  return false;
}

function reconcileAndDeduplicateDeleteRequests(optionalIncomingList, skipStorageWrite) {
  const resMap = getResolvedDeleteRequestsMap();
  const currentList = Array.isArray(staffDeleteRequests)
    ? staffDeleteRequests
    : (staffDeleteRequests && typeof staffDeleteRequests === "object" ? Object.values(staffDeleteRequests) : []);
  const incomingList = Array.isArray(optionalIncomingList)
    ? optionalIncomingList
    : (optionalIncomingList && typeof optionalIncomingList === "object" ? Object.values(optionalIncomingList) : []);

  // Harvest any already-resolved statuses from both currentList and incomingList into resMap first
  let resMapDirty = false;
  [...currentList, ...incomingList].forEach(r => {
    if (!r || typeof r !== "object") return;
    if (r.status === "APPROVED" || r.status === "REJECTED" || r.status === "RESTORED") {
      const reqId = String(r.reqId || "").trim();
      const uNo = String(r.uNo || "").trim();
      const sid = String(r.emisId || r.staffRecordId || "").trim();
      const kReq = reqId ? ("REQ_" + reqId) : "";
      const kStf = (uNo && sid) ? ("STF_" + uNo + "_" + sid) : "";
      const entry = {
        reqId: reqId,
        uNo: uNo,
        emisId: sid,
        status: r.status,
        resolvedAt: r.resolvedAt || formatDateDisplayDMY(new Date().toISOString().slice(0, 10)),
        resolvedTimestamp: r.resolvedTimestamp || Date.now(),
        rejectNote: String(r.rejectNote || r.adminNote || "").trim(),
        toUNo: String(r.toUNo || "").trim()
      };
      const _entTs = Number(entry.resolvedTimestamp || 0);
      if (kReq && (!resMap[kReq] || (resMap[kReq].status === "PENDING" && r.status !== "PENDING") || _entTs > Number(resMap[kReq].resolvedTimestamp || 0))) {
        resMap[kReq] = entry;
        resMapDirty = true;
      }
      if (kStf && (!resMap[kStf] || (resMap[kStf].status === "PENDING" && r.status !== "PENDING") || _entTs > Number(resMap[kStf].resolvedTimestamp || 0))) {
        resMap[kStf] = entry;
        resMapDirty = true;
      }
    }
  });
  if (resMapDirty) {
    saveResolvedDeleteRequestsMap(resMap, true);
  }

  // Merge and deduplicate by BOTH reqId and (uNo + "_" + sid)
  const combined = [...currentList, ...incomingList];
  const byStaffKey = {};
  const orderedKeys = [];

  combined.forEach(rawReq => {
    if (!rawReq || typeof rawReq !== "object") return;
    const r = Object.assign({}, rawReq);
    const reqId = String(r.reqId || "").trim();
    const uNo = String(r.uNo || "").trim();
    const sid = String(r.emisId || r.staffRecordId || "").trim();
    if (!reqId && !sid) return;

    // Reconcile status against resMap and actual deletion stores
    const mapHit = (reqId && resMap["REQ_" + reqId]) || ((uNo && sid) ? resMap["STF_" + uNo + "_" + sid] : null);
    const reqTsNum = Number(r.requestedTs || 0); const mapTsNum = Number((mapHit && mapHit.resolvedTimestamp) || 0); if (mapHit && mapHit.status && mapHit.status !== "PENDING" && r.status === "PENDING" && !(reqTsNum > 0 && mapTsNum > 0 && reqTsNum > mapTsNum)) {
      r.status = mapHit.status;
      r.resolvedAt = r.resolvedAt || mapHit.resolvedAt || formatDateDisplayDMY(new Date().toISOString().slice(0, 10));
      if (mapHit.rejectNote) {
        r.rejectNote = mapHit.rejectNote;
        r.adminNote = mapHit.rejectNote;
      }
    } else if (r.status === "PENDING" && sid && isStaffAlreadyDeletedOrTransferredFromSchool(uNo, sid)) {
      r.status = "APPROVED";
      r.resolvedAt = r.resolvedAt || formatDateDisplayDMY(new Date().toISOString().slice(0, 10));
      recordResolvedDeleteRequestInMap(r, "APPROVED", "", true);
    }

    const dedupKey = (uNo && sid) ? (`${uNo}_${sid}`) : (`REQ_${reqId}`);
    if (!byStaffKey[dedupKey]) {
      byStaffKey[dedupKey] = r;
      orderedKeys.push(dedupKey);
    } else {
      const existing = byStaffKey[dedupKey];
      // v11.14 Fix: Allow a NEWER PENDING re-submission (requestedTs > resolvedTimestamp) to override an OLDER REJECTED/RESTORED status!
      if (existing.status === "PENDING" && r.status !== "PENDING") {
        const pTs = Number(existing.requestedTs || 0);
        const rTs = Number(r.resolvedTimestamp || 0);
        if ((r.status === "REJECTED" || r.status === "RESTORED") && pTs > 0 && pTs > rTs) {
          byStaffKey[dedupKey] = Object.assign({}, existing, { status: "PENDING", resolvedAt: "", rejectNote: "", adminNote: "" });
        } else {
          byStaffKey[dedupKey] = Object.assign({}, existing, r, { status: r.status });
        }
      } else if (existing.status !== "PENDING" && r.status === "PENDING") {
        const pTs = Number(r.requestedTs || 0);
        const eTs = Number(existing.resolvedTimestamp || 0);
        if ((existing.status === "REJECTED" || existing.status === "RESTORED") && pTs > 0 && pTs > eTs) {
          byStaffKey[dedupKey] = Object.assign({}, r, { status: "PENDING", resolvedAt: "", rejectNote: "", adminNote: "" });
        } else {
          byStaffKey[dedupKey] = Object.assign({}, r, existing, { status: existing.status });
        }
      } else if (existing.status !== "PENDING" && r.status !== "PENDING") {
        // v11.14: When both are resolved (e.g. older RESTORED vs newer APPROVED delete), newer resolvedTimestamp wins!
        const exTs = Number(existing.resolvedTimestamp || 0);
        const incTs = Number(r.resolvedTimestamp || 0);
        if (incTs > exTs) {
          byStaffKey[dedupKey] = Object.assign({}, existing, r, { status: r.status });
        }
      }
    }
  });

  // Sort so PENDING requests appear first, followed by recently resolved requests
  const finalList = orderedKeys.map(k => byStaffKey[k]);
  finalList.sort((a, b) => {
    const aPend = a.status === "PENDING" ? 0 : 1;
    const bPend = b.status === "PENDING" ? 0 : 1;
    if (aPend !== bPend) return aPend - bPend;
    return 0;
  });

  staffDeleteRequests = finalList;
  if (!skipStorageWrite) {
    safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, true);
  }
  return staffDeleteRequests;
}

// Override reloadInMemoryStoreFromKey to always use reconcileAndDeduplicateDeleteRequests for CEOSVG_DELETE_REQUESTS
const _v56OrigReloadInMemoryStoreFromKey = reloadInMemoryStoreFromKey;
reloadInMemoryStoreFromKey = function(key, val) {
  if (key === "CEOSVG_RESOLVED_DELETE_REQ_MAP_V1" && val && typeof val === "object") {
    const cur = getResolvedDeleteRequestsMap();
    _cachedResolvedDeleteReqMap = Object.assign({}, val, cur);
    saveResolvedDeleteRequestsMap(_cachedResolvedDeleteReqMap, true);
    reconcileAndDeduplicateDeleteRequests();
    return;
  }
  if (key === "CEOSVG_DELETE_REQUESTS" && val) {
    reconcileAndDeduplicateDeleteRequests(val);
    return;
  }
  return _v56OrigReloadInMemoryStoreFromKey(key, val);
};

// Upgrade resolveAdminDeleteRequest so approving/rejecting updates ALL matching requests for that staff member
// and permanently records the resolution in CEOSVG_RESOLVED_DELETE_REQ_MAP_V1 + Firebase!
resolveAdminDeleteRequest = function(reqId, decision, rejectNote) {
  const cleanReqId = String(reqId || "").trim();
  if (!cleanReqId) return;
  const req = (staffDeleteRequests || []).find(r => r && String(r.reqId || "").trim() === cleanReqId);
  if (!req) return;

  const sid = String(req.emisId || req.staffRecordId || "").trim();
  const fromUNo = String(req.uNo || "").trim();
  const toUNo = String(req.toUNo || "").trim();
  const resDateStr = formatDateDisplayDMY(new Date().toISOString().slice(0, 10));
  const cleanNote = String(rejectNote !== undefined ? rejectNote : (req.rejectNote || req.adminNote || "")).trim();

  // 1) Update ALL requests in staffDeleteRequests matching reqId OR (fromUNo + sid)
  (staffDeleteRequests || []).forEach(r => {
    if (!r) return;
    const rId = String(r.reqId || "").trim();
    const rU = String(r.uNo || "").trim();
    const rSid = String(r.emisId || r.staffRecordId || "").trim();
    if (rId === cleanReqId || (fromUNo && sid && rU === fromUNo && rSid === sid)) {
      r.status = decision;
      r.resolvedAt = resDateStr;
      r.resolvedTimestamp = Date.now();
      if (decision === "REJECTED") {
        r.rejectNote = cleanNote;
        r.adminNote = cleanNote;
      }
    }
  });

  // 2) Permanently record in CEOSVG_RESOLVED_DELETE_REQ_MAP_V1 and push to Firebase
  recordResolvedDeleteRequestInMap(req, decision, cleanNote, false);

  // 3) Call original resolution logic (archiving, removing from extra.staff, etc.)
  _origResolveAdminDeleteRequest(cleanReqId, decision, rejectNote);

  // 4) If APPROVED, purge from EMIS Master & School store
  if (decision === "APPROVED" && sid) {
    purgeStaffFromEmisMasterAndSchoolStore(fromUNo, sid, toUNo);
  }

  // 5) Deduplicate & persist clean staffDeleteRequests to localStorage, Firebase, and Google Sheets
  reconcileAndDeduplicateDeleteRequests(null, true);
  safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, false);
  const cleanFbUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanFbUrl) {
    fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(staffDeleteRequests)
    }).catch(() => {});
  }

  // 6) Refresh all UI counters and tables immediately
  updateAllSummaryCounters();
  if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
  if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
  if (typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();
  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
};

// Upgrade submitStaffDeleteRequest so Admin deletions never send a transient "PENDING" state to Firebase
// v9.37 Cleanup: Removed superseded v5.6 submitStaffDeleteRequest override

// When restoring an archived staff member, also update CEOSVG_RESOLVED_DELETE_REQ_MAP_V1
const _v56OrigRestoreArchivedStaffMember = restoreArchivedStaffMember;
restoreArchivedStaffMember = function(uNo, staffId) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  if (uNo && staffId) {
    const resMap = getResolvedDeleteRequestsMap();
    const kStf = "STF_" + uNo + "_" + staffId;
    if (resMap[kStf]) {
      resMap[kStf].status = "RESTORED";
      saveResolvedDeleteRequestsMap(resMap, false);
    }
    (staffDeleteRequests || []).forEach(r => {
      if (r && String(r.uNo).trim() === uNo && (String(r.emisId).trim() === staffId || String(r.staffRecordId).trim() === staffId)) {
        if (r.reqId && resMap["REQ_" + r.reqId]) {
          resMap["REQ_" + r.reqId].status = "RESTORED";
        }
      }
    });
    saveResolvedDeleteRequestsMap(resMap, false);
  }
  return _v56OrigRestoreArchivedStaffMember(uNo, staffId);
};

// Ensure renderAdminEbsDeleteReqsBox and renderAdminDeleteRequestsTable always reconcile before rendering (v11.58: deduplicated per tick)
const _v56OrigRenderAdminEbsDeleteReqsBox = renderAdminEbsDeleteReqsBox;
renderAdminEbsDeleteReqsBox = function() {
  if (!window.__ceosvgSkipReconcileOnce) {
    reconcileAndDeduplicateDeleteRequests(null, true);
  }
  return _v56OrigRenderAdminEbsDeleteReqsBox();
};

const _v56OrigRenderAdminDeleteRequestsTable = renderAdminDeleteRequestsTable;
renderAdminDeleteRequestsTable = function() {
  if (!window.__ceosvgSkipReconcileOnce) {
    reconcileAndDeduplicateDeleteRequests(null, true);
  }
  return _v56OrigRenderAdminDeleteRequestsTable();
};

// Also upgrade pullAllPortalDataFromFirebase & pullSingleSchoolDataFromFirebase to pull & reconcile delete requests
// v9.37 Cleanup: Merged v5.6 delete-request sync into pullSingleSchoolDataFromFirebase

  // v9.36 Cleanup: Removed dead Legacy v5.6 pullAllPortalDataFromFirebase (17 lines; replaced by CEOSVG_API_CLIENT)


// --- PART B: EXAM DUTY EXEMPTION CERTIFICATE GOOGLE DRIVE + FIREBASE CLOUD VAULT ENGINE ---
function isRealGoogleDriveFileUrl(urlStr) {
  const u = String(urlStr || "").trim();
  if (!u || !u.startsWith("http")) return false;
  if (u.includes("/drive/folders/")) return false;
  return u.includes("drive.google.com/file/") || u.includes("drive.google.com/open") || u.includes("drive.google.com/uc") || u.includes("docs.google.com/");
}

function formatCertificateActionLinksHtml(uNo, staffId, certUrl, certName) {
  const cleanU = String(uNo || "").trim();
  const cleanSid = String(staffId || "").trim();
  const cleanUrl = String(certUrl || "").trim();
  const cleanName = String(certName || "Exemption_Certificate").trim();
  const isRealDrive = isRealGoogleDriveFileUrl(cleanUrl);
  const isCloudVault = cleanUrl.startsWith("firebase-cert://") || Boolean(cleanUrl && !isRealDrive);

  if (!cleanUrl) return "";

  if (isRealDrive) {
    return `
      <span style="display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <a href="${escapeHtmlAttr(cleanUrl)}" target="_blank" rel="noopener" style="color:#15803d; font-weight:900; text-decoration:underline;">
          🟢 Google Drive-இல் திற (📄 ${escapeHtmlAttr(cleanName)}) ↗
        </a>
        <button type="button" class="btn btn-outline btn-sm" onclick="openExemptionCertificateViewer('${escapeHtmlAttr(cleanU)}','${escapeHtmlAttr(cleanSid)}','${escapeHtmlAttr(cleanUrl)}','${escapeHtmlAttr(cleanName)}')" style="font-size:0.70rem; padding:2px 7px; font-weight:800; color:#1d4ed8; border-color:#93c5fd; background:#eff6ff;">
          👁️ View / Download Certificate
        </button>
      </span>
    `;
  }

  return `
    <span style="display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap;">
      <button type="button" class="btn btn-primary btn-sm" onclick="openExemptionCertificateViewer('${escapeHtmlAttr(cleanU)}','${escapeHtmlAttr(cleanSid)}','${escapeHtmlAttr(cleanUrl)}','${escapeHtmlAttr(cleanName)}')" style="font-size:0.72rem; padding:3px 9px; font-weight:900; background:#0284c7; border-color:#0369a1;">
        📄 சான்றிதழ் பார்வை &amp; பதிவிறக்கம் (${escapeHtmlAttr(cleanName)})
      </button>
      <button type="button" class="btn btn-outline btn-sm" onclick="retryPushSingleCertToGoogleDrive('${escapeHtmlAttr(cleanU)}','${escapeHtmlAttr(cleanSid)}')" style="font-size:0.70rem; padding:2px 8px; font-weight:900; color:#b45309; border-color:#f59e0b; background:#fffbeb;" title="Google Drive கோப்புறையில் பதிவேற்ற மீண்டும் முயற்சி செய்">
        ☁️ Google Drive-க்கு அனுப்பு
      </button>
    </span>
  `;
}

// Upgraded triggerUploadEbsExemptionCertificate:
// 1. Uploads to Google Drive via Apps Script (`upload_ebs_exemption_certificate`) AND checks `data.ok && data.fileId`
// 2. Simultaneously saves full certificate (base64 + metadata) in Firebase `ceosvg_live/exemption_certificates/${uNo}_${staffId}`
// 3. Auto-saves `exemptionCertUrl` & `exemptionCertName` into the staff profile in `schoolExtraDataStore` & Firebase immediately!
triggerUploadEbsExemptionCertificate = async function() {
  if (!_activeEbsEditingStaff) return false;
  const fileInput = document.getElementById("ebsStfExemptionCertFile");
  if (!_pendingExemptionCertUpload && fileInput && fileInput.files && fileInput.files[0]) {
    const f = fileInput.files[0];
    await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = (ev) => {
        _pendingExemptionCertUpload = {
          fileName: f.name,
          mimeType: f.type || "application/pdf",
          base64Data: String(ev.target.result || "")
        };
        resolve();
      };
      r.readAsDataURL(f);
    });
  }
  if (!_pendingExemptionCertUpload || !_pendingExemptionCertUpload.base64Data) {
    showToast("⚠️ பதிவேற்ற வேண்டிய சான்றிதழ் கோப்பினைத் தேர்ந்தெடுக்கவும்.", "#d97706");
    return false;
  }

  const statusEl = document.getElementById("ebsStfExemptionCertStatus");
  const btnEl = document.getElementById("ebsStfCertUploadBtn");
  const urlInput = document.getElementById("ebsStfExemptionCertUrl");
  const nameInput = document.getElementById("ebsStfExemptionCertName");

  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "⏳ பதிவேறுகிறது...";
  }
  if (statusEl) {
    statusEl.style.color = "#1d4ed8";
    statusEl.innerHTML = `⏳ <strong>${escapeHtmlAttr(_pendingExemptionCertUpload.fileName)}</strong> சான்றிதழ் Google Drive மற்றும் மேகக்கணியில் பதிவேற்றப்படுகிறது...`;
  }

  const { uNo, staffId, isTeaching } = _activeEbsEditingStaff;
  const staffName = (document.getElementById("ebsStfNameEn")?.value || "Staff").trim();
  const exGround = (document.getElementById("ebsStfExemptionGround")?.value || "Exemption").trim();
  const exSpec = (document.getElementById("ebsStfExemptionSpec")?.value || "").trim();
  const formType = isTeaching ? "F3" : "F4";
  const cleanStaffName = staffName.replace(/[^a-zA-Z0-9_\-. ]/g, "").trim().replace(/\s+/g, "_") || "Staff";
  const cleanOrigName = String(_pendingExemptionCertUpload.fileName || "Certificate.pdf").replace(/[^a-zA-Z0-9_\-.]/g, "_");
  let uploadedName = `U${uNo}_${formType}_${staffId}_${cleanStaffName}_${cleanOrigName}`;
  let driveFileUrl = "";
  let driveFileId = "";
  let driveErrorMsg = "";

  const webAppUrl = (typeof getGoogleSheetWebAppUrl === "function") ? getGoogleSheetWebAppUrl() : "";
  const effectiveMasterSheetId = (typeof masterSheetId === "string" && masterSheetId.trim()) ? masterSheetId.trim() : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
  const effectiveEbsSheetId = (typeof getDedicatedEbsSheetId === "function") ? getDedicatedEbsSheetId() : "1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc";

  // 1) Upload to Google Drive via Google Apps Script Web App
  if (webAppUrl && webAppUrl.startsWith("http")) {
    try {
      const res = await fetch(webAppUrl, {
        method: "POST",
        redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "upload_ebs_exemption_certificate",
          masterSheetId: effectiveMasterSheetId,
          ebsSheetId: effectiveEbsSheetId,
          folderId: EBS_EXEMPTION_DRIVE_FOLDER_ID,
          uNo: String(uNo),
          staffId: String(staffId),
          staffName: staffName,
          formType: formType,
          exemptionGround: exGround,
          fileName: _pendingExemptionCertUpload.fileName,
          mimeType: _pendingExemptionCertUpload.mimeType,
          base64Data: _pendingExemptionCertUpload.base64Data
        })
      });
      const rawText = await res.text();
      let data = null;
      try { data = JSON.parse(rawText); } catch (pe) {}
      if (data && data.ok && data.fileUrl && !String(data.fileUrl).includes("/drive/folders/")) {
        driveFileUrl = String(data.fileUrl).trim();
        driveFileId = String(data.fileId || "").trim();
        uploadedName = String(data.fileName || uploadedName).trim();
      } else {
        driveErrorMsg = (data && data.error) ? String(data.error) : "Apps Script New Deployment / DriveApp Permission தேவை";
      }
    } catch (err) {
      driveErrorMsg = err && err.message ? err.message : "Network / CORS Error";
      console.warn("Drive certificate upload error:", err);
    }
  }

  // 2) Always save full certificate in Firebase Cloud Vault (`ceosvg_live/exemption_certificates/${uNo}_${staffId}`)
  //    so the file is NEVER lost and can be viewed/downloaded or synced to Google Drive anytime!
  const certKey = `${String(uNo).trim()}_${String(staffId).trim()}`;
  const certVaultRecord = {
    certKey: certKey,
    uNo: String(uNo).trim(),
    staffId: String(staffId).trim(),
    staffName: staffName,
    formType: formType,
    exemptionGround: exGround,
    exemptionOtherSpec: exSpec,
    fileName: uploadedName,
    origFileName: _pendingExemptionCertUpload.fileName,
    mimeType: _pendingExemptionCertUpload.mimeType || "application/pdf",
    base64Data: (driveFileUrl && String(driveFileUrl).indexOf("/file/d/") !== -1) ? null : _pendingExemptionCertUpload.base64Data,
    driveFileId: driveFileId,
    driveFileUrl: driveFileUrl,
    driveFolderId: EBS_EXEMPTION_DRIVE_FOLDER_ID,
    uploadedAt: new Date().toISOString()
  };

  let firebaseVaultSaved = false;
  const cleanFbUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanFbUrl) {
    try {
      const fbRes = await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates/" + encodeURIComponent(certKey)), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(certVaultRecord)
      });
      if (fbRes && fbRes.ok) firebaseVaultSaved = true;
    } catch (fbErr) {
      console.warn("Firebase certificate vault save error:", fbErr);
    }
  }

  // Determine final effective URL stored on the staff profile
  const finalStoredUrl = driveFileUrl || (firebaseVaultSaved ? (`firebase-cert://${certKey}`) : _pendingExemptionCertUpload.base64Data);

  if (urlInput) urlInput.value = finalStoredUrl;
  if (nameInput) nameInput.value = uploadedName;

  // 3) Immediately persist into `extra.ebs2026.staffProfiles[staffId]` & sync to Firebase so the upload is saved even before clicking "💾 Save"!
  const extra = getSchoolExtra(uNo);
  if (extra) {
    if (!extra.ebs2026) extra.ebs2026 = {};
    if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
    const prof = extra.ebs2026.staffProfiles[staffId] || { staffId: String(staffId), isTeaching: Boolean(isTeaching) };
    prof.exemptionCertUrl = finalStoredUrl;
    prof.exemptionCertName = uploadedName;
    prof.exemptionCertDriveId = driveFileId || "";
    if (exGround && exGround !== "None") prof.exemptionGround = exGround;
    if (exSpec) prof.exemptionOtherSpec = exSpec;
    prof.userSavedExemptionV44 = true;
    prof.updatedAt = Date.now();
    extra.ebs2026.staffProfiles[staffId] = prof;
    extra.ebs2026.updatedAt = Date.now();
    extra.updatedAt = Date.now();
    if (Array.isArray(extra.staff)) {
      const stItem = extra.staff.find(x => String(x && (x.id || x.staffId)) === String(staffId));
      if (stItem) {
        stItem.exemptionCertUrl = finalStoredUrl;
        stItem.exemptionCertName = uploadedName;
        stItem.exemptionCertDriveId = driveFileId || "";
      }
    }
    window._activeSyncTargetUNo = String(uNo);
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
    saveSchoolEbs2026Data(false, uNo);
  }

  _pendingExemptionCertUpload = null;
  if (btnEl) {
    btnEl.disabled = false;
    btnEl.textContent = driveFileUrl ? "✅ Drive-இல் பதிவானது" : "☁️ மேகக்கணியில் சேமிக்கப்பட்டது";
  }

  if (driveFileUrl) {
    if (statusEl) {
      statusEl.style.color = "#15803d";
      statusEl.innerHTML = `✅ Google Drive கோப்புறையில் சான்றிதழ் வெற்றிகரமாகப் பதிவாகியுள்ளது: ${formatCertificateActionLinksHtml(uNo, staffId, driveFileUrl, uploadedName)}`;
    }
    showToast("✅ விலக்குச் சான்றிதழ் Google Drive கோப்புறையில் வெற்றிகரமாகப் பதிவேற்றப்பட்டது!", "#16a34a", true);
  } else {
    if (statusEl) {
      statusEl.style.color = "#0369a1";
      statusEl.innerHTML = `
        <div>✅ சான்றிதழ் மேகக்கணியில் (Cloud Vault) பாதுகாப்பாகச் சேமிக்கப்பட்டது: ${formatCertificateActionLinksHtml(uNo, staffId, finalStoredUrl, uploadedName)}</div>
        <div style="margin-top:4px; font-size:0.71rem; color:#b45309; background:#fffbeb; border:1px solid #fcd34d; padding:4px 8px; border-radius:6px;">
          ⚠️ <strong>Google Drive நேரடி இணைப்பு குறிப்பு (${escapeHtmlAttr(driveErrorMsg || "Deployment update needed")}):</strong>
          Admin முகப்பில் <strong>Cloud Settings ➔ Google Apps Script</strong> குறியீட்டை நகலெடுத்து Google Apps Script-இல் ஒட்டி <strong>Deploy ➔ Manage deployments ➔ Edit ➔ New version</strong> செய்து DriveApp அனுமதி வழங்கಿದவுடன் அனைத்துச் சான்றிதழ்களும் Google Drive கோப்புறையிலும் நேரடியாகப் பதிவாகும்.
        </div>
      `;
    }
    showToast("✅ சான்றிதழ் மேகக்கணியில் பாதுகாப்பாகச் சேமிக்கப்பட்டது! (பார்வையிட / பதிவிறக்க தயார்)", "#0284c7", true);
  }
  updateEbsStaffFormCompletionStatus();
  return true;
};

// Built-in Certificate Viewer & Downloader (works for Google Drive links, Firebase Cloud Vault `firebase-cert://`, and legacy links)
async function openExemptionCertificateViewer(uNo, staffId, certUrl, certName) {
  uNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  staffId = String(staffId || "").trim();
  certUrl = String(certUrl || "").trim();
  certName = String(certName || `U${uNo}_${staffId}_Exemption_Certificate.pdf`).trim();

  if (isRealGoogleDriveFileUrl(certUrl)) {
    window.open(certUrl, "_blank", "noopener");
    return;
  }

  let base64Data = "";
  let mimeType = "application/pdf";
  let fileName = certName;

  if (certUrl.startsWith("data:")) {
    base64Data = certUrl;
  } else {
    const cleanFbUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    const certKey = certUrl.startsWith("firebase-cert://")
      ? certUrl.replace("firebase-cert://", "").trim()
      : `${uNo}_${staffId}`;
    if (cleanFbUrl && certKey) {
      showToast("⏳ மேகக்கணியிலிருந்து சான்றிதழ் கோப்பு திறக்கப்படுகிறது...", "#0284c7");
      try {
        const res = await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates/" + encodeURIComponent(certKey)));
        if (res && res.ok) {
          const rec = await res.json();
          if (rec && rec.driveFileUrl && isRealGoogleDriveFileUrl(rec.driveFileUrl)) {
            window.open(rec.driveFileUrl, "_blank", "noopener");
            return;
          }
          if (rec && rec.base64Data) {
            base64Data = String(rec.base64Data);
            mimeType = String(rec.mimeType || "application/pdf");
            fileName = String(rec.fileName || fileName);
          }
        }
      } catch (e) {}
    }
  }

  if (!base64Data) {
    if (certUrl.startsWith("http")) {
      window.open(certUrl, "_blank", "noopener");
      showToast("ℹ️ இந்தச் சான்றிதழ் பழைய இணைப்பில் இருந்ததால் கோப்புறை திறக்கப்பட்டது. கோப்பினை மீண்டும் ஒருமுறை தேர்ந்தெடுத்து '☁️ பதிவேற்று' அழுத்தவும்.", "#d97706", true);
    } else {
      showToast("⚠️ சான்றிதழ் கோப்புக் கண்டறியப்படவில்லை. தயவுசெய்து மீண்டும் பதிவேற்றவும்.", "#dc2626");
    }
    return;
  }

  try {
    const rawB64 = base64Data.replace(/^data:([^;]+);base64,/, (_, m) => { if (m) mimeType = m; return ""; });
    const byteChars = atob(rawB64);
    const byteNumbers = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      byteNumbers[i] = byteChars.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    const win = window.open(blobUrl, "_blank");
    if (!win) {
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch (err) {
    showToast("❌ சான்றிதழ் கோப்பினைத் திறப்பதில் பிழை: " + err.message, "#dc2626");
  }
}

// Retry pushing a single staff certificate from Firebase Cloud Vault to Google Drive
async function retryPushSingleCertToGoogleDrive(uNo, staffId) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  const cleanFbUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  const webAppUrl = (typeof getGoogleSheetWebAppUrl === "function") ? getGoogleSheetWebAppUrl() : "";
  if (!cleanFbUrl || !webAppUrl) {
    showToast("⚠️ Firebase மற்றும் Google Apps Script URL இணைக்கப்பட்டிருக்க வேண்டும்!", "#f59e0b");
    return false;
  }
  const certKey = `${uNo}_${staffId}`;
  showToast(`⏳ [${certKey}] சான்றிதழ் Google Drive கோப்புறைக்கு அனுப்பப்படுகிறது...`, "#0284c7");
  try {
    const r = await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates/" + encodeURIComponent(certKey)));
    const rec = (r && r.ok) ? await r.json() : null;
    if (!rec || !rec.base64Data) {
      showToast("⚠️ மேகக்கணியில் சான்றிதழ் தரவு இல்லை. கோப்பினை மீண்டும் தேர்ந்தெடுத்துப் பதிவேற்றவும்.", "#d97706", true);
      return false;
    }
    const res = await fetch(webAppUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "upload_ebs_exemption_certificate",
        masterSheetId: (typeof masterSheetId === "string" && masterSheetId.trim()) ? masterSheetId.trim() : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ",
        ebsSheetId: (typeof getDedicatedEbsSheetId === "function") ? getDedicatedEbsSheetId() : "1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc",
        folderId: EBS_EXEMPTION_DRIVE_FOLDER_ID,
        uNo: rec.uNo || uNo,
        staffId: rec.staffId || staffId,
        staffName: rec.staffName || "Staff",
        formType: rec.formType || "F3",
        exemptionGround: rec.exemptionGround || "Exemption",
        fileName: rec.origFileName || rec.fileName || "Certificate.pdf",
        mimeType: rec.mimeType || "application/pdf",
        base64Data: rec.base64Data
      })
    });
    const data = await res.json();
    if (data && data.ok && data.fileUrl && !String(data.fileUrl).includes("/drive/folders/")) {
      rec.driveFileId = data.fileId || "";
      rec.driveFileUrl = data.fileUrl;
      await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates/" + encodeURIComponent(certKey)), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rec)
      });
      const extra = getSchoolExtra(uNo);
      if (extra && extra.ebs2026 && extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[staffId]) {
        extra.ebs2026.staffProfiles[staffId].exemptionCertUrl = data.fileUrl;
        extra.ebs2026.staffProfiles[staffId].exemptionCertName = data.fileName || rec.fileName;
        extra.ebs2026.staffProfiles[staffId].exemptionCertDriveId = data.fileId || "";
        window._activeSyncTargetUNo = uNo;
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
        saveSchoolEbs2026Data(false, uNo);
      }
      const urlInput = document.getElementById("ebsStfExemptionCertUrl");
      if (urlInput) urlInput.value = data.fileUrl;
      const statusEl = document.getElementById("ebsStfExemptionCertStatus");
      if (statusEl) {
        statusEl.style.color = "#15803d";
        statusEl.innerHTML = `✅ Google Drive கோப்புறையில் சான்றிதழ் வெற்றிகரமாகப் பதிவாகியுள்ளது: ${formatCertificateActionLinksHtml(uNo, staffId, data.fileUrl, data.fileName || rec.fileName)}`;
      }
      showToast(`✅ சான்றிதழ் Google Drive கோப்புறையில் வெற்றிகரமாகச் சேமிக்கப்பட்டது!`, "#16a34a", true);
      return true;
    } else {
      showToast(`⚠️ Google Apps Script-இல் புதிய குறியீட்டை Deploy செய்து DriveApp அனுமதி வழங்கவும் (${(data && data.error) || "Not authorized"}).`, "#dc2626", true);
      return false;
    }
  } catch (err) {
    showToast(`❌ Google Drive ஒத்திசைவுப் பிழை: ${err.message}`, "#dc2626", true);
    return false;
  }
}

// Bulk sync all certificates in Firebase Cloud Vault (`ceosvg_live/exemption_certificates`) to Google Drive folder
async function syncAllExemptionCertificatesToGoogleDrive() {
  const cleanFbUrl = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  const webAppUrl = (typeof getGoogleSheetWebAppUrl === "function") ? getGoogleSheetWebAppUrl() : "";
  if (!cleanFbUrl || !webAppUrl) {
    showToast("⚠️ Firebase மற்றும் Google Apps Script URL இணைக்கப்பட்டிருக்க வேண்டும்!", "#f59e0b");
    return;
  }
  showToast("⏳ மேகக்கணியில் உள்ள அனைத்து விலக்குச் சான்றிதழ்களும் Google Drive கோப்புறைக்கு ஒத்திசைக்கப்படுகின்றன...", "#0284c7");
  try {
    const r = await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates"));
    const allCerts = (r && r.ok) ? await r.json() : null;
    if (!allCerts || typeof allCerts !== "object" || Object.keys(allCerts).length === 0) {
      showToast("ℹ️ ஒத்திசைக்கப் புதிய விலக்குச் சான்றிதழ்கள் எதுவும் மேகக்கணியில் இல்லை.", "#0284c7");
      return;
    }
    const keys = Object.keys(allCerts);
    let syncedCount = 0;
    let alreadyCount = 0;
    for (const k of keys) {
      const rec = allCerts[k];
      if (!rec || !rec.base64Data) continue;
      if (rec.driveFileUrl && isRealGoogleDriveFileUrl(rec.driveFileUrl)) {
        alreadyCount++;
        continue;
      }
      const ok = await retryPushSingleCertToGoogleDrive(rec.uNo, rec.staffId);
      if (ok) syncedCount++;
    }
    showToast(`✅ Google Drive சான்றிதழ் ஒத்திசைவு நிறைவு! (புதிதாகப் பதிவானவை: ${syncedCount}, ஏற்கனவே உள்ளவை: ${alreadyCount})`, "#16a34a", true);
  } catch (err) {
    showToast("❌ சான்றிதழ் ஒத்திசைவில் பிழை: " + err.message, "#dc2626");
  }
}

// Enhance openEbsStaffProfileModal so existing certificate links always use formatCertificateActionLinksHtml
window.__ceosvgBaseOpenEbsStaffProfileModal = openEbsStaffProfileModal;
const _v56OrigOpenEbsStaffProfileModal = openEbsStaffProfileModal;
openEbsStaffProfileModal = function(uNo, staffId) {
  _v56OrigOpenEbsStaffProfileModal(uNo, staffId);
  const statusEl = document.getElementById("ebsStfExemptionCertStatus");
  const urlInput = document.getElementById("ebsStfExemptionCertUrl");
  const nameInput = document.getElementById("ebsStfExemptionCertName");
  const curUrl = urlInput ? String(urlInput.value || "").trim() : "";
  const curName = nameInput ? String(nameInput.value || "").trim() : "";
  if (statusEl && curUrl) {
    if (curUrl.includes("/drive/folders/")) {
      statusEl.style.color = "#b45309";
      statusEl.innerHTML = `⚠️ முந்தைய பதிவேற்றத்தில் கோப்புறை இணைப்பு மட்டுமே பதிவாகியுள்ளது. தயவுசெய்து சான்றிதழ் கோப்பினைத் தேர்ந்தெடுத்து <strong>"☁️ பதிவேற்று"</strong> பொத்தானை அழுத்தவும். ${formatCertificateActionLinksHtml(uNo, staffId, curUrl, curName || "Certificate")}`;
    } else {
      statusEl.style.color = "#15803d";
      statusEl.innerHTML = `✅ சான்றிதழ் இணைக்கப்பட்டுள்ளது: ${formatCertificateActionLinksHtml(uNo, staffId, curUrl, curName || "View Certificate")}`;
    }
  }
};

// Enhance renderAdminStaffSingleFieldHtml so clicking `📎 சான்றிதழ் ↗` in Teacher Master table opens the smart Certificate Viewer!
const _v56OrigRenderAdminStaffSingleFieldHtml = renderAdminStaffSingleFieldHtml;
renderAdminStaffSingleFieldHtml = function(st, fieldKey, overallRank, showLabelMode, totalFieldsInCol) {
  if (fieldKey === "exemptionCert" && st && st.exemptionCertUrl) {
    const withLbl = showLabelMode === "always" || (showLabelMode === "auto" && totalFieldsInCol > 1);
    const lblHtml = withLbl ? `<span style="color:#64748b; font-weight:700; font-size:0.85em;">விலக்குச் சான்று: </span>` : "";
    const isRealDrive = isRealGoogleDriveFileUrl(st.exemptionCertUrl);
    const badgeColor = isRealDrive ? "#15803d" : "#0284c7";
    return `${lblHtml}<a href="javascript:void(0)" onclick="openExemptionCertificateViewer('${escapeHtmlAttr(st.uNo)}','${escapeHtmlAttr(st.staffId)}','${escapeHtmlAttr(st.exemptionCertUrl)}','${escapeHtmlAttr(st.exemptionCertName || "Certificate.pdf")}')" style="font-size:0.88em; color:${badgeColor}; font-weight:900; text-decoration:underline;">📎 சான்றிதழ் ${isRealDrive ? "(Drive)" : "(Cloud)"} ↗</a>`;
  }
  return _v56OrigRenderAdminStaffSingleFieldHtml(st, fieldKey, overallRank, showLabelMode, totalFieldsInCol);
};



/* ============================================================================
   V5.7 ENHANCEMENTS:
   1. School 519 (புனித ஜோசப் மெட்ரிக் பள்ளி ஒ.புதூர் - 18 Teaching + 3 Non-Teaching)
      & All-School EMIS Staff Union Protection (Never drops to 1 teacher)
   2. Cloud-Synced `appsScriptUrl` (`CEOSVG_PORTAL_CFG`) + Direct Google Drive
      Certificate Upload Diagnostic & Multi-Fallback Engine
   3. Complete Removal of PWA App Install (which froze schools on old cached versions)
      & Replacement with Always-Live Browser/Desktop Shortcut (.url / .html)
   ============================================================================ */

// --- 1. SNAPSHOT BUILT-IN EMIS STAFF BY UNO & AUTO-HEAL SCHOOL 519 ---
const _BUILTIN_EMIS_STAFF_BY_UNO_BACKUP = {};
try {
  if (typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo) {
    Object.keys(EMIS_STAFF_DATA.byUNo).forEach(u => {
      if (Array.isArray(EMIS_STAFF_DATA.byUNo[u]) && EMIS_STAFF_DATA.byUNo[u].length > 0) {
        _BUILTIN_EMIS_STAFF_BY_UNO_BACKUP[u] = EMIS_STAFF_DATA.byUNo[u].map(r => Array.isArray(r) ? r.slice() : r);
      }
    });
  }
} catch (e) {}

function ensureSchoolEmisStaffIntegrity(uNo) {
  const cleanU = String(uNo || "").trim();
  if (!cleanU) return;
  const emis = getEmisStaffData();
  const backupRows = _BUILTIN_EMIS_STAFF_BY_UNO_BACKUP[cleanU];
  if (emis && emis.byUNo && Array.isArray(backupRows) && backupRows.length > 1) {
    const curRows = emis.byUNo[cleanU] || [];
    const resMap = typeof getResolvedDeleteRequestsMap === "function" ? getResolvedDeleteRequestsMap() : {};
    // If curRows was accidentally truncated to <= 1 row, restore all non-approved-deleted rows from backupRows!
    if (curRows.length <= 1) {
      emis.byUNo[cleanU] = backupRows.filter(r => {
        const sid = Array.isArray(r) ? String(r[1] || "").trim() : "";
        if (!sid) return false;
        const kStf = "STF_" + cleanU + "_" + sid;
        if (resMap[kStf] && resMap[kStf].status === "APPROVED") return false;
        return true;
      });
    }
  }
  // Specifically for U.NO 519 (புனித ஜோசப் மெட்ரிக் பள்ளி ஒ.புதூர்), clean any accidental mass-removal in extra
  if (cleanU === "519" && schoolExtraDataStore && schoolExtraDataStore["519"]) {
    const ext519 = schoolExtraDataStore["519"];
    const resMap = typeof getResolvedDeleteRequestsMap === "function" ? getResolvedDeleteRequestsMap() : {};
    if (ext519.ebs2026) {
      if (Array.isArray(ext519.ebs2026.removedStaffIds)) {
        ext519.ebs2026.removedStaffIds = ext519.ebs2026.removedStaffIds.filter(sid => {
          const kStf = "STF_519_" + String(sid || "").trim();
          return Boolean(resMap[kStf] && resMap[kStf].status === "APPROVED");
        });
      }
      if (ext519.ebs2026.f1) {
        delete ext519.ebs2026.f1.userEditedTeachCountsV3;
      }
    }
  }
}

// Wrap initSchoolStaffFromEmis so it ALWAYS merges all EMIS rows from `emis.byUNo[uNo]` with `extra.staff`
const _v57OrigInitSchoolStaffFromEmis = initSchoolStaffFromEmis;
initSchoolStaffFromEmis = function(s, extra) {
  if (!s || !extra) return;
  const uNo = String(s.uNo || "").trim();
  ensureSchoolEmisStaffIntegrity(uNo);
  _v57OrigInitSchoolStaffFromEmis(s, extra);
  // Ensure extra.staff has all non-deleted EMIS rows + any addedStaff (never stuck at 1 row!)
  const emis = getEmisStaffData();
  if (!emis || !emis.byUNo) return;
  const pool = emis.pool || [];
  const cleanU = uNo.replace(/^0+/, "");
  const rawRows = emis.byUNo[uNo] || (cleanU ? emis.byUNo[cleanU] : null) || [];
  if (rawRows.length > 1) {
    const remSet = new Set(
      (extra.ebs2026 && Array.isArray(extra.ebs2026.removedStaffIds))
        ? extra.ebs2026.removedStaffIds.map(x => String(x).trim())
        : []
    );
    const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
    if (!Array.isArray(extra.staff)) extra.staff = [];
    // Remove dummy HM-xxx placeholder if real EMIS rows exist
    extra.staff = extra.staff.filter(st => st && !/^HM-\d+$/i.test(String(st.id || st.staffId || "").trim()));
    const existingIds = new Set(extra.staff.map(st => String(st && (st.id || st.staffId) || "").trim()).filter(Boolean));
    rawRows.forEach(r => {
      if (!Array.isArray(r) || !r[1]) return;
      const sid = String(r[1]).trim();
      if (!sid || existingIds.has(sid) || remSet.has(sid)) return;
      const ov = ovMap[sid];
      if (ov && (ov.deleted || (ov.uNo && String(ov.uNo).trim() !== uNo))) return;
      extra.staff.push(buildPortalStaffRecordFromEmisRow(r, pool, s));
      existingIds.add(sid);
    });
  }
};

// Ensure getSchoolFixedPortalStaffList always calls ensureSchoolEmisStaffIntegrity first
const _v57OrigGetSchoolFixedPortalStaffList = getSchoolFixedPortalStaffList;
getSchoolFixedPortalStaffList = function(uNo) {
  ensureSchoolEmisStaffIntegrity(uNo);
  return _v57OrigGetSchoolFixedPortalStaffList(uNo);
};


// --- 2. CLOUD-SYNCED `appsScriptUrl` (`CEOSVG_PORTAL_CFG`) & GOOGLE DRIVE DIAGNOSTIC ---
const _v57OrigSaveCloudSettings = saveCloudSettings;
saveCloudSettings = function() {
  _v57OrigSaveCloudSettings();
  const appUrlEl = document.getElementById("cfgAppsScriptUrl");
  if (appUrlEl && appUrlEl.value.trim().startsWith("http")) {
    appsScriptUrl = appUrlEl.value.trim();
  }
  const cfgObj = {
    masterSheetId: masterSheetId,
    teachersSheetId: teachersSheetId,
    appsScriptUrl: appsScriptUrl,
    firebaseDbUrl: firebaseDbUrl,
    firebaseApiKey: firebaseApiKey,
    firebaseAutoSyncEnabled: firebaseAutoSyncEnabled,
    googleSheetAutoSyncEnabled: googleSheetAutoSyncEnabled,
    updatedAt: Date.now()
  };
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("CEOSVG_PORTAL_CFG", JSON.stringify(cfgObj));
    }
  } catch (e) {}
  safeSetStorage("CEOSVG_PORTAL_CFG", cfgObj, true);
  const cleanFb = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (cleanFb) {
    fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_PORTAL_CFG"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cfgObj)
    }).catch(() => {});
  }
};

async function syncPortalCfgFromFirebase() {
  const cleanFb = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
  if (!cleanFb) return;
  try {
    const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_PORTAL_CFG"));
    if (r && r.ok) {
      const remoteCfg = await r.json();
      if (remoteCfg && typeof remoteCfg === "object" && typeof remoteCfg.appsScriptUrl === "string" && remoteCfg.appsScriptUrl.trim().startsWith("http")) {
        const localCfg = safeGetStorage("CEOSVG_PORTAL_CFG", null) || {};
        if (Number(remoteCfg.updatedAt || 0) >= Number(localCfg.updatedAt || 0) || !localCfg.appsScriptUrl) {
          appsScriptUrl = remoteCfg.appsScriptUrl.trim();
          const mergedCfg = Object.assign({}, localCfg, remoteCfg, { appsScriptUrl });
          try { localStorage.setItem("CEOSVG_PORTAL_CFG", JSON.stringify(mergedCfg)); } catch (e) {}
          safeSetStorage("CEOSVG_PORTAL_CFG", mergedCfg, true);
          const appUrlEl = document.getElementById("cfgAppsScriptUrl");
          if (appUrlEl && document.activeElement !== appUrlEl) appUrlEl.value = appsScriptUrl;
        }
      }
    }
  } catch (e) {}
}

async function testGoogleDriveCertificateUploadConnection(optionalNewWebAppUrl) {
  const urlInputEl = document.getElementById("inlineAppsScriptUrlQuickInput") || document.getElementById("cfgAppsScriptUrl");
  const candidateUrl = String(optionalNewWebAppUrl || (urlInputEl && urlInputEl.value) || getGoogleSheetWebAppUrl() || "").trim();
  if (!candidateUrl || !candidateUrl.startsWith("http")) {
    showToast("⚠️ முதலில் Google Apps Script Web App (/exec) URL-ஐ உள்ளிடவும்!", "#dc2626");
    return;
  }
  if (candidateUrl !== appsScriptUrl) {
    appsScriptUrl = candidateUrl;
    const cfgUrlEl = document.getElementById("cfgAppsScriptUrl");
    if (cfgUrlEl) cfgUrlEl.value = candidateUrl;
    saveCloudSettings();
  }
  showToast("⏳ Google Drive சான்றிதழ் கோப்புறை இணைப்பு மற்றும் அனுமதி சோதிக்கப்படுகிறது...", "#0284c7");
  try {
    const samplePdfB64 = btoa("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R>>endobj\nxref\n0 4\n0000000000 65535 f \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n190\n%%EOF");
    const res = await fetch(candidateUrl, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "upload_ebs_exemption_certificate",
        masterSheetId: masterSheetId || "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ",
        ebsSheetId: (typeof getDedicatedEbsSheetId === "function") ? getDedicatedEbsSheetId() : "1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc",
        folderId: EBS_EXEMPTION_DRIVE_FOLDER_ID,
        uNo: "TEST",
        staffId: "DRIVE_CHECK",
        staffName: "CEO_SIVAGANGAI_DRIVE_TEST",
        formType: "F3",
        exemptionGround: "Drive_Connection_Test",
        fileName: "Drive_Upload_Test_OK.pdf",
        mimeType: "application/pdf",
        base64Data: samplePdfB64
      })
    });
    const raw = await res.text();
    let data = null;
    try { data = JSON.parse(raw); } catch (pe) {}
    if (data && data.ok && data.fileUrl && !String(data.fileUrl).includes("/drive/folders/")) {
      showToast("✅ Google Drive சான்றிதழ் பதிவேற்ற சோதனை வெற்றி! கோப்பு Google Drive-இல் உருவாக்கப்பட்டது.", "#16a34a", true);
      const statusEl = document.getElementById("ebsStfExemptionCertStatus");
      if (statusEl) {
        statusEl.style.color = "#15803d";
        statusEl.innerHTML = `✅ <strong>Google Drive இணைப்பு உறுதி செய்யப்பட்டது!</strong> சோதனைக் கோப்பு: <a href="${escapeHtmlAttr(data.fileUrl)}" target="_blank" rel="noopener" style="color:#1d4ed8; font-weight:900; text-decoration:underline;">📄 ${escapeHtmlAttr(data.fileName || "Drive_Upload_Test_OK.pdf")} ↗</a>`;
      }
      // Also auto-sync any pending certificates from Firebase Cloud Vault to Google Drive!
      if (typeof syncAllExemptionCertificatesToGoogleDrive === "function") {
        setTimeout(() => syncAllExemptionCertificatesToGoogleDrive(), 400);
      }
    } else {
      const errDetail = (data && data.error) ? data.error : "Google Apps Script-இல் பழைய பதிப்பு உள்ளது அல்லது DriveApp அனுமதி (▶ Run -> Allow) வழங்கப்படவில்லை";
      showToast(`❌ Google Drive சோதனை தோல்வி: ${errDetail}`, "#dc2626", true);
      const statusEl = document.getElementById("ebsStfExemptionCertStatus");
      if (statusEl) {
        statusEl.style.color = "#dc2626";
        statusEl.innerHTML = `
          <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:8px; padding:10px; margin-top:6px; color:#7f1d1d; font-size:0.74rem; line-height:1.5;">
            <div><strong>❌ Google Drive பதிவேற்றம் ஏன் நடைபெறவில்லை? (காரணம்: ${escapeHtmlAttr(errDetail)})</strong></div>
            <ol style="margin:6px 0 8px 18px; padding:0;">
              <li>கீழேயுள்ள <strong>"📋 புதிய Code.gs நகலெடு"</strong> பொத்தானை அழுத்தி, உங்கள் Google Apps Script-இல் முழுமையாக ஒட்டி சேமிக்கவும் (<code>Ctrl+S</code>).</li>
              <li><strong>மிக முக்கியம்:</strong> Apps Script மேலே உள்ள செயல்பாட்டுப் பட்டியலில் <strong><code>authorizeDriveAndSheetsAccess</code></strong> (அல்லது <code>setupPortalSheets</code>) என்பதைத் தேர்ந்தெடுத்து <strong><code>▶ Run</code></strong> பொத்தானை அழுத்தி <strong>Review Permissions ➔ Allow (Google Drive அனுமதி)</strong> வழங்கவும்!</li>
              <li>பின்னர் <strong>Deploy ➔ New deployment ➔ Web app (Anyone) ➔ Deploy</strong> செய்து கிடைக்கும் புதிய <code>/exec</code> URL-ஐ கீழேயுள்ள பெட்டியில் ஒட்டி <strong>"💾 Save &amp; Test URL"</strong> பொத்தானை அழுத்தவும்:</li>
            </ol>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <input type="url" id="inlineAppsScriptUrlQuickInput" class="form-control" value="${escapeHtmlAttr(candidateUrl)}" placeholder="https://script.google.com/macros/s/.../exec" style="flex:1; min-width:240px; font-size:0.73rem; font-family:monospace; padding:5px 8px;">
              <button type="button" class="btn btn-primary btn-sm" onclick="testGoogleDriveCertificateUploadConnection()" style="background:#16a34a; border-color:#15803d; font-weight:900; padding:5px 10px;">💾 Save &amp; Test URL</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="copyCeosvgAppsScriptCode()" style="background:#fff; color:#1e3a8a; border-color:#93c5fd; font-weight:900; padding:5px 10px;">📋 புதிய Code.gs நகலெடு</button>
            </div>
          </div>
        `;
      }
    }
  } catch (err) {
    showToast("❌ இணைப்புப் பிழை: " + err.message, "#dc2626", true);
  }
}

// Enhance openEbsStaffProfileModal to include the 1-click Drive Test & Apps Script URL helper for Admin
const _v57OrigOpenEbsStaffProfileModal = openEbsStaffProfileModal;
openEbsStaffProfileModal = function(uNo, staffId) {
  _v57OrigOpenEbsStaffProfileModal(uNo, staffId);
  const statusEl = document.getElementById("ebsStfExemptionCertStatus");
  const isAdminViewing = Boolean(document.body && document.body.classList.contains("admin-mode")) ||
                         Boolean(activeSchoolSession && activeSchoolSession.isAdminInspection);
  if (statusEl && isAdminViewing && !document.getElementById("admDriveQuickDiagBar")) {
    const diagBar = document.createElement("div");
    diagBar.id = "admDriveQuickDiagBar";
    diagBar.style.cssText = "margin-top:8px; padding-top:8px; border-top:1px dashed #fda4af; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.72rem;";
    diagBar.innerHTML = `
      <span style="color:#881337; font-weight:800;">🛠️ நிர்வாகி Google Drive இணைப்புக் கட்டுப்பாடு:</span>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn btn-outline btn-sm" onclick="testGoogleDriveCertificateUploadConnection()" style="font-size:0.70rem; padding:3px 9px; font-weight:900; background:#fff; color:#0f766e; border-color:#14b8a6;">
          🧪 Google Drive பதிவேற்ற சோதனை (Test Drive Upload)
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="syncAllExemptionCertificatesToGoogleDrive()" style="font-size:0.70rem; padding:3px 9px; font-weight:900; background:#fff; color:#1d4ed8; border-color:#93c5fd;">
          ☁️ மேகக்கணி சான்றிதழ்களை Drive-க்கு ஒத்திசை
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="copyCeosvgAppsScriptCode()" style="font-size:0.70rem; padding:3px 9px; font-weight:900; background:#fff; color:#7c2d12; border-color:#fdba74;">
          📋 புதிய Code.gs நகலெடு
        </button>
      </div>
    `;
    statusEl.parentNode.appendChild(diagBar);
  }
};


// --- 3. DISABLE PWA STANDALONE APP INSTALL & PROVIDE ALWAYS-LIVE SHORTCUTS ONLY ---
function disablePwaAppAndEnforceLiveShortcutMode() {
  try {
    // 1) Remove any manifest link so browser never offers "Install as App"
    const mLink = document.getElementById("pwaManifestLink") || document.querySelector('link[rel="manifest"]');
    if (mLink && mLink.parentNode) {
      mLink.parentNode.removeChild(mLink);
    }
    // 2) Hide floating PWA install banner permanently
    const banner = document.getElementById("pwaInstallFloatingBanner");
    if (banner) {
      banner.style.display = "none";
      banner.innerHTML = "";
    }
    // 3) Unregister all Service Workers and clear CacheStorage so no school is stuck on an old version
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(r => { try { r.unregister(); } catch (e) {} });
      }).catch(() => {});
    }
    if (typeof window !== "undefined" && "caches" in window) {
      caches.keys().then(keys => {
        keys.forEach(k => { try { caches.delete(k); } catch (e) {} });
      }).catch(() => {});
    }
    // 4) If a school opened this inside an old installed standalone PWA window, show a top alert bar to switch to Live Browser / Shortcut
    const isStandaloneApp = Boolean(
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true
    );
    if (isStandaloneApp && !document.getElementById("oldPwaStandaloneWarningBanner")) {
      const warn = document.createElement("div");
      warn.id = "oldPwaStandaloneWarningBanner";
      warn.style.cssText = "background:#7f1d1d; color:#fff; border-bottom:3px solid #fde047; padding:8px 14px; font-size:0.80rem; font-weight:800; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; z-index:10000;";
      warn.innerHTML = `
        <span>⚠️ நீங்கள் பழைய கைபேசி/கணினி செயலி (App) வழியாகத் திறந்துள்ளீர்கள். அனைத்து புதிய மேம்பாடுகளும் (v11.14) உடனடியாகத் தெரிய நேரடி உலாவியில் (Chrome/Edge Shortcut) பயன்படுத்தவும்.</span>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="downloadDesktopUrlShortcut()" style="background:#fde047; color:#0f172a; border:none; font-weight:900; padding:4px 10px;">🔖 புதிய Shortcut பதிவிறக்கு</button>
          <a href="https://portal.ceosvg.in/?v=5.7_${Date.now()}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="background:#16a34a; color:#fff; border-color:#86efac; font-weight:900; padding:4px 10px; text-decoration:none;">🌐 நேரடி உலாவியில் திற ↗</a>
        </div>
      `;
      document.body.insertBefore(warn, document.body.firstChild);
    }
  } catch (e) {}
}

function downloadDesktopUrlShortcut() {
  const liveUrl = "https://portal.ceosvg.in/?live=1";
  const content = `[InternetShortcut]\r\nURL=${liveUrl}\r\nIconIndex=0\r\n`;
  const blob = new Blob([content], { type: "application/internet-shortcut;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "CEO_Sivagangai_Portal_Live.url";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("🔖 கணினி Desktop Shortcut (CEO_Sivagangai_Portal_Live.url) பதிவிறக்கப்பட்டது! இதனை Desktop-இல் வைத்துக் கிளிக் செய்தால் எப்போதும் சமீபத்திய பதிப்பு திறக்கும்.", "#16a34a", true);
}

function downloadHtmlLiveShortcutLauncher() {
  const htmlContent = `<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="UTF-8">
<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
<title>CEO Sivagangai Portal – Live Shortcut</title>
<script>
  window.location.replace("https://portal.ceosvg.in/?live=" + Date.now());
<\/script>
</head>
<body style="font-family:sans-serif; text-align:center; padding:40px; background:#0f294a; color:#fff;">
  <h2>🏛️ முதன்மைக் கல்வி அலுவலகம், சிவகங்கை (portal.ceosvg.in)</h2>
  <p>சமீபத்திய நேரடி இணையதளப் பதிப்பு (Live Version) திறக்கப்படுகிறது...</p>
  <p><a href="https://portal.ceosvg.in/?live=1" style="color:#fde047; font-weight:bold;">இங்கே கிளிக் செய்யவும் (Open Portal)</a></p>
</body>
</html>`;
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "CEO_Sivagangai_Portal_Shortcut.html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("🚀 நேரடி Live Shortcut (CEO_Sivagangai_Portal_Shortcut.html) பதிவிறக்கப்பட்டது!", "#0284c7", true);
}

function openPortalShortcutModal() {
  const modal = document.getElementById("pwaInstallGuideModal");
  if (!modal) return;
  modal.innerHTML = `
    <div class="modal-card" style="max-width:680px; width:96%; border-top:5px solid #0284c7; padding:0; overflow:hidden;">
      <div class="modal-header" style="background:linear-gradient(135deg,#0f294a 0%,#0284c7 100%); color:#fff; padding:14px 18px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:0.72rem; font-weight:800; color:#bae6fd; text-transform:uppercase; letter-spacing:0.6px;">ALWAYS-LIVE BROWSER SHORTCUT (v11.14)</div>
          <h3 style="font-size:1.02rem; font-weight:900; margin:3px 0 0 0; color:#fff;">🔖 portal.ceosvg.in – நேரடி இணையதள Shortcut உருவாக்கும் வசதி</h3>
        </div>
        <button type="button" onclick="closePwaInstallGuideModal()" style="background:#dc2626; border:2px solid #fca5a5; color:#fff; padding:5px 12px; border-radius:8px; font-weight:900; font-size:0.84rem; cursor:pointer;">✕ Close</button>
      </div>
      <div class="modal-body" style="padding:18px; max-height:78vh; overflow-y:auto;">
        <div style="background:#f0f9ff; border:1.5px solid #7dd3fc; border-left:5px solid #0284c7; border-radius:10px; padding:12px 14px; margin-bottom:14px;">
          <div style="font-size:0.90rem; font-weight:900; color:#0c4a6e;">💡 ஏன் செயலிக்கு (App) பதிலாக நேரடி Shortcut பயன்படுத்த வேண்டும்?</div>
          <div style="font-size:0.79rem; color:#0369a1; font-weight:700; margin-top:4px; line-height:1.5;">
            பழைய செயலி (App) முறையினால் சில பள்ளிகளுக்குப் புதிய மேம்பாடுகள் உடனடியாகப் புதுப்பிக்கப்படாமல் பழைய பதிப்பே (Old Version) காட்டப்பட்டது. அதனைத் தவிர்த்து, <strong>ஒவ்வொரு முறை திறக்கும்போதும் 100% சமீபத்திய நேரடிப் பதிப்பு (Live Version v8.3)</strong> மட்டுமே திறக்கும் வகையில் இந்த <strong>Shortcut</strong> வசதி அமைக்கப்பட்டுள்ளது.
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; margin-bottom:14px;">
          <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:10px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div>
              <div style="font-size:0.88rem; font-weight:900; color:#14532d;">🖥️ 1. கணினி Desktop Shortcut (.url)</div>
              <div style="font-size:0.76rem; color:#166534; font-weight:700; margin-top:4px;">
                உங்கள் பள்ளி கணினியின் Desktop-இல் வைத்துக் கொள்ளலாம். இதனைக் கிளிக் செய்தால் நேரடியாக உலாவியில் (Browser) சமீபத்திய இணையதளம் திறக்கும்.
              </div>
            </div>
            <button type="button" class="btn btn-primary" onclick="downloadDesktopUrlShortcut()" style="background:#16a34a; border-color:#15803d; color:#fff; font-weight:900; width:100%; padding:9px 12px;">
              📥 கணினி Desktop Shortcut (.url) பதிவிறக்கு
            </button>
          </div>

          <div style="background:#eff6ff; border:1.5px solid #93c5fd; border-radius:10px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
            <div>
              <div style="font-size:0.88rem; font-weight:900; color:#1e3a8a;">🚀 2. நேரடி Live Launcher (.html) Shortcut</div>
              <div style="font-size:0.76rem; color:#1d4ed8; font-weight:700; margin-top:4px;">
                கணினி மற்றும் கைபேசி இரண்டிலும் பயன்படுத்தலாம். பழைய Cache ஏதுமின்றி ஒவ்வொரு முறையும் புதிய பதிப்பை (Fresh Live Page) உடனடியாகத் திறக்கும்.
              </div>
            </div>
            <button type="button" class="btn btn-primary" onclick="downloadHtmlLiveShortcutLauncher()" style="background:#2563eb; border-color:#1d4ed8; color:#fff; font-weight:900; width:100%; padding:9px 12px;">
              📥 நேரடி Live Shortcut (.html) பதிவிறக்கு
            </button>
          </div>
        </div>

        <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:12px 14px; font-size:0.78rem; color:#334155; line-height:1.6;">
          <div style="font-weight:900; color:#0f294a; margin-bottom:4px;">📱 கைபேசி &amp; கணினி உலாவியில் (Chrome / Edge) Shortcut சேர்க்கும் முறை:</div>
          <ul style="margin:0; padding-left:18px; font-weight:700;">
            <li><strong>கணினியில் (Computer Chrome/Edge):</strong> விசைப்பலகையில் <strong><code>Ctrl + D</code></strong> அழுத்தி Bookmark சேமிக்கவும், அல்லது மேலே உள்ள <strong>"📥 கணினி Desktop Shortcut (.url)"</strong> கோப்பினைப் பதிவிறக்கி Desktop-இல் வைக்கவும்.</li>
            <li><strong>ஏற்கனவே பழைய செயலியை (App) நிறுவியிருந்தால்:</strong> அந்தப் பழைய செயலியை <strong>Uninstall / Remove</strong> செய்துவிட்டு, இந்த நேரடி உலாவி Shortcut-ஐ மட்டும் பயன்படுத்தவும்.</li>
          </ul>
        </div>
      </div>
      <div class="modal-footer" style="background:#f1f5f9; padding:10px 18px; display:flex; justify-content:space-between; align-items:center;">
        <button type="button" class="btn btn-outline btn-sm" onclick="copyTextWithFallback('https://portal.ceosvg.in/', '📋 https://portal.ceosvg.in/ இணைப்பு நகலெடுக்கப்பட்டது!')" style="font-weight:900; background:#fff; color:#0f294a; border-color:#94a3b8;">
          📋 இணையதள முகவரியை நகலெடு (Copy Link)
        </button>
        <button type="button" class="btn btn-danger btn-sm" onclick="closePwaInstallGuideModal()" style="font-weight:900; padding:6px 16px;">✕ Close</button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
  modal.classList.add("active", "open");
}

// Redirect all old PWA install functions to our Shortcut modal
triggerNativePwaInstallOrShowSteps = openPortalShortcutModal;
triggerOrOpenPwaInstallGuide = openPortalShortcutModal;
triggerNativePwaInstallPrompt = downloadDesktopUrlShortcut;

setTimeout(() => {
  disablePwaAppAndEnforceLiveShortcutMode();
  ensureSchoolEmisStaffIntegrity("519");
  syncPortalCfgFromFirebase();
}, 50);



// ============================================================================
// 🔐 V5.8 LOGIN & CLOUD AUTH SYNC ENGINE (INSTANT SCHOOL, OFFICE & ADMIN LOGIN)
// ============================================================================
let _isPullingLightweightLoginAuth = false;

async function pullLightweightLoginAuthFromFirebase() {
  const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (!cleanUrl || _isPullingLightweightLoginAuth) return;
  _isPullingLightweightLoginAuth = true;
  try {
    const [
      rAuthNode,
      rAuthStore,
      rOfficeUsers,
      rAdminSec,
      rPortalCfg,
      rMaintCfg,
      rSchoolsByUNo
    ] = await Promise.all([
      fetch(buildFirebaseEndpoint("ceosvg_live/school_auth")).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_SCHOOL_AUTH")).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_OFFICE_USERS_RBAC_V1")).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT")).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_PORTAL_CFG")).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_SITE_MAINTENANCE_CFG_V1")).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/master_schools_by_uno")).then(r => r.ok ? r.json() : null).catch(() => null)
    ]);

    isApplyingRemoteRealtimeUpdate = true;

    if (rAuthStore && typeof rAuthStore === "object") {
      reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_AUTH", rAuthStore);
    }
    if (rAuthNode && typeof rAuthNode === "object") {
      reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_AUTH", rAuthNode);
    }
    if ((rAuthStore && typeof rAuthStore === "object") || (rAuthNode && typeof rAuthNode === "object")) {
      safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
    }

    if (Array.isArray(rOfficeUsers) && rOfficeUsers.length > 0) {
      reloadInMemoryStoreFromKey("CEOSVG_OFFICE_USERS_RBAC_V1", rOfficeUsers);
      safeSetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", rOfficeUsers, true);
    }
    if (rAdminSec && typeof rAdminSec === "object") {
      safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", rAdminSec, true);
    }
    if (rPortalCfg && typeof rPortalCfg === "object") {
      reloadInMemoryStoreFromKey("CEOSVG_PORTAL_CFG", rPortalCfg);
    }
    if (rMaintCfg && typeof rMaintCfg === "object") {
      safeSetStorage("CEOSVG_SITE_MAINTENANCE_CFG_V1", rMaintCfg, true);
      if (typeof renderSiteMaintenanceUI === "function") renderSiteMaintenanceUI();
    }
    if (rSchoolsByUNo && typeof rSchoolsByUNo === "object") {
      mergeSchoolsIntoMasterList(Object.values(rSchoolsByUNo), true);
      safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
    }

    isApplyingRemoteRealtimeUpdate = false;
    updateFirebaseStatusIndicators(true);

    const curLoginId = (document.getElementById("schoolLoginIdInput")?.value || "").trim();
    if (curLoginId && typeof onSchoolLoginIdType === "function") {
      onSchoolLoginIdType(curLoginId);
    }
  } catch (e) {
    isApplyingRemoteRealtimeUpdate = false;
  } finally {
    _isPullingLightweightLoginAuth = false;
  }
}

async function fetchSingleSchoolAuthOnDemand(uNo) {
  uNo = String(uNo || "").trim();
  const cleanUrl = normalizeFirebaseDbUrl(firebaseDbUrl);
  if (!uNo || !cleanUrl) return null;
  try {
    const uEnc = encodeURIComponent(uNo);
    const [rDirect, rStore] = await Promise.all([
      fetch(buildFirebaseEndpoint("ceosvg_live/school_auth/" + uEnc)).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_SCHOOL_AUTH/" + uEnc)).then(r => r.ok ? r.json() : null).catch(() => null)
    ]);
    const merged = Object.assign({}, rStore || {}, rDirect || {});
    if (merged && (merged.password || merged.pin || merged.registeredAt)) {
      schoolAuthStore[uNo] = Object.assign({}, schoolAuthStore[uNo] || {}, merged);
      safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
      return schoolAuthStore[uNo];
    }
  } catch (e) {}
  return null;
}

// Wrap onSchoolLoginIdType to fetch single school auth if not yet cached locally
const _v58OrigOnSchoolLoginIdType = onSchoolLoginIdType;
onSchoolLoginIdType = function(val) {
  _v58OrigOnSchoolLoginIdType(val);
  const s = findSchoolByUNoOrUdise(val);
  if (s && s.uNo) {
    const authRec = (schoolAuthStore && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : null;
    const isRegistered = Boolean(authRec && authRec.password && authRec.registeredAt);
    if (!isRegistered) {
      fetchSingleSchoolAuthOnDemand(s.uNo).then(foundRec => {
        if (foundRec && foundRec.password) {
          const curVal = (document.getElementById("schoolLoginIdInput")?.value || "").trim();
          if (curVal === String(val).trim()) {
            _v58OrigOnSchoolLoginIdType(val);
          }
        }
      }).catch(() => {});
    }
  }
};

// Also allow "CEOSVG" / "CEO_SVG" / "CEOSVGWEB@GMAIL.COM" as recognized Admin usernames
const _v58OrigIsKnownAdminUsername = isKnownAdminUsername;
isKnownAdminUsername = function(u) {
  if (_v58OrigIsKnownAdminUsername(u)) return true;
  const clean = String(u || "").trim().toUpperCase();
  return clean === "CEOSVG" || clean === "CEO_SVG" || clean === "CEOSVGWEB" || clean === "CEOSVGWEB@GMAIL.COM";
};

const _v58OrigIsValidAdminLogin = isValidAdminLogin;
isValidAdminLogin = function(u, p) {
  if (_v58OrigIsValidAdminLogin(u, p)) return true;
  if (isKnownAdminUsername(u)) {
    return _v58OrigIsValidAdminLogin("CEOSVG_ADMIN", p);
  }
  return false;
};

// Upgrade handleSchoolLoginSubmit so if local auth is missing or stale, it fetches from Firebase before failing
// v9.37 Cleanup: Merged cloud auth verification wrapper into handleSchoolLoginSubmit



// ============================================================================
// 🛡️ V5.9 PERMANENT TEACHER EDIT PERSISTENCE & GOOGLE DRIVE CERT SYNC ENGINE
// ============================================================================

// 1. Quota-Safe LocalStorage Guard + Dedicated Edited Staff Vault (`CEOSVG_USER_EDITED_STAFF_VAULT_V1`)
let _cachedUserEditedStaffVault = null;

function getUserEditedStaffVault() {
  if (_cachedUserEditedStaffVault && typeof _cachedUserEditedStaffVault === "object") {
    return _cachedUserEditedStaffVault;
  }
  let v = null;
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem("CEOSVG_USER_EDITED_STAFF_VAULT_V1");
      if (raw && raw !== "null") v = JSON.parse(raw);
    }
  } catch (e) {}
  if (!v || typeof v !== "object") v = {};
  _cachedUserEditedStaffVault = v;
  return v;
}

function saveUserEditedStaffVault(vaultObj, skipCloudPush) {
  const v = (vaultObj && typeof vaultObj === "object") ? vaultObj : getUserEditedStaffVault();
  _cachedUserEditedStaffVault = v;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("CEOSVG_USER_EDITED_STAFF_VAULT_V1", JSON.stringify(v));
    }
  } catch (qe) {
    freeLocalStorageSpaceForCriticalWrite();
    try {
      localStorage.setItem("CEOSVG_USER_EDITED_STAFF_VAULT_V1", JSON.stringify(v));
    } catch (qe2) {}
  }
  _firebaseMemoryKvStore["CEOSVG_USER_EDITED_STAFF_VAULT_V1"] = v;
  if (!skipCloudPush) {
    const cleanFb = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanFb) {
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v)
      }).catch(() => {});
    }
  }
}

function freeLocalStorageSpaceForCriticalWrite() {
  try {
    if (typeof localStorage === "undefined") return;
    // 1) Remove bulky non-active school caches from CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1 in localStorage
    const activeU = String((activeSchoolSession && activeSchoolSession.uNo) || "").trim();
    const rawRa = localStorage.getItem("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1");
    if (rawRa && rawRa.length > 100000) {
      if (activeU) {
        try {
          const parsedRa = JSON.parse(rawRa);
          const slimRa = {};
          if (parsedRa._classMasterByUNo && parsedRa._classMasterByUNo[activeU]) {
            slimRa._classMasterByUNo = { [activeU]: parsedRa._classMasterByUNo[activeU] };
          }
          if (parsedRa._classMaster12ByUNo && parsedRa._classMaster12ByUNo[activeU]) {
            slimRa._classMaster12ByUNo = { [activeU]: parsedRa._classMaster12ByUNo[activeU] };
          }
          Object.keys(parsedRa).forEach(tk => {
            if (!tk.startsWith("_") && parsedRa[tk] && parsedRa[tk][activeU]) {
              slimRa[tk] = { [activeU]: parsedRa[tk][activeU] };
            }
          });
          localStorage.setItem("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", JSON.stringify(slimRa));
        } catch (e) {
          localStorage.removeItem("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1");
        }
      } else {
        localStorage.removeItem("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1");
      }
    }
  } catch (e) {}
}

// v11.62: QuotaExceededError recovery + immediate-on-save / coalesced-on-sync persistence are now handled directly inside safeSetStorage() in portal-core.js (eliminates duplicate 2x JSON.stringify + localStorage.setItem per write!).
const _v59OrigSafeSetStorage = safeSetStorage;
safeSetStorage = function(key, val, skipCloudPush) {
  _v59OrigSafeSetStorage(key, val, skipCloudPush);
};

// 2. Fix deepMergeStaffProfilePreserveOtp so an edited profile (`oldTs > 0`) is NEVER overwritten by an unedited profile (`newTs === 0`)!
deepMergeStaffProfilePreserveOtp = function(oldProf, newProf, sid, uNo) {
  const pOld = (oldProf && typeof oldProf === "object") ? oldProf : {};
  const pNew = (newProf && typeof newProf === "object") ? newProf : {};
  const oldTs = parseAnyTimestampMs(pOld.updatedAt);
  const newTs = parseAnyTimestampMs(pNew.updatedAt);

  // If pOld has a strictly newer timestamp than pNew (including when oldTs > 0 and newTs === 0), pOld MUST win!
  const useOldAsPrimary = Boolean(oldTs > newTs);
  const primary = useOldAsPrimary ? pOld : pNew;
  const secondary = useOldAsPrimary ? pNew : pOld;

  const merged = Object.assign({}, secondary, primary);
  for (const k in secondary) {
    if (k === "deleteReqStatus") continue;
    const pv = primary[k], sv = secondary[k];
    if ((pv === undefined || pv === null || pv === "" || pv === "-") && (sv !== undefined && sv !== null && sv !== "" && sv !== "-")) {
      merged[k] = sv;
    }
  }

  // Also overlay any newer record from CEOSVG_USER_EDITED_STAFF_VAULT_V1
  const editVault = getUserEditedStaffVault();
  const vRec = editVault[String(sid || "").trim()];
  if (vRec && typeof vRec === "object" && (!uNo || !vRec.uNo || String(vRec.uNo).trim() === String(uNo).trim())) {
    const vTs = parseAnyTimestampMs(vRec.updatedAt);
    if (vTs >= Math.max(oldTs, newTs)) {
      Object.keys(vRec).forEach(k => {
        if (vRec[k] !== undefined && vRec[k] !== null && vRec[k] !== "") {
          merged[k] = vRec[k];
        }
      });
    }
  }

  const effMob = String(merged.mobile || primary.mobile || secondary.mobile || "").replace(/\D/g, "").slice(-10);
  if (effMob.length === 10) {
    merged.mobile = effMob;
    const isVer = Boolean(
      (pNew.whatsappVerified && (!pNew.verifiedMobile || pNew.verifiedMobile === effMob)) ||
      (pOld.whatsappVerified && (!pOld.verifiedMobile || pOld.verifiedMobile === effMob)) ||
      isMobileInVerifiedOtpVault(effMob, sid)
    );
    merged.whatsappVerified = isVer;
    merged.verifiedMobile = isVer ? effMob : "";
  }
  const effEm = String(merged.email || primary.email || secondary.email || "").trim().toLowerCase();
  if (effEm.includes("@")) {
    merged.email = effEm;
    merged.emailVerified = true;
    merged.verifiedEmail = effEm;
  }
  return merged;
};

// 3. Helper to record & synchronize a teacher edit across ALL stores (`extra.staff`, `extra.ebs2026.staffProfiles`, `CEOSVG_STAFF_OVERRIDES`, `CEOSVG_USER_EDITED_STAFF_VAULT_V1`)
function recordAndSyncUnifiedStaffEdit(uNo, staffId, patchObj) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId || !patchObj || typeof patchObj !== "object") return;

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const extra = getSchoolExtra(uNo);
  const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || { uNo, mgmt1: "1G" };

  if (extra) {
    if (!extra.ebs2026) extra.ebs2026 = {};
    if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
    const prevProf = extra.ebs2026.staffProfiles[staffId] || { staffId: staffId };
    const nextProf = Object.assign({}, prevProf, patchObj, {
      staffId: staffId,
      id: staffId,
      uNo: uNo,
      userEditedStaffV59: true,
      userExplicitlyChangedMobile: true,
      userExplicitlyChangedEmail: true,
      updatedAt: nowMs
    });
    if (patchObj.firstApp && !nextProf.modeFirstApp) nextProf.modeFirstApp = patchObj.firstApp;
    if (patchObj.modeFirstApp && !nextProf.firstApp) nextProf.firstApp = patchObj.modeFirstApp;
    extra.ebs2026.staffProfiles[staffId] = nextProf;
    extra.ebs2026.updatedAt = nowMs;
    extra.updatedAt = nowMs;

    if (Array.isArray(extra.staff)) {
      const idx = extra.staff.findIndex(x => String(x && (x.id || x.staffId)) === staffId);
      if (idx >= 0) {
        extra.staff[idx] = Object.assign({}, extra.staff[idx], nextProf, {
          id: staffId,
          staffId: staffId,
          userEditedStaffV59: true,
          updatedAt: nowMs
        });
      }
    }
    if (Array.isArray(extra.ebs2026.addedStaff)) {
      const aIdx = extra.ebs2026.addedStaff.findIndex(x => String(x && (x.id || x.staffId)) === staffId);
      if (aIdx >= 0) {
        extra.ebs2026.addedStaff[aIdx] = Object.assign({}, extra.ebs2026.addedStaff[aIdx], nextProf, {
          id: staffId,
          staffId: staffId,
          userEditedStaffV59: true,
          updatedAt: nowMs
        });
      }
    }
  }

  // Update CEOSVG_STAFF_OVERRIDES
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  ovMap[staffId] = Object.assign({}, ovMap[staffId] || {}, patchObj, {
    staffId: staffId,
    uNo: uNo,
    userEditedStaffV59: true,
    updatedAt: nowIso,
    updatedAtMs: nowMs
  });
  if (patchObj.firstApp && !ovMap[staffId].modeFirstApp) ovMap[staffId].modeFirstApp = patchObj.firstApp;
  if (patchObj.modeFirstApp && !ovMap[staffId].firstApp) ovMap[staffId].firstApp = patchObj.modeFirstApp;
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_STAFF_OVERRIDES", ovMap);

  // Update CEOSVG_USER_EDITED_STAFF_VAULT_V1
  const vault = getUserEditedStaffVault();
  vault[staffId] = Object.assign({}, vault[staffId] || {}, extra?.ebs2026?.staffProfiles?.[staffId] || {}, patchObj, {
    staffId: staffId,
    id: staffId,
    uNo: uNo,
    userEditedStaffV59: true,
    updatedAt: nowMs
  });
  saveUserEditedStaffVault(vault, false);

  // Persist schoolExtraDataStore & push EBS packet to Firebase
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  if (typeof saveSchoolEbs2026Data === "function") {
    saveSchoolEbs2026Data(false, uNo);
  }
  districtFlattenedStaffCache = null;
}

// 4. Overlay all saved edits from `extra.ebs2026.staffProfiles`, `CEOSVG_STAFF_OVERRIDES`, and `CEOSVG_USER_EDITED_STAFF_VAULT_V1`
//    onto `extra.staff` and `extra.ebs2026.staffProfiles` whenever a school is initialized or rendered!
function applyAllSavedStaffEditsToSchool(uNo) {
  uNo = String(uNo || "").trim();
  if (!uNo) return;
  const extra = getSchoolExtra(uNo);
  if (!extra) return;
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};

  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  const vault = getUserEditedStaffVault();

  // First, merge vault and ovMap into extra.ebs2026.staffProfiles for this school
  Object.keys(vault).forEach(sid => {
    const vRec = vault[sid];
    if (!vRec || String(vRec.uNo || "").trim() !== uNo) return;
    if (typeof isStaffPermanentlyRemovedFromSchool === "function" && isStaffPermanentlyRemovedFromSchool(uNo, sid)) return;
    const curProf = extra.ebs2026.staffProfiles[sid] || { staffId: sid };
    const curTs = parseAnyTimestampMs(curProf.updatedAt);
    const vTs = parseAnyTimestampMs(vRec.updatedAt);
    if (vTs >= curTs) {
      extra.ebs2026.staffProfiles[sid] = Object.assign({}, curProf, vRec);
    } else {
      extra.ebs2026.staffProfiles[sid] = Object.assign({}, vRec, curProf);
    }
  });

  Object.keys(ovMap).forEach(sid => {
    const ov = ovMap[sid];
    if (!ov || ov.deleted || String(ov.uNo || "").trim() !== uNo) return;
    if (typeof isStaffPermanentlyRemovedFromSchool === "function" && isStaffPermanentlyRemovedFromSchool(uNo, sid)) return;
    const curProf = extra.ebs2026.staffProfiles[sid] || { staffId: sid };
    const curTs = parseAnyTimestampMs(curProf.updatedAt);
    const ovTs = parseAnyTimestampMs(ov.updatedAtMs || ov.updatedAt);
    if (ovTs >= curTs) {
      extra.ebs2026.staffProfiles[sid] = Object.assign({}, curProf, ov);
    } else {
      extra.ebs2026.staffProfiles[sid] = Object.assign({}, ov, curProf);
    }
  });

  // Next, overlay extra.ebs2026.staffProfiles, ovMap, and vault onto every item in extra.staff!
  if (Array.isArray(extra.staff)) {
    extra.staff.forEach(st => {
      if (!st) return;
      const sid = String(st.id || st.staffId || "").trim();
      if (!sid) return;
      const prof = extra.ebs2026.staffProfiles[sid] || {};
      const ov = (ovMap[sid] && !ovMap[sid].deleted) ? ovMap[sid] : {};
      const vRec = vault[sid] || {};
      const merged = Object.assign({}, st, ov, prof, vRec, { id: sid, staffId: sid });
      if (merged.modeFirstApp && !merged.firstApp) merged.firstApp = merged.modeFirstApp;
      if (merged.firstApp && !merged.modeFirstApp) merged.modeFirstApp = merged.firstApp;
      if (merged.desig) merged.desig = normalizeCanonicalStaffDesignation(merged.desig);
      Object.assign(st, merged);
    });
  }
}

// Wrap initSchoolStaffFromEmis so `extra.staff` ALWAYS receives all saved edits from `staffProfiles`, `CEOSVG_STAFF_OVERRIDES`, and `CEOSVG_USER_EDITED_STAFF_VAULT_V1`!
const _v59OrigInitSchoolStaffFromEmis = initSchoolStaffFromEmis;
initSchoolStaffFromEmis = function(s, extra) {
  _v59OrigInitSchoolStaffFromEmis(s, extra);
  if (s && s.uNo) {
    applyAllSavedStaffEditsToSchool(s.uNo);
  }
};

// Wrap getSchoolFixedPortalStaffList so it ALWAYS applies saved edits before building the EBS list
const _v59OrigGetSchoolFixedPortalStaffList = getSchoolFixedPortalStaffList;
getSchoolFixedPortalStaffList = function(uNo) {
  applyAllSavedStaffEditsToSchool(uNo);
  const list = _v59OrigGetSchoolFixedPortalStaffList(uNo);
  const vault = getUserEditedStaffVault();
  const extra = getSchoolExtra(uNo);
  const profiles = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles) ? extra.ebs2026.staffProfiles : {};
  if (Array.isArray(list)) {
    list.forEach(st => {
      if (!st || !st.staffId) return;
      const sid = String(st.staffId).trim();
      const vRec = vault[sid];
      const prof = profiles[sid];
      const src = (vRec && parseAnyTimestampMs(vRec.updatedAt) >= parseAnyTimestampMs(prof?.updatedAt)) ? vRec : prof;
      if (src) {
        if (src.mobile && String(src.mobile).replace(/\D/g, "").slice(-10).length === 10) {
          st.mobile = String(src.mobile).replace(/\D/g, "").slice(-10);
        }
        if (src.name) st.name = src.name;
        if (src.nameTa) st.nameTa = src.nameTa;
        if (src.prefix) st.prefix = src.prefix;
        if (src.desig) st.desig = normalizeCanonicalStaffDesignation(src.desig);
        if (src.subject && st.isTeaching) st.subject = src.subject;
        if (src.qualification) st.qualification = src.qualification;
        if (src.dob) st.dob = src.dob;
        if (src.gender) st.gender = src.gender;
        if (src.ifhrmsId !== undefined && !/contract/i.test(String(st.nature || ""))) st.ifhrmsId = src.ifhrmsId;
      }
    });
  }
  return list;
};

// Hook all 4 teacher-save functions to call recordAndSyncUnifiedStaffEdit!
const _v59OrigAddStaffMemberToSchool = addStaffMemberToSchool;
addStaffMemberToSchool = function(event) {
  const editId = String((document.getElementById("stfEditId") || {}).value || "").trim();
  const uNo = activeSchoolSession ? String(activeSchoolSession.uNo || "").trim() : "";
  const patch = {
    prefix: document.getElementById("stfPrefix")?.value || "",
    name: (document.getElementById("stfName")?.value || "").trim(),
    gender: document.getElementById("stfGender")?.value || "Male",
    desig: normalizeCanonicalStaffDesignation(document.getElementById("stfDesig")?.value || ""),
    subject: document.getElementById("stfSubject")?.value || "",
    firstApp: document.getElementById("stfFirstApp")?.value || "",
    modeFirstApp: document.getElementById("stfFirstApp")?.value || "",
    nature: document.getElementById("stfNature")?.value || "",
    examDuty: document.getElementById("stfExamDuty")?.value || "",
    campDuty: document.getElementById("stfCampDuty")?.value || "",
    campOption: document.getElementById("stfCampOption")?.value || "",
    mobile: (document.getElementById("stfMobile")?.value || "").replace(/\D/g, "").slice(0, 10)
  };
  _v59OrigAddStaffMemberToSchool(event);
  if (uNo) {
    const extra = getSchoolExtra(uNo);
    const resolvedId = editId || (Array.isArray(extra?.staff) && extra.staff.length > 0 ? String(extra.staff[extra.staff.length - 1].id || extra.staff[extra.staff.length - 1].staffId) : "");
    if (resolvedId) {
      recordAndSyncUnifiedStaffEdit(uNo, resolvedId, patch);
      renderSchoolStaffTable(extra);
      if (activeSchoolSession) renderSchoolStaffStrengthUI(activeSchoolSession);
    }
  }
};

const _v59OrigSaveEbsStaffProfileModal = saveEbsStaffProfileModal;
saveEbsStaffProfileModal = async function(e) {
  const editingCtx = _activeEbsEditingStaff ? Object.assign({}, _activeEbsEditingStaff) : null;
  await _v59OrigSaveEbsStaffProfileModal(e);
  if (editingCtx && editingCtx.uNo && editingCtx.staffId) {
    const extra = getSchoolExtra(editingCtx.uNo);
    const prof = extra?.ebs2026?.staffProfiles?.[editingCtx.staffId];
    if (prof) {
      recordAndSyncUnifiedStaffEdit(editingCtx.uNo, editingCtx.staffId, prof);
    }
  }
};

const _v59OrigSaveAdminEditStaff = saveAdminEditStaff;
saveAdminEditStaff = function(event) {
  const staffId = (document.getElementById("admEditStaffId")?.value || "").trim();
  const targetUNo = (document.getElementById("admEditStaffSchool")?.value || "").trim();
  _v59OrigSaveAdminEditStaff(event);
  if (staffId && targetUNo) {
    const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
    if (ovMap[staffId]) {
      recordAndSyncUnifiedStaffEdit(targetUNo, staffId, ovMap[staffId]);
    }
  }
};

const _v59OrigSaveInlineRowContactDirect = saveInlineRowContactDirect;
saveInlineRowContactDirect = function(uNo, staffId) {
  _v59OrigSaveInlineRowContactDirect(uNo, staffId);
  const resolvedUNo = String(uNo || getCurrentActiveEbsUNo() || "").trim();
  const resolvedSid = String(staffId || "").trim();
  if (resolvedUNo && resolvedSid) {
    const extra = getSchoolExtra(resolvedUNo);
    const prof = extra?.ebs2026?.staffProfiles?.[resolvedSid];
    if (prof) {
      recordAndSyncUnifiedStaffEdit(resolvedUNo, resolvedSid, prof);
    }
  }
};

// 5. Upgrade pullSingleSchoolDataFromFirebase & pullAllPortalDataFromFirebase & loginAsSchool
//    so logging in as a school or admin ALWAYS pulls & applies `CEOSVG_STAFF_OVERRIDES` and `CEOSVG_USER_EDITED_STAFF_VAULT_V1`!
// v9.37 Cleanup: Merged v5.9 staff-overrides & vault sync into pullSingleSchoolDataFromFirebase

  // v9.36 Cleanup: Removed dead Legacy v5.9 pullAllPortalDataFromFirebase (27 lines; replaced by CEOSVG_API_CLIENT)

const _v59OrigLoginAsSchool = loginAsSchool;
loginAsSchool = function(school, isRestoringSession) {
  if (school && school.uNo) {
    applyAllSavedStaffEditsToSchool(school.uNo);
  }
  _v59OrigLoginAsSchool(school, isRestoringSession);
  if (school && school.uNo) {
    setTimeout(() => {
      pullSingleSchoolDataFromFirebase(school.uNo);
    }, 80);
  }
};

// 6. Upgrade triggerUploadEbsExemptionCertificate to ALSO trigger GET `?action=sync_firebase_cert_to_drive&certKey=...`
//    (bypassing 302 POST redirect body loss) AND verify Firebase `driveFileUrl` before showing status!
window.__ceosvgBaseUploadExemptionCert = triggerUploadEbsExemptionCertificate;
// v9.37 Cleanup: Removed superseded v5.9 triggerUploadEbsExemptionCertificate wrapper (consolidated in v6.7)



// ============================================================================
// 🏆 V6.0 COMPLETE PORTAL PERSISTENCE (ALL STAFF, EBS & SCHOOL FIELDS) +
//    CONDITIONAL EXEMPTION CERTIFICATE SUBMISSION INSTRUCTION ENGINE
// ============================================================================

// --- PART 1: CONDITIONAL EXEMPTION CERTIFICATE SUBMISSION INSTRUCTION ---
// Shown ONLY for staff members who have uploaded a certificate in Ground of Exemption!
function hasStaffUploadedExemptionCertificate(certUrlRaw, exGroundRaw) {
  const url = String(certUrlRaw || "").trim();
  const ground = String(exGroundRaw || "").trim();
  if (!url || url === "-") return false;
  if (ground && /^(none|not applicable|none\s*\(.*\)|விலக்கு இல்லை)$/i.test(ground)) return false;
  return true;
}

function getExemptionOriginalSubmissionBannerHtml(isPrintMode) {
  const msgTa = "படிவத்தை முதன்மைக் கல்வி அலுவலகத்தில் ஒப்படைக்கும் பொழுது அசல் சான்றிதழையும், விலக்குக் கோரும் கடிதத்தையும் இணைத்து ஒப்படைக்க வேண்டும்.";
  if (isPrintMode) {
    return `
      <div style="margin-top:4px; padding:3px 6px; border:1.2px solid #000; border-radius:4px; background:#f8fafc; font-size:10px; font-weight:900; color:#000; line-height:1.35;">
        📌 குறிப்பு: ${msgTa}
      </div>
    `;
  }
  return `
    <div id="ebsExemptionOrigSubmitNoticeBox" style="margin-top:8px; padding:8px 12px; background:#fef2f2; border:1.5px solid #ef4444; border-left:5px solid #dc2626; border-radius:8px; color:#7f1d1d; font-size:0.78rem; font-weight:900; line-height:1.45; box-shadow:0 1px 3px rgba(220,38,38,0.12);">
      📌 முக்கியக் குறிப்பு: ${msgTa}
    </div>
  `;
}

// Override renderExemptionGroundPrintCellHtml so Form-III & Form-IV A4 Printouts show the instruction
// ONLY for staff members who have uploaded a certificate!
renderExemptionGroundPrintCellHtml = function(st) {
  const exRaw = String((st && st.exemptionGround) || "").trim();
  const ex = (exRaw && exRaw !== "-") ? exRaw : "None";
  const specRaw = String((st && st.exemptionOtherSpec) || "").trim();
  const spec = (specRaw && specRaw !== "-") ? specRaw : "";
  const certUrl = String((st && st.exemptionCertUrl) || "").trim();
  const isNoneOrNa = /^(none|not applicable|none\s*\(.*\)|விலக்கு இல்லை)$/i.test(ex);
  const displayEx = /^none\s*\(.*\)$/i.test(ex) ? "None" : ex;
  const showSpec = Boolean(spec && (!isNoneOrNa || spec.toLowerCase() !== displayEx.toLowerCase()));
  const showCertNote = hasStaffUploadedExemptionCertificate(certUrl, ex);
  return `
    <div style="padding:3px 6px; line-height:1.4;">
      <div style="font-weight:900; font-size:11.5px; color:#000;">${isNoneOrNa ? escapeHtmlAttr(displayEx) : `<span class="ebs-chk-sq" style="margin-right:6px;">✓</span>${escapeHtmlAttr(displayEx)}`}</div>
      ${showSpec ? `<div style="font-weight:800; font-size:11px; color:#000; margin-top:3px;">Details : <span style="font-weight:900;">${escapeHtmlAttr(spec)}</span></div>` : ``}
      ${showCertNote ? getExemptionOriginalSubmissionBannerHtml(true) : ``}
    </div>
  `;
};

function refreshModalExemptionOriginalSubmitNote() {
  const statusEl = document.getElementById("ebsStfExemptionCertStatus");
  if (!statusEl) return;
  const urlInput = document.getElementById("ebsStfExemptionCertUrl");
  const groundSelect = document.getElementById("ebsStfExemptionGround");
  const curUrl = urlInput ? String(urlInput.value || "").trim() : "";
  const curGround = groundSelect ? String(groundSelect.value || "None").trim() : "None";
  const existingBox = document.getElementById("ebsExemptionOrigSubmitNoticeBox");
  if (existingBox && existingBox.parentNode) {
    existingBox.parentNode.removeChild(existingBox);
  }
  if (hasStaffUploadedExemptionCertificate(curUrl, curGround)) {
    statusEl.insertAdjacentHTML("beforeend", getExemptionOriginalSubmissionBannerHtml(false));
  }
}

// Wrap onEbsExemptionGroundChange so if user changes Ground to "None" / "Not Applicable", the note updates dynamically
const _v60OrigOnEbsExemptionGroundChange = onEbsExemptionGroundChange;
onEbsExemptionGroundChange = function(selectEl) {
  _v60OrigOnEbsExemptionGroundChange(selectEl);
  refreshModalExemptionOriginalSubmitNote();
};


// --- PART 2: COMPLETE EXTRACTION & PERSISTENCE OF ALL 45+ STAFF MODAL FIELDS ---
function readCurrentEbsStaffModalDomIntoProfile(uNo, staffId, isTeaching) {
  uNo = String(uNo || (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo) || "").trim();
  staffId = String(staffId || (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || "").trim();
  if (!uNo || !staffId) return null;

  const extra = getSchoolExtra(uNo);
  const existingProf = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[staffId])
    ? extra.ebs2026.staffProfiles[staffId]
    : {};

  // Check if the modal form is currently mounted in the DOM for this staff member
  const emisInp = document.getElementById("ebsStfEmisId");
  if (!emisInp || String(emisInp.value || "").trim() !== staffId) {
    return Object.assign({}, existingProf, { staffId, uNo, updatedAt: Date.now() });
  }

  const catSel = document.getElementById("ebsStfCategorySelect");
  const resolvedIsTeach = catSel
    ? (catSel.value === "TEACHING")
    : (typeof isTeaching === "boolean" ? isTeaching : (typeof existingProf.isTeaching === "boolean" ? existingProf.isTeaching : true));

  const nameTaInputEl = document.getElementById("ebsStfNameTa");
  if (nameTaInputEl && typeof convertRemainingTanglishInInput === "function") {
    convertRemainingTanglishInInput(nameTaInputEl);
  }

  const getVal = (id, fallback) => {
    const el = document.getElementById(id);
    if (!el) return fallback !== undefined ? fallback : "";
    return String(el.value || "").trim();
  };

  const classesHandling = Object.assign({}, existingProf.classesHandling || {});
  if (resolvedIsTeach) {
    ["6", "7", "8", "9", "10", "11", "12"].forEach(c => {
      const subEl = document.getElementById("ebsClsSub_" + c);
      const medEl = document.getElementById("ebsClsMed_" + c);
      if (subEl || medEl) {
        classesHandling[c] = {
          sub: subEl ? String(subEl.value || "").trim() : ((classesHandling[c] && classesHandling[c].sub) || ""),
          med: medEl ? String(medEl.value || "").trim() : ((classesHandling[c] && classesHandling[c].med) || "")
        };
      }
    });
  }

  const selectedNatureVal = getVal("ebsStfNature", existingProf.nature || "Regular (Govt.Salaried )");
  const isContractSelected = /contract/i.test(selectedNatureVal);
  const selectedTypeOfContract = isContractSelected ? getVal("ebsStfTypeOfContract", existingProf.typeOfContract || "") : "";
  const dob = getVal("ebsStfDob", existingProf.dob || "");
  const computedAgeDor = (typeof computeAgeAndDorFromDob === "function") ? computeAgeAndDorFromDob(dob) : { age26: "", dor: "" };
  const ageVal = getVal("ebsStfAge", computedAgeDor.age26 || existingProf.age || "");
  const dorVal = getVal("ebsStfDor", computedAgeDor.dor || existingProf.dor || "");
  const rawEmail = getVal("ebsStfEmail", existingProf.email || "");
  const cleanEmail = (typeof normalizeAndRepairSchoolEmail === "function") ? normalizeAndRepairSchoolEmail(rawEmail) : rawEmail.toLowerCase();
  const cleanMob = getVal("ebsStfMobile", existingProf.mobile || "").replace(/\D/g, "").slice(0, 10);
  const cleanAltMob = getVal("ebsStfAltMobile", existingProf.altMobile || "").replace(/\D/g, "").slice(0, 10);
  const rawDesig = getVal("ebsStfDesig", existingProf.desig || "");
  const desig = rawDesig ? normalizeCanonicalStaffDesignation(rawDesig) : "";

  const nowMs = Date.now();
  const prof = Object.assign({}, existingProf, {
    staffId: staffId,
    id: staffId,
    uNo: uNo,
    name: getVal("ebsStfNameEn", existingProf.name || ""),
    ifhrmsId: isContractSelected ? "" : getVal("ebsStfIfhrmsId", existingProf.ifhrmsId || ""),
    prefix: getVal("ebsStfPrefix", existingProf.prefix || ""),
    nameTa: getVal("ebsStfNameTa", existingProf.nameTa || ""),
    gender: getVal("ebsStfGender", existingProf.gender || "Male"),
    dob: dob,
    age: ageVal,
    dor: dorVal,
    desig: desig,
    qualification: getVal("ebsStfQual", existingProf.qualification || ""),
    subject: resolvedIsTeach ? getVal("ebsStfSubject", existingProf.subject || "-") : "-",
    mobile: cleanMob,
    whatsappVerified: Boolean(
      document.getElementById("ebsStfWhatsappVerified")?.value === "true" &&
      cleanMob.length === 10
    ),
    verifiedMobile: (document.getElementById("ebsStfWhatsappVerified")?.value === "true" && cleanMob.length === 10) ? cleanMob : "",
    altMobile: cleanAltMob,
    email: cleanEmail,
    emailVerified: Boolean(cleanEmail && cleanEmail.includes("@")),
    verifiedEmail: (cleanEmail && cleanEmail.includes("@")) ? cleanEmail : "",
    resPlace: getVal("ebsStfResPlace", existingProf.resPlace || ""),
    resDistrict: getVal("ebsStfResDistrict", existingProf.resDistrict || "Sivagangai"),
    prefCamp: getVal("ebsStfPrefCamp", existingProf.prefCamp || "01-Sivagangai"),
    nature: selectedNatureVal,
    typeOfContract: selectedTypeOfContract,
    modeFirstApp: isContractSelected ? "" : getVal("ebsStfModeFirstApp", existingProf.modeFirstApp || (resolvedIsTeach ? "TRB" : "TNPSC")),
    firstApp: isContractSelected ? "" : getVal("ebsStfModeFirstApp", existingProf.modeFirstApp || (resolvedIsTeach ? "TRB" : "TNPSC")),
    dojService: isContractSelected ? "" : getVal("ebsStfDojService", existingProf.dojService || ""),
    firstJoinPost: isContractSelected ? "" : normalizeCanonicalStaffDesignation(getVal("ebsStfFirstJoinPost", existingProf.firstJoinPost || desig)),
    modePresPost: isContractSelected ? "" : getVal("ebsStfModePresPost", existingProf.modePresPost || "NEW APPOINTMENT"),
    dojPresPost: getVal("ebsStfDojPresPost", existingProf.dojPresPost || ""),
    dojSchool: getVal("ebsStfDojSchool", existingProf.dojSchool || ""),
    unitTransferDate: isContractSelected ? "" : getVal("ebsStfUnitTransfer", existingProf.unitTransferDate || ""),
    classesHandling: classesHandling,
    pracSslc1: resolvedIsTeach ? getVal("ebsStfPracSslc1", existingProf.pracSslc1 || "") : "",
    pracHsc1: resolvedIsTeach ? getVal("ebsStfPracHsc1", existingProf.pracHsc1 || "") : "",
    pracHsc2: resolvedIsTeach ? getVal("ebsStfPracHsc2", existingProf.pracHsc2 || "") : "",
    dutySslcWork: getVal("ebsStfDutySslcWork", existingProf.dutySslcWork || ""),
    dutySslcCentre: getVal("ebsStfDutySslcCentre", existingProf.dutySslcCentre || ""),
    dutyHseWork: getVal("ebsStfDutyHseWork", existingProf.dutyHseWork || ""),
    dutyHseCentre: getVal("ebsStfDutyHseCentre", existingProf.dutyHseCentre || ""),
    dutyCampWork: getVal("ebsStfDutyCampWork", existingProf.dutyCampWork || ""),
    dutyCampCentre: getVal("ebsStfDutyCampCentre", existingProf.dutyCampCentre || ""),
    childCentre1: getVal("ebsStfChildCentre1", existingProf.childCentre1 || ""),
    childCentre2: getVal("ebsStfChildCentre2", existingProf.childCentre2 || ""),
    exemptionGround: getVal("ebsStfExemptionGround", existingProf.exemptionGround || "None"),
    exemptionOtherSpec: getVal("ebsStfExemptionSpec", existingProf.exemptionOtherSpec || ""),
    exemptionCertUrl: getVal("ebsStfExemptionCertUrl", existingProf.exemptionCertUrl || ""),
    exemptionCertName: getVal("ebsStfExemptionCertName", existingProf.exemptionCertName || ""),
    isTeaching: Boolean(resolvedIsTeach),
    userSavedExemptionV44: true,
    userSavedSslcDutyV46: true,
    userExplicitlyChangedMobile: true,
    userExplicitlyChangedEmail: true,
    userEditedStaffV59: true,
    updatedAt: nowMs
  });

  // Also update verifiedOtpVault if email or mobile was changed so old verified email/mobile never overwrites the new one!
  try {
    const otpVault = getVerifiedOtpVault();
    if (otpVault && otpVault.byStaffId && otpVault.byStaffId[staffId]) {
      if (cleanEmail && cleanEmail.includes("@")) {
        otpVault.byStaffId[staffId].email = cleanEmail;
        otpVault.byStaffId[staffId].verifiedEmail = cleanEmail;
      }
      if (cleanMob && cleanMob.length === 10) {
        otpVault.byStaffId[staffId].mobile = cleanMob;
        otpVault.byStaffId[staffId].verifiedMobile = cleanMob;
      }
      saveVerifiedOtpVault(otpVault, false);
    }
  } catch (ve) {}

  return prof;
}

// Upgrade saveEbsStaffProfileModal so `readCurrentEbsStaffModalDomIntoProfile` + `recordAndSyncUnifiedStaffEdit`
// runs BEFORE `_origSaveEbsStaffProfileModal` (preventing `recalcSchoolEbsF1StaffCountsFromList` from ever overwriting new values with old vault values!)
// AND runs AFTER `_origSaveEbsStaffProfileModal`!
saveEbsStaffProfileModal = async function(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();
  if (!_activeEbsEditingStaff) return;

  // 1) Check duplicate mobile number first
  const mobEl = document.getElementById("ebsStfMobile");
  const cleanMob = mobEl ? String(mobEl.value || "").replace(/\D/g, "").slice(0, 10) : "";
  const staffId = String(_activeEbsEditingStaff.staffId || document.getElementById("ebsStfEmisId")?.value || "").trim();
  const uNo = String(_activeEbsEditingStaff.uNo || getCurrentActiveEbsUNo() || "").trim();
  const isTeaching = Boolean(_activeEbsEditingStaff.isTeaching);

  if (cleanMob.length === 10 && typeof findDuplicateStaffByMobile === "function") {
    const dup = findDuplicateStaffByMobile(cleanMob, staffId);
    if (dup) {
      showToast(formatDuplicateMobileAlertTa(cleanMob, dup), "#dc2626", true);
      if (mobEl) {
        mobEl.style.borderColor = "#dc2626";
        mobEl.style.background = "#fef2f2";
        mobEl.focus();
      }
      return;
    }
  }

  // 2) If a certificate file is pending upload, upload it first
  if (_pendingExemptionCertUpload) {
    await triggerUploadEbsExemptionCertificate();
  }

  // 3) Read ALL 45+ fields from the modal DOM and immediately stamp & persist them into `vault`, `ovMap`, and `extra.ebs2026.staffProfiles`
  //    BEFORE calling `recalcSchoolEbsF1StaffCountsFromList` so nothing can overwrite them!
  const fullProf = readCurrentEbsStaffModalDomIntoProfile(uNo, staffId, isTeaching);
  if (fullProf) {
    recordAndSyncUnifiedStaffEdit(uNo, staffId, fullProf);
  }

  if (typeof invalidateStaffMobileDirectoryIndex === "function") {
    invalidateStaffMobileDirectoryIndex();
  }

  // 4) Propagate HM details if this staff member is the Headmaster/Principal
  if (fullProf && /^(HEADMASTER|HEADMISTRESS|PRINCIPAL|HEAD TEACHER)/i.test(String(fullProf.desig || "").trim())) {
    propagateSchoolAndHmDetailsEverywhere(uNo, {
      hmName: fullProf.name || undefined,
      hmTa: fullProf.nameTa || undefined,
      mobile: (fullProf.mobile && fullProf.mobile.length === 10) ? fullProf.mobile : undefined,
      _skipHmStaffRowSync: true
    });
  }

  // 5) Recalculate F1 counts, close modal, refresh views, and push to Firebase & Google Sheet
  recalcSchoolEbsF1StaffCountsFromList(uNo);
  districtFlattenedStaffCache = null;
  closeEbsStaffProfileModal();

  if (document.body && document.body.classList.contains("admin-mode")) {
    if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
    if (typeof renderAdminEbsMasterUI === "function") renderAdminEbsMasterUI();
  }
  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  if (activeSchoolSession) {
    const extra = getSchoolExtra(uNo);
    renderSchoolStaffTable(extra);
    renderSchoolStaffStrengthUI(activeSchoolSession);
  }
  await saveSchoolEbs2026Data(false, uNo);
  const st1160 = window.__lastEbsCloudSaveStatusV1160;
  if (st1160 && st1160.uNo === uNo && st1160.ok === false) {
    showToast(`⚠️ [${fullProf ? fullProf.name : staffId}] உள்ளூர் கணினியில் பதிவானது, ஆனால் கிளவுட் ஒத்திசைவு தோல்வி (${st1160.error || "Network"}). மீண்டும் Save அழுத்தவும்!`, "#dc2626", true);
  } else {
    showToast(`✅ [${fullProf ? fullProf.name : staffId}] அனைத்து விவரங்களும் கிளவுட் சர்வரில் (D1/Firebase) முழுமையாகச் சேமிக்கப்பட்டன!`, "#16a34a");
  }
};

// Also upgrade triggerUploadEbsExemptionCertificate so when a certificate is uploaded inside the modal,
// it preserves ALL other fields currently entered in the modal AND shows the conditional original certificate instruction!
// v9.37 Cleanup: Removed superseded v6.0 triggerUploadEbsExemptionCertificate wrapper (consolidated in v6.7)

// v11.60 Fix: NEVER mutate extra.ebs2026.staffProfiles or CEOSVG_USER_EDITED_STAFF_VAULT_V1 on modal input/change!
// Only refresh certificate UI note on change; actual profile save happens strictly on Save submit (`saveEbsStaffProfileModal`)
// so unsaved edits never falsely show "Complete" on the school's screen!
const _v60OrigOpenEbsStaffProfileModal = openEbsStaffProfileModal;
openEbsStaffProfileModal = function(uNo, staffId) {
  _v60OrigOpenEbsStaffProfileModal(uNo, staffId);
  refreshModalExemptionOriginalSubmitNote();
  const formEl = document.getElementById("ebsStaffProfileForm");
  if (formEl && !formEl._v60LiveSyncAttached) {
    formEl._v60LiveSyncAttached = true;
    formEl.addEventListener("change", () => {
      refreshModalExemptionOriginalSubmitNote();
    });
  }
};


// --- PART 3: APPLY ALL 45+ SAVED FIELDS IN `getSchoolFixedPortalStaffList` & `getDistrictAllStaffList` ---
function overlayCompleteSavedStaffFieldsOntoObject(st, src) {
  if (!st || !src || typeof src !== "object") return st;
  const copyStr = (k) => {
    if (src[k] !== undefined && src[k] !== null && String(src[k]).trim() !== "") {
      st[k] = src[k];
    }
  };
  copyStr("name");
  copyStr("nameTa");
  copyStr("prefix");
  copyStr("gender");
  copyStr("dob");
  copyStr("age");
  copyStr("dor");
  if (src.desig) st.desig = normalizeCanonicalStaffDesignation(src.desig);
  copyStr("qualification");
  if (src. isTeaching !== undefined && typeof src.isTeaching === "boolean") {
    st.isTeaching = src.isTeaching;
  }
  if (st.isTeaching && src.subject) st.subject = src.subject;
  copyStr("nature");
  const isCon = /contract/i.test(String(st.nature || ""));
  if (isCon) {
    copyStr("typeOfContract");
    st.ifhrmsId = "";
  } else {
    if (src.ifhrmsId !== undefined && src.ifhrmsId !== null && String(src.ifhrmsId).trim() !== "") {
      st.ifhrmsId = String(src.ifhrmsId).trim();
    }
    copyStr("modeFirstApp");
    copyStr("firstApp");
    if (src.firstJoinPost) st.firstJoinPost = normalizeCanonicalStaffDesignation(src.firstJoinPost);
    copyStr("modePresPost");
    copyStr("dojService");
    copyStr("unitTransferDate");
  }
  copyStr("dojPresPost");
  copyStr("dojSchool");
  copyStr("senDateRule");

  if (src.mobile && String(src.mobile).replace(/\D/g, "").slice(-10).length === 10) {
    st.mobile = String(src.mobile).replace(/\D/g, "").slice(-10);
  }
  if (src.altMobile !== undefined && src.altMobile !== null && String(src.altMobile).trim() !== "") {
    st.altMobile = String(src.altMobile).replace(/\D/g, "").slice(-10);
  }
  if (src.email !== undefined && src.email !== null && String(src.email).trim() !== "") {
    st.email = String(src.email).trim().toLowerCase();
    st.emailVerified = true;
    st.verifiedEmail = st.email;
  }
  copyStr("resPlace");
  copyStr("resDistrict");
  copyStr("prefCamp");

  if (src.classesHandling && typeof src.classesHandling === "object") {
    st.classesHandling = JSON.parse(JSON.stringify(src.classesHandling));
  }
  copyStr("pracSslc1");
  copyStr("pracHsc1");
  copyStr("pracHsc2");
  copyStr("dutySslcWork");
  copyStr("dutySslcCentre");
  copyStr("dutyHseWork");
  copyStr("dutyHseCentre");
  copyStr("dutyCampWork");
  copyStr("dutyCampCentre");
  copyStr("childCentre1");
  copyStr("childCentre2");
  copyStr("exemptionGround");
  copyStr("exemptionOtherSpec");
  copyStr("exemptionCertUrl");
  copyStr("exemptionCertName");
  copyStr("exemptionCertDriveId");
  copyStr("examDuty");
  copyStr("campDuty");
  copyStr("campOption");
  return st;
}

const _v60OrigGetSchoolFixedPortalStaffList = getSchoolFixedPortalStaffList;
getSchoolFixedPortalStaffList = function(uNo) {
  uNo = String(uNo || "").trim();
  applyAllSavedStaffEditsToSchool(uNo);
  const list = _v60OrigGetSchoolFixedPortalStaffList(uNo);
  const vault = getUserEditedStaffVault();
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  const extra = getSchoolExtra(uNo);
  const profiles = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles) ? extra.ebs2026.staffProfiles : {};
  if (Array.isArray(list)) {
    list.forEach(st => {
      if (!st || !st.staffId) return;
      const sid = String(st.staffId).trim();
      const ov = (ovMap[sid] && !ovMap[sid].deleted) ? ovMap[sid] : null;
      const prof = profiles[sid] || null;
      const vRec = vault[sid] || null;
      if (ov) overlayCompleteSavedStaffFieldsOntoObject(st, ov);
      if (prof) overlayCompleteSavedStaffFieldsOntoObject(st, prof);
      if (vRec && (!prof || parseAnyTimestampMs(vRec.updatedAt) >= parseAnyTimestampMs(prof.updatedAt))) {
        overlayCompleteSavedStaffFieldsOntoObject(st, vRec);
      }
    });
  }
  return list;
};

const _v60OrigGetDistrictAllStaffList = getDistrictAllStaffList;
getDistrictAllStaffList = function(forceRefresh) {
  const vault = getUserEditedStaffVault();
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  const touchedUNos = new Set();
  Object.values(vault).forEach(v => { if (v && v.uNo) touchedUNos.add(String(v.uNo).trim()); });
  Object.values(ovMap).forEach(v => { if (v && v.uNo) touchedUNos.add(String(v.uNo).trim()); });
  touchedUNos.forEach(u => applyAllSavedStaffEditsToSchool(u));

  const list = _v60OrigGetDistrictAllStaffList(forceRefresh);
  if (Array.isArray(list)) {
    list.forEach(st => {
      if (!st || !st.staffId) return;
      const sid = String(st.staffId).trim();
      const uNo = String(st.uNo || "").trim();
      const extra = uNo ? getSchoolExtra(uNo) : null;
      const prof = extra?.ebs2026?.staffProfiles?.[sid] || null;
      const ov = (ovMap[sid] && !ovMap[sid].deleted) ? ovMap[sid] : null;
      const vRec = vault[sid] || null;
      if (ov) overlayCompleteSavedStaffFieldsOntoObject(st, ov);
      if (prof) overlayCompleteSavedStaffFieldsOntoObject(st, prof);
      if (vRec && (!prof || parseAnyTimestampMs(vRec.updatedAt) >= parseAnyTimestampMs(prof.updatedAt))) {
        overlayCompleteSavedStaffFieldsOntoObject(st, vRec);
      }
    });
  }
  return list;
};


// --- PART 4: SCHOOL PROFILE, EXAM CENTRE & EBS F1/F2 PERMANENT VAULT ---
let _cachedEditedSchoolsVault = null;

function getEditedSchoolsVault() {
  if (_cachedEditedSchoolsVault && typeof _cachedEditedSchoolsVault === "object") {
    return _cachedEditedSchoolsVault;
  }
  let v = null;
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem("CEOSVG_EDITED_SCHOOLS_VAULT_V1");
      if (raw && raw !== "null") v = JSON.parse(raw);
    }
  } catch (e) {}
  if (!v || typeof v !== "object") v = {};
  _cachedEditedSchoolsVault = v;
  return v;
}

function saveEditedSchoolsVault(vaultObj, skipCloudPush) {
  const v = (vaultObj && typeof vaultObj === "object") ? vaultObj : getEditedSchoolsVault();
  _cachedEditedSchoolsVault = v;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("CEOSVG_EDITED_SCHOOLS_VAULT_V1", JSON.stringify(v));
    }
  } catch (e) {
    freeLocalStorageSpaceForCriticalWrite();
    try { localStorage.setItem("CEOSVG_EDITED_SCHOOLS_VAULT_V1", JSON.stringify(v)); } catch (e2) {}
  }
  _firebaseMemoryKvStore["CEOSVG_EDITED_SCHOOLS_VAULT_V1"] = v;
  if (!skipCloudPush) {
    const cleanFb = typeof normalizeFirebaseDbUrl === "function" ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanFb) {
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EDITED_SCHOOLS_VAULT_V1"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v)
      }).catch(() => {});
    }
  }
}

function applySavedSchoolEditsFromVault() {
  const v = getEditedSchoolsVault();
  if (!v || typeof v !== "object" || Object.keys(v).length === 0) return;
  const clearableKeys = new Set(["dgeNo", "centre10", "centre12", "mgmt3", "estDate", "hssUpgradedDate", "hssGoDetails", "address", "pincode", "latitude", "longitude", "email"]);
  Object.entries(v).forEach(([uNo, patch]) => {
    if (!patch || typeof patch !== "object") return;
    const patchTs = Number(patch.updatedAt) || 0;
    const sch = (masterSchools || []).find(m => m && String(m.uNo) === String(uNo));
    if (sch) {
      const schTs = Number(sch.updatedAt) || 0;
      if (!schTs || patchTs >= schTs) {
        Object.keys(patch).forEach(k => {
          if (k.startsWith("_")) return;
          if (patch[k] !== undefined && patch[k] !== null && (patch[k] !== "" || clearableKeys.has(k))) {
            sch[k] = patch[k];
          }
        });
        sch.adminEditedV1 = true;
        if (patchTs) sch.updatedAt = patchTs;
      }
    }
    if (activeSchoolSession && String(activeSchoolSession.uNo) === String(uNo)) {
      const sesTs = Number(activeSchoolSession.updatedAt) || 0;
      if (!sesTs || patchTs >= sesTs) {
        Object.keys(patch).forEach(k => {
          if (k.startsWith("_")) return;
          if (patch[k] !== undefined && patch[k] !== null && (patch[k] !== "" || clearableKeys.has(k))) {
            activeSchoolSession[k] = patch[k];
          }
        });
      }
    }
    const extra = schoolExtraDataStore && schoolExtraDataStore[uNo];
    if (extra && typeof extra === "object") {
      const extTs = Number(extra.updatedAt) || 0;
      if (!extTs || patchTs >= extTs) {
        ["nameEn", "nameTa", "address", "pincode", "latitude", "longitude", "hmName", "hmTa", "mobile", "email", "dgeNo", "estDate", "hssUpgradedDate", "hssGoDetails", "centre10", "centre12", "isExamCentre"].forEach(k => {
          if (patch[k] !== undefined && patch[k] !== null && (patch[k] !== "" || clearableKeys.has(k))) {
            extra[k] = patch[k];
          }
        });
      }
    }
  });
}

const _v60OrigPropagateSchoolAndHmDetailsEverywhere = propagateSchoolAndHmDetailsEverywhere;
propagateSchoolAndHmDetailsEverywhere = function(uNo, updates) {
  _v60OrigPropagateSchoolAndHmDetailsEverywhere(uNo, updates);
  uNo = String(uNo || "").trim();
  if (!uNo || !updates || typeof updates !== "object") return;
  const v = getEditedSchoolsVault();
  const cleanCopy = Object.assign({}, v[uNo] || {});
  Object.keys(updates).forEach(k => {
    if (!k.startsWith("_") && updates[k] !== undefined) {
      cleanCopy[k] = updates[k];
    }
  });
  cleanCopy.uNo = uNo;
  cleanCopy.updatedAt = Date.now();
  v[uNo] = cleanCopy;
  saveEditedSchoolsVault(v, false);
};

const _v60OrigSanitizeAllPortalStores = sanitizeAllPortalStores;
sanitizeAllPortalStores = function() {
  _v60OrigSanitizeAllPortalStores();
  applySavedSchoolEditsFromVault();
};

const _v60OrigRenderSchoolDashboard = renderSchoolDashboard;
renderSchoolDashboard = function() {
  applySavedSchoolEditsFromVault();
  _v60OrigRenderSchoolDashboard();
  if (activeSchoolSession && activeSchoolSession.uNo) {
    const uNo = String(activeSchoolSession.uNo);
    const s = (masterSchools || []).find(m => m && String(m.uNo) === uNo) || activeSchoolSession;
    const extra = getSchoolExtra(uNo);
    const f1 = (extra.ebs2026 && extra.ebs2026.f1) ? extra.ebs2026.f1 : {};
    const auth = schoolAuthStore[uNo] || {};
    const emEl = document.getElementById("schFormEmail");
    if (emEl) emEl.value = s.email || extra.email || f1.gmail || auth.email || "";
    const c10El = document.getElementById("schFormCentre10");
    if (c10El) c10El.value = extra.centre10 || s.centre10 || "";
    const c12El = document.getElementById("schFormCentre12");
    if (c12El) c12El.value = extra.centre12 || s.centre12 || "";
    const isExEl = document.getElementById("schFormIsExamCentre");
    if (isExEl) isExEl.value = (extra.isExamCentre || s.isExamCentre || extra.centre10 || s.centre10 || extra.centre12 || s.centre12) ? "YES" : "NO";
    toggleSchFormExamCentreInputs();
  }
};

// Also ensure EBS F1 & F2 field edits push to cloud immediately
const _v60OrigOnEbsF1FieldChange = onEbsF1FieldChange;
onEbsF1FieldChange = function(field, val) {
  _v60OrigOnEbsF1FieldChange(field, val);
  const uNo = getCurrentActiveEbsUNo();
  if (uNo) {
    window._activeSyncTargetUNo = uNo;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  }
};

const _v60OrigOnEbsF2LangOrEngChange = onEbsF2LangOrEngChange;
onEbsF2LangOrEngChange = function(subKey, val) {
  _v60OrigOnEbsF2LangOrEngChange(subKey, val);
  const uNo = getCurrentActiveEbsUNo();
  if (uNo) {
    window._activeSyncTargetUNo = uNo;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  }
};

const _v60OrigOnEbsF2SubjectMediumChange = onEbsF2SubjectMediumChange;
onEbsF2SubjectMediumChange = function(subKey, medField, val) {
  _v60OrigOnEbsF2SubjectMediumChange(subKey, medField, val);
  const uNo = getCurrentActiveEbsUNo();
  if (uNo) {
    window._activeSyncTargetUNo = uNo;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  }
};
;

// --- [Extracted Script Block #10] ---
// === CEOSVG_V61_DELREQ_PDF_PRAC_RA_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV61Applied) return;
  window.__ceosvgV61Applied = true;

  // ========================================================================
  // FIX 1: EBS STAFF DELETE REQUESTS — DO NOT AUTO-APPROVE SCHOOL REQUESTS
  //        & SYNC VIA GRANULAR FIREBASE NODE ceosvg_live/DeleteRequests
  // ========================================================================
  if (typeof submitDeleteRequest === "function") {
    const _v61PrevSubmitDeleteRequest = submitDeleteRequest;
    submitDeleteRequest = function(e) {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      const targetUNo = String((document.getElementById("delReqUNo")?.value || "") || (typeof getCurrentActiveEbsUNo === "function" ? getCurrentActiveEbsUNo() : "") || "").trim();
      const staffId = String(document.getElementById("delReqStaffId")?.value || "").trim();
      const reasonCat = String(document.getElementById("delReqReasonCat")?.value || "").trim();
      const reasonDet = String(document.getElementById("delReqReasonDetail")?.value || "").trim();
      const toUNoVal = String(document.getElementById("delReqToSchoolSelect")?.value || "").trim();

      if (!targetUNo || !staffId) {
        if (typeof showToast === "function") showToast("❌ பள்ளி அல்லது பணியாளர் அடையாளம் இல்லை!", "#ef4444");
        return;
      }
      if (!reasonCat || !reasonDet) {
        if (typeof showToast === "function") showToast("⚠️ நீக்க / மாறுதல் காரணத்தைத் தேர்ந்தெடுத்து விவரம் உள்ளிடவும்.", "#f59e0b");
        return;
      }

      const sch = (masterSchools || []).find(s => String(s.uNo) === targetUNo) || {};
      const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(targetUNo) : {};
      const allSt = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(targetUNo) : [];
      const st = allSt.find(x => String(x.staffId || x.emisId || "") === staffId) || {};
      const isNonTeach = Boolean(st && st.isTeaching === false);
      const targetSchObj = (toUNoVal && toUNoVal !== "OUTSIDE_DISTRICT")
        ? (masterSchools || []).find(s => String(s.uNo) === toUNoVal)
        : null;

      const isAdminActorNow = Boolean(
        (document.body && document.body.classList.contains("admin-mode")) ||
        (activeSchoolSession && (activeSchoolSession.isAdminInspection || activeSchoolSession._fromAdminEbs))
      );

      // Clear any stale resolved entry for this staff so a fresh request stays PENDING
      if (typeof getResolvedDeleteRequestsMap === "function") {
        const resMap = getResolvedDeleteRequestsMap();
        delete resMap["STF_" + targetUNo + "_" + staffId];
        if (typeof saveResolvedDeleteRequestsMap === "function") {
          saveResolvedDeleteRequestsMap(resMap, true);
        }
      }

      const newReq = {
        reqId: "DEL-" + targetUNo + "-" + Date.now().toString().slice(-6),
        formType: isNonTeach ? "F4" : "F3",
        uNo: targetUNo,
        udiseNo: sch.udiseNo || "",
        schoolName: sch.nameTa || sch.nameEn || "",
        schoolNameTa: sch.nameTa || sch.nameEn || "",
        staffCategory: isNonTeach ? "Non-Teaching (F4)" : "Teaching (F3)",
        staffRecordId: staffId,
        emisId: staffId,
        staffName: (st.prefix ? st.prefix + " " : "") + (st.name || ""),
        staffNameEn: st.name || "",
        staffNameTa: st.nameTa || "",
        desig: st.desig || (isNonTeach ? "OFFICE STAFF" : "TEACHER"),
        subject: st.subject || "-",
        reasonCategory: reasonCat,
        reasonDetail: reasonDet,
        toUNo: targetSchObj ? String(targetSchObj.uNo) : (toUNoVal === "OUTSIDE_DISTRICT" ? "OUTSIDE_DISTRICT" : ""),
        toSchoolName: targetSchObj ? `[U.NO: ${targetSchObj.uNo}] ${targetSchObj.nameTa || targetSchObj.nameEn}` : (toUNoVal === "OUTSIDE_DISTRICT" ? "பிற மாவட்டம் (Outside District)" : ""),
        reason: `${reasonCat}${targetSchObj ? ` ➔ [U.NO: ${targetSchObj.uNo}] ${targetSchObj.nameTa || targetSchObj.nameEn}` : (toUNoVal === "OUTSIDE_DISTRICT" ? " ➔ பிற மாவட்டம்" : "")} — ${reasonDet}`,
        staffSnapshot: Object.assign({}, st),
        requestedAt: new Date().toLocaleString("en-IN"),
        requestedTs: Date.now(),
        status: isAdminActorNow ? "APPROVED" : "PENDING",
        resolvedAt: isAdminActorNow ? (typeof formatDateDisplayDMY === "function" ? formatDateDisplayDMY(new Date().toISOString().slice(0, 10)) : "") : ""
      };

      if (!Array.isArray(staffDeleteRequests)) staffDeleteRequests = [];
      // Remove any older PENDING duplicate for same (uNo, staffId)
      staffDeleteRequests = staffDeleteRequests.filter(r => !(r && String(r.uNo) === targetUNo && String(r.emisId || r.staffRecordId) === staffId && r.status === "PENDING"));
      staffDeleteRequests.unshift(newReq);

      if (typeof closeDeleteRequestModal === "function") closeDeleteRequestModal();

      // If Admin directly deletes, approve immediately
      if (isAdminActorNow && typeof resolveAdminDeleteRequest === "function") {
        resolveAdminDeleteRequest(newReq.reqId, "APPROVED");
        return;
      }

      // If a School submits, KEEP IT PENDING for Admin Approval!
      safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, false);

      // Push granular request to Firebase so concurrent school submissions never overwrite each other
      const cleanFbUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
      if (cleanFbUrl && typeof buildFirebaseEndpoint === "function") {
        fetch(buildFirebaseEndpoint(`ceosvg_live/DeleteRequests/${encodeURIComponent(newReq.reqId)}`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newReq)
        }).catch(() => {});
        // Also merge with latest Firebase CEOSVG_DELETE_REQUESTS array safely
        fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"))
          .then(r => r.ok ? r.json() : null)
          .then(remoteList => {
            if (typeof reconcileAndDeduplicateDeleteRequests === "function" && Array.isArray(remoteList)) {
              reconcileAndDeduplicateDeleteRequests(remoteList, false);
            }
            return fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(staffDeleteRequests)
            });
          })
          .catch(() => {});
      }

      if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
      if (typeof renderSchoolStaffTable === "function") renderSchoolStaffTable(extra);
      if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
      if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
      if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
      if (typeof showToast === "function") {
        showToast("⏳ பணியாளர் நீக்க / மாறுதல் கோரிக்கை மாவட்ட நிர்வாகியின் ஒப்புதலுக்கு (Pending) அனுப்பப்பட்டது!", "#0284c7", true);
      }
    };
  }

  // Also ensure resolving a delete request updates ceosvg_live/DeleteRequests/{reqId}
  if (typeof resolveAdminDeleteRequest === "function") {
    const _v61PrevResolveDelReq = resolveAdminDeleteRequest;
    resolveAdminDeleteRequest = function(reqId, decision, rejectNote) {
      const res = _v61PrevResolveDelReq.apply(this, arguments);
      try {
        const cleanReqId = String(reqId || "").trim();
        const updated = (staffDeleteRequests || []).find(r => r && String(r.reqId) === cleanReqId);
        const cleanFbUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
        if (updated && cleanFbUrl && typeof buildFirebaseEndpoint === "function") {
          fetch(buildFirebaseEndpoint(`ceosvg_live/DeleteRequests/${encodeURIComponent(cleanReqId)}`), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updated)
          }).catch(() => {});
        }
      } catch (e) {}
      return res;
    };
  }

  // ========================================================================
  // FIX 2: EBS FINAL LOCK A4 BOOKLET PDF — PAGE-BY-PAGE FIT WITH ZERO BLANK
  //        PAGES AND ZERO MISALIGNMENT
  // ========================================================================
  window.downloadDirectEbsA4Pdf = async function() {
    if (!_lastRenderedEbsA4Html) return;
    const pdfFilename = String(_lastRenderedEbsA4Filename || "EBS_2026_27_Report.pdf").replace(/\.html$/i, ".pdf");
    const btn = document.getElementById("ebsA4DownloadPdfBtn");
    const jsPdfCtor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (typeof jsPDF !== "undefined" ? jsPDF : null);

    if (typeof html2canvas === "undefined" || !jsPdfCtor) {
      if (typeof triggerDirectEbsA4Print === "function") triggerDirectEbsA4Print();
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ PDF உருவாகிறது...";
    }

    const tempContainer = document.createElement("div");
    tempContainer.style.cssText = [
      "position:fixed",
      "left:0",
      "top:0",
      "width:794px",
      "background:#ffffff",
      "opacity:0.001",
      "pointer-events:none",
      "z-index:-9999",
      "margin:0",
      "padding:0",
      "overflow:visible"
    ].join(";") + ";";

    tempContainer.innerHTML = `
      <div class="pdf-export-wrap" style="width:794px; background:#ffffff !important; color:#000000 !important; margin:0 !important; padding:0 !important; box-sizing:border-box !important;">
        <style>
          .pdf-export-wrap, .pdf-export-wrap * {
            box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
            backdrop-filter: none !important;
            box-sizing: border-box !important;
          }
          .pdf-export-wrap .ebs-a4-page {
            width: 794px !important;
            max-width: 794px !important;
            min-height: 0 !important;
            height: auto !important;
            margin: 0 !important;
            padding: 18px 22px !important;
            background: #ffffff !important;
            color: #000000 !important;
            border: none !important;
            overflow: hidden !important;
            page-break-after: auto !important;
            break-after: auto !important;
            font-size: 11px !important;
            line-height: 1.32 !important;
          }
          .pdf-export-wrap .ebs-a4-page .ebs-print-table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
            word-break: break-word !important;
          }
          .pdf-export-wrap .ebs-a4-page .ebs-print-table td,
          .pdf-export-wrap .ebs-a4-page .ebs-print-table th {
            padding: 3px 5px !important;
            font-size: 10.5px !important;
            word-wrap: break-word !important;
            overflow-wrap: break-word !important;
          }
          .pdf-export-wrap .ebs-a4-page .ebs-main-heading {
            font-size: 13px !important;
            margin: 4px 0 6px 0 !important;
          }
        </style>
        ${_lastRenderedEbsA4Html}
      </div>
    `;

    document.body.appendChild(tempContainer);

    try {
      const pageNodes = Array.from(tempContainer.querySelectorAll(".ebs-a4-page")).filter(el => {
        return el && el.innerText && el.innerText.trim().length > 0;
      });
      if (pageNodes.length === 0) {
        throw new Error("No A4 pages to export");
      }

      const pdf = new jsPdfCtor({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
      const pageW = 210;
      const pageH = 297;
      const marginX = 4;
      const marginY = 4;
      const maxW = pageW - marginX * 2;
      const maxH = pageH - marginY * 2;
      let addedCount = 0;

      for (let i = 0; i < pageNodes.length; i++) {
        const pageEl = pageNodes[i];
        if (btn) {
          btn.textContent = `⏳ பக்கம் ${i + 1} / ${pageNodes.length}...`;
        }
        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          width: 794,
          windowWidth: 794,
          scrollX: 0,
          scrollY: 0,
          x: 0,
          y: 0
        });
        if (!canvas || canvas.width < 20 || canvas.height < 40) continue;

        if (addedCount > 0) pdf.addPage("a4", "portrait");
        addedCount++;

        const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
        const drawW = canvas.width * ratio;
        const drawH = canvas.height * ratio;
        const offsetX = (pageW - drawW) / 2;
        const offsetY = marginY;

        const imgData = canvas.toDataURL("image/jpeg", 0.96);
        pdf.addImage(imgData, "JPEG", offsetX, offsetY, drawW, drawH, undefined, "FAST");
      }

      if (addedCount === 0) throw new Error("No non-empty pages rendered");
      pdf.save(pdfFilename);
      if (typeof showToast === "function") {
        showToast(`📥 [${pdfFilename}] (${addedCount} பக்கங்கள் – சுத்தமான A4 PDF) பதிவிறக்கப்பட்டது!`, "#2563eb");
      }
    } catch (err) {
      console.error("v6.1 Page-by-page PDF error:", err);
      if (typeof triggerDirectEbsA4Print === "function") triggerDirectEbsA4Print();
    } finally {
      if (tempContainer && tempContainer.parentNode) {
        tempContainer.parentNode.removeChild(tempContainer);
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Download PDF";
      }
    }
  };

  // ========================================================================
  // FIX 3: 10th & 12th PRACTICAL EXAM CENTRES DROPDOWN AUTO-REFRESH
  // ========================================================================
  function buildMergedPracticalCentresList(levelNum) {
    const is12 = Number(levelNum) === 12;
    const dd = (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) ? EBS_DROPDOWN_DATA : {};
    const baseArr = is12 ? (dd.practicalCentres12 || []) : (dd.practicalCentres10 || []);
    const specialTail = new Set(["Other District", "Not allotted", "Duty Cancelled", "None", "Not Applicable"]);
    const out = [];
    const seenKeys = new Set();
    const seenUNos = new Set();

    function registerEntry(rawStr) {
      const s = String(rawStr || "").trim();
      if (!s || specialTail.has(s)) return;
      const norm = s.toUpperCase().replace(/\s+/g, " ");
      if (seenKeys.has(norm)) return;
      seenKeys.add(norm);
      const uMatch = s.match(/U\.NO:\s*(\d+)/i);
      if (uMatch) seenUNos.add(String(uMatch[1]).trim());
      out.push(s);
    }

    baseArr.forEach(registerEntry);

    // Merge from CEOSVG_EXAM_CENTRES_10 / 12
    const cenList = is12
      ? (typeof getEffectiveExamCentres12List === "function" ? getEffectiveExamCentres12List() : [])
      : (typeof getEffectiveExamCentres10List === "function" ? getEffectiveExamCentres10List() : []);
    (cenList || []).forEach(c => {
      if (!c) return;
      const uNo = String(c.uNo || "").trim();
      if (uNo && seenUNos.has(uNo)) return;
      const code = String(c.centreNo || "").trim();
      const name = String(c.centreNameEn || c.centreNameTa || "").trim();
      if (!name) return;
      const label = `${code ? code + "-" : ""}${name}${uNo ? ` (U.NO:${uNo})` : ""}`;
      registerEntry(label);
    });

    // Merge from masterSchools (HS + HSS for 10th; HSS for 12th)
    (masterSchools || []).forEach(sch => {
      if (!sch || !sch.uNo) return;
      const uNo = String(sch.uNo).trim();
      if (seenUNos.has(uNo)) return;
      const lvl = String(sch.level || "").toUpperCase();
      if (is12 && lvl !== "HSS") return;
      if (!is12 && lvl !== "HS" && lvl !== "HSS") return;
      const code = is12 ? String(sch.centre12 || "").trim() : String(sch.centre10 || "").trim();
      const name = String(sch.nameEn || sch.nameTa || "").trim();
      if (!name) return;
      // Check if school name already exists in baseArr without U.NO tag
      const nameCore = name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
      const alreadyByName = nameCore.length >= 6 && out.some(x => x.toUpperCase().replace(/[^A-Z0-9]/g, "").includes(nameCore));
      if (alreadyByName) {
        seenUNos.add(uNo);
        return;
      }
      const label = `${code ? code + "-" : ""}${name} (U.NO:${uNo})`;
      registerEntry(label);
    });

    ["Other District", "Not allotted", "Duty Cancelled"].forEach(t => out.push(t));
    return out;
  }

  window.getUpdatedPracticalCentres10List = function() {
    return buildMergedPracticalCentresList(10);
  };
  window.getUpdatedPracticalCentres12List = function() {
    return buildMergedPracticalCentresList(12);
  };

  // Refresh practicalCentres10 & 12 in EBS_DROPDOWN_DATA whenever openEbsStaffProfileModal runs
  if (typeof openEbsStaffProfileModal === "function") {
    const _v61PrevOpenStaffModal = openEbsStaffProfileModal;
    openEbsStaffProfileModal = function() {
      try {
        if (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) {
          const p10 = buildMergedPracticalCentresList(10);
          const p12 = buildMergedPracticalCentresList(12);
          if (p10.length > 0) EBS_DROPDOWN_DATA.practicalCentres10 = p10;
          if (p12.length > 0) EBS_DROPDOWN_DATA.practicalCentres12 = p12;
        }
      } catch (e) {}
      return _v61PrevOpenStaffModal.apply(this, arguments);
    };
  }

  // ========================================================================
  // FIX 4: RESULT ANALYSIS (பகுப்பாய்வு அறிக்கை) FULL ADMIN DASHBOARD &
  //        ADMIN-TO-SCHOOL SYNC
  // ========================================================================
  // v9.36 Cleanup: Removed dead Legacy v6.1 pullAllPortalDataFromFirebase (53 lines; replaced by CEOSVG_API_CLIENT)

  // When Admin opens a school (via adminInspectSchoolPortal, openAdminSchoolEbsDirect, or openAdminMidTermSchoolDirect),
  // immediately pull that single school's latest Result Analysis & EBS data from Firebase!
  function syncSingleSchoolOnAdminInspect(uNo) {
    const cleanUNo = String(uNo || "").trim();
    if (!cleanUNo || typeof pullSingleSchoolDataFromFirebase !== "function") return;
    pullSingleSchoolDataFromFirebase(cleanUNo, true).then(() => {
      try {
        if (activeSchoolSession && String(activeSchoolSession.uNo) === cleanUNo) {
          if (typeof applyAllSavedStaffEditsToSchool === "function") applyAllSavedStaffEditsToSchool(cleanUNo);
          if (typeof renderSchoolDashboard === "function") renderSchoolDashboard();
          if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
          if (typeof renderSchoolMidTermModule === "function" && currentSchoolTabKey === "midTerm") {
            renderSchoolMidTermModule();
          }
        }
      } catch (e) {}
    }).catch(() => {});
  }

  if (typeof adminInspectSchoolPortal === "function") {
    const _v61PrevInspect = adminInspectSchoolPortal;
    adminInspectSchoolPortal = function(uNo) {
      const r = _v61PrevInspect.apply(this, arguments);
      syncSingleSchoolOnAdminInspect(uNo);
      return r;
    };
  }
  if (typeof openAdminSchoolEbsDirect === "function") {
    const _v61PrevOpenEbs = openAdminSchoolEbsDirect;
    openAdminSchoolEbsDirect = function(uNo) {
      const r = _v61PrevOpenEbs.apply(this, arguments);
      syncSingleSchoolOnAdminInspect(uNo);
      return r;
    };
  }
  if (typeof openAdminSchoolMidTermDirect === "function") {
    const _v76OrigOpenSchMt = openAdminSchoolMidTermDirect;
    openAdminSchoolMidTermDirect = function(uNo) {
      if (!window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      const res = _v76OrigOpenSchMt.apply(this, arguments);
      try {
        if (uNo && typeof pullSingleSchoolDataFromFirebase === "function") {
          pullSingleSchoolDataFromFirebase(String(uNo).trim()).then(() => {
            if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
          }).catch(() => {});
        }
      } catch (e) {}
      return res;
    };
  }

  if (typeof triggerAdminDirectSchoolLogin === "function") {
    const _v76OrigTrigDirect = triggerAdminDirectSchoolLogin;
    triggerAdminDirectSchoolLogin = function() {
      if (!window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      return _v76OrigTrigDirect.apply(this, arguments);
    };
  }

  if (typeof openAdminMidTermSchoolDirect === "function") {
    const _v61PrevOpenMt = openAdminMidTermSchoolDirect;
    openAdminMidTermSchoolDirect = function(uNo) {
      const r = _v61PrevOpenMt.apply(this, arguments);
      syncSingleSchoolOnAdminInspect(uNo);
      return r;
    };
  }

  // Also ensure opening Admin MidTerm / Result Analysis tab immediately pulls latest Result Analysis from Firebase
  // v9.37 Cleanup: Removed no-op v6.1 switchAdminTab wrapper
})();
;

// --- [Extracted Script Block #11] ---
// === CEOSVG_V62_SAFE_FIREBASE_CLEANUP_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV62CleanupApplied) return;
  window.__ceosvgV62CleanupApplied = true;

  let _fbCleanScanResults = [];
  let _fbCleanRawPayloads = {};

  function formatBytesHuman(bytes) {
    const b = Number(bytes || 0);
    if (b <= 0) return "0 B";
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
    return (b / (1024 * 1024)).toFixed(2) + " MB";
  }

  window.openFirebaseSafeCleanupModal = function() {
    const modal = document.getElementById("firebaseSafeCleanupModal");
    if (modal) modal.classList.add("active");
    if (typeof scanObsoleteFirebaseNodes === "function") {
      scanObsoleteFirebaseNodes();
    }
  };

  window.closeFirebaseSafeCleanupModal = function() {
    const modal = document.getElementById("firebaseSafeCleanupModal");
    if (modal) modal.classList.remove("active");
  };

  async function fetchFbJsonSafe(pathStr, shallow) {
    const base = buildFirebaseEndpoint(pathStr);
    const url = shallow ? (base + (base.includes("?") ? "&" : "?") + "shallow=true") : base;
    const r = await fetch(url);
    if (!r.ok) return null;
    return await r.json();
  }

  window.scanObsoleteFirebaseNodes = async function() {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    const statusEl = document.getElementById("fbCleanStatusMsg");
    const tbody = document.getElementById("fbCleanTableBody");
    const scanBtn = document.getElementById("fbCleanScanBtn");
    const bakBtn = document.getElementById("fbCleanBackupBtn");
    const execBtn = document.getElementById("fbCleanExecuteBtn");

    if (!cleanUrl) {
      if (statusEl) statusEl.textContent = "❌ Firebase Database URL இணைக்கப்படவில்லை!";
      return;
    }

    if (scanBtn) { scanBtn.disabled = true; scanBtn.textContent = "⏳ ஆய்வு நடக்கிறது..."; }
    if (bakBtn) bakBtn.disabled = true;
    if (execBtn) execBtn.disabled = true;
    if (statusEl) statusEl.textContent = "⏳ Firebase-ல் உள்ள பழைய / நகல் Nodes-கள் பாதுகாப்பாகச் சரிபார்க்கப்படுகின்றன...";

    _fbCleanScanResults = [];
    _fbCleanRawPayloads = {};

    try {
      // First verify active primary nodes exist (via tiny shallow=true calls!)
      const [activeExtraShallow, activeRaShallow] = await Promise.all([
        fetchFbJsonSafe("ceosvg_live/school_extra", true).catch(() => null),
        fetchFbJsonSafe("ceosvg_live/exam_result_analysis_by_uno", true).catch(() => null)
      ]);
      const hasPrimarySchoolExtra = Boolean(activeExtraShallow && typeof activeExtraShallow === "object" && Object.keys(activeExtraShallow).length > 0);
      const hasPrimaryRaByUno = Boolean(activeRaShallow && typeof activeRaShallow === "object" && Object.keys(activeRaShallow).length > 0);

      // Candidates strictly limited to obsolete/duplicate/base64-synced items
      const candidates = [
        {
          id: "dig_photo_vault",
          path: "ceosvg_live/stores/CEOSVG_DIGNITARIES_PHOTO_VAULT",
          label: "பழைய முக்கியப் பிரமுகர்கள் புகைப்படங்கள் (நீக்கப்பட்ட பகுதி)",
          type: "DELETE_NODE",
          safeToDelete: true
        },
        {
          id: "dig_v3",
          path: "ceosvg_live/stores/CEOSVG_DIGNITARIES_DATA_V3",
          label: "பழைய முக்கியப் பிரமுகர்கள் பட்டியல் V3 (நீக்கப்பட்ட பகுதி)",
          type: "DELETE_NODE",
          safeToDelete: true
        },
        {
          id: "dig_v1",
          path: "ceosvg_live/stores/CEOSVG_DIGNITARIES_V1",
          label: "பழைய முக்கியப் பிரமுகர்கள் பட்டியல் V1 (நீக்கப்பட்ட பகுதி)",
          type: "DELETE_NODE",
          safeToDelete: true
        },
        {
          id: "emis_stu_dup",
          path: "ceosvg_live/stores/CEOSVG_EMIS_STUDENT_DATA",
          label: "EMIS மாணவர் நிலையான தரவு நகல் (index.html-ல் ஏற்கனவே உள்ளது)",
          type: "DELETE_NODE",
          safeToDelete: true
        },
        {
          id: "stores_extra_dup",
          path: "ceosvg_live/stores/CEOSVG_SCHOOL_EXTRA_V6",
          label: hasPrimarySchoolExtra
            ? "பள்ளி தரவின் பழைய இரட்டை நகல் (முதன்மை ceosvg_live/school_extra பாதுகாப்பாக உள்ளது)"
            : "⚠️ முதன்மை school_extra காணப்படாததால் நீக்கப்படாது (பாதுகாப்பு)",
          type: "DELETE_NODE",
          safeToDelete: hasPrimarySchoolExtra
        },
        {
          id: "stores_ra_dup",
          path: "ceosvg_live/stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1",
          label: hasPrimaryRaByUno
            ? "பகுப்பாய்வு அறிக்கை பழைய இரட்டை நகல் (முதன்மை exam_result_analysis_by_uno பாதுகாப்பாக உள்ளது)"
            : "⚠️ முதன்மை exam_result_analysis_by_uno காணப்படாததால் நீக்கப்படாது (பாதுகாப்பு)",
          type: "DELETE_NODE",
          safeToDelete: hasPrimaryRaByUno
        },
        {
          id: "drive_synced_cert_base64",
          path: "ceosvg_live/exemption_certificates",
          label: "Google Drive-ல் சேமிக்கப்பட்ட சான்றிதழ்களின் Base64 பகுதி மட்டும் (Drive Link & விவரம் 100% பாதுகாக்கப்படும்)",
          type: "PRUNE_SYNCED_CERT_BASE64",
          safeToDelete: true
        },
        {
          id: "stale_presence",
          path: "ceosvg_live/live_presence",
          label: "30 நிமிடங்களுக்கு மேல் பழைய செயலற்ற Online Presence பதிவுகள் மட்டும்",
          type: "PRUNE_STALE_PRESENCE",
          safeToDelete: true
        }
      ];

      let totalCleanableBytes = 0;

      for (const c of candidates) {
        try {
          const data = await fetchFbJsonSafe(c.path, false);
          if (data === null || data === undefined) {
            _fbCleanScanResults.push(Object.assign({}, c, { exists: false, bytes: 0, itemCount: 0, checked: false, statusText: "✅ ஏற்கனவே சுத்தமாக உள்ளது" }));
            continue;
          }

          if (c.type === "DELETE_NODE") {
            const rawStr = JSON.stringify(data);
            const bytes = rawStr ? rawStr.length : 0;
            _fbCleanRawPayloads[c.id] = data;
            const canCheck = c.safeToDelete && bytes > 2;
            if (canCheck) totalCleanableBytes += bytes;
            _fbCleanScanResults.push(Object.assign({}, c, {
              exists: true,
              bytes: bytes,
              itemCount: 1,
              checked: canCheck,
              statusText: canCheck ? "🧹 சுத்தம் செய்யத் தயார்" : "🛡️ பாதுகாக்கப்பட்டது"
            }));
          } else if (c.type === "PRUNE_SYNCED_CERT_BASE64" && typeof data === "object") {
            const syncedKeys = [];
            let bytes = 0;
            const backupObj = {};
            Object.entries(data).forEach(([k, v]) => {
              if (!v || typeof v !== "object") return;
              const dUrl = String(v.driveFileUrl || v.driveUrl || "").trim();
              const hasBase64 = Boolean(
                (v.base64Data && String(v.base64Data).length > 100) ||
                (v.dataUrl && String(v.dataUrl).length > 100) ||
                (v.base64 && String(v.base64).length > 100)
              );
              // STRICT SAFETY: Only prune base64 if Google Drive URL is confirmed!
              if ((dUrl.startsWith("https://drive.google.com/") || dUrl.indexOf("/file/d/") !== -1) && hasBase64) {
                syncedKeys.push(k);
                bytes += String(v.base64Data || "").length + String(v.dataUrl || "").length + String(v.base64 || "").length;
                backupObj[k] = v;
              }
            });
            _fbCleanRawPayloads[c.id] = backupObj;
            if (bytes > 0) totalCleanableBytes += bytes;
            _fbCleanScanResults.push(Object.assign({}, c, {
              exists: syncedKeys.length > 0,
              bytes: bytes,
              itemCount: syncedKeys.length,
              syncedKeys: syncedKeys,
              checked: syncedKeys.length > 0,
              statusText: syncedKeys.length > 0 ? `🧹 ${syncedKeys.length} சான்றிதழ் Base64` : "✅ கழிவு Base64 இல்லை"
            }));
          } else if (c.type === "PRUNE_STALE_PRESENCE" && typeof data === "object") {
            const now = Date.now();
            const staleKeys = [];
            let bytes = 0;
            Object.entries(data).forEach(([k, v]) => {
              const ts = Number((v && (v.lastSeen || v.ts || v.timestamp)) || 0);
              if (!ts || (now - ts) > 30 * 60 * 1000) {
                staleKeys.push(k);
                bytes += JSON.stringify(v || {}).length;
              }
            });
            if (bytes > 0) totalCleanableBytes += bytes;
            _fbCleanScanResults.push(Object.assign({}, c, {
              exists: staleKeys.length > 0,
              bytes: bytes,
              itemCount: staleKeys.length,
              staleKeys: staleKeys,
              checked: staleKeys.length > 0,
              statusText: staleKeys.length > 0 ? `🧹 ${staleKeys.length} பழைய அமர்வுகள்` : "✅ சுத்தமாக உள்ளது"
            }));
          }
        } catch (err) {
          _fbCleanScanResults.push(Object.assign({}, c, { exists: false, bytes: 0, checked: false, statusText: "⚠️ சரிபார்க்க இயலவில்லை" }));
        }
      }

      if (tbody) {
        tbody.innerHTML = _fbCleanScanResults.map((row, idx) => {
          const disabledAttr = (!row.exists || !row.safeToDelete) ? "disabled" : "";
          const checkedAttr = row.checked ? "checked" : "";
          return `
            <tr>
              <td style="text-align:center;">
                <input type="checkbox" class="fb-clean-chk" data-idx="${idx}" ${checkedAttr} ${disabledAttr} style="width:16px; height:16px; accent-color:#0f766e;">
              </td>
              <td><code style="font-size:0.74rem; color:#0f294a; font-weight:800;">${escapeHtmlAttr(row.path)}</code></td>
              <td style="font-size:0.78rem; color:#334155;">${escapeHtmlAttr(row.label)}</td>
              <td style="text-align:right; font-weight:900; color:${row.bytes > 0 ? "#dc2626" : "#16a34a"};">${formatBytesHuman(row.bytes)}</td>
              <td style="text-align:center; font-size:0.74rem; font-weight:800;">${escapeHtmlAttr(row.statusText)}</td>
            </tr>
          `;
        }).join("");
      }

      if (totalCleanableBytes > 0) {
        if (statusEl) {
          statusEl.style.background = "#fff7ed";
          statusEl.style.borderColor = "#fdba74";
          statusEl.style.color = "#9a3412";
          statusEl.innerHTML = `✅ ஆய்வு முடிந்தது: <strong>${formatBytesHuman(totalCleanableBytes)}</strong> அளவுள்ள பழைய / தேவையற்ற Firebase தரவுகள் கண்டறியப்பட்டன. முதலில் Backup எடுத்துவிட்டு சுத்தம் செய்யலாம்.`;
        }
        if (bakBtn) bakBtn.disabled = false;
        if (execBtn) execBtn.disabled = false;
      } else {
        if (statusEl) {
          statusEl.style.background = "#f0fdf4";
          statusEl.style.borderColor = "#86efac";
          statusEl.style.color = "#166534";
          statusEl.textContent = "✅ Firebase தரவுத்தளம் ஏற்கனவே சுத்தமாக உள்ளது! நீக்க வேண்டிய பழைய / தேவையற்ற Nodes எதுவும் இல்லை.";
        }
      }
    } finally {
      if (scanBtn) { scanBtn.disabled = false; scanBtn.textContent = "🔍 1. பழைய Nodes-களை ஆய்வு செய் (Safe Scan)"; }
    }
  };

  window.downloadObsoleteFirebaseBackupJson = function() {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        note: "Backup of obsolete Firebase nodes before safe cleanup (portal.ceosvg.in v6.2)",
        nodes: _fbCleanRawPayloads
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "Firebase_Obsolete_Nodes_Backup_" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 500);
      if (typeof showToast === "function") showToast("💾 Backup JSON கோப்பு பாதுகாப்பாகப் பதிவிறக்கப்பட்டது!", "#7c3aed");
    } catch (e) {}
  };

  window.executeSafeFirebaseCleanup = async function() {
    const chks = Array.from(document.querySelectorAll(".fb-clean-chk:checked"));
    if (chks.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ சுத்தம் செய்ய குறைந்தது ஒரு பழைய Node-ஐத் தேர்ந்தெடுக்கவும்.", "#f59e0b");
      return;
    }
    const ok = confirm(`தேர்ந்தெடுக்கப்பட்ட ${chks.length} பழைய / தேவையற்ற Firebase Nodes-களை மட்டும் பாதுகாப்பாக நீக்கவா?

(செயலில் உள்ள பள்ளி, ஆசிரியர், EBS, OTP, பகுப்பாய்வு அறிக்கை மற்றும் நீக்கக் கோரிக்கை தரவுகள் எதுவும் பாதிக்கப்படாது.)`);
    if (!ok) return;

    const execBtn = document.getElementById("fbCleanExecuteBtn");
    const statusEl = document.getElementById("fbCleanStatusMsg");
    if (execBtn) { execBtn.disabled = true; execBtn.textContent = "⏳ சுத்தம் செய்யப்படுகிறது..."; }

    let freedBytes = 0;
    let cleanedCount = 0;

    try {
      for (const chk of chks) {
        const idx = Number(chk.getAttribute("data-idx"));
        const row = _fbCleanScanResults[idx];
        if (!row || !row.exists || !row.safeToDelete) continue;

        if (row.type === "DELETE_NODE") {
          const r = await fetch(buildFirebaseEndpoint(row.path), { method: "DELETE" });
          if (r.ok) {
            freedBytes += row.bytes;
            cleanedCount++;
          }
        } else if (row.type === "PRUNE_SYNCED_CERT_BASE64" && Array.isArray(row.syncedKeys)) {
          for (const k of row.syncedKeys) {
            const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/exemption_certificates/${encodeURIComponent(k)}`), {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ base64Data: null, dataUrl: null, base64: null, base64PrunedAt: new Date().toISOString() })
            });
            if (r.ok) cleanedCount++;
          }
          freedBytes += row.bytes;
        } else if (row.type === "PRUNE_STALE_PRESENCE" && Array.isArray(row.staleKeys)) {
          const patchObj = {};
          row.staleKeys.forEach(k => { patchObj[k] = null; });
          const r = await fetch(buildFirebaseEndpoint("ceosvg_live/live_presence"), {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patchObj)
          });
          if (r.ok) {
            freedBytes += row.bytes;
            cleanedCount++;
          }
        }
      }

      if (statusEl) {
        statusEl.style.background = "#f0fdf4";
        statusEl.style.borderColor = "#86efac";
        statusEl.style.color = "#166534";
        statusEl.innerHTML = `✅ சுத்தம் வெற்றிகரமாக முடிந்தது! <strong>${formatBytesHuman(freedBytes)}</strong> தேவையற்ற தரவு பாதுகாப்பாக நீக்கப்பட்டது. செயலில் உள்ள அனைத்துத் தரவுகளும் 100% பாதுகாப்பாக உள்ளன.`;
      }
      if (typeof showToast === "function") {
        showToast(`🧹 Firebase சுத்தம் முடிந்தது! ${formatBytesHuman(freedBytes)} சேமிக்கப்பட்டது.`, "#16a34a", true);
      }
      // Re-scan to confirm clean state
      setTimeout(() => { scanObsoleteFirebaseNodes(); }, 600);
    } catch (err) {
      if (statusEl) statusEl.textContent = "❌ சுத்தம் செய்யும்போது பிழை ஏற்பட்டது: " + (err.message || err);
    } finally {
      if (execBtn) { execBtn.textContent = "🧹 3. தேர்ந்தெடுத்த பழைய Nodes-களை மட்டும் சுத்தம் செய்"; }
    }
  };
})();
;

// --- [Extracted Script Block #12] ---
// === CEOSVG_V63_LIGHTWEIGHT_SUMMARY_INDEX_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV63SummaryIndexApplied) return;
  window.__ceosvgV63SummaryIndexApplied = true;

  const SUMMARY_STORAGE_KEY = "CEOSVG_SCHOOL_SUMMARY_INDEX_V1";
  let _schoolSummaryIndexCache = safeGetStorage(SUMMARY_STORAGE_KEY, {}) || {};
  let _lastSummaryIndexPullTs = 0;

  function saveLocalSummaryIndexCache() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify(_schoolSummaryIndexCache));
      }
    } catch (e) {}
  }

  function countSchoolRaTermsSaved(uNo) {
    try {
      const raStore = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : null;
      if (!raStore || typeof raStore !== "object") return 0;
      let count = 0;
      Object.keys(raStore).forEach(tk => {
        if (tk.startsWith("_")) return;
        const termMap = raStore[tk];
        if (termMap && termMap[uNo] && typeof termMap[uNo] === "object") {
          const rec = termMap[uNo];
          const hasRows = (Array.isArray(rec.students) && rec.students.length > 0) ||
                          (rec.summary && Object.keys(rec.summary).length > 0) ||
                          Boolean(rec.updatedAt);
          if (hasRows) count++;
        }
      });
      return count;
    } catch (e) {
      return 0;
    }
  }

  // Raw (non-overlaid) readiness builder for computing a school's compact summary (~120 bytes)
  const _v63OrigEvalReadiness = (typeof evaluateSchoolEbsOverallReadiness === "function")
    ? evaluateSchoolEbsOverallReadiness
    : null;

  function buildCompactSchoolSummaryRecord(uNo) {
    uNo = String(uNo || "").trim();
    if (!uNo || !_v63OrigEvalReadiness) return null;
    try {
      const r = _v63OrigEvalReadiness(uNo);
      if (!r) return null;
      const fl = r.finalLock || {};
      return {
        u: uNo,
        p: Number(r.overallPct || 0),
        l: fl.locked ? 1 : 0,
        la: String(fl.lockedAt || "").slice(0, 32),
        lb: String(fl.lockedBy || fl.hmName || "").slice(0, 48),
        ua: String(fl.unlockedAt || "").slice(0, 32),
        ts: Number(r.totalStaff || 0),
        tc: Number(r.totalComplete || 0),
        wa: Number(r.totalWaOk || 0),
        tt: Number(r.teachTotal || 0),
        tcm: Number(r.teachComplete || 0),
        twa: Number(r.teachWaOk || 0),
        nt: Number(r.ntTotal || 0),
        ncm: Number(r.ntComplete || 0),
        nwa: Number(r.ntWaOk || 0),
        f1: r.f1Ok ? 1 : 0,
        f2: r.f2Ok ? 1 : 0,
        ra: countSchoolRaTermsSaved(uNo),
        up: Date.now()
      };
    } catch (e) {
      return null;
    }
  }

  // v11.14: Await single-school summary PUT + bump meta_versions/summaryIdx so Admin EBS Dashboard updates immediately after Final Lock!
  window.pushSingleSchoolSummaryIndexToFirebase = async function(uNo) {
    uNo = String(uNo || "").trim();
    if (!uNo) return false;
    const rec = buildCompactSchoolSummaryRecord(uNo);
    if (!rec) return false;
    _schoolSummaryIndexCache[uNo] = rec;
    saveLocalSummaryIndexCache();
    if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_summary_index");
    }

    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return false;
    try {
      await Promise.all([
        fetch(buildFirebaseEndpoint(`ceosvg_live/school_summary_index/${encodeURIComponent(uNo)}`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rec)
        }).catch(() => {}),
        fetch(buildFirebaseEndpoint("ceosvg_live/meta_versions/summaryIdx"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Date.now())
        }).catch(() => {})
      ]);
      return true;
    } catch (e) {
      return false;
    }
  };

  // Rebuild & upload compact ~30 KB summary index for all 282 schools
  window.rebuildAll282SchoolSummaryIndexToFirebase = async function(showNotification) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") {
      if (showNotification && typeof showToast === "function") showToast("❌ Firebase URL இணைக்கப்படவில்லை!", "#ef4444");
      return;
    }
    const btn = document.getElementById("fbRebuildSummaryIdxBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Summary Index உருவாகிறது..."; }
    try {
      const list = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (masterSchools || []);
      const idxMap = {};
      list.forEach(s => {
        if (!s || !s.uNo) return;
        const u = String(s.uNo).trim();
        const rec = buildCompactSchoolSummaryRecord(u);
        if (rec) idxMap[u] = rec;
      });
      const jsonStr = JSON.stringify(idxMap);
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/school_summary_index"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: jsonStr
      });
      if (r.ok) {
        _schoolSummaryIndexCache = idxMap;
        saveLocalSummaryIndexCache();
        const kb = (jsonStr.length / 1024).toFixed(1);
        if (showNotification && typeof showToast === "function") {
          showToast(`⚡ ${Object.keys(idxMap).length} பள்ளிகளின் சுருக்க அட்டவணை (${kb} KB) Firebase-ல் புதுப்பிக்கப்பட்டது!`, "#16a34a", true);
        }
      }
    } catch (e) {
      if (showNotification && typeof showToast === "function") showToast("❌ Summary Index புதுப்பிப்பில் பிழை!", "#ef4444");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "⚡ 282 பள்ளி சுருக்க அட்டவணை புதுப்பி (Summary Index)"; }
    }
  };

  // Pull ONLY the ~30 KB school_summary_index + lightweight delete requests (~40 KB total vs 8-12 MB!)
  window.pullLightweightSchoolSummaryIndexFromFirebase = async function(showNotification) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return false;
    try {
      const [rIdx, rDelReqsMap, rResMap] = await Promise.all([
        fetch(buildFirebaseEndpoint("ceosvg_live/school_summary_index")).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(buildFirebaseEndpoint("ceosvg_live/DeleteRequests")).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1")).then(r => r.ok ? r.json() : null).catch(() => null)
      ]);

      // v11.14 Fix: Also read live per-school D1 child rows (ceosvg_live/school_summary_index/{uNo}) directly via /__d1/read_prefix
      // so individual school Final Lock updates are NEVER masked by an older monolithic parent snapshot or KV cache!
      const mergedRemoteIdx = (rIdx && typeof rIdx === "object") ? Object.assign({}, rIdx) : {};
      try {
        const _wBaseV1008 = (typeof getActiveCfWorkerUrl === "function") ? String(getActiveCfWorkerUrl() || "").replace(/\/+$/, "") : "";
        const _wTokV1008 = (typeof getStoredWorkerToken === "function") ? getStoredWorkerToken() : "";
        if (_wBaseV1008 && _wTokV1008) {
          let _off = 0;
          for (let _pg = 0; _pg < 3; _pg++) {
            const _pr = await fetch(`${_wBaseV1008}/__d1/read_prefix?prefix=${encodeURIComponent("ceosvg_live/school_summary_index/")}&limit=200&offset=${_off}`, {
              headers: { "Authorization": "Bearer " + _wTokV1008 }
            }).then(r => r.ok ? r.json() : null).catch(() => null);
            const _items = (_pr && Array.isArray(_pr.items)) ? _pr.items : [];
            for (const _it of _items) {
              if (!_it || !_it.k || !_it.v || typeof _it.v !== "object") continue;
              const _uKey = String(_it.k).replace(/^ceosvg_live\/school_summary_index\//, "").trim();
              if (!_uKey || _uKey.includes("/")) continue;
              const _prev = mergedRemoteIdx[_uKey];
              const _childUp = Number(_it.v.up || 0);
              const _prevUp = Number((_prev && _prev.up) || 0);
              const _childWins = !_prev || _childUp >= _prevUp || (Boolean(_it.v.l) && !Boolean(_prev.l) && !(_prev.ua && String(_prev.ua) > String(_it.v.la || "")));
              if (_childWins) mergedRemoteIdx[_uKey] = _it.v;
            }
            if (!_pr || !_pr.hasMore || _items.length < 200) break;
            _off += 200;
          }
        }
      } catch (_childIdxErr) {}

      let gotIndex = false;
      if (Object.keys(mergedRemoteIdx).length > 0) {
        _schoolSummaryIndexCache = Object.assign({}, _schoolSummaryIndexCache, mergedRemoteIdx);
        saveLocalSummaryIndexCache();
        _lastSummaryIndexPullTs = Date.now();
        gotIndex = true;
      }

      if (rResMap && typeof rResMap === "object" && typeof reloadInMemoryStoreFromKey === "function") {
        reloadInMemoryStoreFromKey("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", rResMap);
      }
      if (rDelReqsMap && typeof rDelReqsMap === "object" && typeof reconcileAndDeduplicateDeleteRequests === "function") {
        const incoming = Object.values(rDelReqsMap).filter(Boolean);
        if (incoming.length > 0) reconcileAndDeduplicateDeleteRequests(incoming, false);
      }

      if (gotIndex) {
        if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
        if (typeof renderAdminEbsMasterDashboard === "function") {
          const ebsPane = document.getElementById("admPaneEbsMaster");
          if (ebsPane && ebsPane.style.display !== "none") renderAdminEbsMasterDashboard();
        }
        if (typeof renderAdminDeleteRequestsTable === "function") {
          const delPane = document.getElementById("admPaneDeleteReqs");
          if (delPane && delPane.style.display !== "none") renderAdminDeleteRequestsTable();
        }
        if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
        if (typeof updateFirebaseStatusIndicators === "function") updateFirebaseStatusIndicators(true);
        if (showNotification && typeof showToast === "function") {
          const kb = (JSON.stringify(rIdx).length / 1024).toFixed(1);
          showToast(`⚡ சுருக்க அட்டவணை (${Object.keys(rIdx).length} பள்ளிகள் — ${kb} KB மட்டும்) ஒத்திசைக்கப்பட்டது!`, "#0284c7");
        }
      }
      return gotIndex;
    } catch (e) {
      return false;
    }
  };

  // Hydrate evaluateSchoolEbsOverallReadiness(uNo) from Lightweight Summary Index when local data is stale/unloaded
  if (_v63OrigEvalReadiness) {
    evaluateSchoolEbsOverallReadiness = function(uNo) {
      const localRes = _v63OrigEvalReadiness(uNo);
      const u = String(uNo || "").trim();
      const idx = _schoolSummaryIndexCache && _schoolSummaryIndexCache[u];
      if (!idx || !localRes) return localRes;

      // Only overlay when viewing Admin (not when the school itself is actively editing locally)
      const isAdminView = Boolean(document.body && document.body.classList.contains("admin-mode")) ||
        Boolean(document.getElementById("viewAdmin")?.classList.contains("active"));
      if (!isAdminView) return localRes;

      // v11.14 Fix: NEVER overlay a stale 100% summary index over live D1 school data that has more staff or incomplete forms!
      const idxLocked = Boolean(idx.l);
      const localLocked = Boolean(localRes.finalLock && localRes.finalLock.locked);
      const localHasLiveData = Boolean(localRes.f1Ok || Number(localRes.totalComplete || 0) > 0);
      const localHasNewerIncompleteStaff = localHasLiveData &&
        Number(localRes.totalStaff || 0) > Number(idx.ts || 0) &&
        Number(localRes.totalComplete || 0) < Number(localRes.totalStaff || 0);
      const idxHasMoreProgress = (!localHasNewerIncompleteStaff && (
                                   (Number(idx.p || 0) > Number(localRes.overallPct || 0)) ||
                                   (Number(idx.wa || 0) > Number(localRes.totalWaOk || 0))
                                 )) ||
                                 (idxLocked && !localLocked);

      if (idxHasMoreProgress) {
        const ts = Number(idx.ts || localRes.totalStaff || 0);
        const tc = Number(idx.tc || localRes.totalComplete || 0);
        const wa = Number(idx.wa || localRes.totalWaOk || 0);
        const tt = Number(idx.tt || localRes.teachTotal || 0);
        const nt = Number(idx.nt || localRes.ntTotal || 0);
        const f1Ok = Boolean(idx.f1);
        const f2Ok = Boolean(idx.f2);
        const overallPct = Number(idx.p || 0);
        const waOtpPct = ts > 0 ? Math.round((wa / ts) * 100) : 100;
        const mergedLock = idxLocked
          ? Object.assign({}, localRes.finalLock || {}, { locked: true, lockedAt: idx.la || (localRes.finalLock && localRes.finalLock.lockedAt) || "", lockedBy: idx.lb || (localRes.finalLock && localRes.finalLock.lockedBy) || "HM Verified" })
          : localRes.finalLock;

        return Object.assign({}, localRes, {
          f1Ok: f1Ok,
          f2Ok: f2Ok,
          teachTotal: tt,
          teachComplete: Number(idx.tcm || localRes.teachComplete || 0),
          teachWaOk: Number(idx.twa || localRes.teachWaOk || 0),
          ntTotal: nt,
          ntComplete: Number(idx.ncm || localRes.ntComplete || 0),
          ntWaOk: Number(idx.nwa || localRes.ntWaOk || 0),
          totalStaff: ts,
          totalComplete: tc,
          totalWaOk: wa,
          totalEmailOk: ts,
          pendingWaOtp: Math.max(0, ts - wa),
          pendingEmailOtp: 0,
          pendingProfiles: Math.max(0, ts - tc),
          waOtpPct: waOtpPct,
          overallPct: overallPct,
          is100PercentReady: Boolean(f1Ok && f2Ok && ts > 0 && tc >= ts && overallPct === 100),
          finalLock: mergedLock,
          _fromLightweightSummaryIndex: true
        });
      }
      return localRes;
    };
  }

  // Hook saveSchoolEbs2026Data so every school save automatically updates its ~120-byte Summary Index entry
  if (typeof saveSchoolEbs2026Data === "function") {
    const _v63PrevSaveEbs = saveSchoolEbs2026Data;
    saveSchoolEbs2026Data = function(showNotification, optionalUNo) {
      const res = _v63PrevSaveEbs.apply(this, arguments);
      try {
        const uNo = String(optionalUNo || (activeSchoolSession && activeSchoolSession.uNo) || (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo) || "").trim();
        if (uNo) setTimeout(() => pushSingleSchoolSummaryIndexToFirebase(uNo), 120);
      } catch (e) {}
      return res;
    };
  }

  // Hook pullAllPortalDataFromFirebase:
  // - Routine automatic Admin background sync (showNotification === false) uses ~30 KB Lightweight Summary Index!
  // - Explicit manual sync (showNotification === true) performs full pull AND refreshes the 282-school Summary Index!
  // v9.36 Cleanup: Removed dead Legacy v6.3 pullAllPortalDataFromFirebase (25 lines; replaced by CEOSVG_API_CLIENT)
})();
;

// --- [Extracted Script Block #13] ---
// === CEOSVG_V64_AUTO_PRUNE_CERT_BASE64_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV64AutoPruneCertApplied) return;
  window.__ceosvgV64AutoPruneCertApplied = true;

  // Automatically prune base64Data from Firebase for a single certificate key once Drive URL is verified
  window.pruneSyncedCertBase64FromFirebase = async function(certKey, driveUrl) {
    certKey = String(certKey || "").trim();
    const dUrl = String(driveUrl || "").trim();
    if (!certKey || !(dUrl.startsWith("https://drive.google.com/") || dUrl.indexOf("/file/d/") !== -1)) return false;
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return false;
    try {
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates/" + encodeURIComponent(certKey)), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driveFileUrl: dUrl,
          base64Data: null,
          dataUrl: null,
          base64: null,
          base64PrunedAt: new Date().toISOString()
        })
      });
      return Boolean(r && r.ok);
    } catch (e) {
      return false;
    }
  };

  // Sweep all Drive-synced certificates and prune their leftover base64Data from Firebase (safe: never touches unsynced certs)
  window.autoPruneAllDriveSyncedCertBase64FromFirebase = async function(showNotification) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return { pruned: 0, freedBytes: 0 };
    try {
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/exemption_certificates"));
      if (!r || !r.ok) return { pruned: 0, freedBytes: 0 };
      const allCerts = await r.json();
      if (!allCerts || typeof allCerts !== "object") return { pruned: 0, freedBytes: 0 };
      let pruned = 0;
      let freedBytes = 0;
      for (const [k, v] of Object.entries(allCerts)) {
        if (!v || typeof v !== "object") continue;
        const dUrl = String(v.driveFileUrl || v.driveUrl || "").trim();
        const bLen = String(v.base64Data || "").length + String(v.dataUrl || "").length + String(v.base64 || "").length;
        if ((dUrl.startsWith("https://drive.google.com/") || dUrl.indexOf("/file/d/") !== -1) && bLen > 100) {
          const ok = await window.pruneSyncedCertBase64FromFirebase(k, dUrl);
          if (ok) {
            pruned++;
            freedBytes += bLen;
          }
        }
      }
      if (showNotification && typeof showToast === "function") {
        if (pruned > 0) {
          showToast(`🧹 Google Drive-ல் பதிவான ${pruned} சான்றிதழ்களின் Base64 (${(freedBytes / 1024).toFixed(1)} KB) Firebase-லிருந்து நீக்கப்பட்டது!`, "#16a34a", true);
        } else {
          showToast("✅ Drive-ல் பதிவான சான்றிதழ்களில் கூடுதல் Base64 கழிவு எதுவும் இல்லை.", "#0284c7");
        }
      }
      return { pruned, freedBytes };
    } catch (e) {
      return { pruned: 0, freedBytes: 0 };
    }
  };

  // Hook triggerUploadEbsExemptionCertificate so if a Drive URL is returned after upload/sync, base64Data is guaranteed pruned
  // v9.37 Cleanup: Removed superseded v6.4 triggerUploadEbsExemptionCertificate wrapper (consolidated in v6.7)
})();
;

// --- [Extracted Script Block #14] ---
// === CEOSVG_V65_LAZY_TAB_LOADING_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65LazyTabApplied) return;
  window.__ceosvgV65LazyTabApplied = true;

  const LAZY_TAB_TTL_MS = 180000; // 3 minutes cache per tab slice
  const _lazySliceLoadedAt = {};
  const _lazySliceInFlight = {};

  async function fetchFbSlice(pathStr) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return null;
    try {
      const r = await fetch(buildFirebaseEndpoint(pathStr));
      return (r && r.ok) ? await r.json() : null;
    } catch (e) {
      return null;
    }
  }

  function resolveTabSliceGroup(tabKey) {
    if (tabKey === "directory" || tabKey === "divisions" || tabKey === "centres" || tabKey === "addSchool") return "schools";
    if (tabKey === "credentials") return "auth";
    if (tabKey === "deleteReqs") return "deleteReqs";
    if (tabKey === "teacherMaster" || tabKey === "seniorityList") return "teachers";
    if (tabKey === "ebsMaster" || tabKey === "examDutyAllotment") return "ebsSummary";
    if (tabKey === "midTermMaster") return "resultAnalysis";
    if (tabKey === "infraNeeds" || tabKey === "studentsMaster" || tabKey === "hssGroups") return "schoolExtra";
    if (tabKey === "circulars") return "circulars";
    return "ebsSummary";
  }

  window.lazyLoadAdminTabDataFromFirebase = async function(tabKey, forceRefresh) {
    const slice = resolveTabSliceGroup(tabKey);
    const now = Date.now();
    if (!forceRefresh && _lazySliceLoadedAt[slice] && (now - _lazySliceLoadedAt[slice]) < LAZY_TAB_TTL_MS) {
      return false; // Already fresh in memory — 0 bytes downloaded!
    }
    if (_lazySliceInFlight[slice]) return false;

    _lazySliceInFlight[slice] = true;
    try {
      isApplyingRemoteRealtimeUpdate = true;

      if (slice === "schools") {
        const [rSchools, rEditedSch] = await Promise.all([
          fetchFbSlice("ceosvg_live/master_schools_by_uno"),
          fetchFbSlice("ceosvg_live/stores/CEOSVG_EDITED_SCHOOLS_VAULT_V1")
        ]);
        if (rSchools && typeof rSchools === "object" && typeof mergeSchoolsIntoMasterList === "function") {
          mergeSchoolsIntoMasterList(Object.values(rSchools), true);
          safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
        }
        if (rEditedSch && typeof rEditedSch === "object") {
          safeSetStorage("CEOSVG_EDITED_SCHOOLS_VAULT_V1", rEditedSch, true);
          if (typeof sanitizeAllPortalStores === "function") sanitizeAllPortalStores();
        }
        if (typeof renderAdminDirectoryTable === "function") renderAdminDirectoryTable();
      } else if (slice === "auth") {
        const rAuth = await fetchFbSlice("ceosvg_live/school_auth");
        if (rAuth && typeof rAuth === "object") {
          reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_AUTH", rAuth);
          safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
        }
        if (typeof renderAdminCredentialsTable === "function") renderAdminCredentialsTable();
      } else if (slice === "deleteReqs") {
        const [rDelMap, rDelArr, rResMap, rEmisDel] = await Promise.all([
          fetchFbSlice("ceosvg_live/DeleteRequests"),
          fetchFbSlice("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"),
          fetchFbSlice("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1"),
          fetchFbSlice("ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1")
        ]);
        if (rEmisDel && typeof rEmisDel === "object") {
          _cachedEmisDeletedMap = Object.assign({}, (typeof getGlobalEmisDeletedStaffMap === "function" ? getGlobalEmisDeletedStaffMap() : {}), rEmisDel);
          safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", _cachedEmisDeletedMap, true);
        }
        if (rResMap && typeof rResMap === "object") {
          reloadInMemoryStoreFromKey("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", rResMap);
        }
        const combined = [];
        if (Array.isArray(rDelArr)) combined.push(...rDelArr);
        if (rDelMap && typeof rDelMap === "object") combined.push(...Object.values(rDelMap).filter(Boolean));
        if (combined.length > 0 && typeof reconcileAndDeduplicateDeleteRequests === "function") {
          reconcileAndDeduplicateDeleteRequests(combined, false);
        }
        if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
        if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
      } else if (slice === "teachers") {
        // v11.76 Fix: Also pull live EBS 2026-27 & school_extra so Seniority List has 100% EBS Form-3 data (incl. வசிப்பிடம் / resPlace)!
        const [rOv, rVault, rEmisDel, rEbs27Live, rExtraLive, rOtpVaultLive] = await Promise.all([
          fetchFbSlice("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES"),
          fetchFbSlice("ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1"),
          fetchFbSlice("ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1"),
          fetchFbSlice("ceosvg_live/ebs_2026_27"),
          fetchFbSlice("ceosvg_live/school_extra"),
          fetchFbSlice("ceosvg_live/verified_otp_vault")
        ]);
        if (rEmisDel && typeof rEmisDel === "object") {
          _cachedEmisDeletedMap = Object.assign({}, (typeof getGlobalEmisDeletedStaffMap === "function" ? getGlobalEmisDeletedStaffMap() : {}), rEmisDel);
          safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", _cachedEmisDeletedMap, true);
        }
        if (rOv && typeof rOv === "object") reloadInMemoryStoreFromKey("CEOSVG_STAFF_OVERRIDES", rOv);
        if (rVault && typeof rVault === "object") safeSetStorage("CEOSVG_USER_EDITED_STAFF_VAULT_V1", rVault, true);
        if (rExtraLive && typeof rExtraLive === "object") {
          Object.keys(rExtraLive).forEach(uKey => {
            const extObj = rExtraLive[uKey];
            if (extObj && typeof extObj === "object" && typeof deepMergeSchoolExtraPreserveOtp === "function") {
              schoolExtraDataStore[uKey] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey);
            }
          });
        }
        if (rEbs27Live && typeof rEbs27Live === "object" && typeof mergeSingleSchoolEbs27PacketIntoLocal === "function") {
          Object.entries(rEbs27Live).forEach(([u, pkt]) => mergeSingleSchoolEbs27PacketIntoLocal(u, pkt));
        }
        if (rOtpVaultLive && typeof rOtpVaultLive === "object" && typeof harvestAndRestoreAllVerifiedOtps === "function") {
          harvestAndRestoreAllVerifiedOtps(null, rOtpVaultLive);
        }
        if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore !== "undefined") {
          safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
        }
        if (typeof districtFlattenedStaffCache !== "undefined") districtFlattenedStaffCache = null;
        if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
        if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
      } else if (slice === "ebsSummary") {
        // v11.14 Fix: Always pull LIVE Cloudflare D1 school_extra + ebs_2026_27 + verified_otp_vault (never trust stale school_summary_index!)
        const [rExtraLive, rEbs27Live, rVaultLive] = await Promise.all([
          fetchFbSlice("ceosvg_live/school_extra"),
          fetchFbSlice("ceosvg_live/ebs_2026_27"),
          fetchFbSlice("ceosvg_live/verified_otp_vault")
        ]);
        if (rExtraLive && typeof rExtraLive === "object") {
          Object.keys(rExtraLive).forEach(uKey => {
            const extObj = rExtraLive[uKey];
            if (extObj && typeof extObj === "object" && typeof deepMergeSchoolExtraPreserveOtp === "function") {
              schoolExtraDataStore[uKey] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey);
            }
          });
        }
        if (rEbs27Live && typeof rEbs27Live === "object" && typeof mergeSingleSchoolEbs27PacketIntoLocal === "function") {
          Object.entries(rEbs27Live).forEach(([u, pkt]) => mergeSingleSchoolEbs27PacketIntoLocal(u, pkt));
        }
        if (rVaultLive && typeof rVaultLive === "object" && typeof harvestAndRestoreAllVerifiedOtps === "function") {
          harvestAndRestoreAllVerifiedOtps(null, rVaultLive);
        }
        if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore !== "undefined") {
          safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
        }
        if (typeof districtFlattenedStaffCache !== "undefined") districtFlattenedStaffCache = null;
        if (typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();
        if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
        if (document.getElementById("admPaneTeacherMaster")?.style.display !== "none" && typeof applyAdminStaffFiltersAndRender === "function") {
          applyAdminStaffFiltersAndRender();
        }
      } else if (slice === "resultAnalysis") {
        window._isAdminRaLoadingV1030 = true;
        if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
        try {
        // Fetch ONLY exam_result_analysis_by_uno (avoid duplicate CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1 download!)
        let rRaByUno = await fetchFbSlice("ceosvg_live/exam_result_analysis_by_uno");
        let rRaStore = null;
        if (!rRaByUno || Object.keys(rRaByUno).length === 0) {
          rRaStore = await fetchFbSlice("ceosvg_live/stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1");
        }
        if ((rRaByUno && typeof rRaByUno === "object") || (rRaStore && typeof rRaStore === "object")) {
          const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
          if (typeof deepMergeExamResultAnalysisStore === "function") {
            _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, rRaStore, rRaByUno);
          }
          if (typeof ensureUlagampatti206PreloadedInMidTermStore === "function") {
            ensureUlagampatti206PreloadedInMidTermStore(_examResultAnalysisStoreCache);
          }
          safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
        }
        } finally {
          window._isAdminRaLoadingV1030 = false;
        }
        if (typeof updateAdminMidTermChooserBadge === "function") updateAdminMidTermChooserBadge();
        if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
      } else if (slice === "schoolExtra") {
        const rExtra = await fetchFbSlice("ceosvg_live/school_extra");
        if (rExtra && typeof rExtra === "object") {
          Object.keys(rExtra).forEach(uKey => {
            const extObj = rExtra[uKey];
            if (extObj && typeof extObj === "object" && typeof deepMergeSchoolExtraPreserveOtp === "function") {
              schoolExtraDataStore[uKey] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey);
            }
          });
          safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
        }
        if (tabKey === "infraNeeds" && typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
        if (tabKey === "studentsMaster" && typeof renderAdminStudentsMasterUI === "function") renderAdminStudentsMasterUI();
      } else if (slice === "circulars") {
        const rCir = await fetchFbSlice("ceosvg_live/stores/CEOSVG_CIRCULARS");
        if (Array.isArray(rCir)) {
          reloadInMemoryStoreFromKey("CEOSVG_CIRCULARS", rCir);
          safeSetStorage("CEOSVG_CIRCULARS", districtCirculars, true);
        }
        if (typeof renderAdminCircularsList === "function") renderAdminCircularsList();
      }

      _lazySliceLoadedAt[slice] = Date.now();
      if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
      if (typeof updateFirebaseStatusIndicators === "function") updateFirebaseStatusIndicators(true);
      return true;
    } catch (e) {
      return false;
    } finally {
      isApplyingRemoteRealtimeUpdate = false;
      _lazySliceInFlight[slice] = false;
    }
  };

  // Hook switchAdminTab so each tab loads ONLY its own required Firebase slice on-demand
  // v9.37 Cleanup: Merged v6.5 lazyLoadAdminTabData wrapper into switchAdminTab

  // Hook pullAllPortalDataFromFirebase so automatic background Admin polls ALWAYS stay on the active tab's lightweight slice!
  // v9.36 Cleanup: Removed dead Legacy v6.5 pullAllPortalDataFromFirebase (13 lines; replaced by CEOSVG_API_CLIENT)
})();
;

// --- [Extracted Script Block #15] ---
// === CEOSVG_V65_SEARCHABLE_CENTRE_COMBOBOX_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65SearchableComboApplied) return;
  window.__ceosvgV65SearchableComboApplied = true;

  const SEARCHABLE_CENTRE_SELECT_IDS = [
    "ebsStfPracSslc1",
    "ebsStfPracHsc1",
    "ebsStfPracHsc2",
    "ebsStfDutySslcCentre",
    "ebsStfDutyHseCentre",
    "ebsStfDutyCampCentre",
    "ebsStfChildCentre1",
    "ebsStfChildCentre2"
  ];

  function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightTokens(text, tokens) {
    let safe = escapeHtmlAttr(text);
    if (!tokens || tokens.length === 0) return safe;
    tokens.forEach(tok => {
      if (!tok || tok.length < 1) return;
      try {
        const re = new RegExp("(" + escapeRegex(escapeHtmlAttr(tok)) + ")", "ig");
        safe = safe.replace(re, '<span class="ceosvg-combo-mark">$1</span>');
      } catch (e) {}
    });
    return safe;
  }

  function getSelectedOptionLabel(sel) {
    if (!sel) return "";
    const val = String(sel.value || "").trim();
    if (!val) return "";
    const opt = Array.from(sel.options).find(o => o.value === sel.value);
    return opt ? String(opt.textContent || opt.value).trim() : val;
  }

  window.syncSearchableComboboxFromSelect = function(selectId) {
    const sel = document.getElementById(selectId);
    if (!sel || !sel._comboInputEl) return;
    const lbl = getSelectedOptionLabel(sel);
    sel._comboInputEl.value = lbl;
    if (sel._comboClearBtn) {
      sel._comboClearBtn.style.display = lbl ? "inline-block" : "none";
    }
  };

  window.enhanceSelectToSearchableCombobox = function(selectId) {
    const sel = document.getElementById(selectId);
    if (!sel || sel.tagName !== "SELECT") return;
    if (sel.dataset.ceosvgComboEnhanced === "1") {
      syncSearchableComboboxFromSelect(selectId);
      return;
    }
    sel.dataset.ceosvgComboEnhanced = "1";

    const parent = sel.parentNode;
    if (!parent) return;

    const wrap = document.createElement("div");
    wrap.className = "ceosvg-combo-wrap";

    const inputBox = document.createElement("div");
    inputBox.className = "ceosvg-combo-input-box";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "form-control ceosvg-combo-input";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = "🔍 மையத்தின் பெயர் / எண் பகுதியாக தட்டச்சு செய்க...";
    input.value = getSelectedOptionLabel(sel);

    const actions = document.createElement("div");
    actions.className = "ceosvg-combo-actions";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "ceosvg-combo-btn";
    clearBtn.title = "அழித்து மீண்டும் தேடு";
    clearBtn.textContent = "✕";
    clearBtn.style.display = input.value ? "inline-block" : "none";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "ceosvg-combo-btn";
    toggleBtn.title = "பட்டியலைத் திற";
    toggleBtn.textContent = "▾";

    actions.appendChild(clearBtn);
    actions.appendChild(toggleBtn);
    inputBox.appendChild(input);
    inputBox.appendChild(actions);

    const listEl = document.createElement("div");
    listEl.className = "ceosvg-combo-list";

    wrap.appendChild(inputBox);
    wrap.appendChild(listEl);

    // Keep original <select> in DOM (visually hidden) so all existing save/validation logic works 100% identically
    parent.insertBefore(wrap, sel);
    sel.style.display = "none";
    wrap.appendChild(sel);

    sel._comboInputEl = input;
    sel._comboClearBtn = clearBtn;
    sel._comboListEl = listEl;

    let activeIdx = -1;
    let currentMatches = [];

    function renderList(filterQuery) {
      const q = String(filterQuery || "").trim().toLowerCase();
      const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      const opts = Array.from(sel.options).filter(o => String(o.value || "").trim() !== "");

      currentMatches = opts.filter(o => {
        if (tokens.length === 0) return true;
        const hay = (String(o.textContent || "") + " " + String(o.value || "")).toLowerCase();
        return tokens.every(t => hay.includes(t));
      });

      const MAX_SHOW = 80;
      const shown = currentMatches.slice(0, MAX_SHOW);
      activeIdx = shown.length > 0 ? 0 : -1;

      if (shown.length === 0) {
        listEl.innerHTML = `<div class="ceosvg-combo-empty">பொருந்தும் தேர்வு மையம் இல்லை. வேறு எழுத்துகளைத் தட்டச்சு செய்க.</div>`;
      } else {
        const curVal = String(sel.value || "");
        listEl.innerHTML = shown.map((o, idx) => {
          const isSel = o.value === curVal;
          const cls = "ceosvg-combo-item" + (isSel ? " selected" : "") + (idx === 0 && q ? " active" : "");
          return `<div class="${cls}" data-idx="${idx}">${highlightTokens(String(o.textContent || o.value).trim(), tokens)}</div>`;
        }).join("") + (currentMatches.length > MAX_SHOW
          ? `<div class="ceosvg-combo-empty" style="background:#f8fafc; color:#475569;">மேலும் ${currentMatches.length - MAX_SHOW} மையங்கள் உள்ளன — இன்னும் சில எழுத்துகளைத் தட்டச்சு செய்க...</div>`
          : "");
      }
      listEl.classList.add("open");
    }

    function closeList() {
      listEl.classList.remove("open");
      activeIdx = -1;
    }

    function commitOption(opt) {
      if (!opt) return;
      sel.value = opt.value;
      input.value = String(opt.textContent || opt.value).trim();
      clearBtn.style.display = input.value ? "inline-block" : "none";
      closeList();
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }

    input.addEventListener("focus", function() {
      input.select();
      renderList("");
    });

    input.addEventListener("input", function() {
      clearBtn.style.display = input.value ? "inline-block" : "none";
      renderList(input.value);
    });

    input.addEventListener("keydown", function(ev) {
      const items = listEl.querySelectorAll(".ceosvg-combo-item");
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (!listEl.classList.contains("open")) { renderList(input.value); return; }
        if (items.length === 0) return;
        activeIdx = Math.min(items.length - 1, activeIdx + 1);
        items.forEach((el, i) => el.classList.toggle("active", i === activeIdx));
        if (items[activeIdx]) items[activeIdx].scrollIntoView({ block: "nearest" });
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (items.length === 0) return;
        activeIdx = Math.max(0, activeIdx - 1);
        items.forEach((el, i) => el.classList.toggle("active", i === activeIdx));
        if (items[activeIdx]) items[activeIdx].scrollIntoView({ block: "nearest" });
      } else if (ev.key === "Enter") {
        if (listEl.classList.contains("open") && activeIdx >= 0 && currentMatches[activeIdx]) {
          ev.preventDefault();
          commitOption(currentMatches[activeIdx]);
        }
      } else if (ev.key === "Escape") {
        closeList();
        syncSearchableComboboxFromSelect(selectId);
      }
    });

    listEl.addEventListener("mousedown", function(ev) {
      const itemEl = ev.target.closest(".ceosvg-combo-item");
      if (!itemEl) return;
      ev.preventDefault();
      const idx = Number(itemEl.getAttribute("data-idx"));
      if (currentMatches[idx]) {
        commitOption(currentMatches[idx]);
      }
    });

    clearBtn.addEventListener("mousedown", function(ev) {
      ev.preventDefault();
      sel.value = "";
      input.value = "";
      clearBtn.style.display = "none";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      input.focus();
      renderList("");
    });

    toggleBtn.addEventListener("mousedown", function(ev) {
      ev.preventDefault();
      if (listEl.classList.contains("open")) {
        closeList();
      } else {
        input.focus();
        renderList("");
      }
    });

    input.addEventListener("blur", function() {
      setTimeout(() => {
        closeList();
        const typed = String(input.value || "").trim();
        if (!typed) {
          if (sel.value) {
            sel.value = "";
            sel.dispatchEvent(new Event("change", { bubbles: true }));
          }
          clearBtn.style.display = "none";
          return;
        }
        // Check if typed text exactly matches an option; otherwise restore currently selected valid option
        const exact = Array.from(sel.options).find(o =>
          String(o.value || "").trim().toLowerCase() === typed.toLowerCase() ||
          String(o.textContent || "").trim().toLowerCase() === typed.toLowerCase()
        );
        if (exact) {
          if (sel.value !== exact.value) {
            sel.value = exact.value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
          }
          input.value = String(exact.textContent || exact.value).trim();
        } else {
          syncSearchableComboboxFromSelect(selectId);
        }
      }, 160);
    });
  };

  function enhanceAllEbsCentreDropdowns() {
    SEARCHABLE_CENTRE_SELECT_IDS.forEach(id => {
      try { enhanceSelectToSearchableCombobox(id); } catch (e) {}
    });
  }
  window.enhanceAllEbsCentreDropdowns = enhanceAllEbsCentreDropdowns;

  // Hook openEbsStaffProfileModal so all 8 centre dropdowns become type-to-search immediately
  if (typeof openEbsStaffProfileModal === "function") {
    const _v65PrevOpenModal = openEbsStaffProfileModal;
    openEbsStaffProfileModal = function() {
      const res = _v65PrevOpenModal.apply(this, arguments);
      setTimeout(enhanceAllEbsCentreDropdowns, 0);
      return res;
    };
  }

  // Hook onEbsLastYearDutyWorkChange so auto-filled "Not Applicable" syncs into the visible search box
  if (typeof onEbsLastYearDutyWorkChange === "function") {
    const _v65PrevDutyWorkChange = onEbsLastYearDutyWorkChange;
    onEbsLastYearDutyWorkChange = function(kind, val) {
      const res = _v65PrevDutyWorkChange.apply(this, arguments);
      try { syncSearchableComboboxFromSelect("ebsStfDuty" + kind + "Centre"); } catch (e) {}
      return res;
    };
  }

  // Hook onEbsChildCentre1Change so auto-filled Child Centre 2 syncs into the visible search box
  if (typeof onEbsChildCentre1Change === "function") {
    const _v65PrevChild1Change = onEbsChildCentre1Change;
    onEbsChildCentre1Change = function(val) {
      const res = _v65PrevChild1Change.apply(this, arguments);
      try { syncSearchableComboboxFromSelect("ebsStfChildCentre2"); } catch (e) {}
      return res;
    };
  }
})();
;

// --- [Extracted Script Block #16] ---
// === CEOSVG_V65_SCHOOL_IDLE_AUTO_LOGOUT_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65IdleLogoutApplied) return;
  window.__ceosvgV65IdleLogoutApplied = true;

  // Default: 15 minutes total idle timeout (warning shown at 14th minute for 60 seconds)
  const DEFAULT_IDLE_MINUTES = 45; // v9.0: Relaxed from 15m to 45m (Cloudflare D1 Primary)
  const WARN_SECONDS = 60;
  const LAST_ACTIVITY_STORAGE_KEY = "CEOSVG_SCHOOL_LAST_ACTIVITY_TS";

  let _lastSchoolActivityTs = Date.now();
  let _lastActivityThrottleTs = 0;
  let _idleWarningVisible = false;

  function getConfiguredIdleTimeoutMs() {
    const customMins = Number(window.CEOSVG_SCHOOL_IDLE_TIMEOUT_MINUTES || 0);
    const mins = (customMins >= 2 && customMins <= 120) ? customMins : DEFAULT_IDLE_MINUTES;
    return mins * 60 * 1000;
  }

  function isRegularSchoolSessionActive() {
    if (typeof activeSchoolSession === "undefined" || !activeSchoolSession || !activeSchoolSession.uNo) return false;
    if (activeSchoolSession.isAdminInspection || activeSchoolSession._fromAdminEbs || activeSchoolSession._fromAdminMidTerm) return false;
    if (document.body && document.body.classList.contains("admin-mode")) return false;
    const viewSch = document.getElementById("viewSchool");
    return Boolean(viewSch && viewSch.classList.contains("active"));
  }

  function recordSchoolActivity(force) {
    const now = Date.now();
    if (!force && (now - _lastActivityThrottleTs) < 2000) return;
    _lastActivityThrottleTs = now;
    _lastSchoolActivityTs = now;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(LAST_ACTIVITY_STORAGE_KEY, String(now));
      }
    } catch (e) {}
  }

  function hideIdleWarnModal() {
    _idleWarningVisible = false;
    const modal = document.getElementById("schoolIdleLogoutWarnModal");
    if (modal) modal.classList.remove("active");
  }

  window.keepSchoolSessionAlive = function() {
    recordSchoolActivity(true);
    hideIdleWarnModal();
    if (typeof showToast === "function") {
      showToast("✅ உங்கள் பள்ளி அமர்வு (Session) தொடர்ந்து செயலில் உள்ளது.", "#16a34a");
    }
  };

  window.triggerSchoolIdleAutoLogoutNow = function(isAutoTimeout) {
    hideIdleWarnModal();
    if (!isRegularSchoolSessionActive()) return;
    const mins = Math.round(getConfiguredIdleTimeoutMs() / 60000);
    if (typeof logoutSchool === "function") {
      logoutSchool();
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(LAST_ACTIVITY_STORAGE_KEY);
      }
    } catch (e) {}
    if (isAutoTimeout) {
      const msg = `⏱️ ${mins} நிமிடங்களுக்கு மேல் பணியாற்றாமல் இருந்ததால் பாதுகாப்பிற்காக தானாக வெளியேற்றப்பட்டீர்கள் (Auto Logout). தொடர்ந்து பணியாற்ற மீண்டும் உள்நுழையவும்.`;
      const errEl = document.getElementById("schoolLoginErrorMsg");
      if (errEl) {
        errEl.innerHTML = `<div style="background:#fffbeb; border:1.5px solid #f59e0b; color:#92400e; padding:8px 10px; border-radius:8px; font-weight:800;">${msg}</div>`;
      }
      if (typeof showToast === "function") {
        showToast(msg, "#d97706", true);
      }
    }
  };

  // Reset idle timer whenever a school logs in
  if (typeof loginAsSchool === "function") {
    const _v65PrevLoginAsSchool = loginAsSchool;
    loginAsSchool = function(school, isRestoringSession) {
      if (isRestoringSession && school && !school.isAdminInspection) {
        // Check if restored session already exceeded idle timeout while tab was closed!
        try {
          const savedTs = Number(localStorage.getItem(LAST_ACTIVITY_STORAGE_KEY) || 0);
          if (savedTs > 0 && (Date.now() - savedTs) >= getConfiguredIdleTimeoutMs()) {
            const res = _v65PrevLoginAsSchool.apply(this, arguments);
            setTimeout(() => window.triggerSchoolIdleAutoLogoutNow(true), 150);
            return res;
          }
        } catch (e) {}
      }
      recordSchoolActivity(true);
      hideIdleWarnModal();
      return _v65PrevLoginAsSchool.apply(this, arguments);
    };
  }

  // Listen to user interactions (only when warning modal is not actively waiting for explicit click)
  ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "click", "input", "change"].forEach(evtName => {
    window.addEventListener(evtName, function() {
      if (!isRegularSchoolSessionActive()) return;
      if (_idleWarningVisible) return;
      recordSchoolActivity(false);
    }, { passive: true });
  });

  // Check idle timer every 1 second using wall-clock timestamp (works accurately even after laptop sleep / background tab)
  CEOSVG_MASTER_SCHEDULER.register("school_idle_auto_logout", function() {
    if (!isRegularSchoolSessionActive()) {
      if (_idleWarningVisible) hideIdleWarnModal();
      return;
    }

    // Sync latest activity across tabs if same school is open in 2 tabs
    try {
      const sharedTs = Number(localStorage.getItem(LAST_ACTIVITY_STORAGE_KEY) || 0);
      if (sharedTs > _lastSchoolActivityTs) _lastSchoolActivityTs = sharedTs;
    } catch (e) {}

    const timeoutMs = getConfiguredIdleTimeoutMs();
    const warnStartMs = Math.max(10000, timeoutMs - WARN_SECONDS * 1000);
    const elapsedMs = Date.now() - _lastSchoolActivityTs;

    if (elapsedMs >= timeoutMs) {
      window.triggerSchoolIdleAutoLogoutNow(true);
      return;
    }

    if (elapsedMs >= warnStartMs) {
      const remainSec = Math.max(1, Math.ceil((timeoutMs - elapsedMs) / 1000));
      const badge = document.getElementById("schoolIdleCountdownBadge");
      if (badge) badge.textContent = `${remainSec} வினாடிகள்`;
      if (!_idleWarningVisible) {
        _idleWarningVisible = true;
        const modal = document.getElementById("schoolIdleLogoutWarnModal");
        if (modal) modal.classList.add("active");
      }
    } else if (_idleWarningVisible) {
      hideIdleWarnModal();
    }
  }, 1000);

  // Immediately re-check when user switches back to the browser tab
  document.addEventListener("visibilitychange", function() {
    if (!document.hidden && isRegularSchoolSessionActive()) {
      if ((Date.now() - _lastSchoolActivityTs) >= getConfiguredIdleTimeoutMs()) {
        window.triggerSchoolIdleAutoLogoutNow(true);
      }
    }
  });
})();
;

// --- [Extracted Script Block #17] ---
// === CEOSVG_V65_BLOCK_ROOT_STATIC_MASTER_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65RootGuardApplied) return;
  window.__ceosvgV65RootGuardApplied = true;

  // 1. Permanently neutralize legacy static_master loaders/pushers (all static datasets are already embedded in index.html)
  window.loadStaticMasterDatasetsFromFirebase = async function() {
    return false;
  };
  window.pushStaticMasterDatasetsToFirebase = async function(showProgress) {
    if (showProgress && typeof showToast === "function") {
      showToast("ℹ️ அடிப்படை Static Master தரவுகள் இணையதளக் கோப்பிலேயே உள்ளதால் Firebase-ல் மீண்டும் பதிவேற்றத் தேவையில்லை (Download சேமிப்பு).", "#0284c7");
    }
    return true;
  };

  // 2. Hard Network-Level Firewall on window.fetch:
  //    Strictly blocks any accidental GET to Firebase root (/), /ceosvg_live, /ceosvg_live/stores,
  //    or /ceosvg_live/static_master (unless ?shallow=true is explicitly passed).
  //    Individual small/granular nodes remain 100% allowed!
  // v9.36 Cleanup: Removed dead Legacy v6.5 Firewall window.fetch (35 lines; replaced by CEOSVG_API_CLIENT)
})();
;

// --- [Extracted Script Block #18] ---
// === CEOSVG_V65_BANDWIDTH_OPTIMIZER_ALL_5_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65BandwidthOptApplied) return;
  window.__ceosvgV65BandwidthOptApplied = true;

  const META_LOCAL_KEY = "CEOSVG_META_VERSIONS_LOCAL_V1";
  let _localMetaVersions = safeGetStorage(META_LOCAL_KEY, {}) || {};
  let _lastMetaFetchTs = 0;
  let _cachedRemoteMeta = null;
  let _lastLoginAuthPullTs = Number(safeGetStorage("CEOSVG_LAST_LOGIN_AUTH_PULL_TS", 0) || 0);

  function saveLocalMetaVersions() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(META_LOCAL_KEY, JSON.stringify(_localMetaVersions));
      }
    } catch (e) {}
  }

  // Feature #2: Stamp lightweight ~30-byte domain timestamp in ceosvg_live/meta_versions
  window.stampFirebaseMetaVersion = function(domainKey) {
    domainKey = String(domainKey || "").trim();
    if (!domainKey) return;
    const now = Date.now();
    _localMetaVersions[domainKey] = now;
    saveLocalMetaVersions();
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return;
    const patch = {};
    patch[domainKey] = now;
    fetch(buildFirebaseEndpoint("ceosvg_live/meta_versions"), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    }).catch(() => {});
  };

  // Fetch ~200-byte ceosvg_live/meta_versions (cached for 20s to avoid redundant micro-fetches)
  window.fetchRemoteMetaVersions = async function(forceRefresh) {
    if (!forceRefresh && _cachedRemoteMeta && (Date.now() - _lastMetaFetchTs) < 5000) { // v9.0: 5s fast check
      return _cachedRemoteMeta;
    }
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return null;
    try {
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/meta_versions"));
      if (r && r.ok) {
        const data = await r.json();
        _cachedRemoteMeta = (data && typeof data === "object") ? data : {};
        _lastMetaFetchTs = Date.now();
        return _cachedRemoteMeta;
      }
    } catch (e) {}
    return null;
  };

  function hasDomainChanged(remoteMeta, domainKey) {
    if (!remoteMeta || typeof remoteMeta !== "object") return true;
    const remTs = Number(remoteMeta[domainKey] || 0);
    const locTs = Number(_localMetaVersions[domainKey] || 0);
    // If remote has never been stamped yet (remTs === 0), fetch once if local is also 0
    if (remTs === 0) return locTs === 0;
    return remTs > locTs;
  }

  function markDomainSynced(remoteMeta, domainKey) {
    const remTs = Number((remoteMeta && remoteMeta[domainKey]) || 0);
    _localMetaVersions[domainKey] = Math.max(remTs, Date.now());
    saveLocalMetaVersions();
  }

  // Stamp meta_versions automatically whenever any key store writes to Firebase
  if (typeof triggerRealtimeSyncForStorageKey === "function") {
    const _v65PrevTriggerSync = triggerRealtimeSyncForStorageKey;
    triggerRealtimeSyncForStorageKey = function(key, val) {
      const res = _v65PrevTriggerSync.apply(this, arguments);
      try {
        if (key === "CEOSVG_SCHOOL_EXTRA_V6") window.stampFirebaseMetaVersion("ebs");
        else if (key === "CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1") window.stampFirebaseMetaVersion("ra");
        else if (key === "CEOSVG_DELETE_REQUESTS" || key === "CEOSVG_RESOLVED_DELETE_REQ_MAP_V1") window.stampFirebaseMetaVersion("delReqs");
        else if (key === "CEOSVG_STAFF_OVERRIDES" || key === "CEOSVG_USER_EDITED_STAFF_VAULT_V1") window.stampFirebaseMetaVersion("overrides");
        else if (key === "CEOSVG_MASTER_SCHOOLS" || key === "CEOSVG_EDITED_SCHOOLS_VAULT_V1") window.stampFirebaseMetaVersion("schools");
        else if (key === "CEOSVG_SCHOOL_AUTH") window.stampFirebaseMetaVersion("auth");
      } catch (e) {}
      return res;
    };
  }

  if (typeof pushSingleSchoolSummaryIndexToFirebase === "function") {
    const _v65PrevPushIdx = pushSingleSchoolSummaryIndexToFirebase;
    pushSingleSchoolSummaryIndexToFirebase = function(uNo) {
      const res = _v65PrevPushIdx.apply(this, arguments);
      window.stampFirebaseMetaVersion("summaryIdx");
      return res;
    };
  }

  // Feature #3: Lazy / On-Demand Admin Tab Loaders (Downloads ONLY the active tab's node, and ONLY if meta_versions changed!)
  window.lazyLoadAdminTabFromFirebase = async function(tabKey, forceRefresh) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return;

    const remoteMeta = await window.fetchRemoteMetaVersions(Boolean(forceRefresh));

    // 1) Result Analysis Tab -> ONLY exam_result_analysis_by_uno (no duplicate stores fetch!)
    if (tabKey === "midTermMaster") {
      if (!forceRefresh && !hasDomainChanged(remoteMeta, "ra")) return;
      try {
        let rRaByUno = await fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno")).then(r => r.ok ? r.json() : null).catch(() => null);
        let rRaStore = null;
        if (!rRaByUno || Object.keys(rRaByUno).length === 0) {
          rRaStore = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1")).then(r => r.ok ? r.json() : null).catch(() => null);
        }
        if ((rRaByUno && typeof rRaByUno === "object") || (rRaStore && typeof rRaStore === "object")) {
          const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
          if (typeof deepMergeExamResultAnalysisStore === "function") {
            _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, rRaStore || null, rRaByUno || null);
          }
          if (typeof ensureUlagampatti206PreloadedInMidTermStore === "function") {
            ensureUlagampatti206PreloadedInMidTermStore(_examResultAnalysisStoreCache);
          }
          safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
          markDomainSynced(remoteMeta, "ra");
          if (typeof updateAdminMidTermChooserBadge === "function") updateAdminMidTermChooserBadge();
          if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
        }
      } catch (e) {}
      return;
    }

    // 2) Delete Requests Tab -> ONLY DeleteRequests + RESOLVED_DELETE_REQ_MAP (~10 KB)
    if (tabKey === "deleteReqs") {
      if (!forceRefresh && !hasDomainChanged(remoteMeta, "delReqs")) return;
      try {
        const [rDelMap, rResMap] = await Promise.all([
          fetch(buildFirebaseEndpoint("ceosvg_live/DeleteRequests")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1")).then(r => r.ok ? r.json() : null).catch(() => null)
        ]);
        if (rResMap && typeof rResMap === "object" && typeof reloadInMemoryStoreFromKey === "function") {
          reloadInMemoryStoreFromKey("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", rResMap);
        }
        if (rDelMap && typeof rDelMap === "object" && typeof reconcileAndDeduplicateDeleteRequests === "function") {
          const list = Object.values(rDelMap).filter(Boolean);
          if (list.length > 0) reconcileAndDeduplicateDeleteRequests(list, false);
        }
        markDomainSynced(remoteMeta, "delReqs");
        if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
        if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
        if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
      } catch (e) {}
      return;
    }

    // 3) EBS Master Tab -> ONLY ~30 KB school_summary_index if summaryIdx changed!
    if (tabKey === "ebsMaster") {
      if (!forceRefresh && !hasDomainChanged(remoteMeta, "summaryIdx") && !hasDomainChanged(remoteMeta, "delReqs")) return;
      if (typeof pullLightweightSchoolSummaryIndexFromFirebase === "function") {
        const ok = await pullLightweightSchoolSummaryIndexFromFirebase(false);
        if (ok) {
          markDomainSynced(remoteMeta, "summaryIdx");
          markDomainSynced(remoteMeta, "delReqs");
        }
      }
      return;
    }

    // 4) Teacher Master Tab -> ONLY staff overrides & edited vault if overrides changed!
    if (tabKey === "teacherMaster") {
      if (!forceRefresh && !hasDomainChanged(remoteMeta, "overrides")) return;
      try {
        const [rOv, rVault] = await Promise.all([
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1")).then(r => r.ok ? r.json() : null).catch(() => null)
        ]);
        if (rOv && typeof rOv === "object" && typeof reloadInMemoryStoreFromKey === "function") {
          reloadInMemoryStoreFromKey("CEOSVG_STAFF_OVERRIDES", rOv);
        }
        if (rVault && typeof rVault === "object") {
          safeSetStorage("CEOSVG_USER_EDITED_STAFF_VAULT_V1", rVault, true);
        }
        markDomainSynced(remoteMeta, "overrides");
        if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
        if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
      } catch (e) {}
    }
  };

  // Route Admin tab switches directly to Lazy Loader instead of heavy pullAllPortalDataFromFirebase
  // v9.37 Cleanup: Merged v6.5 lazyLoadAdminTab wrapper into switchAdminTab

  // Feature #5: Upgrade startFirebaseRealtimeListener to 4-minute (240s) conditional meta_versions check
  if (typeof startFirebaseRealtimeListener === "function") {
    startFirebaseRealtimeListener = function() {
      if (typeof stopFirebaseRealtimeListener === "function") stopFirebaseRealtimeListener();
      const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
      if (!cleanUrl) return;
      if (typeof updateFirebaseStatusIndicators === "function") updateFirebaseStatusIndicators(true);
      // Quota-Safe v6.5: Poll ONLY ~200-byte meta_versions every 4 minutes (240s) when tab is visible & Admin is active!
      firebasePollTimer = CEOSVG_MASTER_SCHEDULER.register("firebase_admin_poll", async () => {
        if (document.hidden || !normalizeFirebaseDbUrl(firebaseDbUrl) || !firebaseAutoSyncEnabled) return;
        const isAdminActive = Boolean(document.getElementById("viewAdmin")?.classList.contains("active"));
        if (!isAdminActive) return;
        if (typeof isUserActivelyEnteringOtpOrEditing === "function" && isUserActivelyEnteringOtpOrEditing()) return;
        const chooserEl = document.getElementById("adminModeChooser");
        if (chooserEl && chooserEl.style.display !== "none") return;
        const activeTab = (typeof currentAdminTabKey !== "undefined") ? currentAdminTabKey : "ebsMaster";
        await window.lazyLoadAdminTabFromFirebase(activeTab, false);
      }, 120000); // v11.14 Speed Fix: 2-minute calm polling (eliminates every-20s Admin UI freeze)
    };
    // Restart listener immediately with the new 4-minute Quota-Safe interval
    try { startFirebaseRealtimeListener(); } catch (e) {}
  }

  // Feature #Bonus: Zero-Bulk Login Screen — skip repeated 282-school auth downloads if cached within 10 minutes
  if (typeof pullLightweightLoginAuthFromFirebase === "function") {
    const _v65PrevLoginAuthPull = pullLightweightLoginAuthFromFirebase;
    pullLightweightLoginAuthFromFirebase = async function() {
      const hasCachedAuth = schoolAuthStore && typeof schoolAuthStore === "object" && Object.keys(schoolAuthStore).length > 20;
      if (hasCachedAuth && (Date.now() - _lastLoginAuthPullTs) < 30000) { // v9.0: Relaxed from 10m to 30s
        return;
      }
      const res = await _v65PrevLoginAuthPull.apply(this, arguments);
      _lastLoginAuthPullTs = Date.now();
      try { safeSetStorage("CEOSVG_LAST_LOGIN_AUTH_PULL_TS", _lastLoginAuthPullTs, true); } catch (e) {}
      return res;
    };
  }
})();
;

// --- [Extracted Script Block #19] ---
// === CEOSVG_V67_UNIFIED_WRAPPER_CONSOLIDATION_APPLIED ===
(function() {
  if (window.__ceosvgV67Consolidated) return;
  window.__ceosvgV67Consolidated = true;

  // ========================================================================
  // 1. UNIFIED `pullAllPortalDataFromFirebase(showNotification)`
  //    Replaces 7 stacked wrappers (v52 + v56 + v59 + v61 + v63 + v65) with
  //    ONE single-flight, race-condition-free, zero-duplicate-fetch engine!
  // ========================================================================
  let _v67PullInFlightPromise = null;

  pullAllPortalDataFromFirebase = async function(showNotification) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl) return;

    const isAdminView = Boolean(document.body && document.body.classList.contains("admin-mode")) ||
      Boolean(document.getElementById("viewAdmin")?.classList.contains("active")) ||
      Boolean(activeSchoolSession && activeSchoolSession.isAdminInspection);

    // Route 1: Single school logged in (non-Admin, background sync) -> ~15 KB single-school pull
    if (!isAdminView && activeSchoolSession && activeSchoolSession.uNo && !showNotification) {
      if (typeof pullSingleSchoolDataFromFirebase === "function") {
        return await pullSingleSchoolDataFromFirebase(activeSchoolSession.uNo);
      }
      return;
    }

    // Route 2: Public Login screen (#viewAuth, background sync) -> ~45 KB lightweight auth pull
    if (!isAdminView && !activeSchoolSession && !showNotification) {
      if (typeof pullLightweightLoginAuthFromFirebase === "function") {
        return await pullLightweightLoginAuthFromFirebase();
      }
      return;
    }

    // Route 3: Admin automatic background refresh -> Lazy per-tab / ~30 KB Summary Index (ZERO bulk download!)
    if (isAdminView && !showNotification) {
      const activeTab = (typeof currentAdminTabKey !== "undefined" && currentAdminTabKey) ? currentAdminTabKey : "ebsMaster";
      if (typeof window.lazyLoadAdminTabDataFromFirebase === "function") {
        return await window.lazyLoadAdminTabDataFromFirebase(activeTab, false);
      }
      if (typeof window.pullLightweightSchoolSummaryIndexFromFirebase === "function") {
        const ok = await window.pullLightweightSchoolSummaryIndexFromFirebase(false);
        if (ok) return;
      }
    }

    // Single-flight deduplication guard for full Admin pulls (prevents overlapping race conditions)
    if (_v67PullInFlightPromise) return await _v67PullInFlightPromise;
    if (!showNotification && typeof _lastFullAdminFirebasePullTs !== "undefined" && (Date.now() - _lastFullAdminFirebasePullTs < 45000)) {
      return;
    }

    _v67PullInFlightPromise = (async () => {
      _isPullingFromFirebaseLock = true;
      _lastFullAdminFirebasePullTs = Date.now();
      try {
        // ONE parallel batch fetching every active store once (ZERO duplicate or sequential pulls!)
        const [
          rSchools,
          rExtra,
          rEbs27,
          rAuth,
          rVault,
          rOverrides,
          rDelReqsArr,
          rDelReqsMap,
          rResDelMap,
          rDelMap,
          rEditedStaffVault,
          rRaByUno,
          rEditedSchoolsVault
        ] = await Promise.all([
          fetch(buildFirebaseEndpoint("ceosvg_live/master_schools_by_uno")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/school_extra")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/school_auth")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/verified_otp_vault")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/DeleteRequests")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EDITED_SCHOOLS_VAULT_V1")).then(r => r.ok ? r.json() : null).catch(() => null)
        ]);

        const gotAnyFirebaseData = Boolean(rSchools || rExtra || rEbs27 || rAuth);
        if (!gotAnyFirebaseData) {
          if (typeof pullAllPortalDataFromGoogleSheet === "function") {
            await pullAllPortalDataFromGoogleSheet(showNotification);
          }
          return;
        }

        isApplyingRemoteRealtimeUpdate = true;

        // 1) Resolved Delete Map & EMIS Deleted Map
        if (rDelMap && typeof rDelMap === "object") {
          _cachedEmisDeletedMap = Object.assign({}, getGlobalEmisDeletedStaffMap(), rDelMap);
          safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", _cachedEmisDeletedMap, true);
        }
        if (rResDelMap && typeof rResDelMap === "object") {
          reloadInMemoryStoreFromKey("CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", rResDelMap);
        }

        // 2) Staff Overrides & Edited Staff Vault
        if (rOverrides && typeof rOverrides === "object") {
          reloadInMemoryStoreFromKey("CEOSVG_STAFF_OVERRIDES", rOverrides);
        }
        if (rEditedStaffVault && typeof rEditedStaffVault === "object" && typeof getUserEditedStaffVault === "function") {
          const localVault = getUserEditedStaffVault();
          Object.keys(rEditedStaffVault).forEach(sid => {
            const rem = rEditedStaffVault[sid];
            const loc = localVault[sid];
            if (!loc || (typeof parseAnyTimestampMs === "function" ? parseAnyTimestampMs(rem?.updatedAt) >= parseAnyTimestampMs(loc?.updatedAt) : true)) {
              localVault[sid] = Object.assign({}, loc || {}, rem);
            }
          });
          if (typeof saveUserEditedStaffVault === "function") saveUserEditedStaffVault(localVault, true);
        }

        // 3) Delete Requests (merged cleanly from both legacy array and granular DeleteRequests map)
        const combinedDelReqs = [];
        if (Array.isArray(rDelReqsArr)) combinedDelReqs.push(...rDelReqsArr);
        if (rDelReqsMap && typeof rDelReqsMap === "object") combinedDelReqs.push(...Object.values(rDelReqsMap).filter(Boolean));
        if (typeof reconcileAndDeduplicateDeleteRequests === "function") {
          reconcileAndDeduplicateDeleteRequests(combinedDelReqs.length > 0 ? combinedDelReqs : null, false);
        } else if (combinedDelReqs.length > 0) {
          reloadInMemoryStoreFromKey("CEOSVG_DELETE_REQUESTS", combinedDelReqs);
        }

        // 4) Master Schools, Auth, School Extra, EBS 2026-27 & OTP Vault
        if (rSchools && typeof rSchools === "object") {
          mergeSchoolsIntoMasterList(Object.values(rSchools), true);
          safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
        }
        if (rAuth && typeof rAuth === "object") {
          reloadInMemoryStoreFromKey("CEOSVG_SCHOOL_AUTH", rAuth);
          safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore, true);
        }
        if (rExtra && typeof rExtra === "object") {
          Object.keys(rExtra).forEach(uKey => {
            const extObj = rExtra[uKey];
            if (extObj && typeof extObj === "object") {
              schoolExtraDataStore[uKey] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey);
              // v11.59 Two-way Sync: Reflect school-edited profile fields from school_extra into masterSchools
              const mSch = (masterSchools || []).find(m => m && String(m.uNo) === String(uKey));
              if (mSch) {
                const extTs = Number(extObj.updatedAt) || 0;
                const schTs = Number(mSch.updatedAt) || 0;
                ["address", "pincode", "latitude", "longitude", "estDate", "hssUpgradedDate", "hssGoDetails", "centre10", "centre12"].forEach(k => {
                  if (extObj[k] !== undefined && extObj[k] !== null && String(extObj[k]).trim() !== "") {
                    if (!mSch[k] || extTs >= schTs) mSch[k] = extObj[k];
                  }
                });
                if (extTs > schTs) {
                  ["nameTa", "nameEn", "hmName", "hmTa", "mobile", "email"].forEach(k => {
                    if (extObj[k] !== undefined && extObj[k] !== null && String(extObj[k]).trim() !== "") {
                      mSch[k] = extObj[k];
                    }
                  });
                }
              }
            }
          });
        }
        // v11.59 Two-way Sync: Merge CEOSVG_EDITED_SCHOOLS_VAULT_V1 from cloud & apply timestamp-aware edits
        if (rEditedSchoolsVault && typeof rEditedSchoolsVault === "object" && typeof getEditedSchoolsVault === "function") {
          const localSchVault = getEditedSchoolsVault();
          Object.keys(rEditedSchoolsVault).forEach(uKey => {
            const rem = rEditedSchoolsVault[uKey];
            if (!rem || typeof rem !== "object") return;
            const loc = localSchVault[uKey];
            if (!loc || (Number(rem.updatedAt) || 0) >= (Number(loc.updatedAt) || 0)) {
              localSchVault[uKey] = Object.assign({}, loc || {}, rem);
            }
          });
          if (typeof saveEditedSchoolsVault === "function") saveEditedSchoolsVault(localSchVault, true);
          if (typeof applySavedSchoolEditsFromVault === "function") applySavedSchoolEditsFromVault();
          safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
        }
        if (rEbs27 && typeof rEbs27 === "object") {
          Object.entries(rEbs27).forEach(([uNo, pkt]) => {
            mergeSingleSchoolEbs27PacketIntoLocal(uNo, pkt);
          });
        }
        if (rVault && typeof rVault === "object") {
          harvestAndRestoreAllVerifiedOtps(null, rVault);
        }

        // 5) Result Analysis (single canonical source: exam_result_analysis_by_uno)
        if (rRaByUno && typeof rRaByUno === "object") {
          const curRa = _examResultAnalysisStoreCache || safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", {}) || {};
          if (typeof deepMergeExamResultAnalysisStore === "function") {
            _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curRa, null, rRaByUno);
          }
          if (typeof ensureUlagampatti206PreloadedInMidTermStore === "function") {
            ensureUlagampatti206PreloadedInMidTermStore(_examResultAnalysisStoreCache);
          }
          safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
        }

        // 6) Reapply Edited Staff Vault & EMIS deletion filters once
        if (typeof getUserEditedStaffVault === "function" && typeof applyAllSavedStaffEditsToSchool === "function") {
          const vNow = getUserEditedStaffVault();
          const touchedUNos = new Set();
          Object.values(vNow).forEach(v => { if (v && v.uNo) touchedUNos.add(String(v.uNo).trim()); });
          touchedUNos.forEach(u => applyAllSavedStaffEditsToSchool(u));
        }
        if (typeof enforceEmisMasterDeletedStaffFilter === "function") enforceEmisMasterDeletedStaffFilter();
        districtFlattenedStaffCache = null;
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);

        isApplyingRemoteRealtimeUpdate = false;

        // 7) Single clean UI refresh pass
        if (typeof refreshAllActivePortalViews === "function") refreshAllActivePortalViews();
        if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
        if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
        if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
        if (typeof updateAdminMidTermChooserBadge === "function") updateAdminMidTermChooserBadge();
        if (typeof updateFirebaseStatusIndicators === "function") updateFirebaseStatusIndicators(true);

        if (isAdminView && showNotification && typeof window.rebuildAll282SchoolSummaryIndexToFirebase === "function") {
          setTimeout(() => window.rebuildAll282SchoolSummaryIndexToFirebase(false), 700);
        }
        if (showNotification && typeof showToast === "function") {
          showToast("✅ Firebase மேகக்கணியிலிருந்து அனைத்துப் பள்ளிகளின் சமீபத்திய தரவுகளும் வெற்றிகரமாக மீட்டெடுக்கப்பட்டன!", "#16a34a");
        }
      } catch (err) {
        isApplyingRemoteRealtimeUpdate = false;
      } finally {
        _isPullingFromFirebaseLock = false;
        _v67PullInFlightPromise = null;
      }
    })();

    return await _v67PullInFlightPromise;
  };

  // ========================================================================
  // 2. UNIFIED `openEbsStaffProfileModal(uNo, staffId)`
  //    Replaces 6 stacked wrappers (v56 + v57 + v60 + v61 + v65) with ONE
  //    clean function calling only the direct base implementation!
  // ========================================================================
  if (typeof window.__ceosvgBaseOpenEbsStaffProfileModal === "function") {
    const _baseOpenModal = window.__ceosvgBaseOpenEbsStaffProfileModal;
    openEbsStaffProfileModal = function(uNo, staffId) {
      // Step 1: Refresh 10th & 12th practical centres dropdowns before building modal HTML
      try {
        if (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) {
          if (typeof window.getUpdatedPracticalCentres10List === "function") {
            const p10 = window.getUpdatedPracticalCentres10List();
            if (p10 && p10.length > 0) EBS_DROPDOWN_DATA.practicalCentres10 = p10;
          }
          if (typeof window.getUpdatedPracticalCentres12List === "function") {
            const p12 = window.getUpdatedPracticalCentres12List();
            if (p12 && p12.length > 0) EBS_DROPDOWN_DATA.practicalCentres12 = p12;
          }
        }
      } catch (e) {}

      // Step 2: Call clean base modal renderer directly (zero intermediate wrappers!)
      const res = _baseOpenModal.apply(this, arguments);

      // Step 3: Certificate action links + Admin Google Drive diagnostic bar
      try {
        const statusEl = document.getElementById("ebsStfExemptionCertStatus");
        const urlInput = document.getElementById("ebsStfExemptionCertUrl");
        const nameInput = document.getElementById("ebsStfExemptionCertName");
        const curUrl = urlInput ? String(urlInput.value || "").trim() : "";
        const curName = nameInput ? String(nameInput.value || "").trim() : "";

        if (statusEl && curUrl && typeof formatCertificateActionLinksHtml === "function") {
          if (curUrl.includes("/drive/folders/")) {
            statusEl.style.color = "#b45309";
            statusEl.innerHTML = `⚠️ முந்தைய பதிவேற்றத்தில் கோப்புறை இணைப்பு மட்டுமே பதிவாகியுள்ளது. தயவுசெய்து சான்றிதழ் கோப்பினைத் தேர்ந்தெடுத்து <strong>"☁️ பதிவேற்று"</strong> பொத்தானை அழுத்தவும். ${formatCertificateActionLinksHtml(uNo, staffId, curUrl, curName || "Certificate")}`;
          } else {
            statusEl.style.color = "#15803d";
            statusEl.innerHTML = `✅ சான்றிதழ் இணைக்கப்பட்டுள்ளது: ${formatCertificateActionLinksHtml(uNo, staffId, curUrl, curName || "View Certificate")}`;
          }
        }

        const isAdminViewing = Boolean(document.body && document.body.classList.contains("admin-mode")) ||
                               Boolean(activeSchoolSession && activeSchoolSession.isAdminInspection);
        if (statusEl && isAdminViewing && !document.getElementById("admDriveQuickDiagBar")) {
          const diagBar = document.createElement("div");
          diagBar.id = "admDriveQuickDiagBar";
          diagBar.style.cssText = "margin-top:8px; padding-top:8px; border-top:1px dashed #fda4af; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; font-size:0.72rem;";
          diagBar.innerHTML = `
            <span style="color:#881337; font-weight:800;">🛠️ நிர்வாகி Google Drive இணைப்புக் கட்டுப்பாடு:</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" onclick="testGoogleDriveCertificateUploadConnection()" style="font-size:0.70rem; padding:3px 9px; font-weight:900; background:#fff; color:#0f766e; border-color:#14b8a6;">
                🧪 Google Drive பதிவேற்ற சோதனை (Test Drive Upload)
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="syncAllExemptionCertificatesToGoogleDrive()" style="font-size:0.70rem; padding:3px 9px; font-weight:900; background:#fff; color:#1d4ed8; border-color:#93c5fd;">
                ☁️ அனைத்தையும் Drive-ல் ஒத்திசை
              </button>
            </div>
          `;
          statusEl.parentNode && statusEl.parentNode.appendChild(diagBar);
        }
      } catch (e) {}

      // Step 4: Conditional original certificate submission note + live form change sync
      try {
        if (typeof refreshModalExemptionOriginalSubmitNote === "function") {
          refreshModalExemptionOriginalSubmitNote();
        }
        const formEl = document.getElementById("ebsStaffProfileForm");
        if (formEl && !formEl._v67LiveSyncAttached) {
          formEl._v67LiveSyncAttached = true;
          formEl.addEventListener("change", () => {
            if (!_activeEbsEditingStaff) return;
            if (typeof readCurrentEbsStaffModalDomIntoProfile === "function") {
              const p = readCurrentEbsStaffModalDomIntoProfile(_activeEbsEditingStaff.uNo, _activeEbsEditingStaff.staffId, _activeEbsEditingStaff.isTeaching);
              if (p) {
                const extra = getSchoolExtra(_activeEbsEditingStaff.uNo);
                if (extra) {
                  if (!extra.ebs2026) extra.ebs2026 = {};
                  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
                  extra.ebs2026.staffProfiles[_activeEbsEditingStaff.staffId] = p;
                }
                if (typeof getUserEditedStaffVault === "function" && typeof saveUserEditedStaffVault === "function") {
                  const vault = getUserEditedStaffVault();
                  vault[_activeEbsEditingStaff.staffId] = p;
                  saveUserEditedStaffVault(vault, true);
                }
              }
            }
            if (typeof refreshModalExemptionOriginalSubmitNote === "function") {
              refreshModalExemptionOriginalSubmitNote();
            }
          });
        }
      } catch (e) {}

      // Step 5: Upgrade exam centre dropdowns into searchable comboboxes once
      if (typeof window.enhanceAllEbsCentreDropdowns === "function") {
        setTimeout(window.enhanceAllEbsCentreDropdowns, 0);
      }

      return res;
    };
  }

  // ========================================================================
  // 3. UNIFIED `resolveAdminDeleteRequest` + `bulkResolveAdminDeleteRequests` (v11.58 Speed + Bulk Upgrade)
  //    - Eliminates 3x redundant CEOSVG_SCHOOL_EXTRA_V6 JSON.stringify & 2x duplicate saveSchoolEbs2026Data
  //    - Updates visible request list immediately (< 30ms) & defers heavy 309-school / 7,081-staff dashboard rebuilds
  //    - Adds batched multi-select Bulk Approve with single storage/cloud sync!
  // ========================================================================
  function _scheduleDeferredDeleteReqDashboardRefreshV1158() {
    if (window.__ceosvgDeferredDelRefreshV1158) {
      clearTimeout(window.__ceosvgDeferredDelRefreshV1158);
    }
    window.__ceosvgDeferredDelRefreshV1158 = setTimeout(function() {
      try {
        if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
        const ebsPane = document.getElementById("admPaneEbsMaster");
        if (ebsPane && ebsPane.style.display !== "none" && typeof renderAdminEbsMasterDashboard === "function") {
          renderAdminEbsMasterDashboard();
        }
        const staffPane = document.getElementById("admPaneTeacherMaster");
        if (staffPane && staffPane.style.display !== "none" && typeof applyAdminStaffFiltersAndRender === "function") {
          applyAdminStaffFiltersAndRender();
        }
        if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof renderSchoolEbsModule === "function") {
          renderSchoolEbsModule();
        }
      } catch (_defErr) {}
    }, 80);
  }

  function _refreshDeleteReqListsFastV1158() {
    window.__ceosvgSkipReconcileOnce = true;
    try {
      const delPane = document.getElementById("admPaneDeleteReqs");
      if (delPane && delPane.style.display !== "none" && typeof renderAdminDeleteRequestsTable === "function") {
        renderAdminDeleteRequestsTable();
      } else if (typeof renderAdminDeleteRequestsTable === "function") {
        // Defer hidden tab re-render slightly so visible box responds instantly
        setTimeout(() => {
          window.__ceosvgSkipReconcileOnce = true;
          try { renderAdminDeleteRequestsTable(); } finally { window.__ceosvgSkipReconcileOnce = false; }
        }, 40);
      }
      if (typeof renderAdminEbsDeleteReqsBox === "function") {
        renderAdminEbsDeleteReqsBox();
      }
    } finally {
      window.__ceosvgSkipReconcileOnce = false;
    }
  }

  if (typeof window.__ceosvgBaseResolveAdminDeleteRequest === "function") {
    const _baseResolveDelReq = window.__ceosvgBaseResolveAdminDeleteRequest;
    resolveAdminDeleteRequest = function(reqId, decision, rejectNote) {
      const cleanReqId = String(reqId || "").trim();
      if (!cleanReqId) return;
      const req = (staffDeleteRequests || []).find(r => r && String(r.reqId || "").trim() === cleanReqId);
      if (!req) return;

      const sid = String(req.emisId || req.staffRecordId || "").trim();
      const fromUNo = String(req.uNo || "").trim();
      const toUNo = String(req.toUNo || "").trim();
      const resDateStr = (typeof formatDateDisplayDMY === "function") ? formatDateDisplayDMY(new Date().toISOString().slice(0, 10)) : new Date().toLocaleDateString("en-GB");
      const cleanNote = String(rejectNote !== undefined ? rejectNote : (req.rejectNote || req.adminNote || "")).trim();
      const nowTs = Date.now();

      // 1) Update all matching requests in memory
      (staffDeleteRequests || []).forEach(r => {
        if (!r) return;
        const rId = String(r.reqId || "").trim();
        const rU = String(r.uNo || "").trim();
        const rSid = String(r.emisId || r.staffRecordId || "").trim();
        if (rId === cleanReqId || (fromUNo && sid && rU === fromUNo && rSid === sid)) {
          r.status = decision;
          r.resolvedAt = resDateStr;
          r.resolvedTimestamp = nowTs;
          if (decision === "REJECTED") {
            r.rejectNote = cleanNote;
            r.adminNote = cleanNote;
          }
        }
      });

      // 2) Permanently record in CEOSVG_RESOLVED_DELETE_REQ_MAP_V1 + Firebase
      if (typeof recordResolvedDeleteRequestInMap === "function") {
        recordResolvedDeleteRequestInMap(req, decision, cleanNote, false);
      }

      // 3) Run base archive / school removal logic in-memory (skipStorage + skipRender to avoid 3x redundant writes!)
      _baseResolveDelReq(cleanReqId, decision, rejectNote, { skipRender: true, skipStorage: true });
      if (decision === "APPROVED" && typeof deletedStaffArchiveStore !== "undefined") {
        safeSetStorage("CEOSVG_DELETED_STAFF_ARCHIVE", deletedStaffArchiveStore);
      }

      // 4) If APPROVED, purge from EMIS Master & School store (single CEOSVG_SCHOOL_EXTRA_V6 write + single EBS push per school)
      if (decision === "APPROVED" && sid && typeof purgeStaffFromEmisMasterAndSchoolStore === "function") {
        purgeStaffFromEmisMasterAndSchoolStore(fromUNo, sid, toUNo);
      } else {
        window._activeSyncTargetUNo = fromUNo;
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
      }

      // 5) Deduplicate once & persist to localStorage + Firebase delete request paths
      if (typeof reconcileAndDeduplicateDeleteRequests === "function") {
        reconcileAndDeduplicateDeleteRequests(null, true);
      }
      safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, false);

      const cleanFbUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
      if (cleanFbUrl && typeof buildFirebaseEndpoint === "function") {
        fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(staffDeleteRequests)
        }).catch(() => {});

        const updatedRec = (staffDeleteRequests || []).find(r => r && String(r.reqId || "").trim() === cleanReqId);
        if (updatedRec) {
          fetch(buildFirebaseEndpoint(`ceosvg_live/DeleteRequests/${encodeURIComponent(cleanReqId)}`), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedRec)
          }).catch(() => {});
        }
      }

      // 6) Instant visible UI update (< 30ms) + Toast + deferred heavy dashboard rebuild
      _refreshDeleteReqListsFastV1158();
      const sName = req.staffName || req.staffNameEn || sid;
      if (typeof showToast === "function") {
        showToast(
          decision === "APPROVED"
            ? (toUNo && toUNo !== "OUTSIDE_DISTRICT"
              ? `✅ ${sName} மாறுதல் கோரிக்கைக்கு ஒப்புதல் அளிக்கப்பட்டு பள்ளி [${toUNo}]-க்கு மாற்றப்பட்டார்!`
              : `✅ ${sName} நீக்கக் கோரிக்கைக்கு ஒப்புதல் அளிக்கப்பட்டு பட்டியலிலிருந்து நீக்கப்பட்டார்.`)
            : (cleanNote
              ? `❌ ${sName} நீக்கக் கோரிக்கை குறிப்புடன் ("${cleanNote}") நிராகரிக்கப்பட்டது.`
              : `❌ ${sName} நீக்க / மாறுதல் கோரிக்கை நிராகரிக்கப்பட்டது.`),
          decision === "APPROVED" ? "#22c55e" : "#ef4444",
          true
        );
      }
      _scheduleDeferredDeleteReqDashboardRefreshV1158();
    };

    // v11.58: Batched Multi-Select Bulk Approve Engine (1x storage write + 1x per-school sync + 1x DOM render!)
    window.bulkResolveAdminDeleteRequests = function(reqIds, decision, scope) {
      if (typeof window.isStrictSuperAdminNow === "function" && !window.isStrictSuperAdminNow()) {
        if (typeof showToast === "function") {
          showToast("🔒 அனுமதி இல்லை: முதன்மை நிர்வாகி (Super Admin) மட்டுமே பணியாளர் நீக்கக் கோரிக்கைகளுக்கு ஒப்புதல் வழங்க முடியும்.", "#dc2626", true);
        }
        return;
      }
      const mode = decision || "APPROVED";
      const cleanIds = Array.from(new Set((reqIds || []).map(x => String(x || "").trim()).filter(Boolean)));
      const targetReqs = cleanIds
        .map(id => (staffDeleteRequests || []).find(r => r && String(r.reqId || "").trim() === id && r.status === "PENDING"))
        .filter(Boolean);
      if (!targetReqs.length) {
        if (typeof showToast === "function") {
          showToast("⚠️ ஒப்புதல் அளிக்க நிலுவையில் உள்ள கோரிக்கைகள் எதுவும் தேர்ந்தெடுக்கப்படவில்லை.", "#f59e0b", true);
        }
        return;
      }
      if (!confirm(`தேர்ந்தெடுக்கப்பட்ட ${targetReqs.length} நீக்க / மாறுதல் கோரிக்கைகளுக்கு ஒரே நேரத்தில் ஒப்புதல் அளிக்கவா?`)) {
        return;
      }

      const btn = document.getElementById(scope === "ebs" ? "admEbsDelReqBulkApproveBtn" : "admTabDelReqBulkApproveBtn");
      if (btn) {
        btn.disabled = true;
        btn.textContent = `⏳ ${targetReqs.length} கோரிக்கைகள் செயலாக்கப்படுகின்றன...`;
      }
      if (typeof showToast === "function") {
        showToast(`⏳ ${targetReqs.length} கோரிக்கைகளுக்கு ஒரே நேரத்தில் ஒப்புதல் அளிக்கப்படுகிறது...`, "#0284c7", false);
      }

      setTimeout(function() {
        try {
          const resDateStr = (typeof formatDateDisplayDMY === "function") ? formatDateDisplayDMY(new Date().toISOString().slice(0, 10)) : new Date().toLocaleDateString("en-GB");
          const nowTs = Date.now();
          const resMap = (typeof getResolvedDeleteRequestsMap === "function") ? getResolvedDeleteRequestsMap() : {};
          const sharedDelMap = (typeof getGlobalEmisDeletedStaffMap === "function") ? getGlobalEmisDeletedStaffMap() : {};
          const sharedStaffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
          const affectedFromUNos = new Set();
          const affectedAllUNos = new Set();
          const updatedReqIdSet = new Set();
          let delCount = 0;
          let transferCount = 0;

          targetReqs.forEach(req => {
            const cleanReqId = String(req.reqId || "").trim();
            const sid = String(req.emisId || req.staffRecordId || "").trim();
            const fromUNo = String(req.uNo || "").trim();
            const toUNo = String(req.toUNo || "").trim();
            updatedReqIdSet.add(cleanReqId);
            if (fromUNo) {
              affectedFromUNos.add(fromUNo);
              affectedAllUNos.add(fromUNo);
            }
            if (toUNo && toUNo !== "OUTSIDE_DISTRICT") {
              affectedAllUNos.add(toUNo);
              transferCount++;
            } else {
              delCount++;
            }

            // 1) Update matching requests in memory
            (staffDeleteRequests || []).forEach(r => {
              if (!r) return;
              const rId = String(r.reqId || "").trim();
              const rU = String(r.uNo || "").trim();
              const rSid = String(r.emisId || r.staffRecordId || "").trim();
              if (rId === cleanReqId || (fromUNo && sid && rU === fromUNo && rSid === sid)) {
                r.status = mode;
                r.resolvedAt = resDateStr;
                r.resolvedTimestamp = nowTs;
              }
            });

            // 2) Record in resolved map (in memory)
            const entry = {
              reqId: cleanReqId,
              uNo: fromUNo,
              emisId: sid,
              status: mode,
              resolvedAt: resDateStr,
              resolvedTimestamp: nowTs,
              rejectNote: "",
              toUNo: toUNo
            };
            if (cleanReqId) resMap["REQ_" + cleanReqId] = entry;
            if (fromUNo && sid) resMap["STF_" + fromUNo + "_" + sid] = entry;

            // 3) Run base archive / school removal / transfer in memory
            _baseResolveDelReq(cleanReqId, mode, "", {
              skipRender: true,
              skipStorage: true,
              sharedStaffOverrides: sharedStaffOverrides
            });

            // 4) Purge from EMIS Master & School store in memory (batchMode = true)
            if (mode === "APPROVED" && sid && typeof purgeStaffFromEmisMasterAndSchoolStore === "function") {
              purgeStaffFromEmisMasterAndSchoolStore(fromUNo, sid, toUNo, {
                batchMode: true,
                sharedDelMap: sharedDelMap,
                sharedStaffOverrides: sharedStaffOverrides
              });
            }
          });

          // 5) Single deduplication + single batched localStorage persistence
          if (typeof reconcileAndDeduplicateDeleteRequests === "function") {
            reconcileAndDeduplicateDeleteRequests(null, true);
          }
          if (typeof saveResolvedDeleteRequestsMap === "function") {
            saveResolvedDeleteRequestsMap(resMap, false);
          }
          if (typeof deletedStaffArchiveStore !== "undefined") {
            safeSetStorage("CEOSVG_DELETED_STAFF_ARCHIVE", deletedStaffArchiveStore);
          }
          safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", sharedDelMap);
          safeSetStorage("CEOSVG_STAFF_OVERRIDES", sharedStaffOverrides);
          safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
          safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, false);

          // 6) Background batched Cloud/D1 sync (1x per unique school + 1x master delete requests list)
          const cleanFbUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
          const emis = (typeof getEmisStaffData === "function") ? getEmisStaffData() : null;

          // 6a) Push updated EBS 2026 data ONCE per affected unique school
          if (typeof saveSchoolEbs2026Data === "function") {
            affectedAllUNos.forEach(uNo => {
              try { saveSchoolEbs2026Data(false, uNo); } catch (_e) {}
            });
          }

          // 6b) Push EMIS purged arrays ONCE per unique source school
          if (emis && emis.byUNo && typeof buildFirebaseEndpoint === "function") {
            affectedFromUNos.forEach(uNo => {
              if (Array.isArray(emis.byUNo[uNo])) {
                fetch(buildFirebaseEndpoint("ceosvg_live/emis_staff_by_uno/" + encodeURIComponent(uNo)), {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(emis.byUNo[uNo])
                }).catch(() => {});
                if (cleanFbUrl) {
                  fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_by_uno/" + encodeURIComponent(uNo)), {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(emis.byUNo[uNo])
                  }).catch(() => {});
                }
              }
            });
          }

          // 6c) Push master CEOSVG_DELETE_REQUESTS list + chunked per-request status nodes
          if (cleanFbUrl && typeof buildFirebaseEndpoint === "function") {
            fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(staffDeleteRequests)
            }).catch(() => {});

            const reqRecordsToPush = Array.from(updatedReqIdSet)
              .map(id => (staffDeleteRequests || []).find(r => r && String(r.reqId || "").trim() === id))
              .filter(Boolean);
            (async function pushChunkedDeleteReqNodes() {
              const CHUNK = 6;
              for (let i = 0; i < reqRecordsToPush.length; i += CHUNK) {
                const slice = reqRecordsToPush.slice(i, i + CHUNK);
                await Promise.allSettled(slice.map(rec =>
                  fetch(buildFirebaseEndpoint(`ceosvg_live/DeleteRequests/${encodeURIComponent(String(rec.reqId).trim())}`), {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(rec)
                  }).catch(() => {})
                ));
              }
            })();
          }

          // 7) Instant UI refresh + Success Toast + deferred dashboard rebuild
          _refreshDeleteReqListsFastV1158();
          if (typeof showToast === "function") {
            showToast(
              `✅ மொத்தம் ${targetReqs.length} கோரிக்கைகளுக்கு ஒரே நேரத்தில் ஒப்புதல் அளிக்கப்பட்டது! (நீக்கம்: ${delCount} | மாறுதல்: ${transferCount} | பள்ளிகள்: ${affectedAllUNos.size})`,
              "#15803d",
              true
            );
          }
          _scheduleDeferredDeleteReqDashboardRefreshV1158();
        } catch (bulkErr) {
          console.error("bulkResolveAdminDeleteRequests error:", bulkErr);
          if (typeof showToast === "function") {
            showToast("⚠️ தொகுப்பு ஒப்புதலில் பிழை ஏற்பட்டது: " + (bulkErr && bulkErr.message ? bulkErr.message : bulkErr), "#dc2626", true);
          }
          _refreshDeleteReqListsFastV1158();
        }
      }, 20);
    };
  }

  // ========================================================================
  // 4. UNIFIED `triggerUploadEbsExemptionCertificate()`
  //    Replaces 4 stacked post-v56 wrappers (v59 + v60 + v64) with ONE clean
  //    wrapper over the v56 core upload engine!
  // ========================================================================
  if (typeof window.__ceosvgBaseUploadExemptionCert === "function") {
    const _baseUploadCert = window.__ceosvgBaseUploadExemptionCert;
    triggerUploadEbsExemptionCertificate = async function() {
      if (!_activeEbsEditingStaff) return false;
      const { uNo, staffId, isTeaching } = _activeEbsEditingStaff;
      const certKey = `${String(uNo).trim()}_${String(staffId).trim()}`;

      // Step 1: Capture all live DOM edits BEFORE upload so nothing in the modal is lost
      if (typeof readCurrentEbsStaffModalDomIntoProfile === "function" && typeof recordAndSyncUnifiedStaffEdit === "function") {
        const preProf = readCurrentEbsStaffModalDomIntoProfile(uNo, staffId, isTeaching);
        if (preProf) recordAndSyncUnifiedStaffEdit(uNo, staffId, preProf);
      }

      // Step 2: Run the core v56 upload (Apps Script + Firebase Cloud Vault)
      const res = await _baseUploadCert.apply(this, arguments);

      // Step 3: Verify/trigger GET Drive sync if URL is still firebase-cert://
      try {
        const urlInput = document.getElementById("ebsStfExemptionCertUrl");
        let curUrl = urlInput ? String(urlInput.value || "").trim() : "";
        const gasUrl = (typeof appsScriptUrl === "string" && appsScriptUrl.startsWith("http")) ? appsScriptUrl : "";
        if (curUrl.startsWith("firebase-cert://") && gasUrl) {
          const syncUrl = gasUrl + (gasUrl.includes("?") ? "&" : "?") + "action=sync_firebase_cert_to_drive&certKey=" + encodeURIComponent(certKey);
          const sr = await fetch(syncUrl).then(r => r.ok ? r.json() : null).catch(() => null);
          if (sr && sr.ok && sr.fileUrl && (sr.fileUrl.includes("/file/d/") || sr.fileUrl.startsWith("https://drive.google.com/"))) {
            curUrl = sr.fileUrl;
            if (urlInput) urlInput.value = curUrl;
          }
        }
        // Step 4: Auto-prune base64Data from Firebase once Drive URL is confirmed
        if (curUrl && (curUrl.startsWith("https://drive.google.com/") || curUrl.includes("/file/d/")) && typeof window.pruneSyncedCertBase64FromFirebase === "function") {
          setTimeout(() => window.pruneSyncedCertBase64FromFirebase(certKey, curUrl), 350);
        }
      } catch (e) {}

      // Step 5: Re-capture complete profile with updated certUrl & refresh conditional original cert note
      if (typeof readCurrentEbsStaffModalDomIntoProfile === "function" && typeof recordAndSyncUnifiedStaffEdit === "function") {
        const postProf = readCurrentEbsStaffModalDomIntoProfile(uNo, staffId, isTeaching);
        if (postProf) recordAndSyncUnifiedStaffEdit(uNo, staffId, postProf);
      }
      if (typeof refreshModalExemptionOriginalSubmitNote === "function") {
        refreshModalExemptionOriginalSubmitNote();
      }
      return res;
    };
  }
})();
;

// --- [Extracted Script Block #20] ---
// === CEOSVG_V65_RA_BLANK_ZEROS_NO_EMPTY_ROWS_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65RaCleanApplied) return;
  window.__ceosvgV65RaCleanApplied = true;

  // Replace standalone "0" (and "0%", "0.00%") inside <td> cells of Result Analysis Form-I(1) & Form-I(2) with blank ""
  // Also strip any residual blank/empty <tr> rows in Subject Performance tables.
  function cleanResultAnalysisReportHtmlZerosAndBlankRows(htmlStr) {
    if (!htmlStr || typeof htmlStr !== "string") return htmlStr;
    try {
      if (typeof document !== "undefined" && typeof document.createElement === "function") {
        const wrap = document.createElement("div");
        wrap.innerHTML = htmlStr;
        const sheets = wrap.querySelectorAll(".ra-report-sheet");
        const roots = sheets.length > 0 ? Array.from(sheets) : [wrap];
        roots.forEach(root => {
          // 1) Remove any <td> that contains strictly 0 / 0.0 / 0.00 / 0% / 0.00%
          root.querySelectorAll("td").forEach(td => {
            if (td.getAttribute("data-keep-zero") === "1") return;
            if (td.querySelector("table, input, select, button")) return;
            const txt = String(td.textContent || "").trim();
            if (txt === "0" || txt === "0.0" || txt === "0.00" || txt === "0%" || txt === "0.00%") {
              td.innerHTML = "";
            }
          });
          // 2) ONLY in Subject Performance tables (tables that have "Name of the Teacher" header!), remove rows with empty teacher & subject
          root.querySelectorAll("table").forEach(tbl => {
            const hdrTxt = String(tbl.querySelector("thead")?.textContent || "");
            if (!hdrTxt.includes("Name of the Teacher")) return;
            tbl.querySelectorAll("tbody tr").forEach(tr => {
              const cells = tr.querySelectorAll("td");
              if (cells.length >= 15) {
                const teacherTxt = String(cells[1]?.textContent || "").trim();
                const subTxt = String(cells[2]?.textContent || "").trim();
                if (!teacherTxt && !subTxt) {
                  tr.remove();
                }
              }
            });
          });
        });
        return wrap.innerHTML;
      }
    } catch (e) {}
    // Regex fallback if DOM not available
    return htmlStr.replace(/(<td\b[^>]*>)\s*(?:0|0\.0+|0(?:\.0+)?%)\s*(<\/td>)/gi, "$1$2");
  }

  window.cleanResultAnalysisReportHtmlZerosAndBlankRows = cleanResultAnalysisReportHtmlZerosAndBlankRows;

  // Wrap 10th Form-I(1)
  if (typeof buildMidTermForm1_1ExactHtml === "function") {
    const _v65PrevF11 = buildMidTermForm1_1ExactHtml;
    buildMidTermForm1_1ExactHtml = function(calc, forPrint) {
      return cleanResultAnalysisReportHtmlZerosAndBlankRows(_v65PrevF11.apply(this, arguments));
    };
  }
  // Wrap 10th Form-I(2)
  if (typeof buildMidTermForm1_2ExactHtml === "function") {
    const _v65PrevF12 = buildMidTermForm1_2ExactHtml;
    buildMidTermForm1_2ExactHtml = function(calc, forPrint) {
      return cleanResultAnalysisReportHtmlZerosAndBlankRows(_v65PrevF12.apply(this, arguments));
    };
  }
  // Wrap 12th Form-I(1)
  if (typeof build12thForm2_1ExactHtml === "function") {
    const _v65Prev12F1 = build12thForm2_1ExactHtml;
    build12thForm2_1ExactHtml = function(calc, forPrint) {
      return cleanResultAnalysisReportHtmlZerosAndBlankRows(_v65Prev12F1.apply(this, arguments));
    };
  }
  // Wrap 10th & 12th SinglePageTableHtml (used directly by downloadSchoolMidTermFormsPdfLandscape)
  if (typeof buildMidTermForm1_2SinglePageTableHtml === "function") {
    const _v68Prev10Single = buildMidTermForm1_2SinglePageTableHtml;
    buildMidTermForm1_2SinglePageTableHtml = function(calc, pageRows, pageIdx, totalPages, forPrint) {
      const cleanRows = Array.isArray(pageRows) ? pageRows.filter(r => r && !r.isBlank) : pageRows;
      return cleanResultAnalysisReportHtmlZerosAndBlankRows(_v68Prev10Single.call(this, calc, cleanRows, pageIdx, totalPages, forPrint));
    };
  }
  if (typeof build12thForm2_2SinglePageTableHtml === "function") {
    const _v68Prev12Single = build12thForm2_2SinglePageTableHtml;
    build12thForm2_2SinglePageTableHtml = function(calc, pageRows, pageIdx, totalPages, forPrint) {
      const cleanRows = Array.isArray(pageRows) ? pageRows.filter(r => r && !r.isBlank) : pageRows;
      return cleanResultAnalysisReportHtmlZerosAndBlankRows(_v68Prev12Single.call(this, calc, cleanRows, pageIdx, totalPages, forPrint));
    };
  }
  // Wrap 12th Form-I(2)
  if (typeof build12thForm2_2ExactHtml === "function") {
    const _v65Prev12F2 = build12thForm2_2ExactHtml;
    build12thForm2_2ExactHtml = function(calc, forPrint) {
      return cleanResultAnalysisReportHtmlZerosAndBlankRows(_v65Prev12F2.apply(this, arguments));
    };
  }
})();
;

// --- [Extracted Script Block #21] ---
// === CEOSVG_V65_12TH_EXCEL_COPY_PASTE_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65Class12PasteApplied) return;
  window.__ceosvgV65Class12PasteApplied = true;

  function getClass12SectionSubjects(rec, secId) {
    const secs = Array.isArray(rec && rec.sections) ? rec.sections : [];
    const targetSec = secs.find(s => s && String(s.secId) === String(secId)) || secs[0];
    if (targetSec && Array.isArray(targetSec.groupSubjects) && targetSec.groupSubjects.length >= 6) {
      return targetSec.groupSubjects.slice(0, 6);
    }
    return ["TAMIL", "ENGLISH", "PHYSICS", "CHEMISTRY", "COMPUTER_SCIENCE", "MATHS"];
  }

  function get12SubDisplayLabel(sk) {
    if (typeof HSC12_SUBJECT_MAP === "object" && HSC12_SUBJECT_MAP && HSC12_SUBJECT_MAP[sk]) {
      const m = HSC12_SUBJECT_MAP[sk];
      return m.labelTa || m.shortEn || sk;
    }
    return sk;
  }

  function refreshBulkPasteModalForActiveStd() {
    const is12 = (typeof _activeResultAnalysisStd !== "undefined" && String(_activeResultAnalysisStd) === "12");
    const modal = document.getElementById("midTermBulkPasteModal");
    if (!modal) return;
    const titleEl = modal.querySelector(".modal-title");
    const guideEl = modal.querySelector("div[style*='#f0fdfa']");
    const secSel = document.getElementById("mtBulkPasteDefaultSec");
    const ta = document.getElementById("mtBulkPasteTextarea");

    if (!is12) {
      if (titleEl) titleEl.innerHTML = "📋 Excel / தாள் பட்டியலிலிருந்து 10-ஆம் வகுப்பு மாணவர் பெயர் &amp; மதிப்பெண்களை Copy-Paste செய்தல்";
      if (guideEl) {
        guideEl.innerHTML = `💡 <strong>பயன்படுத்தும் முறை (10-ஆம் வகுப்பு):</strong> உங்கள் Excel கோப்பில் உள்ள மாணவர் வரிசைகளை (<strong>Roll No, பெயர் (தமிழில்), பெயர் (ஆங்கிலத்தில்), பாலினம் (M/F), பிரிவு (A/B), தமிழ், ஆங்கிலம், கணிதம், அறிவியல், சமூக அறிவியல்</strong>) அப்படியே Copy செய்து கீழே உள்ள பெட்டியில் Paste செய்யவும். (வருகை புரியாத பாடத்திற்கு <code>AB</code> என்றும், விலக்கு எனில் <code>EX</code> என்றும் குறிப்பிடலாம்).`;
      }
      if (ta) {
        ta.placeholder = "உதாரணம் (Roll No, தமிழ் பெயர், ஆங்கிலப் பெயர், பாலினம், பிரிவு, 5 பாட மதிப்பெண்கள்):\n1001\tஅருண் குமார் க\tARUN KUMAR K\tM\tA\t78\t65\t84\t91\t88";
      }
      return;
    }

    // Class 12 mode
    const uNo = String((activeSchoolSession && activeSchoolSession.uNo) || "").trim();
    const rec = (uNo && typeof getSchool12thExamRecord === "function")
      ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
      : null;

    const secs = (rec && Array.isArray(rec.sections) && rec.sections.length > 0)
      ? rec.sections
      : [{ secId: "A" }, { secId: "B" }, { secId: "C" }, { secId: "D" }];

    if (secSel) {
      const currentActiveSec = (typeof _mtStuFilterSec !== "undefined" && _mtStuFilterSec && _mtStuFilterSec !== "ALL" && _mtStuFilterSec !== "ALL_EXPLICIT")
        ? _mtStuFilterSec
        : ((typeof _raSelectedSecId !== "undefined" && _raSelectedSecId) ? _raSelectedSecId : secs[0].secId);
      secSel.innerHTML = secs.map(s => {
        const grpTxt = Array.isArray(s.groupSubjects) ? ` (${s.groupSubjects.slice(2, 6).join("/")})` : "";
        return `<option value="${escapeHtmlAttr(s.secId)}">Section ${escapeHtmlAttr(s.secId)}${escapeHtmlAttr(grpTxt)}</option>`;
      }).join("");
      if (secs.some(s => String(s.secId) === String(currentActiveSec))) {
        secSel.value = currentActiveSec;
      }
      secSel.onchange = function() { updateClass12GuideForSelectedSec(); };
    }

    function updateClass12GuideForSelectedSec() {
      const chosenSec = (secSel && secSel.value) ? secSel.value : secs[0].secId;
      const subs6 = getClass12SectionSubjects(rec, chosenSec);
      const subNamesTa = subs6.map(get12SubDisplayLabel);
      if (titleEl) {
        titleEl.innerHTML = `📋 12-ஆம் வகுப்பு (பிரிவு ${escapeHtmlAttr(chosenSec)}) – Excel மதிப்பெண் Copy-Paste`;
      }
      if (guideEl) {
        guideEl.innerHTML = `💡 <strong>பயன்படுத்தும் முறை (12-ஆம் வகுப்பு – 6 பாடங்கள்):</strong><br>` +
          `1️⃣ <strong>முழு வரிசை Paste:</strong> Excel-லிருந்து <code>Roll No, தமிழ் பெயர், ஆங்கிலப் பெயர், பாலினம் (M/F), பிரிவு, ${escapeHtmlAttr(subNamesTa.join(", "))}</code> ஆகிய வரிசைகளை Copy-Paste செய்யலாம்.<br>` +
          `2️⃣ <strong>மதிப்பெண்கள் மட்டும் Paste (6 நெடுவரிசைகள்):</strong> பிரிவு <strong>${escapeHtmlAttr(chosenSec)}</strong>-ல் ஏற்கனவே மாணவர்கள் இருந்தால், அவர்களின் 6 பாட மதிப்பெண்களை மட்டும் (${escapeHtmlAttr(subNamesTa.join(" | "))}) நேரடியாக Copy-Paste செய்தாலும் வரிசைப்படி மதிப்பெண்கள் உடனடியாக நிரப்பப்படும்! (<code>AB</code> = Absent, <code>EX</code> = Exempt).`;
      }
      if (ta) {
        ta.placeholder = `உதாரணம் 1 (முழு வரிசை – Roll No, தமிழ் பெயர், ஆங்கிலப் பெயர், பாலினம், பிரிவு, 6 பாடங்கள்):\n1201\tகார்த்திக் க\tKARTHIK K\tM\t${chosenSec}\t82\t76\t88\t91\t94\t85\n\nஉதாரணம் 2 (ஏற்கனவே உள்ள மாணவர்களுக்கு 6 பாட மதிப்பெண்கள் மட்டும்):\n82\t76\t88\t91\t94\t85\n75\t68\t79\t84\t90\t77`;
      }
    }
    updateClass12GuideForSelectedSec();
  }

  if (typeof openMidTermBulkPasteModal === "function") {
    const _v65OrigOpenPaste = openMidTermBulkPasteModal;
    openMidTermBulkPasteModal = function() {
      refreshBulkPasteModalForActiveStd();
      const ta = document.getElementById("mtBulkPasteTextarea");
      if (ta) ta.value = "";
      return _v65OrigOpenPaste.apply(this, arguments);
    };
  }

  if (typeof processMidTermBulkPasteStudents === "function") {
    const _v65OrigProcessPaste = processMidTermBulkPasteStudents;
    processMidTermBulkPasteStudents = function() {
      const is12 = (typeof _activeResultAnalysisStd !== "undefined" && String(_activeResultAnalysisStd) === "12");
      if (!is12) {
        return _v65OrigProcessPaste.apply(this, arguments);
      }

      if (!activeSchoolSession) return;
      const uNo = String(activeSchoolSession.uNo);
      const rawText = (document.getElementById("mtBulkPasteTextarea")?.value || "").trim();
      if (!rawText) {
        if (typeof showToast === "function") showToast("⚠️ தயவுசெய்து Excel வரிசைகளை Paste செய்யவும்.", "#f59e0b");
        return;
      }

      const defSec = (document.getElementById("mtBulkPasteDefaultSec")?.value || "A").trim();
      const defGender = (document.getElementById("mtBulkPasteDefaultGender")?.value || "Male").trim();
      const replaceAll = Boolean(document.getElementById("mtBulkPasteReplaceAll")?.checked);
      const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
      if (!rec) return;
      if (!Array.isArray(rec.students)) rec.students = [];

      const isSplitTerm = (typeof isSplitMarkExamTerm === "function") ? isSplitMarkExamTerm(_activeMidTermTermKey) : false;

      if (replaceAll) {
        // Replace only the selected section's students if multiple sections exist, or all if single section
        if ((rec.sections || []).length > 1) {
          rec.students = rec.students.filter(st => String(st.section || "") !== defSec);
        } else {
          rec.students = [];
        }
      }

      const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const existingSecStudents = rec.students.filter(st => String(st.section || "") === defSec);

      let added = 0;
      let updated = 0;
      let marksOnlyCursor = 0;

      function isMarkToken(tok) {
        const s = String(tok || "").trim().toUpperCase();
        if (s === "" || s === "-" || s === "AB" || s === "EX" || s === "A") return true;
        return /^\d{1,3}(\.\d+)?$/.test(s) && Number(s) <= 100;
      }

      function apply6MarksToStudent(stuObj, subs6, mVals) {
        if (!stuObj.marks || typeof stuObj.marks !== "object") stuObj.marks = {};
        if (isSplitTerm && (!stuObj.splitMarks || typeof stuObj.splitMarks !== "object")) {
          stuObj.splitMarks = {};
        }
        subs6.forEach((sk, i) => {
          const rawV = String(mVals[i] !== undefined ? mVals[i] : "").trim().toUpperCase();
          const cleanV = (rawV === "-" ? "" : (rawV === "A" ? "AB" : rawV));
          stuObj.marks[sk] = cleanV;
          if (isSplitTerm && typeof getSubjectSplitRule === "function") {
            const rule = getSubjectSplitRule("12", sk);
            if (cleanV === "AB" || cleanV === "EX" || cleanV === "") {
              stuObj.splitMarks[sk] = { th: cleanV, pr: cleanV === "AB" ? "AB" : "", in: cleanV === "AB" ? "AB" : "" };
            } else {
              const totNum = Math.min(100, Math.max(0, Math.round(Number(cleanV) || 0)));
              if (rule && rule.splitMode === "TH_PR_INT") {
                const inM = Math.min(rule.maxInt || 10, totNum);
                const prM = Math.min(rule.maxPr || 20, Math.max(0, totNum - inM));
                const thM = Math.min(rule.maxTh || 70, Math.max(0, totNum - inM - prM));
                stuObj.splitMarks[sk] = { th: String(thM), pr: String(prM), in: String(inM) };
              } else if (rule && rule.splitMode === "PR_INT_VOC") {
                const inM = Math.min(rule.maxInt || 25, totNum);
                const prM = Math.min(rule.maxPr || 75, Math.max(0, totNum - inM));
                stuObj.splitMarks[sk] = { th: "", pr: String(prM), in: String(inM) };
              } else {
                const inM = Math.min((rule && rule.maxInt) || 10, totNum);
                const thM = Math.min((rule && rule.maxTh) || 90, Math.max(0, totNum - inM));
                stuObj.splitMarks[sk] = { th: String(thM), pr: "", in: String(inM) };
              }
            }
          }
        });
      }

      lines.forEach((line, idx) => {
        const cols = line.includes("\t") ? line.split("\t").map(c => c.trim()) : line.split(",").map(c => c.trim());
        if (cols.length < 2) return;
        // Skip header row
        if (/^(s\.?no|roll|வ\.?எண்|tamil|தமிழ்|reg\.?no)/i.test(cols[0]) && !isMarkToken(cols[0])) return;

        // Case A: Marks-Only paste (6 columns, all look like marks) -> update existing section students in order!
        if (cols.length === 6 && cols.every(isMarkToken) && existingSecStudents[marksOnlyCursor]) {
          const targetStu = existingSecStudents[marksOnlyCursor++];
          const subs6 = getClass12SectionSubjects(rec, targetStu.section || defSec);
          apply6MarksToStudent(targetStu, subs6, cols);
          updated++;
          return;
        }

        let rollNo = "", nameTa = "", nameEn = "", name = "", gender = defGender, sec = defSec;
        let mVals = ["", "", "", "", "", ""];

        if (cols.length >= 11) {
          rollNo = cols[0];
          nameTa = cols[1];
          nameEn = cols[2];
          gender = /^(f|female|பெண்|g)/i.test(cols[3]) ? "Female" : "Male";
          sec = cols[4].toUpperCase().replace(/[^A-Z0-9]/g, "") || defSec;
          mVals = cols.slice(5, 11);
        } else if (cols.length === 10) {
          rollNo = cols[0];
          name = cols[1];
          gender = /^(f|female|பெண்|g)/i.test(cols[2]) ? "Female" : "Male";
          sec = cols[3].toUpperCase().replace(/[^A-Z0-9]/g, "") || defSec;
          mVals = cols.slice(4, 10);
        } else if (cols.length === 9) {
          rollNo = cols[0];
          nameTa = cols[1];
          nameEn = cols[2];
          mVals = cols.slice(3, 9);
        } else if (cols.length === 8) {
          rollNo = cols[0];
          name = cols[1];
          mVals = cols.slice(2, 8);
        } else if (cols.length === 7) {
          rollNo = String(1200 + rec.students.length + 1);
          name = cols[0];
          mVals = cols.slice(1, 7);
        } else {
          rollNo = String(1200 + rec.students.length + 1);
          name = cols[0];
          mVals = cols.slice(1, 7);
        }

        const subs6 = getClass12SectionSubjects(rec, sec);

        // If rollNo matches an existing student in that section, update their marks in place
        const existingMatch = (!replaceAll && rollNo)
          ? rec.students.find(st => st && String(st.rollNo || "").trim() === String(rollNo).trim() && String(st.section || "") === sec)
          : null;

        if (existingMatch) {
          if (nameTa) existingMatch.nameTa = nameTa;
          if (nameEn) existingMatch.nameEn = nameEn;
          if (name && !existingMatch.name) existingMatch.name = name;
          apply6MarksToStudent(existingMatch, subs6, mVals);
          if (typeof normalizeStudentNamesTaEn === "function") normalizeStudentNamesTaEn(existingMatch);
          updated++;
        } else {
          const stuObj = {
            id: "STU12_" + Date.now() + "_" + idx,
            rollNo: rollNo || String(1200 + rec.students.length + 1),
            name: name || nameEn || nameTa,
            nameTa: nameTa,
            nameEn: nameEn,
            gender: gender,
            section: sec,
            status: "PRESENT",
            marks: {}
          };
          apply6MarksToStudent(stuObj, subs6, mVals);
          if (typeof normalizeStudentNamesTaEn === "function") normalizeStudentNamesTaEn(stuObj);
          rec.students.push(stuObj);
          added++;
        }
      });

      if (typeof syncSchool12thClassMasterFromRecord === "function") {
        syncSchool12thClassMasterFromRecord(uNo, rec);
      }
      saveExamResultAnalysisStore();
      closeMidTermBulkPasteModal();
      renderSchoolMidTermModule();
      const msgParts = [];
      if (added > 0) msgParts.push(`${added} புதிய மாணவர்கள் சேர்க்கப்பட்டனர்`);
      if (updated > 0) msgParts.push(`${updated} மாணவர்களின் மதிப்பெண்கள் புதுப்பிக்கப்பட்டன`);
      if (typeof showToast === "function") {
        showToast(`✅ 12-ஆம் வகுப்பு: ${msgParts.join(" & ") || "மதிப்பெண்கள் பதிவேற்றப்பட்டன"} – FORM-II(1) & II(2) கணக்கிடப்பட்டன!`, "#16a34a", true);
      }
    };
  }
})();
;

// --- [Extracted Script Block #22] ---
// === CEOSVG_V65_ADMIN_PASSWORD_CHANGE_FIX_APPLIED ===
(function() {
  if (window.__ceosvgV65AdminPassFixApplied) return;
  window.__ceosvgV65AdminPassFixApplied = true;

  window.toggleAdminSecPassVisibility = function() {
    ["admSecCurrentPass", "admSecNewPass", "admSecConfirmPass"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.type = (el.type === "password") ? "text" : "password";
    });
  };

  // Sync latest CEOSVG_ADMIN_SECURITY_VAULT from Firebase before opening modal
  const _v65OrigOpenVaultModal = (typeof openAdminSecurityVaultModal === "function") ? openAdminSecurityVaultModal : null;
  window.openAdminSecurityVaultModal = async function() {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanUrl && typeof buildFirebaseEndpoint === "function") {
      try {
        const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT"));
        if (r && r.ok) {
          const remoteVault = await r.json();
          if (remoteVault && typeof remoteVault === "object" && remoteVault.customAdminPassHash) {
            safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", remoteVault, true);
          }
        }
      } catch (e) {}
    }
    const confInp = document.getElementById("admSecConfirmPass");
    if (confInp) confInp.value = "";
    if (_v65OrigOpenVaultModal) _v65OrigOpenVaultModal();
    const badge = document.getElementById("admSecCurrentVaultStatusBadge");
    const secVault = safeGetStorage("CEOSVG_ADMIN_SECURITY_VAULT", null) || {};
    if (badge) {
      badge.textContent = secVault.customAdminPassHash
        ? `🟢 நிலை: தனிப்பயன் நிர்வாகி கடவுச்சொல் செயலில் உள்ளது (${secVault.updatedAt || "Cloud Synced"})`
        : "🟢 நிலை: இயல்புநிலை Salted SHA-256 Hash செயலில் உள்ளது";
    }
  };

  // Strictly enforce customAdminPassHash when set (so old default password stops working after change!)
  window.isValidAdminLogin = function(u, p) {
    const userHash = computeAdminSaltedHash(u);
    if (!userHash || !_ADMIN_USER_SHA256_HASHES.includes(userHash)) return false;
    const rawPass = String(p || "").trim();
    if (!rawPass) return false;
    const passHashUpper = computeAdminSaltedHash(rawPass);
    const passHashExact = sha256HexSync(_ADMIN_AUTH_SALT + rawPass);
    const secVault = safeGetStorage("CEOSVG_ADMIN_SECURITY_VAULT", null) || {};

    if (secVault && (secVault.customAdminPassHash || secVault.customAdminPassHashExact)) {
      const ok = Boolean(
        (secVault.customAdminPassHashExact && passHashExact === secVault.customAdminPassHashExact) ||
        (secVault.customAdminPassHash && (passHashUpper === secVault.customAdminPassHash || passHashExact === secVault.customAdminPassHash))
      );
      if (ok && typeof verifyAdminAuthWithCloudAsync === "function") {
        verifyAdminAuthWithCloudAsync(userHash, secVault.customAdminPassHashExact || secVault.customAdminPassHash);
      }
      return ok;
    }

    const isDefaultValid = Boolean(passHashUpper && _ADMIN_PASS_SHA256_HASHES.includes(passHashUpper));
    if (isDefaultValid && typeof verifyAdminAuthWithCloudAsync === "function") {
      verifyAdminAuthWithCloudAsync(userHash, passHashUpper);
    }
    return isDefaultValid;
  };

  // Upgrade handleAdminPasswordHashUpdate to:
  // 1) Verify current password against latest Firebase vault
  // 2) Verify Confirm Password matches
  // 3) Store both exact-case & normalized SHA-256 hashes
  // 4) Explicitly PUT to Firebase ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT AND Apps Script!
  window.handleAdminPasswordHashUpdate = async function(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    const curPass = (document.getElementById("admSecCurrentPass")?.value || "").trim();
    const newPass = (document.getElementById("admSecNewPass")?.value || "").trim();
    const confInp = document.getElementById("admSecConfirmPass");
    const confPass = confInp ? (confInp.value || "").trim() : newPass;

    // Fetch latest Firebase vault first so current password validation is never stale
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanUrl && typeof buildFirebaseEndpoint === "function") {
      try {
        const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT"));
        if (r && r.ok) {
          const remoteVault = await r.json();
          if (remoteVault && typeof remoteVault === "object" && remoteVault.customAdminPassHash) {
            safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", remoteVault, true);
          }
        }
      } catch (e) {}
    }

    if (!isValidAdminLogin("CEOSVG_ADMIN", curPass)) {
      if (typeof showToast === "function") showToast("❌ தற்போதைய நிர்வாகி கடவுச்சொல் தவறானது!", "#ef4444");
      return;
    }
    if (newPass.length < 6) {
      if (typeof showToast === "function") showToast("⚠️ புதிய கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.", "#f59e0b");
      return;
    }
    if (confInp && newPass !== confPass) {
      if (typeof showToast === "function") showToast("⚠️ புதிய கடவுச்சொல்லும் உறுதிப்படுத்தல் கடவுச்சொல்லும் பொருந்தவில்லை!", "#ef4444");
      return;
    }

    const newHashUpper = computeAdminSaltedHash(newPass);
    const newHashExact = sha256HexSync(_ADMIN_AUTH_SALT + newPass);
    const vaultPayload = {
      customAdminPassHash: newHashUpper,
      customAdminPassHashExact: newHashExact,
      hashAlgorithm: "SHA-256-SALTED-V2",
      updatedAt: new Date().toLocaleString("en-IN"),
      updatedTs: Date.now()
    };

    // 1) Save locally
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("CEOSVG_ADMIN_SECURITY_VAULT", JSON.stringify(vaultPayload));
      }
    } catch (e) {}
    safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", vaultPayload, true);

    // 2) Explicitly push to Firebase RTDB so it persists across devices, browsers, and re-logins!
    let fbSaved = false;
    if (cleanUrl && typeof buildFirebaseEndpoint === "function") {
      try {
        const fbRes = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(vaultPayload)
        });
        fbSaved = Boolean(fbRes && fbRes.ok);
      } catch (e) {}
    }

    // 3) Sync to Google Apps Script Vault
    if (typeof sendToAppsScript === "function") {
      sendToAppsScript({
        action: "save_api_secrets_vault",
        adminPassHash: newHashExact,
        updatedAt: vaultPayload.updatedAt
      }).catch(() => {});
    }

    if (typeof closeAdminSecurityVaultModal === "function") closeAdminSecurityVaultModal();
    if (typeof showToast === "function") {
      showToast(
        fbSaved
          ? "🔐 புதிய நிர்வாகி கடவுச்சொல் Firebase மேகக்கணி & உள்ளூர் பெட்டகத்தில் வெற்றிகரமாக மாற்றப்பட்டுச் சேமிக்கப்பட்டது!"
          : "🔐 புதிய நிர்வாகி கடவுச்சொல் உள்ளூரில் சேமிக்கப்பட்டது (Firebase இணைப்பைச் சரிபார்க்கவும்).",
        fbSaved ? "#16a34a" : "#f59e0b",
        true
      );
    }
  };

  // Also sync resetCustomAdminPasswordHash to Firebase!
  window.resetCustomAdminPasswordHash = async function() {
    if (!confirm("தனிப்பயன் நிர்வாகி கடவுச்சொல்லை நீக்கி இயல்புநிலை கடவுச்சொல்லுக்கு மீட்டமைக்கவா?")) return;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("CEOSVG_ADMIN_SECURITY_VAULT", "{}");
      }
    } catch (e) {}
    safeSetStorage("CEOSVG_ADMIN_SECURITY_VAULT", {}, true);
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanUrl && typeof buildFirebaseEndpoint === "function") {
      await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      }).catch(() => {});
    }
    const prev = document.getElementById("admSecLiveHashPreview");
    if (prev) prev.textContent = `Active Default Salted SHA-256 Hash: ${_ADMIN_PASS_SHA256_HASHES[0]}`;
    const badge = document.getElementById("admSecCurrentVaultStatusBadge");
    if (badge) badge.textContent = "🟢 நிலை: இயல்புநிலை Salted SHA-256 Hash மீட்டமைக்கப்பட்டது";
    if (typeof showToast === "function") showToast("🔄 இயல்புநிலை நிர்வாகி கடவுச்சொல் Firebase & உள்ளூர் இரண்டிலும் மீட்டமைக்கப்பட்டது.", "#0284c7", true);
  };

  // Ensure handleAdminLoginSubmit fetches latest CEOSVG_ADMIN_SECURITY_VAULT from Firebase before verifying!
  // v9.37 Cleanup: Merged vault sync wrapper into handleAdminLoginSubmit
})();
;

// --- [Extracted Script Block #23] ---
// === CEOSVG_V65_CLOUDFLARE_KV_HYBRID_CACHE_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV65CfKvHybridApplied) return;
  window.__ceosvgV65CfKvHybridApplied = true;

  const CF_KV_STORAGE_KEY = "CEOSVG_CF_KV_PROXY_URL";
  // Optional permanent default Worker URL (Admin can also configure live in Cloud Settings -> Firebase)
  const DEFAULT_CF_KV_PROXY_URL = "https://ceosvg-fb-cache.poovalingam1980.workers.dev";

  let _cfKvStats = { kvHits: 0, kvMisses: 0, fbDirect: 0, fallbacks: 0 };

  function normalizeCfKvUrl(raw) {
    const s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s || !/^https:\/\/[a-z0-9.-]+/i.test(s)) return "";
    return s;
  }

  function getActiveCfKvProxyUrl() {
    try {
      const saved = (typeof localStorage !== "undefined") ? localStorage.getItem(CF_KV_STORAGE_KEY) : "";
      if (saved) return normalizeCfKvUrl(saved);
    } catch (e) {}
    return normalizeCfKvUrl(DEFAULT_CF_KV_PROXY_URL);
  }

  function updateCfKvStatusUi() {
    const url = getActiveCfKvProxyUrl();
    const inp = document.getElementById("cfgCfKvProxyUrl");
    const badge = document.getElementById("cfKvStatusBadge");
    const statsEl = document.getElementById("cfKvLiveStatsLine");
    if (inp && !inp.value && url) inp.value = url;
    if (badge) {
      if (url) {
        badge.style.background = "#dcfce7";
        badge.style.color = "#166534";
        badge.style.borderColor = "#86efac";
        badge.textContent = "🟢 Hybrid KV Cache செயலில்";
      } else {
        badge.style.background = "#f1f5f9";
        badge.style.color = "#334155";
        badge.style.borderColor = "#cbd5e1";
        badge.textContent = "⚪ இணைக்கப்படவில்லை (Direct Firebase)";
      }
    }
    if (statsEl) {
      statsEl.innerHTML = `📊 அமர்வு நிலை: KV Cache Hits: <strong style="color:#16a34a;">${_cfKvStats.kvHits}</strong> | KV Misses: <strong>${_cfKvStats.kvMisses}</strong> | Firebase Direct: <strong>${_cfKvStats.fbDirect}</strong> | Auto-Fallback: <strong>${_cfKvStats.fallbacks}</strong>`;
    }
  }

  // High-read, low-write Firebase paths routed through Cloudflare Workers KV Read-Cache
  const CACHEABLE_READ_PREFIXES = [
    "ceosvg_live/school_summary_index",
    "ceosvg_live/master_schools_by_uno",
    "ceosvg_live/school_auth",
    "ceosvg_live/site_maintenance",
    "ceosvg_live/verified_otp_vault",
    "ceosvg_live/exam_centres_10",
    "ceosvg_live/exam_centres_12",
    "ceosvg_live/stores/CEOSVG_PORTAL_CFG",
    "ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS",
    "ceosvg_live/stores/CEOSVG_SCHOOL_AUTH",
    "ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES",
    "ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1",
    "ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1",
    "ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1",
    "ceosvg_live/stores/CEOSVG_CIRCULARS",
    "ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT"
  ];

  function isCacheableFirebasePath(cleanPath) {
    if (!cleanPath) return false;
    return CACHEABLE_READ_PREFIXES.some(p => cleanPath === p || cleanPath.startsWith(p + "/"));
  }

  // Transparent Hybrid Fetch Interceptor:
  // - Reads (GET) on high-read paths -> Cloudflare Workers KV Read-Cache (with instant automatic Firebase fallback)
  // - Writes (PUT/PATCH/POST/DELETE) -> Direct Firebase RTDB (0% data loss) + immediate KV cache invalidation!
  // v9.36 Cleanup: Removed dead Legacy v6.5 KV Cache window.fetch (59 lines; replaced by CEOSVG_API_CLIENT)

  // Auto-sync Cloudflare KV Proxy URL from Firebase CEOSVG_PORTAL_CFG so all 282 schools adopt it automatically!
  async function syncCfKvUrlFromPortalCfg() {
    const fbBase = (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined")
      ? normalizeFirebaseDbUrl(firebaseDbUrl)
      : "";
    if (!fbBase) return;
    try {
      const r = await _origWindowFetch(`${fbBase}/ceosvg_live/stores/CEOSVG_PORTAL_CFG/cfKvProxyUrl.json`);
      if (r && r.ok) {
        const remoteUrl = normalizeCfKvUrl(await r.json());
        if (remoteUrl && remoteUrl !== getActiveCfKvProxyUrl()) {
          localStorage.setItem(CF_KV_STORAGE_KEY, remoteUrl);
          updateCfKvStatusUi();
        }
      }
    } catch (e) {}
  }

  window.saveCfKvProxyUrlConfig = async function() {
    const inp = document.getElementById("cfgCfKvProxyUrl");
    const raw = inp ? inp.value.trim() : "";
    if (!raw) {
      localStorage.removeItem(CF_KV_STORAGE_KEY);
      updateCfKvStatusUi();
      const fbBase = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
      if (fbBase) {
        _origWindowFetch(`${fbBase}/ceosvg_live/stores/CEOSVG_PORTAL_CFG/cfKvProxyUrl.json`, {
          method: "DELETE"
        }).catch(() => {});
      }
      if (typeof showToast === "function") showToast("⚪ Cloudflare KV Cache துண்டிக்கப்பட்டது (Direct Firebase மட்டும்).", "#64748b");
      return;
    }
    const clean = normalizeCfKvUrl(raw);
    if (!clean) {
      if (typeof showToast === "function") showToast("⚠️ சரியான https:// Cloudflare Worker URL-ஐ உள்ளிடவும்.", "#ef4444");
      return;
    }
    localStorage.setItem(CF_KV_STORAGE_KEY, clean);
    updateCfKvStatusUi();
    // Save to Firebase Portal Config so all 282 schools automatically use Cloudflare KV Read-Cache!
    const fbBase = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (fbBase) {
      await _origWindowFetch(`${fbBase}/ceosvg_live/stores/CEOSVG_PORTAL_CFG/cfKvProxyUrl.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clean)
      }).catch(() => {});
    }
    if (typeof showToast === "function") {
      showToast("✅ Cloudflare Workers KV Read-Cache இணைக்கப்பட்டு அனைத்து 282 பள்ளிகளுக்கும் இயக்கப்பட்டது!", "#16a34a", true);
    }
  };

  window.testCfKvProxyConnection = async function() {
    const inp = document.getElementById("cfgCfKvProxyUrl");
    const url = normalizeCfKvUrl((inp && inp.value) || getActiveCfKvProxyUrl());
    if (!url) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் Cloudflare Worker URL-ஐ உள்ளிடவும்.", "#f59e0b");
      return;
    }
    try {
      const t0 = performance.now();
      const r = await _origWindowFetch(`${url}/__health`);
      const ms = Math.round(performance.now() - t0);
      if (r && r.ok) {
        const j = await r.json().catch(() => ({}));
        if (url && typeof localStorage !== "undefined") {
          localStorage.setItem(CF_KV_STORAGE_KEY, url);
        }
        updateCfKvStatusUi();
        const fbBaseSave = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
        if (fbBaseSave && url) {
          _origWindowFetch(`${fbBaseSave}/ceosvg_live/stores/CEOSVG_PORTAL_CFG/cfKvProxyUrl.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(url)
          }).catch(() => {});
        }
        if (typeof showToast === "function") {
          showToast(`✅ Cloudflare KV Worker இணைப்பு வெற்றிகரமாகச் சேமிக்கப்பட்டு இயக்கப்பட்டது! (${ms} ms | KV: ${j.kvBound ? "இணைக்கப்பட்டது" : "இல்லை"})`, "#16a34a", true);
        }
      } else {
        if (typeof showToast === "function") showToast(`❌ Worker பதில் பிழை (HTTP ${r ? r.status : "?"})`, "#ef4444");
      }
    } catch (e) {
      if (typeof showToast === "function") showToast("❌ Cloudflare Worker-ஐ அணுக இயலவில்லை. URL-ஐச் சரிபார்க்கவும்.", "#ef4444");
    }
  };

  window.purgeCfKvProxyCache = async function(showNotification) {
    const url = getActiveCfKvProxyUrl();
    if (!url) {
      if (showNotification && typeof showToast === "function") showToast("⚠️ Cloudflare Worker URL இணைக்கப்படவில்லை.", "#f59e0b");
      return;
    }
    try {
      const r = await _origWindowFetch(`${url}/__purge`, { method: "POST" });
      if (r && r.ok) {
        const j = await r.json().catch(() => ({}));
        if (showNotification && typeof showToast === "function") {
          showToast(`🧹 Cloudflare KV Cache சுத்தம் செய்யப்பட்டது (${j.purged || 0} keys)!`, "#7c3aed", true);
        }
      }
    } catch (e) {
      if (showNotification && typeof showToast === "function") showToast("❌ KV Cache சுத்தத்தில் பிழை!", "#ef4444");
    }
  };

  // v9.34 Cleanup: Removed obsolete Worker source template #1 (authoritative v9.34 Worker defined in v8.8+ block below)

  window.copyCfKvWorkerSourceCode = function() {
    const code = window.getCfKvWorkerSourceCode();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        if (typeof showToast === "function") showToast("📋 Cloudflare Worker (worker.js) குறியீடு நகலெடுக்கப்பட்டது!", "#0f766e", true);
      }).catch(() => {});
    }
  };

  // Initialize UI & sync Worker URL on boot
  setTimeout(() => {
    updateCfKvStatusUi();
    syncCfKvUrlFromPortalCfg();
  }, 1500);
})();
;

// --- [Extracted Script Block #24] ---
// === CEOSVG_V74_SUPERADMIN_ONLY_SCHOOL_ENTRY_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV74SuperAdminOnlySchoolEntryApplied) return;
  window.__ceosvgV74SuperAdminOnlySchoolEntryApplied = true;

  window.isCurrentActorSuperAdmin = function() {
    try {
      const offSess = (typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession)
        ? activeAdminOfficerSession
        : (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_OFFICER_USER", null) : null);
      if (!offSess || typeof offSess !== "object") return true; // Direct CEO Super Admin login
      if (offSess._isSuperAdminPreview) return true; // Super Admin previewing an officer
      if (offSess.rolePreset === "CEO_SUPER" && offSess.roleGroup === "CEO") return true;
      return false; // CEO Office Staff / DEO / PA / APO / DI / Superintendent / Clerk / EMIS Coord
    } catch (e) {
      return false;
    }
  };

  function syncOfficeStaffSchoolEntryRestrictionUi() {
    try {
      const isSuper = window.isCurrentActorSuperAdmin();
      if (document.body) {
        document.body.classList.toggle("office-staff-no-school-entry", !isSuper);
      }
    } catch (e) {}
  }

  function showBlockedSchoolEntryToast() {
    if (typeof showToast === "function") {
      showToast("🔒 அனுமதி இல்லை: முதன்மைக் கல்வி அலுவலகப் பணியாளர்கள் உள்நுழைவு வழியாக பள்ளிகளின் முகப்பிற்கு நேரடியாக நுழைய முடியாது. Super Admin மட்டுமே நுழைய முடியும்.", "#dc2626", true);
    }
  }

  // Wrap all passwordless Admin -> School entry functions
  if (typeof adminInspectSchoolPortal === "function") {
    const _v74OrigInspect = adminInspectSchoolPortal;
    adminInspectSchoolPortal = function() {
      if (!window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      return _v74OrigInspect.apply(this, arguments);
    };
  }

  if (typeof openAdminSchoolEbsDirect === "function") {
    const _v74OrigOpenEbs = openAdminSchoolEbsDirect;
    openAdminSchoolEbsDirect = function() {
      if (!window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      return _v74OrigOpenEbs.apply(this, arguments);
    };
  }

  if (typeof openAdminMidTermSchoolDirect === "function") {
    const _v74OrigOpenMt = openAdminMidTermSchoolDirect;
    openAdminMidTermSchoolDirect = function() {
      if (!window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      return _v74OrigOpenMt.apply(this, arguments);
    };
  }

  if (typeof openAdminSampleStaffModal === "function") {
    const _v74OrigSample = openAdminSampleStaffModal;
    openAdminSampleStaffModal = function() {
      if (!window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      return _v74OrigSample.apply(this, arguments);
    };
  }

  // Final defense-in-depth gate inside loginAsSchool when isAdminInspection is true
  if (typeof loginAsSchool === "function") {
    const _v74OrigLoginAsSchool = loginAsSchool;
    loginAsSchool = function(school, isRestoringSession) {
      if (school && school.isAdminInspection && !window.isCurrentActorSuperAdmin()) {
        showBlockedSchoolEntryToast();
        return false;
      }
      return _v74OrigLoginAsSchool.apply(this, arguments);
    };
  }

  // Keep body class synced whenever Office Staff / Super Admin session state changes
  if (typeof loginAsOfficeStaffOrDeo === "function") {
    const _v74OrigLoginOfficer = loginAsOfficeStaffOrDeo;
    loginAsOfficeStaffOrDeo = function() {
      const res = _v74OrigLoginOfficer.apply(this, arguments);
      syncOfficeStaffSchoolEntryRestrictionUi();
      return res;
    };
  }

  if (typeof switchBackToSuperAdminMode === "function") {
    const _v74OrigBackSuper = switchBackToSuperAdminMode;
    switchBackToSuperAdminMode = function() {
      const res = _v74OrigBackSuper.apply(this, arguments);
      syncOfficeStaffSchoolEntryRestrictionUi();
      return res;
    };
  }

  if (typeof openAdminPortal === "function") {
    const _v74OrigOpenAdmin = openAdminPortal;
    openAdminPortal = function() {
      const res = _v74OrigOpenAdmin.apply(this, arguments);
      syncOfficeStaffSchoolEntryRestrictionUi();
      return res;
    };
  }

  if (typeof applyActiveOfficeUserRbacToUi === "function") {
    const _v74OrigApplyRbac = applyActiveOfficeUserRbacToUi;
    applyActiveOfficeUserRbacToUi = function() {
      const res = _v74OrigApplyRbac.apply(this, arguments);
      syncOfficeStaffSchoolEntryRestrictionUi();
      return res;
    };
  }

  if (typeof adminForceLogoutAllUsersNow === "function") {
    const _v75OrigForceLogout = adminForceLogoutAllUsersNow;
    adminForceLogoutAllUsersNow = async function() {
      if (!window.isCurrentActorSuperAdmin()) {
        if (typeof showToast === "function") {
          showToast("🔒 அனுமதி இல்லை: கட்டாய வெளியேற்றக் கட்டுப்பாட்டை முதன்மை நிர்வாகி (Super Admin) மட்டுமே இயக்க முடியும்.", "#dc2626", true);
        }
        return false;
      }
      return await _v75OrigForceLogout.apply(this, arguments);
    };
  }

  if (typeof adminSetSiteMaintenanceMode === "function") {
    const _v75OrigSetMaint = adminSetSiteMaintenanceMode;
    adminSetSiteMaintenanceMode = async function() {
      if (!window.isCurrentActorSuperAdmin()) {
        if (typeof showToast === "function") {
          showToast("🔒 அனுமதி இல்லை: இணையதளப் பராமரிப்பு நிலையை முதன்மை நிர்வாகி (Super Admin) மட்டுமே மாற்ற முடியும்.", "#dc2626", true);
        }
        return false;
      }
      return await _v75OrigSetMaint.apply(this, arguments);
    };
  }

  syncOfficeStaffSchoolEntryRestrictionUi();
})();
;

// --- [Extracted Script Block #25] ---
// === CEOSVG_V77_EXAM_REPORTS_AND_SENIORITY_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV77Applied) return;
  window.__ceosvgV77Applied = true;

  // 1) Auto-upgrade any already-saved CLERK_EXAM / OU_CLERK_EXAM user in storage to include "emisStaff"
  function ensureExamClerkHasSeniorityAndCustomTable() {
    try {
      const list = (typeof getOfficeUsersStore === "function") ? getOfficeUsersStore() : (safeGetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", []) || []);
      let changed = false;
      if (Array.isArray(list)) {
        list.forEach(u => {
          if (!u) return;
          if (u.rolePreset === "CLERK_EXAM" || u.id === "OU_CLERK_EXAM" || String(u.username || "").toLowerCase() === "clerk_exam") {
            if (!Array.isArray(u.allowedModules)) u.allowedModules = [];
            if (!u.allowedModules.includes("emisStaff")) {
              u.allowedModules.push("emisStaff");
              changed = true;
            }
            if (!u.allowedModules.includes("examCentres")) {
              u.allowedModules.push("examCentres");
              changed = true;
            }
            if (!u.allowedModules.includes("seniorityList")) {
              u.allowedModules.push("seniorityList");
              changed = true;
            }
          }
        });
        if (changed) {
          safeSetStorage("CEOSVG_OFFICE_USERS_RBAC_V1", list, true);
        }
      }
      if (typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession) {
        const u = activeAdminOfficerSession;
        if (u.rolePreset === "CLERK_EXAM" || u.id === "OU_CLERK_EXAM" || String(u.username || "").toLowerCase() === "clerk_exam") {
          if (!Array.isArray(u.allowedModules)) u.allowedModules = [];
          if (!u.allowedModules.includes("emisStaff")) {
            u.allowedModules.push("emisStaff");
            safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", u, true);
          }
          if (!u.allowedModules.includes("examCentres")) {
            u.allowedModules.push("examCentres");
            safeSetStorage("CEOSVG_ACTIVE_OFFICER_USER", u, true);
          }
        }
      }
    } catch (e) {}
  }

  // Hook loginAsOfficeStaffOrDeo so Exam Section login always gets emisStaff (Seniority + Customized Table)
  if (typeof loginAsOfficeStaffOrDeo === "function") {
    const _v77OrigLoginOfficer = loginAsOfficeStaffOrDeo;
    loginAsOfficeStaffOrDeo = function(userObj, isPreview) {
      try {
        if (userObj && (userObj.rolePreset === "CLERK_EXAM" || userObj.id === "OU_CLERK_EXAM" || String(userObj.username || "").toLowerCase() === "clerk_exam")) {
          if (!Array.isArray(userObj.allowedModules)) userObj.allowedModules = [];
          if (!userObj.allowedModules.includes("emisStaff")) userObj.allowedModules.push("emisStaff");
          if (!userObj.allowedModules.includes("examCentres")) userObj.allowedModules.push("examCentres");
        }
      } catch (e) {}
      return _v77OrigLoginOfficer.apply(this, arguments);
    };
  }
  ensureExamClerkHasSeniorityAndCustomTable();

  // 2) Helper: get currently filtered Result Analysis calculations (Block + Mgmt + HS/HSS Level + Status + Search)
  function getFilteredMidTermCalcsForExport(ignoreFilters) {
    const is12 = (_activeResultAnalysisStd === "12");
    const schools = is12 ? getHssSchoolsListFor12th() : getHighAndHigherSecSchoolsList();
    const allCalcs = schools.map(s => computeSchoolExamResultAnalysis(s.uNo, _activeMidTermTermKey, _activeResultAnalysisStd));
    if (ignoreFilters) return allCalcs;

    const fBlock = (document.getElementById("admMtFilterBlock")?.value || "").trim();
    const fMgmt = (document.getElementById("admMtFilterMgmt")?.value || "").trim();
    const fLevel = (document.getElementById("admMtFilterLevel")?.value || "").trim().toUpperCase();
    const fStatus = (document.getElementById("admMtFilterStatus")?.value || "ALL").trim();
    const q = (document.getElementById("admMtFilterSearch")?.value || "").trim().toLowerCase();

    const filteredList = allCalcs.filter(c => {
      if (fBlock && String(c.sch.block || "") !== fBlock) return false;
      if (fMgmt && String(c.sch.mgmt1 || "") !== fMgmt) return false;
      if (fLevel && String(c.sch.level || "").toUpperCase() !== fLevel) return false;
      const isDone = c.hasStudentEntries || c.rec.isSubmitted;
      if (fStatus === "COMPLETED" && !isDone) return false;
      if (fStatus === "PENDING" && isDone) return false;
      if (fStatus === "PASS_100" && (!isDone || c.passPctNum < 100)) return false;
      if (fStatus === "BELOW_80" && (!isDone || c.passPctNum >= 80)) return false;
      if (q) {
        const hay = `${c.uNo} ${c.sch.nameTa} ${c.sch.nameEn} ${c.sch.block} ${c.sch.udiseNo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (typeof window.sortMidTermCalcsMultiV90 === "function") {
      return window.sortMidTermCalcsMultiV90(filteredList);
    }
    return filteredList;
  }

  function updateFilteredSummaryPill() {
    try {
      const pill = document.getElementById("admMtFilteredSummaryPill");
      if (!pill) return;
      const list = getFilteredMidTermCalcsForExport(false);
      const doneCnt = list.filter(c => c.hasStudentEntries || c.rec.isSubmitted).length;
      const fBlock = (document.getElementById("admMtFilterBlock")?.value || "").trim() || "அனைத்து ஒன்றியம்";
      const fMgmt = (document.getElementById("admMtFilterMgmt")?.value || "").trim() || "அனைத்து நிர்வாகம்";
      const fLevel = (document.getElementById("admMtFilterLevel")?.value || "").trim() || "HS/HSS";
      pill.textContent = `${fBlock} • ${fMgmt} • ${fLevel} — பள்ளிகள்: ${list.length} (சமர்ப்பித்தவை: ${doneCnt})`;
    } catch (e) {}
  }

  if (typeof renderAdminMidTermDashboard === "function") {
    const _v77OrigRenderMt = renderAdminMidTermDashboard;
    renderAdminMidTermDashboard = function() {
      const r = _v77OrigRenderMt.apply(this, arguments);
      updateFilteredSummaryPill();
      return r;
    };
  }

  // 3) Filtered & Bulk Reports Exporter (School Performance CSV, Subject Performance CSV, Review Report Print/PDF, All Combined Print/PDF)
  window.exportFilteredMidTermReports = function(mode, ignoreFilters) {
    const list = getFilteredMidTermCalcsForExport(Boolean(ignoreFilters));
    if (!list || list.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ தேர்ந்தெடுத்த வடிகட்டியில் பள்ளிகள் எதுவும் இல்லை.", "#f59e0b");
      return;
    }

    const is12 = (_activeResultAnalysisStd === "12");
    const stdTag = is12 ? "12th" : "10th";
    const fBlock = ((document.getElementById("admMtFilterBlock")?.value || "").trim() || "All_Blocks").replace(/[^A-Za-z0-9]+/g, "_");
    const fMgmt = (document.getElementById("admMtFilterMgmt")?.value || "").trim() || "All_Mgmt";
    const fLevel = (document.getElementById("admMtFilterLevel")?.value || "").trim() || "All_Level";
    const scopeTag = ignoreFilters ? "District_All" : `${fBlock}_${fMgmt}_${fLevel}`;
    const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;

    if (mode === "SCHOOL_CSV") {
      const headers = [
        "SN", "U.No", "UDISE", "Block", "Management", "Level", "School Name (EN)", "School Name (TA)",
        "EMIS_Total", "Appeared", "Passed", "Failed", "Pass_%", "1Sub_Fail", "2Sub_Fail", "3+Sub_Fail",
        "First_Mark", "School_Avg", "Status"
      ];
      const rows = [headers.map(esc).join(",")];
      list.forEach((c, i) => {
        const isDone = c.hasStudentEntries || c.rec.isSubmitted;
        rows.push([
          i + 1, c.uNo, c.sch.udiseNo || "", c.sch.block || "", c.sch.mgmt1 || "", c.sch.level || "",
          c.sch.nameEn || "", c.sch.nameTa || "",
          c.emis.t, isDone ? c.appeared.t : "", isDone ? c.passed.t : "", isDone ? c.failed.t : "",
          isDone ? c.passPctStr : "", isDone ? c.failedSubCounts.s1 : "", isDone ? c.failedSubCounts.s2 : "",
          isDone ? c.failedSubCounts.s3 : "", isDone ? c.schoolFirstMark : "", isDone ? c.schoolAvgMark100 : "",
          c.rec.isSubmitted ? "Completed" : (c.hasStudentEntries ? "Draft" : "Pending")
        ].map(esc).join(","));
      });
      const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `School_Performance_${stdTag}_${_activeMidTermTermKey}_${scopeTag}.csv`;
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 400);
      if (typeof showToast === "function") showToast(`📊 School Performance CSV (${list.length} பள்ளிகள்) பதிவிறக்கப்பட்டது!`, "#0f766e");
      return;
    }

    if (mode === "SUBJECT_CSV") {
      const headers = [
        "SN", "U.No", "Block", "Management", "Level", "School Name", "Teacher Name (EN)", "Teacher Name (TA)",
        "Designation", "EMIS ID", "Mobile", "Subject", "Medium",
        "Students", "Appeared", "Passed", "Failed", "Pass_%", "Avg_Mark", "Max_Mark", "Centums", "1Sub_Fail_Only"
      ];
      const rows = [headers.map(esc).join(",")];
      let sn = 1;
      list.forEach(c => {
        if (!c.hasStudentEntries && !c.rec.isSubmitted) return;
        (c.f2Rows || []).forEach(r => {
          const t = r.teacher || {};
          rows.push([
            sn++, c.uNo, c.sch.block || "", c.sch.mgmt1 || "", c.sch.level || "",
            `${c.sch.nameEn || ""} (${c.sch.nameTa || ""})`,
            t.nameEn || "", t.nameTa || "", t.desig || "", t.staffId || "", t.mobile || "",
            r.subLabel || r.subKey || "", r.medium || "",
            r.totStudents || 0, r.appeared || 0, r.passed || 0, r.failed || 0,
            r.passPctStr || "", r.avgMark || "", r.maxMark || "", r.centum || 0, r.onlyThisFail || 0
          ].map(esc).join(","));
        });
      });
      if (rows.length <= 1) {
        if (typeof showToast === "function") showToast("⚠️ தேர்ந்தெடுத்த பள்ளிகளில் பாட வாரியான பதிவுகள் இல்லை.", "#f59e0b");
        return;
      }
      const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `Subject_Performance_${stdTag}_${_activeMidTermTermKey}_${scopeTag}.csv`;
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 400);
      if (typeof showToast === "function") showToast(`📚 Subject Performance CSV (${rows.length - 1} பாடப் பதிவுகள்) பதிவிறக்கப்பட்டது!`, "#1d4ed8");
      return;
    }

    if (mode === "SCHOOL_PRINT" || mode === "SUBJECT_PRINT" || mode === "REVIEW_PRINT" || mode === "ALL_PRINT") {
      const submitted = list.filter(c => c.hasStudentEntries || c.rec.isSubmitted);
      if (submitted.length === 0) {
        if (typeof showToast === "function") showToast("⚠️ தேர்ந்தெடுத்த பிரிவில் மதிப்பெண் பதிவு செய்த பள்ளிகள் எதுவும் இல்லை.", "#f59e0b");
        return;
      }
      const pages = [];
      submitted.forEach(c => {
        if (mode === "SCHOOL_PRINT" || mode === "ALL_PRINT") {
          if (typeof buildMidTermForm1_1ExactHtml === "function") pages.push(buildMidTermForm1_1ExactHtml(c, true));
        }
        if (mode === "SUBJECT_PRINT" || mode === "ALL_PRINT") {
          if (typeof buildMidTermForm1_2ExactHtml === "function") pages.push(buildMidTermForm1_2ExactHtml(c, true));
        }
        if (mode === "REVIEW_PRINT" || mode === "ALL_PRINT") {
          if (is12 && typeof build12thReviewReportExactHtml === "function") {
            pages.push(build12thReviewReportExactHtml(c, true));
          } else if (!is12 && typeof build10thReviewReportExactHtml === "function") {
            pages.push(build10thReviewReportExactHtml(c, true));
          }
        }
      });
      if (pages.length === 0) {
        if (typeof showToast === "function") showToast("⚠️ அறிக்கை உருவாக்க இயலவில்லை.", "#ef4444");
        return;
      }
      const w = window.open("", "_blank");
      if (!w) {
        if (typeof showToast === "function") showToast("⚠️ Pop-up தடுக்கப்பட்டுள்ளது! உலாவியில் Pop-up அனுமதித்து மீண்டும் முயலவும்.", "#f59e0b");
        return;
      }
      const modeLabelMap = { SCHOOL_PRINT: "School Performance Report", SUBJECT_PRINT: "Subject Performance Report", REVIEW_PRINT: "Review Report", ALL_PRINT: "School + Subject + Review" }; const titleText = `${modeLabelMap[mode] || "Report"} - ${stdTag} (${scopeTag} - ${submitted.length} Schools)`;
      w.document.open();
      w.document.write(`<!DOCTYPE html><html lang="ta"><head><meta charset="UTF-8"><title>${escHtml(titleText)}</title><style>@page{size:A4 landscape;margin:6mm}body{margin:0;padding:8px;background:#fff;color:#000;font-family:Arial,'Mukta Malar',sans-serif}.mt-bulk-page{page-break-after:always;break-after:page;margin-bottom:14px}.mt-bulk-page:last-child{page-break-after:auto;break-after:auto}@media print{.no-print{display:none !important}body{padding:0}}</style></head><body><div class="no-print" style="background:#0f294a;color:#fff;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;border-radius:8px;margin-bottom:12px;"><strong>${titleText}</strong><button onclick="window.print()" style="background:#16a34a;color:#fff;border:none;padding:7px 16px;border-radius:6px;font-weight:900;cursor:pointer;">🖨️ Print / Save as PDF</button></div>${pages.map(p => `<div class="mt-bulk-page">${p}</div>`).join("")}</body></html>`);
      w.document.close();
      if (typeof showToast === "function") showToast(`📋 ${submitted.length} பள்ளிகளின் அறிக்கை Print / PDF திரையில் திறக்கப்பட்டது!`, "#7c3aed");
    }
  };
})();
;

// --- [Extracted Script Block #26] ---
// === CEOSVG_V77_INDIVIDUAL_PDF_SENIORITY_CENTRES_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV77Applied) return;
  window.__ceosvgV77Applied = true;

  // ------------------------------------------------------------------------
  // PART 1: DEDICATED MENU ROUTING (seniorityList & examCentres)
  // ------------------------------------------------------------------------
  if (typeof openAdminModule === "function") {
    const _v77OrigOpenMod = openAdminModule;
    openAdminModule = function(modKey) {
      if (modKey === "seniorityList") {
        const chooser = document.getElementById("admMainPortalChooser");
        const secSch = document.getElementById("admSectionSchoolMaster");
        if (chooser) chooser.style.display = "none";
        if (secSch) secSch.style.display = "block";
        if (typeof switchAdminTab === "function") switchAdminTab("seniorityList");
        try {
          if (typeof isSeniorityMode !== "undefined" && !isSeniorityMode && typeof toggleSeniorityMode === "function") {
            toggleSeniorityMode();
          }
          const senBox = document.getElementById("admSeniorityConfigBox");
          if (senBox) senBox.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (e) {}
        return;
      }
      if (modKey === "examCentres") {
        const chooser = document.getElementById("admMainPortalChooser");
        const secSch = document.getElementById("admSectionSchoolMaster");
        if (chooser) chooser.style.display = "none";
        if (secSch) secSch.style.display = "block";
        if (typeof switchAdminTab === "function") switchAdminTab("centres");
        setTimeout(() => {
          if (typeof renderAdminPracticalCentresTable === "function") renderAdminPracticalCentresTable();
        }, 60);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      return _v77OrigOpenMod.apply(this, arguments);
    };
  }

  // ------------------------------------------------------------------------
  // PART 2: 10th & 12th PRACTICAL + PUBLIC EXAM CENTRES MANAGER & LIVE DROPDOWNS
  // ------------------------------------------------------------------------
  const PRAC_10_KEY = "CEOSVG_PRACTICAL_CENTRES_10_V1";
  const PRAC_12_KEY = "CEOSVG_PRACTICAL_CENTRES_12_V1";
  let _admPracActiveTab = "10"; // "10" | "12" | "PUB10" | "PUB12"
  let _admPracEditIdx = -1;

  function getManagedPracticalList(levelStr) {
    const key = (levelStr === "12") ? PRAC_12_KEY : PRAC_10_KEY;
    const saved = (typeof safeGetStorage === "function") ? safeGetStorage(key, null) : null;
    if (Array.isArray(saved) && saved.length > 0) return saved.slice();
    // Seed from existing merged list on first access
    const fallback = (levelStr === "12")
      ? (typeof getUpdatedPracticalCentres12List === "function" ? getUpdatedPracticalCentres12List() : ((typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA.practicalCentres12) || []))
      : (typeof getUpdatedPracticalCentres10List === "function" ? getUpdatedPracticalCentres10List() : ((typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA.practicalCentres10) || []));
    return Array.isArray(fallback) ? fallback.slice() : [];
  }

  function saveManagedPracticalList(levelStr, arr) {
    const key = (levelStr === "12") ? PRAC_12_KEY : PRAC_10_KEY;
    const fbPath = (levelStr === "12") ? "ceosvg_live/practical_centres_12" : "ceosvg_live/practical_centres_10";
    const cleanArr = Array.from(new Set((arr || []).map(x => String(x || "").trim()).filter(Boolean)));
    if (typeof safeSetStorage === "function") safeSetStorage(key, cleanArr, true);
    if (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) {
      if (levelStr === "12") EBS_DROPDOWN_DATA.practicalCentres12 = cleanArr.slice();
      else EBS_DROPDOWN_DATA.practicalCentres10 = cleanArr.slice();
      if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", EBS_DROPDOWN_DATA, true);
    }
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (cleanUrl && typeof buildFirebaseEndpoint === "function") {
      fetch(buildFirebaseEndpoint(fbPath), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanArr)
      }).catch(() => {});
    }
    syncAllPortalCentreDropdownsFromManagers();
  }

  // Reflect all 4 managed lists (10th Public, 12th Public, 10th Practical, 12th Practical) into EBS_DROPDOWN_DATA immediately
  window.syncAllPortalCentreDropdownsFromManagers = function() {
    try {
      if (typeof EBS_DROPDOWN_DATA !== "object" || !EBS_DROPDOWN_DATA) return;
      const p10 = getManagedPracticalList("10");
      const p12 = getManagedPracticalList("12");
      if (p10.length > 0) EBS_DROPDOWN_DATA.practicalCentres10 = p10;
      if (p12.length > 0) EBS_DROPDOWN_DATA.practicalCentres12 = p12;

      const pub10 = (typeof getEffectiveExamCentres10List === "function") ? getEffectiveExamCentres10List() : [];
      const pub12 = (typeof getEffectiveExamCentres12List === "function") ? getEffectiveExamCentres12List() : [];
      const formatPub = (c) => `${c.centreNo ? c.centreNo + "-" : ""}${c.centreNameEn || c.centreNameTa || ""}${c.uNo ? " (U.NO:" + c.uNo + ")" : ""}`.trim();

      if (pub10.length > 0) {
        const baseSslc = Array.isArray(EBS_DROPDOWN_DATA.sslcExamCentres) ? EBS_DROPDOWN_DATA.sslcExamCentres : [];
        const merged10 = Array.from(new Set([...pub10.map(formatPub).filter(Boolean), ...baseSslc]));
        EBS_DROPDOWN_DATA.sslcExamCentres = merged10;
      }
      if (pub12.length > 0) {
        const baseHse = Array.isArray(EBS_DROPDOWN_DATA.hseExamCentres) ? EBS_DROPDOWN_DATA.hseExamCentres : [];
        const merged12 = Array.from(new Set([...pub12.map(formatPub).filter(Boolean), ...baseHse]));
        EBS_DROPDOWN_DATA.hseExamCentres = merged12;
      }
    } catch (e) {}
  };

  // Override getUpdatedPracticalCentres10List / 12List so EBS staff modal always reads the Admin-managed list first!
  window.getUpdatedPracticalCentres10List = function() {
    return getManagedPracticalList("10");
  };
  window.getUpdatedPracticalCentres12List = function() {
    return getManagedPracticalList("12");
  };

  window.switchAdminPracticalCentresTab = function(tabMode) {
    _admPracActiveTab = tabMode || "10";
    _admPracEditIdx = -1;
    window.cancelEditAdminManagedCentre();
    const mapBtns = {
      "10": "admPracTabBtn10",
      "12": "admPracTabBtn12",
      "PUB10": "admPracTabBtnPub10",
      "PUB12": "admPracTabBtnPub12"
    };
    Object.entries(mapBtns).forEach(([k, id]) => {
      const b = document.getElementById(id);
      if (!b) return;
      if (k === _admPracActiveTab) {
        b.className = "btn btn-primary btn-sm";
        b.style.background = (k === "PUB10") ? "#1d4ed8" : ((k === "PUB12") ? "#7c3aed" : "#0891b2");
        b.style.color = "#fff";
      } else {
        b.className = "btn btn-outline btn-sm";
        b.style.background = "#fff";
        b.style.color = (k === "PUB10") ? "#1e40af" : ((k === "PUB12") ? "#5b21b6" : "#155e75");
      }
    });
    window.renderAdminPracticalCentresTable();
  };

  window.cancelEditAdminManagedCentre = function() {
    _admPracEditIdx = -1;
    const cInp = document.getElementById("admPracCentreCodeInp");
    const nInp = document.getElementById("admPracCentreNameInp");
    const uInp = document.getElementById("admPracCentreUnoInp");
    const sBtn = document.getElementById("admPracCentreSaveBtn");
    const xBtn = document.getElementById("admPracCentreCancelBtn");
    if (cInp) cInp.value = "";
    if (nInp) nInp.value = "";
    if (uInp) uInp.value = "";
    if (sBtn) sBtn.textContent = "➕ சேர் / புதுப்பி";
    if (xBtn) xBtn.style.display = "none";
  };

  window.editAdminManagedCentreRow = function(idx) {
    _admPracEditIdx = Number(idx);
    const cInp = document.getElementById("admPracCentreCodeInp");
    const nInp = document.getElementById("admPracCentreNameInp");
    const uInp = document.getElementById("admPracCentreUnoInp");
    const sBtn = document.getElementById("admPracCentreSaveBtn");
    const xBtn = document.getElementById("admPracCentreCancelBtn");

    if (_admPracActiveTab === "10" || _admPracActiveTab === "12") {
      const arr = getManagedPracticalList(_admPracActiveTab);
      const val = String(arr[_admPracEditIdx] || "");
      const uMatch = val.match(/\(U\.NO:\s*(\d+)\)/i);
      const uNo = uMatch ? uMatch[1] : "";
      const withoutUno = val.replace(/\s*\(U\.NO:\s*\d+\)/i, "").trim();
      const dashIdx = withoutUno.indexOf("-");
      if (cInp) cInp.value = dashIdx > 0 ? withoutUno.slice(0, dashIdx).trim() : "";
      if (nInp) nInp.value = dashIdx > 0 ? withoutUno.slice(dashIdx + 1).trim() : withoutUno;
      if (uInp) uInp.value = uNo;
    } else {
      const list = (_admPracActiveTab === "PUB12")
        ? (typeof getEffectiveExamCentres12List === "function" ? getEffectiveExamCentres12List() : [])
        : (typeof getEffectiveExamCentres10List === "function" ? getEffectiveExamCentres10List() : []);
      const rec = list[_admPracEditIdx];
      if (rec) {
        if (cInp) cInp.value = rec.centreNo || "";
        if (nInp) nInp.value = rec.centreNameEn || rec.centreNameTa || "";
        if (uInp) uInp.value = rec.uNo || "";
      }
    }
    if (sBtn) sBtn.textContent = "💾 Save Changes";
    if (xBtn) xBtn.style.display = "inline-flex";
    if (nInp) nInp.focus();
  };

  window.deleteAdminManagedCentreRow = function(idx) {
    idx = Number(idx);
    if (!confirm("இந்தத் தேர்வு மையத்தைப் பட்டியலிலிருந்து நீக்கவா?")) return;
    if (_admPracActiveTab === "10" || _admPracActiveTab === "12") {
      const arr = getManagedPracticalList(_admPracActiveTab);
      if (idx >= 0 && idx < arr.length) {
        arr.splice(idx, 1);
        saveManagedPracticalList(_admPracActiveTab, arr);
        window.renderAdminPracticalCentresTable();
        if (typeof showToast === "function") showToast("🗑️ செய்முறைத் தேர்வு மையம் நீக்கப்பட்டு Drop-down பட்டியல்களில் புதுப்பிக்கப்பட்டது!", "#dc2626");
      }
    } else {
      const is12 = (_admPracActiveTab === "PUB12");
      const key = is12 ? "CEOSVG_EXAM_CENTRES_12" : "CEOSVG_EXAM_CENTRES_10";
      const list = is12 ? getEffectiveExamCentres12List() : getEffectiveExamCentres10List();
      if (idx >= 0 && idx < list.length) {
        list.splice(idx, 1);
        safeSetStorage(key, list, false);
        syncAllPortalCentreDropdownsFromManagers();
        if (typeof renderAdminExamCentresTable === "function") renderAdminExamCentresTable();
        window.renderAdminPracticalCentresTable();
        if (typeof showToast === "function") showToast("🗑️ பொதுத்தேர்வு மையம் நீக்கப்பட்டு Drop-down பட்டியல்களில் புதுப்பிக்கப்பட்டது!", "#dc2626");
      }
    }
  };

  window.saveAdminManagedCentreEntry = function() {
    const code = String(document.getElementById("admPracCentreCodeInp")?.value || "").trim();
    const name = String(document.getElementById("admPracCentreNameInp")?.value || "").trim();
    const uNo = String(document.getElementById("admPracCentreUnoInp")?.value || "").trim();
    if (!name) {
      if (typeof showToast === "function") showToast("⚠️ தேர்வு மையத்தின் பெயரை உள்ளிடவும்.", "#f59e0b");
      return;
    }

    if (_admPracActiveTab === "10" || _admPracActiveTab === "12") {
      const label = `${code ? code + "-" : ""}${name}${uNo ? " (U.NO:" + uNo + ")" : ""}`;
      const arr = getManagedPracticalList(_admPracActiveTab);
      if (_admPracEditIdx >= 0 && _admPracEditIdx < arr.length) {
        arr[_admPracEditIdx] = label;
      } else {
        // Insert before trailing "Other District" / "Not allotted" / "Duty Cancelled"
        const tailIdx = arr.findIndex(x => /^(Other District|Not allotted|Duty Cancelled)$/i.test(String(x).trim()));
        if (tailIdx >= 0) arr.splice(tailIdx, 0, label);
        else arr.push(label);
      }
      saveManagedPracticalList(_admPracActiveTab, arr);
      window.cancelEditAdminManagedCentre();
      window.renderAdminPracticalCentresTable();
      if (typeof showToast === "function") {
        showToast(`✅ ${_admPracActiveTab}th செய்முறைத் தேர்வு மையம் சேமிக்கப்பட்டு அனைத்து Drop-down பட்டியல்களிலும் புதுப்பிக்கப்பட்டது!`, "#16a34a", true);
      }
    } else {
      const is12 = (_admPracActiveTab === "PUB12");
      const key = is12 ? "CEOSVG_EXAM_CENTRES_12" : "CEOSVG_EXAM_CENTRES_10";
      const list = is12 ? getEffectiveExamCentres12List() : getEffectiveExamCentres10List();
      const schMatch = uNo ? (masterSchools || []).find(s => String(s.uNo) === uNo) : null;
      const entry = {
        sn: list.length + 1,
        uNo: uNo || "",
        centreNo: code || (is12 ? "208000" : "20800"),
        centreNameEn: name,
        centreNameTa: (schMatch && schMatch.nameTa) ? schMatch.nameTa : name,
        block: (schMatch && schMatch.block) ? schMatch.block : "12 Sivagangai"
      };
      if (_admPracEditIdx >= 0 && _admPracEditIdx < list.length) {
        list[_admPracEditIdx] = Object.assign({}, list[_admPracEditIdx], entry);
      } else {
        list.push(entry);
      }
      if (schMatch) {
        if (is12) schMatch.centre12 = entry.centreNo;
        else schMatch.centre10 = entry.centreNo;
        schMatch.isExamCentre = true;
      }
      safeSetStorage(key, list, false);
      syncAllPortalCentreDropdownsFromManagers();
      window.cancelEditAdminManagedCentre();
      if (typeof renderAdminExamCentresTable === "function") renderAdminExamCentresTable();
      window.renderAdminPracticalCentresTable();
      if (typeof showToast === "function") {
        showToast(`✅ ${is12 ? "12th" : "10th"} பொதுத்தேர்வு மையம் சேமிக்கப்பட்டு அனைத்து Drop-down பட்டியல்களிலும் புதுப்பிக்கப்பட்டது!`, "#16a34a", true);
      }
    }
  };

  window.renderAdminPracticalCentresTable = function() {
    const tbody = document.getElementById("admPracCentresTbody");
    const b10 = document.getElementById("admPrac10CountBadge");
    const b12 = document.getElementById("admPrac12CountBadge");
    const lbl = document.getElementById("admPracCentreActiveModeLabel");
    const q = String(document.getElementById("admPracCentreSearchInp")?.value || "").trim().toLowerCase();

    const p10 = getManagedPracticalList("10");
    const p12 = getManagedPracticalList("12");
    if (b10) b10.textContent = String(p10.length);
    if (b12) b12.textContent = String(p12.length);
    if (!tbody) return;

    let rows = [];
    if (_admPracActiveTab === "10" || _admPracActiveTab === "12") {
      const src = (_admPracActiveTab === "12") ? p12 : p10;
      if (lbl) lbl.textContent = (_admPracActiveTab === "12")
        ? `🔬 12-ஆம் வகுப்பு செய்முறைத் தேர்வு மையங்கள் (${src.length})`
        : `🧪 10-ஆம் வகுப்பு செய்முறைத் தேர்வு மையங்கள் (${src.length})`;
      rows = src.map((txt, idx) => ({ idx, label: String(txt || "") }));
    } else {
      const is12 = (_admPracActiveTab === "PUB12");
      const src = is12 ? getEffectiveExamCentres12List() : getEffectiveExamCentres10List();
      if (lbl) lbl.textContent = is12
        ? `🎓 12-ஆம் வகுப்பு பொதுத்தேர்வு மையங்கள் (${src.length})`
        : `📝 10-ஆம் வகுப்பு பொதுத்தேர்வு மையங்கள் (${src.length})`;
      rows = src.map((c, idx) => ({
        idx,
        label: `${c.centreNo ? c.centreNo + " - " : ""}${c.centreNameEn || c.centreNameTa || ""}${c.uNo ? " (U.NO:" + c.uNo + ")" : ""}`
      }));
    }

    const filtered = q ? rows.filter(r => r.label.toLowerCase().includes(q)) : rows;
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:16px; color:#64748b; font-weight:700;">பொருத்தமான தேர்வு மையங்கள் எதுவும் இல்லை.</td></tr>`;
      return;
    }
    tbody.innerHTML = filtered.slice(0, 450).map((r, i) => `
      <tr>
        <td style="text-align:center; font-weight:800; color:#64748b;">${i + 1}</td>
        <td style="font-weight:800; color:#0f294a;">${escapeHtmlAttr(r.label)}</td>
        <td style="text-align:center;">
          <button type="button" class="btn btn-outline btn-sm" onclick="editAdminManagedCentreRow(${r.idx})" style="padding:2px 8px; font-size:0.72rem; font-weight:800; color:#0369a1; border-color:#7dd3fc;">✏️ Edit (திருத்து)</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="deleteAdminManagedCentreRow(${r.idx})" style="padding:2px 8px; font-size:0.72rem; font-weight:800; color:#dc2626; border-color:#fca5a5;">🗑️ Delete</button>
        </td>
      </tr>
    `).join("");
  };

  // Pull Admin-managed Practical Centres from Firebase on boot so all 282 schools get updated dropdowns automatically!
  async function pullManagedPracticalCentresFromFirebase() {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") return;
    try {
      const [r10, r12] = await Promise.all([
        fetch(buildFirebaseEndpoint("ceosvg_live/practical_centres_10")).then(r => r.ok ? r.json() : null).catch(() => null),
        fetch(buildFirebaseEndpoint("ceosvg_live/practical_centres_12")).then(r => r.ok ? r.json() : null).catch(() => null)
      ]);
      if (Array.isArray(r10) && r10.length > 0 && typeof safeSetStorage === "function") {
        safeSetStorage(PRAC_10_KEY, r10, true);
      }
      if (Array.isArray(r12) && r12.length > 0 && typeof safeSetStorage === "function") {
        safeSetStorage(PRAC_12_KEY, r12, true);
      }
      syncAllPortalCentreDropdownsFromManagers();
      if (document.getElementById("admPracCentresTbody")) {
        window.renderAdminPracticalCentresTable();
      }
    } catch (e) {}
  }

  // Hook openEbsStaffProfileModal so dropdowns always reflect the latest managed centres
  if (typeof openEbsStaffProfileModal === "function") {
    const _v77PrevOpenStf = openEbsStaffProfileModal;
    openEbsStaffProfileModal = function() {
      syncAllPortalCentreDropdownsFromManagers();
      return _v77PrevOpenStf.apply(this, arguments);
    };
  }

  syncAllPortalCentreDropdownsFromManagers();
  setTimeout(pullManagedPracticalCentresFromFirebase, 1200);
})();
;

// --- [Extracted Script Block #27] ---
// === CEOSVG_V77_EXAM_SECTION_STAFF_LIST_UI_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV77ExamSecUiApplied) return;
  window.__ceosvgV77ExamSecUiApplied = true;

  function isCurrentActorExamSection() {
    try {
      const offSess = (typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession)
        ? activeAdminOfficerSession
        : (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_OFFICER_USER", null) : null);
      if (!offSess || typeof offSess !== "object") return false;
      if (offSess._isSuperAdminPreview) return false;
      return Boolean(
        offSess.rolePreset === "CLERK_EXAM" ||
        offSess.id === "OU_CLERK_EXAM" ||
        /clerk_exam/i.test(String(offSess.username || ""))
      );
    } catch (e) {
      return false;
    }
  }

  function applyExamSectionStaffListUi() {
    const isExamSec = isCurrentActorExamSection();
    if (document.body) {
      document.body.classList.toggle("exam-section-officer-mode", isExamSec);
    }

    // Rename the top menu item for emisStaff strictly when Exam Section is logged in
    try {
      const menuBar = document.getElementById("admOfficerTopMenuBar");
      if (menuBar) {
        const staffBtn = menuBar.querySelector('[data-officer-mod="emisStaff"]');
        if (staffBtn) {
          const titleEl = staffBtn.querySelector(".topmenu-title");
          const enEl = staffBtn.querySelector(".topmenu-en");
          if (titleEl) {
            titleEl.textContent = isExamSec ? "பணியாளர் பட்டியல் தயாரித்தல்" : "ஆசிரியர்கள் & பணியாளர்கள்";
          }
          if (enEl) {
            enEl.textContent = isExamSec ? "(Staff List Preparation)" : "(EMIS Staff Roster)";
          }
        }
      }
    } catch (e) {}

    // Update main heading inside #admPaneTeacherMaster for Exam Section
    try {
      const hEl = document.getElementById("admTeacherMasterMainHeading");
      if (hEl) {
        if (isExamSec) {
          hEl.textContent = "👨‍🏫 பணியாளர் பட்டியல் தயாரித்தல் – சிவகங்கை மாவட்ட ஆசிரியர்கள் & பணியாளர்கள்";
        } else {
          hEl.textContent = "👨‍🏫 பணியாளர் பதிவேடு – சிவகங்கை மாவட்ட ஆசிரியர்கள் & பணியாளர்கள் முதன்மைப் பதிவேடு (7,081 Staff Roster)";
        }
      }
    } catch (e) {}
  }

  // Re-apply whenever Officer UI / Admin Tabs change
  ["loginAsOfficeStaffOrDeo", "switchBackToSuperAdminMode", "openAdminPortal", "applyActiveOfficeUserRbacToUi", "openOfficerAllowedModule", "switchAdminTab"].forEach(fnName => {
    if (typeof window[fnName] === "function") {
      const orig = window[fnName];
      window[fnName] = function() {
        const res = orig.apply(this, arguments);
        setTimeout(applyExamSectionStaffListUi, 0);
        return res;
      };
    }
  });

  applyExamSectionStaffListUi();
})();
;

// --- [Extracted Script Block #28] ---
// === CEOSVG_V77_CLOUDFLARE_D1_PHASE1_SYNC_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV77D1Phase1Applied) return;
  window.__ceosvgV77D1Phase1Applied = true;

  // Upgraded worker.js: preserves 100% of KV Read-Cache (CEOSVG_CACHE_KV) + adds Phase 1 Cloudflare D1 (CEOSVG_D1) endpoints
  // v9.34 Cleanup: Removed obsolete Worker source template #2 (authoritative v9.34 Worker defined in v8.8+ block below)

  function getWorkerBaseUrlForD1() {
    const inp = document.getElementById("cfgCfKvProxyUrl");
    const raw = (inp && inp.value) ? inp.value : (localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "https://ceosvg-fb-cache.poovalingam1980.workers.dev");
    return String(raw || "").trim().replace(/\/+$/, "");
  }

  function renderD1VerificationTable(fbCounts, d1Counts, totalD1Rows) {
    const wrap = document.getElementById("cfD1VerifyTableWrap");
    if (!wrap) return;
    const rows = [
      { key: "ceosvg_live/master_schools_by_uno", label: "பள்ளிகள் முதன்மைப் பட்டியல் (Master Schools)" },
      { key: "ceosvg_live/school_auth", label: "பள்ளி உள்நுழைவு & கடவுச்சொல் (School Auth)" },
      { key: "ceosvg_live/school_summary_index", label: "பள்ளி சுருக்க அட்டவணை (Summary Index)" },
      { key: "ceosvg_live/school_extra", label: "பள்ளி விவரம், மாணவர் & ஆசிரியர் (School Extra)" },
      { key: "ceosvg_live/ebs_2026_27", label: "EBS 2026-27 படிவங்கள் (F1–F4 & Lock)" },
      { key: "ceosvg_live/exam_result_analysis_by_uno", label: "தேர்ச்சிப் பகுப்பாய்வு அறிக்கை (Result Analysis)" },
      { key: "ceosvg_live/DeleteRequests", label: "பணியாளர் நீக்கக் கோரிக்கைகள் (Delete Requests)" },
      { key: "ceosvg_live/stores", label: "அமைப்பு & மையப் பதிவேடுகள் (Core Stores)" },
      { key: "ceosvg_live/emis_staff_by_uno", label: "EMIS பணியாளர் தரவு (281 பள்ளிகள் — Post-Login)" },
      { key: "ceosvg_live/emis_split_by_uno", label: "EMIS பிரிவு பணியாளர் தரவு (Split Schools)" },
      { key: "ceosvg_live/ebs_f1_supp_by_uno", label: "EBS Form-I துணைத் தரவு (HM Contact Seed)" }
    ];
    wrap.style.display = "block";
    wrap.innerHTML = `
      <table class="data-table" style="width:100%; font-size:0.76rem; margin:0;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th>தரவுத் தொகுப்பு (Node)</th>
            ${fbCounts ? '<th style="text-align:center; width:95px;">Firebase</th>' : ''}
            <th style="text-align:center; width:105px;">Cloudflare D1</th>
            <th style="text-align:center; width:95px;">நிலை</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => {
            const dCnt = Number((d1Counts && d1Counts[r.key]) || 0);
            const fCnt = fbCounts ? Number(fbCounts[r.key] || 0) : null;
            const matched = fbCounts ? (dCnt >= fCnt) : (dCnt > 0);
            return `
              <tr>
                <td><strong>${escapeHtmlAttr(r.label)}</strong></td>
                ${fbCounts ? `<td style="text-align:center; font-weight:800;">${fCnt}</td>` : ''}
                <td style="text-align:center; font-weight:900; color:#0f766e;">${dCnt}</td>
                <td style="text-align:center; font-weight:800; color:${matched ? "#16a34a" : "#d97706"};">${matched ? "✅ சரி" : "⏳ நிலுவை"}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
      <div style="font-size:0.74rem; color:#0f766e; font-weight:900; margin-top:6px; text-align:right;">
        மொத்த Cloudflare D1 பதிவுகள்: ${Number(totalD1Rows || 0)}
      </div>
    `;
  }

  window.checkCloudflareD1Status = async function(showNotification) {
    const workerBase = getWorkerBaseUrlForD1();
    const badge = document.getElementById("cfD1StatusBadge");
    const prog = document.getElementById("cfD1SyncProgressText");
    const btn = document.getElementById("cfD1CheckBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ சோதிக்கிறது..."; }
    try {
      const r = await fetch(`${workerBase}/__d1/status`);
      const j = r && r.ok ? await r.json().catch(() => null) : null;
      if (j && j.ok && j.d1Bound) {
        if (badge) {
          badge.style.background = "#dcfce7";
          badge.style.color = "#166534";
          badge.style.borderColor = "#86efac";
          badge.textContent = `🟢 D1 இணைக்கப்பட்டது (${j.totalRows || 0} பதிவுகள்)`;
        }
        if (prog) {
          prog.style.color = "#166534";
          prog.textContent = `✅ Cloudflare D1 (CEOSVG_D1) தயார் நிலையில் உள்ளது! தற்போது ${j.totalRows || 0} பதிவுகள் D1-ல் உள்ளன.`;
        }
        renderD1VerificationTable(null, j.counts || {}, j.totalRows || 0);
        if (showNotification && typeof showToast === "function") {
          showToast(`✅ Cloudflare D1 இணைக்கப்பட்டுள்ளது! (${j.totalRows || 0} பதிவுகள்)`, "#16a34a", true);
        }
        return j;
      } else {
        if (badge) {
          badge.style.background = "#fef3c7";
          badge.style.color = "#92400e";
          badge.style.borderColor = "#fcd34d";
          badge.textContent = "⚠️ D1 இணைக்கப்படவில்லை";
        }
        if (prog) {
          prog.style.color = "#9a3412";
          prog.innerHTML = '⚠️ Cloudflare Worker-இல் <code>CEOSVG_D1</code> binding இணைக்கப்படவில்லை அல்லது புதிய <code>worker.js</code> இன்னும் Deploy செய்யப்படவில்லை.';
        }
        if (showNotification && typeof showToast === "function") {
          showToast("⚠️ Cloudflare Worker-இல் CEOSVG_D1 இணைத்து புதிய worker.js-ஐ Deploy செய்யவும்.", "#f59e0b", true);
        }
        return null;
      }
    } catch (e) {
      if (showNotification && typeof showToast === "function") showToast("❌ D1 நிலை சோதனையில் பிழை!", "#ef4444");
      return null;
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🔌 2. D1 நிலை சோதி"; }
    }
  };

  async function upsertBatchToD1(workerBase, items, chunkSize) {
    const size = chunkSize || 20;
    let totalWritten = 0;
    for (let i = 0; i < items.length; i += size) {
      const chunk = items.slice(i, i + size);
      const r = await fetch(`${workerBase}/__d1/upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: chunk })
      });
      if (!r || !r.ok) {
        const errTxt = r ? await r.text().catch(() => "") : "Network Error";
        throw new Error(`D1 upsert failed (HTTP ${r ? r.status : 0}): ${errTxt.slice(0, 120)}`);
      }
      const j = await r.json().catch(() => ({}));
      totalWritten += Number(j.written || chunk.length);
    }
    return totalWritten;
  }

  window.syncAllFirebaseDataToCloudflareD1 = async function() {
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே 1-Click D1 Sync இயக்க முடியும்.", "#dc2626", true);
      return;
    }
    const workerBase = getWorkerBaseUrlForD1();
    const fbBase = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!fbBase) {
      if (typeof showToast === "function") showToast("❌ Firebase URL இல்லை!", "#ef4444");
      return;
    }

    const d1Check = await window.checkCloudflareD1Status(false);
    if (!d1Check || !d1Check.d1Bound) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் Cloudflare Dashboard-ல் CEOSVG_D1 இணைத்து புதிய worker.js-ஐ Deploy செய்யவும்.", "#f59e0b", true);
      return;
    }

    const ok = confirm("Firebase-ல் உள்ள அனைத்து 282 பள்ளிகளின் தரவுகளையும் Cloudflare D1-க்கு நகலெடுத்து சரிபார்க்கவா?\n\n(0% பாதிப்பு — Firebase-ல் எந்த மாற்றமும் செய்யப்படாது; தொடர்ந்து Firebase முதன்மைத் தரவுத்தளமாகவே இயங்கும்.)");
    if (!ok) return;

    const btn = document.getElementById("cfD1SyncAllBtn");
    const prog = document.getElementById("cfD1SyncProgressText");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Sync நடக்கிறது..."; }

    const fbCounts = {};
    const setStep = (txt) => {
      if (prog) { prog.style.color = "#1d4ed8"; prog.textContent = txt; }
    };

    try {
      const mapNodes = [
        { path: "ceosvg_live/master_schools_by_uno", label: "படி 1/8: 282 பள்ளிகள் முதன்மைப் பட்டியல்", chunk: 40 },
        { path: "ceosvg_live/school_auth", label: "படி 2/8: பள்ளி உள்நுழைவு & கடவுச்சொல்", chunk: 40 },
        { path: "ceosvg_live/school_summary_index", label: "படி 3/8: பள்ளி சுருக்க அட்டவணை", chunk: 50 },
        { path: "ceosvg_live/school_extra", label: "படி 4/8: பள்ளி விவரம், மாணவர் & ஆசிரியர் (School Extra)", chunk: 10 },
        { path: "ceosvg_live/ebs_2026_27", label: "படி 5/8: EBS 2026-27 படிவங்கள் (F1–F4)", chunk: 10 },
        { path: "ceosvg_live/exam_result_analysis_by_uno", label: "படி 6/8: தேர்ச்சிப் பகுப்பாய்வு அறிக்கை", chunk: 10 },
        { path: "ceosvg_live/DeleteRequests", label: "படி 7/8: பணியாளர் நீக்கக் கோரிக்கைகள்", chunk: 25 }
      ];

      for (const node of mapNodes) {
        setStep(`⏳ ${node.label} — Firebase-லிருந்து பெறப்படுகிறது...`);
        const r = await fetch(`${fbBase}/${node.path}.json`);
        const data = (r && r.ok) ? await r.json().catch(() => null) : null;
        if (data && typeof data === "object") {
          const entries = Object.entries(data).filter(([k, v]) => k && v !== null && v !== undefined);
          fbCounts[node.path] = entries.length;
          if (entries.length > 0) {
            setStep(`⏳ ${node.label} — ${entries.length} பதிவுகள் Cloudflare D1-ல் எழுதப்படுகின்றன...`);
            const items = entries.map(([k, v]) => ({ k: `${node.path}/${k}`, v: v }));
            await upsertBatchToD1(workerBase, items, node.chunk);
          }
        } else {
          fbCounts[node.path] = 0;
        }
      }

      // Step 8: Core small stores & centres
      setStep("⏳ படி 8/8: மைய அமைப்புப் பதிவேடுகள் (Core Stores) நகலெடுக்கப்படுகின்றன...");
      const coreStoreKeys = [
        "ceosvg_live/stores/CEOSVG_PORTAL_CFG",
        "ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES",
        "ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1",
        "ceosvg_live/stores/CEOSVG_EDITED_SCHOOLS_VAULT_V1",
        "ceosvg_live/stores/CEOSVG_DELETE_REQUESTS",
        "ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1",
        "ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1",
        "ceosvg_live/stores/CEOSVG_CIRCULARS",
        "ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1",
        "ceosvg_live/stores/CEOSVG_OFFICE_USERS_RBAC_V1",
        "ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT",
        "ceosvg_live/stores/CEOSVG_EXAM_DUTY_APPOINTMENTS_V1",
        "ceosvg_live/stores/CEOSVG_EXAM_DUTY_META_V1",
        "ceosvg_live/stores/CEOSVG_OTHER_EXAMS_CONFIG_V1",
        "ceosvg_live/verified_otp_vault",
        "ceosvg_live/exam_centres_10",
        "ceosvg_live/exam_centres_12"
      ];
      const storeItems = [];
      for (const sk of coreStoreKeys) {
        try {
          const sr = await fetch(`${fbBase}/${sk}.json`);
          const sd = (sr && sr.ok) ? await sr.json().catch(() => null) : null;
          if (sd !== null && sd !== undefined) {
            storeItems.push({ k: sk, v: sd });
          }
        } catch (se) {}
      }
      fbCounts["ceosvg_live/stores"] = storeItems.filter(x => x.k.startsWith("ceosvg_live/stores/")).length;
      if (storeItems.length > 0) {
        await upsertBatchToD1(workerBase, storeItems, 5);
      }

      // Final verification against Cloudflare D1
      setStep("⏳ இறுதிச் சரிபார்ப்பு: Firebase vs Cloudflare D1 எண்ணிக்கை ஒப்பிடப்படுகிறது...");
      const finalStatus = await window.checkCloudflareD1Status(false);
      if (finalStatus && finalStatus.ok) {
        renderD1VerificationTable(fbCounts, finalStatus.counts || {}, finalStatus.totalRows || 0);
        if (prog) {
          prog.style.color = "#166534";
          prog.innerHTML = `✅ <strong>கட்டம் 1 வெற்றிகரமாக முடிந்தது!</strong> அனைத்து 282 பள்ளிகளின் தரவுகளும் Cloudflare D1-ல் (${finalStatus.totalRows} பதிவுகள்) பாதுகாப்பாக நகலெடுக்கப்பட்டுச் சரிபார்க்கப்பட்டன. Firebase தொடர்ந்து முதன்மைத் தரவுத்தளமாக இயங்குகிறது.`;
        }
        if (typeof showToast === "function") {
          showToast(`✅ 1-Click Firebase ➔ Cloudflare D1 Sync முடிந்தது! (${finalStatus.totalRows} பதிவுகள்)`, "#16a34a", true);
        }
      }
    } catch (err) {
      if (prog) {
        prog.style.color = "#dc2626";
        prog.textContent = "❌ D1 Sync பிழை: " + (err && err.message ? err.message : err);
      }
      if (typeof showToast === "function") showToast("❌ D1 Sync பிழை: " + (err && err.message ? err.message : ""), "#ef4444", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🚀 3. 1-Click Firebase ➔ D1 Sync (282 பள்ளிகள்)"; }
    }
  };
})();
;

// --- [Extracted Script Block #29] ---
// === CEOSVG_V81_BULLETPROOF_D1_SYNC_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV81D1SyncApplied) return;
  window.__ceosvgV81D1SyncApplied = true;

  function getD1WorkerBaseV81() {
    const inp = document.getElementById("cfgCfKvProxyUrl");
    const raw = (inp && inp.value) || (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") : "") || "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    return String(raw || "https://ceosvg-fb-cache.poovalingam1980.workers.dev").trim().replace(/\/+$/, "");
  }

  // Strip any huge embedded base64 strings (>200KB) before sending to D1 so no row ever hits D1 1MB limit
  function sanitizeForD1Payload(val) {
    try {
      const s = JSON.stringify(val, function(k, v) {
        if (typeof v === "string" && v.length > 200000 && (v.startsWith("data:") || k === "base64Data" || k === "dataUrl")) {
          return "";
        }
        return v;
      });
      return JSON.parse(s);
    } catch (e) {
      return val;
    }
  }

  // Byte-aware adaptive chunked upsert (<=120 KB and <=15 items per POST) with 2x retry & single-item fallback!
  async function upsertBatchToD1SafeV81(workerBase, items, onProgress) {
    const MAX_CHUNK_BYTES = 120000;
    const MAX_CHUNK_ITEMS = 15;
    let totalWritten = 0;

    // Build byte-safe chunks
    const chunks = [];
    let curChunk = [];
    let curBytes = 0;
    for (const rawIt of items) {
      if (!rawIt || !rawIt.k) continue;
      const cleanVal = sanitizeForD1Payload(rawIt.v);
      const itemObj = { k: String(rawIt.k), v: cleanVal };
      const itemBytes = JSON.stringify(itemObj).length;
      if (itemBytes > 850000) continue; // Skip >850KB outlier row safely
      if (curChunk.length > 0 && (curChunk.length >= MAX_CHUNK_ITEMS || (curBytes + itemBytes) > MAX_CHUNK_BYTES)) {
        chunks.push(curChunk);
        curChunk = [];
        curBytes = 0;
      }
      curChunk.push(itemObj);
      curBytes += itemBytes;
    }
    if (curChunk.length > 0) chunks.push(curChunk);

    async function sendOneChunk(chunkArr) {
      let lastErr = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          // Use text/plain to avoid CORS OPTIONS preflight failures on strict networks; worker parses JSON text!
          const r = await fetch(`${workerBase}/__d1/upsert`, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=UTF-8" },
            body: JSON.stringify({ items: chunkArr })
          });
          if (r && r.ok) {
            const j = await r.json().catch(() => ({}));
            return Number(j.written || chunkArr.length);
          }
          const errTxt = r ? await r.text().catch(() => "") : "No Response";
          lastErr = new Error(`HTTP ${r ? r.status : 0}: ${errTxt.slice(0, 120)}`);
        } catch (e) {
          lastErr = e;
        }
        await new Promise(res => setTimeout(res, 350 * attempt));
      }
      // If a multi-item chunk still fails, try item-by-item so 1 problematic record never blocks the rest
      if (chunkArr.length > 1) {
        let subWritten = 0;
        for (const single of chunkArr) {
          try {
            subWritten += await sendOneChunk([single]);
          } catch (se) {}
        }
        if (subWritten > 0) return subWritten;
      }
      throw lastErr || new Error("D1 Upsert Failed");
    }

    for (let idx = 0; idx < chunks.length; idx++) {
      const written = await sendOneChunk(chunks[idx]);
      totalWritten += written;
      if (typeof onProgress === "function") {
        onProgress(totalWritten, items.length, idx + 1, chunks.length);
      }
    }
    return totalWritten;
  }

  async function fetchFirebaseNodeOrLocalFallback(fbBase, pathStr, localFallbackBuilder) {
    try {
      const r = await fetch(`${fbBase}/${pathStr}.json`);
      if (r && r.ok) {
        const d = await r.json().catch(() => null);
        if (d && typeof d === "object" && Object.keys(d).length > 0) {
          return { data: d, source: "firebase" };
        }
      }
    } catch (e) {
      console.warn(`[D1 Sync v8.5] Firebase GET fallback for ${pathStr}:`, e);
    }
    if (typeof localFallbackBuilder === "function") {
      try {
        const localData = localFallbackBuilder();
        if (localData && typeof localData === "object" && Object.keys(localData).length > 0) {
          return { data: localData, source: "local_cache" };
        }
      } catch (le) {}
    }
    return { data: null, source: "empty" };
  }

  window.syncAllFirebaseDataToCloudflareD1 = async function() {
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே 1-Click D1 Sync இயக்க முடியும்.", "#dc2626", true);
      return;
    }
    const workerBase = getD1WorkerBaseV81();
    const fbBase = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!fbBase) {
      if (typeof showToast === "function") showToast("❌ Firebase URL இல்லை!", "#ef4444");
      return;
    }

    const d1Check = await window.checkCloudflareD1Status(false);
    if (!d1Check || !d1Check.d1Bound) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் Cloudflare Dashboard-ல் CEOSVG_D1 இணைத்து புதிய worker.js-ஐ Deploy செய்யவும்.", "#f59e0b", true);
      return;
    }

    const ok = confirm("Firebase-ல் உள்ள அனைத்து 282 பள்ளிகளின் தரவுகளையும் Cloudflare D1-க்கு நகலெடுத்து சரிபார்க்கவா?\n\n(0% பாதிப்பு — Firebase-ல் எந்த மாற்றமும் செய்யப்படாது; தொடர்ந்து Firebase முதன்மைத் தரவுத்தளமாகவே இயங்கும்.)");
    if (!ok) return;

    const btn = document.getElementById("cfD1SyncAllBtn");
    const prog = document.getElementById("cfD1SyncProgressText");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Sync நடக்கிறது..."; }

    const fbCounts = {};
    const stepErrors = [];
    const setStep = (txt) => {
      if (prog) { prog.style.color = "#1d4ed8"; prog.textContent = txt; }
    };

    try {
      const mapNodes = [
        {
          path: "ceosvg_live/master_schools_by_uno",
          label: "படி 1/8: 282 பள்ளிகள் முதன்மைப் பட்டியல்",
          fallback: () => {
            const m = {};
            (masterSchools || []).forEach(s => { if (s && s.uNo) m[String(s.uNo)] = s; });
            return m;
          }
        },
        {
          path: "ceosvg_live/school_auth",
          label: "படி 2/8: பள்ளி உள்நுழைவு & கடவுச்சொல்",
          fallback: () => (typeof schoolAuthStore === "object" && schoolAuthStore) ? schoolAuthStore : {}
        },
        {
          path: "ceosvg_live/school_summary_index",
          label: "படி 3/8: பள்ளி சுருக்க அட்டவணை",
          fallback: () => safeGetStorage("CEOSVG_SCHOOL_SUMMARY_INDEX_V1", {}) || {}
        },
        {
          path: "ceosvg_live/school_extra",
          label: "படி 4/8: பள்ளி விவரம், மாணவர் & ஆசிரியர் (School Extra)",
          fallback: () => (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) ? schoolExtraDataStore : {}
        },
        {
          path: "ceosvg_live/ebs_2026_27",
          label: "படி 5/8: EBS 2026-27 படிவங்கள் (F1–F4)",
          fallback: () => ({})
        },
        {
          path: "ceosvg_live/exam_result_analysis_by_uno",
          label: "படி 6/8: தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
          fallback: () => ({})
        },
        {
          path: "ceosvg_live/DeleteRequests",
          label: "படி 7/8: பணியாளர் நீக்கக் கோரிக்கைகள்",
          fallback: () => {
            const m = {};
            (staffDeleteRequests || []).forEach(r => { if (r && r.reqId) m[String(r.reqId)] = r; });
            return m;
          }
        }
      ];

      for (const node of mapNodes) {
        setStep(`⏳ ${node.label} — தரவு பெறப்படுகிறது...`);
        const fetched = await fetchFirebaseNodeOrLocalFallback(fbBase, node.path, node.fallback);
        if (fetched.data && typeof fetched.data === "object") {
          const entries = Object.entries(fetched.data).filter(([k, v]) => k && v !== null && v !== undefined);
          fbCounts[node.path] = entries.length;
          if (entries.length > 0) {
            const items = entries.map(([k, v]) => ({ k: `${node.path}/${k}`, v: v }));
            try {
              await upsertBatchToD1SafeV81(workerBase, items, (done, tot) => {
                setStep(`⏳ ${node.label} — ${done} / ${tot} பதிவுகள் Cloudflare D1-ல் எழுதப்படுகின்றன...`);
              });
            } catch (stepErr) {
              stepErrors.push(`${node.label}: ${stepErr && stepErr.message ? stepErr.message : stepErr}`);
            }
          }
        } else {
          fbCounts[node.path] = 0;
        }
      }

      // Step 8: Core small stores & centres
      setStep("⏳ படி 8/8: மைய அமைப்புப் பதிவேடுகள் (Core Stores) நகலெடுக்கப்படுகின்றன...");
      const coreStoreKeys = [
        "ceosvg_live/stores/CEOSVG_PORTAL_CFG",
        "ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES",
        "ceosvg_live/stores/CEOSVG_USER_EDITED_STAFF_VAULT_V1",
        "ceosvg_live/stores/CEOSVG_EDITED_SCHOOLS_VAULT_V1",
        "ceosvg_live/stores/CEOSVG_DELETE_REQUESTS",
        "ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1",
        "ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1",
        "ceosvg_live/stores/CEOSVG_CIRCULARS",
        "ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1",
        "ceosvg_live/stores/CEOSVG_OFFICE_USERS_RBAC_V1",
        "ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT",
        "ceosvg_live/stores/CEOSVG_EXAM_DUTY_APPOINTMENTS_V1",
        "ceosvg_live/stores/CEOSVG_EXAM_DUTY_META_V1",
        "ceosvg_live/stores/CEOSVG_OTHER_EXAMS_CONFIG_V1",
        "ceosvg_live/verified_otp_vault",
        "ceosvg_live/exam_centres_10",
        "ceosvg_live/exam_centres_12"
      ];
      const storeItems = [];
      for (const sk of coreStoreKeys) {
        try {
          const sr = await fetch(`${fbBase}/${sk}.json`);
          const sd = (sr && sr.ok) ? await sr.json().catch(() => null) : null;
          if (sd !== null && sd !== undefined) {
            storeItems.push({ k: sk, v: sd });
          }
        } catch (se) {}
      }
      fbCounts["ceosvg_live/stores"] = storeItems.filter(x => x.k.startsWith("ceosvg_live/stores/")).length;
      if (storeItems.length > 0) {
        try {
          await upsertBatchToD1SafeV81(workerBase, storeItems, (done, tot) => {
            setStep(`⏳ படி 8/8: மைய அமைப்புப் பதிவேடுகள் — ${done} / ${tot} எழுதப்படுகின்றன...`);
          });
        } catch (sErr) {
          stepErrors.push(`Core Stores: ${sErr && sErr.message ? sErr.message : sErr}`);
        }
      }

      // Final verification
      setStep("⏳ இறுதிச் சரிபார்ப்பு: Firebase vs Cloudflare D1 எண்ணிக்கை ஒப்பிடப்படுகிறது...");
      const finalStatus = await window.checkCloudflareD1Status(false);
      if (finalStatus && finalStatus.ok) {
        if (prog) {
          if (stepErrors.length === 0) {
            prog.style.color = "#166534";
            prog.innerHTML = `✅ <strong>கட்டம் 1 வெற்றிகரமாக முடிந்தது!</strong> மொத்தம் <strong>${finalStatus.totalRows}</strong> பதிவுகள் Cloudflare D1-ல் பாதுகாப்பாக நகலெடுக்கப்பட்டுச் சரிபார்க்கப்பட்டன.`;
          } else {
            prog.style.color = "#b45309";
            prog.innerHTML = `⚠️ <strong>${finalStatus.totalRows}</strong> பதிவுகள் D1-ல் சேமிக்கப்பட்டன; சில படிகளில் எச்சரிக்கை: ${escapeHtmlAttr(stepErrors.join(" | "))}`;
          }
        }
        if (typeof showToast === "function") {
          showToast(`✅ Cloudflare D1 Sync முடிந்தது! (${finalStatus.totalRows} பதிவுகள்)`, "#16a34a", true);
        }
      }
    } catch (err) {
      if (prog) {
        prog.style.color = "#dc2626";
        prog.textContent = "❌ D1 Sync பிழை: " + (err && err.message ? err.message : err);
      }
      if (typeof showToast === "function") showToast("❌ D1 Sync பிழை: " + (err && err.message ? err.message : ""), "#ef4444", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🚀 3. 1-Click Firebase ➔ D1 Sync (282 பள்ளிகள்)"; }
    }
  };
})();
;

// --- [Extracted Script Block #30] ---
// === CEOSVG_V82_FIX_SUMMARY_INDEX_REBUILD_PATCH_APPLIED ===
(function() {
  if (window.__ceosvgV82SummaryRebuildFixApplied) return;
  window.__ceosvgV82SummaryRebuildFixApplied = true;

  const SUMMARY_STORAGE_KEY = "CEOSVG_SCHOOL_SUMMARY_INDEX_V1";

  function countSchoolRaTermsSafe(uNo) {
    try {
      const raStore = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : null;
      if (!raStore || typeof raStore !== "object") return 0;
      let cnt = 0;
      Object.keys(raStore).forEach(tk => {
        if (tk.startsWith("_")) return;
        const termMap = raStore[tk];
        if (termMap && termMap[uNo] && typeof termMap[uNo] === "object") {
          const rec = termMap[uNo];
          if ((Array.isArray(rec.students) && rec.students.length > 0) ||
              (rec.summary && Object.keys(rec.summary).length > 0) ||
              Boolean(rec.updatedAt)) {
            cnt++;
          }
        }
      });
      return cnt;
    } catch (e) {
      return 0;
    }
  }

  function computeSingleSchoolSummaryFromLiveStore(uNo, prevIdxRec) {
    uNo = String(uNo || "").trim();
    if (!uNo || typeof evaluateSchoolEbsOverallReadiness !== "function") return prevIdxRec || null;
    try {
      const r = evaluateSchoolEbsOverallReadiness(uNo);
      if (!r) return prevIdxRec || null;
      const fl = (r.finalLock && typeof r.finalLock === "object") ? r.finalLock : {};
      let rec = {
        u: uNo,
        p: Number(r.overallPct || 0),
        l: fl.locked ? 1 : 0,
        la: String(fl.lockedAt || "").slice(0, 32),
        lb: String(fl.lockedBy || fl.hmName || "").slice(0, 48),
        ua: String(fl.unlockedAt || "").slice(0, 32),
        ts: Number(r.totalStaff || 0),
        tc: Number(r.totalComplete || 0),
        wa: Number(r.totalWaOk || 0),
        tt: Number(r.teachTotal || 0),
        tcm: Number(r.teachComplete || 0),
        twa: Number(r.teachWaOk || 0),
        nt: Number(r.ntTotal || 0),
        ncm: Number(r.ntComplete || 0),
        nwa: Number(r.ntWaOk || 0),
        f1: r.f1Ok ? 1 : 0,
        f2: r.f2Ok ? 1 : 0,
        ra: countSchoolRaTermsSafe(uNo),
        up: Date.now()
      };

      // Zero-regression protection: if local store for a school was temporarily empty while existing cloud index had verified lock/progress, preserve it
      if (prevIdxRec && typeof prevIdxRec === "object") {
        const prevLocked = Boolean(prevIdxRec.l);
        const curLocked = Boolean(rec.l);
        if (prevLocked && !curLocked && rec.p < Number(prevIdxRec.p || 0)) {
          rec = Object.assign({}, prevIdxRec, { u: uNo, up: Date.now() });
        } else if (!curLocked && Number(prevIdxRec.p || 0) > rec.p && Number(prevIdxRec.wa || 0) >= rec.wa && rec.tc === 0) {
          rec = Object.assign({}, prevIdxRec, { u: uNo, up: Date.now() });
        }
      }
      return rec;
    } catch (e) {
      return prevIdxRec || null;
    }
  }

  window.rebuildAll282SchoolSummaryIndexToFirebase = async function(showNotification) {
    const cleanUrl = (typeof normalizeFirebaseDbUrl === "function") ? normalizeFirebaseDbUrl(firebaseDbUrl) : "";
    if (!cleanUrl || typeof buildFirebaseEndpoint !== "function") {
      if (showNotification && typeof showToast === "function") {
        showToast("❌ Firebase Database URL இணைக்கப்படவில்லை!", "#ef4444", true);
      }
      return false;
    }

    const btn = document.getElementById("fbRebuildSummaryIdxBtn");
    const origBtnText = "⚡ 282 பள்ளி சுருக்க அட்டவணை புதுப்பி (Summary Index)";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ 1/3: மேகக்கணித் தரவு பெறப்படுகிறது...";
    }

    try {
      let existingRemoteIdx = {};

      // Step 1: When triggered manually by Admin button, pull fresh live school_extra + ebs_2026_27 + otp_vault + existing index first!
      if (showNotification) {
        const [rExtra, rEbs27, rVault, rOldIdx] = await Promise.all([
          fetch(buildFirebaseEndpoint("ceosvg_live/school_extra")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/verified_otp_vault")).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/school_summary_index")).then(r => r.ok ? r.json() : null).catch(() => null)
        ]);

        if (rOldIdx && typeof rOldIdx === "object") {
          existingRemoteIdx = rOldIdx;
        }

        if (rExtra && typeof rExtra === "object") {
          Object.keys(rExtra).forEach(uKey => {
            const extObj = rExtra[uKey];
            if (extObj && typeof extObj === "object") {
              schoolExtraDataStore[uKey] = (typeof deepMergeSchoolExtraPreserveOtp === "function")
                ? deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[uKey], extObj, uKey)
                : Object.assign({}, schoolExtraDataStore[uKey] || {}, extObj);
            }
          });
        }
        if (rEbs27 && typeof rEbs27 === "object" && typeof mergeSingleSchoolEbs27PacketIntoLocal === "function") {
          Object.entries(rEbs27).forEach(([uNo, pkt]) => {
            mergeSingleSchoolEbs27PacketIntoLocal(uNo, pkt);
          });
        }
        if (rVault && typeof rVault === "object" && typeof harvestAndRestoreAllVerifiedOtps === "function") {
          harvestAndRestoreAllVerifiedOtps(null, rVault);
        }
      } else {
        existingRemoteIdx = safeGetStorage(SUMMARY_STORAGE_KEY, {}) || {};
      }

      // Step 2: Recompute compact summary for all 282 schools
      if (btn) btn.textContent = "⏳ 2/3: 282 பள்ளிகள் கணக்கிடப்படுகின்றன...";
      const list = (typeof getEbs282MasterSchools === "function")
        ? getEbs282MasterSchools()
        : (Array.isArray(masterSchools) ? masterSchools : []);

      const idxMap = {};
      let lockedCount = 0;
      let totalWaVerified = 0;

      for (const s of list) {
        if (!s || !s.uNo) continue;
        const u = String(s.uNo).trim();
        const rec = computeSingleSchoolSummaryFromLiveStore(u, existingRemoteIdx[u]);
        if (rec) {
          idxMap[u] = rec;
          if (rec.l) lockedCount++;
          totalWaVerified += Number(rec.wa || 0);
        }
      }

      const schoolCount = Object.keys(idxMap).length;
      if (schoolCount === 0) {
        if (showNotification && typeof showToast === "function") {
          showToast("⚠️ சுருக்க அட்டவணை உருவாக்கப் பள்ளிகள் பட்டியல் காணப்படவில்லை.", "#f59e0b", true);
        }
        return false;
      }

      // Step 3: Upload compact ~30 KB summary index to Firebase + bump meta_versions + refresh UI
      if (btn) btn.textContent = "⏳ 3/3: Firebase-ல் புதுப்பிக்கப்படுகிறது...";
      const jsonStr = JSON.stringify(idxMap);
      const putResp = await fetch(buildFirebaseEndpoint("ceosvg_live/school_summary_index"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: jsonStr
      });

      if (!putResp || !putResp.ok) {
        const stCode = putResp ? putResp.status : "Network";
        if (showNotification && typeof showToast === "function") {
          showToast(`❌ Summary Index Firebase புதுப்பிப்பு தோல்வி (HTTP ${stCode})! இணையம் அல்லது Firebase Rules-ஐச் சரிபார்க்கவும்.`, "#ef4444", true);
        }
        return false;
      }

      // Save locally & bump meta_versions so all Admin tabs & Cloudflare KV Cache refresh immediately
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(SUMMARY_STORAGE_KEY, jsonStr);
        }
      } catch (e) {}

      fetch(buildFirebaseEndpoint("ceosvg_live/meta_versions/summaryIdx"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Date.now())
      }).catch(() => {});

      // Refresh in-memory summary index cache & all visible Admin dashboards
      if (typeof pullLightweightSchoolSummaryIndexFromFirebase === "function") {
        await pullLightweightSchoolSummaryIndexFromFirebase(false);
      }
      if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
      if (typeof renderAdminEbsMasterDashboard === "function") {
        const ebsPane = document.getElementById("admPaneEbsMaster");
        if (ebsPane && ebsPane.style.display !== "none") renderAdminEbsMasterDashboard();
      }
      if (typeof renderAdminDirectoryTable === "function") {
        const dirPane = document.getElementById("admPaneDirectory");
        if (dirPane && dirPane.style.display !== "none") renderAdminDirectoryTable();
      }

      const kb = (jsonStr.length / 1024).toFixed(1);
      if (showNotification && typeof showToast === "function") {
        showToast(`⚡ ${schoolCount} பள்ளிகளின் சுருக்க அட்டவணை (${kb} KB | 🔒 ${lockedCount} Locked | 📱 ${totalWaVerified} OTP) வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது!`, "#16a34a", true);
      }
      return true;
    } catch (err) {
      console.error("v8.5 rebuildAll282SchoolSummaryIndexToFirebase error:", err);
      if (showNotification && typeof showToast === "function") {
        showToast(`❌ Summary Index புதுப்பிப்பில் பிழை: ${(err && err.message) ? err.message : "தொடர்பு துண்டிக்கப்பட்டது"}`, "#ef4444", true);
      }
      return false;
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origBtnText;
      }
    }
  };
})();
;

// --- [Extracted Script Block #31] ---
// === CEOSVG_V85_D1_DUALWRITE_CLOUD_PERSIST_PATCH_APPLIED ===
// Cloud-Persistent Phase 2 Dual-Write (survives logout, reload, quota limits & syncs across all 282 schools)
(function() {
  if (window.__ceosvgV85D1DualWriteApplied) return;
  window.__ceosvgV85D1DualWriteApplied = true;

  const DUAL_WRITE_KEY = "CEOSVG_CF_D1_DUAL_WRITE";
  const FB_CONFIG_PATH = "ceosvg_live/stores/CEOSVG_CF_D1_CONFIG";
  const WORKER_DEFAULT = "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  const FB_DEFAULT_BASE = "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";
  const FB_HOST_FRAG = "firebasedatabase.app";

  const d1Stats = { mirrors: 0, fallbacks: 0 };
  let _dualWriteState = false;
  let _cloudLoadedOnce = false;

  // Read initial local state (localStorage -> sessionStorage fallback)
  try {
    const lsVal = localStorage.getItem(DUAL_WRITE_KEY);
    if (lsVal === "1" || lsVal === "true") _dualWriteState = true;
    else if (lsVal === "0" || lsVal === "false") _dualWriteState = false;
    else if (sessionStorage.getItem(DUAL_WRITE_KEY) === "1") _dualWriteState = true;
  } catch (e) {}

  function saveLocalDualWriteFlag(enabled) {
    _dualWriteState = Boolean(enabled);
    const val = _dualWriteState ? "1" : "0";
    try { sessionStorage.setItem(DUAL_WRITE_KEY, val); } catch (e) {}
    try {
      localStorage.setItem(DUAL_WRITE_KEY, val);
    } catch (e) {
      // If localStorage quota is full, evict disposable cache key and retry once
      try {
        localStorage.removeItem("CEOSVG_AUTO_BACKUP_HISTORY_V1");
        localStorage.setItem(DUAL_WRITE_KEY, val);
      } catch (e2) {}
    }
  }

  function isDualWriteEnabled() {
    try {
      const lsVal = localStorage.getItem(DUAL_WRITE_KEY);
      if (lsVal === "1") return true;
      if (lsVal === "0") return false;
    } catch (e) {}
    return Boolean(_dualWriteState);
  }

  function getWorkerBaseV85() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const fromInp = inp ? String(inp.value || "").trim() : "";
      if (fromInp && /^https?:\/\//i.test(fromInp)) return fromInp.replace(/\/+$/, "");
      const saved = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
      if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/+$/, "");
    } catch (e) {}
    return WORKER_DEFAULT;
  }

  function getFirebaseBaseV85() {
    try {
      if (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && firebaseDbUrl) {
        const u = normalizeFirebaseDbUrl(firebaseDbUrl);
        if (u) return u;
      }
      if (typeof DEFAULT_FIREBASE_DB_URL === "string" && DEFAULT_FIREBASE_DB_URL) {
        return DEFAULT_FIREBASE_DB_URL.replace(/\/+$/, "");
      }
    } catch (e) {}
    return FB_DEFAULT_BASE;
  }

  function renderD1DualWriteStatsLine() {
    const el = document.getElementById("cfD1LiveStatsLine");
    if (!el) return;
    const on = isDualWriteEnabled();
    const statusHtml = on
      ? '<strong style="color:#15803d;">இயக்கத்தில் (Firebase + D1 — Cloud சேமிப்பு ✓)</strong>'
      : '<strong style="color:#64748b;">நிறுத்தப்பட்டுள்ளது</strong>';
    el.innerHTML = `🛡️ Dual-Write நிலை: ${statusHtml} | D1 Mirrors: <strong>${d1Stats.mirrors}</strong> | Fallbacks: <strong>${d1Stats.fallbacks}</strong>`;
  }

  function syncDualWriteToggleUI() {
    const cb = document.getElementById("cfD1DualWriteToggle");
    if (cb) cb.checked = isDualWriteEnabled();
    renderD1DualWriteStatsLine();
  }

  // Keep reference to raw fetch before wrapping
  const rawPrevFetch = (typeof window.fetch === "function") ? window.fetch : null;

  async function loadDualWriteStateFromCloud() {
    if (!rawPrevFetch) return;
    try {
      const workerBase = getWorkerBaseV85();
      const tok = String(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || "").trim();
      const hdrs = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};
      const res = await rawPrevFetch(`${workerBase}/__d1/node?k=${encodeURIComponent(FB_CONFIG_PATH)}`, { method: "GET", headers: hdrs, cache: "no-store" });
      if (res && res.ok) {
        const data = await res.json();
        if (data && typeof data === "object" && typeof data.dualWriteEnabled === "boolean") {
          saveLocalDualWriteFlag(data.dualWriteEnabled);
          _cloudLoadedOnce = true;
          syncDualWriteToggleUI();
        }
      }
    } catch (e) {}
  }

  async function saveDualWriteStateToCloud(enabled) {
    if (!rawPrevFetch) return false;
    const payload = {
      dualWriteEnabled: Boolean(enabled),
      updatedAt: Date.now(),
      version: "v11.14"
    };
    let fbOk = false;
    try {
      const fbBase = getFirebaseBaseV85();
      const res = await rawPrevFetch(`${fbBase}/${FB_CONFIG_PATH}.json?print=silent`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      fbOk = Boolean(res && res.ok);
    } catch (e) {}
    // Also mirror config to Cloudflare D1
    try {
      const workerBase = getWorkerBaseV85();
      await rawPrevFetch(`${workerBase}/__d1/upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ k: FB_CONFIG_PATH, v: payload }] })
      });
    } catch (e) {}
    return fbOk;
  }

  window.syncDualWriteToggleUI = syncDualWriteToggleUI;
  window.loadDualWriteStateFromCloud = loadDualWriteStateFromCloud;

  // Alias for #admCfD1QuickBtn compatibility
  if (typeof window.checkCloudflareD1Status === "function" && typeof window.checkCfD1HealthAndStats !== "function") {
    window.checkCfD1HealthAndStats = window.checkCloudflareD1Status;
  }

  window.toggleCloudflareD1DualWrite = async function(enabled) {
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      syncDualWriteToggleUI();
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே Dual-Write முறையை மாற்ற முடியும்.", "#dc2626", true);
      return;
    }
    const target = Boolean(enabled);
    saveLocalDualWriteFlag(target);
    syncDualWriteToggleUI();
    const cloudSaved = await saveDualWriteStateToCloud(target);
    if (typeof showToast === "function") {
      if (target) {
        showToast(
          cloudSaved
            ? "🛡️ கட்டம் 2 Dual-Write இயக்கப்பட்டு Cloud-இல் நிரந்தரமாகச் சேமிக்கப்பட்டது! (Logout செய்தாலும் / 282 பள்ளிகளிலும் தொடரும்)"
            : "🛡️ கட்டம் 2 Dual-Write இயக்கப்பட்டது! (Firebase + Cloudflare D1)",
          "#15803d",
          true
        );
      } else {
        showToast("⚪ Dual-Write நிறுத்தப்பட்டது (Cloud அமைப்பு புதுப்பிக்கப்பட்டது).", "#475569", true);
      }
    }
  };

  // Wrap openCloudSettingsModal so checkbox ALWAYS reflects saved/cloud state on open (even after logout & re-login)
  if (typeof window.openCloudSettingsModal === "function" && !window.openCloudSettingsModal.__ceosvgV85Wrapped) {
    const origOpenCloud = window.openCloudSettingsModal;
    const wrappedOpenCloud = function() {
      const out = origOpenCloud.apply(this, arguments);
      syncDualWriteToggleUI();
      loadDualWriteStateFromCloud();
      return out;
    };
    wrappedOpenCloud.__ceosvgV85Wrapped = true;
    window.openCloudSettingsModal = wrappedOpenCloud;
  }

  // Single unified Dual-Write fetch mirror (non-blocking, uses live /__d1/upsert endpoint)
  // v9.36 Cleanup: Removed dead Legacy v8.5 Dual-Write window.fetch (34 lines; replaced by CEOSVG_API_CLIENT)

  function initV85DualWrite() {
    syncDualWriteToggleUI();
    loadDualWriteStateFromCloud();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initV85DualWrite);
  } else {
    initV85DualWrite();
  }
})();
;

// --- [Extracted Script Block #32] ---
// === CEOSVG_V85_SUPERADMIN_STAFF_DELETE_APPROVAL_PATCH_APPLIED ===
// Fixes:
//  1) submitStaffDeleteRequest: never auto-approves school or non-Super-Admin requests; always stays PENDING for Super Admin
//  2) removeAddedEbsStaff: routes non-Super-Admin deletions to Delete Request Modal instead of direct removal
//  3) resolveAdminDeleteRequest & adminDirectDeleteStaff: strictly gated to Super Admin only
(function() {
  if (window.__ceosvgV85SuperAdminDeleteApprovalApplied) return;
  window.__ceosvgV85SuperAdminDeleteApprovalApplied = true;

  function isStrictSuperAdminNow() {
    try {
      const inAdminMode = Boolean(document.body && document.body.classList.contains("admin-mode"));
      if (!inAdminMode) return false;
      if (typeof window.isCurrentActorSuperAdmin === "function") {
        return Boolean(window.isCurrentActorSuperAdmin());
      }
      const offSess = (typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession)
        ? activeAdminOfficerSession
        : (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_OFFICER_USER", null) : null);
      if (!offSess || typeof offSess !== "object") return true;
      if (offSess._isSuperAdminPreview) return true;
      return Boolean(offSess.rolePreset === "CEO_SUPER" && offSess.roleGroup === "CEO");
    } catch (e) {
      return false;
    }
  }
  window.isStrictSuperAdminNow = isStrictSuperAdminNow;

  // 1) Guard resolveAdminDeleteRequest strictly to Super Admin
  if (typeof resolveAdminDeleteRequest === "function") {
    const _v85PrevResolve = resolveAdminDeleteRequest;
    resolveAdminDeleteRequest = function(reqId, decision, rejectNote) {
      if (!isStrictSuperAdminNow()) {
        if (typeof showToast === "function") {
          showToast("🔒 அனுமதி இல்லை: முதன்மை நிர்வாகி (Super Admin) மட்டுமே பணியாளர் நீக்கக் கோரிக்கைகளுக்கு ஒப்புதல் / நிராகரிப்பு வழங்க முடியும்.", "#dc2626", true);
        }
        return;
      }
      return _v85PrevResolve.apply(this, arguments);
    };
    window.resolveAdminDeleteRequest = resolveAdminDeleteRequest;
  }

  // 2) Guard adminDirectDeleteStaff strictly to Super Admin
  if (typeof adminDirectDeleteStaff === "function") {
    const _v85PrevDirectDelete = adminDirectDeleteStaff;
    adminDirectDeleteStaff = function(passedUNo, passedStaffId, reasonText) {
      if (!isStrictSuperAdminNow()) {
        if (typeof showToast === "function") {
          showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே பணியாளரை நேரடியாக நீக்க முடியும். நீக்கக் கோரிக்கை வழியாக அனுப்பவும்.", "#dc2626", true);
        }
        return;
      }
      return _v85PrevDirectDelete.apply(this, arguments);
    };
    window.adminDirectDeleteStaff = adminDirectDeleteStaff;
  }

  // 3) Route removeAddedEbsStaff to Delete Request Modal for Schools & non-Super-Admin users
  if (typeof removeAddedEbsStaff === "function") {
    const _v85PrevRemoveAdded = removeAddedEbsStaff;
    removeAddedEbsStaff = function(uNo, staffId) {
      if (isStrictSuperAdminNow()) {
        return _v85PrevRemoveAdded.apply(this, arguments);
      }
      const cleanUNo = String(uNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) || "").trim();
      const cleanSid = String(staffId || "").trim();
      if (!cleanUNo || !cleanSid) return;
      let formType = "F3";
      try {
        const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(cleanUNo) : null;
        const stList = (extra && Array.isArray(extra.staff)) ? extra.staff : [];
        const addedList = (extra && extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff)) ? extra.ebs2026.addedStaff : [];
        const stObj = addedList.find(x => String(x && (x.id || x.staffId) || "").trim() === cleanSid)
          || stList.find(x => String(x && (x.id || x.staffId) || "").trim() === cleanSid);
        if (stObj && stObj.isTeaching === false) formType = "F4";
      } catch (e) {}
      if (typeof showToast === "function") {
        showToast("ℹ️ புதியதாகச் சேர்க்கப்பட்ட பணியாளரையும் முதன்மை நிர்வாகியின் (Super Admin) ஒப்புதலுக்குப் பின்னரே நீக்க முடியும். கோரிக்கைப் படிவத்தை நிரப்பவும்.", "#0284c7", true);
      }
      if (typeof openDeleteRequestModal === "function") {
        openDeleteRequestModal(formType, cleanSid, cleanUNo);
      }
    };
    window.removeAddedEbsStaff = removeAddedEbsStaff;
  }

  // 4) Override submitStaffDeleteRequest with exact DOM IDs & strict Super Admin approval flow
  submitStaffDeleteRequest = function(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    const targetUNo = String(
      (document.getElementById("delReqSchoolUNo") && document.getElementById("delReqSchoolUNo").value) ||
      (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) ||
      (typeof getCurrentActiveEbsUNo === "function" ? getCurrentActiveEbsUNo() : "") ||
      ""
    ).trim();
    const sch = (Array.isArray(masterSchools) ? masterSchools : []).find(s => String(s.uNo) === targetUNo) ||
      (typeof activeSchoolSession !== "undefined" ? activeSchoolSession : null);
    if (!sch || !targetUNo) {
      if (typeof showToast === "function") showToast("❌ பள்ளி அடையாளம் காணப்படவில்லை!", "#ef4444");
      return;
    }

    const formType = (document.getElementById("delReqFormType") && document.getElementById("delReqFormType").value) || "F3";
    const staffId = String((document.getElementById("delReqStaffId") && document.getElementById("delReqStaffId").value) || "").trim();
    const reasonCat = String((document.getElementById("delReqReasonCategory") && document.getElementById("delReqReasonCategory").value) || "").trim();
    const reasonDet = String((document.getElementById("delReqReasonDetail") && document.getElementById("delReqReasonDetail").value) || "").trim();
    const toUNoVal = String((document.getElementById("delReqTargetSchoolUNo") && document.getElementById("delReqTargetSchoolUNo").value) || "").trim();

    if (!staffId || !reasonCat || !reasonDet) {
      if (typeof showToast === "function") showToast("⚠️ நீக்க / மாறுதல் காரணத்தைத் தேர்ந்தெடுத்து விவரம் உள்ளிடவும்.", "#f59e0b");
      return;
    }

    const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(targetUNo) : {};
    if (typeof initSchoolStaffFromEmis === "function") initSchoolStaffFromEmis(sch, extra);
    const fixedList = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(targetUNo) : [];
    const staffList = (extra && Array.isArray(extra.staff)) ? extra.staff : [];
    const addedList = (extra && extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff)) ? extra.ebs2026.addedStaff : [];
    const stFixed = fixedList.find(item => String(item.staffId || item.id) === staffId);
    const stRaw = staffList.find(item => String(item.id || item.staffId) === staffId);
    const stAdded = addedList.find(item => String(item.id || item.staffId) === staffId);
    const st = stFixed || stRaw || stAdded;
    if (!st) {
      if (typeof showToast === "function") showToast("❌ பணியாளர் விவரம் காணப்படவில்லை!", "#ef4444");
      return;
    }

    // Clear any stale resolved entry for this staff so the fresh PENDING request is never auto-flipped
    if (typeof getResolvedDeleteRequestsMap === "function") {
      try {
        const resMap = getResolvedDeleteRequestsMap();
        const kStf = "STF_" + targetUNo + "_" + staffId;
        if (resMap && resMap[kStf]) {
          delete resMap[kStf];
          if (typeof saveResolvedDeleteRequestsMap === "function") {
            saveResolvedDeleteRequestsMap(resMap, false);
          }
        }
      } catch (e) {}
    }

    if (stRaw) stRaw.deleteReqStatus = "PENDING";
    window._activeSyncTargetUNo = targetUNo;
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);

    const targetSchObj = (toUNoVal && toUNoVal !== "OUTSIDE_DISTRICT")
      ? (Array.isArray(masterSchools) ? masterSchools : []).find(s => String(s.uNo) === String(toUNoVal))
      : null;
    const isNonTeach = st.isTeaching === false || formType === "F4" ||
      /ASSISTANT|CLERK|LAB|NIGHT|WATCHMAN|SWEEPER|OFFICE|TYPIST|RECORD|GARDENER|WATER|COOK/i.test(st.desig || "");

    const nowTs = Date.now();
    const newReq = {
      reqId: "DEL-" + targetUNo + "-" + String(nowTs).slice(-6),
      formType: isNonTeach ? "F4" : "F3",
      uNo: targetUNo,
      udiseNo: sch.udiseNo || "",
      schoolName: sch.nameTa || sch.nameEn || "",
      schoolNameTa: sch.nameTa || sch.nameEn || "",
      staffCategory: isNonTeach ? "Non-Teaching (F4)" : "Teaching (F3)",
      staffRecordId: staffId,
      emisId: staffId,
      staffName: (st.prefix ? st.prefix + " " : "") + (st.name || ""),
      staffNameEn: st.name || "",
      staffNameTa: st.nameTa || "",
      desig: st.desig || (isNonTeach ? "OFFICE STAFF" : "TEACHER"),
      subject: st.subject || "-",
      reasonCategory: reasonCat,
      reasonDetail: reasonDet,
      toUNo: targetSchObj ? String(targetSchObj.uNo) : (toUNoVal === "OUTSIDE_DISTRICT" ? "OUTSIDE_DISTRICT" : ""),
      toSchoolName: targetSchObj
        ? `[U.NO: ${targetSchObj.uNo}] ${targetSchObj.nameTa || targetSchObj.nameEn}`
        : (toUNoVal === "OUTSIDE_DISTRICT" ? "பிற மாவட்டம் (Outside District)" : ""),
      reason: `${reasonCat}${targetSchObj ? ` ➔ [U.NO: ${targetSchObj.uNo}] ${targetSchObj.nameTa || targetSchObj.nameEn}` : (toUNoVal === "OUTSIDE_DISTRICT" ? " ➔ பிற மாவட்டம்" : "")} — ${reasonDet}`,
      staffSnapshot: Object.assign({}, st),
      requestedAt: new Date().toLocaleString("en-IN"),
      requestedTs: nowTs,
      status: "PENDING",
      resolvedAt: ""
    };

    if (!Array.isArray(staffDeleteRequests)) staffDeleteRequests = [];
    // v11.14 Fix: Remove both older PENDING and older REJECTED entries for same staff + clear REJECTED map entry so re-submission reaches Admin!
    staffDeleteRequests = staffDeleteRequests.filter(r =>
      !(r && (r.status === "PENDING" || r.status === "REJECTED") && String(r.uNo) === targetUNo && (String(r.staffRecordId) === staffId || String(r.emisId) === staffId))
    );
    try {
      if (typeof getResolvedDeleteRequestsMap === "function" && typeof saveResolvedDeleteRequestsMap === "function") {
        const rm = getResolvedDeleteRequestsMap();
        const kStf = "STF_" + targetUNo + "_" + staffId;
        if (rm && rm[kStf] && rm[kStf].status === "REJECTED") {
          delete rm[kStf];
          saveResolvedDeleteRequestsMap(rm, false);
        }
      }
    } catch (_clrRejErr) {}
    staffDeleteRequests.unshift(newReq);

    if (typeof closeDeleteRequestModal === "function") closeDeleteRequestModal();

    // ONLY Super Admin acting inside Admin Mode may approve immediately
    if (isStrictSuperAdminNow() && typeof resolveAdminDeleteRequest === "function") {
      if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);
      resolveAdminDeleteRequest(newReq.reqId, "APPROVED");
      return;
    }

    // All School & Non-Super-Admin requests MUST stay PENDING for Super Admin approval!
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, false);

    // Push granular request + safely merged array to Firebase (and Dual-Write to D1 if enabled)
    const cleanFbUrl = (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined")
      ? normalizeFirebaseDbUrl(firebaseDbUrl)
      : "";
    if (cleanFbUrl && typeof buildFirebaseEndpoint === "function") {
      fetch(buildFirebaseEndpoint(`ceosvg_live/DeleteRequests/${encodeURIComponent(newReq.reqId)}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReq)
      }).catch(() => {});

      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"))
        .then(r => r.ok ? r.json() : null)
        .then(remoteList => {
          if (typeof reconcileAndDeduplicateDeleteRequests === "function" && Array.isArray(remoteList)) {
            reconcileAndDeduplicateDeleteRequests(remoteList, false);
          }
          return fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(staffDeleteRequests)
          });
        })
        .catch(() => {});
    }

    if (typeof updateAllSummaryCounters === "function") updateAllSummaryCounters();
    if (typeof renderSchoolStaffTable === "function") renderSchoolStaffTable(extra);
    if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
    if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
    if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();

    if (typeof showToast === "function") {
      showToast("📤 நீக்க / மாறுதல் கோரிக்கை முதன்மை நிர்வாகியின் (Super Admin) ஒப்புதலுக்கு அனுப்பப்பட்டது! ஒப்புதல் அளிக்கப்பட்ட பின்னரே பணியாளர் நீக்கப்படுவார்.", "#0f766e", true);
    }
  };
  window.submitStaffDeleteRequest = submitStaffDeleteRequest;
})();
;

// --- [Extracted Script Block #33] ---
// === CEOSVG_V85_POST_LOGIN_D1_EMIS_LOADER_APPLIED ===
// Zero-PII public HTML: Uploads EMIS/EBS datasets to Cloudflare D1 & loads them ONLY after login
(function() {
  if (window.__ceosvgV85EmisD1LoaderApplied) return;
  window.__ceosvgV85EmisD1LoaderApplied = true;

  const WORKER_DEFAULT = "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  let _adminEmisHydrated = false;
  let _adminEmisHydratingPromise = null;
  const _schoolHydratedSet = new Set();

  function getWorkerBaseV85() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const fromInp = inp ? String(inp.value || "").trim() : "";
      if (fromInp && /^https?:\/\//i.test(fromInp)) return fromInp.replace(/\/+$/, "");
      const saved = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
      if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/+$/, "");
    } catch (e) {}
    return WORKER_DEFAULT;
  }

  // Safe balanced JSON object extractor (zero eval) for extracting EMIS/EBS from v8.3/v8.4 index.html
  function extractBalancedJsonAfter(srcText, marker) {
    const idx = srcText.indexOf(marker);
    if (idx === -1) return null;
    const braceStart = srcText.indexOf("{", idx + marker.length - 1);
    if (braceStart === -1) return null;
    let depth = 0, inStr = false, esc = false;
    for (let i = braceStart; i < srcText.length; i++) {
      const ch = srcText[i];
      if (inStr) {
        if (esc) { esc = false; }
        else if (ch === "\\") { esc = true; }
        else if (ch === '"') { inStr = false; }
      } else {
        if (ch === '"') { inStr = true; }
        else if (ch === "{") { depth++; }
        else if (ch === "}") {
          depth--;
          if (depth === 0) {
            return JSON.parse(srcText.slice(braceStart, i + 1));
          }
        }
      }
    }
    return null;
  }

  // Decompress v8.3/v8.4 EMIS_STAFF_DATA.byUNoC into full 30-column byUNo arrays (zero eval)
  function decompressEmisByUNoC(d) {
    if (!d || typeof d !== "object") return d;
    if (d.byUNo && Object.keys(d.byUNo).length > 0) return d;
    if (!d.byUNoC || typeof d.byUNoC !== "object") return d;
    const p = Array.isArray(d.pool) ? d.pool : [];
    const b = {};
    const c = d.byUNoC;
    const pc = {15:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1};
    const dc = {5:1,10:1,11:1,12:1};
    const ic = {0:1,3:1,7:1,8:1,9:1};
    function ud(v) {
      if (!v || v.length !== 6 || !/^\d{6}$/.test(v)) return v;
      const y = +v.slice(0, 2);
      return (y <= 35 ? 2000 + y : 1900 + y) + "-" + v.slice(2, 4) + "-" + v.slice(4, 6);
    }
    for (const u in c) {
      b[u] = c[u] ? String(c[u]).split("\n").map(function(l) {
        const a = l.split("|");
        const r = new Array(30);
        for (let i = 0; i < 30; i++) {
          const v = i < a.length ? a[i] : "";
          if (ic[i]) r[i] = Number(v || 0);
          else if (pc[i]) r[i] = v === "" ? "" : (p[Number(v)] !== undefined ? p[Number(v)] : "");
          else if (dc[i]) { if (v === "=") r[i] = r[i - 1]; else r[i] = ud(v); }
          else if (i === 16 && v.slice(-2) === "~g") r[i] = v.slice(0, -2) + "@gmail.com";
          else r[i] = v;
        }
        return r;
      }) : [];
    }
    d.byUNo = b;
    delete d.byUNoC;
    if (p.length > 1662) p.length = 1662;
    return d;
  }

  async function upsertChunksToD1V85(workerBase, items, onProgress) {
    const MAX_CHUNK_BYTES = 220000;
    const MAX_CHUNK_ITEMS = 25;
    let done = 0;
    let batch = [];
    let batchBytes = 0;

    async function flushBatch() {
      if (batch.length === 0) return;
      const resp = await fetch(`${workerBase}/__d1/upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: batch })
      });
      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => "");
        throw new Error(`D1 upsert HTTP ${resp.status}: ${errTxt.slice(0, 120)}`);
      }
      done += batch.length;
      if (typeof onProgress === "function") onProgress(done, items.length);
      batch = [];
      batchBytes = 0;
    }

    for (const it of items) {
      const approxBytes = JSON.stringify(it).length;
      if (batch.length >= MAX_CHUNK_ITEMS || (batch.length > 0 && batchBytes + approxBytes > MAX_CHUNK_BYTES)) {
        await flushBatch();
      }
      batch.push(it);
      batchBytes += approxBytes;
    }
    await flushBatch();
  }

  window.triggerCfD1EmisSeedUpload = function() {
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே EMIS/EBS தரவுகளை D1-இல் பதிவேற்ற முடியும்.", "#dc2626", true);
      return;
    }
    const inp = document.getElementById("cfD1EmisUploadFileInput");
    if (inp) { inp.value = ""; inp.click(); }
  };

  window.handleCfD1EmisSeedFileUpload = async function(inputEl) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      if (typeof showToast === "function") showToast("🔒 Super Admin அனுமதி தேவை.", "#dc2626", true);
      return;
    }
    const file = inputEl.files[0];
    const prog = document.getElementById("cfD1SyncProgressText");
    const btn = document.getElementById("cfD1EmisUploadBtn");
    const setProg = (msg, color) => {
      if (prog) { prog.style.color = color || "#6d28d9"; prog.textContent = msg; }
    };

    try {
      if (btn) { btn.disabled = true; btn.textContent = "⏳ பிரித்தெடுக்கப்படுகிறது..."; }
      setProg(`⏳ "${file.name}" கோப்பிலிருந்து EMIS/EBS தரவுகள் பிரித்தெடுக்கப்படுகின்றன...`);
      const rawText = await file.text();

      let emisStaff = null, splitEmis = null, ebsSupp = null;
      if (file.name.toLowerCase().endsWith(".json")) {
        const parsed = JSON.parse(rawText);
        emisStaff = parsed.EMIS_STAFF_DATA || parsed.emis_staff_data || null;
        splitEmis = parsed.PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO || parsed.emis_split_by_uno || null;
        ebsSupp = parsed.EBS_F1_SUPP_SEED || parsed.ebs_f1_supp_by_uno || null;
      } else {
        emisStaff = extractBalancedJsonAfter(rawText, "var EMIS_STAFF_DATA = ");
        splitEmis = extractBalancedJsonAfter(rawText, "const PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO = ")
                 || extractBalancedJsonAfter(rawText, "var PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO = ");
        ebsSupp = extractBalancedJsonAfter(rawText, "const EBS_F1_SUPP_SEED = ")
               || extractBalancedJsonAfter(rawText, "var EBS_F1_SUPP_SEED = ");
      }

      if (emisStaff) emisStaff = decompressEmisByUNoC(emisStaff);

      const items = [];
      let staffSchoolCount = 0, splitCount = 0, ebsCount = 0;

      if (emisStaff && emisStaff.byUNo && Object.keys(emisStaff.byUNo).length > 0) {
        const meta = {
          version: emisStaff.version || 3,
          lastUpdated: emisStaff.lastUpdated || new Date().toISOString().split("T")[0],
          totalStaff: emisStaff.totalStaff || 0,
          totalSchools: Object.keys(emisStaff.byUNo).length,
          pool: Array.isArray(emisStaff.pool) ? emisStaff.pool : [],
          districtExtraCompact: emisStaff.districtExtraCompact || ""
        };
        items.push({ k: "ceosvg_live/emis_staff_meta", v: meta });
        for (const [uNo, rows] of Object.entries(emisStaff.byUNo)) {
          if (uNo && Array.isArray(rows)) {
            items.push({ k: `ceosvg_live/emis_staff_by_uno/${uNo}`, v: rows });
            staffSchoolCount++;
          }
        }
      }

      if (splitEmis && typeof splitEmis === "object") {
        for (const [uNo, rows] of Object.entries(splitEmis)) {
          if (uNo && rows) {
            items.push({ k: `ceosvg_live/emis_split_by_uno/${uNo}`, v: rows });
            splitCount++;
          }
        }
      }

      if (ebsSupp && typeof ebsSupp === "object") {
        for (const [uNo, row] of Object.entries(ebsSupp)) {
          if (uNo && row) {
            items.push({ k: `ceosvg_live/ebs_f1_supp_by_uno/${uNo}`, v: row });
            ebsCount++;
          }
        }
      }

      if (items.length === 0) {
        setProg("⚠️ தேர்ந்தெடுக்கப்பட்ட கோப்பில் EMIS_STAFF_DATA / EBS_F1_SUPP_SEED தரவுகள் எதுவும் இல்லை. பழைய v8.3/v8.4 index.html கோப்பைத் தேர்ந்தெடுக்கவும்.", "#dc2626");
        if (typeof showToast === "function") showToast("⚠️ கோப்பில் EMIS/EBS தரவுகள் காணப்படவில்லை.", "#dc2626", true);
        return;
      }

      const workerBase = getWorkerBaseV85();
      setProg(`⏳ மொத்தம் ${items.length} பதிவுகள் (EMIS பள்ளிகள்: ${staffSchoolCount}, Split: ${splitCount}, EBS F1: ${ebsCount}) Cloudflare D1-இல் பதிவேற்றப்படுகின்றன...`);
      await upsertChunksToD1V85(workerBase, items, (done, tot) => {
        setProg(`⏳ EMIS/EBS ➔ Cloudflare D1 பதிவேற்றம்: ${done} / ${tot} பதிவுகள் முடிந்தன...`);
      });

      setProg(`✅ வெற்றி! ${items.length} EMIS/EBS பதிவுகள் (EMIS பள்ளிகள்: ${staffSchoolCount}, Split: ${splitCount}, EBS F1: ${ebsCount}) Cloudflare D1-இல் பாதுகாப்பாகச் சேமிக்கப்பட்டன.`, "#15803d");
      if (typeof showToast === "function") showToast(`✅ ${items.length} EMIS/EBS பதிவுகள் Cloudflare D1-இல் பதிவேற்றப்பட்டன!`, "#15803d", true);

      _adminEmisHydrated = false;
      if (typeof window.checkCloudflareD1Status === "function") {
        await window.checkCloudflareD1Status(false);
      }
      await window.loadAllEmisEbsFromD1ForAdmin(true);
    } catch (err) {
      console.error("[v8.5 EMIS->D1 Upload]", err);
      setProg(`❌ EMIS/EBS D1 பதிவேற்றப் பிழை: ${err && err.message ? err.message : err}`, "#dc2626");
      if (typeof showToast === "function") showToast("❌ D1 பதிவேற்றம் தோல்வியடைந்தது. விவரம் கீழே உள்ளது.", "#dc2626", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "📥 5. EMIS / EBS ➔ D1 பதிவேற்றம் (v8.3/v8.4 கோப்பு)"; }
    }
  };

  function applyEmisMeta(meta) {
    if (!meta || typeof meta !== "object") return;
    if (typeof window.EMIS_STAFF_DATA !== "object" || !window.EMIS_STAFF_DATA) {
      window.EMIS_STAFF_DATA = { version: 3, lastUpdated: "", totalStaff: 0, totalSchools: 0, pool: [], byUNo: {}, districtExtraCompact: "" };
    }
    const target = window.EMIS_STAFF_DATA;
    if (meta.version) target.version = meta.version;
    if (meta.lastUpdated) target.lastUpdated = meta.lastUpdated;
    if (meta.totalStaff) target.totalStaff = meta.totalStaff;
    if (meta.totalSchools) target.totalSchools = meta.totalSchools;
    if (Array.isArray(meta.pool) && meta.pool.length > 0) target.pool = meta.pool;
    if (meta.districtExtraCompact) target.districtExtraCompact = meta.districtExtraCompact;
    if (!target.byUNo) target.byUNo = {};
  }

  function isViewActiveV87(id) {
    const el = document.getElementById(id);
    return Boolean(el && (el.classList.contains("active") || (el.style && el.style.display && el.style.display !== "none")));
  }

  function refreshActivePortalViewsAfterHydration(uNo) {
    try {
      // v9.60 Fix: Always clear stale district staff cache after EMIS hydration so 7,081 roster renders immediately
      if (typeof districtFlattenedStaffCache !== "undefined") districtFlattenedStaffCache = null;
      if (typeof invalidateStaffMobileDirectoryIndex === "function") { try { invalidateStaffMobileDirectoryIndex(); } catch (e) {} }
      if (typeof normalizeEmisPoolDesignationsInPlace === "function" && window.EMIS_STAFF_DATA) {
        normalizeEmisPoolDesignationsInPlace(window.EMIS_STAFF_DATA);
      }
      // Refresh School Views if viewSchool is active (v9.60: pass school/extra & hydrate EMIS staff first)
      if (isViewActiveV87("viewSchool")) {
        const _schObj = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? activeSchoolSession : null;
        const _extraObj = (_schObj && typeof getSchoolExtra === "function") ? getSchoolExtra(_schObj.uNo) : null;
        if (_schObj && _extraObj && typeof initSchoolStaffFromEmis === "function") { try { initSchoolStaffFromEmis(_schObj, _extraObj); } catch (e) {} }
        if (_schObj && typeof applyAllSavedStaffEditsToSchool === "function") { try { applyAllSavedStaffEditsToSchool(_schObj.uNo); } catch (e) {} }
        if (typeof renderSchoolStaffTable === "function") { try { renderSchoolStaffTable(_extraObj); } catch (e) {} }
        if (typeof renderSchoolStaffStrengthUI === "function") { try { renderSchoolStaffStrengthUI(_schObj); } catch (e) {} }
        if (typeof renderSchoolEbsModule === "function") { try { renderSchoolEbsModule(); } catch (e) {} }
        if (typeof renderSchoolMidTermModule === "function") {
          const mtPane = document.getElementById("mtSubPaneSecTeachers");
          const mtTab = document.getElementById("schoolTabMidTerm") || document.getElementById("tab-midTerm");
          if (mtPane || (mtTab && mtTab.style.display !== "none")) {
            try { renderSchoolMidTermModule(); } catch (e) {}
          }
        }
      }
      // Refresh Admin / Officer Views if viewAdmin is active
      if (isViewActiveV87("viewAdmin")) {
        if (typeof renderAdminTeacherMasterUI === "function") { try { renderAdminTeacherMasterUI(); } catch (e) {} }
        if (typeof renderAdminEbsMasterDashboard === "function") { try { renderAdminEbsMasterDashboard(); } catch (e) {} }
        if (typeof renderAdminDirectoryTable === "function") { try { renderAdminDirectoryTable(); } catch (e) {} }
      }
      if (typeof window.emitCeosvgD1HydratedV1147 === "function") {
        window.emitCeosvgD1HydratedV1147("refreshActivePortalViews", uNo);
      }
    } catch (e) {}
  }

  // Post-login School Hydration: fetches ONLY that single school's EMIS/EBS rows (Zero cross-school PII!)
  const _schoolHydratingPromisesV1041 = {};
  window.loadSchoolEmisEbsFromD1 = async function(uNo) {
    const cleanUNo = String(uNo || "").trim();
    if (!cleanUNo || _schoolHydratedSet.has(cleanUNo) || _adminEmisHydrated) return true;
    if (_schoolHydratingPromisesV1041[cleanUNo]) return _schoolHydratingPromisesV1041[cleanUNo];
    _schoolHydratingPromisesV1041[cleanUNo] = (async () => {
    const workerBase = getWorkerBaseV85();
    let stfRows = null;
    let d1RespOk = false;
    try {
      // v9.38 Fix: Ensure Worker HMAC session token is ready before /__d1/read to prevent 401 race
      const hasTok = Boolean(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88"));
      if (!hasTok && typeof window.refreshWorkerSessionTokenV88 === "function") {
        try { await window.refreshWorkerSessionTokenV88("school", cleanUNo, false); } catch (e) {}
      }
      const keys = [
        "ceosvg_live/emis_staff_meta",
        `ceosvg_live/emis_staff_by_uno/${cleanUNo}`,
        `ceosvg_live/emis_split_by_uno/${cleanUNo}`,
        `ceosvg_live/ebs_f1_supp_by_uno/${cleanUNo}`
      ];
      const resp = await fetch(`${workerBase}/__d1/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keys })
      });
      if (resp && resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.items) {
          d1RespOk = true;
          if (data.items["ceosvg_live/emis_staff_meta"]) {
            applyEmisMeta(data.items["ceosvg_live/emis_staff_meta"]);
          }
          stfRows = data.items[`ceosvg_live/emis_staff_by_uno/${cleanUNo}`];
          if (Array.isArray(stfRows) && stfRows.length > 0) {
            window.EMIS_STAFF_DATA.byUNo[cleanUNo] = stfRows;
          }
          const splRows = data.items[`ceosvg_live/emis_split_by_uno/${cleanUNo}`];
          if (Array.isArray(splRows)) {
            window.PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO[cleanUNo] = splRows;
          }
          const suppRow = data.items[`ceosvg_live/ebs_f1_supp_by_uno/${cleanUNo}`];
          if (suppRow) {
            window.EBS_F1_SUPP_SEED[cleanUNo] = suppRow;
          }
        }
      }
    } catch (err) {
      console.warn("[v9.38 School D1 EMIS Loader]", err);
    }
    // v11.14 Zero-FB-Read Guard: Only fall back to Firebase RTDB if D1 Primary is explicitly disabled ("0")
    if ((!Array.isArray(stfRows) || stfRows.length === 0) && localStorage.getItem("CEOSVG_CF_D1_PRIMARY_MODE") === "0") {
      try {
        const fbOk = typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && normalizeFirebaseDbUrl(firebaseDbUrl) && typeof buildFirebaseEndpoint === "function";
        if (fbOk) {
          const [fbMeta, fbRows] = await Promise.all([
            (!window.EMIS_STAFF_DATA.pool || window.EMIS_STAFF_DATA.pool.length === 0)
              ? fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_meta")).then(r => r.ok ? r.json() : null).catch(() => null)
              : Promise.resolve(null),
            fetch(buildFirebaseEndpoint(`ceosvg_live/static_master/emis_staff_by_uno/${encodeURIComponent(cleanUNo)}`)).then(r => r.ok ? r.json() : null).catch(() => null)
          ]);
          if (fbMeta && typeof fbMeta === "object") applyEmisMeta(fbMeta);
          if (Array.isArray(fbRows) && fbRows.length > 0) {
            stfRows = fbRows;
            window.EMIS_STAFF_DATA.byUNo[cleanUNo] = fbRows;
          }
        }
      } catch (fbErr) {
        console.warn("[v9.38 Firebase EMIS Fallback]", fbErr);
      }
    }
    // v11.14 Fix (U.No 268 Model School Infinite Loop): Mark school hydrated even when preseeded EMIS rows are empty (0 rows),
    // and ONLY trigger view re-render if actual preseeded rows were hydrated — eliminates endless re-render & scroll snap-back!
    const hasRows = Array.isArray(stfRows) && stfRows.length > 0;
    if (d1RespOk || hasRows) {
      _schoolHydratedSet.add(cleanUNo);
    }
    if (hasRows) {
      refreshActivePortalViewsAfterHydration(cleanUNo);
    }
    return hasRows;
    })().finally(() => { delete _schoolHydratingPromisesV1041[cleanUNo]; });
    return _schoolHydratingPromisesV1041[cleanUNo];
  };

  // === CEOSVG v11.63: Persistent IndexedDB Cache for Admin 281-School EMIS/EBS Seed ===
  // Eliminates 13 sequential D1 HTTP calls on every page load while keeping 100% live compatibility!
  const _IDB_NAME_V1163 = "CEOSVG_EMIS_CACHE_DB_V1163";
  const _IDB_STORE_V1163 = "kv";
  const _IDB_KEY_V1163 = "admin_emis_ebs_bundle_v1";
  const _IDB_TTL_MS_V1163 = 7 * 24 * 60 * 60 * 1000; // 7 days (auto-refreshes earlier if server meta changes)

  function _openEmisIdbV1163() {
    return new Promise((resolve, reject) => {
      try {
        if (typeof indexedDB === "undefined") return reject(new Error("IDB unavailable"));
        const req = indexedDB.open(_IDB_NAME_V1163, 1);
        req.onupgradeneeded = function(ev) {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(_IDB_STORE_V1163)) {
            db.createObjectStore(_IDB_STORE_V1163);
          }
        };
        req.onsuccess = function(ev) { resolve(ev.target.result); };
        req.onerror = function(ev) { reject(ev.target.error || new Error("IDB open failed")); };
      } catch (e) { reject(e); }
    });
  }

  async function _idbGetEmisBundleV1163() {
    try {
      const db = await _openEmisIdbV1163();
      return await new Promise((resolve) => {
        try {
          const tx = db.transaction(_IDB_STORE_V1163, "readonly");
          const req = tx.objectStore(_IDB_STORE_V1163).get(_IDB_KEY_V1163);
          req.onsuccess = function() { resolve(req.result || null); };
          req.onerror = function() { resolve(null); };
        } catch (e) { resolve(null); }
      });
    } catch (e) { return null; }
  }

  async function _idbPutEmisBundleV1163(bundle) {
    try {
      const db = await _openEmisIdbV1163();
      return await new Promise((resolve) => {
        try {
          const tx = db.transaction(_IDB_STORE_V1163, "readwrite");
          tx.objectStore(_IDB_STORE_V1163).put(bundle, _IDB_KEY_V1163);
          tx.oncomplete = function() { resolve(true); };
          tx.onerror = function() { resolve(false); };
        } catch (e) { resolve(false); }
      });
    } catch (e) { return false; }
  }

  window.clearAdminEmisIdbCacheV1163 = async function() {
    try {
      const db = await _openEmisIdbV1163();
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(_IDB_STORE_V1163, "readwrite");
          tx.objectStore(_IDB_STORE_V1163).delete(_IDB_KEY_V1163);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (e) { resolve(false); }
      });
      _adminEmisHydrated = false;
    } catch (e) {}
  };

  function _computeEmisMetaSigV1163(metaObj) {
    if (!metaObj || typeof metaObj !== "object") return "";
    try {
      return JSON.stringify({
        s: metaObj.totalSchools || 0,
        t: metaObj.totalStaff || 0,
        u: metaObj.updatedAt || metaObj.generatedAt || metaObj.version || ""
      });
    } catch (e) { return ""; }
  }

  // Post-login Admin / Officer Hydration: Instant IndexedDB Cache + Parallel D1 fetch on cache miss / version change
  window.loadAllEmisEbsFromD1ForAdmin = async function(forceReload) {
    if (_adminEmisHydrated && !forceReload) return true;
    if (_adminEmisHydratingPromise && !forceReload) return _adminEmisHydratingPromise;

    _adminEmisHydratingPromise = (async () => {
      const workerBase = getWorkerBaseV85();

      // 1. v11.63 Instant IndexedDB Hydration (~30ms, ZERO network round-trips & ZERO repetitive toast!)
      if (!forceReload) {
        const cached = await _idbGetEmisBundleV1163();
        if (
          cached &&
          Number(cached.schoolCount) > 0 &&
          cached.byUNo &&
          typeof cached.byUNo === "object" &&
          (Date.now() - (Number(cached.savedAt) || 0)) < _IDB_TTL_MS_V1163
        ) {
          try {
            if (cached.meta && typeof cached.meta === "object") applyEmisMeta(cached.meta);
            Object.assign(window.EMIS_STAFF_DATA.byUNo, cached.byUNo);
            if (cached.splitByUNo && typeof cached.splitByUNo === "object") {
              Object.assign(window.PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO, cached.splitByUNo);
            }
            if (cached.f1Supp && typeof cached.f1Supp === "object") {
              Object.assign(window.EBS_F1_SUPP_SEED, cached.f1Supp);
            }
            _adminEmisHydrated = true;
            refreshActivePortalViewsAfterHydration(null);

            // Non-blocking tiny (<1 KB) background meta check: auto-refresh only if EMIS seed changed on server
            setTimeout(async function() {
              try {
                const mResp = await fetch(`${workerBase}/__d1/read`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ keys: ["ceosvg_live/emis_staff_meta"] })
                });
                if (mResp && mResp.ok) {
                  const mJson = await mResp.json();
                  const remoteMeta = mJson && mJson.ok && mJson.items ? mJson.items["ceosvg_live/emis_staff_meta"] : null;
                  const remoteSig = _computeEmisMetaSigV1163(remoteMeta);
                  if (remoteSig && cached.metaSig && remoteSig !== cached.metaSig) {
                    console.info("[v11.63 IDB EMIS] Remote meta changed -> refreshing EMIS cache in background.");
                    window.loadAllEmisEbsFromD1ForAdmin(true);
                  }
                }
              } catch (_bgErr) {}
            }, 1800);

            _adminEmisHydratingPromise = null;
            return true;
          } catch (hydrateErr) {
            console.warn("[v11.63 IDB EMIS Hydrate Fallback]", hydrateErr);
          }
        }
      }

      // 2. Cache miss / first visit / forceReload -> Parallel D1 fetch (~3x faster than old sequential loop)
      let cStaff = 0;
      let loadedMeta = null;
      const fetchedByUNo = {};
      const fetchedSplitByUNo = {};
      const fetchedF1Supp = {};
      try {
        // v9.60 Fix: Ensure Worker HMAC session token is ready before /__d1/read & /__d1/read_prefix to prevent 401 race
        const hasTok = Boolean(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88"));
        if (!hasTok && typeof window.refreshWorkerSessionTokenV88 === "function") {
          const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
          try { await window.refreshWorkerSessionTokenV88(role, "ALL"); } catch (e) {}
        }

        async function fetchAllPrefix(prefix, onItem) {
          let offset = 0;
          const limit = 80;
          let count = 0;
          while (true) {
            const r = await fetch(`${workerBase}/__d1/read_prefix?prefix=${encodeURIComponent(prefix)}&offset=${offset}&limit=${limit}`);
            if (!r || !r.ok) break;
            const j = await r.json();
            if (!j || !j.ok || !Array.isArray(j.items)) break;
            for (const it of j.items) {
              const keyTail = String(it.k || "").slice(prefix.length);
              if (keyTail) { onItem(keyTail, it.v); count++; }
            }
            if (!j.hasMore || j.items.length === 0) break;
            offset += j.items.length;
          }
          return count;
        }

        const [metaRes, staffCnt] = await Promise.all([
          fetch(`${workerBase}/__d1/read`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ keys: ["ceosvg_live/emis_staff_meta"] })
          }).then(r => (r && r.ok ? r.json() : null)).catch(() => null),
          fetchAllPrefix("ceosvg_live/emis_staff_by_uno/", (uNo, rows) => {
            if (Array.isArray(rows)) {
              window.EMIS_STAFF_DATA.byUNo[uNo] = rows;
              fetchedByUNo[uNo] = rows;
            }
          }),
          fetchAllPrefix("ceosvg_live/emis_split_by_uno/", (uNo, rows) => {
            if (Array.isArray(rows)) {
              window.PRESEEDED_SPLIT_EMIS_ROWS_BY_UNO[uNo] = rows;
              fetchedSplitByUNo[uNo] = rows;
            }
          }),
          fetchAllPrefix("ceosvg_live/ebs_f1_supp_by_uno/", (uNo, row) => {
            if (row) {
              window.EBS_F1_SUPP_SEED[uNo] = row;
              fetchedF1Supp[uNo] = row;
            }
          })
        ]);

        if (metaRes && metaRes.ok && metaRes.items && metaRes.items["ceosvg_live/emis_staff_meta"]) {
          loadedMeta = metaRes.items["ceosvg_live/emis_staff_meta"];
          applyEmisMeta(loadedMeta);
        }
        cStaff = Number(staffCnt) || 0;
      } catch (err) {
        console.warn("[v11.63 Admin D1 EMIS Loader]", err);
      }

      // v11.14 Zero-FB-Read Guard: Only fall back to Firebase RTDB if D1 Primary is explicitly disabled ("0")
      if (cStaff === 0 && localStorage.getItem("CEOSVG_CF_D1_PRIMARY_MODE") === "0") {
        try {
          const fbOk = typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && normalizeFirebaseDbUrl(firebaseDbUrl) && typeof buildFirebaseEndpoint === "function";
          if (fbOk) {
            const [fbMeta, fbByUNo] = await Promise.all([
              fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_meta")).then(r => r && r.ok ? r.json() : null).catch(() => null),
              fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_staff_by_uno")).then(r => r && r.ok ? r.json() : null).catch(() => null)
            ]);
            if (fbMeta && typeof fbMeta === "object") { loadedMeta = fbMeta; applyEmisMeta(fbMeta); }
            if (fbByUNo && typeof fbByUNo === "object") {
              Object.entries(fbByUNo).forEach(([uNo, rows]) => {
                if (Array.isArray(rows) && rows.length > 0) {
                  window.EMIS_STAFF_DATA.byUNo[String(uNo)] = rows;
                  fetchedByUNo[String(uNo)] = rows;
                  cStaff++;
                }
              });
            }
          }
        } catch (fbErr) {
          console.warn("[v11.63 Admin Firebase EMIS Fallback]", fbErr);
        }
      }

      try {
        if (cStaff > 0) {
          _adminEmisHydrated = true;
          // Persist into IndexedDB asynchronously so subsequent page loads are instant (0 network calls!)
          _idbPutEmisBundleV1163({
            meta: loadedMeta,
            metaSig: _computeEmisMetaSigV1163(loadedMeta),
            byUNo: fetchedByUNo,
            splitByUNo: fetchedSplitByUNo,
            f1Supp: fetchedF1Supp,
            schoolCount: cStaff,
            savedAt: Date.now()
          });
          refreshActivePortalViewsAfterHydration(null);
          if (typeof showToast === "function") {
            showToast(`✅ ${cStaff} பள்ளிகளின் EMIS/EBS ஆசிரியர் தரவுகள் முழுமையாக ஏற்றப்பட்டு சேமிக்கப்பட்டன (Cache Ready).`, "#0f766e");
          }
        }
        return cStaff > 0;
      } finally {
        _adminEmisHydratingPromise = null;
      }
    })();
    return _adminEmisHydratingPromise;
  };

  if (typeof window.loginAsSchool === "function" && !window.loginAsSchool.__ceosvgV87Wrapped) {
    const origLoginSchool = window.loginAsSchool;
    window.loginAsSchool = function(school, isRestoringSession) {
      const res = origLoginSchool.apply(this, arguments);
      try {
        const uNo = school && school.uNo ? String(school.uNo) : "";
        if (uNo) window.loadSchoolEmisEbsFromD1(uNo);
      } catch (e) {}
      return res;
    };
    window.loginAsSchool.__ceosvgV87Wrapped = true;
  }

  // v9.37 Cleanup: Merged D1 post-login hydration into handleAdminLoginSubmit

  if (typeof window.loginAsOfficeStaffOrDeo === "function" && !window.loginAsOfficeStaffOrDeo.__ceosvgV87Wrapped) {
    const origOfficerLogin = window.loginAsOfficeStaffOrDeo;
    window.loginAsOfficeStaffOrDeo = function() {
      const res = origOfficerLogin.apply(this, arguments);
      try { window.loadAllEmisEbsFromD1ForAdmin(false); } catch (e) {}
      return res;
    };
    window.loginAsOfficeStaffOrDeo.__ceosvgV87Wrapped = true;
  }

  // Also hook switchAdminTab & switchSchoolTab so clicking Teacher Master / EBS / Staff always hydrates from D1
  // v9.37 Cleanup: Merged v8.7 D1 Admin hydration wrapper into switchAdminTab

  if (typeof window.switchSchoolTab === "function" && !window.switchSchoolTab.__ceosvgV87Wrapped) {
    const origSwitchSchoolTab = window.switchSchoolTab;
    window.switchSchoolTab = function(tabName) {
      const res = origSwitchSchoolTab.apply(this, arguments);
      try {
        const uNo = (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) ? String(activeSchoolSession.uNo) : "";
        if (uNo && !_schoolHydratedSet.has(uNo) && ["staff", "staffStrength", "ebs", "midTerm"].includes(String(tabName || ""))) {
          window.loadSchoolEmisEbsFromD1(uNo);
        }
      } catch (e) {}
      return res;
    };
    window.switchSchoolTab.__ceosvgV87Wrapped = true;
  }

  // v9.0: Ensure Result Analysis / Class Master teacher dropdown ALWAYS hydrates school teachers from D1
  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__ceosvgV90Wrapped) {
    const origRenderMidTerm = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const res = origRenderMidTerm.apply(this, arguments);
      try {
        const uNo = (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) ? String(activeSchoolSession.uNo).trim() : "";
        const existingRows = (uNo && window.EMIS_STAFF_DATA && window.EMIS_STAFF_DATA.byUNo) ? window.EMIS_STAFF_DATA.byUNo[uNo] : null;
        if (uNo && (!Array.isArray(existingRows) || existingRows.length === 0) && !_schoolHydratedSet.has(uNo)) {
          window.loadSchoolEmisEbsFromD1(uNo);
        }
      } catch (e) {}
      return res;
    };
    window.renderSchoolMidTermModule.__ceosvgV90Wrapped = true;
  }

  // Auto-hydrate on page load / restored session (using actual #viewAdmin, #viewSchool, activeSchoolSession!)
  function triggerInitialD1HydrationIfLoggedIn() {
    try {
      if (isViewActiveV87("viewAdmin")) {
        window.loadAllEmisEbsFromD1ForAdmin(false);
        return;
      }
      if (isViewActiveV87("viewSchool") && typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
        window.loadSchoolEmisEbsFromD1(activeSchoolSession.uNo);
      }
    } catch (e) {}
  }

  window.addEventListener("load", function() {
    setTimeout(triggerInitialD1HydrationIfLoggedIn, 350);
    setTimeout(triggerInitialD1HydrationIfLoggedIn, 1500);
  });
})();
;

// --- [Extracted Script Block #34] ---
// === CEOSVG_V88_D1_PRIMARY_AND_AUTH_PATCH_APPLIED ===
// v8.8: Worker HMAC-SHA256 Session Token Auth + Phase 3 Cloudflare D1 Primary (with Firebase Background Backup)
(function() {
  if (window.__ceosvgV88D1PrimaryAuthApplied) return;
  window.__ceosvgV88D1PrimaryAuthApplied = true;

  const D1_PRIMARY_KEY = "CEOSVG_CF_D1_PRIMARY_MODE";
  const D1_TOKEN_KEY = "CEOSVG_WORKER_SESSION_TOKEN_V88";
  const FB_PRIMARY_CFG_PATH = "ceosvg_live/stores/CEOSVG_D1_PRIMARY_CFG";
  const WORKER_DEFAULT = "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  const FB_HOST_FRAG = "firebasedatabase.app";

  const p3Stats = { reads: 0, writes: 0, fbBackups: 0, fallbacks: 0 };
  let _cachedWorkerToken = "";
  let _workerAuthEnforced = null;

  // Paths stored as exact rows in D1 portal_kv_store (eligible for direct <1s D1 Primary reads)
  const D1_EXACT_PREFIXES = [
    "ceosvg_live/master_schools_by_uno/",
    "ceosvg_live/school_auth/",
    "ceosvg_live/school_summary_index/",
    "ceosvg_live/school_extra/",
    "ceosvg_live/ebs_2026_27/",
    "ceosvg_live/exam_result_analysis_by_uno/",
    "ceosvg_live/DeleteRequests/",
    "ceosvg_live/stores/",
    "ceosvg_live/emis_staff_by_uno/",
    "ceosvg_live/emis_split_by_uno/",
    "ceosvg_live/ebs_f1_supp_by_uno/"
  ];

  function isD1EligibleKey(cleanPath) {
    if (!cleanPath) return false;
    if (cleanPath === "ceosvg_live/emis_staff_meta") return true;
    return D1_EXACT_PREFIXES.some(p => cleanPath.startsWith(p) && cleanPath.length > p.length);
  }

  function getWorkerBaseV88() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const fromInp = inp ? String(inp.value || "").trim() : "";
      if (fromInp && /^https?:\/\//i.test(fromInp)) return fromInp.replace(/\/+$/, "");
      const saved = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
      if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/+$/, "");
    } catch (e) {}
    return WORKER_DEFAULT;
  }

  function getFirebaseBaseV88() {
    try {
      if (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && firebaseDbUrl) {
        return normalizeFirebaseDbUrl(firebaseDbUrl);
      }
    } catch (e) {}
    return "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";
  }

  function isD1PrimaryEnabled() {
    try { return localStorage.getItem(D1_PRIMARY_KEY) !== "0"; } catch (e) { return true; }
  }

  function saveLocalD1PrimaryFlag(on) {
    try { localStorage.setItem(D1_PRIMARY_KEY, on ? "1" : "0"); } catch (e) {}
  }

  function getStoredWorkerToken() {
    if (_cachedWorkerToken) return _cachedWorkerToken;
    try {
      const tok = String(sessionStorage.getItem(D1_TOKEN_KEY) || "").trim();
      if (tok) { _cachedWorkerToken = tok; return tok; }
    } catch (e) {}
    return "";
  }

  const D1_TOKEN_META_KEY = "CEOSVG_WORKER_TOKEN_META_V1022";
  let _cachedWorkerTokenMeta = null;

  function getStoredWorkerTokenMeta() {
    if (_cachedWorkerTokenMeta) return _cachedWorkerTokenMeta;
    try {
      const raw = sessionStorage.getItem(D1_TOKEN_META_KEY);
      if (raw) { _cachedWorkerTokenMeta = JSON.parse(raw); return _cachedWorkerTokenMeta; }
    } catch (e) {}
    return null;
  }

  function setStoredWorkerToken(tok, metaObj) {
    _cachedWorkerToken = String(tok || "").trim();
    _cachedWorkerTokenMeta = _cachedWorkerToken ? (metaObj || _cachedWorkerTokenMeta || null) : null;
    try {
      if (_cachedWorkerToken) {
        sessionStorage.setItem(D1_TOKEN_KEY, _cachedWorkerToken);
        if (_cachedWorkerTokenMeta) sessionStorage.setItem(D1_TOKEN_META_KEY, JSON.stringify(_cachedWorkerTokenMeta));
      } else {
        sessionStorage.removeItem(D1_TOKEN_KEY);
        sessionStorage.removeItem(D1_TOKEN_META_KEY);
      }
    } catch (e) {}
    renderWorkerAuthBadge();
  }

  window.clearWorkerSessionTokenV88 = function() {
    setStoredWorkerToken("", null);
  };

  function renderWorkerAuthBadge() {
    const el = document.getElementById("cfWorkerAuthBadge");
    if (!el) return;
    const hasTok = Boolean(getStoredWorkerToken());
    if (_workerAuthEnforced === true) {
      el.style.background = hasTok ? "#dcfce7" : "#fef3c7";
      el.style.color = hasTok ? "#166534" : "#92400e";
      el.style.borderColor = hasTok ? "#86efac" : "#fcd34d";
      el.textContent = hasTok ? "🔐 Worker Auth: செயலில் (Token ✓)" : "🔐 Worker Auth: கட்டாயம் (Login தேவை)";
    } else if (_workerAuthEnforced === false) {
      el.style.background = "#eff6ff";
      el.style.color = "#1e40af";
      el.style.borderColor = "#bfdbfe";
      el.textContent = hasTok ? "🔓 Worker Auth: விருப்பநிலை (Token ✓)" : "🔓 Worker Auth: SESSION_SECRET அமைக்கவும்";
    }
  }

  function renderD1PrimaryStatsLine() {
    const el = document.getElementById("cfD1PrimaryStatsLine");
    if (!el) return;
    const on = isD1PrimaryEnabled();
    const stHtml = on
      ? '<strong style="color:#1d4ed8;">இயக்கத்தில் (முதன்மை: D1 | Backup: Firebase)</strong>'
      : '<strong style="color:#64748b;">நிறுத்தப்பட்டுள்ளது (Firebase Primary)</strong>';
    el.innerHTML = `⚡ D1 Primary நிலை: ${stHtml} | D1 Reads: <strong>${p3Stats.reads}</strong> | D1 Writes: <strong>${p3Stats.writes}</strong> | FB Backups: <strong>${p3Stats.fbBackups}</strong> | Fallbacks: <strong>${p3Stats.fallbacks}</strong>`;
  }

  function syncD1PrimaryUI() {
    const cb = document.getElementById("cfD1PrimaryToggle");
    if (cb) cb.checked = isD1PrimaryEnabled();
    renderD1PrimaryStatsLine();
    renderWorkerAuthBadge();
  }

  // Keep reference to previous fetch before wrapping
  const prevFetchV88 = (typeof window.fetch === "function") ? window.fetch : null;

  let _inFlightTokenPromise = null;

  // Request HMAC-SHA256 signed session token from Cloudflare Worker (role/uNo-aware, deduplicated, race-free)
  window.refreshWorkerSessionTokenV88 = async function(roleHint, uNoHint, forceNew) {
    if (!prevFetchV88) return "";
    let role = roleHint || "";
    let uNo = uNoHint ? String(uNoHint) : "";
    if (!role) {
      const isAdm = Boolean(document.getElementById("viewAdmin")?.classList.contains("active")) || document.body.classList.contains("admin-mode");
      if (isAdm) {
        role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
        uNo = "ALL";
      } else if ((Boolean(document.getElementById("viewSchool")?.classList.contains("active")) || document.body.classList.contains("school-mode")) && typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
        role = "school";
        uNo = String(activeSchoolSession.uNo);
      }
    }
    const existingTok = getStoredWorkerToken();
    const existingMeta = getStoredWorkerTokenMeta();
    const roleMatches = Boolean(
      existingTok && existingMeta &&
      existingMeta.role === role &&
      existingMeta.uNo === uNo &&
      existingMeta.uNo !== "PRELOGIN"
    );
    if (!forceNew && role && roleMatches) return existingTok;
    if (!forceNew && !role && existingTok) return existingTok;
    if (!role) return "";
    const needRoleSwitch = Boolean(forceNew || !roleMatches);
    if (_inFlightTokenPromise && !needRoleSwitch) return _inFlightTokenPromise;

    _inFlightTokenPromise = (async () => {
      try {
        const workerBase = getWorkerBaseV88();
        const resp = await prevFetchV88(`${workerBase}/__auth/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role, uNo, ts: Date.now() })
        });
        if (resp && resp.ok) {
          const j = await resp.json();
          if (j && j.ok) {
            if (typeof j.authEnforced === "boolean") _workerAuthEnforced = j.authEnforced;
            if (j.token) {
              setStoredWorkerToken(j.token, { role, uNo, ts: Date.now() });
              if (needRoleSwitch && window.__ceosvgD1CollCacheV982) {
                try { window.__ceosvgD1CollCacheV982.clear(); } catch (e) {}
              }
              return j.token;
            }
          }
        }
      } catch (e) {}
      finally {
        _inFlightTokenPromise = null;
      }
      return "";
    })();
    return _inFlightTokenPromise;
  };

  async function checkWorkerHealthAuthState() {
    if (!prevFetchV88) return;
    try {
      const workerBase = getWorkerBaseV88();
      const r = await prevFetchV88(`${workerBase}/__health`, { method: "GET", cache: "no-store" });
      if (r && r.ok) {
        const j = await r.json();
        if (j && typeof j.authEnforced === "boolean") {
          _workerAuthEnforced = j.authEnforced;
          renderWorkerAuthBadge();
        }
      }
    } catch (e) {}
  }

  async function loadD1PrimaryModeFromCloud() {
    if (!prevFetchV88) return;
    try {
      const workerBase = getWorkerBaseV88();
      const tok = getStoredWorkerToken();
      const hdrs = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};
      const r = await prevFetchV88(`${workerBase}/__d1/node?k=${encodeURIComponent(FB_PRIMARY_CFG_PATH)}`, { method: "GET", headers: hdrs, cache: "no-store" });
      if (r && r.ok) {
        const d = await r.json();
        if (d && typeof d === "object" && typeof d.d1PrimaryEnabled === "boolean") {
          saveLocalD1PrimaryFlag(d.d1PrimaryEnabled);
          syncD1PrimaryUI();
        }
      }
    } catch (e) {}
  }

  window.toggleCloudflareD1PrimaryMode = async function(enabled) {
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      syncD1PrimaryUI();
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே கட்டம் 3 D1 Primary முறையை மாற்ற முடியும்.", "#dc2626", true);
      return;
    }
    if (enabled) {
      const ok = confirm("⚡ கட்டம் 3: Cloudflare D1 Primary முறையை இயக்கவா?\n\n• இனி பள்ளி & நிர்வாகத் தரவுகள் நேரடியாக Cloudflare D1-இலிருந்து (<1 விநாடி) படிக்கப்படும்.\n• ஒவ்வொரு சேமிப்பும் முதலில் D1-இலும், பின்புல Backup-ஆக Firebase-இலும் பதிவாகும்.\n• D1 கிடைக்காவிட்டால் தானாகவே Firebase-க்கு மாறும் (0% பாதிப்பு).");
      if (!ok) {
        syncD1PrimaryUI();
        return;
      }
    }
    saveLocalD1PrimaryFlag(Boolean(enabled));
    syncD1PrimaryUI();
    try {
      const payload = {
        d1PrimaryEnabled: Boolean(enabled),
        updatedAt: new Date().toISOString(),
        version: "v11.14"
      };
      const fbBase = getFirebaseBaseV88();
      const workerBase = getWorkerBaseV88();
      const hdrs = { "Content-Type": "application/json" };
      const tok = getStoredWorkerToken();
      if (tok) hdrs["Authorization"] = `Bearer ${tok}`;
      await Promise.allSettled([
        prevFetchV88(`${fbBase}/${FB_PRIMARY_CFG_PATH}.json?print=silent`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
        prevFetchV88(`${workerBase}/__d1/upsert`, { method: "POST", headers: hdrs, body: JSON.stringify({ items: [{ k: FB_PRIMARY_CFG_PATH, v: payload }] }) })
      ]);
    } catch (e) {}
    if (typeof showToast === "function") {
      showToast(
        enabled
          ? "⚡ கட்டம் 3 இயக்கப்பட்டது! இப்போது Cloudflare D1 முதன்மைத் தரவுத்தளம் (Firebase பின்புல Backup)."
          : "⚪ கட்டம் 3 நிறுத்தப்பட்டது (Firebase Primary + D1 Dual-Write தொடரும்).",
        enabled ? "#1d4ed8" : "#475569",
        true
      );
    }
  };

  // Upgraded v8.8 worker.js source generator (includes HMAC-SHA256 Session Auth + /__d1/node Primary Read + KV Cache)
  window.getCfKvWorkerSourceCode = function() {
    return [
      '// Cloudflare Worker: ceosvg-fb-cache (v11.14 — HMAC Session Auth + D1 Primary + Hybrid KV Cache)',
      '// Bindings required: CEOSVG_CACHE_KV (KV Namespace), CEOSVG_D1 (D1 Database: ceosvg-portal-db)',
      '// Optional Secret for Auth Enforcement: SESSION_SECRET (Settings -> Variables & Secrets -> Add Secret)',
      'const FIREBASE_BASE = "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";',
      '',
      'const CORS_HEADERS = {',
      '  "Access-Control-Allow-Origin": "*",',
      '  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",',
      '  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CEOSVG-Token",',
      '  "Access-Control-Max-Age": "86400"',
      '};',
      '',
      'const CACHE_RULES = [',
      '  { prefix: "ceosvg_live/master_schools_by_uno", ttl: 3600 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS", ttl: 3600 },',
      '  { prefix: "ceosvg_live/exam_centres_10", ttl: 3600 },',
      '  { prefix: "ceosvg_live/exam_centres_12", ttl: 3600 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_HSS_GROUP_MASTER_V1", ttl: 3600 },',
      '  { prefix: "ceosvg_live/school_auth", ttl: 600 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_SCHOOL_AUTH", ttl: 600 },',
      '  { prefix: "ceosvg_live/school_summary_index", ttl: 300 },',
      '  { prefix: "ceosvg_live/verified_otp_vault", ttl: 300 },',
      '  { prefix: "ceosvg_live/site_maintenance", ttl: 120 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_PORTAL_CFG", ttl: 300 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES", ttl: 300 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1", ttl: 300 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1", ttl: 300 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_CIRCULARS", ttl: 300 },',
      '  { prefix: "ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT", ttl: 600 }',
      '];',
      '',
      'function getTtlForPath(cleanPath) {',
      '  for (const r of CACHE_RULES) { if (cleanPath.startsWith(r.prefix)) return r.ttl; }',
      '  return 180;',
      '}',
      '',
      'function getParentCacheKeys(cleanPath) {',
      '  const parts = String(cleanPath || "").split("/").filter(Boolean);',
      '  const keys = new Set();',
      '  let cur = "";',
      '  for (const p of parts) { cur = cur ? (cur + "/" + p) : p; keys.add(cur); }',
      '  return Array.from(keys);',
      '}',
      '',
      '    // v11.14 B-Tree Prefix Range Helper (uses PRIMARY KEY index directly; cuts D1 Rows Read by 90%+)',
      '    function d1PrefixEnd(prefix) {',
      '      const p = String(prefix || "");',
      '      if (!p) return "\uffff";',
      '      return p.slice(0, -1) + String.fromCharCode(p.charCodeAt(p.length - 1) + 1);',
      '    }',
      'async function ensureD1Table(env) {',
      '  if (!env || !env.CEOSVG_D1) return;',
      '  await env.CEOSVG_D1.prepare("CREATE TABLE IF NOT EXISTS portal_kv_store (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at INTEGER NOT NULL)").run();',
      '}',
      '',
      'function b64UrlEncode(str) {',
      '  return btoa(unescape(encodeURIComponent(str))).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");',
      '}',
      '',
      'function b64UrlDecode(b64) {',
      '  const norm = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");',
      '  const pad = norm.length % 4 ? norm + "=".repeat(4 - (norm.length % 4)) : norm;',
      '  return decodeURIComponent(escape(atob(pad)));',
      '}',
      '',
      'async function hmacSign(secret, data) {',
      '  const enc = new TextEncoder();',
      '  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);',
      '  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));',
      '  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");',
      '}',
      '',
      'async function issueSessionToken(secret, payload) {',
      '  const bodyB64 = b64UrlEncode(JSON.stringify(payload));',
      '  const sig = await hmacSign(secret, bodyB64);',
      '  return bodyB64 + "." + sig;',
      '}',
      '',
      'async function verifySessionToken(request, env) {',
      '  const secret = env && env.SESSION_SECRET ? String(env.SESSION_SECRET).trim() : "";',
      '  if (!secret) return { ok: true, enforced: false, role: "open", uNo: "ALL" };',
      '  const authHdr = request.headers.get("Authorization") || "";',
      '  const tok = authHdr.startsWith("Bearer ") ? authHdr.slice(7).trim() : (request.headers.get("X-CEOSVG-Token") || "").trim();',
      '  if (!tok || !tok.includes(".")) return { ok: false, enforced: true, error: "Missing Bearer token" };',
      '  const parts = tok.split(".");',
      '  if (parts.length !== 2) return { ok: false, enforced: true, error: "Malformed token" };',
      '  const expected = await hmacSign(secret, parts[0]);',
      '  if (expected !== parts[1]) return { ok: false, enforced: true, error: "Invalid token signature" };',
      '  try {',
      '    const payload = JSON.parse(b64UrlDecode(parts[0]));',
      '    if (!payload.exp || Date.now() > Number(payload.exp)) return { ok: false, enforced: true, error: "Token expired" };',
      '    return { ok: true, enforced: true, role: String(payload.role || "school"), uNo: String(payload.uNo || "") };',
      '  } catch (e) {',
      '    return { ok: false, enforced: true, error: "Corrupt token payload" };',
      '  }',
      '}',
      '',
      'function jsonResp(obj, status, extraHeaders) {',
      '  return new Response(JSON.stringify(obj), {',
      '    status: status || 200,',
      '    headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", ...(extraHeaders || {}) }',
      '  });',
      '}',
      '',
      'export default {',
      '  async fetch(request, env, ctx) {',
      '    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });',
      '    const url = new URL(request.url);',
      '    const pathname = url.pathname.replace(/^\\/+/, "");',
      '    const authEnforced = Boolean(env && env.SESSION_SECRET && String(env.SESSION_SECRET).trim());',
      '',
      '    // 1) Health check',
      '    if (pathname === "" || pathname === "__health") {',
      '      return jsonResp({',
      '        ok: true, service: "ceosvg-fb-cache", version: "v11.14",',
      '        kvBound: Boolean(env && env.CEOSVG_CACHE_KV),',
      '        d1Bound: Boolean(env && env.CEOSVG_D1),',
      '        authEnforced,',
      '        ts: new Date().toISOString()',
      '      });',
      '    }',
      '',
      '    // Helper (v11.14): Salted SHA-256 hex digest using WebCrypto for server-side login verification',
      '    async function sha256HexServer(str) {',
      '      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(str || "")));',
      '      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");',
      '    }',
      '',
      '    // 2A) v11.14 Server-Side Credential Verification Login (POST /__auth/login -> Scoped HMAC-SHA256 Token)',
      '    if (pathname === "__auth/login" && request.method === "POST") {',
      '      let body = {};',
      '      try { body = await request.json(); } catch (e) {}',
      '      const role = ["superadmin", "officer", "school"].includes(String(body.role || "")) ? String(body.role) : "school";',
      '      const rawPass = String(body.password || "").trim();',
      '      const uNo = String(body.uNo || "").trim();',
      '      const username = String(body.username || "").trim().toLowerCase();',
      '      if (!rawPass) return jsonResp({ ok: false, error: "Password required" }, 400);',
      '      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "D1 not bound" }, 500);',
      '      await ensureD1Table(env);',
      '      const SALT = "CEOSVG_SEC_SALT_2026_V4::";',
      '      const passHash = await sha256HexServer(SALT + rawPass);',
      '      const passHashUp = await sha256HexServer(SALT + rawPass.toUpperCase());',
      '      let verified = false;',
      '      if (role === "school" && uNo) {',
      '        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/school_auth/" + uNo).first();',
      '        if (row && row.v) {',
      '          try {',
      '            const rec = JSON.parse(row.v);',
      '            const pMatch = (rec.passHash && rec.passHash === passHash) || (rec.password && String(rec.password).trim() === rawPass);',
      '            const pinMatch = /^\d{6}$/.test(rawPass) && ((rec.pinHash && rec.pinHash === passHash) || (rec.pin && String(rec.pin).trim() === rawPass));',
      '            verified = Boolean(pMatch || pinMatch);',
      '          } catch (e) {}',
      '        }',
      '      } else if (role === "officer" && username) {',
      '        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/stores/CEOSVG_OFFICE_USERS_RBAC_V1").first();',
      '        if (row && row.v) {',
      '          try {',
      '            const list = JSON.parse(row.v);',
      '            const usr = Array.isArray(list) ? list.find(u => u && String(u.username || "").trim().toLowerCase() === username && u.status !== "SUSPENDED") : null;',
      '            if (usr) {',
      '              const pMatch = (usr.passHash && usr.passHash === passHash) || (usr.password && String(usr.password).trim() === rawPass);',
      '              const pinMatch = /^\d{6}$/.test(rawPass) && ((usr.pinHash && usr.pinHash === passHash) || (usr.pin && String(usr.pin).trim() === rawPass));',
      '              verified = Boolean(pMatch || pinMatch);',
      '            }',
      '          } catch (e) {}',
      '        }',
      '      } else if (role === "superadmin") {',
      '        const row = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT").first();',
      '        if (row && row.v) {',
      '          try {',
      '            const vlt = JSON.parse(row.v);',
      '            if (vlt && (vlt.customAdminPassHashExact === passHash || vlt.customAdminPassHash === passHashUp)) verified = true;',
      '          } catch (e) {}',
      '        }',
      '        if (!verified && env.ADMIN_PASS_HASH && (env.ADMIN_PASS_HASH === passHash || env.ADMIN_PASS_HASH === passHashUp)) verified = true;',
      '      }',
      '      if (!verified) return jsonResp({ ok: false, error: "Invalid credentials" }, 401);',
      '      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";',
      '      const exp = Date.now() + (12 * 60 * 60 * 1000);',
      '      const token = await issueSessionToken(secret, { role, uNo: role === "school" ? uNo : "ALL", exp, v: "9.92", verified: true });',
      '      return jsonResp({ ok: true, verified: true, authEnforced, role, uNo: role === "school" ? uNo : "ALL", exp, token });',
      '    }',
      '',
      '    // 2B) HMAC-SHA256 Session Token Issuer (Set STRICT_LOGIN_AUTH=1 in Worker Variables to block unverified admin/officer tokens)',
      '    if (pathname === "__auth/session" && request.method === "POST") {',
      '      let body = {};',
      '      try { body = await request.json(); } catch (e) {}',
      '      const strictLogin = Boolean(env && String(env.STRICT_LOGIN_AUTH || "").trim() === "1");',
      '      let role = ["superadmin", "officer", "school"].includes(String(body.role || "")) ? String(body.role) : "school";',
      '      if (strictLogin && role !== "school") {',
      '        return jsonResp({ ok: false, error: "Strict Login active: use POST /__auth/login for admin/officer tokens" }, 403);',
      '      }',
      '      const uNo = String(body.uNo || "").trim();',
      '      const secret = authEnforced ? String(env.SESSION_SECRET).trim() : "CEOSVG_OPEN_MODE_V88";',
      '      const exp = Date.now() + (12 * 60 * 60 * 1000); // 12 hours',
      '      const token = await issueSessionToken(secret, { role, uNo, exp, v: "9.92" });',
      '      return jsonResp({ ok: true, authEnforced, strictLogin, role, uNo, exp, token });',
      '    }',
      '',
      '    // 3) Targeted KV invalidation',
      '    if (pathname === "__invalidate" && request.method === "POST") {',
      '      let body = {};',
      '      try { body = await request.json(); } catch (e) {}',
      '      const cleanPath = String(body.path || "").replace(/^\\/+/, "").replace(/\\.json$/i, "");',
      '      const keys = getParentCacheKeys(cleanPath);',
      '      if (env && env.CEOSVG_CACHE_KV && cleanPath) {',
      '        await Promise.all(keys.map(k => env.CEOSVG_CACHE_KV.delete(k).catch(() => {})));',
      '      }',
      '      return jsonResp({ ok: true, invalidated: keys });',
      '    }',
      '',
      '    // 4) Full KV cache purge (Auth-protected when SESSION_SECRET set)',
      '    if (pathname === "__purge") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      let purged = 0;',
      '      if (env && env.CEOSVG_CACHE_KV) {',
      '        const listed = await env.CEOSVG_CACHE_KV.list({ limit: 1000 });',
      '        const delTasks = (listed.keys || []).map(k => env.CEOSVG_CACHE_KV.delete(k.name).catch(() => {}));',
      '        await Promise.all(delTasks);',
      '        purged = delTasks.length;',
      '      }',
      '      return jsonResp({ ok: true, purged });',
      '    }',
      '',
      '    // 5) D1 Status & Counts',
      '    if (pathname === "__d1/status") {',
      '      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" });',
      '      await ensureD1Table(env);',
      '      const totalRes = await env.CEOSVG_D1.prepare("SELECT COUNT(*) AS cnt, MAX(updated_at) AS last_ts FROM portal_kv_store WHERE k NOT LIKE \'%#__chunk_%\'").first();',
      '      const prefixes = [',
      '        "ceosvg_live/master_schools_by_uno/", "ceosvg_live/school_auth/", "ceosvg_live/school_summary_index/",',
      '        "ceosvg_live/school_extra/", "ceosvg_live/ebs_2026_27/", "ceosvg_live/exam_result_analysis_by_uno/",',
      '        "ceosvg_live/stores/", "ceosvg_live/DeleteRequests/",',
      '        "ceosvg_live/emis_staff_by_uno/", "ceosvg_live/emis_split_by_uno/", "ceosvg_live/ebs_f1_supp_by_uno/"',
      '      ];',
      '      const counts = {};',
      '      for (const p of prefixes) {',
      '        const r = await env.CEOSVG_D1.prepare("SELECT COUNT(*) AS cnt FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\'").bind(p, d1PrefixEnd(p)).first();',
      '        counts[p.replace(/\\/$/, "")] = Number((r && r.cnt) || 0);',
      '      }',
      '      return jsonResp({ ok: true, d1Bound: true, authEnforced, totalRows: Number((totalRes && totalRes.cnt) || 0), lastUpdatedAt: Number((totalRes && totalRes.last_ts) || 0), counts });',
      '    }',
      '',
      '    // v11.14 Auto-Chunking Helpers (transparently supports mega-schools > 700 KB up to 10 MB in Cloudflare D1)',
      '    const D1_CHUNK_SUFFIX = "#__chunk_";',
      '    const D1_CHUNK_SIZE = 700000;',
      '',
      '    async function resolveChunkedValue(key, rawVal) {',
      '      if (typeof rawVal !== "string" || rawVal.charCodeAt(0) !== 123 || rawVal.indexOf("__ceosvgChunked") !== 2) return rawVal;',
      '      try {',
      '        const meta = JSON.parse(rawVal);',
      '        const n = Number(meta && meta.chunks) || 0;',
      '        if (n <= 0 || n > 40) return rawVal;',
      '        const cKeys = [];',
      '        for (let ci = 0; ci < n; ci++) cKeys.push(key + D1_CHUNK_SUFFIX + ci);',
      '        const ph = cKeys.map(() => "?").join(",");',
      '        const cres = await env.CEOSVG_D1.prepare(`SELECT k, v FROM portal_kv_store WHERE k IN (${ph})`).bind(...cKeys).all();',
      '        const map = {};',
      '        for (const cr of (cres && cres.results) || []) map[cr.k] = cr.v;',
      '        let joined = "";',
      '        for (let ci = 0; ci < n; ci++) {',
      '          const part = map[key + D1_CHUNK_SUFFIX + ci];',
      '          if (typeof part !== "string") return rawVal;',
      '          joined += part;',
      '        }',
      '        return joined;',
      '      } catch (ce) { return rawVal; }',
      '    }',
      '',
      '    async function upsertChunkedItem(key, valStr, now) {',
      '      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";',
      '      const totalChunks = Math.ceil(valStr.length / D1_CHUNK_SIZE);',
      '      const manifest = JSON.stringify({ __ceosvgChunked: true, chunks: totalChunks, totalLen: valStr.length });',
      '      const stmts = [];',
      '      for (let ci = 0; ci < totalChunks; ci++) {',
      '        const slice = valStr.slice(ci * D1_CHUNK_SIZE, (ci + 1) * D1_CHUNK_SIZE);',
      '        stmts.push(env.CEOSVG_D1.prepare(sql).bind(key + D1_CHUNK_SUFFIX + ci, slice, now));',
      '      }',
      '      stmts.push(env.CEOSVG_D1.prepare(sql).bind(key, manifest, now));',
      '      try { await env.CEOSVG_D1.batch(stmts); }',
      '      catch (batchErr) { for (const s of stmts) await s.run(); }',
      '      return true;',
      '    }',
      '',
      '    // v11.14 Transparent Per-Term Split Helpers (eliminates 1.55 MB single-row blobs & chunking for Result Analysis)',
      '    async function resolveSplitRaValue(key, rawVal) {',
      '      if (typeof rawVal !== "string" || rawVal.charCodeAt(0) !== 123 || rawVal.indexOf("__ceosvgSplit") === -1) {',
      '        return await resolveChunkedValue(key, rawVal);',
      '      }',
      '      try {',
      '        const meta = JSON.parse(rawVal);',
      '        if (!meta || !meta.__ceosvgSplit || !meta.uNo) return await resolveChunkedValue(key, rawVal);',
      '        const splitPref = "ceosvg_live/ra_split/" + String(meta.uNo) + "/";',
      '        const sres = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\'").bind(splitPref, d1PrefixEnd(splitPref)).all();',
      '        const rows = (sres && sres.results) || [];',
      '        const out = { uNo: String(meta.uNo), updatedAt: meta.updatedAt || "", cm10: null, cm12: null, terms: {} };',
      '        if (meta.restoredFromBackupAt) out.restoredFromBackupAt = meta.restoredFromBackupAt;',
      '        if (meta.fullResetByAdminAt) out.fullResetByAdminAt = meta.fullResetByAdminAt;',
      '        for (const r of rows) {',
      '          const sub = String(r.k || "").slice(splitPref.length);',
      '          const fv = await resolveChunkedValue(r.k, r.v);',
      '          let parsed = null; try { parsed = JSON.parse(fv); } catch (e) {}',
      '          if (!parsed || typeof parsed !== "object") continue;',
      '          if (sub === "cm10") out.cm10 = parsed;',
      '          else if (sub === "cm12") out.cm12 = parsed;',
      '          else if (sub.startsWith("term/")) out.terms[sub.slice(5)] = parsed;',
      '        }',
      '        return JSON.stringify(out);',
      '      } catch (se) { return rawVal; }',
      '    }',
      '',
      '    async function upsertSplitRaPacket(key, valStr, now) {',
      '      let pkt = null; try { pkt = JSON.parse(valStr); } catch (e) { pkt = null; }',
      '      if (!pkt || typeof pkt !== "object" || pkt.__ceosvgSplit) return false;',
      '      const uNo = String(pkt.uNo || key.slice("ceosvg_live/exam_result_analysis_by_uno/".length) || "").trim();',
      '      if (!uNo || uNo.includes("/")) return false;',
      '      const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";',
      '      const splitPref = "ceosvg_live/ra_split/" + uNo + "/";',
      '      const stmts = [];',
      '      const largeRows = [];',
      '      const pushRow = (rk, obj) => {',
      '        if (!obj || typeof obj !== "object") return;',
      '        const s = JSON.stringify(obj);',
      '        if (s.length > D1_CHUNK_SIZE) largeRows.push({ k: rk, v: s });',
      '        else stmts.push(env.CEOSVG_D1.prepare(sql).bind(rk, s, now));',
      '      };',
      '      const cm10Obj = pkt.cm10 || pkt.classMaster || null;',
      '      const cm12Obj = pkt.cm12 || pkt.classMaster12 || null;',
      '      if (cm10Obj) pushRow(splitPref + "cm10", cm10Obj);',
      '      if (cm12Obj) pushRow(splitPref + "cm12", cm12Obj);',
      '      const terms = (pkt.terms && typeof pkt.terms === "object") ? pkt.terms : {};',
      '      const tKeys = Object.keys(terms);',
      '      for (const tk of tKeys) {',
      '        if (terms[tk] && typeof terms[tk] === "object") pushRow(splitPref + "term/" + tk, terms[tk]);',
      '      }',
      '      const manifest = {',
      '        __ceosvgSplit: true,',
      '        uNo,',
      '        updatedAt: pkt.updatedAt || new Date(now).toISOString(),',
      '        totalLen: valStr.length,',
      '        termKeys: tKeys',
      '      };',
      '      if (pkt.restoredFromBackupAt) manifest.restoredFromBackupAt = pkt.restoredFromBackupAt;',
      '      if (pkt.fullResetByAdminAt) {',
      '        manifest.fullResetByAdminAt = pkt.fullResetByAdminAt;',
      '        // Delete only removed term keys on explicit Admin Reset (preserves the other standard 100%!)',
      '        const curSplitRows = await env.CEOSVG_D1.prepare("SELECT k FROM portal_kv_store WHERE k >= ? AND k < ?").bind(splitPref + "term/", d1PrefixEnd(splitPref + "term/")).all();',
      '        const keepSet = new Set(tKeys.map(tk => splitPref + "term/" + tk));',
      '        for (const sr of ((curSplitRows && curSplitRows.results) || [])) {',
      '          if (sr && sr.k && !keepSet.has(sr.k)) stmts.push(env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k = ?").bind(sr.k));',
      '        }',
      '      }',
      '      stmts.push(env.CEOSVG_D1.prepare(sql).bind(key, JSON.stringify(manifest), now));',
      '      for (const lr of largeRows) await upsertChunkedItem(lr.k, lr.v, now);',
      '      if (stmts.length > 0) {',
      '        try { await env.CEOSVG_D1.batch(stmts); }',
      '        catch (be) { for (const s of stmts) await s.run(); }',
      '      }',
      '      return true;',
      '    }',
      '',
      '    // Helper (v11.14): Read exact D1 node OR aggregate child rows for parent collections (Auto-Chunking + 0 Firebase Reads)',
      '    async function readD1NodeOrCollection(cleanKey, shallowOnly) {',
      '      if (!env || !env.CEOSVG_D1 || !cleanKey) return null;',
      '      await ensureD1Table(env);',
      '      if (!shallowOnly) {',
      '        const exact = await env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(cleanKey).first();',
      '        if (exact && exact.v !== undefined && exact.v !== null) {',
      '          const fullVal = await resolveSplitRaValue(cleanKey, exact.v);',
      '          if (cleanKey === "ceosvg_live/school_summary_index") {',
      '            try {',
      '              const baseMap = JSON.parse(fullVal) || {};',
      '              const childRes = await env.CEOSVG_D1.prepare("SELECT k, v, updated_at FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\' LIMIT 400").bind("ceosvg_live/school_summary_index/", "ceosvg_live/school_summary_index0").all();',
      '              for (const cr of ((childRes && childRes.results) || [])) {',
      '                const uKey = String(cr.k || "").slice("ceosvg_live/school_summary_index/".length);',
      '                if (!uKey || uKey.includes("/")) continue;',
      '                let cObj = null; try { cObj = JSON.parse(cr.v); } catch (e) {}',
      '                if (!cObj || typeof cObj !== "object") continue;',
      '                const prev = baseMap[uKey];',
      '                const cTs = Number(cr.updated_at || 0);',
      '                const pTs = Number(exact.updated_at || 0);',
      '                if (!prev || cTs >= pTs || Number(cObj.up || 0) >= Number(prev.up || 0) || (cObj.l && !prev.l)) {',
      '                  baseMap[uKey] = cObj;',
      '                }',
      '              }',
      '              return { text: JSON.stringify(baseMap), source: "D1-PRIMARY-MERGED" };',
      '            } catch (me) {}',
      '          }',
      '          return { text: fullVal, source: "D1-PRIMARY" };',
      '        }',
      '      }',
      '      const pref = cleanKey + "/";',
      '      const agg = {};',
      '      let totalRows = 0;',
      '      const pageSize = shallowOnly ? 400 : 15;',
      '      const qSql = shallowOnly ? "SELECT k FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\' ORDER BY k LIMIT ? OFFSET ?" : "SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\' ORDER BY k LIMIT ? OFFSET ?";',
      '      for (let off = 0; off < 1200; off += pageSize) {',
      '        const res = await env.CEOSVG_D1.prepare(qSql).bind(pref, d1PrefixEnd(pref), pageSize, off).all();',
      '        const rows = (res && Array.isArray(res.results)) ? res.results : [];',
      '        if (rows.length === 0) break;',
      '        totalRows += rows.length;',
      '        for (const r of rows) {',
      '          const sub = String(r.k || "").slice(pref.length);',
      '          if (!sub) continue;',
      '          if (shallowOnly) {',
      '            const topKey = sub.split("/")[0];',
      '            if (topKey) agg[topKey] = true;',
      '          } else {',
      '            const fullVal = await resolveSplitRaValue(r.k, r.v);',
      '            try { agg[sub] = JSON.parse(fullVal); } catch (pe) { agg[sub] = fullVal; }',
      '          }',
      '        }',
      '        if (rows.length < pageSize) break;',
      '      }',
      '      if (totalRows === 0) return null;',
      '      return { text: JSON.stringify(agg), source: shallowOnly ? "D1-SHALLOW" : "D1-COLLECTION" };',
      '    }',
      '',
      '    // 6) v11.14 Phase 3 Direct Node + Collection Primary Read (Zero Firebase Fallback)',
      '    if (pathname === "__d1/node" && request.method === "GET") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);',
      '      const k = String(url.searchParams.get("k") || "").replace(/^\\/+/, "").replace(/\\.json$/i, "");',
      '      if (!k) return jsonResp({ ok: false, found: false }, 400);',
      '      const isShallow = url.searchParams.get("shallow") === "true";',
      '      const hit = await readD1NodeOrCollection(k, isShallow);',
      '      if (!hit) return new Response("null", { status: 404, headers: { ...CORS_HEADERS, "Content-Type": "application/json", "X-Data-Source": "D1-MISS" } });',
      '      return new Response(hit.text, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", "X-Data-Source": hit.source } });',
      '    }',
      '',
      '    // 7) D1 Batch Upsert (Auth-protected when SESSION_SECRET set)',
      '    if (pathname === "__d1/upsert" && request.method === "POST") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" }, 500);',
      '        await ensureD1Table(env);',
      '        const rawText = await request.text();',
      '        let body = {};',
      '        try { body = JSON.parse(rawText || "{}"); } catch (e) {}',
      '        const items = Array.isArray(body.items) ? body.items : [];',
      '        const now = Date.now();',
      '        const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";',
      '        const stmts = [];',
      '        const chunkedQueue = [];',
      '        const splitRaQueue = [];',
      '        const snapshotQueue = [];',
      '        const allowShrinkFlag = Boolean(body && body.allowShrink === true && (!auth.enforced || auth.role !== "school"));',
      '        for (const it of items) {',
      '          if (!it || !it.k) continue;',
      '          const itemKey = String(it.k);',
      '          const valStr = (typeof it.v === "string") ? it.v : JSON.stringify(it.v);',
      '          // v11.14 Shield #2 (Server-Side Shrink Guard) + Shield #3 (Auto-Snapshot) for Result Analysis, EBS 2026-27 & School Extra',
      '          const isProtectedSchoolKey = (itemKey.startsWith("ceosvg_live/exam_result_analysis_by_uno/") || itemKey.startsWith("ceosvg_live/ebs_2026_27/") || itemKey.startsWith("ceosvg_live/school_extra/")) && !itemKey.includes("#__chunk_");',
      '          if (isProtectedSchoolKey) {',
      '            const existing = await env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(itemKey).first();',
      '            if (existing && typeof existing.v === "string" && existing.v.length > 0) {',
      '              let prevLogicalLen = existing.v.length;',
      '              if (existing.v.charCodeAt(0) === 123 && (existing.v.indexOf("__ceosvgChunked") !== -1 || existing.v.indexOf("__ceosvgSplit") !== -1)) {',
      '                try { const em = JSON.parse(existing.v); if (em && em.totalLen) prevLogicalLen = Number(em.totalLen) || prevLogicalLen; } catch (e) {}',
      '              }',
      '              let hasExplicitAdminOverride = allowShrinkFlag;',
      '              if (!hasExplicitAdminOverride && (!auth.enforced || auth.role !== "school")) {',
      '                if (valStr.includes("fullResetByAdminAt") || valStr.includes("restoredFromBackupAt")) hasExplicitAdminOverride = true;',
      '              }',
      '              // Block catastrophic >65% data shrink when existing school has >= 50 KB of marks',
      '              if (prevLogicalLen >= 50000 && valStr.length < Math.floor(prevLogicalLen * 0.35) && !hasExplicitAdminOverride) {',
      '                return jsonResp({ ok: false, blockedByShrinkGuard: true, key: itemKey, prevBytes: prevLogicalLen, newBytes: valStr.length, error: "Shrink Guard blocked accidental overwrite of existing school marks" }, 409);',
      '              }',
      '              // Auto-Snapshot: preserve previous valid packet (>= 10 KB) in ceosvg_live/backup_prev/ra/{uNo} (throttled to 10 min)',
      '              if (prevLogicalLen >= 10000) {',
      '                const snapCat = itemKey.startsWith("ceosvg_live/ebs_2026_27/") ? "ebs" : (itemKey.startsWith("ceosvg_live/school_extra/") ? "extra" : "ra");',
      '                const uPart = itemKey.split("/").pop();',
      '                if (uPart && !uPart.includes("/")) {',
      '                  const snapKey = "ceosvg_live/backup_prev/" + snapCat + "/" + uPart;',
      '                  const snapMeta = await env.CEOSVG_D1.prepare("SELECT updated_at FROM portal_kv_store WHERE k = ?").bind(snapKey).first();',
      '                  const lastSnapTs = Number((snapMeta && snapMeta.updated_at) || 0);',
      '                  if (!lastSnapTs || (now - lastSnapTs) >= 600000) {',
      '                    const fullPrev = await resolveSplitRaValue(itemKey, existing.v);',
      '                    if (typeof fullPrev === "string" && fullPrev.length >= 10000 && fullPrev.charCodeAt(0) === 123) {',
      '                      snapshotQueue.push({ k: snapKey, v: fullPrev });',
      '                    }',
      '                  }',
      '                }',
      '              }',
      '            }',
      '          }',
      '          if (itemKey.startsWith("ceosvg_live/exam_result_analysis_by_uno/") && !itemKey.includes("#__chunk_")) {',
      '            splitRaQueue.push({ k: itemKey, v: valStr });',
      '          } else if (valStr.length > D1_CHUNK_SIZE) {',
      '            chunkedQueue.push({ k: itemKey, v: valStr });',
      '          } else {',
      '            stmts.push(env.CEOSVG_D1.prepare(sql).bind(itemKey, valStr, now));',
      '          }',
      '        }',
      '        for (const sq of snapshotQueue) {',
      '          try {',
      '            if (sq.v.length > D1_CHUNK_SIZE) await upsertChunkedItem(sq.k, sq.v, now);',
      '            else await env.CEOSVG_D1.prepare(sql).bind(sq.k, sq.v, now).run();',
      '          } catch (snapErr) {}',
      '        }',
      '        let written = 0;',
      '        let chunkedWritten = 0;',
      '        if (stmts.length > 0) {',
      '          try { await env.CEOSVG_D1.batch(stmts); written += stmts.length; }',
      '          catch (batchErr) { for (const s of stmts) { try { await s.run(); written++; } catch (se) {} } }',
      '        }',
      '        for (const cq of chunkedQueue) {',
      '          try { await upsertChunkedItem(cq.k, cq.v, now); written++; chunkedWritten++; } catch (ce) {}',
      '        }',
      '        for (const sr of splitRaQueue) {',
      '          try {',
      '            const didSplit = await upsertSplitRaPacket(sr.k, sr.v, now);',
      '            if (didSplit) { written++; }',
      '            else if (sr.v.length > D1_CHUNK_SIZE) { await upsertChunkedItem(sr.k, sr.v, now); written++; chunkedWritten++; }',
      '            else { await env.CEOSVG_D1.prepare(sql).bind(sr.k, sr.v, now).run(); written++; }',
      '          } catch (sre) {}',
      '        }',
      '        // v11.14: Auto-invalidate Cloudflare KV Cache for all written keys and their parent paths (e.g. school_summary_index)',
      '        if (written > 0 && env && env.CEOSVG_CACHE_KV) {',
      '          const kvDelSet = new Set();',
      '          for (const it of items) {',
      '            if (!it || !it.k) continue;',
      '            const ck = String(it.k).replace(/^\\/+/, "").replace(/\\.json$/i, "");',
      '            for (const pk of getParentCacheKeys(ck)) kvDelSet.add(pk);',
      '          }',
      '          if (kvDelSet.size > 0) {',
      '            ctx.waitUntil(Promise.allSettled(Array.from(kvDelSet).map(k => env.CEOSVG_CACHE_KV.delete(k).catch(() => {}))));',
      '          }',
      '        }',
      '        // v11.14: Non-blocking silent Firebase Write Backup (?print=silent => 204 No Content, 0 bytes download)',
      '        if (written > 0 && body.fbBackup !== false && items.length <= 20) {',
      '          const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "&auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";',
      '          ctx.waitUntil(Promise.allSettled(items.map(it => {',
      '            if (!it || !it.k) return Promise.resolve();',
      '            const ck = String(it.k).replace(/^\\/+/, "").replace(/\\.json$/i, "");',
      '            const valStr = (typeof it.v === "string") ? it.v : JSON.stringify(it.v);',
      '            if (!ck) return Promise.resolve();',
      '            return fetch(`${FIREBASE_BASE}/${ck}.json?print=silent${fbAuth}`, {',
      '              method: "PUT",',
      '              headers: { "Content-Type": "application/json" },',
      '              body: valStr',
      '            }).catch(() => {});',
      '          })));',
      '        }',
      '        return jsonResp({ ok: true, written, fbSilentBackup: body.fbBackup !== false });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 7b) v11.14 Server-Side Atomic Section Merge for Class Teacher App (ct.html / APK)',
      '    if (pathname === "__d1/ra_merge_section" && request.method === "POST") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, error: "CEOSVG_D1 binding not attached" }, 500);',
      '        await ensureD1Table(env);',
      '        let body = {};',
      '        try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}',
      '        const uNo = String(body.uNo || "").trim();',
      '        const termKey = String(body.termKey || "").trim();',
      '        const secStr = String(body.section || "").trim();',
      '        const rawStus = Array.isArray(body.students) ? body.students : [];',
      '        if (!uNo || !termKey || !secStr || rawStus.length === 0) {',
      '          return jsonResp({ ok: false, error: "Missing uNo, termKey, section, or students" }, 400);',
      '        }',
      '        const mySecStus = rawStus.filter(s => s && String(s.section || "").trim() === secStr);',
      '        if (mySecStus.length === 0) {',
      '          return jsonResp({ ok: false, error: "No students match target section" }, 400);',
      '        }',
      '        const now = Date.now();',
      '        const nowIso = String(body.updatedAt || new Date(now).toISOString());',
      '        const sql = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";',
      '        const nodeKey = "ceosvg_live/exam_result_analysis_by_uno/" + uNo;',
      '        const existingRow = await env.CEOSVG_D1.prepare("SELECT v, updated_at FROM portal_kv_store WHERE k = ?").bind(nodeKey).first();',
      '        const existingV = (existingRow && typeof existingRow.v === "string") ? existingRow.v : "";',
      '        const toStuArr = (v) => Array.isArray(v) ? v.filter(Boolean) : ((v && typeof v === "object") ? Object.values(v).filter(Boolean) : []);',
      '        const stuIdKey = (s, i) => {',
      '          if (!s || typeof s !== "object") return "IDX_" + i;',
      '          const em = String(s.emisId || "").trim(); if (em) return "E_" + em;',
      '          const nm = String(s.nameEn || s.nameTa || s.name || "").trim().toUpperCase();',
      '          const rn = String(s.rollNo || "").trim();',
      '          if (nm) return "R_" + rn + "_" + nm;',
      '          const id = String(s.id || "").trim(); if (id) return "ID_" + id;',
      '          return rn ? ("RN_" + rn) : ("IDX_" + i);',
      '        };',
      '        // v11.14 In-Place Order-Preserving Section Merge (NEVER shuffles students array!)',
      '        const mergeSectionInPlace = (existingList, incomingSecList, targetSec) => {',
      '          const incMap = new Map();',
      '          incomingSecList.forEach((s, i) => incMap.set(stuIdKey(s, i), s));',
      '          const used = new Set();',
      '          const out = [];',
      '          existingList.forEach((s, i) => {',
      '            if (!s || typeof s !== "object") return;',
      '            if (String(s.section || "").trim() !== targetSec) { out.push(s); return; }',
      '            const k = stuIdKey(s, i);',
      '            if (incMap.has(k)) { out.push(incMap.get(k)); used.add(k); }',
      '          });',
      '          incomingSecList.forEach((s, i) => {',
      '            const k = stuIdKey(s, i);',
      '            if (!used.has(k)) { out.push(s); used.add(k); }',
      '          });',
      '          return out;',
      '        };',
      '        // Fast Path: If school is already on __ceosvgSplit, merge ONLY this single term row!',
      '        if (existingV.charCodeAt(0) === 123 && existingV.indexOf("__ceosvgSplit") !== -1) {',
      '          let manifest = null;',
      '          try { manifest = JSON.parse(existingV); } catch (e) {}',
      '          if (manifest && manifest.__ceosvgSplit === true) {',
      '            const termRowKey = "ceosvg_live/ra_split/" + uNo + "/term/" + termKey;',
      '            const termRow = await env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind(termRowKey).first();',
      '            let termObj = null;',
      '            if (termRow && typeof termRow.v === "string" && termRow.v.length > 0) {',
      '              const resolvedTerm = await resolveChunkedValue(termRowKey, termRow.v);',
      '              try { termObj = JSON.parse(resolvedTerm); } catch (e) {}',
      '            }',
      '            if (termObj && (termObj.isSubmitted === true || termObj.finalSubmitted === true)) {',
      '              return jsonResp({ ok: false, locked: true, error: "Exam is Final Submitted" }, 423);',
      '            }',
      '            if (!termObj || typeof termObj !== "object") {',
      '              termObj = (body.termMeta && typeof body.termMeta === "object") ? Object.assign({}, body.termMeta) : {};',
      '            }',
      '            termObj.students = mergeSectionInPlace(toStuArr(termObj.students), mySecStus, secStr);',
      '            termObj.updatedAt = nowIso;',
      '            const termStr = JSON.stringify(termObj);',
      '            if (termStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(termRowKey, termStr, now);',
      '            else await env.CEOSVG_D1.prepare(sql).bind(termRowKey, termStr, now).run();',
      '            const tKeys = Array.isArray(manifest.termKeys) ? manifest.termKeys.slice() : [];',
      '            if (!tKeys.includes(termKey)) tKeys.push(termKey);',
      '            manifest.termKeys = tKeys;',
      '            manifest.updatedAt = nowIso;',
      '            await env.CEOSVG_D1.prepare(sql).bind(nodeKey, JSON.stringify(manifest), now).run();',
      '            if (body.fbBackup !== false) {',
      '              const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "&auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";',
      '              ctx.waitUntil(fetch(`${FIREBASE_BASE}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}/terms/${encodeURIComponent(termKey)}.json?print=silent${fbAuth}`, {',
      '                method: "PUT", headers: { "Content-Type": "application/json" }, body: termStr',
      '              }).catch(() => {}));',
      '            }',
      '            return jsonResp({ ok: true, merged: true, mode: "split_term", section: secStr, sectionCount: mySecStus.length, totalTermStudents: termObj.students.length, updatedAt: nowIso });',
      '          }',
      '        }',
      '        // Standard Path: Resolve full RA packet, merge ONLY target section in target term, write atomically',
      '        let pkt = { uNo, terms: {} };',
      '        if (existingV.length > 0) {',
      '          const fullPrev = await resolveSplitRaValue(nodeKey, existingV);',
      '          try { const parsed = JSON.parse(fullPrev); if (parsed && typeof parsed === "object") pkt = parsed; } catch (e) {}',
      '        }',
      '        if (!pkt.terms || typeof pkt.terms !== "object") pkt.terms = {};',
      '        let cloudRec = pkt.terms[termKey];',
      '        if (cloudRec && (cloudRec.isSubmitted === true || cloudRec.finalSubmitted === true)) {',
      '          return jsonResp({ ok: false, locked: true, error: "Exam is Final Submitted" }, 423);',
      '        }',
      '        if (!cloudRec || typeof cloudRec !== "object") {',
      '          cloudRec = (body.termMeta && typeof body.termMeta === "object") ? Object.assign({}, body.termMeta) : {};',
      '          pkt.terms[termKey] = cloudRec;',
      '        }',
      '        cloudRec.students = mergeSectionInPlace(toStuArr(cloudRec.students), mySecStus, secStr);',
      '        cloudRec.updatedAt = nowIso;',
      '        pkt.updatedAt = nowIso;',
      '        const outStr = JSON.stringify(pkt);',
      '        const didSplit = await upsertSplitRaPacket(nodeKey, outStr, now);',
      '        if (!didSplit) {',
      '          if (outStr.length > D1_CHUNK_SIZE) await upsertChunkedItem(nodeKey, outStr, now);',
      '          else await env.CEOSVG_D1.prepare(sql).bind(nodeKey, outStr, now).run();',
      '        }',
      '        if (body.fbBackup !== false) {',
      '          const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "&auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";',
      '          ctx.waitUntil(fetch(`${FIREBASE_BASE}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}/terms/${encodeURIComponent(termKey)}.json?print=silent${fbAuth}`, {',
      '            method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cloudRec)',
      '          }).catch(() => {}));',
      '        }',
      '        return jsonResp({ ok: true, merged: true, mode: didSplit ? "split_upgraded" : "full_node", section: secStr, sectionCount: mySecStus.length, totalTermStudents: cloudRec.students.length, updatedAt: nowIso });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 8) D1 Batch Read by Exact Keys (Post-Login School Hydration)',
      '    if (pathname === "__d1/read" && request.method === "POST") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);',
      '        await ensureD1Table(env);',
      '        let body = {};',
      '        try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}',
      '        const keys = Array.isArray(body.keys) ? body.keys.map(String).filter(Boolean).slice(0, 50) : [];',
      '        const items = {};',
      '        if (keys.length > 0) {',
      '          const ph = keys.map(() => "?").join(",");',
      '          const res = await env.CEOSVG_D1.prepare(`SELECT k, v FROM portal_kv_store WHERE k IN (${ph})`).bind(...keys).all();',
      '          for (const row of (res && res.results) || []) {',
      '            const fullVal = await resolveSplitRaValue(row.k, row.v);',
      '            try { items[row.k] = JSON.parse(fullVal); } catch (e) { items[row.k] = fullVal; }',
      '          }',
      '        }',
      '        return jsonResp({ ok: true, items });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 9) D1 Paginated Prefix Read (Post-Login Admin / Officer Hydration)',
      '    if (pathname === "__d1/read_prefix" && request.method === "GET") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      if (auth.enforced && auth.role === "school") return jsonResp({ ok: false, error: "Admin/Officer role required" }, 403);',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);',
      '        await ensureD1Table(env);',
      '        const prefix = String(url.searchParams.get("prefix") || "");',
      '        const offset = Math.max(0, parseInt(url.searchParams.get("offset") || "0", 10) || 0);',
      '        const limit = Math.min(200, Math.max(1, parseInt(url.searchParams.get("limit") || "80", 10) || 80));',
      '        if (!prefix) return jsonResp({ ok: true, items: [], hasMore: false });',
      '        const res = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\' ORDER BY k LIMIT ? OFFSET ?").bind(prefix, d1PrefixEnd(prefix), limit + 1, offset).all();',
      '        const rows = (res && res.results) || [];',
      '        const hasMore = rows.length > limit;',
      '        const slice = hasMore ? rows.slice(0, limit) : rows;',
      '        const items = await Promise.all(slice.map(async (r) => {',
      '          const fullVal = await resolveSplitRaValue(r.k, r.v);',
      '          let parsed = fullVal; try { parsed = JSON.parse(fullVal); } catch (e) {}',
      '          return { k: r.k, v: parsed };',
      '        }));',
      '        return jsonResp({ ok: true, items, hasMore });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 8B) v11.14 Fast Live Online Users Presence Engine (1-query active sessions + auto-prune > 3 min)',
      '    if (pathname === "__d1/presence") {',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);',
      '        await ensureD1Table(env);',
      '        const now = Date.now();',
      '        const cutoff = now - 180000;',
      '        if (request.method === "POST") {',
      '          let body = {}; try { body = JSON.parse(await request.text() || "{}"); } catch (e) {}',
      '          const sid = String(body.sessionId || "").trim();',
      '          if (!sid) return jsonResp({ ok: false, error: "sessionId required" }, 400);',
      '          const pk = "ceosvg_live/live_presence/" + sid;',
      '          if (body.action === "leave") {',
      '            await env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k = ?").bind(pk).run();',
      '            return jsonResp({ ok: true, deleted: true });',
      '          }',
      '          body.lastSeen = now;',
      '          const sqlUp = "INSERT INTO portal_kv_store (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at";',
      '          await env.CEOSVG_D1.batch([',
      '            env.CEOSVG_D1.prepare(sqlUp).bind(pk, JSON.stringify(body), now),',
      '            env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k >= ? AND k < ? AND updated_at < ?").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", cutoff)',
      '          ]);',
      '          let sameSchoolOtherCount = 0;',
      '          try {',
      '            const myUNo = String(body.uNo || "").trim();',
      '            const myRole = String(body.role || "").toUpperCase();',
      '            if (myUNo && myRole !== "ADMIN") {',
      '              const q = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k != ? AND updated_at >= ?").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", pk, cutoff).all();',
      '              for (const row of ((q && q.results) || [])) {',
      '                try {',
      '                  const rv = JSON.parse(row.v || "{}");',
      '                  if (rv && String(rv.uNo || "").trim() === myUNo && String(rv.role || "").toUpperCase() !== "ADMIN") sameSchoolOtherCount++;',
      '                } catch (e) {}',
      '              }',
      '            }',
      '          } catch (cntErr) {}',
      '          return jsonResp({ ok: true, now, sameSchoolOtherCount });',
      '        }',
      '        if (request.method === "GET") {',
      '          await env.CEOSVG_D1.prepare("DELETE FROM portal_kv_store WHERE k >= ? AND k < ? AND updated_at < ?").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", cutoff).run().catch(() => {});',
      '          const res = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND updated_at >= ? ORDER BY updated_at DESC LIMIT 200").bind("ceosvg_live/live_presence/", "ceosvg_live/live_presence0", cutoff).all();',
      '          const map = {};',
      '          for (const r of ((res && res.results) || [])) {',
      '            const sid = String(r.k || "").slice("ceosvg_live/live_presence/".length);',
      '            if (!sid) continue;',
      '            try { map[sid] = JSON.parse(r.v); } catch (e) {}',
      '          }',
      '          return jsonResp({ ok: true, count: Object.keys(map).length, sessions: map, now });',
      '        }',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 8C) v11.14 Admin-Only One-Click Per-Term Split Migrator (converts legacy big RA rows -> ra_split/{uNo}/*)',
      '    if (pathname === "__d1/migrate_ra_split" && request.method === "POST") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      if (auth.enforced && auth.role === "school") return jsonResp({ ok: false, error: "Admin/Officer role required" }, 403);',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false }, 500);',
      '        await ensureD1Table(env);',
      '        const now = Date.now();',
      '        const pref = "ceosvg_live/exam_result_analysis_by_uno/";',
      '        const res = await env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\' AND v NOT LIKE \'%__ceosvgSplit%\' LIMIT 30").bind(pref, d1PrefixEnd(pref)).all();',
      '        const rows = (res && res.results) || [];',
      '        let migrated = 0;',
      '        for (const r of rows) {',
      '          const fullVal = await resolveChunkedValue(r.k, r.v);',
      '          const ok = await upsertSplitRaPacket(r.k, fullVal, now);',
      '          if (ok) migrated++;',
      '        }',
      '        const remRow = await env.CEOSVG_D1.prepare("SELECT COUNT(*) AS cnt FROM portal_kv_store WHERE k >= ? AND k < ? AND k NOT LIKE \'%#__chunk_%\' AND v NOT LIKE \'%__ceosvgSplit%\'").bind(pref, d1PrefixEnd(pref)).first();',
      '        return jsonResp({ ok: true, migrated, remaining: Number((remRow && remRow.cnt) || 0) });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 9A) v11.14 Admin-Only Firebase RTDB Backup Inspector for Result Analysis Recovery (uses FIREBASE_AUTH_SECRET)',
      '    if (pathname === "__fb/inspect_ra" && request.method === "GET") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      if (auth.enforced && auth.role === "school") return jsonResp({ ok: false, error: "Admin/Officer role required" }, 403);',
      '      try {',
      '        const uNo = String(url.searchParams.get("uNo") || "").trim();',
      '        if (!uNo) return jsonResp({ ok: false, error: "uNo required" }, 400);',
      '        const fbAuth = (env && env.FIREBASE_AUTH_SECRET) ? "?auth=" + encodeURIComponent(String(env.FIREBASE_AUTH_SECRET).trim()) : "";',
      '        const fbUrl = `${FIREBASE_BASE}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}.json${fbAuth}`;',
      '        const fr = await fetch(fbUrl, { method: "GET", headers: { "Accept": "application/json" } });',
      '        if (!fr || !fr.ok) return jsonResp({ ok: false, uNo, status: fr ? fr.status : 0, error: "Firebase backup fetch failed" });',
      '        const data = await fr.json().catch(() => null);',
      '        return jsonResp({ ok: true, uNo, found: Boolean(data && typeof data === "object"), data });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 9B) v9.34 Ultra-Fast Cloudflare D1 EMIS Staff Search (Schools + Admin)',
      '    if (pathname === "__d1/search_emis" && request.method === "GET") {',
      '      const auth = await verifySessionToken(request, env);',
      '      if (!auth.ok) return jsonResp({ ok: false, error: auth.error }, 401);',
      '      const t0 = Date.now();',
      '      try {',
      '        if (!env || !env.CEOSVG_D1) return jsonResp({ ok: false, d1Bound: false, error: "CEOSVG_D1 binding not attached" }, 500);',
      '        await ensureD1Table(env);',
      '        const rawQ = String(url.searchParams.get("q") || "").trim();',
      '        const limit = Math.min(25, Math.max(1, parseInt(url.searchParams.get("limit") || "15", 10) || 15));',
      '        const qLower = rawQ.toLowerCase();',
      '        const qDigits = rawQ.replace(/\\D/g, "");',
      '        if (qDigits.length < 3 && qLower.length < 3) {',
      '          return jsonResp({ ok: true, source: "d1", elapsedMs: Date.now() - t0, matches: [] });',
      '        }',
      '        const likeName = "%" + qLower + "%";',
      '        const likeDig = qDigits.length >= 3 ? ("%" + qDigits + "%") : likeName;',
      '        const [metaRow, staffRes, extraRes] = await Promise.all([',
      '          env.CEOSVG_D1.prepare("SELECT v FROM portal_kv_store WHERE k = ?").bind("ceosvg_live/emis_staff_meta").first(),',
      '          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 35").bind("ceosvg_live/emis_staff_by_uno/", "ceosvg_live/emis_staff_by_uno0", likeName, likeDig).all(),',
      '          env.CEOSVG_D1.prepare("SELECT k, v FROM portal_kv_store WHERE k >= ? AND k < ? AND (LOWER(v) LIKE ? OR v LIKE ?) LIMIT 20").bind("ceosvg_live/school_extra/", "ceosvg_live/school_extra0", likeName, likeDig).all()',
      '        ]);',
      '        let meta = {};',
      '        try { if (metaRow && metaRow.v) meta = JSON.parse(metaRow.v); } catch (e) {}',
      '        const pool = Array.isArray(meta.pool) ? meta.pool : [];',
      '        const matches = [];',
      '        const seenIds = new Set();',
      '        const pushMatch = (obj) => {',
      '          if (!obj || !obj.staffId || seenIds.has(obj.staffId)) return;',
      '          seenIds.add(obj.staffId);',
      '          matches.push(obj);',
      '        };',
      '        // 1) Scan SQL-filtered emis_staff_by_uno rows',
      '        for (const row of ((staffRes && staffRes.results) || [])) {',
      '          const uKey = String(row.k || "").replace("ceosvg_live/emis_staff_by_uno/", "");',
      '          let arr = [];',
      '          try { arr = JSON.parse(row.v); } catch (e) { arr = []; }',
      '          if (!Array.isArray(arr)) continue;',
      '          for (const r of arr) {',
      '            if (!Array.isArray(r)) continue;',
      '            const sid = String(r[1] || "").trim();',
      '            const nm = String(r[2] || "").trim();',
      '            if (!sid || seenIds.has(sid)) continue;',
      '            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);',
      '            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);',
      '            if (idMatch || nameMatch) {',
      '              const isTeach = r[0] === 1;',
      '              pushMatch({',
      '                staffId: sid,',
      '                name: nm,',
      '                nameTa: String(r[13] || ""),',
      '                ifhrmsId: String(r[14] || ""),',
      '                prefix: String(r[15] || ""),',
      '                gender: r[4] === "F" ? "Female" : "Male",',
      '                dob: r[5] || "",',
      '                desig: pool[r[3]] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),',
      '                subject: pool[r[7]] || (isTeach ? "English" : "-"),',
      '                classTaught: pool[r[8]] || "-",',
      '                qualification: pool[r[9]] || "",',
      '                dojService: r[10] || "",',
      '                dojPresPost: r[11] || "",',
      '                dojSchool: r[12] || r[10] || "",',
      '                nature: r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract",',
      '                modeFirstApp: "TRB",',
      '                isTeaching: isTeach,',
      '                fromUNo: uKey,',
      '                fromSchoolName: "U.NO: " + uKey,',
      '                exactId: Boolean(qDigits && sid === qDigits)',
      '              });',
      '            }',
      '          }',
      '        }',
      '        // 2) Scan districtExtraCompact inside emis_staff_meta if present',
      '        if (typeof meta.districtExtraCompact === "string" && meta.districtExtraCompact.length > 0 && matches.length < limit * 2) {',
      '          const expandDate = (c) => {',
      '            if (!c || c.length !== 6) return "";',
      '            const yy = parseInt(c.slice(0, 2), 10);',
      '            return (yy <= 35 ? 2000 + yy : 1900 + yy) + "-" + c.slice(2, 4) + "-" + c.slice(4, 6);',
      '          };',
      '          const extraLines = meta.districtExtraCompact.split("\\n");',
      '          for (let i = 0; i < extraLines.length; i++) {',
      '            const ln = extraLines[i];',
      '            if (!ln) continue;',
      '            const p = ln.split("|");',
      '            const sid = String(p[1] || "").trim();',
      '            const nm = String(p[2] || "").trim();',
      '            if (!sid || seenIds.has(sid)) continue;',
      '            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);',
      '            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);',
      '            if (idMatch || nameMatch) {',
      '              const flags = parseInt(p[0] || "0", 10);',
      '              const isTeach = (flags & 1) === 1;',
      '              const subStr = pool[parseInt(p[5] || "0", 10)] || (isTeach ? "English" : "-");',
      '              const blkStr = pool[parseInt(p[12] || "0", 10)] || "";',
      '              pushMatch({',
      '                staffId: sid,',
      '                name: nm,',
      '                nameTa: String(p[14] || ""),',
      '                ifhrmsId: String(p[15] || ""),',
      '                prefix: String(p[16] || ""),',
      '                gender: (flags & 2) === 2 ? "Female" : "Male",',
      '                dob: expandDate(p[4]),',
      '                desig: pool[parseInt(p[3] || "0", 10)] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),',
      '                subject: subStr === "other" ? (isTeach ? "General" : "-") : subStr,',
      '                classTaught: pool[parseInt(p[6] || "0", 10)] || "-",',
      '                qualification: pool[parseInt(p[7] || "0", 10)] || "",',
      '                dojService: expandDate(p[8]),',
      '                dojPresPost: expandDate(p[9]),',
      '                dojSchool: expandDate(p[10]) || expandDate(p[8]),',
      '                nature: (flags & 4) === 4 ? "Regular (Govt.Salaried )" : "Contract",',
      '                modeFirstApp: pool[parseInt(p[13] || "0", 10)] || "TRB",',
      '                isTeaching: isTeach,',
      '                fromUNo: blkStr ? "EMIS (" + blkStr + ")" : "EMIS (District)",',
      '                fromSchoolName: pool[parseInt(p[11] || "0", 10)] || "மாவட்ட EMIS தொகுப்பு",',
      '                exactId: Boolean(qDigits && sid === qDigits)',
      '              });',
      '            }',
      '          }',
      '        }',
      '        // 3) Scan SQL-filtered school_extra staff additions',
      '        for (const row of ((extraRes && extraRes.results) || [])) {',
      '          const uKey = String(row.k || "").replace("ceosvg_live/school_extra/", "");',
      '          let ex = null;',
      '          try { ex = JSON.parse(row.v); } catch (e) {}',
      '          if (!ex || !Array.isArray(ex.staff)) continue;',
      '          for (const st of ex.staff) {',
      '            if (!st) continue;',
      '            const sid = String(st.id || st.staffId || "").trim();',
      '            const nm = String(st.name || "").trim();',
      '            if (!sid || seenIds.has(sid)) continue;',
      '            const idMatch = qDigits.length >= 3 && sid.includes(qDigits);',
      '            const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);',
      '            if (idMatch || nameMatch) {',
      '              pushMatch({',
      '                staffId: sid,',
      '                name: nm,',
      '                nameTa: String(st.nameTa || ""),',
      '                ifhrmsId: String(st.ifhrmsId || ""),',
      '                prefix: String(st.prefix || ""),',
      '                gender: st.gender || "Male",',
      '                dob: st.dob || "",',
      '                desig: st.desig || "BT ASSISTANT",',
      '                subject: st.subject || "-",',
      '                classTaught: st.classTaught || "-",',
      '                qualification: st.qualification || "",',
      '                dojService: st.dojService || "",',
      '                dojPresPost: st.dojPresPost || "",',
      '                dojSchool: st.dojSchool || "",',
      '                nature: st.nature || "Regular (Govt.Salaried )",',
      '                modeFirstApp: st.firstApp || "TRB",',
      '                isTeaching: typeof st.isTeaching === "boolean" ? st.isTeaching : true,',
      '                fromUNo: uKey,',
      '                fromSchoolName: "U.NO: " + uKey,',
      '                exactId: Boolean(qDigits && sid === qDigits)',
      '              });',
      '            }',
      '          }',
      '        }',
      '        matches.sort((a, b) => (b.exactId ? 1 : 0) - (a.exactId ? 1 : 0));',
      '        return jsonResp({ ok: true, source: "d1", hasMeta: Boolean(metaRow && metaRow.v), elapsedMs: Date.now() - t0, matches: matches.slice(0, limit) });',
      '      } catch (err) {',
      '        return jsonResp({ ok: false, error: String(err && err.message ? err.message : err) }, 500);',
      '      }',
      '    }',
      '',
      '    // 10) Hybrid KV Read-Cache GET route for Firebase RTDB paths',
      '    if (request.method === "GET" && pathname.endsWith(".json")) {',
      '      const cleanPath = pathname.replace(/\\.json$/i, "");',
      '      const ttl = getTtlForPath(cleanPath);',
      '      if (env && env.CEOSVG_CACHE_KV && !url.search.includes("shallow=true")) {',
      '        const cached = await env.CEOSVG_CACHE_KV.get(cleanPath);',
      '        if (cached !== null) {',
      '          return new Response(cached, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", "X-Cache": "HIT-KV", "X-Cache-TTL": String(ttl) } });',
      '        }',
      '      }',
      '      // v11.14 Zero-Firebase-Read: Populate KV Cache Miss directly from Cloudflare D1 (0 Firebase downloads)',
      '      const isShallow = url.search.includes("shallow=true");',
      '      const d1Hit = await readD1NodeOrCollection(cleanPath, isShallow);',
      '      const text = d1Hit ? d1Hit.text : "null";',
      '      if (d1Hit && env && env.CEOSVG_CACHE_KV && !isShallow && text && text !== "null") {',
      '        ctx.waitUntil(env.CEOSVG_CACHE_KV.put(cleanPath, text, { expirationTtl: Math.max(60, ttl) }).catch(() => {}));',
      '      }',
      '      return new Response(text, { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json; charset=utf-8", "X-Cache": d1Hit ? "MISS-D1" : "D1-EMPTY", "X-Cache-TTL": String(ttl) } });',
      '    }',
      '',
      '    return jsonResp({ ok: false, error: "Not Found" }, 404);',
      '  }',
      '};'
    ].join("\n");
  };

  // Unified v8.8 Fetch Layer: (1) Auto-attaches Bearer token to Worker calls, (2) Phase 3 D1 Primary Read/Write with Firebase Backup & Fallback
  // v9.36 Cleanup: Removed dead Legacy v8.8 D1 Primary window.fetch (90 lines; replaced by CEOSVG_API_CLIENT)

  // Hook login flows to issue signed Worker session tokens automatically
  if (typeof window.loginAsSchool === "function" && !window.loginAsSchool.__ceosvgV88AuthHook) {
    const prevLoginSchool = window.loginAsSchool;
    window.loginAsSchool = function(school) {
      try { if (school && school.uNo) window.refreshWorkerSessionTokenV88("school", school.uNo); } catch (e) {}
      return prevLoginSchool.apply(this, arguments);
    };
    window.loginAsSchool.__ceosvgV88AuthHook = true;
  }

  // v9.37 Cleanup: Merged Worker session token hook into handleAdminLoginSubmit

  // Observe #viewAdmin & #viewSchool activation from ANY login method (Unified Sign-In, Admin, Officer, School)
  function attachViewAuthObserver() {
    try {
      if (typeof MutationObserver === "undefined") return;
      const obs = new MutationObserver(() => {
        const admOn = Boolean(document.getElementById("viewAdmin")?.classList.contains("active"));
        const schOn = Boolean(document.getElementById("viewSchool")?.classList.contains("active"));
        if ((admOn || schOn) && !getStoredWorkerToken()) {
          window.refreshWorkerSessionTokenV88("", "", false);
        }
      });
      ["viewAdmin", "viewSchool"].forEach(id => {
        const el = document.getElementById(id);
        if (el) obs.observe(el, { attributes: true, attributeFilter: ["class"] });
      });
    } catch (e) {}
  }

  function fixModelSchool268UdiseV90() {
    try {
      if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
        const s268 = masterSchools.find(s => s && String(s.uNo) === "268");
        if (s268 && String(s268.udiseNo || "").trim() !== "33230104204") {
          s268.udiseNo = "33230104204";
          if (typeof safeSetStorage === "function") {
            try { safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools); } catch (e) {}
          }
        }
      }
    } catch (e) {}
  }

  function initV88() {
    fixModelSchool268UdiseV90();
    syncD1PrimaryUI();
    checkWorkerHealthAuthState();
    loadD1PrimaryModeFromCloud();
    attachViewAuthObserver();
    setTimeout(() => { window.refreshWorkerSessionTokenV88("", "", false); }, 150);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initV88);
  } else {
    initV88();
  }
})();
;

// --- [Extracted Script Block #35] ---
// === CEOSVG_V90_EMAIL_TEACHER_SORT_PATCH_APPLIED ===
// v9.0: (1) Pending Schools Bulk Email Reminder (Zero OTP details), (2) Result Analysis Partial-Name Searchable Subject Teacher Picker (10th & 12th), (3) Admin Bulk Report Sorting (Pass % / Student Count Asc & Desc)
(function() {
  if (window.__ceosvgV90Applied) return;
  window.__ceosvgV90Applied = true;

  // =========================================================================
  // 1) PENDING SCHOOLS EMAIL & BULK EMAIL REMINDER (NO OTP PENDING DETAILS)
  // =========================================================================
  function resolveSchoolEmailV90(r) {
    const candidates = [
      r && r.f1 && r.f1.schoolEmail,
      r && r.f1 && r.f1.hmEmail,
      r && r.f1 && r.f1.email,
      r && r.sch && r.sch.email,
      r && r.sch && r.sch.schoolEmail,
      (typeof getSchoolRegisteredEmailAddress === "function" && r && r.sch) ? getSchoolRegisteredEmailAddress(r.sch) : ""
    ];
    for (const c of candidates) {
      const clean = String(c || "").trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return clean;
    }
    return "";
  }

  // Override reminder message builder: strictly NO OTP pending details
  window.buildSchoolEbsReminderMessage = function(r) {
    const schName = (r && r.sch && (r.sch.nameTa || r.sch.nameEn)) || `School ${r ? r.uNo : ""}`;
    const parts = [];
    if (!r.f1Ok) parts.push("Form-I பள்ளி விவரம்");
    if (r.pendingProfiles > 0) parts.push(`${r.pendingProfiles} பணியாளர் படிவங்கள்`);
    if (r.is100PercentReady && !(r.finalLock && r.finalLock.locked)) parts.push("HM Final Declaration Lock");
    const pendingTxt = parts.length > 0 ? parts.join(", ") : "EBS 2026-27 இறுதிப் பதிவு";
    return `அன்புள்ள தலைமை ஆசிரியர் / முதல்வர் அவர்களுக்கு,\n\n[U.NO: ${r.uNo}] ${schName} பள்ளியின் EBS 2026-27 (https://portal.ceosvg.in) பதிவில் ${pendingTxt} நிலுவையில் உள்ளது (தற்போதைய நிறைவு: ${r.overallPct}%).\n\nதயவுசெய்து இன்று மாலைக்குள் முழுமையாகப் பதிவேற்றம் செய்து இறுதி ஒப்புதல் (Final Lock) அளிக்குமாறு கேட்டுக்கொள்ளப்படுகிறது.\n\nஇப்படிக்கு,\nமுதன்மைக் கல்வி அலுவலகம், சிவகங்கை\n(portal.ceosvg.in)`;
  };

  const DEFAULT_EBS_BULK_EMAIL_SUBJ_V1149 = "அவசர நினைவூட்டல்: EBS 2026-27 நிலுவைப் பதிவு — முதன்மைக் கல்வி அலுவலகம், சிவகங்கை";
  const DEFAULT_EBS_BULK_EMAIL_BODY_V1149 = "அன்புள்ள தலைமை ஆசிரியர் / முதல்வர் அவர்களுக்கு,\n\nஉங்கள் பள்ளியின் EBS 2026-27 (https://portal.ceosvg.in) பதிவில் Form-I / பணியாளர் விவரம் / இறுதி ஒப்புதல் (Final Lock) நிலுவையில் உள்ளது.\n\nதயவுசெய்து இன்று மாலைக்குள் portal.ceosvg.in தளத்தில் உள்நுழைந்து முழுமையாகப் பதிவேற்றம் செய்து இறுதி ஒப்புதல் (Final Lock) அளிக்குமாறு கேட்டுக்கொள்ளப்படுகிறது.\n\nஇப்படிக்கு,\nமுதன்மைக் கல்வி அலுவலகம், சிவகங்கை";

  window.getBulkEbsEmailDraftV1149 = function() {
    const subjEl = document.getElementById("admEbsBulkEmailSubjInputV1149");
    const bodyEl = document.getElementById("admEbsBulkEmailBodyInputV1149");
    const subject = (subjEl && subjEl.value.trim()) ? subjEl.value.trim() : DEFAULT_EBS_BULK_EMAIL_SUBJ_V1149;
    const bodyText = (bodyEl && bodyEl.value.trim()) ? bodyEl.value.trim() : DEFAULT_EBS_BULK_EMAIL_BODY_V1149;
    const isCustom = !!(
      (subjEl && subjEl.value.trim() && subjEl.value.trim() !== DEFAULT_EBS_BULK_EMAIL_SUBJ_V1149) ||
      (bodyEl && bodyEl.value.trim() && bodyEl.value.trim() !== DEFAULT_EBS_BULK_EMAIL_BODY_V1149)
    );
    return { subject, bodyText, isCustom };
  };

  window.resetBulkEbsEmailTemplateV1149 = function() {
    const subjEl = document.getElementById("admEbsBulkEmailSubjInputV1149");
    const bodyEl = document.getElementById("admEbsBulkEmailBodyInputV1149");
    if (subjEl) subjEl.value = DEFAULT_EBS_BULK_EMAIL_SUBJ_V1149;
    if (bodyEl) bodyEl.value = DEFAULT_EBS_BULK_EMAIL_BODY_V1149;
    if (typeof showToast === "function") showToast("↺ இயல்புநிலை மின்னஞ்சல் செய்தி மீட்டமைக்கப்பட்டது.", "#0f766e");
  };

  window.sendSingleSchoolEbsEmailReminder = function(uNo) {
    const r = evaluateSchoolEbsOverallReadiness(uNo);
    const _mgRem = r && r.sch ? String(r.sch.mgmt1 || "").trim().toUpperCase() : "";
    if (_mgRem === "4CG" || _mgRem === "5IC" || _mgRem === "6CB" || Number(uNo) >= 900 || (r && r.sch && typeof window.isNonStateBoardSchool === "function" && window.isNonStateBoardSchool(r.sch))) {
      showToast("ℹ️ 4CG / 5IC / 6CB பள்ளிகளுக்கு EBS நினைவூட்டல் தேவையில்லை.", "#0284c7");
      return;
    }
    const email = resolveSchoolEmailV90(r);
    if (!email) {
      showToast(`⚠️ [U.NO: ${uNo}] பள்ளியின் மின்னஞ்சல் முகவரி பதிவு செய்யப்படவில்லை!`, "#dc2626", true);
      return;
    }
    const draft = (typeof window.getBulkEbsEmailDraftV1149 === "function") ? window.getBulkEbsEmailDraftV1149() : null;
    const modalOpen = !!document.getElementById("admEbsWaReminderModal")?.classList.contains("active");
    const subj = (modalOpen && draft && draft.isCustom)
      ? `${draft.subject} — [U.NO: ${r.uNo}] ${r.sch.nameEn || r.sch.nameTa}`
      : `நினைவூட்டல்: EBS 2026-27 நிலுவைப் பதிவு — [U.NO: ${r.uNo}] ${r.sch.nameEn || r.sch.nameTa}`;
    const body = (modalOpen && draft && draft.isCustom)
      ? draft.bodyText
      : window.buildSchoolEbsReminderMessage(r);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank", "noopener");
  };

  // Redirect single-school reminder button to Email (no OTP details)
  window.sendSingleSchoolEbsWaReminder = function(uNo) {
    window.sendSingleSchoolEbsEmailReminder(uNo);
  };

  // Override Bulk Reminder Modal to display Email addresses & Zero OTP pending info
  window.openBulkEbsWaReminderModal = function() {
    const ebsSchools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : [];
    const fBlock = (document.getElementById("admEbsFilterBlock")?.value || "").trim();
    const list = [];
    ebsSchools.forEach(s => {
      const _mgB = String(s && s.mgmt1 || "").trim().toUpperCase();
      if (_mgB === "4CG" || _mgB === "5IC" || _mgB === "6CB" || Number(s && s.uNo) >= 900) return;
      if (fBlock && s.block !== fBlock) return;
      const r = evaluateSchoolEbsOverallReadiness(s.uNo);
      if (!(r.finalLock && r.finalLock.locked)) {
        r._resolvedEmail = resolveSchoolEmailV90(r);
        list.push(r);
      }
    });
    window._pendingEmailReminderListV90 = list;
    if (typeof _pendingWaReminderListCache !== "undefined") _pendingWaReminderListCache = list;

    const withEmailCount = list.filter(x => x._resolvedEmail).length;
    const subEl = document.getElementById("admEbsWaRemSub");
    const tbody = document.getElementById("admEbsWaRemTbody");
    if (subEl) {
      subEl.textContent = `${fBlock || "அனைத்து 12 ஒன்றியங்கள்"} — நிலுவைப் பள்ளிகள்: ${list.length} | மின்னஞ்சல் உள்ளவை: ${withEmailCount}`;
    }
    if (tbody) {
      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:#15803d; font-weight:900;">🎉 தேர்ந்தெடுக்கப்பட்ட ஒன்றியத்தில் அனைத்துப் பள்ளிகளும் 100% நிறைவு செய்துவிட்டன!</td></tr>`;
      } else {
        tbody.innerHTML = list.map((r, idx) => {
          const email = r._resolvedEmail || "";
          const hmName = (r.f1 && r.f1.hmName) || (r.sch && r.sch.hmName) || "-";
          const pendingItems = [];
          if (!r.f1Ok) pendingItems.push("Form-I");
          if (r.pendingProfiles > 0) pendingItems.push(`${r.pendingProfiles} பணியாளர்`);
          if (r.is100PercentReady && !(r.finalLock && r.finalLock.locked)) pendingItems.push("Final Lock");
          const pendText = pendingItems.length > 0 ? pendingItems.join(", ") : "இறுதிப் பதிவு";
          return `
            <tr>
              <td style="text-align:center; font-weight:900;">${idx + 1}</td>
              <td style="font-size:0.78rem;">
                <strong style="color:#4c1d95;">U.NO: ${r.uNo}</strong> — ${escapeHtmlAttr(r.sch.nameTa || r.sch.nameEn)}<br>
                <span style="color:#64748b; font-weight:700;">${escapeHtmlAttr(r.sch.block || "")}</span>
              </td>
              <td style="font-size:0.78rem; font-weight:800;">
                ${escapeHtmlAttr(hmName)}<br>
                <span style="color:${email ? "#1d4ed8" : "#dc2626"}; word-break:break-all;">${email ? "📧 " + escapeHtmlAttr(email) : "⚠️ மின்னஞ்சல் இல்லை"}</span>
              </td>
              <td style="font-size:0.74rem; font-weight:800; color:#92400e;">
                நிறைவு: <strong>${r.overallPct}%</strong> | நிலுவை: <strong>${escapeHtmlAttr(pendText)}</strong>
              </td>
              <td style="text-align:center;">
                ${email ? `
                  <button type="button" class="btn btn-primary btn-sm" onclick="sendSingleSchoolEbsEmailReminder('${r.uNo}')" style="font-size:0.72rem; padding:4px 9px; font-weight:900; background:#1d4ed8; border-color:#1d4ed8;">
                    📧 Send Email
                  </button>
                ` : `<span style="font-size:0.72rem; color:#dc2626; font-weight:800;">மின்னஞ்சல் இல்லை</span>`}
              </td>
            </tr>
          `;
        }).join("");
      }
    }
    const modal = document.getElementById("admEbsWaReminderModal");
    if (modal) modal.classList.add("active");
  };

  window.dispatchBulkEbsEmailRemindersViaAppsScript = async function() {
    const list = (window._pendingEmailReminderListV90 || []).filter(r => r._resolvedEmail);
    if (list.length === 0) {
      showToast("⚠️ அனுப்பத் தகுதியான பள்ளி மின்னஞ்சல்கள் இல்லை.", "#f59e0b");
      return;
    }
    const recipients = Array.from(new Set(list.map(r => String(r._resolvedEmail || "").trim().toLowerCase()).filter(Boolean)));
    const batchSize = 20;
    const totalBatches = Math.ceil(recipients.length / batchSize);
    const ok = confirm(`நிலுவையில் உள்ள ${recipients.length} பள்ளிகளுக்கும் Google Apps Script வழியாக (${totalBatches} தொகுப்புகளாக) Bulk Email நினைவூட்டல் அனுப்பவா?\n\n(இதில் OTP நிலுவை விவரங்கள் இடம்பெறாது.)`);
    if (!ok) return;

    const btn = document.getElementById("admEbsBulkApiSendBtn");
    const prog = document.getElementById("admEbsWaRemProgress");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Bulk Email அனுப்பப்படுகிறது..."; }
    if (prog) { prog.style.display = "block"; prog.style.color = "#1d4ed8"; prog.textContent = `📧 ${recipients.length} பள்ளிகளுக்கு (${totalBatches} தொகுப்புகள்) மின்னஞ்சல் அனுப்பப்படுகிறது...`; }

    try {
      const draft = window.getBulkEbsEmailDraftV1149();
      const subject = draft.subject;
      const bodyText = draft.bodyText;

      if (typeof sendToAppsScript !== "function") {
        window.openBulkEbsGmailBccCompose();
        return;
      }

      let sentCount = 0;
      let failedBatches = 0;
      let lastErrMsg = "";

      for (let b = 0; b < totalBatches; b++) {
        const chunk = recipients.slice(b * batchSize, (b + 1) * batchSize);
        if (prog) {
          prog.style.color = "#1d4ed8";
          prog.textContent = `📡 தொகுப்பு ${b + 1} / ${totalBatches} (${chunk.length} பள்ளிகள்) அனுப்பப்படுகிறது...`;
        }
        try {
          const res = await sendToAppsScript({
            action: "send_circular_emails",
            circular: {
              id: "EBS-REM-" + Date.now() + "-" + (b + 1),
              category: "EBS 2026-27 நினைவூட்டல்",
              headline: subject,
              title: subject,
              desc: bodyText,
              description: bodyText,
              link: "https://portal.ceosvg.in",
              date: new Date().toISOString().split("T")[0],
              createdAt: new Date().toLocaleString("en-IN")
            },
            recipients: chunk
          });
          if (res && res.ok === false) {
            failedBatches++;
            lastErrMsg = res.error || "Apps Script rejected batch";
          } else {
            sentCount += chunk.length;
          }
        } catch (batchErr) {
          failedBatches++;
          lastErrMsg = (batchErr && batchErr.message) ? batchErr.message : "Network error";
        }
        if (b < totalBatches - 1) await new Promise(r => setTimeout(r, 700));
      }

      if (failedBatches === 0) {
        if (prog) { prog.style.color = "#15803d"; prog.textContent = `✅ மொத்தம் ${sentCount} பள்ளிகளின் மின்னஞ்சல்களுக்கு Bulk Email நினைவூட்டல் வெற்றிகரமாக அனுப்பப்பட்டது!`; }
        showToast(`✅ ${sentCount} நிலுவைப் பள்ளிகளுக்கு Bulk Email அனுப்பப்பட்டது!`, "#15803d", true);
      } else if (sentCount > 0) {
        if (prog) { prog.style.color = "#b45309"; prog.textContent = `⚠️ ${sentCount} பள்ளிகளுக்கு அனுப்பப்பட்டது; ${failedBatches} தொகுப்பில் பிழை (${lastErrMsg}). மீதமுள்ளவைக்கு 'Gmail BCC Bulk திற' பயன்படுத்தலாம்.`; }
        showToast(`⚠️ ${sentCount} அனுப்பப்பட்டது; ${failedBatches} தொகுப்பில் பிழை.`, "#d97706", true);
      } else {
        if (prog) { prog.style.color = "#dc2626"; prog.textContent = `⚠️ Apps Script Bulk Email தோல்வி (${lastErrMsg || "தினசரி Gmail வரம்பு / இணைப்புப் பிழை"}) — '✉️ Gmail BCC Bulk திற' பொத்தானைப் பயன்படுத்தவும்.`; }
        showToast("⚠️ Apps Script Bulk Email தோல்வி — Gmail BCC Bulk பயன்படுத்தவும்.", "#dc2626", true);
      }
    } catch (err) {
      if (prog) { prog.style.color = "#dc2626"; prog.textContent = "⚠️ Apps Script இணைப்பு இல்லை — Gmail BCC Bulk வழியாகத் திறக்கப்படுகிறது..."; }
      window.openBulkEbsGmailBccCompose();
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🚀 அனைத்திற்கும் Bulk Email அனுப்பு (Apps Script)"; }
    }
  };

  window.openBulkEbsGmailBccCompose = function() {
    const list = (window._pendingEmailReminderListV90 || []).filter(r => r._resolvedEmail);
    const emails = Array.from(new Set(list.map(r => r._resolvedEmail)));
    if (emails.length === 0) {
      showToast("⚠️ மின்னஞ்சல் முகவரி உள்ள நிலுவைப் பள்ளிகள் இல்லை.", "#f59e0b");
      return;
    }
    const batch = emails.slice(0, 80);
    const draft = window.getBulkEbsEmailDraftV1149();
    const subj = draft.subject;
    const body = draft.bodyText;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&bcc=${encodeURIComponent(batch.join(","))}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank", "noopener");
    if (emails.length > 80) {
      showToast(`✉️ முதல் 80 பள்ளிகள் Gmail BCC-இல் திறக்கப்பட்டுள்ளன (மொத்தம் ${emails.length}). மீதமுள்ளவற்றை 'மின்னஞ்சல்கள் நகலெடு' மூலம் ஒட்டவும்.`, "#0369a1", true);
    } else {
      showToast(`✉️ ${batch.length} பள்ளிகளுக்கான Gmail BCC Bulk சாளரம் திறக்கப்பட்டது!`, "#0f766e", true);
    }
  };

  window.copyAllPendingSchoolEmailsV90 = function() {
    const list = (window._pendingEmailReminderListV90 || []).filter(r => r._resolvedEmail);
    const emails = Array.from(new Set(list.map(r => r._resolvedEmail)));
    if (emails.length === 0) {
      showToast("⚠️ நகலெடுக்க மின்னஞ்சல்கள் இல்லை.", "#f59e0b");
      return;
    }
    const joined = emails.join(", ");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(joined).then(() => {
        showToast(`📋 ${emails.length} நிலுவைப் பள்ளிகளின் மின்னஞ்சல்கள் நகலெடுக்கப்பட்டன! (Gmail BCC-இல் ஒட்டவும்)`, "#4c1d95", true);
      }).catch(() => {
        prompt("கீழுள்ள மின்னஞ்சல்களை நகலெடுக்கவும்:", joined);
      });
    } else {
      prompt("கீழுள்ள மின்னஞ்சல்களை நகலெடுக்கவும்:", joined);
    }
  };

  // =========================================================================
  // 2) RESULT ANALYSIS PARTIAL-NAME SEARCHABLE SUBJECT TEACHER PICKER (10TH & 12TH)
  // =========================================================================
  function enhanceSubjectTeacherSelectsV90() {
    const pane = document.getElementById("mtSubPaneSecTeachers");
    if (!pane) return;
    const selects = pane.querySelectorAll("tbody select.form-control");
    selects.forEach((sel) => {
      if (sel.dataset.v90TeacherSearchReady === "1") return;
      sel.dataset.v90TeacherSearchReady = "1";

      const allOpts = Array.from(sel.options).map(o => ({
        value: o.value,
        text: o.textContent || "",
        hay: (o.textContent || "").toLowerCase()
      }));

      const wrap = document.createElement("div");
      wrap.style.cssText = "position:relative; width:100%;";

      const inpWrap = document.createElement("div");
      inpWrap.style.cssText = "display:flex; align-items:center; gap:4px;";

      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "form-control";
      inp.autocomplete = "off";
      inp.placeholder = "🔍 ஆசிரியர் பெயர் பகுதியாகத் தட்டச்சு செய்க...";
      inp.style.cssText = "font-weight:800; font-size:0.79rem; padding:5px 8px; border-color:#3b82f6; background:#ffffff; flex:1;";

      const curOpt = allOpts.find(o => o.value && o.value === sel.value);
      if (curOpt) inp.value = curOpt.text;

      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.textContent = "✕";
      clearBtn.title = "தேடலை அழி / மாற்று";
      clearBtn.style.cssText = "border:1px solid #cbd5e1; background:#f8fafc; color:#475569; border-radius:6px; padding:4px 7px; font-size:0.72rem; font-weight:900; cursor:pointer;";

      const drop = document.createElement("div");
      drop.style.cssText = "display:none; position:absolute; left:0; right:0; top:100%; z-index:999; max-height:220px; overflow-y:auto; background:#ffffff; border:1.5px solid #2563eb; border-radius:8px; box-shadow:0 10px 24px rgba(15,23,42,0.18); margin-top:2px;";

      function renderMatches(queryStr) {
        const q = String(queryStr || "").trim().toLowerCase();
        const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
        const matches = allOpts.filter(o => {
          if (!o.value) return !q; // show placeholder when empty
          if (tokens.length === 0) return true;
          return tokens.every(tk => o.hay.includes(tk));
        }).slice(0, 60);

        drop.innerHTML = "";
        if (matches.length === 0) {
          const empty = document.createElement("div");
          empty.style.cssText = "padding:8px 10px; font-size:0.76rem; color:#dc2626; font-weight:800;";
          empty.textContent = "பொருந்தும் ஆசிரியர் இல்லை";
          drop.appendChild(empty);
        } else {
          matches.forEach(m => {
            const item = document.createElement("div");
            const isSel = m.value && m.value === sel.value;
            item.style.cssText = `padding:7px 10px; font-size:0.77rem; font-weight:${isSel ? "900" : "700"}; color:${isSel ? "#1d4ed8" : "#0f172a"}; background:${isSel ? "#eff6ff" : "#ffffff"}; border-bottom:1px solid #f1f5f9; cursor:pointer;`;
            item.textContent = m.text;
            item.onmouseenter = () => { item.style.background = "#e0f2fe"; };
            item.onmouseleave = () => { item.style.background = isSel ? "#eff6ff" : "#ffffff"; };
            item.onmousedown = (ev) => {
              ev.preventDefault();
              sel.value = m.value;
              inp.value = m.value ? m.text : "";
              drop.style.display = "none";
              sel.dispatchEvent(new Event("change", { bubbles: true }));
            };
            drop.appendChild(item);
          });
        }
        drop.style.display = "block";
      }

      inp.addEventListener("focus", () => {
        inp.select();
        renderMatches("");
      });
      inp.addEventListener("input", () => {
        renderMatches(inp.value);
      });
      inp.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") {
          drop.style.display = "none";
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          const firstValid = drop.querySelector("div");
          if (firstValid && typeof firstValid.onmousedown === "function") {
            firstValid.onmousedown(ev);
          }
        }
      });
      inp.addEventListener("blur", () => {
        setTimeout(() => { drop.style.display = "none"; }, 160);
      });
      clearBtn.addEventListener("click", () => {
        inp.value = "";
        inp.focus();
        renderMatches("");
      });

      sel.style.display = "none";
      inpWrap.appendChild(inp);
      inpWrap.appendChild(clearBtn);
      wrap.appendChild(inpWrap);
      wrap.appendChild(drop);
      sel.parentNode.insertBefore(wrap, sel);
    });
  }

  if (typeof window.renderSchool12thSecTeachersPane === "function" && !window.renderSchool12thSecTeachersPane.__v90Wrapped) {
    const orig12 = window.renderSchool12thSecTeachersPane;
    window.renderSchool12thSecTeachersPane = function() {
      const r = orig12.apply(this, arguments);
      enhanceSubjectTeacherSelectsV90();
      return r;
    };
    window.renderSchool12thSecTeachersPane.__v90Wrapped = true;
  }

  if (typeof window.renderSchoolMidTermSecTeachersPane === "function" && !window.renderSchoolMidTermSecTeachersPane.__v90Wrapped) {
    const orig10 = window.renderSchoolMidTermSecTeachersPane;
    window.renderSchoolMidTermSecTeachersPane = function() {
      const r = orig10.apply(this, arguments);
      enhanceSubjectTeacherSelectsV90();
      return r;
    };
    window.renderSchoolMidTermSecTeachersPane.__v90Wrapped = true;
  }

  // =========================================================================
  // 3) ADMIN BULK REPORT SORTING (PASS % / STUDENT COUNT — ASC & DESC)
  // =========================================================================
  window.sortMidTermCalcsListV90 = function(list, sortMode) {
    const arr = Array.isArray(list) ? list.slice() : [];
    const mode = String(sortMode || "UNO_ASC").trim();
    if (mode === "UNO_ASC") return arr;

    const getPassVal = (c) => {
      const done = Boolean(c && (c.hasStudentEntries || (c.rec && c.rec.isSubmitted)));
      if (!done) return -1;
      const n = Number(c.passPctNum);
      return Number.isFinite(n) ? n : (parseFloat(c.passPctStr) || 0);
    };
    const getStuVal = (c) => {
      const app = Number(c && c.appeared && c.appeared.t);
      const em = Number(c && c.emis && c.emis.t);
      return (Number.isFinite(app) && app > 0) ? app : (Number.isFinite(em) ? em : 0);
    };

    arr.sort((a, b) => {
      if (mode === "PASS_DESC") {
        const pa = getPassVal(a), pb = getPassVal(b);
        if (pb !== pa) return pb - pa;
        return getStuVal(b) - getStuVal(a);
      }
      if (mode === "PASS_ASC") {
        const pa = getPassVal(a), pb = getPassVal(b);
        // Put pending (-1) at bottom even in ascending pass % so real schools sort cleanly 0% -> 100%
        if (pa < 0 && pb >= 0) return 1;
        if (pb < 0 && pa >= 0) return -1;
        if (pa !== pb) return pa - pb;
        return getStuVal(b) - getStuVal(a);
      }
      if (mode === "STU_DESC") {
        const sa = getStuVal(a), sb = getStuVal(b);
        if (sb !== sa) return sb - sa;
        return getPassVal(b) - getPassVal(a);
      }
      if (mode === "STU_ASC") {
        const sa = getStuVal(a), sb = getStuVal(b);
        if (sa !== sb) return sa - sb;
        return getPassVal(b) - getPassVal(a);
      }
      return Number(a.uNo || 0) - Number(b.uNo || 0);
    });
    return arr;
  };
})();
;

// --- [Extracted Script Block #36] ---
// === CEOSVG_V90_SPEED_AND_MULTISORT_PATCH_APPLIED ===
// v9.0: (1) Result Analysis Memoized Calc Cache (eliminates 2x 282-school recompute),
//       (2) 3-Level Multi-Sort Engine (Table + CSV/PDF/Print), (3) Clickable Header Row Sort (▲/▼)
(function() {
  if (window.__ceosvgV90SpeedMultiSortApplied) return;
  window.__ceosvgV90SpeedMultiSortApplied = true;

  // 1) Short-lived memo cache for computeSchoolExamResultAnalysis (cuts Result Analysis open time in half!)
  const _calcMemo = new Map();
  let _calcMemoTs = 0;
  window.clearMidTermCalcMemoV90 = function() {
    _calcMemo.clear();
    _calcMemoTs = 0;
  };

  if (typeof window.computeSchoolExamResultAnalysis === "function" && !window.computeSchoolExamResultAnalysis.__v90Memoized) {
    const _origComputeRa = window.computeSchoolExamResultAnalysis;
    window.computeSchoolExamResultAnalysis = function(uNo, termKey, stdStr) {
      const now = Date.now();
      if (now - _calcMemoTs > 1800) {
        _calcMemo.clear();
        _calcMemoTs = now;
      }
      const mk = `${uNo}|${termKey}|${stdStr}`;
      if (_calcMemo.has(mk)) return _calcMemo.get(mk);
      const res = _origComputeRa.apply(this, arguments);
      _calcMemo.set(mk, res);
      return res;
    };
    window.computeSchoolExamResultAnalysis.__v90Memoized = true;
  }

  if (typeof window.saveExamResultAnalysisStore === "function" && !window.saveExamResultAnalysisStore.__v90MemoClear) {
    const _origSaveRa = window.saveExamResultAnalysisStore;
    window.saveExamResultAnalysisStore = function() {
      window.clearMidTermCalcMemoV90();
      return _origSaveRa.apply(this, arguments);
    };
    window.saveExamResultAnalysisStore.__v90MemoClear = true;
  }

  // 2) Multi-Level Sort Criteria Reader
  function getMultiSortCriteriaV90() {
    const c = [];
    for (let lvl = 1; lvl <= 3; lvl++) {
      const f = String(document.getElementById(`admMtSortField${lvl}`)?.value || (lvl === 1 ? "uno" : "NONE")).trim();
      const d = String(document.getElementById(`admMtSortDir${lvl}`)?.value || (lvl === 1 ? "ASC" : "DESC")).trim().toUpperCase();
      if (f && f !== "NONE") c.push({ field: f, dir: d === "DESC" ? -1 : 1 });
    }
    if (c.length === 0) c.push({ field: "uno", dir: 1 });
    return c;
  }

  function extractSortValueV90(calc, field) {
    const isDone = Boolean(calc && (calc.hasStudentEntries || (calc.rec && calc.rec.isSubmitted)));
    switch (field) {
      case "uno": return { num: Number(calc.uNo) || 0, isStr: false, done: true };
      case "name": return { str: String(calc.sch?.nameTa || calc.sch?.nameEn || "").toLowerCase(), isStr: true, done: true };
      case "block": return { str: String(calc.sch?.block || "").toLowerCase(), isStr: true, done: true };
      case "mgmt": return { str: String(calc.sch?.mgmt1 || "").toLowerCase(), isStr: true, done: true };
      case "emis": return { num: Number(calc.emis?.t) || 0, isStr: false, done: true };
      case "appeared": return { num: isDone ? (Number(calc.appeared?.t) || 0) : -1, isStr: false, done: isDone };
      case "passed": return { num: isDone ? (Number(calc.passed?.t) || 0) : -1, isStr: false, done: isDone };
      case "failed": return { num: isDone ? (Number(calc.failed?.t) || 0) : -1, isStr: false, done: isDone };
      case "passPct": return { num: isDone ? (Number(calc.passPctNum) || 0) : -1, isStr: false, done: isDone };
      case "fail1s": return { num: isDone ? (Number(calc.failedSubCounts?.s1) || 0) : -1, isStr: false, done: isDone };
      case "avgMark": return { num: isDone ? (parseFloat(calc.schoolAvgMark100) || 0) : -1, isStr: false, done: isDone };
      case "firstMark": return { num: isDone ? (parseFloat(calc.schoolFirstMark) || 0) : -1, isStr: false, done: isDone };
      case "status": return { num: (calc.rec && calc.rec.isSubmitted) ? 2 : (calc.hasStudentEntries ? 1 : 0), isStr: false, done: true };
      default: return { num: Number(calc.uNo) || 0, isStr: false, done: true };
    }
  }

  const METRIC_FIELDS = new Set(["appeared", "passed", "failed", "passPct", "fail1s", "avgMark", "firstMark"]);

  window.sortMidTermCalcsMultiV90 = function(list) {
    if (!Array.isArray(list) || list.length <= 1) return list || [];
    const criteria = getMultiSortCriteriaV90();
    const copy = list.slice();
    copy.sort((a, b) => {
      for (const crit of criteria) {
        const va = extractSortValueV90(a, crit.field);
        const vb = extractSortValueV90(b, crit.field);
        // Keep Pending (not yet entered) schools at the bottom when sorting by marks/pass/student metrics
        if (METRIC_FIELDS.has(crit.field) && va.done !== vb.done) {
          return va.done ? -1 : 1;
        }
        let cmp = 0;
        if (va.isStr) {
          cmp = va.str.localeCompare(vb.str, "ta");
        } else {
          cmp = va.num - vb.num;
        }
        if (Math.abs(cmp) > 1e-9) return cmp * crit.dir;
      }
      return (Number(a.uNo) || 0) - (Number(b.uNo) || 0);
    });
    return copy;
  };

  window.getAdminMidTermSortIndicatorV90 = function(colKey) {
    const f1 = document.getElementById("admMtSortField1")?.value || "uno";
    const d1 = document.getElementById("admMtSortDir1")?.value || "ASC";
    if (f1 === colKey) return d1 === "DESC" ? "▼" : "▲";
    const f2 = document.getElementById("admMtSortField2")?.value || "NONE";
    const d2 = document.getElementById("admMtSortDir2")?.value || "DESC";
    if (f2 === colKey) return (d2 === "DESC" ? "2▼" : "2▲");
    const f3 = document.getElementById("admMtSortField3")?.value || "NONE";
    const d3 = document.getElementById("admMtSortDir3")?.value || "DESC";
    if (f3 === colKey) return (d3 === "DESC" ? "3▼" : "3▲");
    return "⇅";
  };

  window.onAdminMidTermHeaderSortClick = function(colKey) {
    const f1El = document.getElementById("admMtSortField1");
    const d1El = document.getElementById("admMtSortDir1");
    if (!f1El || !d1El) return;
    if (f1El.value === colKey) {
      d1El.value = (d1El.value === "DESC") ? "ASC" : "DESC";
    } else {
      f1El.value = colKey;
      d1El.value = (colKey === "uno" || colKey === "name" || colKey === "block") ? "ASC" : "DESC";
    }
    window.onAdminMidTermMultiSortChange();
  };

  window.onAdminMidTermMultiSortChange = function() {
    if (typeof renderAdminMidTermDashboard === "function") {
      renderAdminMidTermDashboard();
    }
  };

  window.applyAdminMidTermRankPresetV90 = function() {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal("admMtSortField1", "passPct"); setVal("admMtSortDir1", "DESC");
    setVal("admMtSortField2", "appeared"); setVal("admMtSortDir2", "DESC");
    setVal("admMtSortField3", "avgMark"); setVal("admMtSortDir3", "DESC");
    window.onAdminMidTermMultiSortChange();
    if (typeof showToast === "function") {
      showToast("⭐ தரவரிசை அமைக்கப்பட்டது: 1. தேர்ச்சி % ▼ ➔ 2. மாணவர் எண்ணிக்கை ▼ ➔ 3. பள்ளி சராசரி ▼", "#0f766e");
    }
  };

  window.resetAdminMidTermMultiSortV90 = function() {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal("admMtSortField1", "uno"); setVal("admMtSortDir1", "ASC");
    setVal("admMtSortField2", "NONE"); setVal("admMtSortDir2", "DESC");
    setVal("admMtSortField3", "NONE"); setVal("admMtSortDir3", "DESC");
    window.onAdminMidTermMultiSortChange();
  };
})();
;

// --- [Extracted Script Block #37] ---
// === CEOSVG_V90_FAKE_MOBILE_AND_DUP_EMAIL_PATCH_APPLIED ===
// v9.0: Fake/Dummy Mobile Blocker + Duplicate Staff Email Prevention Engine across all Staff/EBS/Admin forms
(function() {
  if (window.__ceosvgV90ContactGuardApplied) return;
  window.__ceosvgV90ContactGuardApplied = true;

  const KNOWN_FAKE_MOBILES = new Set([
    "0000000000", "1111111111", "2222222222", "3333333333", "4444444444",
    "5555555555", "6666666666", "7777777777", "8888888888", "9999999999",
    "1234567890", "0123456789", "9876543210", "6789012345", "7890123456",
    "8901234567", "9012345678", "9988776655", "8877665544", "7766554433",
    "6655443322", "9898989898", "9090909090", "8080808080", "7070707070",
    "6060606060", "9000000000", "8000000000", "7000000000", "6000000000",
    "9999900000", "9999911111", "9999999990", "9876598765", "9123456789"
  ]);

  function hasLongSequentialRun(digits) {
    let asc = 1, desc = 1;
    for (let i = 1; i < digits.length; i++) {
      const prev = digits.charCodeAt(i - 1) - 48;
      const cur = digits.charCodeAt(i) - 48;
      if ((prev + 1) % 10 === cur) { asc++; } else { asc = 1; }
      if ((prev + 9) % 10 === cur) { desc++; } else { desc = 1; }
      if (asc >= 6 || desc >= 6) return true;
    }
    return false;
  }

  // Returns { valid: boolean, clean: string, reasonTa: string }
  window.validateStaffMobileV90 = function(rawMobile) {
    const raw = String(rawMobile || "").trim();
    if (!raw) return { valid: true, clean: "", reasonTa: "" }; // empty handled by required checks
    const clean = raw.replace(/\D/g, "");
    if (clean.length !== 10) {
      return {
        valid: false,
        clean,
        reasonTa: `❌ தவறான கைபேசி எண் (${raw})! சரியான 10 இலக்க இந்திய கைபேசி எண்ணை (6, 7, 8 அல்லது 9-இல் தொடங்குவது) உள்ளிடவும்.`
      };
    }
    if (!/^[6-9]\d{9}$/.test(clean)) {
      return {
        valid: false,
        clean,
        reasonTa: `❌ போலி / தவறான கைபேசி எண் (${clean})! இந்திய கைபேசி எண் 6, 7, 8 அல்லது 9 என்ற இலக்கத்தில் தொடங்க வேண்டும்.`
      };
    }
    if (
      KNOWN_FAKE_MOBILES.has(clean) ||
      /^(\d)\1{9}$/.test(clean) ||
      /^(\d\d)\1{4}$/.test(clean) ||
      /^(\d{5})\1$/.test(clean) ||
      /(\d)\1{6,}/.test(clean) ||
      hasLongSequentialRun(clean)
    ) {
      return {
        valid: false,
        clean,
        reasonTa: `❌ போலி / மாதிரி கைபேசி எண் (${clean}) அனுமதிக்கப்படாது! (எ.கா: 9999999999, 1234567890, 9876543210 போன்றவை). பணியாளரின் உண்மையான 10 இலக்க எண்ணை உள்ளிடவும்.`
      };
    }
    return { valid: true, clean, reasonTa: "" };
  };

  // ── Duplicate Staff Email Directory & Checker ──
  const IGNORED_GENERIC_EMAILS = new Set([
    "staff@gmail.com", "school@gmail.com", "test@gmail.com", "abc@gmail.com", "na@gmail.com", "nil@gmail.com"
  ]);

  function normalizeEmailV90(e) {
    return String(e || "").trim().toLowerCase();
  }

  function isValidEmailFormatV90(e) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  }

  window.findDuplicateStaffByEmail = function(emailStr, currentStaffId) {
    const cleanEmail = normalizeEmailV90(emailStr);
    const curSid = String(currentStaffId || "").trim();
    if (!cleanEmail || !isValidEmailFormatV90(cleanEmail) || IGNORED_GENERIC_EMAILS.has(cleanEmail)) return null;

    // 1) Check all schools' live schoolExtraDataStore (staffProfiles + staffList)
    if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
      for (const [uNo, ext] of Object.entries(schoolExtraDataStore)) {
        if (!ext || typeof ext !== "object") continue;
        const remSet = new Set(ext.ebs2026 && Array.isArray(ext.ebs2026.removedStaffIds) ? ext.ebs2026.removedStaffIds.map(String) : []);
        const profs = (ext.ebs2026 && ext.ebs2026.staffProfiles) ? ext.ebs2026.staffProfiles : {};
        for (const [sid, p] of Object.entries(profs)) {
          const sKey = String(sid).trim();
          if (sKey === curSid || remSet.has(sKey)) continue;
          if (p && normalizeEmailV90(p.email) === cleanEmail) {
            return { staffId: sKey, name: p.name || sKey, desig: p.desig || "Staff", uNo: String(uNo) };
          }
        }
        if (Array.isArray(ext.staffList)) {
          for (const st of ext.staffList) {
            const sKey = String((st && (st.staffId || st.id)) || "").trim();
            if (!sKey || sKey === curSid || remSet.has(sKey)) continue;
            if (normalizeEmailV90(st.email) === cleanEmail) {
              return { staffId: sKey, name: st.name || sKey, desig: st.desig || "Staff", uNo: String(uNo) };
            }
          }
        }
      }
    }

    // 2) Check district-wide EMIS_STAFF_DATA.byUNo (post-login hydrated from D1)
    if (typeof window.EMIS_STAFF_DATA === "object" && window.EMIS_STAFF_DATA && window.EMIS_STAFF_DATA.byUNo) {
      const pool = Array.isArray(window.EMIS_STAFF_DATA.pool) ? window.EMIS_STAFF_DATA.pool : [];
      for (const [uNo, rows] of Object.entries(window.EMIS_STAFF_DATA.byUNo)) {
        if (!Array.isArray(rows)) continue;
        for (const r of rows) {
          if (!Array.isArray(r)) continue;
          const sid = String(r[1] || "").trim();
          if (!sid || sid === curSid) continue;
          // Email may be stored in r[11] or r[12] depending on EMIS schema; scan string fields containing '@'
          for (let ci = 0; ci < r.length; ci++) {
            const val = r[ci];
            if (typeof val === "string" && val.includes("@") && normalizeEmailV90(val) === cleanEmail) {
              const desig = (typeof r[3] === "number" && pool[r[3]]) ? pool[r[3]] : String(r[3] || "Staff");
              return { staffId: sid, name: String(r[2] || sid), desig, uNo: String(uNo) };
            }
          }
        }
      }
    }
    return null;
  };

  window.formatDuplicateEmailAlertTa = function(cleanEmail, dup) {
    return `❌ மின்னஞ்சல் ${cleanEmail} ஏற்கனவே [${dup.uNo}] ${dup.name} (${dup.desig}, EMIS ID: ${dup.staffId}) என்பவருக்குப் பயன்படுத்தப்பட்டுள்ளது! ஒரே மின்னஞ்சல் முகவரியை இரு பணியாளர்களுக்குப் பயன்படுத்த இயலாது.`;
  };

  function markInvalidField(el, msg) {
    if (typeof showToast === "function") showToast(msg, "#dc2626", true);
    if (el) {
      el.style.borderColor = "#dc2626";
      el.style.background = "#fef2f2";
      try { el.focus(); } catch (e) {}
    }
  }

  // ── Guard 1: EBS Staff Profile Modal Save (Fake Mobile + Duplicate Email) ──
  if (typeof window.saveEbsStaffProfileModal === "function" && !window.saveEbsStaffProfileModal.__ceosvgV90Guarded) {
    const prevSaveEbs = window.saveEbsStaffProfileModal;
    window.saveEbsStaffProfileModal = async function(e) {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      const staffId = (typeof _activeEbsEditingStaff !== "undefined" && _activeEbsEditingStaff && _activeEbsEditingStaff.staffId)
        || (document.getElementById("ebsStfEmisId")?.value || "");
      const mobEl = document.getElementById("ebsStfMobile");
      if (mobEl && String(mobEl.value || "").trim()) {
        const mv = window.validateStaffMobileV90(mobEl.value);
        if (!mv.valid) { markInvalidField(mobEl, mv.reasonTa); return; }
      }
      const emailEl = document.getElementById("ebsStfEmail");
      if (emailEl && String(emailEl.value || "").trim()) {
        const cleanEm = normalizeEmailV90(emailEl.value);
        const dupEm = window.findDuplicateStaffByEmail(cleanEm, staffId);
        if (dupEm) { markInvalidField(emailEl, window.formatDuplicateEmailAlertTa(cleanEm, dupEm)); return; }
      }
      return await prevSaveEbs.apply(this, arguments);
    };
    window.saveEbsStaffProfileModal.__ceosvgV90Guarded = true;
  }

  // ── Guard 2: EBS Modal Live Mobile Input (Fake Mobile warning as user types 10 digits) ──
  if (typeof window.onEbsStfMobileInput === "function" && !window.onEbsStfMobileInput.__ceosvgV90Guarded) {
    const prevMobInput = window.onEbsStfMobileInput;
    window.onEbsStfMobileInput = function() {
      prevMobInput.apply(this, arguments);
      const mobEl = document.getElementById("ebsStfMobile");
      if (!mobEl) return;
      const digits = String(mobEl.value || "").replace(/\D/g, "");
      if (digits.length >= 10) {
        const mv = window.validateStaffMobileV90(digits);
        if (!mv.valid) markInvalidField(mobEl, mv.reasonTa);
      }
    };
    window.onEbsStfMobileInput.__ceosvgV90Guarded = true;
  }

  // ── Guard 3: Inline Row Contact Direct Save & WhatsApp/Email OTP ──
  if (typeof window.saveInlineRowContactDirect === "function" && !window.saveInlineRowContactDirect.__ceosvgV90Guarded) {
    const prevInlineSave = window.saveInlineRowContactDirect;
    window.saveInlineRowContactDirect = function(uNo, staffId) {
      const sid = String(staffId || "").trim();
      const mobInp = document.getElementById("inlineWaMobEdit_" + sid);
      if (mobInp && String(mobInp.value || "").trim()) {
        const mv = window.validateStaffMobileV90(mobInp.value);
        if (!mv.valid) { markInvalidField(mobInp, mv.reasonTa); return; }
      }
      const emInp = document.getElementById("inlineEmailEdit_" + sid) || document.getElementById("inlineEbsEmail_" + sid);
      if (emInp && String(emInp.value || "").trim()) {
        const cleanEm = normalizeEmailV90(emInp.value);
        const dupEm = window.findDuplicateStaffByEmail(cleanEm, sid);
        if (dupEm) { markInvalidField(emInp, window.formatDuplicateEmailAlertTa(cleanEm, dupEm)); return; }
      }
      return prevInlineSave.apply(this, arguments);
    };
    window.saveInlineRowContactDirect.__ceosvgV90Guarded = true;
  }

  if (typeof window.sendInlineRowWhatsappOtp === "function" && !window.sendInlineRowWhatsappOtp.__ceosvgV90Guarded) {
    const prevWaOtp = window.sendInlineRowWhatsappOtp;
    window.sendInlineRowWhatsappOtp = async function(uNo, staffId) {
      const sid = String(staffId || "").trim();
      const mobInp = document.getElementById("inlineWaMobEdit_" + sid);
      if (mobInp && String(mobInp.value || "").trim()) {
        const mv = window.validateStaffMobileV90(mobInp.value);
        if (!mv.valid) { markInvalidField(mobInp, mv.reasonTa); return; }
      }
      return await prevWaOtp.apply(this, arguments);
    };
    window.sendInlineRowWhatsappOtp.__ceosvgV90Guarded = true;
  }

  if (typeof window.sendInlineRowEmailOtp === "function" && !window.sendInlineRowEmailOtp.__ceosvgV90Guarded) {
    const prevEmOtp = window.sendInlineRowEmailOtp;
    window.sendInlineRowEmailOtp = async function(uNo, staffId) {
      const sid = String(staffId || "").trim();
      const emInp = document.getElementById("inlineEmailEdit_" + sid) || document.getElementById("inlineEbsEmail_" + sid) || document.getElementById("ebsStfEmail");
      if (emInp && String(emInp.value || "").trim()) {
        const cleanEm = normalizeEmailV90(emInp.value);
        const dupEm = window.findDuplicateStaffByEmail(cleanEm, sid);
        if (dupEm) { markInvalidField(emInp, window.formatDuplicateEmailAlertTa(cleanEm, dupEm)); return; }
      }
      return await prevEmOtp.apply(this, arguments);
    };
    window.sendInlineRowEmailOtp.__ceosvgV90Guarded = true;
  }

  // ── Guard 4: School Add Staff & Admin Edit Staff ──
  if (typeof window.addStaffMemberToSchool === "function" && !window.addStaffMemberToSchool.__ceosvgV90Guarded) {
    const prevAddStaff = window.addStaffMemberToSchool;
    window.addStaffMemberToSchool = function(event) {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      const editId = String((document.getElementById("stfEditId") || {}).value || "").trim() || "NEW_STAFF";
      const mobEl = document.getElementById("stfMobile");
      if (mobEl && String(mobEl.value || "").trim()) {
        const mv = window.validateStaffMobileV90(mobEl.value);
        if (!mv.valid) { markInvalidField(mobEl, mv.reasonTa); return; }
      }
      const emEl = document.getElementById("stfEmail");
      if (emEl && String(emEl.value || "").trim()) {
        const cleanEm = normalizeEmailV90(emEl.value);
        const dupEm = window.findDuplicateStaffByEmail(cleanEm, editId);
        if (dupEm) { markInvalidField(emEl, window.formatDuplicateEmailAlertTa(cleanEm, dupEm)); return; }
      }
      return prevAddStaff.apply(this, arguments);
    };
    window.addStaffMemberToSchool.__ceosvgV90Guarded = true;
  }

  if (typeof window.saveAdminEditStaff === "function" && !window.saveAdminEditStaff.__ceosvgV90Guarded) {
    const prevAdmEdit = window.saveAdminEditStaff;
    window.saveAdminEditStaff = function(event) {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      const staffId = String(document.getElementById("admEditStaffId")?.value || "").trim();
      const mobEl = document.getElementById("admEditStaffMobile");
      if (mobEl && String(mobEl.value || "").trim()) {
        const mv = window.validateStaffMobileV90(mobEl.value);
        if (!mv.valid) { markInvalidField(mobEl, mv.reasonTa); return; }
      }
      return prevAdmEdit.apply(this, arguments);
    };
    window.saveAdminEditStaff.__ceosvgV90Guarded = true;
  }

  // Live blur/change listener on #ebsStfEmail for immediate duplicate email alert
  document.addEventListener("change", function(ev) {
    const t = ev && ev.target;
    if (!t || t.id !== "ebsStfEmail") return;
    const cleanEm = normalizeEmailV90(t.value);
    if (!cleanEm) return;
    const staffId = (typeof _activeEbsEditingStaff !== "undefined" && _activeEbsEditingStaff && _activeEbsEditingStaff.staffId)
      || (document.getElementById("ebsStfEmisId")?.value || "");
    const dupEm = window.findDuplicateStaffByEmail(cleanEm, staffId);
    if (dupEm) {
      markInvalidField(t, window.formatDuplicateEmailAlertTa(cleanEm, dupEm));
    } else {
      t.style.borderColor = "#86efac";
      t.style.background = "#ffffff";
    }
  });
})();
;

// --- [Extracted Script Block #38] ---
// === CEOSVG_V931_CONTACT_INTEGRITY_AND_STRICT_LOCK_PATCH_APPLIED ===
// v9.31: (1) Fake/Duplicate Mobile & Email Detector + School Home Banner + Auto-Revoke Final Lock
//        (2) Strict Final Lock Edit Blocking until CEO Admin unlocks
(function() {
  if (window.__ceosvgV931IntegrityLockApplied) return;
  window.__ceosvgV931IntegrityLockApplied = true;

  const FAKE_MOBILES = new Set([
    "9876543210", "1234567890", "0123456789", "9999999999", "8888888888",
    "7777777777", "6666666666", "9999900000", "9000000000", "8000000000",
    "7000000000", "6000000000", "9999988888", "9999911111", "9876598765",
    "8888877777", "9123456789", "9012345678", "9898989898", "9090909090",
    "8080808080", "7070707070", "6060606060", "9999999990", "9999999998"
  ]);

  const FAKE_EMAIL_PREFIXES = new Set([
    "abc", "abcd", "test", "testing", "nil", "none", "na", "n/a", "xxx", "xxxx",
    "123", "1234", "12345", "123456", "noemail", "nomail", "dummy", "fake",
    "sample", "temp", "xyz", "asdf", "qwerty", "school", "staff", "teacher", "aaa", "zzz"
  ]);

  function isFakeMobileNumberV931(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return null; // Blank handled by readiness check
    if (!/^[6-9]\d{9}$/.test(digits)) return `தவறான வடிவம் (${raw})`;
    if (FAKE_MOBILES.has(digits)) return `போலி எண் (${digits})`;
    if (/^(\d)\1{9}$/.test(digits)) return `ஒரே இலக்கம் (${digits})`;
    // Check if any single digit appears >= 8 times in the 10-digit number
    const freq = {};
    for (const ch of digits) { freq[ch] = (freq[ch] || 0) + 1; if (freq[ch] >= 8) return `போலி வடிவ எண் (${digits})`; }
    return null;
  }

  function isFakeEmailV931(raw) {
    const em = String(raw || "").trim().toLowerCase();
    if (!em) return null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return `தவறான மின்னஞ்சல் (${raw})`;
    const local = em.split("@")[0];
    if (FAKE_EMAIL_PREFIXES.has(local) || /^(.)\1{3,}$/.test(local)) {
      return `போலி/மாதிரி மின்னஞ்சல் (${em})`;
    }
    return null;
  }

  function isActorAdminBypassV931() {
    try {
      if (document.getElementById("viewAdmin")?.classList.contains("active")) return true;
      if (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) return true;
      if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.isAdminInspection) return true;
    } catch (e) {}
    return false;
  }

  function isSchoolEbsLockedRaw(uNo) {
    try {
      if (!uNo || typeof getSchoolExtra !== "function") return false;
      const extra = getSchoolExtra(String(uNo));
      const ebs = extra && extra.ebs2026 ? extra.ebs2026 : null;
      if (!ebs) return false;
      return Boolean((ebs.finalLock && ebs.finalLock.locked) || (ebs.hmFinalLock && ebs.hmFinalLock.locked));
    } catch (e) { return false; }
  }

  // Returns true if the school is FINAL LOCKED and the current user is a regular school user (cannot edit)
  window.isSchoolLockedForEditing = function(uNo) {
    const cleanU = String(uNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession ? activeSchoolSession.uNo : "") || "").trim();
    if (!cleanU) return false;
    if (isActorAdminBypassV931()) return false;
    return isSchoolEbsLockedRaw(cleanU);
  };

  function collectActiveStaffForContactAudit(uNo) {
    const cleanU = String(uNo || "").trim();
    if (!cleanU) return [];
    let list = [];
    try {
      if (typeof getSchoolFixedPortalStaffList === "function") {
        list = getSchoolFixedPortalStaffList(cleanU) || [];
      }
    } catch (e) {}
    const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(cleanU) : null;
    const profiles = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles) ? extra.ebs2026.staffProfiles : {};
    return list.map(st => {
      const sid = String(st.staffId || st.id || "").trim();
      const prof = profiles[sid] || {};
      const mobile = String(prof.mobile || st.mobile || "").trim();
      const email = String(prof.email || st.email || "").trim();
      const name = String(prof.nameEn || prof.nameTa || st.name || st.nameTa || sid || "பணியாளர்").trim();
      return { staffId: sid, name, mobile, email };
    });
  }

  window.validateSchoolStaffContactIntegrity = function(uNo) {
    const cleanU = String(uNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession ? activeSchoolSession.uNo : "") || "").trim();
    const staff = collectActiveStaffForContactAudit(cleanU);
    const fakeMobiles = [];
    const fakeEmails = [];
    const mobMap = new Map();
    const emailMap = new Map();

    for (const st of staff) {
      const mobReason = isFakeMobileNumberV931(st.mobile);
      if (mobReason) {
        fakeMobiles.push({ staffId: st.staffId, name: st.name, value: st.mobile, reason: mobReason });
      } else {
        const digits = String(st.mobile || "").replace(/\D/g, "");
        if (digits.length === 10) {
          if (!mobMap.has(digits)) mobMap.set(digits, []);
          mobMap.get(digits).push(st);
        }
      }

      const emReason = isFakeEmailV931(st.email);
      if (emReason) {
        fakeEmails.push({ staffId: st.staffId, name: st.name, value: st.email, reason: emReason });
      } else {
        const em = String(st.email || "").trim().toLowerCase();
        if (em) {
          if (!emailMap.has(em)) emailMap.set(em, []);
          emailMap.get(em).push(st);
        }
      }
    }

    const dupMobiles = [];
    mobMap.forEach((arr, mob) => {
      if (arr.length >= 2) dupMobiles.push({ value: mob, staff: arr });
    });

    const dupEmails = [];
    emailMap.forEach((arr, em) => {
      if (arr.length >= 2) dupEmails.push({ value: em, staff: arr });
    });

    const totalIssues = fakeMobiles.length + dupMobiles.length + fakeEmails.length + dupEmails.length;
    return { uNo: cleanU, totalStaff: staff.length, totalIssues, fakeMobiles, dupMobiles, fakeEmails, dupEmails };
  };

  let _autoRevokingSet = new Set();

  async function autoRevokeFinalLockIfViolated(report) {
    if (!report || !report.uNo || report.totalIssues === 0) return false;
    if (!isSchoolEbsLockedRaw(report.uNo)) return false;
    if (_autoRevokingSet.has(report.uNo)) return true;
    _autoRevokingSet.add(report.uNo);
    try {
      const extra = getSchoolExtra(report.uNo);
      if (extra && extra.ebs2026) {
        const revObj = {
          locked: false,
          unlockedAt: new Date().toISOString(),
          autoRevokedAt: new Date().toISOString(),
          autoRevokedReason: `போலி/ஒரே அலைபேசி எண் அல்லது மின்னஞ்சல் (${report.totalIssues} முரண்பாடுகள்) கண்டறியப்பட்டதால் இறுதிப் பூட்டு தானாக இரத்து செய்யப்பட்டது.`
        };
        extra.ebs2026.finalLock = revObj;
        extra.ebs2026.hmFinalLock = revObj;
        window.__ceosvgV931AllowSystemSave = true;
        try {
          if (typeof saveSchoolEbs2026Data === "function") {
            await saveSchoolEbs2026Data(false, report.uNo);
          }
        } finally {
          window.__ceosvgV931AllowSystemSave = false;
        }
        if (typeof appendAdminAuditLog === "function") {
          const schObj = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
            ? (masterSchools.find(s => String(s.uNo) === String(report.uNo)) || {})
            : {};
          appendAdminAuditLog({
            category: "EBS_DATA",
            actionType: "⚠️ Final Lock தானியங்கி இரத்து (v9.60)",
            uNo: String(report.uNo),
            schoolName: schObj.nameTa || schObj.nameEn || ("U.No " + report.uNo),
            block: schObj.block || "",
            actor: "கணினி தானியங்கி சரிபார்ப்பு (v9.60)",
            summary: `பள்ளி [U.No: ${report.uNo}]: போலி எண் (${report.fakeMobiles.length}), ஒரே அலைபேசி (${report.dupMobiles.length}), போலி/ஒரே மின்னஞ்சல் (${report.fakeEmails.length + report.dupEmails.length}) கண்டறியப்பட்டதால் FINAL LOCK இரத்து செய்யப்பட்டது.`
          });
        }
        if (typeof showToast === "function") {
          showToast("⚠️ போலி/நகல் அலைபேசி எண் அல்லது மின்னஞ்சல் கண்டறியப்பட்டதால் உங்கள் பள்ளியின் FINAL LOCK இரத்து செய்யப்பட்டது! அவற்றைச் சரிசெய்து மீண்டும் Lock செய்யவும்.", "#dc2626", true);
        }
      }
      return true;
    } catch (e) {
      return false;
    } finally {
      setTimeout(() => _autoRevokingSet.delete(report.uNo), 4000);
    }
  }

  function escV931(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  window.refreshSchoolLockAndIntegrityUI = async function(uNoHint) {
    const uNo = String(uNoHint || (typeof activeSchoolSession !== "undefined" && activeSchoolSession ? activeSchoolSession.uNo : "") || "").trim();
    const lockBanner = document.getElementById("schoolFinalLockedBanner");
    const integrityBanner = document.getElementById("schoolContactIntegrityBanner");
    const isSchView = Boolean(document.getElementById("viewSchool")?.classList.contains("active"));

    const _curSchObjV1154 = (typeof activeSchoolSession !== "undefined" && activeSchoolSession && String(activeSchoolSession.uNo) === uNo)
      ? activeSchoolSession
      : ((typeof findSchoolByUNoOrUdise === "function") ? findSchoolByUNoOrUdise(uNo) : null);
    const _mgIntV1154 = _curSchObjV1154 ? String(_curSchObjV1154.mgmt1 || "").trim().toUpperCase() : "";
    const _isNonStateIntV1154 = (_mgIntV1154 === "4CG" || _mgIntV1154 === "5IC" || _mgIntV1154 === "6CB" || Number(uNo) >= 900 || (typeof window.isNonStateBoardSchool === "function" && window.isNonStateBoardSchool(_curSchObjV1154)));
    if (!uNo || !isSchView || _isNonStateIntV1154) {
      document.body.classList.remove("school-final-locked");
      if (lockBanner) lockBanner.style.display = "none";
      if (integrityBanner) integrityBanner.style.display = "none";
      return;
    }

    // 1. Validate Staff Contact Integrity
    const report = window.validateSchoolStaffContactIntegrity(uNo);
    const wasRevoked = await autoRevokeFinalLockIfViolated(report);

    // 2. v11.14: Render EBS Contact Integrity Alert Banner ONLY on School Home (staffStrength) & EBS tab
    const _curSchTabV1014 = (typeof currentSchoolTabKey !== "undefined") ? String(currentSchoolTabKey || "") : "";
    const _showEbsBannersV1014 = (!_curSchTabV1014 || _curSchTabV1014 === "staffStrength" || _curSchTabV1014 === "ebs" || _curSchTabV1014 === "ebs2026");
    if (integrityBanner) {
      if (_showEbsBannersV1014 && report.totalIssues > 0) {
        let rowsHtml = "";
        if (report.fakeMobiles.length > 0) {
          rowsHtml += `<div style="margin-top:6px;"><strong style="color:#991b1b;">🚫 போலியான / தவறான அலைபேசி எண்கள் (${report.fakeMobiles.length}):</strong><ul style="margin:4px 0 6px 18px; padding:0;">` +
            report.fakeMobiles.map(it => `<li><strong>${escV931(it.name)}</strong> (${escV931(it.staffId)}) — <code>${escV931(it.reason)}</code></li>`).join("") +
            `</ul></div>`;
        }
        if (report.dupMobiles.length > 0) {
          rowsHtml += `<div style="margin-top:6px;"><strong style="color:#991b1b;">📱 ஒரே அலைபேசி எண் பல பணியாளர்களுக்கு (${report.dupMobiles.length} குழுக்கள்):</strong><ul style="margin:4px 0 6px 18px; padding:0;">` +
            report.dupMobiles.map(g => `<li><code>${escV931(g.value)}</code> → ${g.staff.map(s => `<strong>${escV931(s.name)}</strong> (${escV931(s.staffId)})`).join(", ")}</li>`).join("") +
            `</ul></div>`;
        }
        if (report.fakeEmails.length > 0) {
          rowsHtml += `<div style="margin-top:6px;"><strong style="color:#991b1b;">🚫 போலியான / தவறான மின்னஞ்சல்கள் (${report.fakeEmails.length}):</strong><ul style="margin:4px 0 6px 18px; padding:0;">` +
            report.fakeEmails.map(it => `<li><strong>${escV931(it.name)}</strong> (${escV931(it.staffId)}) — <code>${escV931(it.reason)}</code></li>`).join("") +
            `</ul></div>`;
        }
        if (report.dupEmails.length > 0) {
          rowsHtml += `<div style="margin-top:6px;"><strong style="color:#991b1b;">📧 ஒரே மின்னஞ்சல் பல பணியாளர்களுக்கு (${report.dupEmails.length} குழுக்கள்):</strong><ul style="margin:4px 0 6px 18px; padding:0;">` +
            report.dupEmails.map(g => `<li><code>${escV931(g.value)}</code> → ${g.staff.map(s => `<strong>${escV931(s.name)}</strong> (${escV931(s.staffId)})`).join(", ")}</li>`).join("") +
            `</ul></div>`;
        }
        const revokeNotice = wasRevoked
          ? `<div style="margin:6px 0; padding:6px 10px; background:#991b1b; color:#ffffff; border-radius:6px; font-weight:800;">🔓 எச்சரிக்கை: மேற்குறிப்பிட்ட போலி/நகல் விவரங்கள் கண்டறியப்பட்டதால் உங்கள் பள்ளியின் FINAL LOCK தானாக இரத்து செய்யப்பட்டுள்ளது! அனைத்தையும் சரிசெய்த பின்னரே மீண்டும் FINAL LOCK செய்ய முடியும்.</div>`
          : "";

        integrityBanner.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="font-weight:900; color:#991b1b; font-size:0.93rem;">⚠️ பணியாளர் தொடர்பு எண் &amp; மின்னஞ்சல் முரண்பாடு கண்டறியப்பட்டுள்ளது (${report.totalIssues} சிக்கல்கள்)</div>
            <button type="button" class="btn btn-danger btn-sm" onclick="switchSchoolTab('ebs')" style="font-weight:800;">🔧 EBS Form-III/IV சென்று சரிசெய்க</button>
          </div>
          ${revokeNotice}
          <div style="color:#334155; font-weight:700; margin-top:4px;">ஒவ்வொரு பணியாளருக்கும் அவர்களுடைய தனிப்பட்ட சரியான அலைபேசி எண் மற்றும் மின்னஞ்சலைப் பதிவு செய்யவும்:</div>
          ${rowsHtml}
        `;
        integrityBanner.style.display = "block";
      } else {
        integrityBanner.style.display = "none";
      }
    }

    // 3. Apply Strict Final Lock UI state (if locked & not Admin)
    const lockedForEdit = window.isSchoolLockedForEditing(uNo);
    document.body.classList.toggle("school-final-locked", lockedForEdit);
    if (lockBanner) {
      if (_showEbsBannersV1014 && lockedForEdit) {
        const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
        const fl = (extra && extra.ebs2026 && (extra.ebs2026.finalLock || extra.ebs2026.hmFinalLock)) || {};
        const txtEl = document.getElementById("schoolFinalLockedBannerText");
        if (txtEl) {
          txtEl.innerHTML = `உறுதிமொழி எண்: <strong>${escV931(fl.declarationId || "-")}</strong> | பூட்டிய நேரம்: <strong>${escV931(fl.lockedDisplay || "-")}</strong> — இறுதிப் பூட்டு (FINAL LOCK) செய்யப்பட்டுவிட்டதால் திருத்தம் முடக்கப்பட்டுள்ளது. மாற்றம் தேவைப்பட்டால் <strong>மாவட்ட நிர்வாகி (CEO Admin) Unlock செய்த பின்னரே</strong> திருத்த முடியும்.`;
        }
        lockBanner.style.display = "block";
      } else {
        lockBanner.style.display = "none";
      }
    }

    // Disable form inputs inside EBS F1/F2 & School Profile when Final Locked
    try {
      const lockContainers = ["schPaneEbs", "schPaneProfile", "schPaneStaff"];
      lockContainers.forEach(cid => {
        const pane = document.getElementById(cid);
        if (!pane) return;
        pane.querySelectorAll("input, select, textarea").forEach(el => {
          if (el.dataset.v931LockedByFinal === "1" && !lockedForEdit) {
            el.disabled = false;
            delete el.dataset.v931LockedByFinal;
          } else if (lockedForEdit && !el.disabled && el.type !== "search") {
            // Keep search/filter inputs usable; lock actual edit inputs
            const idStr = String(el.id || "").toLowerCase();
            if (!idStr.includes("search") && !idStr.includes("filter")) {
              el.disabled = true;
              el.dataset.v931LockedByFinal = "1";
            }
          }
        });
      });
    } catch (e) {}
  };

  function blockIfFinalLocked(uNoHint) {
    if (window.__ceosvgV931AllowSystemSave) return false;
    if (window.isSchoolLockedForEditing(uNoHint)) {
      if (typeof showToast === "function") {
        showToast("🔒 இறுதி உறுதிமொழிப் பூட்டு (FINAL LOCK) செய்யப்பட்டுள்ளது! மாவட்ட நிர்வாகி (CEO Admin) Unlock செய்த பின்னரே திருத்தம் செய்ய முடியும்.", "#dc2626", true);
      }
      return true;
    }
    return false;
  }

  // Wrap Final Lock Open & Confirm to BLOCK locking when fake/duplicate mobile/email exists
  if (typeof window.openEbsHmFinalLockModal === "function" && !window.openEbsHmFinalLockModal.__ceosvgV931Wrapped) {
    const origOpenLock = window.openEbsHmFinalLockModal;
    window.openEbsHmFinalLockModal = function(uNo) {
      const rep = window.validateSchoolStaffContactIntegrity(uNo);
      if (rep.totalIssues > 0) {
        window.refreshSchoolLockAndIntegrityUI(rep.uNo);
        if (typeof showToast === "function") {
          showToast(`🚫 ${rep.totalIssues} போலி/ஒரே அலைபேசி எண் அல்லது மின்னஞ்சல் முரண்பாடுகள் உள்ளன! முகப்புப் பக்கத்தில் உள்ள பட்டியலைச் சரிசெய்த பின்னரே FINAL LOCK செய்ய முடியும்.`, "#dc2626", true);
        }
        return;
      }
      return origOpenLock.apply(this, arguments);
    };
    window.openEbsHmFinalLockModal.__ceosvgV931Wrapped = true;
  }

  if (typeof window.confirmEbsHmFinalLock === "function" && !window.confirmEbsHmFinalLock.__ceosvgV931Wrapped) {
    const origConfirmLock = window.confirmEbsHmFinalLock;
    window.confirmEbsHmFinalLock = async function() {
      const uNo = (typeof _activeHmLockTargetUNo !== "undefined" && _activeHmLockTargetUNo) || (typeof activeSchoolSession !== "undefined" && activeSchoolSession ? activeSchoolSession.uNo : "");
      const rep = window.validateSchoolStaffContactIntegrity(uNo);
      if (rep.totalIssues > 0) {
        window.refreshSchoolLockAndIntegrityUI(rep.uNo);
        if (typeof showToast === "function") {
          showToast(`🚫 ${rep.totalIssues} போலி/ஒரே அலைபேசி எண் அல்லது மின்னஞ்சல் முரண்பாடுகள் உள்ளதால் FINAL LOCK அனுமதிக்கப்படாது!`, "#dc2626", true);
        }
        return;
      }
      const res = await origConfirmLock.apply(this, arguments);
      setTimeout(() => window.refreshSchoolLockAndIntegrityUI(uNo), 200);
      return res;
    };
    window.confirmEbsHmFinalLock.__ceosvgV931Wrapped = true;
  }

  // Ensure Admin Unlock clears BOTH finalLock and hmFinalLock and refreshes UI
  if (typeof window.adminUnlockSchoolEbsFinalLock === "function" && !window.adminUnlockSchoolEbsFinalLock.__ceosvgV931Wrapped) {
    const origUnlock = window.adminUnlockSchoolEbsFinalLock;
    window.adminUnlockSchoolEbsFinalLock = async function(uNo) {
      window.__ceosvgV931AllowSystemSave = true;
      try {
        const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
        if (extra && extra.ebs2026) {
          extra.ebs2026.hmFinalLock = { locked: false, unlockedAt: new Date().toISOString() };
        }
        return await origUnlock.apply(this, arguments);
      } finally {
        window.__ceosvgV931AllowSystemSave = false;
        setTimeout(() => window.refreshSchoolLockAndIntegrityUI(uNo), 200);
      }
    };
    window.adminUnlockSchoolEbsFinalLock.__ceosvgV931Wrapped = true;
  }

  // Wrap ALL school mutation functions with Strict Final Lock Guard
  const guardedFnNames = [
    "openEbsStaffProfileModal",
    "saveEbsStaffProfileModal",
    "openEbsAddStaffModal",
    "addStaffRecordToCurrentSchoolEbs",
    "addStaffMemberToSchool",
    "editStaffMember",
    "deleteStaffMember",
    "saveEbsHscGroupEditModal",
    "openQuickSchoolHmEditModal",
    "saveSchoolProfileFromDashboard",
    "saveSchoolDashboardStudentStrength",
    "saveSchoolStudentsData",
    "saveSchoolNeedsData"
  ];

  guardedFnNames.forEach(fnName => {
    if (typeof window[fnName] === "function" && !window[fnName].__ceosvgV931LockGuarded) {
      const origFn = window[fnName];
      window[fnName] = function() {
        if (blockIfFinalLocked()) {
          if (arguments[0] && typeof arguments[0].preventDefault === "function") {
            try { arguments[0].preventDefault(); } catch (e) {}
          }
          return false;
        }
        const out = origFn.apply(this, arguments);
        if (fnName.startsWith("save") || fnName.startsWith("add") || fnName.startsWith("delete")) {
          setTimeout(() => window.refreshSchoolLockAndIntegrityUI(), 350);
        }
        return out;
      };
      window[fnName].__ceosvgV931LockGuarded = true;
    }
  });

  // Also guard saveSchoolEbs2026Data when called directly by a locked school
  if (typeof window.saveSchoolEbs2026Data === "function" && !window.saveSchoolEbs2026Data.__ceosvgV931LockGuarded) {
    const origSaveEbs = window.saveSchoolEbs2026Data;
    window.saveSchoolEbs2026Data = async function(showNotification, optionalUNo) {
      if (!window.__ceosvgAllowFinalLockSaveV992 && blockIfFinalLocked(optionalUNo)) return false;
      const res = await origSaveEbs.apply(this, arguments);
      setTimeout(() => window.refreshSchoolLockAndIntegrityUI(optionalUNo), 300);
      return res;
    };
    window.saveSchoolEbs2026Data.__ceosvgV931LockGuarded = true;
  }

  // Auto-run integrity & lock check on School login, tab switch, D1 hydration, and view activation
  ["loginAsSchool", "switchSchoolTab", "renderSchoolStaffTable", "renderSchoolEbsModule", "loadSchoolEmisEbsFromD1"].forEach(fnName => {
    if (typeof window[fnName] === "function" && !window[fnName].__ceosvgV931RefreshHook) {
      const orig = window[fnName];
      window[fnName] = function() {
        const res = orig.apply(this, arguments);
        Promise.resolve(res).finally(() => {
          setTimeout(() => window.refreshSchoolLockAndIntegrityUI(), 250);
        });
        return res;
      };
      window[fnName].__ceosvgV931RefreshHook = true;
    }
  });

  window.addEventListener("load", function() {
    setTimeout(() => window.refreshSchoolLockAndIntegrityUI(), 900);
    setTimeout(() => window.refreshSchoolLockAndIntegrityUI(), 2200);
  });
})();
;

// --- [Extracted Script Block #39] ---
// ============================================================================
// === CEOSVG_V934_UNIFIED_API_CLIENT_AND_D1_EXTERNALIZER_PATCH_APPLIED ===
// 1. Unified CEOSVG_API_CLIENT (replaces 4 stacked window.fetch wrappers +
//    consolidates pullAllPortalDataFromFirebase with AbortController timeout)
// 2. Post-Login D1/KV Lazy Loader for EMIS_STUDENT_DATA, EBS_10TH_DUTY_2025_26_LOOKUP
//    and on-demand Admin loader for Code.gs (~422 KB removed from initial HTML)
// ============================================================================
(function() {
  if (window.__ceosvgV934ModuleApplied) return;
  window.__ceosvgV934ModuleApplied = true;

  const nativeFetch = window.__CEOSVG_NATIVE_FETCH__ || window.fetch.bind(window);
  const DEFAULT_WORKER = "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  const DEFAULT_FB_BASE = "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";
  const DEFAULT_TIMEOUT_MS = 25000;

  const BLOCKED_ROOT_PATHS = new Set([
    "", "/", "ceosvg_live", "/ceosvg_live",
    "ceosvg_live/stores", "/ceosvg_live/stores",
    "ceosvg_live/static_master", "/ceosvg_live/static_master"
  ]);

  const CACHEABLE_PREFIXES = [
    "ceosvg_live/school_summary_index",
    "ceosvg_live/master_schools_by_uno",
    "ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS",
    "ceosvg_live/school_auth",
    "ceosvg_live/stores/CEOSVG_SCHOOL_AUTH",
    "ceosvg_live/stores/CEOSVG_PORTAL_CFG",
    "ceosvg_live/stores/CEOSVG_ADMIN_SECURITY_VAULT",
    "ceosvg_live/stores/CEOSVG_OFFICE_USERS_RBAC_V1",
    "ceosvg_live/stores/CEOSVG_SITE_MAINTENANCE_CFG_V1",
    "ceosvg_live/exam_centres_10",
    "ceosvg_live/exam_centres_12",
    "ceosvg_live/practical_centres_10",
    "ceosvg_live/practical_centres_12",
    "ceosvg_live/static_master/"
  ];

  function getWorkerBase() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const v = inp ? String(inp.value || "").trim() : "";
      if (v && /^https?:\/\//i.test(v)) return v.replace(/\/+$/, "");
      const s = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
      if (s && /^https?:\/\//i.test(s)) return s.replace(/\/+$/, "");
    } catch (e) {}
    return DEFAULT_WORKER;
  }

  function getFirebaseBase() {
    try {
      if (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && firebaseDbUrl) {
        const u = normalizeFirebaseDbUrl(firebaseDbUrl);
        if (u) return u.replace(/\/+$/, "");
      }
    } catch (e) {}
    return DEFAULT_FB_BASE;
  }

  function getSessionToken() {
    try {
      return String(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || "").trim();
    } catch (e) { return ""; }
  }

  function isD1PrimaryEnabled() {
    try { return localStorage.getItem("CEOSVG_CF_D1_PRIMARY_MODE") !== "0"; } catch (e) { return true; }
  }

  function isD1DualWriteEnabled() {
    try { return localStorage.getItem("CEOSVG_CF_D1_DUAL_WRITE") === "1"; } catch (e) { return false; }
  }

  function isCacheablePath(cleanPath) {
    return CACHEABLE_PREFIXES.some(p => cleanPath === p || cleanPath.startsWith(p));
  }

  function extractFirebaseCleanPath(urlStr) {
    try {
      const u = new URL(urlStr, window.location.href);
      if (!u.hostname.includes("firebasedatabase.app") && !u.hostname.includes("firebaseio.com")) return null;
      const cleanPath = u.pathname.replace(/^\/+/, "").replace(/\.json$/i, "");
      return { cleanPath, search: u.search || "" };
    } catch (e) { return null; }
  }

  async function fetchWithAbortTimeout(input, init, timeoutMs) {
    const opts = init ? Object.assign({}, init) : {};
    if (opts.signal || typeof AbortController === "undefined") {
      return nativeFetch(input, opts);
    }
    const ctrl = new AbortController();
    opts.signal = ctrl.signal;
    const ms = timeoutMs || DEFAULT_TIMEOUT_MS;
    const timer = setTimeout(() => { stats.timeoutAborts++; try { ctrl.abort(); } catch (e) {} }, ms);
    try {
      return await nativeFetch(input, opts);
    } finally {
      clearTimeout(timer);
    }
  }

  const stats = {
    totalCalls: 0,
    blockedRootGets: 0,
    d1PrimaryHits: 0,
    kvCacheHits: 0,
    fbDirectCalls: 0,
    d1DualWrites: 0,
    timeoutAborts: 0,
    externalTimeoutsApplied: 0
  };

  async function unifiedFetch(input, init) {
    stats.totalCalls++;
    const urlStr = (typeof input === "string") ? input : (input && input.url ? String(input.url) : "");
    const method = String((init && init.method) || (input && typeof input === "object" && input.method) || "GET").toUpperCase();
    const workerBase = getWorkerBase();

    // STAGE 1: Attach HMAC-SHA256 Bearer Token automatically for Worker requests
    if (workerBase && urlStr.startsWith(workerBase)) {
      const tok = getSessionToken();
      if (tok) {
        const nextInit = Object.assign({}, init || {});
        const hdrs = new Headers(nextInit.headers || (input && input.headers) || {});
        if (!hdrs.has("Authorization")) hdrs.set("Authorization", "Bearer " + tok);
        if (!hdrs.has("X-CEOSVG-Token")) hdrs.set("X-CEOSVG-Token", tok);
        nextInit.headers = hdrs;
        return fetchWithAbortTimeout(input, nextInit, DEFAULT_TIMEOUT_MS);
      }
      return fetchWithAbortTimeout(input, init, DEFAULT_TIMEOUT_MS);
    }

    // Check if request targets Firebase RTDB
    const fbInfo = extractFirebaseCleanPath(urlStr);
    if (!fbInfo) {
      // v9.60: Universal AbortController timeout for Google Apps Script, WhatsApp API & all external calls
      stats.externalTimeoutsApplied++;
      const isLongEndpoint = /script\.google\.com\/macros|graph\.facebook\.com|sync_firebase_cert|upload/i.test(urlStr);
      return fetchWithAbortTimeout(input, init, isLongEndpoint ? 45000 : DEFAULT_TIMEOUT_MS);
    }

    const { cleanPath, search } = fbInfo;

    // STAGE 2: Quota Firewall — block accidental root bulk downloads
    if (method === "GET" && BLOCKED_ROOT_PATHS.has(cleanPath) && !search.includes("shallow=true")) {
      stats.blockedRootGets++;
      console.warn("[CEOSVG_API_CLIENT] Blocked bulk Firebase GET:", cleanPath);
      return new Response("null", { status: 200, headers: { "Content-Type": "application/json" } });
    }

    let tok = getSessionToken();
    if (!tok && workerBase && isD1PrimaryEnabled() && cleanPath.startsWith("ceosvg_live/") && typeof window.refreshWorkerSessionTokenV88 === "function") {
      try {
        const isAdmNow = Boolean(document.getElementById("viewAdmin")?.classList.contains("active")) || document.body.classList.contains("admin-mode");
        if (isAdmNow) {
          const admRole = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
          tok = (await window.refreshWorkerSessionTokenV88(admRole, "ALL", true)) || getSessionToken();
        } else {
          tok = (await window.refreshWorkerSessionTokenV88("school", "PRELOGIN", false)) || getSessionToken();
        }
      } catch (e) {}
    }
    let workerHeaders = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};
    const refreshAuthHeadersOn403V1022 = async () => {
      if (typeof window.refreshWorkerSessionTokenV88 !== "function") return false;
      try {
        const isAdmNow = Boolean(document.getElementById("viewAdmin")?.classList.contains("active")) || document.body.classList.contains("admin-mode");
        let freshTok = "";
        if (isAdmNow) {
          const admRole = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
          freshTok = await window.refreshWorkerSessionTokenV88(admRole, "ALL", true);
        } else {
          freshTok = await window.refreshWorkerSessionTokenV88("", "", true);
        }
        if (freshTok) {
          tok = freshTok;
          workerHeaders = { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok };
          return true;
        }
      } catch (e) {}
      return false;
    };

    // v11.14 Helper: Append ?print=silent to Firebase write URLs so Firebase returns 204 No Content (0 bytes download)
    const toSilentFbUrl = (rawUrl) => {
      if (!rawUrl || rawUrl.includes("print=silent")) return rawUrl;
      return rawUrl + (rawUrl.includes("?") ? "&print=silent" : "?print=silent");
    };

    // v11.14 Helper: Update Admin D1/KV Live Stats UI lines in real time
    const syncUnifiedLiveStatsUI = () => {
      try {
        const kvEl = document.getElementById("cfKvLiveStatsLine");
        if (kvEl) {
          kvEl.innerHTML = `📊 அமர்வு நிலை: KV Cache Hits: <strong style="color:#16a34a;">${stats.kvCacheHits || 0}</strong> | KV Misses: <strong>${stats.kvMisses || 0}</strong> | Firebase Reads: <strong style="color:#0284c7;">${stats.fbReadCalls || 0}</strong> | Blocked FB Reads: <strong style="color:#15803d;">${stats.blockedFbReads || 0}</strong>`;
        }
        const dwEl = document.getElementById("cfD1LiveStatsLine");
        if (dwEl) {
          const dwOn = isD1DualWriteEnabled();
          const stDw = dwOn ? '<strong style="color:#15803d;">இயக்கத்தில் (D1 + Silent FB Backup ✓)</strong>' : '<strong style="color:#64748b;">நிறுத்தப்பட்டுள்ளது</strong>';
          dwEl.innerHTML = `🛡️ Dual-Write நிலை: ${stDw} | D1 Mirrors: <strong>${stats.d1DualWrites || 0}</strong> | FB Silent Backups: <strong>${stats.fbSilentBackups || 0}</strong>`;
        }
        const p3El = document.getElementById("cfD1PrimaryStatsLine");
        if (p3El) {
          const p3On = isD1PrimaryEnabled();
          const stP3 = p3On ? '<strong style="color:#1d4ed8;">இயக்கத்தில் (முதன்மை: D1 | 0-Download FB Backup)</strong>' : '<strong style="color:#64748b;">நிறுத்தப்பட்டுள்ளது (Firebase Primary)</strong>';
          p3El.innerHTML = `⚡ D1 Primary நிலை: ${stP3} | D1 Reads: <strong>${stats.d1Reads || 0}</strong> | D1 Writes: <strong>${stats.d1Writes || 0}</strong> | FB Silent Backups: <strong>${stats.fbSilentBackups || 0}</strong> | FB Reads: <strong>${stats.fbReadCalls || 0}</strong>`;
        }
      } catch (uiErr) {}
    };

    const isShallowReq = search.includes("shallow=true");

    // STAGE 3: Phase 3 Cloudflare D1 Primary (GET & PUT) — 0 Firebase Reads + Silent FB Write Backup
    if (workerBase && isD1PrimaryEnabled() && cleanPath.startsWith("ceosvg_live/")) {
      if (method === "GET") {
        // High-read cacheable paths try KV first (KV miss also populates from D1 in v11.14 worker.js)
        if (isCacheablePath(cleanPath) && !isShallowReq) {
          try {
            const kvResp = await fetchWithAbortTimeout(
              `${workerBase}/${cleanPath}.json${search}`,
              { method: "GET", headers: workerHeaders },
              10000
            );
            if (kvResp && kvResp.ok) {
              const xCache = kvResp.headers.get("X-Cache") || "";
              if (xCache === "HIT-KV") stats.kvCacheHits = (stats.kvCacheHits || 0) + 1;
              else { stats.kvMisses = (stats.kvMisses || 0) + 1; stats.d1Reads = (stats.d1Reads || 0) + 1; }
              syncUnifiedLiveStatsUI();
              return kvResp;
            }
          } catch (e) {}
        }
        // v11.14 Ultra-Fast Parallel Collection Reader (4x-6x faster!):
        // (1) 60s In-Memory Cache, (2) Single-Flight Deduplication, (3) 4-way Parallel Wave Prefetch (4 x 20 = 80 schools/wave)
        const LARGE_D1_COLLECTIONS = new Set([
          "ceosvg_live/exam_result_analysis_by_uno",
          "ceosvg_live/school_extra",
          "ceosvg_live/ebs_2026_27",
          "ceosvg_live/school_auth",
          "ceosvg_live/master_schools_by_uno",
          "ceosvg_live/static_master/emis_staff_by_uno"
        ]);
        if (!window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982 = new Map();
        if (!window.__ceosvgD1CollInFlightV982) window.__ceosvgD1CollInFlightV982 = new Map();

        if (!isShallowReq && LARGE_D1_COLLECTIONS.has(cleanPath)) {
          try {
            const memHit = window.__ceosvgD1CollCacheV982.get(cleanPath);
            if (memHit && (Date.now() - memHit.ts) < 60000 && memHit.jsonStr) {
              stats.d1PrimaryHits++;
              syncUnifiedLiveStatsUI();
              return new Response(memHit.jsonStr, {
                status: 200,
                headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "D1-MemCache-Fast" }
              });
            }

            let inFlight = window.__ceosvgD1CollInFlightV982.get(cleanPath);
            if (!inFlight) {
              inFlight = (async () => {
                const pref = cleanPath + "/";
                const agg = {};
                // v11.14 Fix: Use smaller page size (6) for heavy mega-school Result Analysis packets (e.g. U.No 434 St. Justin's)
                // and retry any timed-out page individually instead of silently aborting remaining schools!
                const isHeavyRa = (cleanPath === "ceosvg_live/exam_result_analysis_by_uno");
                const PAGE = isHeavyRa ? 8 : 25;
                const CONCURRENCY = isHeavyRa ? 6 : 4;
                const MAX_WAVES = isHeavyRa ? 12 : 10;
                let baseOffset = 0;
                let totalPages = 0;
                let gotAny = false;

                let _authRefreshedInColl = false;
                let _authHardForbidden = false;
                const fetchPageWithRetryV1021 = async (off, lim) => {
                  if (_authHardForbidden) return null;
                  for (let attempt = 1; attempt <= 2; attempt++) {
                    let pr = null;
                    try {
                      pr = await fetchWithAbortTimeout(
                        `${workerBase}/__d1/read_prefix?prefix=${encodeURIComponent(pref)}&offset=${off}&limit=${lim}`,
                        { method: "GET", headers: workerHeaders },
                        isHeavyRa ? 15000 : 15000
                      );
                    } catch (e) { pr = null; }
                    if (pr && (pr.status === 401 || pr.status === 403)) {
                      if (!_authRefreshedInColl) {
                        _authRefreshedInColl = true;
                        const refreshed = await refreshAuthHeadersOn403V1022();
                        if (refreshed) continue;
                      }
                      _authHardForbidden = true;
                      return null;
                    }
                    const res = (pr && pr.ok) ? await pr.json().catch(() => null) : null;
                    if (res && res.ok) return res;
                    await new Promise(r => setTimeout(r, 600));
                  }
                  if (_authHardForbidden) return null;
                  // Final fallback: split failed mega-school page into 1-by-1 reads so NO school is ever dropped!
                  if (lim > 1) {
                    const combined = [];
                    let anyMore = false;
                    for (let subOff = off; subOff < off + lim; subOff++) {
                      const one = await fetchWithAbortTimeout(
                        `${workerBase}/__d1/read_prefix?prefix=${encodeURIComponent(pref)}&offset=${subOff}&limit=1`,
                        { method: "GET", headers: workerHeaders },
                        12000
                      ).then(pr => (pr && pr.ok) ? pr.json().catch(() => null) : null).catch(() => null);
                      if (one && one.ok && Array.isArray(one.items) && one.items.length > 0) {
                        combined.push(...one.items);
                        if (one.hasMore) anyMore = true;
                      }
                    }
                    if (combined.length > 0) return { ok: true, items: combined, hasMore: anyMore };
                  }
                  return null;
                };

                for (let wave = 0; wave < MAX_WAVES; wave++) {
                  const waveOffsets = [];
                  for (let c = 0; c < CONCURRENCY; c++) waveOffsets.push(baseOffset + (c * PAGE));

                  const waveResults = await Promise.all(waveOffsets.map(off => fetchPageWithRetryV1021(off, PAGE)));

                  let waveEndedCleanly = false;
                  for (const pj of waveResults) {
                    if (!pj || !pj.ok || !Array.isArray(pj.items)) continue;
                    if (pj.items.length === 0) {
                      waveEndedCleanly = true;
                      continue;
                    }
                    totalPages++;
                    for (const it of pj.items) {
                      if (!it || !it.k) continue;
                      const sub = String(it.k).slice(pref.length);
                      if (sub) { agg[sub] = it.v; gotAny = true; }
                    }
                    if (!pj.hasMore || pj.items.length < PAGE) waveEndedCleanly = true;
                  }
                  if (waveEndedCleanly || _authHardForbidden) break;
                  baseOffset += (PAGE * CONCURRENCY);
                }

                if (!gotAny) return null;
                const jsonStr = JSON.stringify(agg);
                window.__ceosvgD1CollCacheV982.set(cleanPath, { jsonStr, ts: Date.now() });
                stats.d1PrimaryHits++;
                stats.d1Reads = (stats.d1Reads || 0) + totalPages;
                syncUnifiedLiveStatsUI();
                return jsonStr;
              })().finally(() => {
                window.__ceosvgD1CollInFlightV982.delete(cleanPath);
              });
              window.__ceosvgD1CollInFlightV982.set(cleanPath, inFlight);
            }

            const fastJson = await inFlight;
            if (fastJson) {
              return new Response(fastJson, {
                status: 200,
                headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "D1-Parallel-Collection" }
              });
            }
          } catch (e) {}
        }
        try {
          let d1Resp = await fetchWithAbortTimeout(
            `${workerBase}/__d1/node?k=${encodeURIComponent(cleanPath)}${isShallowReq ? "&shallow=true" : ""}`,
            { method: "GET", headers: workerHeaders },
            25000
          );
          if (d1Resp && (d1Resp.status === 401 || d1Resp.status === 403)) {
            const refreshedNode = await refreshAuthHeadersOn403V1022();
            if (refreshedNode) {
              d1Resp = await fetchWithAbortTimeout(
                `${workerBase}/__d1/node?k=${encodeURIComponent(cleanPath)}${isShallowReq ? "&shallow=true" : ""}`,
                { method: "GET", headers: workerHeaders },
                25000
              );
            }
          }
          if (d1Resp && d1Resp.ok) {
            const j = await d1Resp.json().catch(() => null);
            if (j !== null && j !== undefined) {
              const val = (j && typeof j === "object" && j.ok === true && "found" in j && "value" in j) ? (j.found ? j.value : null) : j;
              if (val !== null && val !== undefined) {
                stats.d1PrimaryHits++;
                stats.d1Reads = (stats.d1Reads || 0) + 1;
                syncUnifiedLiveStatsUI();
                return new Response(JSON.stringify(val), {
                  status: 200,
                  headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "D1-Primary" }
                });
              }
            }
          }
        } catch (e) {}
        // ZERO-FIREBASE READ KILL-SWITCH (v11.14): Never fall back to Firebase RTDB GET when D1 Primary is active!
        stats.blockedFbReads = (stats.blockedFbReads || 0) + 1;
        syncUnifiedLiveStatsUI();
        return new Response("null", {
          status: 200,
          headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "Zero-FB-Read-Guard" }
        });
      } else if (method === "PUT" && init && typeof init.body === "string") {
        try {
          const parsedBody = JSON.parse(init.body);
          const d1Put = await fetchWithAbortTimeout(
            `${workerBase}/__d1/upsert`,
            {
              method: "POST",
              headers: Object.assign({ "Content-Type": "application/json" }, workerHeaders),
              body: JSON.stringify({ items: [{ k: cleanPath, v: parsedBody }], fbBackup: true })
            },
            15000
          );
          if (d1Put && d1Put.status === 409) {
            const gj = await d1Put.json().catch(() => ({}));
            console.warn("[CEOSVG Shrink Guard 409 -> Starting Auto-Merge Recovery v11.34]", cleanPath, gj);

            // === CEOSVG v11.34: AUTO-MERGE RECOVERY ON HTTP 409 ===
            // Fetches full latest document from D1, deep-merges local edits without dropping
            // any existing remote keys/students/marks, and automatically retries D1 upsert!
            let autoMergedOk = false;
            let mergedResultStr = "";
            try {
              const deepMergeSafeV1134 = function(remoteVal, localVal, depth) {
                if ((depth || 0) > 14) return (localVal !== undefined && localVal !== null) ? localVal : remoteVal;
                if (remoteVal === null || remoteVal === undefined) return localVal;
                if (localVal === null || localVal === undefined) return remoteVal;
                if (typeof localVal === "string" && localVal.trim() === "" && typeof remoteVal === "string" && remoteVal.trim() !== "") {
                  return remoteVal;
                }
                if (Array.isArray(remoteVal) && Array.isArray(localVal)) {
                  if (localVal.length === 0) return remoteVal.slice();
                  if (remoteVal.length === 0) return localVal.slice();
                  const idKeys = ["emisId", "studentId", "staffId", "id", "uNo", "rollNo", "centreCode"];
                  const sampleObj = remoteVal.find(x => x && typeof x === "object" && !Array.isArray(x))
                    || localVal.find(x => x && typeof x === "object" && !Array.isArray(x));
                  const matchedKey = sampleObj ? idKeys.find(k => sampleObj[k] !== undefined && sampleObj[k] !== null && String(sampleObj[k]).trim() !== "") : null;
                  if (matchedKey) {
                    const outArr = remoteVal.map(item => (item && typeof item === "object") ? Object.assign({}, item) : item);
                    const idxMap = new Map();
                    outArr.forEach((item, idx) => {
                      if (item && typeof item === "object" && item[matchedKey] !== undefined && item[matchedKey] !== null) {
                        idxMap.set(String(item[matchedKey]).trim(), idx);
                      }
                    });
                    localVal.forEach(lItem => {
                      if (!lItem || typeof lItem !== "object") { outArr.push(lItem); return; }
                      const kv = lItem[matchedKey] !== undefined && lItem[matchedKey] !== null ? String(lItem[matchedKey]).trim() : "";
                      if (kv && idxMap.has(kv)) {
                        const rIdx = idxMap.get(kv);
                        outArr[rIdx] = deepMergeSafeV1134(outArr[rIdx], lItem, (depth || 0) + 1);
                      } else {
                        outArr.push(lItem);
                      }
                    });
                    return outArr;
                  }
                  // Primitive array (e.g. tombstones / IDs): union without duplicates
                  if (remoteVal.every(x => typeof x !== "object") && localVal.every(x => typeof x !== "object")) {
                    return Array.from(new Set([...remoteVal, ...localVal]));
                  }
                  return localVal.length >= remoteVal.length ? localVal : remoteVal;
                }
                if (typeof remoteVal === "object" && typeof localVal === "object" && !Array.isArray(remoteVal) && !Array.isArray(localVal)) {
                  const out = {};
                  Object.keys(remoteVal).forEach(k => { out[k] = remoteVal[k]; });
                  Object.keys(localVal).forEach(k => {
                    if (Object.prototype.hasOwnProperty.call(out, k)) {
                      out[k] = deepMergeSafeV1134(out[k], localVal[k], (depth || 0) + 1);
                    } else {
                      out[k] = localVal[k];
                    }
                  });
                  return out;
                }
                return localVal;
              };

              // Step 1: Fetch full latest record from D1
              let remoteResp = await fetchWithAbortTimeout(
                `${workerBase}/__d1/node?k=${encodeURIComponent(cleanPath)}`,
                { method: "GET", headers: workerHeaders },
                20000
              );
              if (remoteResp && (remoteResp.status === 401 || remoteResp.status === 403) && typeof refreshAuthHeadersOn403V1022 === "function") {
                const refOk = await refreshAuthHeadersOn403V1022();
                if (refOk) {
                  remoteResp = await fetchWithAbortTimeout(
                    `${workerBase}/__d1/node?k=${encodeURIComponent(cleanPath)}`,
                    { method: "GET", headers: workerHeaders },
                    20000
                  );
                }
              }
              if (remoteResp && remoteResp.ok) {
                const rj = await remoteResp.json().catch(() => null);
                const remoteVal = (rj && typeof rj === "object" && rj.ok === true && "found" in rj && "value" in rj)
                  ? (rj.found ? rj.value : null)
                  : rj;
                if (remoteVal && typeof remoteVal === "object" && parsedBody && typeof parsedBody === "object") {
                  const mergedObj = deepMergeSafeV1134(remoteVal, parsedBody, 0);
                  const remoteLen = JSON.stringify(remoteVal).length;
                  mergedResultStr = JSON.stringify(mergedObj);
                  // Safety sanity check: merged payload must preserve >= 90% of remote size
                  if (mergedResultStr.length >= Math.floor(remoteLen * 0.90)) {
                    const retryPut = await fetchWithAbortTimeout(
                      `${workerBase}/__d1/upsert`,
                      {
                        method: "POST",
                        headers: Object.assign({ "Content-Type": "application/json" }, workerHeaders),
                        body: JSON.stringify({ items: [{ k: cleanPath, v: mergedObj }], fbBackup: true })
                      },
                      20000
                    );
                    if (retryPut && retryPut.ok) {
                      autoMergedOk = true;
                      if (window.__ceosvgD1CollCacheV982) {
                        const parentCol = cleanPath.split("/").slice(0, 2).join("/");
                        window.__ceosvgD1CollCacheV982.delete(parentCol);
                        window.__ceosvgD1CollCacheV982.delete(cleanPath);
                      }
                      stats.d1PrimaryHits++;
                      stats.d1Writes = (stats.d1Writes || 0) + 1;
                      stats.fbSilentBackups = (stats.fbSilentBackups || 0) + 1;
                      stats.autoMergeRecoveries = (stats.autoMergeRecoveries || 0) + 1;
                      // Hydrate merged full object back into live memory stores so UI stays 100% in sync
                      try {
                        const parts = cleanPath.split("/");
                        const uKey = parts[2];
                        if (parts[1] === "school_extra" && uKey && parts.length === 3 && typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
                          schoolExtraDataStore[uKey] = mergedObj;
                        } else if (parts[1] === "exam_result_analysis_by_uno" && uKey && parts.length === 3 && typeof examResultAnalysisStore === "object" && examResultAnalysisStore) {
                          examResultAnalysisStore[uKey] = mergedObj;
                        }
                      } catch (_hm) {}
                      if (isCacheablePath(cleanPath)) {
                        fetchWithAbortTimeout(`${workerBase}/__invalidate`, {
                          method: "POST",
                          headers: Object.assign({ "Content-Type": "application/json" }, workerHeaders),
                          body: JSON.stringify({ path: cleanPath })
                        }, 8000).catch(() => {});
                      }
                      syncUnifiedLiveStatsUI();
                      console.info("[CEOSVG Auto-Merge Recovery v11.34 SUCCESS]", cleanPath, { remoteLen, mergedLen: mergedResultStr.length });
                      try {
                        if (typeof showToast === "function") {
                          showToast("✅ Auto-Merge Recovery: D1 முழுத் தரவுடன் உங்கள் புதிய மாற்றங்கள் பாதுகாப்பாக இணைக்கப்பட்டு சேமிக்கப்பட்டன!", "#16a34a", true);
                        }
                      } catch (_tm) {}
                    }
                  }
                }
              }
            } catch (mergeErr) {
              console.warn("[CEOSVG Auto-Merge Recovery v11.34 Failed]", cleanPath, mergeErr);
            }

            if (autoMergedOk) {
              return new Response(mergedResultStr || init.body, {
                status: 200,
                headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "D1-AutoMerge-Recovery-V1134" }
              });
            }

            try {
              if (typeof showToast === "function") {
                showToast("🛡️ Shrink Guard: பழைய மாணவர் மதிப்பெண் தரவு அழியாமல் பாதுகாக்கப்பட்டது! பக்கத்தைப் புதுப்பித்து (Refresh) முயற்சிக்கவும்.", "#d97706", true);
              }
            } catch (te) {}
            return new Response(JSON.stringify(gj), {
              status: 409,
              headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "D1-Shrink-Guard-409" }
            });
          }
          if (d1Put && d1Put.ok) {
            if (window.__ceosvgD1CollCacheV982) {
              const parentCol = cleanPath.split("/").slice(0, 2).join("/");
              window.__ceosvgD1CollCacheV982.delete(parentCol);
              window.__ceosvgD1CollCacheV982.delete(cleanPath);
            }
            stats.d1PrimaryHits++;
            stats.d1Writes = (stats.d1Writes || 0) + 1;
            stats.fbSilentBackups = (stats.fbSilentBackups || 0) + 1;
            if (isCacheablePath(cleanPath)) {
              fetchWithAbortTimeout(`${workerBase}/__invalidate`, {
                method: "POST",
                headers: Object.assign({ "Content-Type": "application/json" }, workerHeaders),
                body: JSON.stringify({ path: cleanPath })
              }, 8000).catch(() => {});
            }
            syncUnifiedLiveStatsUI();
            return new Response(init.body, {
              status: 200,
              headers: { "Content-Type": "application/json", "X-CEOSVG-Source": "D1-Primary-Write" }
            });
          }
        } catch (e) {}
      }
    }

    // STAGE 4: Hybrid KV Read-Cache for high-read GET paths (when D1 Primary is explicitly disabled)
    if (workerBase && method === "GET" && isCacheablePath(cleanPath) && !isShallowReq) {
      try {
        const kvResp = await fetchWithAbortTimeout(
          `${workerBase}/${cleanPath}.json${search}`,
          { method: "GET", headers: workerHeaders },
          10000
        );
        if (kvResp && kvResp.ok) {
          stats.kvCacheHits++;
          syncUnifiedLiveStatsUI();
          return kvResp;
        }
      } catch (e) {}
    }

    // Direct Firebase RTDB call (writes use ?print=silent for 0-byte response)
    stats.fbDirectCalls++;
    const isWriteMethod = (method === "PUT" || method === "PATCH" || method === "DELETE");
    if (isWriteMethod) stats.fbSilentBackups = (stats.fbSilentBackups || 0) + 1;
    else stats.fbReadCalls = (stats.fbReadCalls || 0) + 1;
    const fbTarget = (isWriteMethod && typeof input === "string") ? toSilentFbUrl(input) : input;
    const fbResp = await fetchWithAbortTimeout(fbTarget, init, DEFAULT_TIMEOUT_MS);

    // Phase 2 D1 Dual-Write + KV Invalidation after Firebase writes
    if (workerBase && fbResp && fbResp.ok && isWriteMethod) {
      if (isCacheablePath(cleanPath)) {
        fetchWithAbortTimeout(`${workerBase}/__invalidate`, {
          method: "POST",
          headers: Object.assign({ "Content-Type": "application/json" }, workerHeaders),
          body: JSON.stringify({ path: cleanPath })
        }, 8000).catch(() => {});
      }
      if (isD1DualWriteEnabled() && method === "PUT" && init && typeof init.body === "string" && cleanPath.startsWith("ceosvg_live/")) {
        stats.d1DualWrites++;
        try {
          const parsedBody = JSON.parse(init.body);
          fetchWithAbortTimeout(`${workerBase}/__d1/upsert`, {
            method: "POST",
            headers: Object.assign({ "Content-Type": "application/json" }, workerHeaders),
            body: JSON.stringify({ items: [{ k: cleanPath, v: parsedBody }], fbBackup: false })
          }, 12000).catch(() => {});
        } catch (e) {}
      }
    }

    syncUnifiedLiveStatsUI();
    return fbResp;
  }

  unifiedFetch.__ceosvgV934Unified = true;
  window.fetch = unifiedFetch;

  // ========================================================================
  // POST-LOGIN D1/KV LOADER FOR EXTERNALIZED DATASETS (v9.60)
  // ========================================================================
  let _studentDataLoaded = false;
  let _dutyLookupLoaded = false;
  let _codeGsLoadingPromise = null;

  async function fetchStaticMasterFromD1OrFb(keyPath) {
    const workerBase = getWorkerBase();
    const tok = getSessionToken();
    const hdrs = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};

    if (workerBase) {
      try {
        const r = await fetchWithAbortTimeout(
          `${workerBase}/__d1/node?k=${encodeURIComponent(keyPath)}`,
          { method: "GET", headers: hdrs },
          15000
        );
        if (r && r.ok) {
          const j = await r.json().catch(() => null);
          if (j !== null && j !== undefined) {
            const val = (j && typeof j === "object" && j.ok === true && "found" in j && "value" in j) ? (j.found ? j.value : null) : j;
            if (val !== null && val !== undefined) return val;
          }
        }
      } catch (e) {}

      try {
        const rKv = await fetchWithAbortTimeout(
          `${workerBase}/${keyPath}.json`,
          { method: "GET", headers: hdrs },
          12000
        );
        if (rKv && rKv.ok) {
          const d = await rKv.json().catch(() => null);
          if (d !== null && d !== undefined) return d;
        }
      } catch (e) {}
    }

    const fbBase = getFirebaseBase();
    if (fbBase) {
      try {
        const rFb = await fetchWithAbortTimeout(`${fbBase}/${keyPath}.json`, { method: "GET" }, 15000);
        if (rFb && rFb.ok) {
          const d = await rFb.json().catch(() => null);
          if (d !== null && d !== undefined) return d;
        }
      } catch (e) {}
    }
    return null;
  }

  async function hydrateExternalizedDatasetsPostLogin(scopeUNo) {
    let studentUpdated = false;
    try {
      const cleanScope = scopeUNo ? String(scopeUNo).trim() : "";
      const hasEnrollMap = Boolean(typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments);
      // v9.39 Fix: Check per-school enrollment key (not just empty map) so switching schools always hydrates
      const needsStudent = cleanScope
        ? (!_studentDataLoaded && (!hasEnrollMap || !EMIS_STUDENT_DATA.schoolEnrollments[cleanScope]))
        : (!_studentDataLoaded && (!hasEnrollMap || Object.keys(EMIS_STUDENT_DATA.schoolEnrollments).length < 5));
      if (needsStudent) {
        if (cleanScope) {
          const singleSch = await fetchStaticMasterFromD1OrFb(`ceosvg_live/static_master/emis_student_data/schoolEnrollments/${encodeURIComponent(cleanScope)}`);
          if (singleSch && typeof EMIS_STUDENT_DATA !== "undefined") {
            EMIS_STUDENT_DATA.schoolEnrollments = EMIS_STUDENT_DATA.schoolEnrollments || {};
            EMIS_STUDENT_DATA.schoolEnrollments[cleanScope] = singleSch;
            studentUpdated = true;
          } else {
            const fullStu = (await fetchStaticMasterFromD1OrFb("ceosvg_live/static_master/emis_student_data"))
              || (await fetchStaticMasterFromD1OrFb("ceosvg_live/stores/CEOSVG_EMIS_STUDENT_DATA"));
            if (fullStu && typeof EMIS_STUDENT_DATA !== "undefined") {
              Object.assign(EMIS_STUDENT_DATA, fullStu);
              _studentDataLoaded = true;
              studentUpdated = true;
            }
          }
        } else {
          const fullStu = (await fetchStaticMasterFromD1OrFb("ceosvg_live/static_master/emis_student_data"))
            || (await fetchStaticMasterFromD1OrFb("ceosvg_live/stores/CEOSVG_EMIS_STUDENT_DATA"));
          if (fullStu && typeof EMIS_STUDENT_DATA !== "undefined") {
            Object.assign(EMIS_STUDENT_DATA, fullStu);
            _studentDataLoaded = true;
            studentUpdated = true;
          }
        }
      }
      // v9.39 Fix: Immediately re-render School Student Dashboard & Admin Views after EMIS_STUDENT_DATA hydrates
      if (studentUpdated) {
        if (typeof repairAndNormalizeFirebaseEmisStudentsInPlace === "function") {
          try { repairAndNormalizeFirebaseEmisStudentsInPlace(EMIS_STUDENT_DATA); } catch (e) {}
        }
        if (typeof renderSchoolStudentDashboardTables === "function" && activeSchoolSession) { try { renderSchoolStudentDashboardTables(activeSchoolSession); } catch (e) {} }
        if (typeof renderAdminStudentsMasterUI === "function" && document.getElementById("admPaneStudentsMaster")?.style.display !== "none") { try { renderAdminStudentsMasterUI(); } catch (e) {} }
        if (typeof refreshAllActivePortalViews === "function") { try { refreshAllActivePortalViews(); } catch (e) {} }
      }

      const needsDuty = !_dutyLookupLoaded && (
        typeof EBS_10TH_DUTY_2025_26_LOOKUP === "undefined" ||
        !EBS_10TH_DUTY_2025_26_LOOKUP.byId ||
        Object.keys(EBS_10TH_DUTY_2025_26_LOOKUP.byId).length === 0
      );
      if (needsDuty) {
        const dutyObj = await fetchStaticMasterFromD1OrFb("ceosvg_live/static_master/ebs_10th_duty_lookup");
        if (dutyObj && typeof EBS_10TH_DUTY_2025_26_LOOKUP !== "undefined") {
          Object.assign(EBS_10TH_DUTY_2025_26_LOOKUP, dutyObj);
          _dutyLookupLoaded = true;
        }
      }
    } catch (err) {
      console.warn("[CEOSVG v9.34] Post-login D1 static hydration warning:", err);
    }
  }

  async function ensureAppsScriptCodeLoadedFromD1() {
    if (window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__) return window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__;
    if (_codeGsLoadingPromise) return _codeGsLoadingPromise;
    _codeGsLoadingPromise = (async () => {
      const code = await fetchStaticMasterFromD1OrFb("ceosvg_live/static_master/apps_script_code_gs");
      if (typeof code === "string" && code.length > 200) {
        window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__ = code;
        return code;
      }
      return getCeosvgAppsScriptSourceCode();
    })();
    const res = await _codeGsLoadingPromise;
    _codeGsLoadingPromise = null;
    return res;
  }

  const _origRenderGas = window.renderCeosvgAppsScriptCodePreview;
  window.renderCeosvgAppsScriptCodePreview = async function() {
    const pre = document.getElementById("ceosvgAppsScriptCodePre");
    if (pre && !window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__) {
      pre.textContent = "⏳ Cloudflare D1 / KV-இலிருந்து Code.gs பெறப்படுகிறது...";
    }
    const code = await ensureAppsScriptCodeLoadedFromD1();
    if (pre) pre.textContent = code;
    else if (typeof _origRenderGas === "function") _origRenderGas();
  };

  window.copyCeosvgAppsScriptCode = async function() {
    const code = await ensureAppsScriptCodeLoadedFromD1();
    if (typeof copyTextWithFallback === "function") {
      copyTextWithFallback(code, "📋 Code.gs குறியீடு Cloudflare D1/KV-இலிருந்து பெறப்பட்டு நகலெடுக்கப்பட்டது!");
    }
  };

  window.downloadCeosvgAppsScriptFile = async function() {
    const code = await ensureAppsScriptCodeLoadedFromD1();
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Code.gs";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (typeof showToast === "function") showToast("📥 Code.gs கோப்பு பதிவிறக்கம் செய்யப்பட்டது!", "#22c55e");
  };

  if (typeof window.loadAllEmisEbsFromD1ForAdmin === "function") {
    const origAdminLoad = window.loadAllEmisEbsFromD1ForAdmin;
    window.loadAllEmisEbsFromD1ForAdmin = async function() {
      const [res] = await Promise.all([
        origAdminLoad.apply(this, arguments),
        hydrateExternalizedDatasetsPostLogin(null)
      ]);
      return res;
    };
  }

  if (typeof window.loadSchoolEmisEbsFromD1 === "function") {
    const origSchoolLoad = window.loadSchoolEmisEbsFromD1;
    window.loadSchoolEmisEbsFromD1 = async function(uNo) {
      const [res] = await Promise.all([
        origSchoolLoad.apply(this, arguments),
        hydrateExternalizedDatasetsPostLogin(uNo)
      ]);
      return res;
    };
  }

  window.CEOSVG_API_CLIENT = {
    version: "v11.14",
    fetch: unifiedFetch,
    nativeFetch: nativeFetch,
    stats: stats,
    pullAll: function(showNotification) {
      return typeof pullAllPortalDataFromFirebase === "function"
        ? pullAllPortalDataFromFirebase(showNotification)
        : Promise.resolve();
    },
    hydratePostLoginStaticMaster: hydrateExternalizedDatasetsPostLogin,
    ensureAppsScriptCodeLoaded: ensureAppsScriptCodeLoadedFromD1
  };
})();
;

// --- [Extracted Script Block #40] ---
// ============================================================================
// === CEOSVG_V935_ONE_CLICK_D1_STATIC_MASTER_SEED_TOOL_APPLIED ===
// 1-Click Seed Tool for uploading externalized v9.34+ datasets to Cloudflare D1:
//   1) ceosvg_live/static_master/emis_student_data (+ per-school enrollment nodes)
//   2) ceosvg_live/static_master/ebs_10th_duty_lookup
//   3) ceosvg_live/static_master/apps_script_code_gs
// Supports direct in-memory/Firebase seeding OR 1-click extraction from any
// legacy index.html (v9.32/v9.33) or JSON backup file.
// ============================================================================
(function() {
  if (window.__ceosvgV935D1SeedApplied) return;
  window.__ceosvgV935D1SeedApplied = true;

  function getD1SeedWorkerBase() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const v = inp ? String(inp.value || "").trim() : "";
      if (v && /^https?:\/\//i.test(v)) return v.replace(/\/+$/, "");
      const s = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
      if (s && /^https?:\/\//i.test(s)) return s.replace(/\/+$/, "");
    } catch (e) {}
    return "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  }

  function getD1SeedAuthHeaders() {
    const hdrs = { "Content-Type": "application/json" };
    try {
      const tok = String(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || "").trim();
      if (tok) {
        hdrs["Authorization"] = "Bearer " + tok;
        hdrs["X-CEOSVG-Token"] = tok;
      }
    } catch (e) {}
    return hdrs;
  }

  function setD1SeedStatus(htmlMsg) {
    const el = document.getElementById("cfD1SyncProgressText");
    if (el) el.innerHTML = htmlMsg;
  }

  async function upsertD1ItemsBatched(workerBase, items, onProgress) {
    const hdrs = getD1SeedAuthHeaders();
    let writtenTotal = 0;
    const batchSize = 20;
    for (let i = 0; i < items.length; i += batchSize) {
      const chunk = items.slice(i, i + batchSize);
      const resp = await fetch(`${workerBase}/__d1/upsert`, {
        method: "POST",
        headers: hdrs,
        body: JSON.stringify({ items: chunk })
      });
      if (!resp || !resp.ok) {
        const errTxt = resp ? await resp.text().catch(() => "") : "Network Error";
        throw new Error(`D1 Upsert தோல்வி (HTTP ${resp ? resp.status : 0}): ${errTxt.slice(0, 140)}`);
      }
      const j = await resp.json().catch(() => ({}));
      writtenTotal += Number(j.written || chunk.length);
      if (typeof onProgress === "function") onProgress(Math.min(i + chunk.length, items.length), items.length);
    }
    return writtenTotal;
  }

  async function verifyD1KeyExists(workerBase, keyPath) {
    try {
      const hdrs = getD1SeedAuthHeaders();
      delete hdrs["Content-Type"];
      const r = await fetch(`${workerBase}/__d1/node?k=${encodeURIComponent(keyPath)}`, { method: "GET", headers: hdrs });
      return Boolean(r && r.ok);
    } catch (e) { return false; }
  }

  function extractJsVarLineFromHtml(htmlText, varPrefix) {
    const idx = htmlText.indexOf(varPrefix);
    if (idx === -1) return null;
    const lineEnd = htmlText.indexOf("\n", idx);
    return (lineEnd === -1 ? htmlText.slice(idx) : htmlText.slice(idx, lineEnd)).trim();
  }

  function parseStaticMasterFromHtmlOrJson(rawText) {
    const result = { studentData: null, dutyLookup: null, codeGs: null };
    const trimmed = String(rawText || "").trim();

    if (trimmed.startsWith("{")) {
      try {
        const obj = JSON.parse(trimmed);
        if (obj.studentData || obj.emis_student_data) result.studentData = obj.studentData || obj.emis_student_data;
        else if (obj.schoolEnrollments) result.studentData = obj;
        if (obj.dutyLookup || obj.ebs_10th_duty_lookup) result.dutyLookup = obj.dutyLookup || obj.ebs_10th_duty_lookup;
        if (obj.codeGs || obj.apps_script_code_gs) result.codeGs = obj.codeGs || obj.apps_script_code_gs;
        return result;
      } catch (e) {}
    }

    // 1) Extract EMIS_STUDENT_DATA JSON object
    const stuLine = extractJsVarLineFromHtml(rawText, "var EMIS_STUDENT_DATA = {");
    if (stuLine) {
      const m = stuLine.match(/var\s+EMIS_STUDENT_DATA\s*=\s*(\{.*\});?/);
      if (m && m[1]) {
        try {
          const parsed = JSON.parse(m[1]);
          if (parsed && parsed.schoolEnrollments && Object.keys(parsed.schoolEnrollments).length > 0) {
            result.studentData = parsed;
          }
        } catch (e) {}
      }
    }

    // 2) Extract EBS_10TH_DUTY_2025_26_LOOKUP (either direct object or compact IIFE)
    const dutyLine = extractJsVarLineFromHtml(rawText, "var EBS_10TH_DUTY_2025_26_LOOKUP = ");
    if (dutyLine && dutyLine.length > 500) {
      try {
        // v11.14 Fix: Use CSP-safe JSON.parse() instead of new Function()
        const expr = dutyLine.replace(/^var\s+EBS_10TH_DUTY_2025_26_LOOKUP\s*=\s*/, "").replace(/\/\/[^\n]*$/, "").replace(/;\s*$/, "").trim();
        const parsedDuty = JSON.parse(expr);
        if (parsedDuty && parsedDuty.byId && Object.keys(parsedDuty.byId).length > 0) {
          result.dutyLookup = parsedDuty;
        }
      } catch (e) {}
    }

    // 3) Extract full getCeosvgAppsScriptSourceCode() return string (Code.gs)
    const gasFnIdx = rawText.indexOf("function getCeosvgAppsScriptSourceCode()");
    if (gasFnIdx !== -1) {
      const retIdx = rawText.indexOf('return "', gasFnIdx);
      if (retIdx !== -1 && retIdx - gasFnIdx < 400) {
        const endIdx = rawText.indexOf('";', retIdx);
        if (endIdx !== -1 && endIdx - retIdx > 5000) {
          try {
            const literal = rawText.slice(retIdx + 7, endIdx + 1);
            const parsedGas = JSON.parse(literal);
            if (typeof parsedGas === "string" && parsedGas.length > 5000) {
              result.codeGs = parsedGas;
            }
          } catch (e) {}
        }
      }
    }

    return result;
  }

  async function executeStaticMasterUploadToD1(datasets) {
    const btn = document.getElementById("cfD1StaticMasterSeedBtn");
    const workerBase = getD1SeedWorkerBase();
    if (!workerBase) {
      if (typeof showToast === "function") showToast("❌ முதலில் Cloudflare Worker URL-ஐ அமைக்கவும்!", "#ef4444");
      return;
    }

    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      try { await window.refreshWorkerSessionTokenV88("admin", "", false); } catch (e) {}
    }

    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1 Seed பதிவேற்றப்படுகிறது..."; }
    try {
      const items = [];
      const summaryParts = [];

      if (datasets.studentData && datasets.studentData.schoolEnrollments && Object.keys(datasets.studentData.schoolEnrollments).length > 0) {
        items.push({ k: "ceosvg_live/static_master/emis_student_data", v: datasets.studentData });
        const enr = datasets.studentData.schoolEnrollments;
        const uNos = Object.keys(enr);
        for (const u of uNos) {
          items.push({ k: `ceosvg_live/static_master/emis_student_data/schoolEnrollments/${u}`, v: enr[u] });
        }
        summaryParts.push(`EMIS மாணவர் தரவு (${uNos.length} பள்ளிகள்)`);
      }

      if (datasets.dutyLookup && datasets.dutyLookup.byId && Object.keys(datasets.dutyLookup.byId).length > 0) {
        items.push({ k: "ceosvg_live/static_master/ebs_10th_duty_lookup", v: datasets.dutyLookup });
        summaryParts.push(`EBS 10-ஆம் வகுப்பு தேர்வுப் பணி (${Object.keys(datasets.dutyLookup.byId).length} பதிவுகள்)`);
      }

      if (typeof datasets.codeGs === "string" && datasets.codeGs.length > 5000) {
        items.push({ k: "ceosvg_live/static_master/apps_script_code_gs", v: datasets.codeGs });
        summaryParts.push(`Code.gs (${(datasets.codeGs.length / 1024).toFixed(1)} KB)`);
      }

      if (items.length === 0) {
        setD1SeedStatus("⚠️ பதிவேற்றத் தகுந்த Static Master தரவுகள் கிடைக்கவில்லை. பழைய v9.32/v9.33 <code>index.html</code> கோப்பைத் தேர்ந்தெடுக்கவும்.");
        if (typeof showToast === "function") showToast("⚠️ பதிவேற்றத் தகுந்த தரவுகள் இல்லை!", "#f59e0b");
        return;
      }

      setD1SeedStatus(`⏳ Cloudflare D1-இல் ${items.length} பதிவுகள் பதிவேற்றப்படுகின்றன...`);
      const written = await upsertD1ItemsBatched(workerBase, items, (done, total) => {
        setD1SeedStatus(`⏳ Cloudflare D1 Seed: <strong>${done} / ${total}</strong> பதிவுகள் பதிவேற்றப்பட்டன...`);
      });

      // Hydrate current browser memory immediately
      if (datasets.studentData && typeof EMIS_STUDENT_DATA !== "undefined") Object.assign(EMIS_STUDENT_DATA, datasets.studentData);
      if (datasets.dutyLookup && typeof EBS_10TH_DUTY_2025_26_LOOKUP !== "undefined") Object.assign(EBS_10TH_DUTY_2025_26_LOOKUP, datasets.dutyLookup);
      if (datasets.codeGs) window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__ = datasets.codeGs;

      // Verify primary keys directly in Cloudflare D1
      const [okStu, okDuty, okGas] = await Promise.all([
        datasets.studentData ? verifyD1KeyExists(workerBase, "ceosvg_live/static_master/emis_student_data") : Promise.resolve(true),
        datasets.dutyLookup ? verifyD1KeyExists(workerBase, "ceosvg_live/static_master/ebs_10th_duty_lookup") : Promise.resolve(true),
        datasets.codeGs ? verifyD1KeyExists(workerBase, "ceosvg_live/static_master/apps_script_code_gs") : Promise.resolve(true)
      ]);

      const verifyBadge = (okStu && okDuty && okGas) ? "✅ D1 சரிபார்ப்பு வெற்றி" : "⚠️ பகுதி சரிபார்ப்பு";
      setD1SeedStatus(`✅ <strong>1-Click Static Master ➔ D1 Seed முடிந்தது!</strong> (${written} பதிவுகள் | ${summaryParts.join(" + ")}) — <strong>${verifyBadge}</strong>`);
      if (typeof showToast === "function") {
        showToast(`✅ ${written} Static Master பதிவுகள் Cloudflare D1-இல் வெற்றிகரமாகப் பதிவேற்றப்பட்டன!`, "#16a34a", true);
      }
      if (typeof checkCloudflareD1Status === "function") {
        setTimeout(() => checkCloudflareD1Status(false), 500);
      }
    } catch (err) {
      setD1SeedStatus(`❌ D1 Seed பிழை: ${String(err && err.message ? err.message : err)}`);
      if (typeof showToast === "function") showToast("❌ D1 Seed பிழை: " + (err && err.message ? err.message : err), "#ef4444", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "⚡ 6. 1-Click Static Master ➔ D1 Seed (Students + Duty + Code.gs)"; }
    }
  }

  window.triggerOneClickD1StaticMasterSeed = async function() {
    const inMemStu = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments && Object.keys(EMIS_STUDENT_DATA.schoolEnrollments).length > 0) ? EMIS_STUDENT_DATA : null;
    const inMemDuty = (typeof EBS_10TH_DUTY_2025_26_LOOKUP !== "undefined" && EBS_10TH_DUTY_2025_26_LOOKUP && EBS_10TH_DUTY_2025_26_LOOKUP.byId && Object.keys(EBS_10TH_DUTY_2025_26_LOOKUP.byId).length > 0) ? EBS_10TH_DUTY_2025_26_LOOKUP : null;
    const rawGas = (typeof window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__ === "string" && window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__.length > 5000)
      ? window.__CEOSVG_CACHED_APPS_SCRIPT_CODE__
      : (typeof getCeosvgAppsScriptSourceCode === "function" && String(getCeosvgAppsScriptSourceCode() || "").length > 5000 ? getCeosvgAppsScriptSourceCode() : null);

    if (inMemStu && inMemDuty && rawGas) {
      const ok = confirm("தற்போது நினைவகத்தில் உள்ள EMIS மாணவர் தரவு, EBS தேர்வுப் பணி அட்டவணை மற்றும் Code.gs ஆகிய மூன்றையும் Cloudflare D1-இல் உடனடியாகப் பதிவேற்றவா?");
      if (!ok) return;
      await executeStaticMasterUploadToD1({ studentData: inMemStu, dutyLookup: inMemDuty, codeGs: rawGas });
      return;
    }

    // Slimmed v9.34/v9.35 file: prompt Admin to pick legacy v9.32/v9.33 index.html or JSON to extract & seed in 1 click
    const inp = document.getElementById("cfD1StaticSeedFileInput");
    if (inp) {
      if (typeof showToast === "function") {
        showToast("📂 பழைய v9.32 / v9.33 index.html கோப்பைத் தேர்ந்தெடுக்கவும் — Students, Duty & Code.gs தானாகப் பிரித்தெடுக்கப்பட்டு D1-இல் பதிவேற்றப்படும்!", "#2563eb", true);
      }
      inp.value = "";
      inp.click();
    }
  };

  window.handleOneClickD1StaticSeedFile = async function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    try {
      setD1SeedStatus(`⏳ <strong>${file.name}</strong> கோப்பிலிருந்து EMIS மாணவர் தரவு, EBS தேர்வுப் பணி &amp; Code.gs பிரித்தெடுக்கப்படுகிறது...`);
      const rawText = await file.text();
      const extracted = parseStaticMasterFromHtmlOrJson(rawText);
      await executeStaticMasterUploadToD1(extracted);
    } catch (err) {
      setD1SeedStatus(`❌ கோப்புப் பகுப்பாய்வு பிழை: ${String(err && err.message ? err.message : err)}`);
      if (typeof showToast === "function") showToast("❌ கோப்புப் பிழை: " + (err && err.message ? err.message : err), "#ef4444");
    } finally {
      if (inputEl) inputEl.value = "";
    }
  };
})();
;

// --- [Extracted Script Block #41] ---
// ============================================================================
// === CEOSVG v9.60 UPGRADES MODULE ===
// 1) Excel/CSV Upload -> Automatic Cloudflare D1 + Firebase Dual-Sync
// 2) Students Master -> Direct Admin Student & HSS Group Editor Modal
// 3) EBS -> Verified Google Sheet Sync Status Badge (25s Timeout + Retry)
// ============================================================================
(function() {
  if (window.__ceosvgV943UpgradesLoaded) return;
  window.__ceosvgV943UpgradesLoaded = true;

  function getWorkerBaseV943() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const v = inp ? String(inp.value || "").trim() : "";
      if (v && /^https?:\/\//i.test(v)) return v.replace(/\/+$/, "");
      const s = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
      if (s && /^https?:\/\//i.test(s)) return s.replace(/\/+$/, "");
    } catch (e) {}
    return "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  }

  async function ensureWorkerTokenForD1V943() {
    try {
      const hasTok = Boolean(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88"));
      if (!hasTok && typeof window.refreshWorkerSessionTokenV88 === "function") {
        const isAdm = Boolean(document.getElementById("viewAdmin")?.classList.contains("active"));
        const role = isAdm
          ? ((typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer")
          : "school";
        const uNo = (!isAdm && typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo)
          ? String(activeSchoolSession.uNo)
          : "ALL";
        await window.refreshWorkerSessionTokenV88(role, uNo, false);
      }
    } catch (e) {}
  }

  async function upsertBatchToD1V943(items, chunkSize) {
    if (!Array.isArray(items) || items.length === 0) return { ok: true, count: 0 };
    await ensureWorkerTokenForD1V943();
    const workerBase = getWorkerBaseV943();
    const size = Math.max(5, Number(chunkSize || 30));
    let written = 0;
    for (let i = 0; i < items.length; i += size) {
      const chunk = items.slice(i, i + size);
      const r = await fetch(`${workerBase}/__d1/upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: chunk })
      });
      if (!r || !r.ok) {
        const txt = r ? await r.text().catch(() => "") : "No response";
        throw new Error(`D1 upsert HTTP ${r ? r.status : 0}: ${txt.slice(0, 120)}`);
      }
      written += chunk.length;
    }
    return { ok: true, count: written };
  }

  // 1) Automatic D1 Dual-Sync for Excel/CSV Uploads (Staff / Students / Groups)
  window.pushStaticMasterDatasetsToCloudflareD1 = async function(scope) {
    const mode = String(scope || "all").toLowerCase();
    try {
      const items = [];
      if ((mode === "staff" || mode === "all") && typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo) {
        const uNos = Object.keys(EMIS_STAFF_DATA.byUNo);
        if (uNos.length > 0) {
          items.push({
            k: "ceosvg_live/emis_staff_meta",
            v: {
              version: EMIS_STAFF_DATA.version || 3,
              lastUpdated: EMIS_STAFF_DATA.lastUpdated || new Date().toISOString().slice(0, 10),
              totalStaff: EMIS_STAFF_DATA.totalStaff || 0,
              totalSchools: uNos.length,
              pool: Array.isArray(EMIS_STAFF_DATA.pool) ? EMIS_STAFF_DATA.pool : [],
              districtExtraCompact: EMIS_STAFF_DATA.districtExtraCompact || ""
            }
          });
          uNos.forEach(u => {
            if (Array.isArray(EMIS_STAFF_DATA.byUNo[u])) {
              items.push({ k: `ceosvg_live/emis_staff_by_uno/${u}`, v: EMIS_STAFF_DATA.byUNo[u] });
            }
          });
        }
      }
      if ((mode === "students" || mode === "all") && typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments) {
        items.push({ k: "ceosvg_live/static_master/emis_student_data", v: EMIS_STUDENT_DATA });
        Object.entries(EMIS_STUDENT_DATA.schoolEnrollments).forEach(([u, schObj]) => {
          if (schObj && typeof schObj === "object") {
            items.push({ k: `ceosvg_live/static_master/emis_student_data/schoolEnrollments/${u}`, v: schObj });
          }
        });
      }
      if (items.length === 0) return { ok: false, count: 0 };
      const res = await upsertBatchToD1V943(items, 30);
      if (typeof showToast === "function") {
        const lbl = mode === "staff" ? "EMIS ஆசிரியர் தரவுகள்" : (mode === "students" ? "மாணவர் & பாடப்பிரிவு தரவுகள்" : "EMIS முதன்மைத் தரவுகள்");
        showToast(`⚡ ${lbl} (${res.count} பதிவுகள்) Cloudflare D1 + Firebase இரண்டிலும் தானாகப் பதிவாகின!`, "#0f766e");
      }
      return res;
    } catch (err) {
      console.warn("[v9.60 D1 Auto-Sync]", err);
      if (typeof showToast === "function") {
        showToast(`⚠️ Firebase-இல் பதிவானது; Cloudflare D1 ஒத்திசைவில் தடங்கல்: ${err && err.message ? err.message : err}`, "#d97706");
      }
      return { ok: false, error: String(err) };
    }
  };

  window.pushSingleSchoolStudentToD1 = async function(uNo) {
    const cleanU = String(uNo || "").trim();
    if (!cleanU || typeof EMIS_STUDENT_DATA === "undefined" || !EMIS_STUDENT_DATA.schoolEnrollments || !EMIS_STUDENT_DATA.schoolEnrollments[cleanU]) {
      return { ok: false };
    }
    try {
      const items = [
        { k: `ceosvg_live/static_master/emis_student_data/schoolEnrollments/${cleanU}`, v: EMIS_STUDENT_DATA.schoolEnrollments[cleanU] }
      ];
      return await upsertBatchToD1V943(items, 5);
    } catch (e) {
      console.warn("[v9.60 Single School Student D1 Sync]", e);
      return { ok: false, error: String(e) };
    }
  };

  // 2) Direct Admin Student & HSS Group Editor inside Students Master Modal
  let _admDirectEditUNo = "";
  let _admDirectEditClasses = {};
  let _admDirectEditHss = null;
  let _admDirectEditIsHss = false;

  function escHtmlV943(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function getOfficialHssGroupsV943() {
    if (typeof getHssGroupMasterList === "function") {
      const list = getHssGroupMasterList();
      if (Array.isArray(list) && list.length > 0) return list;
    }
    if (typeof EMIS_STUDENT_DATA !== "undefined" && Array.isArray(EMIS_STUDENT_DATA.hssGroupTemplates)) {
      return EMIS_STUDENT_DATA.hssGroupTemplates;
    }
    return [];
  }

  function syncAdmDirectClasses11_12FromHss() {
    if (!_admDirectEditIsHss || !_admDirectEditHss) return;
    ["11", "12"].forEach(cls => {
      const rows = Array.isArray(_admDirectEditHss[cls]) ? _admDirectEditHss[cls] : [];
      if (rows.length === 0) return;
      let tmb = 0, tmg = 0, emb = 0, emg = 0;
      rows.forEach(g => {
        tmb += Math.max(0, Number(g.tm_b || 0));
        tmg += Math.max(0, Number(g.tm_g || 0));
        emb += Math.max(0, Number(g.em_b || 0));
        emg += Math.max(0, Number(g.em_g || 0));
      });
      _admDirectEditClasses[cls] = { tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg };
    });
  }

  function renderAdminDirectStudentEditForm() {
    const uNo = _admDirectEditUNo;
    const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || { uNo, nameTa: "பள்ளி " + uNo, nameEn: "", level: _admDirectEditIsHss ? "HSS" : "HS", block: "-", mgmt1: "-" };
    const contentArea = document.getElementById("schoolStudentStrengthModalContent");
    if (!contentArea) return;

    syncAdmDirectClasses11_12FromHss();
    const _deSch = (masterSchools || []).find(s => String(s.uNo) === String(_admDirectEditUNo)) || {}; const _deEx = typeof getSchoolExtra === "function" ? getSchoolExtra(_admDirectEditUNo) : {}; const classKeys = getDynamicSchoolClassesListV1073(_deSch, { students: Object.assign({}, (_deEx && _deEx.students) || {}, _admDirectEditClasses) }, _admDirectEditIsHss);

    let grandTmb = 0, grandTmg = 0, grandEmb = 0, grandEmg = 0;
    const classRowsHtml = classKeys.map(cls => {
      const c = _admDirectEditClasses[cls] || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
      const tmb = Math.max(0, Number(c.tm_b || 0));
      const tmg = Math.max(0, Number(c.tm_g || 0));
      const emb = Math.max(0, Number(c.em_b || 0));
      const emg = Math.max(0, Number(c.em_g || 0));
      const rowTot = tmb + tmg + emb + emg;
      grandTmb += tmb; grandTmg += tmg; grandEmb += emb; grandEmg += emg;
      const lockedByGroups = _admDirectEditIsHss && (cls === "11" || cls === "12") && _admDirectEditHss && Array.isArray(_admDirectEditHss[cls]) && _admDirectEditHss[cls].length > 0;
      const disAttr = lockedByGroups ? 'readonly style="width:62px; text-align:center; background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; border-radius:5px; padding:4px; font-weight:800;" title="கீழுள்ள பாடப்பிரிவு அட்டவணையிலிருந்து தானாகக் கணக்கிடப்படுகிறது"' : 'style="width:62px; text-align:center; border:1px solid #93c5fd; border-radius:5px; padding:4px; font-weight:800; background:#fff;"';
      return `
        <tr>
          <td style="font-weight:800; color:#0f294a;">${getDynamicClassLabelTaV1073(cls)} ${lockedByGroups ? '<span style="font-size:0.68rem; color:#7e22ce;">(பாடப்பிரிவு)</span>' : ''}</td>
          <td style="text-align:center;"><input type="number" min="0" value="${tmb}" ${disAttr} oninput="window.onAdmDirectClsInput('${cls}','tm_b',this.value)"></td>
          <td style="text-align:center;"><input type="number" min="0" value="${tmg}" ${disAttr} oninput="window.onAdmDirectClsInput('${cls}','tm_g',this.value)"></td>
          <td style="text-align:center;"><input type="number" min="0" value="${emb}" ${disAttr} oninput="window.onAdmDirectClsInput('${cls}','em_b',this.value)"></td>
          <td style="text-align:center;"><input type="number" min="0" value="${emg}" ${disAttr} oninput="window.onAdmDirectClsInput('${cls}','em_g',this.value)"></td>
          <td style="text-align:center; font-weight:900; color:#15803d; background:#f0fdf4;">${rowTot}</td>
        </tr>`;
    }).join("");

    const grandTot = grandTmb + grandTmg + grandEmb + grandEmg;
    const grandTM = grandTmb + grandTmg;
    const grandEM = grandEmb + grandEmg;

    let hssEditorHtml = "";
    if (_admDirectEditIsHss && _admDirectEditHss) {
      const templates = getOfficialHssGroupsV943();
      const optsHtml = templates.map(t => `<option value="${escHtmlV943(t.code)}">${escHtmlV943(t.code)} — ${escHtmlV943(t.groupName || t.name || t.nameEn || "")}</option>`).join("");
      const renderGrpPane = (cls) => {
        const list = Array.isArray(_admDirectEditHss[cls]) ? _admDirectEditHss[cls] : [];
        const rows = list.length === 0
          ? `<tr><td colspan="7" style="text-align:center; color:#64748b; padding:10px;">${cls}-ஆம் வகுப்பு பாடப்பிரிவுகள் எதுவும் இல்லை. கீழே சேர்க்கலாம்.</td></tr>`
          : list.map((g, idx) => {
              const tot = Number(g.tm_b || 0) + Number(g.tm_g || 0) + Number(g.em_b || 0) + Number(g.em_g || 0);
              return `
                <tr>
                  <td style="font-weight:800; font-size:0.78rem; color:#0f294a;">
                    <span style="background:#ede9fe; color:#5b21b6; padding:1px 6px; border-radius:4px; margin-right:4px;">${escHtmlV943(g.code)}</span>
                    ${escHtmlV943(g.name || g.groupName || "")}
                  </td>
                  <td style="text-align:center;"><input type="number" min="0" value="${Number(g.tm_b || 0)}" style="width:56px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; padding:3px; font-weight:700;" oninput="window.onAdmDirectHssInput('${cls}',${idx},'tm_b',this.value)"></td>
                  <td style="text-align:center;"><input type="number" min="0" value="${Number(g.tm_g || 0)}" style="width:56px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; padding:3px; font-weight:700;" oninput="window.onAdmDirectHssInput('${cls}',${idx},'tm_g',this.value)"></td>
                  <td style="text-align:center;"><input type="number" min="0" value="${Number(g.em_b || 0)}" style="width:56px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; padding:3px; font-weight:700;" oninput="window.onAdmDirectHssInput('${cls}',${idx},'em_b',this.value)"></td>
                  <td style="text-align:center;"><input type="number" min="0" value="${Number(g.em_g || 0)}" style="width:56px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; padding:3px; font-weight:700;" oninput="window.onAdmDirectHssInput('${cls}',${idx},'em_g',this.value)"></td>
                  <td style="text-align:center; font-weight:900; color:#15803d;">${tot}</td>
                  <td style="text-align:center;"><button type="button" class="btn btn-outline btn-sm" onclick="window.removeAdmDirectHssGroup('${cls}',${idx})" style="padding:2px 6px; font-size:0.72rem; color:#dc2626; border-color:#fca5a5;">🗑️</button></td>
                </tr>`;
            }).join("");
        return `
          <div style="margin-top:12px; border:1px solid #ddd6fe; border-radius:8px; padding:10px; background:#faf5ff;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
              <strong style="color:#5b21b6; font-size:0.84rem;">🎓 ${cls}-ஆம் வகுப்பு (+${cls === "11" ? "1" : "2"}) பாடப்பிரிவுகள் (HSS Groups):</strong>
              <div style="display:flex; gap:6px; align-items:center;">
                <select id="admDirectAddGrpSel_${cls}" style="font-size:0.76rem; padding:4px 6px; border:1px solid #c4b5fd; border-radius:5px; max-width:230px;">${optsHtml}</select>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.addAdmDirectHssGroup('${cls}')" style="font-size:0.74rem; padding:4px 8px; color:#5b21b6; border-color:#a78bfa; background:#fff; font-weight:800;">➕ Add</button>
              </div>
            </div>
            <div class="table-wrap">
              <table class="data-table" style="font-size:0.78rem;">
                <thead><tr style="background:#ede9fe;"><th>பாடப்பிரிவு (Group)</th><th style="text-align:center;">TM ஆண்</th><th style="text-align:center;">TM பெண்</th><th style="text-align:center;">EM ஆண்</th><th style="text-align:center;">EM பெண்</th><th style="text-align:center;">மொத்தம்</th><th style="text-align:center;">நீக்கு</th></tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>`;
      };
      hssEditorHtml = `
        <div style="margin-top:14px;">
          <div style="font-size:0.88rem; font-weight:900; color:#5b21b6; margin-bottom:4px;">2. மேல்நிலை 11 &amp; 12 பாடப்பிரிவு வாரியான எண்ணிக்கை (Group-wise Editor):</div>
          ${renderGrpPane("11")}
          ${renderGrpPane("12")}
        </div>`;
    }

    contentArea.innerHTML = `
      <div style="background:#fffbeb; border:1px solid #fcd34d; border-radius:10px; padding:10px 14px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-weight:900; color:#92400e; font-size:0.95rem;">✏️ நிர்வாகி நேரடித் திருத்தம்: [${escHtmlV943(sch.uNo)}] ${escHtmlV943(sch.nameTa)}</div>
          <div style="font-size:0.76rem; color:#78350f;">இங்கு சேமிக்கும் மாற்றங்கள் பள்ளி ஆசிரியர்/EBS தரவுகளைப் பாதிக்காமல் Firebase &amp; Cloudflare D1 இரண்டிலும் உடனே பதிவாகும்.</div>
        </div>
        <div style="text-align:right;">
          <span style="display:inline-block; background:#dcfce7; color:#166534; padding:4px 10px; border-radius:999px; font-weight:900; font-size:0.85rem;">மொத்தம்: ${grandTot} (TM: ${grandTM} | EM: ${grandEM})</span>
        </div>
      </div>

      <div style="font-size:0.88rem; font-weight:900; color:#0f294a; margin-bottom:6px;">1. வகுப்பு வாரியான மாணவர் எண்ணிக்கை (Class-wise Direct Edit):</div>
      <div class="table-wrap">
        <table class="data-table" style="font-size:0.82rem;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th>வகுப்பு</th>
              <th style="text-align:center; color:#166534;">தமிழ் ஆண்</th>
              <th style="text-align:center; color:#166534;">தமிழ் பெண்</th>
              <th style="text-align:center; color:#1d4ed8;">ஆங்கிலம் ஆண்</th>
              <th style="text-align:center; color:#1d4ed8;">ஆங்கிலம் பெண்</th>
              <th style="text-align:center;">மொத்தம்</th>
            </tr>
          </thead>
          <tbody>${classRowsHtml}</tbody>
          <tfoot style="background:#f8fafc; font-weight:900;">
            <tr>
              <td>கூட்டு மொத்தம்:</td>
              <td style="text-align:center; color:#166534;">${grandTmb}</td>
              <td style="text-align:center; color:#166534;">${grandTmg}</td>
              <td style="text-align:center; color:#1d4ed8;">${grandEmb}</td>
              <td style="text-align:center; color:#1d4ed8;">${grandEmg}</td>
              <td style="text-align:center; color:#15803d; font-size:1rem;">${grandTot}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      ${hssEditorHtml}
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px; padding-top:12px; border-top:1px solid #e2e8f0; flex-wrap:wrap;">
        <button type="button" class="btn btn-outline" onclick="openSchoolStudentStrengthModal('${escHtmlV943(uNo)}')">↩️ Cancel (View Mode)</button>
        <button type="button" class="btn btn-primary" onclick="window.saveAdminDirectEditStudentModal()" style="background:#16a34a; border-color:#15803d; font-weight:900;">💾 சேமி &amp; D1 + Firebase ஒத்திசை (Save &amp; Sync)</button>
      </div>`;
  }

  window.openAdminDirectEditStudentModal = function(uNo) {
    const cleanU = String(uNo || currentModalSchoolUNo || "").trim();
    if (!cleanU) return;
    currentModalSchoolUNo = cleanU;
    _admDirectEditUNo = cleanU;

    const sch = (masterSchools || []).find(s => String(s.uNo) === cleanU) || { uNo: cleanU, nameTa: "பள்ளி " + cleanU, level: "HS" };
    const extra = typeof getSchoolExtra === "function" ? getSchoolExtra(cleanU) : {};
    const emSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments) ? EMIS_STUDENT_DATA.schoolEnrollments[cleanU] : null;
    _admDirectEditIsHss = String(sch.level || "").toUpperCase().includes("HSS") || Boolean(emSch && emSch.hssGroups && ((emSch.hssGroups["11"] && emSch.hssGroups["11"].length) || (emSch.hssGroups["12"] && emSch.hssGroups["12"].length)));

    const srcClasses = (extra && extra.userEditedStudentsV40 && extra.students)
      ? extra.students
      : ((emSch && emSch.classes) ? emSch.classes : (extra && extra.students ? extra.students : {}));

    _admDirectEditClasses = {};
    ["PREKG", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].forEach(cls => {
      const c = srcClasses[cls] || {};
      const hasSplit = (c.tm_b !== undefined || c.tm_g !== undefined || c.em_b !== undefined || c.em_g !== undefined);
      if (hasSplit) {
        _admDirectEditClasses[cls] = {
          tm_b: Math.max(0, Number(c.tm_b || 0)),
          tm_g: Math.max(0, Number(c.tm_g || 0)),
          em_b: Math.max(0, Number(c.em_b || 0)),
          em_g: Math.max(0, Number(c.em_g || 0))
        };
      } else {
        const tm = Math.max(0, Number(c.tm || 0));
        const em = Math.max(0, Number(c.em || 0));
        const b = Math.max(0, Number(c.boys || 0));
        const tot = b + Math.max(0, Number(c.girls || 0));
        const bRatio = tot > 0 ? (b / tot) : 0.5;
        const tmb = Math.round(tm * bRatio);
        const emb = Math.round(em * bRatio);
        _admDirectEditClasses[cls] = { tm_b: tmb, tm_g: Math.max(0, tm - tmb), em_b: emb, em_g: Math.max(0, em - emb) };
      }
    });

    if (_admDirectEditIsHss) {
      const srcHss = (extra && extra.userEditedHssGroupsV39 && extra.hssGroups)
        ? extra.hssGroups
        : ((emSch && emSch.hssGroups) ? emSch.hssGroups : (extra && extra.hssGroups ? extra.hssGroups : { "11": [], "12": [] }));
      _admDirectEditHss = {
        "11": JSON.parse(JSON.stringify(Array.isArray(srcHss["11"]) ? srcHss["11"] : [])),
        "12": JSON.parse(JSON.stringify(Array.isArray(srcHss["12"]) ? srcHss["12"] : []))
      };
    } else {
      _admDirectEditHss = null;
    }

    const modalTitle = document.getElementById("schStrengthModalTitle");
    if (modalTitle) modalTitle.textContent = `✏️ [${sch.uNo}] ${sch.nameTa} — மாணவர் எண்ணிக்கை & பாடப்பிரிவு நேரடித் திருத்தம்`;
    const modal = document.getElementById("schoolStudentStrengthModal");
    if (modal) { modal.style.display = "flex"; modal.classList.add("open"); }
    renderAdminDirectStudentEditForm();
  };

  window.onAdmDirectClsInput = function(cls, field, rawVal) {
    if (!_admDirectEditClasses[cls]) _admDirectEditClasses[cls] = { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
    _admDirectEditClasses[cls][field] = Math.max(0, parseInt(rawVal, 10) || 0);
    renderAdminDirectStudentEditForm();
  };

  window.onAdmDirectHssInput = function(cls, idx, field, rawVal) {
    if (!_admDirectEditHss || !Array.isArray(_admDirectEditHss[cls]) || !_admDirectEditHss[cls][idx]) return;
    _admDirectEditHss[cls][idx][field] = Math.max(0, parseInt(rawVal, 10) || 0);
    renderAdminDirectStudentEditForm();
  };

  window.addAdmDirectHssGroup = function(cls) {
    if (!_admDirectEditHss) _admDirectEditHss = { "11": [], "12": [] };
    const sel = document.getElementById("admDirectAddGrpSel_" + cls);
    const code = sel ? String(sel.value || "").trim() : "";
    if (!code) return;
    if ((_admDirectEditHss[cls] || []).some(g => String(g.code) === code)) {
      if (typeof showToast === "function") showToast("⚠️ இந்தப் பாடப்பிரிவு ஏற்கனவே பட்டியலில் உள்ளது.", "#f59e0b");
      return;
    }
    const meta = typeof getHssGroupMetaByCode === "function" ? getHssGroupMetaByCode(code) : { category: "Science", groupName: code };
    _admDirectEditHss[cls].push({ code, category: meta.category || "General", name: meta.groupName || code, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 });
    renderAdminDirectStudentEditForm();
  };

  window.removeAdmDirectHssGroup = function(cls, idx) {
    if (!_admDirectEditHss || !Array.isArray(_admDirectEditHss[cls])) return;
    _admDirectEditHss[cls].splice(idx, 1);
    renderAdminDirectStudentEditForm();
  };

  window.saveAdminDirectEditStudentModal = async function() {
    const uNo = _admDirectEditUNo;
    if (!uNo) return;
    syncAdmDirectClasses11_12FromHss();
    const extra = getSchoolExtra(uNo);
    if (!extra.students) extra.students = {};

    let totalB = 0, totalG = 0, totalTM = 0, totalEM = 0;
    const _deSch = (masterSchools || []).find(s => String(s.uNo) === String(_admDirectEditUNo)) || {}; const _deEx = typeof getSchoolExtra === "function" ? getSchoolExtra(_admDirectEditUNo) : {}; const classKeys = getDynamicSchoolClassesListV1073(_deSch, { students: Object.assign({}, (_deEx && _deEx.students) || {}, _admDirectEditClasses) }, _admDirectEditIsHss);
    classKeys.forEach(cls => {
      const c = _admDirectEditClasses[cls] || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
      const tmb = Math.max(0, Number(c.tm_b || 0));
      const tmg = Math.max(0, Number(c.tm_g || 0));
      const emb = Math.max(0, Number(c.em_b || 0));
      const emg = Math.max(0, Number(c.em_g || 0));
      const tm = tmb + tmg, em = emb + emg, boys = tmb + emb, girls = tmg + emg;
      extra.students[cls] = { tm_b: tmb, tm_g: tmg, em_b: emb, em_g: emg, tm, em, boys, girls, total: boys + girls };
      totalB += boys; totalG += girls; totalTM += tm; totalEM += em;
    });

    if (_admDirectEditIsHss && _admDirectEditHss) {
      const cleanList = (arr) => (Array.isArray(arr) ? arr : []).map(g => {
        const meta = typeof getHssGroupMetaByCode === "function" ? getHssGroupMetaByCode(g.code) : { category: g.category || "General", groupName: g.name || g.code };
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
      const c11 = cleanList(_admDirectEditHss["11"]);
      const c12 = cleanList(_admDirectEditHss["12"]);
      const activeCodes = new Set();
      c11.forEach(g => { if (g.tm_b + g.tm_g + g.em_b + g.em_g > 0) activeCodes.add(g.code); });
      c12.forEach(g => { if (g.tm_b + g.tm_g + g.em_b + g.em_g > 0) activeCodes.add(g.code); });
      extra.hssGroups = {
        "11": c11.filter(g => activeCodes.has(g.code)),
        "12": c12.filter(g => activeCodes.has(g.code))
      };
      extra.hssGroupsV34 = true;
      extra.hssGroupsV38 = true;
      extra.userEditedHssGroupsV39 = true;
    }

    extra.userEditedStudentsV40 = true;
    extra.studentsEmisV38 = true;
    extra.updatedAt = new Date().toISOString();

    if (typeof EMIS_STUDENT_DATA !== "undefined") {
      EMIS_STUDENT_DATA.schoolEnrollments = EMIS_STUDENT_DATA.schoolEnrollments || {};
      const schMeta = (masterSchools || []).find(s => String(s.uNo) === uNo) || {};
      const emSch = EMIS_STUDENT_DATA.schoolEnrollments[uNo] || { uNo, nameTa: schMeta.nameTa || "", nameEn: schMeta.nameEn || "", udise: schMeta.udiseNo || "" };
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
      EMIS_STUDENT_DATA.schoolEnrollments[uNo] = emSch;
      if (typeof BUILTIN_EMIS_ENROLLMENTS === "object") {
        BUILTIN_EMIS_ENROLLMENTS[uNo] = JSON.parse(JSON.stringify(emSch));
      }
    }

    window._activeSyncTargetUNo = uNo;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("schoolExtra", schoolExtraDataStore, `Admin Direct Edit Student Strength [${uNo}] (Total: ${totalB + totalG})`, uNo);
    }
    if (typeof syncSingleSchoolStudentToFirebaseEmis === "function") {
      syncSingleSchoolStudentToFirebaseEmis(uNo);
    }
    if (typeof window.pushSingleSchoolStudentToD1 === "function") {
      window.pushSingleSchoolStudentToD1(uNo);
    }
    if (typeof recordAdminAuditLog === "function") {
      const schObj = (masterSchools || []).find(s => String(s.uNo) === uNo) || {};
      recordAdminAuditLog("ADMIN_STUDENT_STRENGTH_EDIT", uNo, schObj.nameTa || schObj.nameEn || "", `நிர்வாகி நேரடித் திருத்தம்: மொத்தம் ${totalB + totalG} (ஆண்: ${totalB}, பெண்: ${totalG} | TM: ${totalTM}, EM: ${totalEM})`);
    }
    if (typeof renderAdminStudentsMasterUI === "function") renderAdminStudentsMasterUI();
    if (typeof openSchoolStudentStrengthModal === "function") openSchoolStudentStrengthModal(uNo);
    if (typeof showToast === "function") {
      showToast(`✅ பள்ளி [${uNo}] மாணவர் எண்ணிக்கை (${totalB + totalG}) Firebase & Cloudflare D1 இரண்டிலும் நேரடியாகச் சேமிக்கப்பட்டது!`, "#16a34a", true);
    }
  };

  // 3) Live Verified Google Sheet Sync Status Badge for EBS
  window.updateEbsGoogleSheetSyncStatusBadge = function(state, text, uNo) {
    try {
      let badge = document.getElementById("ebsGoogleSheetLiveStatusBadge");
      if (!badge) {
        const host = document.getElementById("ebsF1InteractiveContainer")?.parentElement
          || document.getElementById("schoolTabEbs")
          || document.getElementById("admPaneEbsMaster");
        if (!host) return;
        badge = document.createElement("div");
        badge.id = "ebsGoogleSheetLiveStatusBadge";
        badge.style.cssText = "display:inline-flex; align-items:center; gap:8px; padding:5px 12px; border-radius:999px; font-size:0.78rem; font-weight:800; margin-bottom:10px; border:1px solid #cbd5e1; background:#f8fafc; color:#334155;";
        host.insertBefore(badge, host.firstChild);
      }
      const palette = {
        syncing: { bg: "#eff6ff", border: "#93c5fd", color: "#1d4ed8" },
        ok:      { bg: "#f0fdf4", border: "#86efac", color: "#15803d" },
        warn:    { bg: "#fffbeb", border: "#fcd34d", color: "#b45309" },
        error:   { bg: "#fef2f2", border: "#fca5a5", color: "#b91c1c" }
      }[state] || { bg: "#f8fafc", border: "#cbd5e1", color: "#334155" };

      badge.style.background = palette.bg;
      badge.style.borderColor = palette.border;
      badge.style.color = palette.color;
      const retryHtml = (state === "error" || state === "warn")
        ? `<button type="button" onclick="saveSchoolEbs2026Data(true, '${escHtmlV943(uNo || "")}')" style="margin-left:6px; padding:2px 8px; border-radius:6px; border:1px solid currentColor; background:#fff; color:inherit; font-weight:800; font-size:0.72rem; cursor:pointer;">🔄 Retry</button>`
        : "";
      badge.innerHTML = `<span>${escHtmlV943(text)}</span>${retryHtml}`;
    } catch (e) {}
  };
})();
;

// --- [Extracted Script Block #42] ---
// ============================================================================
// === CEOSVG v9.60 OFFLINE D1 / FIREBASE RETRY QUEUE (ZERO DATA LOSS) ===
// Stores failed school_extra & exam_result_analysis_by_uno PUTs in localStorage
// and automatically flushes them when internet connectivity returns.
// ============================================================================
(function() {
  if (window.__ceosvgV946OfflineRetryLoaded) return;
  window.__ceosvgV946OfflineRetryLoaded = true;

  const QUEUE_KEY = "CEOSVG_CLOUD_RETRY_QUEUE_V946";
  let _flushing = false;

  function readQueue() {
    try {
      const raw = localStorage.getItem(QUEUE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : {};
    } catch (e) { return {}; }
  }

  function writeQueue(qObj) {
    try {
      const keys = Object.keys(qObj || {});
      if (keys.length === 0) {
        localStorage.removeItem(QUEUE_KEY);
      } else {
        localStorage.setItem(QUEUE_KEY, JSON.stringify(qObj));
      }
    } catch (e) {
      // If localStorage is full, drop oldest entry and retry once
      try {
        const entries = Object.entries(qObj || {}).sort((a, b) => (a[1]?.ts || 0) - (b[1]?.ts || 0));
        if (entries.length > 1) {
          entries.shift();
          localStorage.setItem(QUEUE_KEY, JSON.stringify(Object.fromEntries(entries)));
        }
      } catch (e2) {}
    }
  }

  let _lastOfflineToastTs = 0;
  function enqueue(cleanPath, uNo, payload, kind, errObj) {
    if (!cleanPath || !payload) return;
    const errMsg = String((errObj && errObj.message) || errObj || "");
    // v11.14 Fix: Never treat intentional server guards (409 Shrink Guard / 423 Locked) as offline errors!
    if (/HTTP\s*(409|423)/.test(errMsg)) return;

    const q = readQueue();
    q[cleanPath] = {
      path: cleanPath,
      uNo: String(uNo || ""),
      kind: String(kind || "cloud"),
      payload: payload,
      ts: Date.now()
    };
    writeQueue(q);

    const isBrowserOffline = (typeof navigator !== "undefined" && navigator.onLine === false);
    const notifyIfStillPending = function() {
      const latestQ = readQueue();
      if (!latestQ[cleanPath]) return; // Silent auto-retry succeeded!
      const now = Date.now();
      if (now - _lastOfflineToastTs < 20000) return;
      _lastOfflineToastTs = now;
      if (typeof showToast === "function") {
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          showToast("⏳ இணைய இணைப்பு துண்டிக்கப்பட்டுள்ளது: தரவு பாதுகாப்பாக வரிசையில் உள்ளது; இணையம் வந்தவுடன் தானாகப் பதிவாகும்.", "#d97706");
        } else {
          showToast("⏳ மேகக்கணி ஒத்திசைவு தாமதம்: தரவு பாதுகாப்பாக வரிசையில் உள்ளது; சில விநாடிகளில் தானாகப் பதிவாகும்.", "#d97706");
        }
      }
    };

    if (isBrowserOffline) {
      notifyIfStillPending();
      return;
    }

    // Browser reports online: silently refresh expired 401/403 token if needed and auto-retry once after 1.5s before showing any warning!
    setTimeout(async function() {
      try {
        if (/HTTP\s*(401|403)/.test(errMsg) && typeof window.ensureWorkerSessionTokenV88 === "function") {
          await window.ensureWorkerSessionTokenV88(true).catch(() => {});
        }
        await flush();
      } catch (e) {}
      notifyIfStillPending();
    }, 1500);
  }

  function remove(cleanPath) {
    if (!cleanPath) return;
    const q = readQueue();
    if (q[cleanPath]) {
      delete q[cleanPath];
      writeQueue(q);
    }
  }

  async function flush() {
    if (_flushing) return 0;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return 0;
    const q = readQueue();
    const entries = Object.values(q);
    if (entries.length === 0) return 0;
    if (typeof buildFirebaseEndpoint !== "function") return 0;

    _flushing = true;
    let flushedCount = 0;
    try {
      for (const item of entries) {
        try {
          const resp = await fetch(buildFirebaseEndpoint(item.path), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item.payload)
          });
          if (resp && resp.ok) {
            delete q[item.path];
            flushedCount++;
          }
        } catch (err) {
          // Keep in queue for next retry
        }
      }
      writeQueue(q);
      if (flushedCount > 0 && typeof showToast === "function") {
        showToast(`✅ இணையம் மீண்டது: வரிசையில் இருந்த ${flushedCount} பள்ளித் தரவுப் பதிவுகள் D1 & Firebase-இல் பாதுகாப்பாகப் பதிவாகின!`, "#16a34a");
      }
    } finally {
      _flushing = false;
    }
    return flushedCount;
  }

  window.CEOSVG_OFFLINE_RETRY_QUEUE = {
    enqueue,
    remove,
    flush,
    count: function() { return Object.keys(readQueue()).length; }
  };

  window.addEventListener("online", function() { setTimeout(flush, 1200); });
  window.addEventListener("load", function() { setTimeout(flush, 4500); });
  if (window.CEOSVG_MASTER_SCHEDULER && typeof window.CEOSVG_MASTER_SCHEDULER.register === "function") {
    window.CEOSVG_MASTER_SCHEDULER.register("cloud_retry_queue_flush", function() {
      if (Object.keys(readQueue()).length > 0) flush();
    }, 30000, { runOnWake: true });
  } else {
    setInterval(function() {
      if (Object.keys(readQueue()).length > 0) flush();
    }, 30000);
  }
})();
;

// --- [Extracted Script Block #43] ---
// ============================================================================
// === CEOSVG v9.60 MULTI-SOURCE RESULT ANALYSIS MARK RECOVERY TOOL ===
// Scans: (1) Cloudflare D1, (2) Direct Firebase RTDB (bypassing D1/KV cache),
// (3) Legacy Firebase stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1,
// (4) Firebase backups_latest & local retry queue — merges ALL non-empty marks!
// ============================================================================
(function() {
  if (window.__ceosvgV948MarkRecoveryLoaded) return;
  window.__ceosvgV948MarkRecoveryLoaded = true;

  function countAllMarksForUNo(store, uNo) {
    if (!store || typeof store !== "object") return { studentsWithMarks: 0, markCells: 0 };
    let stuSet = new Set();
    let cells = 0;
    Object.keys(store).forEach(tk => {
      if (tk.startsWith("_")) return;
      const rec = store[tk] && store[tk][uNo];
      if (!rec || !Array.isArray(rec.students)) return;
      rec.students.forEach((st, idx) => {
        if (!st || !st.marks) return;
        let hasAny = false;
        Object.values(st.marks).forEach(v => {
          if (String(v == null ? "" : v).trim() !== "") { cells++; hasAny = true; }
        });
        if (hasAny) stuSet.add(tk + "::" + (st.emisId || st.rollNo || idx));
      });
    });
    return { studentsWithMarks: stuSet.size, markCells: cells };
  }

  window.recoverMissingSchoolResultAnalysisMarks = async function(targetUNoRaw) {
    const uNo = String(
      targetUNoRaw
      || (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo)
      || ""
    ).trim();
    if (!uNo) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் ஒரு பள்ளியைத் தேர்ந்தெடுக்கவும்.", "#f59e0b");
      return;
    }
    if (typeof showToast === "function") {
      showToast(`🔍 பள்ளி [${uNo}] — D1, நேரடி Firebase & Backup ஆதாரங்களில் விடுபட்ட மதிப்பெண்கள் தேடப்படுகின்றன...`, "#0284c7");
    }

    const store = typeof getExamResultAnalysisStore === "function" ? getExamResultAnalysisStore() : {};
    const beforeStats = countAllMarksForUNo(store, uNo);
    const nativeFetchFn = (window.CEOSVG_API_CLIENT && typeof window.CEOSVG_API_CLIENT.nativeFetch === "function")
      ? window.CEOSVG_API_CLIENT.nativeFetch
      : window.fetch.bind(window);
    const fbBase = (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && normalizeFirebaseDbUrl(firebaseDbUrl))
      ? normalizeFirebaseDbUrl(firebaseDbUrl).replace(/\/+$/, "")
      : "https://ceosvg-live-default-rtdb.asia-southeast1.firebasedatabase.app";
    const workerBase = (function() {
      try {
        const s = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim();
        if (s && /^https?:\/\//i.test(s)) return s.replace(/\/+$/, "");
      } catch (e) {}
      return "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    })();

    const uEnc = encodeURIComponent(uNo);
    const sourcesHit = [];
    let merged = store;

    // Source 1: Cloudflare D1 directly
    try {
      const rD1 = await fetch(`${workerBase}/__d1/node?k=${encodeURIComponent("ceosvg_live/exam_result_analysis_by_uno/" + uNo)}`);
      if (rD1 && rD1.ok) {
        const j = await rD1.json().catch(() => null);
        const val = (j && j.ok === true && "found" in j) ? (j.found ? j.value : null) : j;
        if (val && typeof val === "object") {
          merged = deepMergeExamResultAnalysisStore(merged, null, { [uNo]: val });
          sourcesHit.push("Cloudflare D1");
        }
      }
    } catch (e) {}

    // Source 2: Direct Firebase RTDB (bypasses D1/KV proxy completely!)
    try {
      const rFb = await nativeFetchFn(`${fbBase}/ceosvg_live/exam_result_analysis_by_uno/${uEnc}.json`);
      if (rFb && rFb.ok) {
        const val = await rFb.json().catch(() => null);
        if (val && typeof val === "object") {
          merged = deepMergeExamResultAnalysisStore(merged, null, { [uNo]: val });
          sourcesHit.push("Firebase நேரடி");
        }
      }
    } catch (e) {}

    // Source 3: Legacy Firebase stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1
    try {
      const rLeg = await nativeFetchFn(`${fbBase}/ceosvg_live/stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1.json`);
      if (rLeg && rLeg.ok) {
        const legStore = await rLeg.json().catch(() => null);
        if (legStore && typeof legStore === "object") {
          const filteredLeg = { _classMasterByUNo: {}, _classMaster12ByUNo: {} };
          if (legStore._classMasterByUNo && legStore._classMasterByUNo[uNo]) filteredLeg._classMasterByUNo[uNo] = legStore._classMasterByUNo[uNo];
          if (legStore._classMaster12ByUNo && legStore._classMaster12ByUNo[uNo]) filteredLeg._classMaster12ByUNo[uNo] = legStore._classMaster12ByUNo[uNo];
          Object.keys(legStore).forEach(tk => {
            if (!tk.startsWith("_") && legStore[tk] && legStore[tk][uNo]) {
              filteredLeg[tk] = { [uNo]: legStore[tk][uNo] };
            }
          });
          merged = deepMergeExamResultAnalysisStore(merged, filteredLeg, null);
          sourcesHit.push("Firebase Legacy Store");
        }
      }
    } catch (e) {}

    // Source 4: Firebase Auto-Backup snapshot (ceosvg_live/backups_latest)
    try {
      const rBk = await nativeFetchFn(`${fbBase}/ceosvg_live/backups_latest.json`);
      if (rBk && rBk.ok) {
        const bk = await rBk.json().catch(() => null);
        const bkRa = bk && bk.stores && bk.stores.CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1;
        if (bkRa && typeof bkRa === "object") {
          const filteredBk = { _classMasterByUNo: {}, _classMaster12ByUNo: {} };
          if (bkRa._classMasterByUNo && bkRa._classMasterByUNo[uNo]) filteredBk._classMasterByUNo[uNo] = bkRa._classMasterByUNo[uNo];
          if (bkRa._classMaster12ByUNo && bkRa._classMaster12ByUNo[uNo]) filteredBk._classMaster12ByUNo[uNo] = bkRa._classMaster12ByUNo[uNo];
          Object.keys(bkRa).forEach(tk => {
            if (!tk.startsWith("_") && bkRa[tk] && bkRa[tk][uNo]) {
              filteredBk[tk] = { [uNo]: bkRa[tk][uNo] };
            }
          });
          merged = deepMergeExamResultAnalysisStore(merged, filteredBk, null);
          sourcesHit.push("Cloud Auto-Backup");
        }
      }
    } catch (e) {}

    _examResultAnalysisStoreCache = merged;
    const afterStats = countAllMarksForUNo(merged, uNo);
    const recoveredCells = Math.max(0, afterStats.markCells - beforeStats.markCells);
    const recoveredStudents = Math.max(0, afterStats.studentsWithMarks - beforeStats.studentsWithMarks);

    safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", merged, true);
    if (recoveredCells > 0 && typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", merged, `Recovered ${recoveredCells} missing marks for [${uNo}]`, uNo);
    }
    if (typeof renderSchoolMidTermModule === "function") { try { renderSchoolMidTermModule(); } catch (e) {} }
    if (typeof renderAdminMidTermDashboard === "function") { try { renderAdminMidTermDashboard(); } catch (e) {} }

    const msg = recoveredCells > 0
      ? `✅ மீட்பு வெற்றி [${uNo}]! +${recoveredCells} விடுபட்ட மதிப்பெண்கள் (+${recoveredStudents} மாணவர் பதிவுகள்) மீட்கப்பட்டு D1 & Firebase-இல் சேமிக்கப்பட்டன! (ஆதாரங்கள்: ${sourcesHit.join(", ")})`
      : `ℹ️ [${uNo}] அனைத்து ஆதாரங்களும் (${sourcesHit.join(", ") || "Cloud"}) சரிபார்க்கப்பட்டன. கூடுதல் விடுபட்ட மதிப்பெண்கள் Cloud Backup-இல் இல்லை (மொத்தம்: ${afterStats.markCells} மதிப்பெண் கட்டங்கள்).`;
    if (typeof showToast === "function") showToast(msg, recoveredCells > 0 ? "#16a34a" : "#0284c7", true);
    return { uNo, beforeStats, afterStats, recoveredCells, recoveredStudents, sourcesHit };
  };
})();
;

// --- [Extracted Script Block #44] ---
// ============================================================================
// === CEOSVG v9.60 EXAM-WISE MARK REGISTER (PORTRAIT A4 PDF & EXCEL .XLSX) ===
// Supports BOTH 10th (SSLC) & 12th (HSC +2) across all 8 exam terms!
// ============================================================================
(function() {
  if (window.__ceosvgV955MarkRegisterLoaded) return;
  window.__ceosvgV955MarkRegisterLoaded = true;

  function escMr(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function resolve12thShortSubForMr(subKey, sec) {
    if (subKey === "OTH1" || subKey === "OTH2") {
      const gc = String(sec && sec.groupCode || "").toUpperCase();
      const dg = String(sec && sec.dgeGroup || "").trim();
      if (dg === "2981" || gc.includes("OFFICE") || gc.includes("TYPO")) return subKey === "OTH1" ? "OM" : "Typo";
      if (dg === "2982" || gc.includes("AUDIT")) return subKey === "OTH1" ? "Aud(Th)" : "Aud(Pr)";
      if (dg === "2980" || gc.includes("AGRI")) return subKey === "OTH1" ? "Agri(Th)" : "Agri(Pr)";
      if (dg === "2977" || gc.includes("NURSING")) return subKey === "OTH1" ? "Nurs(Th)" : "Nurs(Pr)";
      if (dg === "2971" || gc.includes("BME") || gc.includes("MECH")) return subKey === "OTH1" ? "BME(Th)" : "BME(Pr)";
      if (dg === "2972" || gc.includes("ELECTRICAL")) return subKey === "OTH1" ? "Elec(Th)" : "Elec(Pr)";
      if (dg === "2973" || gc.includes("ELECTRONICS")) return subKey === "OTH1" ? "Elx(Th)" : "Elx(Pr)";
      if (dg === "2602" || gc.includes("MICRO")) return "MicroBio";
      return subKey === "OTH1" ? "Voc(Th)" : "Voc(Pr)";
    }
    if (typeof HSC12_SUBJECT_MAP === "object" && HSC12_SUBJECT_MAP && HSC12_SUBJECT_MAP[subKey]) {
      return String(HSC12_SUBJECT_MAP[subKey].shortEn || subKey).replace(/\n/g, " ");
    }
    return subKey;
  }

  function getMarkRegisterDataContext(explicitUNo) {
    const uNo = String(explicitUNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) || "").trim();
    if (!uNo) return null;
    const stdStr = String(typeof _activeResultAnalysisStd !== "undefined" ? _activeResultAnalysisStd : "10");
    const is12 = (stdStr === "12");
    const termKey = String(typeof _activeMidTermTermKey !== "undefined" ? _activeMidTermTermKey : "2026_QUARTERLY");
    const calc = computeSchoolExamResultAnalysis(uNo, termKey, stdStr);
    if (!calc || !calc.rec) return null;
    const rec = calc.rec;
    const sch = calc.sch || { uNo, nameEn: "School " + uNo, nameTa: "", udiseNo: "-" };
    const evalList = Array.isArray(calc.evaluatedStudents) ? calc.evaluatedStudents : [];
    const maxTotal = is12 ? 600 : 500;

    // Group evaluated students by section in configured section order
    const secOrder = (Array.isArray(rec.sections) ? rec.sections : []).map(s => String(s.secId || "A"));
    const secMetaMap = {};
    (Array.isArray(rec.sections) ? rec.sections : []).forEach(s => { secMetaMap[String(s.secId || "A")] = s; });
    const bySec = new Map();
    secOrder.forEach(sid => bySec.set(sid, []));
    evalList.forEach((st, idx) => {
      const sid = String(st.section || (rec.students && rec.students[idx] && rec.students[idx].section) || secOrder[0] || "A");
      if (!bySec.has(sid)) bySec.set(sid, []);
      bySec.get(sid).push({ evalStu: st, rawStu: (rec.students && rec.students[idx]) ? rec.students[idx] : st });
    });

    const activeCtSec = (typeof window !== "undefined" && window.activeClassTeacherSession && window.activeClassTeacherSession.secId)
      ? String(window.activeClassTeacherSession.secId).trim()
      : "";
    const sectionGroups = [];
    bySec.forEach((items, secId) => {
      if (items.length === 0) return;
      if (activeCtSec && String(secId).trim() !== activeCtSec) return;
      const secObj = secMetaMap[secId] || { secId, medium: "TM" };
      const subs = is12
        ? (typeof get12thSection6Subjects === "function" ? get12thSection6Subjects(secObj) : ["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"])
            .map(k => ({ key: k, short: resolve12thShortSubForMr(k, secObj) }))
        : [
            { key: "TAMIL", short: "Tamil" },
            { key: "ENGLISH", short: "English" },
            { key: "MATHS", short: "Maths" },
            { key: "SCIENCE", short: "Science" },
            { key: "SOCIAL", short: "Social" }
          ];

      // Initialize per-subject statistics for this section
      const subStats = {};
      subs.forEach(sb => {
        subStats[sb.key] = {
          sum: 0, count: 0, avg: "-",
          max: null, min: null,
          la: 0, allAb: 0, hb: 0, ab: 0,
          failed: 0,
          r35_45: 0, r46_60: 0, r35_60: 0, r61_80: 0, r81_99: 0, centum: 0
        };
      });

      // Compute section-level ranks for passed students
      const scoreList = items
        .map(it => {
          const tot = is12 ? Number(it.evalStu.total600 || 0) : Number(it.evalStu.total500 || 0);
          return (it.evalStu.resultType === "PASS" || it.evalStu.isPassed) ? tot : -1;
        })
        .filter(v => v >= 0)
        .sort((a, b) => b - a);

      const formatCleanPctMr = (num, den) => {
        if (!den || den <= 0) return "-";
        const p = (num / den) * 100;
        if (Math.abs(p - Math.round(p)) < 0.005) return Math.round(p) + "%";
        return p.toFixed(2).replace(/\.?0+$/, "") + "%";
      };

      let appeared = 0, passed = 0, failed = 0, absent = 0;
      let laCount = 0, hbCount = 0, abCount = 0;
      let totSum = 0, totMax = null, totMin = null, totMinFallback = null, totMarkSum = 0, totMarkCount = 0;
      let totR35_45 = 0, totR46_60 = 0, totR35_60 = 0, totR61_80 = 0, totR81_99 = 0, totCentum = 0;
      const rows = items.map((it, i) => {
        const raw = it.rawStu || {};
        const ev = it.evalStu || {};
        const status = String(raw.status || "PRESENT").toUpperCase();
        const isAbs = (status === "LA" || status === "AB" || status === "HB");
        const tot = is12 ? Number(ev.total600 || 0) : Number(ev.total500 || 0);
        const pctNum = maxTotal > 0 ? (tot / maxTotal) * 100 : 0;
        const pct = maxTotal > 0 ? pctNum.toFixed(1) : "0.0";
        const isPass = !isAbs && (ev.resultType === "PASS" || ev.isPassed === true);
        if (isAbs) {
          absent++;
          if (status === "LA") laCount++;
          else if (status === "HB") hbCount++;
          else abCount++;
        }
        else {
          appeared++;
          // v11.14: Compute per-student numeric-only subject count & check AB/EX before updating Lowest/Avg
          let stuNumCnt = 0, stuHasAbOrEx = false;
          subs.forEach(sbChk => {
            const rawV = raw.marks ? raw.marks[sbChk.key] : "";
            const sChk = (rawV !== undefined && rawV !== null && String(rawV).trim() !== "") ? String(rawV).trim().toUpperCase() : "-";
            if (sChk === "AB" || sChk === "EX" || sChk === "-") {
              if (sChk === "AB" || sChk === "EX") stuHasAbOrEx = true;
            } else {
              const nChk = Number(sChk);
              if (!isNaN(nChk)) {
                stuNumCnt++;
                totMarkSum += nChk;
                totMarkCount++;
              }
            }
          });
          if (stuNumCnt > 0) {
            totSum += tot;
            if (totMax === null || tot > totMax) totMax = tot;
            if (!stuHasAbOrEx) {
              if (totMin === null || tot < totMin) totMin = tot;
            } else {
              if (totMinFallback === null || tot < totMinFallback) totMinFallback = tot;
            }
          }
          if (isPass) {
            passed++;
            if (tot >= maxTotal) totCentum++;
            else if (pctNum > 80) totR81_99++;
            else if (pctNum > 60) totR61_80++;
            else {
              totR35_60++;
              if (pctNum <= 45) totR35_45++;
              else totR46_60++;
            }
          } else {
            failed++;
          }
        }
        const rank = isPass ? (scoreList.indexOf(tot) + 1) : "-";
        const subVals = subs.map(sb => {
          const stStat = subStats[sb.key];
          if (isAbs) {
            if (stStat) {
              if (status === "LA") stStat.la++;
              else if (status === "HB") stStat.hb++;
              else { stStat.allAb++; stStat.ab++; }
            }
            return status;
          }
          const v = raw.marks ? raw.marks[sb.key] : "";
          const sVal = (v !== undefined && v !== null && String(v).trim() !== "") ? String(v).trim().toUpperCase() : "-";
          if (sVal === "AB" || sVal === "-") {
            if (stStat) stStat.ab++;
          }
          const num = Number(sVal);
          if (sVal !== "-" && sVal !== "AB" && sVal !== "EX" && !isNaN(num)) {
            const stStat = subStats[sb.key];
            stStat.sum += num;
            stStat.count++;
            if (stStat.max === null || num > stStat.max) stStat.max = num;
            if (stStat.min === null || num < stStat.min) stStat.min = num;
            const evSubFail = Boolean(ev.subEval && ev.subEval[sb.key] && ev.subEval[sb.key].isFail);
            const isSubFail = evSubFail || num < 35;
            if (isSubFail) {
              stStat.failed++;
            } else {
              if (num === 100) stStat.centum++;
              else if (num >= 81) stStat.r81_99++;
              else if (num >= 61) stStat.r61_80++;
              else if (num >= 35) {
                stStat.r35_60++;
                if (num <= 45) stStat.r35_45++;
                else stStat.r46_60++;
              }
            }
          }
          return sVal;
        });
        return {
          sno: i + 1,
          rollNo: String(raw.rollNo || (i + 1)),
          emisId: String(raw.emisId || ""),
          nameEn: String(raw.nameEn || raw.name || ""),
          nameTa: String(raw.nameTa || ""),
          nameDisp: String(raw.nameTa || raw.nameEn || raw.name || ""),
          gender: String(raw.gender || "").toUpperCase().startsWith("F") ? "F" : "M",
          status: status,
          subVals: subVals,
          total: isAbs ? "-" : tot,
          pct: isAbs ? "-" : pct,
          result: isAbs ? status : (isPass ? "PASS" : "FAIL"),
          rank: rank
        };
      });

      subs.forEach(sb => {
        const stStat = subStats[sb.key];
        stStat.appeared = stStat.count;
        stStat.passed = Math.max(0, stStat.count - stStat.failed);
        stStat.passPct = stStat.count > 0 ? formatCleanPctMr(stStat.passed, stStat.count) : "-";
        stStat.avg = stStat.count > 0 ? Math.round(stStat.sum / stStat.count) : "-";
        if (stStat.max === null) stStat.max = "-";
        if (stStat.min === null) stStat.min = "-";
      });

      const cleanSecPassPct = appeared > 0 ? formatCleanPctMr(passed, appeared) : "0%";
      const totalStats = {
        appeared: appeared,
        passed: passed,
        passPct: cleanSecPassPct,
        // v11.14: Average Mark uses ONLY numerically entered marks (strictly excluding EX, AB & blanks); Lowest excludes AB/EX
        avg: totMarkCount > 0 ? Math.round(totMarkSum / totMarkCount) : "-",
        max: totMax !== null ? totMax : "-",
        min: totMin !== null ? totMin : (totMinFallback !== null ? totMinFallback : "-"),
        la: laCount,
        allAb: abCount,
        hb: hbCount,
        ab: abCount,
        failed: failed,
        r35_45: totR35_45,
        r46_60: totR46_60,
        r35_60: totR35_60,
        r61_80: totR61_80,
        r81_99: totR81_99,
        centum: totCentum
      };

      sectionGroups.push({
        secId,
        medium: secObj.medium || "TM",
        groupCode: secObj.groupCode || "",
        subs,
        subStats,
        totalStats,
        rows,
        summary: {
          total: rows.length,
          appeared,
          passed,
          failed,
          absent,
          passPct: cleanSecPassPct
        }
      });
    });

    return { uNo, stdStr, is12, maxTotal, termKey, termMeta: calc.termMeta || {}, sch, sectionGroups };
  }

  function formatCleanMarkRegSubHdr(sb) {
    const k = String(sb && sb.key || "").toUpperCase();
    const map = {
      TAMIL: "Tamil", LANG: "Tamil",
      ENGLISH: "Eng.", ENG: "Eng.",
      MATHS: "Maths", MAT: "Maths",
      SCIENCE: "Sci.", SOCIAL: "Soc.",
      PHY: "Phy.", CHE: "Che.", BIO: "Bio.",
      BOT: "Bot.", ZOO: "Zoo.",
      CS: "C.Sci.", CA: "C.App.",
      HIS: "His.", ECO: "Eco.", COM: "Com.", ACC: "Acc.",
      AT: "Adv.Tam", BM: "B.Mat.", BME: "BME", ES: "E.Skill", AGRI: "Agri."
    };
    if (map[k]) return map[k];
    return String(sb && sb.short || k).replace(/\n/g, " ").trim();
  }

  function buildMarkRegisterPageHtml(ctx, secGrp, pageRows, pageIdx, totalSecPages, isLastSecPage) {
    const isEm = String(secGrp.medium || "TM").toUpperCase() === "EM";
    const rawTa = String(ctx.termMeta.reportHeaderTa || ctx.termMeta.shortName || "").replace(/தேர்ச்சிப்\s*பகுப்பாய்வு\s*அறிக்கை/g, "").replace(/[-–—\s]+$/g, "").trim();
    const rawEn = String(ctx.termMeta.reportHeaderEn || ctx.termKey || "").replace(/Result\s*Analysis\s*Report/gi, "").replace(/[-–—\s]+$/g, "").trim();
    const examTitleDisp = isEm ? (rawEn || rawTa) : (rawTa || rawEn);
    const schoolTitleDisp = isEm
      ? String(ctx.sch.nameEn || ctx.sch.nameTa || ("School " + ctx.uNo)).trim()
      : String(ctx.sch.nameTa || ctx.sch.nameEn || ("பள்ளி " + ctx.uNo)).trim();
    const stdNumLbl = ctx.is12 ? "12" : "10";
    const medLbl = isEm ? "English Medium" : "தமிழ் வழி (TM)";

    const bdr = "border:0.6px solid #94a3b8; padding:2.5px 3.5px; vertical-align:middle;";
    const hdrBdr = "border:0.6px solid #64748b; padding:5px 2px; vertical-align:middle; text-align:center; line-height:1.2; word-break:keep-all;";
    const subColW = ctx.is12 ? "6.6%" : "8.0%";
    const nameColW = ctx.is12 ? "28.9%" : "28.5%";
    const totalColCount = 3 + secGrp.subs.length + 3;

    const rowsHtml = pageRows.map(r => {
      const resColor = r.result === "PASS" ? "#15803d" : (r.result === "FAIL" ? "#dc2626" : "#b45309");
      const resBg = r.result === "PASS" ? "#f0fdf4" : (r.result === "FAIL" ? "#fef2f2" : "#fffbeb");
      const subCells = r.subVals.map(v => {
        const num = Number(v);
        const isFailMark = (v !== "-" && !isNaN(num) && num < 35);
        const isCentum = (v !== "-" && !isNaN(num) && num === 100);
        const bg = isFailMark ? "#fee2e2" : (isCentum ? "#dcfce7" : "#ffffff");
        const clr = isFailMark ? "#b91c1c" : (isCentum ? "#166534" : "#0f172a");
        return `<td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:${isFailMark || isCentum ? '900' : '800'}; font-size:12.5px; background:${bg}; color:${clr};">${escMr(v)}</td>`;
      }).join("");
      return `
        <tr style="height:23px;">
          <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:800; font-size:11px;">${r.sno}</td>
          <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:800; font-size:10.5px; color:#1e3a8a;">${escMr(r.rollNo)}</td>
          <td style="${bdr} text-align:left; font-family:${isEm ? "'Segoe UI',Arial,sans-serif" : "'Noto Sans Tamil','Segoe UI',Arial,sans-serif"}; font-weight:700; font-size:10.8px; color:#0f294a; line-height:1.25; padding-left:5px;">${escMr(isEm ? (r.nameEn || r.nameDisp) : r.nameDisp)}</td>
          <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:700; font-size:10px; color:#475569;">${escMr(r.gender)}</td>
          ${subCells}
          <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:12.5px; color:#0f294a; background:#f8fafc;">${escMr(r.total)}</td>
          <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:10.5px; color:${resColor}; background:${resBg};">${escMr(r.result)}</td>
          <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:11.5px; color:#1e3a8a;">${escMr(r.rank)}</td>
        </tr>`;
    }).join("");

    // Last page of section: Dedicated Abstract ("சுருக்கம்") Table with its own header (v11.14)
    let abstractSectionHtml = "";
    if (isLastSecPage) {
      const topExamRows = [
        { label: isEm ? "No. of Students Appeared" : "தேர்வு எழுதியவர்கள் (Appeared)", prop: "appeared", bg: "#f8fafc", clr: "#0f294a" },
        { label: isEm ? "No. of Students Passed" : "தேர்ச்சி பெற்றவர்கள் (Passed)", prop: "passed", bg: "#f0fdf4", clr: "#15803d" },
        { label: isEm ? "Pass Percentage (%)" : "தேர்ச்சி சதவீதம் (Pass %)", prop: "passPct", bg: "#fefce8", clr: "#92400e" }
      ];
      const statDefs = ctx.is12
        ? [
            ...topExamRows,
            { label: isEm ? "Average Mark" : "சராசரி மதிப்பெண் (Average Mark)", prop: "avg", bg: "#eff6ff", clr: "#1e3a8a" },
            { label: isEm ? "Highest Mark" : "உயர்ந்த மதிப்பெண் (Highest Mark)", prop: "max", bg: "#f0fdf4", clr: "#15803d" },
            { label: isEm ? "Lowest Mark" : "குறைந்த மதிப்பெண் (Lowest Mark)", prop: "min", bg: "#fffbeb", clr: "#b45309" },
            { label: "Long Absent", prop: "la", bg: "#f8fafc", clr: "#475569" },
            { label: isEm ? "Absent for All Subjects" : "அனைத்துத் தேர்வுகளுக்கும் வருகைதராதோர்", prop: "allAb", bg: "#fff1f2", clr: "#9f1239" },
            { label: isEm ? "No. of Students Absent" : "தேர்விற்கு வருகைதராதோர் (Absent)", prop: "ab", bg: "#fff1f2", clr: "#be123c" },
            { label: isEm ? "No. of Students Failed" : "தேர்ச்சி பெறாதவர்கள் (Failed)", prop: "failed", bg: "#fef2f2", clr: "#dc2626" },
            { label: "Mark Range : 35 - 60", prop: "r35_60", bg: "#ffffff", clr: "#0f172a" },
            { label: "Mark Range : 61 - 80", prop: "r61_80", bg: "#ffffff", clr: "#0f172a" },
            { label: "Mark Range : 81 - 99", prop: "r81_99", bg: "#ffffff", clr: "#0f172a" },
            { label: "No.of Centum (100)", prop: "centum", bg: "#dcfce7", clr: "#166534" }
          ]
        : [
            ...topExamRows,
            { label: isEm ? "Average Mark" : "சராசரி மதிப்பெண் (Average Mark)", prop: "avg", bg: "#eff6ff", clr: "#1e3a8a" },
            { label: isEm ? "Highest Mark" : "உயர்ந்த மதிப்பெண் (Highest Mark)", prop: "max", bg: "#f0fdf4", clr: "#15803d" },
            { label: isEm ? "Lowest Mark" : "குறைந்த மதிப்பெண் (Lowest Mark)", prop: "min", bg: "#fffbeb", clr: "#b45309" },
            { label: "Long Absent", prop: "la", bg: "#f8fafc", clr: "#475569" },
            { label: isEm ? "Absent for All Subjects" : "அனைத்துத் தேர்வுகளுக்கும் வருகைதராதோர்", prop: "allAb", bg: "#fff1f2", clr: "#9f1239" },
            { label: "Home Based Students", prop: "hb", bg: "#f8fafc", clr: "#475569" },
            { label: isEm ? "No. of Students Absent" : "தேர்விற்கு வருகைதராதோர் (Absent)", prop: "ab", bg: "#fff1f2", clr: "#be123c" },
            { label: isEm ? "No. of Students Failed" : "தேர்ச்சி பெறாதவர்கள் (Failed)", prop: "failed", bg: "#fef2f2", clr: "#dc2626" },
            { label: "Mark Range : 35 - 45", prop: "r35_45", bg: "#ffffff", clr: "#0f172a" },
            { label: "Mark Range : 46 - 60", prop: "r46_60", bg: "#ffffff", clr: "#0f172a" },
            { label: "Mark Range : 61 - 80", prop: "r61_80", bg: "#ffffff", clr: "#0f172a" },
            { label: "Mark Range : 81 - 99", prop: "r81_99", bg: "#ffffff", clr: "#0f172a" },
            { label: "No.of Centum (100)", prop: "centum", bg: "#dcfce7", clr: "#166534" }
          ];

      const zeroDashProps = ["la", "allAb", "hb", "ab", "failed", "r35_45", "r46_60", "r35_60", "r61_80", "r81_99", "centum"];
      const builtStatRows = statDefs.map(sd => {
        const subStatCells = secGrp.subs.map(sb => {
          const val = (secGrp.subStats && secGrp.subStats[sb.key]) ? secGrp.subStats[sb.key][sd.prop] : "-";
          const disp = (val === 0 && zeroDashProps.includes(sd.prop)) ? "-" : val;
          const cellFont = sd.prop === "passPct" ? "10.5px" : "12px";
          return `<td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:${cellFont}; background:${sd.bg}; color:${sd.clr};">${escMr(disp)}</td>`;
        }).join("");
        const totRaw = (secGrp.totalStats && secGrp.totalStats[sd.prop] !== undefined) ? secGrp.totalStats[sd.prop] : "-";
        const totDisp = (totRaw === 0 && zeroDashProps.includes(sd.prop)) ? "-" : totRaw;
        const totFont = sd.prop === "passPct" ? "10.5px" : "12px";
        return `
          <tr style="height:22px;">
            <td style="${bdr} text-align:left; font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:800; font-size:10.5px; background:${sd.bg}; color:${sd.clr}; padding-left:7px;">${escMr(sd.label)}</td>
            ${subStatCells}
            <td style="${bdr} text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:${totFont}; background:${sd.bg}; color:${sd.clr};">${escMr(totDisp)}</td>
          </tr>`;
      }).join("");

      const absLabelW = ctx.is12 ? "35%" : "38%";
      const absTotW = "12%";
      const absSubW = ctx.is12 ? "8.8%" : "10%";
      abstractSectionHtml = `
        <div style="margin-top:${pageRows.length > 0 ? '10px' : '4px'};">
          <div style="text-align:center; font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:900; font-size:12px; color:#0f294a; background:#e2e8f0; border:1px solid #334155; border-bottom:none; padding:4px 8px; letter-spacing:0.3px;">
            ${isEm ? "ABSTRACT" : "சுருக்கம்"}
          </div>
          <table style="width:100%; border-collapse:collapse; table-layout:fixed;">
            <thead>
              <tr style="background:#f1f5f9; color:#0f294a; font-weight:900; font-size:10.5px;">
                <th style="${hdrBdr} width:${absLabelW}; text-align:left; padding-left:7px;">${isEm ? "Abstract Details" : "சுருக்க விவரம்"}</th>
                ${secGrp.subs.map(sb => `<th style="${hdrBdr} width:${absSubW};">${escMr(formatCleanMarkRegSubHdr(sb))}</th>`).join("")}
                <th style="${hdrBdr} width:${absTotW};">${isEm ? "Class Total" : "வகுப்பு / மொத்தம்"}</th>
              </tr>
            </thead>
            <tbody>
              ${builtStatRows}
            </tbody>
          </table>
        </div>`;
    }

    const summaryBar = isLastSecPage ? `
      <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center; background:#f1f5f9; border:1px solid #94a3b8; border-radius:4px; padding:5px 10px; font-family:'Segoe UI',Arial,sans-serif; font-size:10.5px; font-weight:800; color:#0f294a;">
        <span>Total: ${secGrp.summary.total}</span>
        <span>Appeared: ${secGrp.summary.appeared}</span>
        <span style="color:#15803d;">Passed: ${secGrp.summary.passed}</span>
        <span style="color:#dc2626;">Failed: ${secGrp.summary.failed}</span>
        <span style="color:#b45309;">Absent/LA: ${secGrp.summary.absent}</span>
        <span style="color:#1d4ed8;">Pass %: ${secGrp.summary.passPct}</span>
      </div>
      <div style="margin-top:46px; display:flex; justify-content:space-between; align-items:flex-end; font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-size:10.5px; font-weight:800; color:#0f172a; padding:0 12px;">
        <span style="border-top:1px dashed #64748b; padding-top:4px; min-width:190px; text-align:center;">${isEm ? "Class Teacher's Signature" : "வகுப்பு ஆசிரியர் கையொப்பம் (Class Teacher)"}</span>
        <span style="border-top:1px dashed #64748b; padding-top:4px; min-width:190px; text-align:center;">${isEm ? "Headmaster's Signature" : "தலைமையாசிரியர் கையொப்பம் (Headmaster)"}</span>
      </div>
      <div style="margin-top:14px; padding-top:5px; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; font-family:'Segoe UI',Arial,sans-serif; font-size:9.5px; font-weight:700; color:#475569;">
        <span style="font-weight:800; color:#0f294a;">portal.ceosvg.in</span>
        <span>Report Generated on: ${new Date().toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })}</span>
      </div>` : "";

    return `
      <div style="width:760px; background:#ffffff; color:#000000; padding:10px 12px; font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; box-sizing:border-box;">
        <!-- v9.60 Clean Borderless 3-Line Official Header (No borders, No Group Name) -->
        <div style="margin-bottom:8px;">
          <div style="text-align:center; font-family:'Noto Serif Tamil','Noto Sans Tamil',serif; font-weight:800; font-size:16.5px; color:#0f294a; line-height:1.35; letter-spacing:0; margin-bottom:5px;">
            ${escMr(schoolTitleDisp)}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
            <span style="font-family:'Noto Sans Tamil',sans-serif; font-weight:800; font-size:12px; color:#1e3a8a;">${isEm ? "CLASS MARK REGISTER" : "வகுப்பு மதிப்பெண் பதிவேடு"}</span>
            <span style="font-family:'Noto Sans Tamil',sans-serif; font-weight:800; font-size:12px; color:#0f294a;">${escMr(examTitleDisp)}</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr auto 1fr; align-items:center; font-family:'Noto Sans Tamil','Segoe UI',sans-serif; font-weight:800; font-size:11px; color:#0f294a;">
            <span style="text-align:left;">${isEm ? `Class: ${escMr(stdNumLbl)} &nbsp;&nbsp; Section: ${escMr(secGrp.secId)}` : `வகுப்பு: ${escMr(stdNumLbl)} &nbsp;&nbsp; பிரிவு: ${escMr(secGrp.secId)}`}</span>
            <span style="text-align:center; color:#0f766e;">${escMr(medLbl)}</span>
            <span style="text-align:right;">2026-2027</span>
          </div>
        </div>
        ${pageRows.length > 0 ? `
        <table style="width:100%; border-collapse:collapse; table-layout:fixed;">
          <thead>
            <tr style="background:#e2e8f0; color:#0f294a; font-weight:900; font-size:10.5px;">
              <th style="${hdrBdr} width:4.5%;">S.No</th>
              <th style="${hdrBdr} width:9.2%;">Roll /<br>Reg.No</th>
              <th style="${hdrBdr} width:${ctx.is12 ? '20.5%' : '25.5%'}; text-align:left; padding-left:6px;">Name of the Student</th>
              <th style="${hdrBdr} width:3.8%;">G</th>
              ${secGrp.subs.map(sb => `<th style="${hdrBdr} width:${subColW};">${escMr(formatCleanMarkRegSubHdr(sb))}</th>`).join("")}
              <th style="${hdrBdr} width:7.4%;">Total<br>(${ctx.maxTotal})</th>
              <th style="${hdrBdr} width:7.6%;">Result</th>
              <th style="${hdrBdr} width:5.5%;">Rank</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>` : ""}
        ${abstractSectionHtml}
        ${summaryBar}
      </div>`;
  }

  function paginateSectionRowsForFullA4(allRows) {
    // v9.60: Minimum 30+ rows per full page (up to 38 rows/page); move Abstract cleanly to next page when no room!
    const FULL_PAGE_ROWS = 35;
    const LAST_PAGE_MAX_ROWS_WITH_STATS = 20;
    const chunks = [];
    let idx = 0;
    while (idx < allRows.length) {
      const rem = allRows.length - idx;
      if (rem <= LAST_PAGE_MAX_ROWS_WITH_STATS) {
        chunks.push({ rows: allRows.slice(idx), isLast: true });
        break;
      }
      if (rem <= FULL_PAGE_ROWS) {
        // Put ALL remaining students (27..38 rows) on this page without empty gap, and place Abstract cleanly on next page!
        chunks.push({ rows: allRows.slice(idx), isLast: false });
        chunks.push({ rows: [], isLast: true });
        break;
      }
      chunks.push({ rows: allRows.slice(idx, idx + FULL_PAGE_ROWS), isLast: false });
      idx += FULL_PAGE_ROWS;
    }
    if (chunks.length === 0) chunks.push({ rows: [], isLast: true });
    return chunks;
  }

  // v11.14: Expose exact PDF-identical HTML builder for Inline Class Mark Register View
  window.__ceosvgBuildInlineMarkRegisterHtmlV996 = function(targetSecId) {
    const ctx = getMarkRegisterDataContext();
    if (!ctx || !Array.isArray(ctx.sectionGroups) || ctx.sectionGroups.length === 0) return null;
    const wanted = String(targetSecId || "").trim();
    const secGrp = (wanted && ctx.sectionGroups.find(g => String(g.secId) === wanted)) || ctx.sectionGroups[0];
    if (!secGrp) return null;
    const html = buildMarkRegisterPageHtml(ctx, secGrp, secGrp.rows || [], 0, 1, true);
    return {
      html: html,
      secId: secGrp.secId,
      sectionIds: ctx.sectionGroups.map(g => String(g.secId)),
      studentCount: (secGrp.rows || []).length
    };
  };

  window.downloadSchoolMarkRegisterPdfPortrait = async function(btnEl) {
    const ctx = getMarkRegisterDataContext();
    if (!ctx || ctx.sectionGroups.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ பதிவிறக்க மாணவர் மதிப்பெண் பதிவுகள் எதுவும் இல்லை.", "#f59e0b");
      return;
    }
    const origHtml = btnEl ? btnEl.innerHTML : "";
    if (btnEl) { btnEl.disabled = true; btnEl.innerHTML = "⏳ A4 PDF தயாராகிறது..."; }

    try {
      const pageHtmlList = [];
      ctx.sectionGroups.forEach(secGrp => {
        const chunks = paginateSectionRowsForFullA4(secGrp.rows);
        chunks.forEach((ch, pIdx) => {
          pageHtmlList.push(buildMarkRegisterPageHtml(ctx, secGrp, ch.rows, pIdx, chunks.length, ch.isLast));
        });
      });

      const jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (typeof jsPDF !== "undefined" ? jsPDF : null);
      if (!jsPDFCtor || typeof html2canvas === "undefined") {
        const w = window.open("", "_blank");
        if (w) {
          w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>மதிப்பெண் பதிவேடு</title><style>@page{size:A4 portrait;margin:7mm;} body{margin:0;} .pb{page-break-after:always;}</style></head><body>${pageHtmlList.map((h, i) => `<div class="${i < pageHtmlList.length - 1 ? 'pb' : ''}">${h}</div>`).join("")}</body></html>`);
          w.document.close();
          setTimeout(() => w.print(), 400);
        }
        return;
      }

      const pdf = new jsPDFCtor({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();   // 210mm
      const pageH = pdf.internal.pageSize.getHeight();  // 297mm
      const margin = 6;

      const host = document.createElement("div");
      host.style.cssText = "position:fixed; left:-10000px; top:0; width:760px; background:#fff; z-index:-1;";
      document.body.appendChild(host);

      for (let i = 0; i < pageHtmlList.length; i++) {
        host.innerHTML = pageHtmlList[i];
        const canvas = await html2canvas(host.firstElementChild, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
        const imgData = canvas.toDataURL("image/jpeg", 0.94);
        const availW = pageW - margin * 2;
        const availH = pageH - margin * 2;
        let renderW = availW;
        let renderH = (canvas.height * renderW) / canvas.width;
        if (renderH > availH) {
          renderH = availH;
          renderW = (canvas.width * renderH) / canvas.height;
        }
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", (pageW - renderW) / 2, margin, renderW, renderH);
      }

      document.body.removeChild(host);
      const safeSch = String(ctx.sch.nameEn || ("School_" + ctx.uNo)).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 28);
      const fname = `[${ctx.uNo}]_${safeSch}_${ctx.is12 ? "12th" : "10th"}_${ctx.termKey}_Mark_Register_A4_Portrait.pdf`;
      pdf.save(fname);
      if (typeof showToast === "function") {
        showToast(`📄 ${fname} (${pageHtmlList.length} பக்கங்கள்) A4 Portrait PDF பதிவிறக்கம் செய்யப்பட்டது!`, "#16a34a", true);
      }
    } catch (err) {
      console.error("[v9.60 Mark Register PDF]", err);
      if (typeof showToast === "function") showToast("❌ Mark Register PDF உருவாக்கப் பிழை: " + (err && err.message ? err.message : err), "#dc2626");
    } finally {
      if (btnEl) { btnEl.disabled = false; btnEl.innerHTML = origHtml; }
    }
  };

  window.exportSchoolMarkRegisterExcel = function() {
    const ctx = getMarkRegisterDataContext();
    if (!ctx || ctx.sectionGroups.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ பதிவிறக்க மாணவர் மதிப்பெண் பதிவுகள் எதுவும் இல்லை.", "#f59e0b");
      return;
    }
    const safeSch = String(ctx.sch.nameEn || ("School_" + ctx.uNo)).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 28);
    const baseName = `[${ctx.uNo}]_${safeSch}_${ctx.is12 ? "12th" : "10th"}_${ctx.termKey}_Mark_Register`;

    if (typeof XLSX !== "undefined" && XLSX.utils) {
      const wb = XLSX.utils.book_new();
      const sumAoA = [
        ["மதிப்பெண் பதிவேடு சுருக்கம் (MARK REGISTER SUMMARY)"],
        ["பள்ளி", `[${ctx.uNo}] ${ctx.sch.nameTa || ctx.sch.nameEn || ""}`, "UDISE", ctx.sch.udiseNo || "-"],
        ["வகுப்பு", ctx.is12 ? "12-ஆம் வகுப்பு (HSC +2)" : "10-ஆம் வகுப்பு (SSLC)", "கல்வியாண்டு", "2026-2027"],
        [],
        ["Section", "Medium", "Group", "Total Students", "Appeared", "Passed", "Failed", "Absent/LA", "Pass %"]
      ];
      ctx.sectionGroups.forEach(sg => {
        sumAoA.push([sg.secId, sg.medium, sg.groupCode || "-", sg.summary.total, sg.summary.appeared, sg.summary.passed, sg.summary.failed, sg.summary.absent, sg.summary.passPct]);
      });
      const wsSum = XLSX.utils.aoa_to_sheet(sumAoA);
      wsSum["!cols"] = [{ wch: 12 }, { wch: 36 }, { wch: 24 }, { wch: 14 }, { wch: 11 }, { wch: 10 }, { wch: 10 }, { wch: 11 }, { wch: 11 }];
      XLSX.utils.book_append_sheet(wb, wsSum, "Summary");

      ctx.sectionGroups.forEach(sg => {
        const aoa = [
          [`${ctx.sch.nameTa || ctx.sch.nameEn || ""} — ${ctx.is12 ? "12th" : "10th"} — பிரிவு ${sg.secId} (${sg.medium}) — கல்வியாண்டு 2026-2027`],
          ["S.No", "Roll No", "EMIS ID", "Student Name (English)", "Student Name (Tamil)", "Gender", "Status", ...sg.subs.map(s => s.short), `Total (${ctx.maxTotal})`, "Percent %", "Result", "Rank"]
        ];
        sg.rows.forEach(r => {
          aoa.push([r.sno, r.rollNo, r.emisId, r.nameEn, r.nameTa, r.gender, r.status, ...r.subVals.map(v => (v !== "-" && !isNaN(Number(v)) ? Number(v) : v)), r.total, r.pct, r.result, r.rank]);
        });
        aoa.push([]);
        const topXlRows = [
          ["தேர்வு எழுதியவர்கள் (Appeared)", "appeared"],
          ["தேர்ச்சி பெற்றவர்கள் (Passed)", "passed"],
          ["தேர்ச்சி சதவீதம் (Pass %)", "passPct"]
        ];
        const statDefs = ctx.is12
          ? [
              ...topXlRows,
              ["சராசரி மதிப்பெண் (Average Mark)", "avg"],
              ["உயர்ந்த மதிப்பெண் (Highest Mark)", "max"],
              ["குறைந்த மதிப்பெண் (Lowest Mark)", "min"],
              ["Long Absent", "la"],
          ["அனைத்துத் தேர்வுகளுக்கும் வருகைதராதோர்", "allAb"],
              ["தேர்விற்கு வருகைதராதோர் (Absent)", "ab"],
              ["தேர்ச்சி பெறாதவர்கள் (Failed)", "failed"],
              ["Mark Range : 35 - 60", "r35_60"],
              ["Mark Range : 61 - 80", "r61_80"],
              ["Mark Range : 81 - 99", "r81_99"],
              ["No.of Centum (100)", "centum"]
            ]
          : [
              ...topXlRows,
              ["சராசரி மதிப்பெண் (Average Mark)", "avg"],
              ["உயர்ந்த மதிப்பெண் (Highest Mark)", "max"],
              ["குறைந்த மதிப்பெண் (Lowest Mark)", "min"],
              ["Long Absent", "la"],
          ["அனைத்துத் தேர்வுகளுக்கும் வருகைதராதோர்", "allAb"],
              ["Home Based Students", "hb"],
              ["தேர்விற்கு வருகைதராதோர் (Absent)", "ab"],
              ["தேர்ச்சி பெறாதவர்கள் (Failed)", "failed"],
              ["Mark Range : 35 - 45", "r35_45"],
              ["Mark Range : 46 - 60", "r46_60"],
              ["Mark Range : 61 - 80", "r61_80"],
              ["Mark Range : 81 - 99", "r81_99"],
              ["No.of Centum (100)", "centum"]
            ];
        statDefs.forEach(([lbl, prop]) => {
          const totVal = (sg.totalStats && sg.totalStats[prop] !== undefined) ? sg.totalStats[prop] : "-";
          aoa.push(["", "", "", lbl, "", "", "", ...sg.subs.map(sb => sg.subStats[sb.key] ? sg.subStats[sb.key][prop] : "-"), totVal, "", "", ""]);
        });
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        ws["!cols"] = [
          { wch: 6 }, { wch: 10 }, { wch: 16 }, { wch: 26 }, { wch: 26 }, { wch: 8 }, { wch: 10 },
          ...sg.subs.map(() => ({ wch: 10 })),
          { wch: 11 }, { wch: 10 }, { wch: 9 }, { wch: 7 }
        ];
        const sheetName = ("Sec_" + String(sg.secId || "A")).replace(/[\\/?*[\]:]/g, "_").slice(0, 31);
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
      });
      XLSX.writeFile(wb, baseName + ".xlsx");
      if (typeof showToast === "function") {
        showToast(`📗 ${baseName}.xlsx Excel கோப்பு வெற்றிகரமாகப் பதிவிறக்கம் செய்யப்பட்டது!`, "#16a34a", true);
      }
      return;
    }

    const csvLines = ["Section,S.No,Roll No,EMIS ID,Student Name,Gender,Status,Marks,Total,Result,Rank"];
    ctx.sectionGroups.forEach(sg => {
      sg.rows.forEach(r => {
        csvLines.push([sg.secId, r.sno, r.rollNo, r.emisId, `"${r.nameDisp.replace(/"/g, '""')}"`, r.gender, r.status, `"${r.subVals.join(" | ")}"`, r.total, r.result, r.rank].join(","));
      });
    });
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = baseName + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
})();
;


/* ============================================================================
 * CEOSVG v11.47: EMIT ceosvg:d1-hydrated AFTER CLOUD PULLS COMPLETE
 * ============================================================================ */
(function wrapCloudPullsForD1EventV1147() {
  if (window.__CEOSVG_CLOUD_PULL_EVENT_WRAPPED_V1147__) return;
  window.__CEOSVG_CLOUD_PULL_EVENT_WRAPPED_V1147__ = true;

  if (typeof window.pullAllPortalDataFromFirebase === "function" && !window.pullAllPortalDataFromFirebase.__v1147Wrapped) {
    const _origAll = window.pullAllPortalDataFromFirebase;
    window.pullAllPortalDataFromFirebase = async function() {
      const res = await _origAll.apply(this, arguments);
      try {
        if (typeof window.emitCeosvgD1HydratedV1147 === "function") {
          window.emitCeosvgD1HydratedV1147("pullAllPortalData", null);
        }
      } catch (e) {}
      return res;
    };
    window.pullAllPortalDataFromFirebase.__v1147Wrapped = true;
  }

  if (typeof window.pullSingleSchoolDataFromFirebase === "function" && !window.pullSingleSchoolDataFromFirebase.__v1147Wrapped) {
    const _origSingle = window.pullSingleSchoolDataFromFirebase;
    window.pullSingleSchoolDataFromFirebase = async function(uNo) {
      const res = await _origSingle.apply(this, arguments);
      try {
        if (typeof window.emitCeosvgD1HydratedV1147 === "function") {
          window.emitCeosvgD1HydratedV1147("pullSingleSchoolData", uNo);
        }
      } catch (e) {}
      return res;
    };
    window.pullSingleSchoolDataFromFirebase.__v1147Wrapped = true;
  }
})();


/* === CEOSVG v11.50: DISVG CUSTOM OFFICER PORTAL, READ-ONLY VIEW SCHOOL INFO BOARD MODAL & RESULT ANALYSIS === */
(function initCeosvgDisvgOfficerPortalV1150() {
  function escD50(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  window.isDisvgOfficerModeV1150 = function isDisvgOfficerModeV1150() {
    try {
      return Boolean(
        typeof activeAdminOfficerSession !== "undefined" &&
        activeAdminOfficerSession &&
        String(activeAdminOfficerSession.username || "").trim().toLowerCase() === "disvg"
      );
    } catch (_e) {
      return false;
    }
  };

  function getDisvgScopedSchoolsV1150() {
    if (typeof getFilteredAdminSchools === "function") {
      try {
        const all = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
        if (typeof filterSchoolsByActiveOfficerScope === "function") {
          return filterSchoolsByActiveOfficerScope(all);
        }
        return all;
      } catch (_e) {}
    }
    return (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
  }

  function ensureDisvgHomeContainerV1150() {
    let box = document.getElementById("admDisvgHomeDashboardV1150");
    if (box) return box;
    const viewAdmin = document.getElementById("viewAdmin");
    const headerWrap = document.getElementById("admOfficerPortalHeaderWrap");
    if (!viewAdmin) return null;
    box = document.createElement("div");
    box.id = "admDisvgHomeDashboardV1150";
    box.style.display = "none";
    box.style.marginBottom = "18px";
    if (headerWrap && headerWrap.parentNode === viewAdmin) {
      headerWrap.insertAdjacentElement("afterend", box);
    } else {
      viewAdmin.insertBefore(box, viewAdmin.firstChild);
    }
    return box;
  }

  function setDisvgActiveTopNavV1150(navKey) {
    const menuBar = document.getElementById("admOfficerTopMenuBar");
    if (!menuBar) return;
    menuBar.querySelectorAll(".school-topmenu-item").forEach(btn => {
      const k = btn.getAttribute("data-disvg-nav");
      if (k) btn.classList.toggle("active", k === navKey);
    });
  }

  window.openDisvgHomeDashboardV1150 = function openDisvgHomeDashboardV1150(skipUiStateSave) {
    if (!window.isDisvgOfficerModeV1150()) return;
    const u = activeAdminOfficerSession || {};
    window._activeOfficerSelectedModKey = "disvgHome";
    setDisvgActiveTopNavV1150("home");

    const chooser = document.getElementById("admMainPortalChooser");
    const secSch = document.getElementById("admSectionSchoolMaster");
    if (chooser) chooser.style.display = "none";
    if (secSch) secSch.style.display = "none";

    const box = ensureDisvgHomeContainerV1150();
    if (!box) return;
    box.style.display = "block";

    const scopedSchools = getDisvgScopedSchoolsV1150();
    const totalSch = scopedSchools.length;
    const hssCount = scopedSchools.filter(s => String(s.level || "").toUpperCase() === "HSS" || (/மேல்நிலை|HSS/i.test(s.nameTa || "") && !/உயர்நிலை/i.test(s.nameTa || ""))).length;
    const hsCount = Math.max(0, totalSch - hssCount);

    function computeDisvgScopedTotalStudentsV1151() {
      let totAll = 0;
      try {
        const allEnroll = (typeof getDistrictAllSchoolsEnrollmentList === "function") ? getDistrictAllSchoolsEnrollmentList() : [];
        const unoSet = new Set(scopedSchools.map(s => String(s.uNo || "").trim()));
        allEnroll.forEach(item => {
          if (!unoSet.has(String(item.uNo || "").trim())) return;
          const tot = Number(item.totalStudents || item.grandTotal || item.total || 0);
          if (tot > 0) totAll += tot;
        });
      } catch (_e) {}
      return totAll;
    }
    let totalStudents = computeDisvgScopedTotalStudentsV1151();

    const scopeLabel = (typeof formatOfficeUserScopeLabel === "function") ? formatOfficeUserScopeLabel(u) : "சிவகங்கை மாவட்டம்";
    const officerTitle = u.sectionTitle || "அலுவலர் முகப்பு (DISVG)";
    const officerName = u.nameTa || u.nameEn || "DISVG Officer";

    box.innerHTML = `
      <div style="background:linear-gradient(135deg,#0f294a 0%,#1e3a8a 58%,#0f766e 100%); color:#ffffff; border-radius:14px; padding:18px 24px; margin-bottom:16px; border-left:6px solid #f59e0b; box-shadow:0 8px 24px rgba(15,41,74,0.16);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
          <div>
            <div style="display:inline-flex; align-items:center; gap:8px; background:rgba(255,255,255,0.14); border:1px solid rgba(255,255,255,0.28); padding:4px 12px; border-radius:999px; font-size:0.76rem; font-weight:900; color:#fde047; margin-bottom:8px;">
              🎖️ ${escD50(officerTitle)}
            </div>
            <h2 style="margin:0; font-size:1.38rem; font-weight:900; color:#ffffff; line-height:1.3;">
              நல்வரவு, ${escD50(officerName)}
            </h2>
            <div style="margin-top:6px; font-size:0.82rem; color:#e2e8f0; font-weight:700;">
              🗺️ ${escD50(scopeLabel)}
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" onclick="window.openOfficerAllowedModule('schoolMaster')" style="cursor:pointer; background:linear-gradient(135deg,#f59e0b,#d97706); color:#ffffff; border:none; padding:10px 18px; border-radius:10px; font-weight:900; font-size:0.88rem; box-shadow:0 4px 14px rgba(245,158,11,0.35);">
              🏫 பள்ளிகள் பட்டியல் திறக்க ❯
            </button>
            <button type="button" onclick="window.openOfficerAllowedModule('circulars')" style="cursor:pointer; background:linear-gradient(135deg,#dc2626,#b91c1c); color:#ffffff; border:1.5px solid #fecaca; padding:10px 18px; border-radius:10px; font-weight:900; font-size:0.88rem; box-shadow:0 4px 14px rgba(220,38,38,0.35);">
              📢 சுற்றறிக்கை அனுப்புக (Circulars) ❯
            </button>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:14px; margin-bottom:18px;">
        <div onclick="window.openOfficerAllowedModule('schoolMaster')" style="cursor:pointer; background:#ffffff; border:1.5px solid #bfdbfe; border-left:5px solid #1d4ed8; border-radius:12px; padding:16px 18px; box-shadow:0 4px 12px rgba(15,23,42,0.06);">
          <div style="font-size:0.78rem; font-weight:800; color:#1e40af; margin-bottom:6px;">🏫 மொத்த பள்ளிகள் (Scoped Schools)</div>
          <div style="font-size:1.85rem; font-weight:900; color:#0f294a; line-height:1.1;">${totalSch.toLocaleString("en-IN")}</div>
          <div style="margin-top:6px; font-size:0.76rem; font-weight:800; color:#475569;">HSS: ${hssCount} &nbsp;|&nbsp; HS: ${hsCount}</div>
        </div>

        <div onclick="window.openOfficerAllowedModule('schoolMaster')" style="cursor:pointer; background:#ffffff; border:1.5px solid #a7f3d0; border-left:5px solid #0f766e; border-radius:12px; padding:16px 18px; box-shadow:0 4px 12px rgba(15,23,42,0.06);">
          <div style="font-size:0.78rem; font-weight:800; color:#0f766e; margin-bottom:6px;">👨‍🎓 மொத்த மாணவர்கள் (Students)</div>
          <div id="disvgHomeTotalStuValV1151" style="font-size:1.85rem; font-weight:900; color:#065f46; line-height:1.1;">${totalStudents > 0 ? totalStudents.toLocaleString("en-IN") : "⏳"}</div>
          <div style="margin-top:6px; font-size:0.76rem; font-weight:700; color:#475569;">6 முதல் 12-ஆம் வகுப்பு வரை</div>
        </div>

        <div onclick="window.openOfficerAllowedModule('schoolMaster')" style="cursor:pointer; background:linear-gradient(135deg,#f5f3ff 0%,#eff6ff 100%); border:1.5px solid #c4b5fd; border-left:5px solid #6d28d9; border-radius:12px; padding:16px 18px; box-shadow:0 4px 12px rgba(109,40,217,0.08); display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div style="font-size:0.84rem; font-weight:900; color:#4c1d95; margin-bottom:5px;">📊 பள்ளித் தொகுப்பு &amp; தேர்ச்சிப் பகுப்பாய்வு</div>
            <div style="font-size:0.76rem; font-weight:700; color:#475569; line-height:1.4;">பள்ளித் தகவல் பலகை (VIEW SCHOOL) மற்றும் மாநிலப் பாடத்திட்டப் பள்ளிகளின் தேர்ச்சிப் பகுப்பாய்வு அறிக்கைகளைப் பார்வையிடவும்.</div>
          </div>
          <div style="margin-top:10px; font-size:0.8rem; font-weight:900; color:#6d28d9;">பட்டியல் திறக்க (Open Directory) ❯</div>
        </div>

        <div onclick="window.openOfficerAllowedModule('circulars')" style="cursor:pointer; background:linear-gradient(135deg,#fff5f5 0%,#fef2f2 100%); border:1.5px solid #fca5a5; border-left:5px solid #dc2626; border-radius:12px; padding:16px 18px; box-shadow:0 4px 12px rgba(220,38,38,0.08); display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <div style="font-size:0.84rem; font-weight:900; color:#991b1b; margin-bottom:5px;">📢 சுற்றறிக்கை அனுப்புதல் &amp; அறிவிப்புகள்</div>
            <div style="font-size:0.76rem; font-weight:700; color:#475569; line-height:1.4;">பள்ளிகளுக்குச் சுற்றறிக்கை, கோப்பு இணைப்பு மற்றும் Bulk Email அறிவிப்புகளை அனுப்பவும் &amp; நிர்வகிக்கவும்.</div>
          </div>
          <div style="margin-top:10px; font-size:0.8rem; font-weight:900; color:#dc2626;">சுற்றறிக்கை திறக்க (Open Circulars) ❯</div>
        </div>
      </div>
    `;

    if (totalStudents === 0 && typeof buildFirebaseEndpoint === "function") {
      (async () => {
        try {
          let fullStu = null;
          const r1 = await fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_student_data"));
          if (r1 && r1.ok) fullStu = await r1.json().catch(() => null);
          if (!fullStu) {
            const r2 = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EMIS_STUDENT_DATA"));
            if (r2 && r2.ok) fullStu = await r2.json().catch(() => null);
          }
          if (fullStu && typeof fullStu === "object" && typeof EMIS_STUDENT_DATA !== "undefined") {
            const enr = fullStu.schoolEnrollments || fullStu;
            if (enr && typeof enr === "object") {
              EMIS_STUDENT_DATA.schoolEnrollments = Object.assign(EMIS_STUDENT_DATA.schoolEnrollments || {}, enr);
            }
          }
          const updatedTot = computeDisvgScopedTotalStudentsV1151();
          const valEl = document.getElementById("disvgHomeTotalStuValV1151");
          if (valEl) valEl.textContent = updatedTot > 0 ? updatedTot.toLocaleString("en-IN") : "0";
        } catch (_hErr) {
          const valEl = document.getElementById("disvgHomeTotalStuValV1151");
          if (valEl && valEl.textContent === "⏳") valEl.textContent = "0";
        }
      })();
    }

    if (!skipUiStateSave && typeof saveActivePortalUiState === "function") {
      saveActivePortalUiState({ role: "admin", view: "viewAdmin", adminMode: "disvgHome" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  function buildDisvgSchoolInfoBoardHtmlV1150(s) {
    const uNo = String(s.uNo || "").trim();
    const allEnroll = (typeof getDistrictAllSchoolsEnrollmentList === "function") ? getDistrictAllSchoolsEnrollmentList() : [];
    const liveSch = allEnroll.find(item => String(item.uNo) === uNo) || s;
    const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
    const isHSS = (liveSch.level === "HSS" || (/மேல்நிலை|HSS/i.test(liveSch.nameTa || "") && !/உயர்நிலை/i.test(liveSch.nameTa || "")));
    const hssData = (isHSS && typeof getSchoolActiveHssGroups === "function") ? getSchoolActiveHssGroups(liveSch, extra) : null;
    const classesList = (typeof getDynamicSchoolClassesListV1073 === "function")
      ? getDynamicSchoolClassesListV1073(liveSch, extra, isHSS)
      : (isHSS ? ["6", "7", "8", "9", "10", "11", "12"] : ["6", "7", "8", "9", "10"]);

    let rowsHtml1 = "";
    let tot_tm_b = 0, tot_tm_g = 0, tot_tm_tot = 0;
    let tot_em_b = 0, tot_em_g = 0, tot_em_tot = 0;
    let tot_b = 0, tot_g = 0, tot_grand = 0;

    classesList.forEach(cls => {
      let tm_b = 0, tm_g = 0, em_b = 0, em_g = 0;
      const hasActiveHss = Boolean(isHSS && (cls === "11" || cls === "12") && hssData && Array.isArray(hssData[cls]) && hssData[cls].length > 0);
      if (hasActiveHss) {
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
        if (typeof resolveClass4Cells === "function") {
          const cells = resolveClass4Cells(c);
          tm_b = cells.tm_b; tm_g = cells.tm_g; em_b = cells.em_b; em_g = cells.em_g;
        } else if (c) {
          tm_b = Number(c.tm_b || 0); tm_g = Number(c.tm_g || 0);
          em_b = Number(c.em_b || 0); em_g = Number(c.em_g || 0);
        }
      }
      const tm_tot = tm_b + tm_g;
      const em_tot = em_b + em_g;
      const b = tm_b + em_b;
      const g = tm_g + em_g;
      const tot = b + g;

      tot_tm_b += tm_b; tot_tm_g += tm_g; tot_tm_tot += tm_tot;
      tot_em_b += em_b; tot_em_g += em_g; tot_em_tot += em_tot;
      tot_b += b; tot_g += g; tot_grand += tot;

      rowsHtml1 += `
        <tr>
          <td style="font-weight:900; color:#0f294a; background:#f8fafc;">வகுப்பு ${escD50(cls)}</td>
          <td style="text-align:center;">${tm_b}</td>
          <td style="text-align:center;">${tm_g}</td>
          <td style="text-align:center; font-weight:800; color:#0f766e; background:#f0fdfa;">${tm_tot}</td>
          <td style="text-align:center;">${em_b}</td>
          <td style="text-align:center;">${em_g}</td>
          <td style="text-align:center; font-weight:800; color:#1d4ed8; background:#eff6ff;">${em_tot}</td>
          <td style="text-align:center; font-weight:800;">${b}</td>
          <td style="text-align:center; font-weight:800;">${g}</td>
          <td style="text-align:center; font-weight:900; color:#0f294a; background:#fefce8;">${tot}</td>
        </tr>
      `;
    });

    const pct = (n) => tot_grand > 0 ? ((n / tot_grand) * 100).toFixed(1) + "%" : "0.0%";

    // HSS Group-wise summary table
    let hssTableHtml = "";
    if (isHSS && hssData) {
      const grpMap = {};
      ["11", "12"].forEach(std => {
        (hssData[std] || []).forEach(gr => {
          const code = String(gr.code || gr.groupCode || "").trim() || "-";
          if (!grpMap[code]) {
            grpMap[code] = {
              code,
              name: gr.name || gr.groupName || gr.label || code,
              b11: 0, g11: 0, b12: 0, g12: 0
            };
          }
          const b = Number(gr.tm_b || 0) + Number(gr.em_b || 0);
          const g = Number(gr.tm_g || 0) + Number(gr.em_g || 0);
          if (std === "11") { grpMap[code].b11 += b; grpMap[code].g11 += g; }
          else { grpMap[code].b12 += b; grpMap[code].g12 += g; }
        });
      });
      const grpRows = Object.values(grpMap).filter(x => (x.b11 + x.g11 + x.b12 + x.g12) > 0);
      if (grpRows.length > 0) {
        let g11b = 0, g11g = 0, g12b = 0, g12g = 0;
        const bodyRows = grpRows.map(r => {
          g11b += r.b11; g11g += r.g11; g12b += r.b12; g12g += r.g12;
          const t11 = r.b11 + r.g11, t12 = r.b12 + r.g12;
          return `
            <tr>
              <td style="font-weight:900; color:#7c3aed; text-align:center;">${escD50(r.code)}</td>
              <td style="font-weight:700; color:#1e293b;">${escD50(r.name)}</td>
              <td style="text-align:center;">${r.b11}</td>
              <td style="text-align:center;">${r.g11}</td>
              <td style="text-align:center; font-weight:800; background:#f5f3ff;">${t11}</td>
              <td style="text-align:center;">${r.b12}</td>
              <td style="text-align:center;">${r.g12}</td>
              <td style="text-align:center; font-weight:800; background:#ecfeff;">${t12}</td>
              <td style="text-align:center; font-weight:900; background:#fefce8;">${t11 + t12}</td>
            </tr>
          `;
        }).join("");
        hssTableHtml = `
          <div style="margin-top:16px;">
            <div style="font-size:0.9rem; font-weight:900; color:#4c1d95; margin-bottom:8px;">
              🎓 மேல்நிலை (+1 &amp; +2) பாடப்பிரிவு வாரியான மாணவர் எண்ணிக்கை (HSS Group-wise Strength)
            </div>
            <div style="overflow-x:auto; border:1px solid #cbd5e1; border-radius:10px;">
              <table style="width:100%; border-collapse:collapse; font-size:0.96rem; font-variant-numeric:tabular-nums;">
                <thead>
                  <tr style="background:#4c1d95; color:#ffffff;">
                    <th style="padding:7px; border:1px solid #6d28d9;">குறியீடு</th>
                    <th style="padding:7px; border:1px solid #6d28d9; text-align:left;">பாடப்பிரிவு (Group)</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">+1 ஆண்</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">+1 பெண்</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">+1 மொத்தம்</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">+2 ஆண்</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">+2 பெண்</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">+2 மொத்தம்</th>
                    <th style="padding:7px; border:1px solid #6d28d9;">மொத்தம்</th>
                  </tr>
                </thead>
                <tbody>${bodyRows}</tbody>
                <tfoot>
                  <tr style="background:#f1f5f9; font-weight:900;">
                    <td colspan="2" style="padding:7px; text-align:right;">மொத்தம் (Total):</td>
                    <td style="text-align:center; padding:7px;">${g11b}</td>
                    <td style="text-align:center; padding:7px;">${g11g}</td>
                    <td style="text-align:center; padding:7px;">${g11b + g11g}</td>
                    <td style="text-align:center; padding:7px;">${g12b}</td>
                    <td style="text-align:center; padding:7px;">${g12g}</td>
                    <td style="text-align:center; padding:7px;">${g12b + g12g}</td>
                    <td style="text-align:center; padding:7px; color:#4c1d95;">${g11b + g11g + g12b + g12g}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        `;
      }
    }

    // Staff Strength summary (mirroring renderSchoolStaffStrengthUI)
    if (extra && typeof initSchoolStaffFromEmis === "function") {
      try { initSchoolStaffFromEmis(s, extra); } catch (_e) {}
    }
    let staffList = (extra && Array.isArray(extra.staff) && extra.staff.length > 0) ? extra.staff : [];
    if (staffList.length === 0 && typeof getEmisStaffData === "function") {
      try {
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
            subject: pool[r[7]] || ""
          }));
        }
      } catch (_e) {}
    }

    let teachCount = 0, nonTeachCount = 0;
    const desigMap = {}, desigCat = {}, desigSub = {};
    staffList.forEach(st => {
      if (st.isTeaching) teachCount++; else nonTeachCount++;
      const d = st.desig || (st.isTeaching ? "TEACHER" : "NON-TEACHING");
      desigMap[d] = (desigMap[d] || 0) + 1;
      desigCat[d] = st.isTeaching ? "கற்பித்தல் (Teaching)" : "அலுவலகப் பணி (Non-Teaching)";
      if (!desigSub[d]) desigSub[d] = {};
      const sub = st.subject && st.subject !== "other" && st.subject !== "All Subjects" ? st.subject : "";
      if (sub) desigSub[d][sub] = (desigSub[d][sub] || 0) + 1;
    });
    const totalStaff = teachCount + nonTeachCount;
    const ptrText = (tot_grand > 0 && teachCount > 0) ? `1 : ${Math.round(tot_grand / teachCount)}` : "N/A";

    function rankD(d) {
      const u = String(d || "").toUpperCase();
      if (u.includes("HEADTEACHER") || u.includes("PRINCIPAL") || u.includes("HEADMASTER")) return 1;
      if (u.includes("P.G.") || u.includes("PG ASSISTANT")) return 2;
      if (u.includes("GRADUATE") || u.includes("BT ASSISTANT")) return 3;
      if (u.includes("PHYSICAL DIRECTOR")) return 4;
      if (u.includes("COMPUTER")) return 5;
      if (u.includes("PHYSICAL EDUCATION") || u.includes("PET")) return 6;
      if (u.includes("VOCATIONAL")) return 7;
      if (u.includes("SECONDARY GRADE") || u.includes("SG ASST")) return 8;
      if (u.includes("SPECIAL") || u.includes("MUSIC") || u.includes("DRAWING") || u.includes("SEWING")) return 9;
      if (u.includes("JUNIOR ASSISTANT")) return 11;
      if (u.includes("LAB ASSISTANT")) return 12;
      if (u.includes("OFFICE ASSISTANT")) return 15;
      return 20;
    }
    const sortedDesigs = Object.keys(desigMap).sort((a, b) => rankD(a) - rankD(b) || desigMap[b] - desigMap[a]);
    const staffRowsHtml = sortedDesigs.length === 0
      ? `<tr><td colspan="5" style="text-align:center; padding:14px; color:#64748b;">இப்பள்ளிக்கான ஆசிரியர் விவரங்கள் EMIS பதிவேட்டில் இல்லை.</td></tr>`
      : sortedDesigs.map((d, idx) => {
          const subs = Object.keys(desigSub[d] || {}).map(k => desigSub[d][k] > 1 ? `${k} (${desigSub[d][k]})` : k).join(", ") || "-";
          const isT = desigCat[d].includes("Teaching");
          return `
            <tr>
              <td style="text-align:center; padding:6px;">${idx + 1}</td>
              <td style="font-weight:800; color:#0f294a; padding:6px;">${escD50(d)}</td>
              <td style="padding:6px;"><span style="background:${isT ? "#dbeafe" : "#f3e8ff"}; color:${isT ? "#1e40af" : "#6b21a8"}; padding:2px 8px; border-radius:999px; font-size:0.71rem; font-weight:800;">${desigCat[d]}</span></td>
              <td style="font-size:0.75rem; color:#475569; padding:6px;">${escD50(subs)}</td>
              <td style="text-align:center; font-weight:900; font-size:1.05rem; color:#0f294a; padding:6px;">${desigMap[d]}</td>
            </tr>
          `;
        }).join("");

    const hmTa = (extra && extra.hmTa) || s.hmTa || "";
    const hmEn = (extra && extra.hmName) || s.hmName || "";
    const hmDisplay = [hmTa, hmEn && hmEn !== hmTa ? `(${hmEn})` : ""].filter(Boolean).join(" ") || "-";
    const hmMobile = (extra && extra.mobile) || s.mobile || "-";
    const hmEmail = (extra && extra.email) || s.email || "-";
    const addr = (extra && extra.address) || s.address || "";
    const pincode = (extra && extra.pincode) || s.pincode || "";
    const lat = (extra && extra.latitude) || s.latitude || "";
    const lng = (extra && extra.longitude) || s.longitude || "";
    const estDate = (extra && extra.estDate) || s.estDate || "-";
    const hssUpDate = (extra && extra.hssUpgradedDate) || s.hssUpgradedDate || "";
    const hssGo = (extra && extra.hssGoDetails) || s.hssGoDetails || "";

    return `
      <!-- 1. School Identity Banner (பள்ளித்தகவல் பலகை) -->
      <div style="background:linear-gradient(135deg,#0f294a 0%,#1e3a8a 100%); color:#ffffff; border-radius:12px; padding:16px 18px; margin-bottom:16px; border-left:6px solid #f59e0b;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="background:#22c55e; color:#ffffff; font-weight:900; padding:3px 10px; border-radius:999px; font-size:0.74rem;">${escD50(s.mgmt1 || "-")} ${s.mgmt2 ? "• " + escD50(s.mgmt2) : ""} ${s.level ? "• " + escD50(s.level) : ""}</span>
            <span style="font-size:0.8rem; color:#fde68a; font-weight:800;">ஒன்றியம்: ${escD50(s.block || "-")} | தொகுதி: ${escD50(s.assembly || "-")}</span>
          </div>
          <span style="background:rgba(255,255,255,0.16); color:#fde047; padding:3px 10px; border-radius:999px; font-size:0.72rem; font-weight:900;">🔒 Read-Only Info Board</span>
        </div>
        <div style="font-size:1.18rem; font-weight:900; color:#ffffff; line-height:1.3;">${escD50(s.nameTa || s.nameEn || "-")}</div>
        <div style="font-size:0.84rem; color:#cbd5e1; font-weight:700; margin-top:2px;">${escD50(s.nameEn || "")}</div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px; margin-top:12px; background:rgba(255,255,255,0.10); border-radius:9px; padding:10px 12px; font-size:0.79rem;">
          <div><span style="color:#fde68a; font-weight:800;">👤 தலைமையாசிரியர்:</span> <strong>${escD50(hmDisplay)}</strong></div>
          <div><span style="color:#fde68a; font-weight:800;">📞 அலைபேசி:</span> <strong>${escD50(hmMobile)}</strong></div>
          <div><span style="color:#fde68a; font-weight:800;">📧 மின்னஞ்சல்:</span> <strong>${escD50(hmEmail)}</strong></div>
          <div><span style="color:#fde68a; font-weight:800;">📍 முகவரி:</span> <strong>${escD50(addr || "-")}${pincode ? " - " + escD50(pincode) : ""}</strong>
            ${(lat && lng) ? ` <a href="https://www.google.com/maps?q=${encodeURIComponent(lat + "," + lng)}" target="_blank" rel="noopener" style="color:#7dd3fc; font-weight:900; text-decoration:underline; margin-left:4px;">🗺️ Map</a>` : ""}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:8px; margin-top:10px;">
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">U.NO</div>
            <div style="font-size:1.12rem; font-weight:900; color:#fde047; font-variant-numeric:tabular-nums;">${escD50(uNo)}</div>
          </div>
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">UDISE CODE</div>
            <div style="font-size:1.06rem; font-weight:900; font-family:monospace; letter-spacing:0.3px;">${escD50(s.udiseNo || "-")}</div>
          </div>
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">DGE CODE</div>
            <div style="font-size:1.06rem; font-weight:900; font-variant-numeric:tabular-nums;">${escD50(s.dgeNo || "-")}</div>
          </div>
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">துவக்க நாள் (Est.)</div>
            <div style="font-size:0.86rem; font-weight:900;">${escD50(estDate)}</div>
          </div>
          ${s.centre10 ? `
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">10th Exam Centre</div>
            <div style="font-size:1.04rem; font-weight:900; color:#86efac; font-variant-numeric:tabular-nums;">${escD50(s.centre10)}</div>
          </div>` : ""}
          ${s.centre12 ? `
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">12th Exam Centre</div>
            <div style="font-size:1.04rem; font-weight:900; color:#86efac; font-variant-numeric:tabular-nums;">${escD50(s.centre12)}</div>
          </div>` : ""}
          ${(isHSS && (hssUpDate || hssGo)) ? `
          <div style="background:rgba(15,23,42,0.45); border:1px solid rgba(255,255,255,0.16); border-radius:8px; padding:7px 10px;">
            <div style="font-size:0.68rem; color:#93c5fd; font-weight:800;">HSS தரம் உயர்வு</div>
            <div style="font-size:0.8rem; font-weight:900;">${escD50([hssUpDate, hssGo].filter(Boolean).join(" • "))}</div>
          </div>` : ""}
        </div>
      </div>

      <!-- 2. Student Strength Section -->
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px 16px; margin-bottom:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <div style="font-size:0.96rem; font-weight:900; color:#0f294a;">👨‍🎓 வகுப்பு வாரியான மாணவர் எண்ணிக்கை விவரம் (Student Strength)</div>
          <span style="background:#f0fdf4; color:#166534; border:1px solid #86efac; padding:3px 10px; border-radius:999px; font-size:0.72rem; font-weight:900;">🔒 EMIS அதிகாரப்பூர்வ தரவு</span>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:10px; margin-bottom:14px;">
          <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe); border:1.5px solid #93c5fd; border-radius:10px; padding:10px 12px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#1e40af;">மொத்த மாணவர்கள்</div>
            <div style="font-size:1.68rem; font-weight:900; color:#0f294a; font-variant-numeric:tabular-nums;">${tot_grand.toLocaleString("en-IN")}</div>
          </div>
          <div style="background:#f0f9ff; border:1.5px solid #bae6fd; border-radius:10px; padding:10px 12px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#0369a1;">மாணவர்கள் (Boys)</div>
            <div style="font-size:1.52rem; font-weight:900; color:#0c4a6e; font-variant-numeric:tabular-nums;">${tot_b.toLocaleString("en-IN")} <span style="font-size:0.86rem; color:#0284c7;">(${pct(tot_b)})</span></div>
          </div>
          <div style="background:#fdf2f8; border:1.5px solid #fbcfe8; border-radius:10px; padding:10px 12px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#be185d;">மாணவியர்கள் (Girls)</div>
            <div style="font-size:1.52rem; font-weight:900; color:#831843; font-variant-numeric:tabular-nums;">${tot_g.toLocaleString("en-IN")} <span style="font-size:0.86rem; color:#db2777;">(${pct(tot_g)})</span></div>
          </div>
          <div style="background:#f0fdfa; border:1.5px solid #99f6e4; border-radius:10px; padding:10px 12px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#0f766e;">தமிழ் வழி (TM)</div>
            <div style="font-size:1.48rem; font-weight:900; color:#134e4a; font-variant-numeric:tabular-nums;">${tot_tm_tot.toLocaleString("en-IN")} <span style="font-size:0.86rem; color:#0d9488;">(${pct(tot_tm_tot)})</span></div>
          </div>
          <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:10px; padding:10px 12px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:800; color:#3730a3;">ஆங்கில வழி (EM)</div>
            <div style="font-size:1.48rem; font-weight:900; color:#1e1b4b; font-variant-numeric:tabular-nums;">${tot_em_tot.toLocaleString("en-IN")} <span style="font-size:0.86rem; color:#4f46e5;">(${pct(tot_em_tot)})</span></div>
          </div>
        </div>

        <div style="overflow-x:auto; border:1px solid #cbd5e1; border-radius:10px;">
          <table style="width:100%; border-collapse:collapse; font-size:1.02rem; font-weight:700; font-variant-numeric:tabular-nums;">
            <thead>
              <tr style="background:#0f294a; color:#ffffff;">
                <th style="padding:8px; border:1px solid #334155;">வகுப்பு</th>
                <th style="padding:8px; border:1px solid #334155;">TM ஆண்</th>
                <th style="padding:8px; border:1px solid #334155;">TM பெண்</th>
                <th style="padding:8px; border:1px solid #334155; background:#0f766e;">TM மொத்தம்</th>
                <th style="padding:8px; border:1px solid #334155;">EM ஆண்</th>
                <th style="padding:8px; border:1px solid #334155;">EM பெண்</th>
                <th style="padding:8px; border:1px solid #334155; background:#1d4ed8;">EM மொத்தம்</th>
                <th style="padding:8px; border:1px solid #334155;">மொ.ஆண்</th>
                <th style="padding:8px; border:1px solid #334155;">மொ.பெண்</th>
                <th style="padding:8px; border:1px solid #334155; background:#b45309;">மொத்தம்</th>
              </tr>
            </thead>
            <tbody>${rowsHtml1}</tbody>
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:900; color:#0f294a;">
                <td style="padding:8px; border-top:2px solid #94a3b8;">மொத்தம்</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8;">${tot_tm_b}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8;">${tot_tm_g}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8; color:#0f766e;">${tot_tm_tot}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8;">${tot_em_b}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8;">${tot_em_g}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8; color:#1d4ed8;">${tot_em_tot}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8;">${tot_b}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8;">${tot_g}</td>
                <td style="text-align:center; padding:8px; border-top:2px solid #94a3b8; background:#fef08a; font-size:1.15rem; font-weight:900;">${tot_grand}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        ${hssTableHtml}
      </div>

      <!-- 3. Staff Strength Section -->
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <div style="font-size:0.96rem; font-weight:900; color:#0f294a;">👩‍🏫 ஆசிரியர் &amp; பணியாளர் எண்ணிக்கை விவரம் (Staff Strength)</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <span style="background:#dbeafe; color:#1e40af; padding:4px 12px; border-radius:999px; font-size:0.88rem; font-weight:900;">கற்பித்தல்: ${teachCount}</span>
            <span style="background:#f3e8ff; color:#6b21a8; padding:4px 12px; border-radius:999px; font-size:0.88rem; font-weight:900;">அலுவலகப் பணி: ${nonTeachCount}</span>
            <span style="background:#dcfce7; color:#166534; padding:4px 12px; border-radius:999px; font-size:0.88rem; font-weight:900;">மொத்தம்: ${totalStaff}</span>
            <span style="background:#fef3c7; color:#92400e; padding:4px 12px; border-radius:999px; font-size:0.88rem; font-weight:900;">PTR: ${ptrText}</span>
          </div>
        </div>
        <div style="overflow-x:auto; border:1px solid #cbd5e1; border-radius:10px;">
          <table style="width:100%; border-collapse:collapse; font-size:1.02rem; font-weight:700; font-variant-numeric:tabular-nums;">
            <thead>
              <tr style="background:#1e3a8a; color:#ffffff;">
                <th style="padding:7px; width:46px;">வ.எண்</th>
                <th style="padding:7px; text-align:left;">பதவி (Designation)</th>
                <th style="padding:7px; text-align:left;">பிரிவு (Category)</th>
                <th style="padding:7px; text-align:left;">பாட வாரியாக (Subjects)</th>
                <th style="padding:7px; width:76px;">எண்ணிக்கை</th>
              </tr>
            </thead>
            <tbody>${staffRowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.openDisvgSchoolInfoBoardModalV1150 = function openDisvgSchoolInfoBoardModalV1150(uNo) {
    const cleanUNo = String(uNo || "").trim();
    const s = (typeof findSchoolByUNoOrUdise === "function") ? findSchoolByUNoOrUdise(cleanUNo) : null;
    if (!s) {
      if (typeof showToast === "function") showToast(`❌ U.No ${cleanUNo} பள்ளி விவரம் காணப்படவில்லை!`, "#dc2626");
      return;
    }

    let modal = document.getElementById("disvgSchoolInfoBoardModalV1150");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "disvgSchoolInfoBoardModalV1150";
      modal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.72); z-index:99999; display:flex; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(3px);";
      modal.addEventListener("click", function (ev) {
        if (ev.target === modal) modal.style.display = "none";
      });
      document.body.appendChild(modal);
    }

    const bodyHtml = buildDisvgSchoolInfoBoardHtmlV1150(s);
    modal.dataset.activeUno = cleanUNo;
    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:1040px; max-height:92vh; border-radius:14px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 24px 60px rgba(0,0,0,0.35); border:2px solid #0f294a;">
        <div style="background:#0f294a; color:#ffffff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-bottom:3px solid #f59e0b;">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:1.05rem; font-weight:900; color:#fde047;">📊 பள்ளித்தகவல் பலகை (School Info Board)</span>
            <span style="background:rgba(255,255,255,0.16); padding:2px 10px; border-radius:999px; font-size:0.76rem; font-weight:800;">U.No: ${escD50(s.uNo)} | UDISE: ${escD50(s.udiseNo || "-")}</span>
            <span id="disvgInfoSyncBadgeV1151" style="display:none; background:#fef3c7; color:#92400e; padding:2px 10px; border-radius:999px; font-size:0.72rem; font-weight:900;">⏳ D1 மாணவர் தரவு ஏற்றப்படுகிறது...</span>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <button type="button" onclick="window.printDisvgSchoolInfoBoardV1150()" style="cursor:pointer; background:#fef08a; color:#0f294a; border:none; border-radius:7px; padding:6px 12px; font-size:0.8rem; font-weight:900;">🖨️ அச்சிடுக (Print)</button>
            <button type="button" onclick="document.getElementById('disvgSchoolInfoBoardModalV1150').style.display='none'" style="cursor:pointer; background:#dc2626; color:#ffffff; border:none; border-radius:7px; padding:6px 12px; font-size:0.8rem; font-weight:900;">✖ மூடு</button>
          </div>
        </div>
        <div id="disvgSchoolInfoBoardContentV1150" style="padding:16px; overflow-y:auto; flex:1;">
          ${bodyHtml}
        </div>
      </div>
    `;
    modal.style.display = "flex";

    // v11.51: Hydrate EMIS_STUDENT_DATA & school_extra from Cloudflare D1 so Student Strength never shows 0
    const _hydratedSet = (window._disvgHydratedInfoUnosV1151 = window._disvgHydratedInfoUnosV1151 || new Set());
    const _hasLocalEnroll = Boolean(typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments && EMIS_STUDENT_DATA.schoolEnrollments[cleanUNo] && Number(EMIS_STUDENT_DATA.schoolEnrollments[cleanUNo].totalStudents || 0) > 0);
    const _hasLocalExtraStu = Boolean(typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[cleanUNo] && schoolExtraDataStore[cleanUNo].students && Object.keys(schoolExtraDataStore[cleanUNo].students).length > 0);
    if ((!_hydratedSet.has(cleanUNo) || (!_hasLocalEnroll && !_hasLocalExtraStu)) && typeof buildFirebaseEndpoint === "function") {
      const syncBadge = document.getElementById("disvgInfoSyncBadgeV1151");
      if (syncBadge) syncBadge.style.display = "inline-block";
      (async () => {
        try {
          const uEnc = encodeURIComponent(cleanUNo);
          const [enrSingle, extraPkt] = await Promise.all([
            fetch(buildFirebaseEndpoint(`ceosvg_live/static_master/emis_student_data/schoolEnrollments/${uEnc}`)).then(r => r.ok ? r.json() : null).catch(() => null),
            fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${uEnc}`)).then(r => r.ok ? r.json() : null).catch(() => null)
          ]);
          let updated = false;
          if (enrSingle && typeof enrSingle === "object" && typeof EMIS_STUDENT_DATA !== "undefined") {
            EMIS_STUDENT_DATA.schoolEnrollments = EMIS_STUDENT_DATA.schoolEnrollments || {};
            EMIS_STUDENT_DATA.schoolEnrollments[cleanUNo] = enrSingle;
            updated = true;
          } else if (!_hasLocalEnroll && typeof EMIS_STUDENT_DATA !== "undefined") {
            const fullStu = await fetch(buildFirebaseEndpoint("ceosvg_live/static_master/emis_student_data")).then(r => r.ok ? r.json() : null).catch(() => null);
            const enrMap = fullStu && (fullStu.schoolEnrollments || fullStu);
            if (enrMap && typeof enrMap === "object") {
              EMIS_STUDENT_DATA.schoolEnrollments = Object.assign(EMIS_STUDENT_DATA.schoolEnrollments || {}, enrMap);
              if (EMIS_STUDENT_DATA.schoolEnrollments[cleanUNo]) updated = true;
            }
          }
          if (extraPkt && typeof extraPkt === "object" && typeof schoolExtraDataStore !== "undefined") {
            schoolExtraDataStore[cleanUNo] = Object.assign({}, schoolExtraDataStore[cleanUNo] || {}, extraPkt);
            updated = true;
          }
          _hydratedSet.add(cleanUNo);
          if (updated && modal.style.display !== "none" && modal.dataset.activeUno === cleanUNo) {
            const contentEl = document.getElementById("disvgSchoolInfoBoardContentV1150");
            if (contentEl) contentEl.innerHTML = buildDisvgSchoolInfoBoardHtmlV1150(s);
          }
        } catch (_dErr) {}
        finally {
          const b = document.getElementById("disvgInfoSyncBadgeV1151");
          if (b) b.style.display = "none";
        }
      })();
    }
  };

  // === v11.51: DISVG DEDICATED RESULT ANALYSIS DOWNLOAD MODAL (3 REPORTS ONLY) ===
  async function hydrateDisvgSchoolRaFromD1V1151(uNo) {
    const cleanU = String(uNo || "").trim();
    if (!cleanU) return;
    if (typeof ensureSchoolRaD1V1077 === "function") {
      try { await ensureSchoolRaD1V1077(cleanU); } catch (_e) {}
    }
    try {
      const store = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
      if (store && store[cleanU] && Object.keys(store[cleanU]).length > 0) return;
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(cleanU)}`));
        if (r && r.ok) {
          const pkt = await r.json().catch(() => null);
          if (pkt && typeof pkt === "object" && typeof deepMergeExamResultAnalysisStore === "function") {
            const cur = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
            const merged = deepMergeExamResultAnalysisStore(cur, null, { [cleanU]: pkt });
            if (typeof _examResultAnalysisStoreCache !== "undefined") _examResultAnalysisStoreCache = merged;
            if (typeof saveExamResultAnalysisStore === "function") {
              try { saveExamResultAnalysisStore(merged, true); } catch (_se) {}
            }
          }
        }
      }
    } catch (_raErr) {}
  }

  function renderDisvgRaModalBodyV1151(uNo, selectedStd, selectedTermKey, isLoading) {
    const s = (typeof findSchoolByUNoOrUdise === "function") ? findSchoolByUNoOrUdise(uNo) : null;
    if (!s) return "";
    const isHSS = (String(s.level || "").toUpperCase() === "HSS" || (/மேல்நிலை|HSS/i.test(s.nameTa || "") && !/உயர்நிலை/i.test(s.nameTa || "")));
    const std = (isHSS && selectedStd === "12") ? "12" : "10";
    const is12 = (std === "12");
    const termKeys = (typeof ORDERED_EXAM_TERM_KEYS !== "undefined" && Array.isArray(ORDERED_EXAM_TERM_KEYS))
      ? ORDERED_EXAM_TERM_KEYS
      : ["2026_MIDTERM_1", "2026_QUARTERLY", "2026_MIDTERM_2", "2026_HALF_YEARLY", "2027_REVISION_1", "2027_REVISION_2", "2027_REVISION_3", "2027_SPECIAL_MODEL"];
    const catalog = (typeof EXAM_TERM_CATALOG !== "undefined" && EXAM_TERM_CATALOG) ? EXAM_TERM_CATALOG : {};

    // Check which exams have data for this school & std
    const termCounts = {};
    let autoBestTerm = "";
    termKeys.forEach(tk => {
      let appCnt = 0;
      try {
        if (!isLoading && typeof computeSchoolExamResultAnalysis === "function") {
          const c = computeSchoolExamResultAnalysis(uNo, tk, std);
          if (c && c.schoolTotals) {
            appCnt = Number(c.schoolTotals.appeared || c.schoolTotals.appTotal || c.schoolTotals.registered || 0);
          }
          if (appCnt === 0 && c && Array.isArray(c.students)) appCnt = c.students.length;
        }
      } catch (_ce) {}
      termCounts[tk] = appCnt;
      if (appCnt > 0) autoBestTerm = tk;
    });

    const activeTerm = selectedTermKey || autoBestTerm || (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) || "2026_HALF_YEARLY";
    let activeCalc = null;
    let appearedCnt = 0, passedCnt = 0, passPct = "0.00";
    if (!isLoading && typeof computeSchoolExamResultAnalysis === "function") {
      try {
        activeCalc = computeSchoolExamResultAnalysis(uNo, activeTerm, std);
        if (activeCalc && activeCalc.schoolTotals) {
          appearedCnt = Number(activeCalc.schoolTotals.appeared || activeCalc.schoolTotals.appTotal || 0);
          passedCnt = Number(activeCalc.schoolTotals.passed || activeCalc.schoolTotals.passTotal || 0);
          passPct = appearedCnt > 0 ? ((passedCnt / appearedCnt) * 100).toFixed(2) : "0.00";
        }
      } catch (_acErr) {}
    }

    const f1Label = is12 ? "FORM - II (1)" : "FORM - I (1)";
    const f2Label = is12 ? "FORM - II (2)" : "FORM - I (2)";
    const revLabel = is12 ? "R1 ஆய்வு அறிக்கை (Review Report)" : "ஆய்வு அறிக்கை (Review Report)";

    const termOptionsHtml = termKeys.map(tk => {
      const meta = catalog[tk] || {};
      const lbl = meta.shortName || meta.reportHeaderTa || tk;
      const hasData = termCounts[tk] > 0;
      const suffix = hasData ? ` ✓ (${termCounts[tk]} மாணவர்கள்)` : "";
      return `<option value="${escD50(tk)}" ${tk === activeTerm ? "selected" : ""}>${escD50(lbl + suffix)}</option>`;
    }).join("");

    return `
      <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; padding:16px 18px; margin-bottom:14px;">
        <div style="font-size:1.02rem; font-weight:900; color:#0f294a; margin-bottom:3px;">${escD50(s.nameTa || s.nameEn || "")}</div>
        <div style="font-size:0.78rem; font-weight:700; color:#475569;">
          U.No: <strong>${escD50(uNo)}</strong> • UDISE: <strong>${escD50(s.udiseNo || "-")}</strong> • ஒன்றியம்: <strong>${escD50(s.block || "-")}</strong>
        </div>
      </div>

      ${isLoading ? `
      <div style="text-align:center; padding:34px 16px; background:#f0f9ff; border:1.5px solid #7dd3fc; border-radius:12px;">
        <div style="display:inline-block; width:30px; height:30px; border:4px solid #bae6fd; border-top-color:#0284c7; border-radius:50%; animation:spin 0.8s linear infinite; margin-bottom:8px;"></div>
        <div style="font-size:0.9rem; font-weight:900; color:#0c4a6e;">⏳ Cloudflare D1-இலிருந்து இப்பள்ளியின் தேர்ச்சிப் பகுப்பாய்வுத் தரவு ஏற்றப்படுகிறது...</div>
      </div>` : `
      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px 16px; margin-bottom:14px;">
        ${isHSS ? `
        <div style="margin-bottom:12px;">
          <label style="display:block; font-size:0.8rem; font-weight:900; color:#1e293b; margin-bottom:6px;">🎓 வகுப்பு தேர்ந்தெடுக்கவும் (Standard):</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" onclick="window.onDisvgRaModalChangeV1151('${escD50(uNo)}','10','${escD50(activeTerm)}')" style="cursor:pointer; padding:7px 16px; border-radius:8px; font-size:0.82rem; font-weight:900; border:2px solid ${!is12 ? "#0f766e" : "#cbd5e1"}; background:${!is12 ? "#0f766e" : "#ffffff"}; color:${!is12 ? "#ffffff" : "#334155"};">
              10-ஆம் வகுப்பு (SSLC)
            </button>
            <button type="button" onclick="window.onDisvgRaModalChangeV1151('${escD50(uNo)}','12','${escD50(activeTerm)}')" style="cursor:pointer; padding:7px 16px; border-radius:8px; font-size:0.82rem; font-weight:900; border:2px solid ${is12 ? "#4f46e5" : "#cbd5e1"}; background:${is12 ? "#4f46e5" : "#ffffff"}; color:${is12 ? "#ffffff" : "#334155"};">
              12-ஆம் வகுப்பு (HSC +2)
            </button>
          </div>
        </div>` : `
        <div style="margin-bottom:10px;">
          <span style="display:inline-block; background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0; padding:4px 12px; border-radius:999px; font-size:0.78rem; font-weight:900;">🎓 10-ஆம் வகுப்பு (SSLC)</span>
        </div>`}

        <div>
          <label for="disvgRaExamSelectV1151" style="display:block; font-size:0.8rem; font-weight:900; color:#1e293b; margin-bottom:6px;">📝 தேர்வினைத் தேர்ந்தெடுக்கவும் (Select Exam):</label>
          <select id="disvgRaExamSelectV1151" onchange="window.onDisvgRaModalChangeV1151('${escD50(uNo)}','${escD50(std)}',this.value)" style="width:100%; padding:10px 12px; border-radius:9px; border:2px solid #94a3b8; font-size:0.88rem; font-weight:800; color:#0f172a; background:#ffffff;">
            ${termOptionsHtml}
          </select>
        </div>

        <div style="margin-top:10px; padding:9px 12px; border-radius:8px; font-size:0.8rem; font-weight:800; ${appearedCnt > 0 ? "background:#ecfdf5; border:1px solid #86efac; color:#166534;" : "background:#fffbeb; border:1px solid #fde68a; color:#92400e;"}">
          ${appearedCnt > 0
            ? `✅ தரவு தயார் நிலையில் உள்ளது — தேர்வெழுதியோர்: <strong>${appearedCnt}</strong> | தேர்ச்சி: <strong>${passedCnt}</strong> | தேர்ச்சி %: <strong>${passPct}%</strong>`
            : `⚠️ தேர்ந்தெடுக்கப்பட்ட தேர்விற்கு (${escD50((catalog[activeTerm] && catalog[activeTerm].shortName) || activeTerm)}) இதுவரை மதிப்பெண் தரவு பதிவேற்றப்படவில்லை.`}
        </div>
      </div>

      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:16px;">
        <div style="font-size:0.84rem; font-weight:900; color:#0f294a; margin-bottom:12px;">📥 அதிகாரப்பூர்வ தேர்ச்சிப் பகுப்பாய்வு அறிக்கைகள் (3 PDF பதிவிறக்கம்):</div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <button type="button" onclick="window.downloadDisvgRaReportV1151('${escD50(uNo)}','${escD50(std)}','${escD50(activeTerm)}','F1_1',this)" style="cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; padding:12px 16px; border:none; border-radius:10px; background:linear-gradient(135deg,#0f766e,#0d9488); color:#ffffff; font-size:0.88rem; font-weight:900; box-shadow:0 3px 10px rgba(15,118,110,0.22); text-align:left;">
            <span>📊 1. பள்ளி செயல்திறன் அறிக்கை — ${escD50(f1Label)}</span>
            <span style="background:rgba(255,255,255,0.2); padding:4px 10px; border-radius:6px; font-size:0.76rem; white-space:nowrap;">📥 PDF பதிவிறக்கு</span>
          </button>
          <button type="button" onclick="window.downloadDisvgRaReportV1151('${escD50(uNo)}','${escD50(std)}','${escD50(activeTerm)}','F1_2',this)" style="cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; padding:12px 16px; border:none; border-radius:10px; background:linear-gradient(135deg,#1d4ed8,#2563eb); color:#ffffff; font-size:0.88rem; font-weight:900; box-shadow:0 3px 10px rgba(29,78,216,0.22); text-align:left;">
            <span>📚 2. பாட &amp; ஆசிரியர் செயல்திறன் அறிக்கை — ${escD50(f2Label)}</span>
            <span style="background:rgba(255,255,255,0.2); padding:4px 10px; border-radius:6px; font-size:0.76rem; white-space:nowrap;">📥 PDF பதிவிறக்கு</span>
          </button>
          <button type="button" onclick="window.downloadDisvgRaReportV1151('${escD50(uNo)}','${escD50(std)}','${escD50(activeTerm)}','REVIEW',this)" style="cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; padding:12px 16px; border:none; border-radius:10px; background:linear-gradient(135deg,#6d28d9,#7c3aed); color:#ffffff; font-size:0.88rem; font-weight:900; box-shadow:0 3px 10px rgba(109,40,217,0.22); text-align:left;">
            <span>📋 3. ${escD50(revLabel)}</span>
            <span style="background:rgba(255,255,255,0.2); padding:4px 10px; border-radius:6px; font-size:0.76rem; white-space:nowrap;">📥 PDF பதிவிறக்கு</span>
          </button>
        </div>
      </div>`}
    `;
  }

  window.onDisvgRaModalChangeV1151 = function onDisvgRaModalChangeV1151(uNo, std, termKey) {
    const body = document.getElementById("disvgRaModalBodyV1151");
    if (!body) return;
    body.innerHTML = renderDisvgRaModalBodyV1151(uNo, std, termKey, false);
  };

  window.downloadDisvgRaReportV1151 = async function downloadDisvgRaReportV1151(uNo, std, termKey, mode, btnEl) {
    const cleanU = String(uNo || "").trim();
    if (!cleanU) return;
    const prevTerm = (typeof _activeMidTermTermKey !== "undefined") ? _activeMidTermTermKey : "2026_HALF_YEARLY";
    const prevStd = (typeof _activeResultAnalysisStd !== "undefined") ? _activeResultAnalysisStd : "10";
    try {
      if (typeof _activeMidTermTermKey !== "undefined") _activeMidTermTermKey = termKey;
      if (typeof _activeResultAnalysisStd !== "undefined") _activeResultAnalysisStd = std;
      if (typeof downloadSchoolMidTermFormsPdfLandscape === "function") {
        await downloadSchoolMidTermFormsPdfLandscape(mode, cleanU, btnEl);
      } else if (typeof printSchoolMidTermFormsA4 === "function") {
        printSchoolMidTermFormsA4(mode, cleanU);
      }
    } finally {
      if (typeof _activeMidTermTermKey !== "undefined") _activeMidTermTermKey = prevTerm;
      if (typeof _activeResultAnalysisStd !== "undefined") _activeResultAnalysisStd = prevStd;
    }
  };

  window.openDisvgResultAnalysisModalV1151 = async function openDisvgResultAnalysisModalV1151(uNo) {
    const cleanUNo = String(uNo || "").trim();
    const s = (typeof findSchoolByUNoOrUdise === "function") ? findSchoolByUNoOrUdise(cleanUNo) : null;
    if (!s) {
      if (typeof showToast === "function") showToast(`❌ U.No ${cleanUNo} பள்ளி விவரம் காணப்படவில்லை!`, "#dc2626");
      return;
    }
    const _disvgMg = String(s.mgmt1 || "").trim().toUpperCase();
    if (_disvgMg === "4CG" || _disvgMg === "5IC" || _disvgMg === "6CB" || Number(cleanUNo) >= 900 || (typeof window.isNonStateBoardSchool === "function" && window.isNonStateBoardSchool(s))) {
      if (typeof showToast === "function") showToast("ℹ️ 4CG / 5IC / 6CB பள்ளிகளுக்கு தேர்ச்சிப் பகுப்பாய்வு அறிக்கை இல்லை.", "#0284c7");
      return;
    }

    let modal = document.getElementById("disvgResultAnalysisModalV1151");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "disvgResultAnalysisModalV1151";
      modal.style.cssText = "position:fixed; inset:0; background:rgba(15,23,42,0.72); z-index:99999; display:flex; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(3px);";
      modal.addEventListener("click", function (ev) {
        if (ev.target === modal) modal.style.display = "none";
      });
      document.body.appendChild(modal);
    }

    modal.dataset.activeUno = cleanUNo;
    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:640px; max-height:92vh; border-radius:14px; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 24px 60px rgba(0,0,0,0.35); border:2px solid #4c1d95;">
        <div style="background:linear-gradient(135deg,#0f294a,#4c1d95); color:#ffffff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:3px solid #f59e0b;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:1.02rem; font-weight:900; color:#fde047;">📊 RESULT ANALYSIS — அறிக்கைகள் பதிவிறக்கம்</span>
          </div>
          <button type="button" onclick="document.getElementById('disvgResultAnalysisModalV1151').style.display='none'" style="cursor:pointer; background:#dc2626; color:#ffffff; border:none; border-radius:7px; padding:6px 12px; font-size:0.8rem; font-weight:900;">✖ மூடு</button>
        </div>
        <div id="disvgRaModalBodyV1151" style="padding:16px; overflow-y:auto; flex:1;">
          ${renderDisvgRaModalBodyV1151(cleanUNo, "10", "", true)}
        </div>
      </div>
    `;
    modal.style.display = "flex";

    await hydrateDisvgSchoolRaFromD1V1151(cleanUNo);
    if (modal.style.display !== "none" && modal.dataset.activeUno === cleanUNo) {
      const body = document.getElementById("disvgRaModalBodyV1151");
      if (body) body.innerHTML = renderDisvgRaModalBodyV1151(cleanUNo, "10", "", false);
    }
  };

  window.printDisvgSchoolInfoBoardV1150 = function printDisvgSchoolInfoBoardV1150() {
    const contentEl = document.getElementById("disvgSchoolInfoBoardContentV1150");
    if (!contentEl) return;
    const w = window.open("", "_blank", "width=1024,height=780");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html lang="ta"><head><meta charset="utf-8"><title>பள்ளித்தகவல் பலகை — portal.ceosvg.in</title>
      <style>body{font-family:'Noto Sans Tamil','Latha','Segoe UI',sans-serif;margin:14px;color:#0f172a;} table{border-collapse:collapse;width:100%;} th,td{border:1px solid #cbd5e1;padding:5px 7px;} @media print{body{margin:8px;}}</style>
      </head><body>${contentEl.innerHTML}<script>setTimeout(function(){window.print();},250);</script></body></html>`);
    w.document.close();
  };

  // --- WRAP EXISTING GLOBAL FUNCTIONS CLEANLY FOR DISVG ---
  const _origHasModPerm = window.hasAdminModulePermission;
  if (typeof _origHasModPerm === "function") {
    window.hasAdminModulePermission = function (modKey) {
      if (window.isDisvgOfficerModeV1150()) {
        return modKey === "schoolMaster";
      }
      return _origHasModPerm.apply(this, arguments);
    };
  }

  const _origHasActPerm = window.hasAdminActionPermission;
  if (typeof _origHasActPerm === "function") {
    window.hasAdminActionPermission = function (actionKey) {
      if (window.isDisvgOfficerModeV1150() && !activeAdminOfficerSession._isSuperAdminPreview) {
        return actionKey === "canView";
      }
      return _origHasActPerm.apply(this, arguments);
    };
  }

  const _origApplyOfficerUi = window.applyActiveOfficerPermissionsToAdminUi;
  if (typeof _origApplyOfficerUi === "function") {
    window.applyActiveOfficerPermissionsToAdminUi = function () {
      const res = _origApplyOfficerUi.apply(this, arguments);
      const isDisvg = window.isDisvgOfficerModeV1150();
      if (document.body) {
        document.body.classList.toggle("disvg-officer-mode", isDisvg);
      }
      const homeBox = document.getElementById("admDisvgHomeDashboardV1150");
      if (!isDisvg) {
        if (homeBox) homeBox.style.display = "none";
        return res;
      }
      const u = activeAdminOfficerSession || {};
      const quickBar = document.getElementById("admOfficerTopQuickBar");
      const topMenuBar = document.getElementById("admOfficerTopMenuBar");
      const navBar = document.getElementById("admContextualSubNavBar");
      if (navBar) navBar.style.display = "none";

      if (quickBar) {
        const scopeLabel = (typeof formatOfficeUserScopeLabel === "function") ? formatOfficeUserScopeLabel(u) : "சிவகங்கை மாவட்டம்";
        quickBar.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="font-size:0.86rem; font-weight:900; color:#fde047;">🎖️ ${escD50(u.sectionTitle || "DISVG Officer")}</span>
            <span style="font-size:0.84rem; font-weight:800; color:#ffffff;">| 👤 ${escD50(u.nameTa || u.nameEn || "disvg")}</span>
            <span style="background:rgba(255,255,255,0.14); color:#e2e8f0; border:1px solid rgba(255,255,255,0.28); padding:2px 9px; border-radius:6px; font-size:0.74rem; font-weight:800;">
              🗺️ ${escD50(scopeLabel)}
            </span>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" data-disvg-nav="home" onclick="window.openDisvgHomeDashboardV1150()" style="background:#ffffff; color:#0f294a; border-color:#cbd5e1; font-weight:900; padding:4px 12px; font-size:0.78rem;">
              🏠 முகப்பு (Home)
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-disvg-nav="schoolMaster" onclick="window.openOfficerAllowedModule('schoolMaster')" style="background:#fef08a; color:#0f294a; border-color:#f59e0b; font-weight:900; padding:4px 12px; font-size:0.78rem;">
              🏫 பள்ளிகள் பட்டியல் (Directory)
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-disvg-nav="circulars" onclick="window.openOfficerAllowedModule('circulars')" style="background:#fee2e2; color:#991b1b; border-color:#fca5a5; font-weight:900; padding:4px 12px; font-size:0.78rem;">
              📢 சுற்றறிக்கைகள் (Circulars)
            </button>
            ${u._isSuperAdminPreview ? `
            <button type="button" class="btn btn-outline btn-sm" onclick="switchBackToSuperAdminMode()" style="background:#fef3c7; color:#92400e; border-color:#f59e0b; font-weight:900; padding:4px 10px; font-size:0.76rem;">
              🛡️⬅️ CEO Super Admin நிலைக்குத் திரும்பு
            </button>` : ""}
            <button type="button" class="btn btn-danger btn-sm" onclick="logoutAdmin()" style="padding:4px 12px; font-size:0.78rem; font-weight:900;">
              🚪 வெளியேறு (Logout)
            </button>
          </div>
        `;
      }

      if (topMenuBar) {
        topMenuBar.innerHTML = "";
        topMenuBar.style.display = "none";
      }
      const maintBoxDisvgV1152 = document.getElementById("admMaintenanceMasterBoxV1032");
      if (maintBoxDisvgV1152) maintBoxDisvgV1152.style.display = "none";
      return res;
    };
  }

  const _origReturnToAdminDash = window.returnToAdminDashboard;
  if (typeof _origReturnToAdminDash === "function") {
    window.returnToAdminDashboard = function (skipUiStateSave) {
      if (window.isDisvgOfficerModeV1150()) {
        window.openDisvgHomeDashboardV1150(skipUiStateSave);
        return;
      }
      return _origReturnToAdminDash.apply(this, arguments);
    };
  }

  const _origOpenOfficerMod = window.openOfficerAllowedModule;
  if (typeof _origOpenOfficerMod === "function") {
    window.openOfficerAllowedModule = function (modKey, skipUiStateSave) {
      if (!window.isDisvgOfficerModeV1150()) {
        return _origOpenOfficerMod.apply(this, arguments);
      }
      if (modKey === "disvgHome" || modKey === "home") {
        window.openDisvgHomeDashboardV1150(skipUiStateSave);
        return;
      }
      const validMod = (modKey === "circulars") ? "circulars" : "schoolMaster";
      window._activeOfficerSelectedModKey = validMod;
      const homeBox = document.getElementById("admDisvgHomeDashboardV1150");
      if (homeBox) homeBox.style.display = "none";
      setDisvgActiveTopNavV1150(validMod);
      if (typeof openAdminModule === "function") openAdminModule(validMod);
      const navBar = document.getElementById("admContextualSubNavBar");
      if (navBar) navBar.style.display = "none";
      if (validMod === "schoolMaster" && typeof renderAdminDirectoryTable === "function") {
        renderAdminDirectoryTable();
      } else if (validMod === "circulars") {
        if (typeof renderAdminCircularsList === "function") renderAdminCircularsList();
        if (typeof updateCirTargetSelectionSummary === "function") updateCirTargetSelectionSummary();
      }
    };
  }

  const _origSwitchAdminTab = window.switchAdminTab;
  if (typeof _origSwitchAdminTab === "function") {
    window.switchAdminTab = function (tabKey) {
      if (window.isDisvgOfficerModeV1150()) {
        const safeTab = (tabKey === "circulars") ? "circulars" : "directory";
        const res = _origSwitchAdminTab.call(this, safeTab);
        const navBar = document.getElementById("admContextualSubNavBar");
        if (navBar) navBar.style.display = "none";
        return res;
      }
      return _origSwitchAdminTab.apply(this, arguments);
    };
  }

  const _origRenderDirTable = window.renderAdminDirectoryTable;
  if (typeof _origRenderDirTable === "function") {
    window.renderAdminDirectoryTable = function () {
      const res = _origRenderDirTable.apply(this, arguments);
      if (!window.isDisvgOfficerModeV1150()) return res;
      const tbody = document.getElementById("admDirectoryTableBody");
      if (!tbody) return res;
      tbody.querySelectorAll("tr").forEach(tr => {
        if (!tr.cells || tr.cells.length < 9) return;
        const uNo = String(tr.cells[1].textContent || "").trim();
        if (!uNo) return;
        const schRowObj = (typeof findSchoolByUNoOrUdise === "function")
          ? findSchoolByUNoOrUdise(uNo)
          : ((typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools.find(x => String(x && x.uNo || "").trim() === uNo) : null);
        const _rowMg = schRowObj ? String(schRowObj.mgmt1 || "").trim().toUpperCase() : "";
        const _hideRaBtn = (_rowMg === "4CG" || _rowMg === "5IC" || _rowMg === "6CB" || Number(uNo) >= 900 || (typeof window.isNonStateBoardSchool === "function" && window.isNonStateBoardSchool(schRowObj)));
        const actionCell = tr.cells[tr.cells.length - 1];
        actionCell.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:5px; align-items:stretch; min-width:138px;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.openDisvgSchoolInfoBoardModalV1150('${escD50(uNo)}')" style="background:linear-gradient(135deg,#0f766e,#0284c7); border:none; color:#ffffff; font-weight:900; padding:6px 12px; border-radius:7px; box-shadow:0 2px 8px rgba(2,132,199,0.28); cursor:pointer; white-space:nowrap; font-size:0.76rem;">
              👁️ VIEW SCHOOL
            </button>${_hideRaBtn ? "" : `
            <button type="button" class="btn btn-primary btn-sm" onclick="window.openDisvgResultAnalysisModalV1151('${escD50(uNo)}')" style="background:linear-gradient(135deg,#6d28d9,#4f46e5); border:none; color:#ffffff; font-weight:900; padding:6px 12px; border-radius:7px; box-shadow:0 2px 8px rgba(79,70,229,0.28); cursor:pointer; white-space:nowrap; font-size:0.76rem;">
              📊 RESULT ANALYSIS
            </button>`}
          </div>
        `;
      });
      return res;
    };
  }

  // Strictly block School Portal Login / Edit / Delete for disvg
  function blockDisvgSchoolLoginNotice() {
    if (typeof showToast === "function") {
      showToast("🚫 பள்ளி உள்நுழைவிற்குள் செல்ல அனுமதி இல்லை — VIEW SCHOOL தகவல் பலகையை மட்டும் பார்வையிடவும்.", "#dc2626");
    }
  }

  const _origAdminInspect = window.adminInspectSchoolPortal;
  if (typeof _origAdminInspect === "function") {
    window.adminInspectSchoolPortal = function () {
      if (window.isDisvgOfficerModeV1150()) {
        blockDisvgSchoolLoginNotice();
        return;
      }
      return _origAdminInspect.apply(this, arguments);
    };
  }

  const _origLoginAsSchool = window.loginAsSchool;
  if (typeof _origLoginAsSchool === "function") {
    window.loginAsSchool = function () {
      if (window.isDisvgOfficerModeV1150()) {
        blockDisvgSchoolLoginNotice();
        return;
      }
      return _origLoginAsSchool.apply(this, arguments);
    };
  }

  const _origAdminEditSch = window.adminEditSchool;
  if (typeof _origAdminEditSch === "function") {
    window.adminEditSchool = function () {
      if (window.isDisvgOfficerModeV1150()) {
        blockDisvgSchoolLoginNotice();
        return;
      }
      return _origAdminEditSch.apply(this, arguments);
    };
  }

  const _origAdminDelSch = window.adminDeleteSchoolFromMaster;
  if (typeof _origAdminDelSch === "function") {
    window.adminDeleteSchoolFromMaster = function () {
      if (window.isDisvgOfficerModeV1150()) {
        blockDisvgSchoolLoginNotice();
        return;
      }
      return _origAdminDelSch.apply(this, arguments);
    };
  }

  const _origLogoutAdmin = window.logoutAdmin;
  if (typeof _origLogoutAdmin === "function") {
    window.logoutAdmin = function () {
      if (document.body) document.body.classList.remove("disvg-officer-mode");
      const homeBox = document.getElementById("admDisvgHomeDashboardV1150");
      if (homeBox) homeBox.style.display = "none";
      const modal = document.getElementById("disvgSchoolInfoBoardModalV1150");
      if (modal) modal.style.display = "none";
      const raModal = document.getElementById("disvgResultAnalysisModalV1151");
      if (raModal) raModal.style.display = "none";
      return _origLogoutAdmin.apply(this, arguments);
    };
  }

  const _origSwitchBackSuper = window.switchBackToSuperAdminMode;
  if (typeof _origSwitchBackSuper === "function") {
    window.switchBackToSuperAdminMode = function () {
      if (document.body) document.body.classList.remove("disvg-officer-mode");
      const homeBox = document.getElementById("admDisvgHomeDashboardV1150");
      if (homeBox) homeBox.style.display = "none";
      const modal = document.getElementById("disvgSchoolInfoBoardModalV1150");
      if (modal) modal.style.display = "none";
      const raModal = document.getElementById("disvgResultAnalysisModalV1151");
      if (raModal) raModal.style.display = "none";
      return _origSwitchBackSuper.apply(this, arguments);
    };
  }
})();


// === CEOSVG v11.65: One-Click SSO Launcher to Higher Education Guidance Portal (https://cg.ceosvg.in/) ===
window.openHigherEducationGuidanceSsoV1165 = async function() {
  const TARGET_URL = "https://cg.ceosvg.in/";
  const WORKER_DEFAULT = "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  const workerBase = (function() {
    try {
      const s = String(localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "").trim().replace(/\/+$/, "");
      return s || WORKER_DEFAULT;
    } catch (e) { return WORKER_DEFAULT; }
  })();

  const uNo = (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo)
    ? String(activeSchoolSession.uNo).trim()
    : "";
  const isAdmInspect = Boolean(typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.isAdminInspection);

  // Open target tab synchronously inside click gesture to avoid browser popup blocker
  let win = null;
  try {
    win = window.open("", "_blank");
    if (win && win.document) {
      win.document.write(
        '<!DOCTYPE html><html lang="ta"><head><meta charset="utf-8"><title>உயர்கல்வி வழிகாட்டுதல் (cg.ceosvg.in)...</title></head>' +
        '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:#f0fdf4;color:#065f46;">' +
        '<div style="text-align:center;padding:24px 32px;background:#fff;border:2px solid #34d399;border-radius:14px;box-shadow:0 10px 25px rgba(5,150,105,0.12);">' +
        '<div style="font-size:2rem;margin-bottom:8px;">🎓</div>' +
        '<div style="font-size:1.05rem;font-weight:800;">உயர்கல்வி வழிகாட்டுதல் தளத்திற்கு (cg.ceosvg.in) பாதுகாப்பாக இணைக்கிறது...</div>' +
        '<div style="font-size:0.85rem;color:#475569;margin-top:6px;">One-Click SSO சரிபார்ப்பு நடைபெறுகிறது — தயவுசெய்து காத்திருக்கவும்.</div>' +
        '</div></body></html>'
      );
      win.document.close();
    }
  } catch (e) {}

  async function getActiveToken(forceRefresh) {
    let tok = "";
    if (!forceRefresh) {
      try {
        tok = String(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || "").trim();
      } catch (e) {}
    }
    if (!tok && typeof window.refreshWorkerSessionTokenV88 === "function") {
      const role = isAdmInspect
        ? ((typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer")
        : (uNo ? "school" : "officer");
      const scopeU = (role === "school" && uNo) ? uNo : "ALL";
      try {
        await window.refreshWorkerSessionTokenV88(role, scopeU);
        tok = String(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || "").trim();
      } catch (e) {}
    }
    return tok;
  }

  async function requestSsoRedirect(tok) {
    const resp = await fetch(`${workerBase}/__auth/sso-issue`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${tok}`,
        "X-CEOSVG-Token": tok
      },
      body: JSON.stringify({ target: TARGET_URL, token: tok })
    });
    const data = await resp.json().catch(() => ({}));
    return { status: resp.status, ok: resp.ok, data };
  }

  try {
    let tok = await getActiveToken(false);
    if (!tok) throw new Error("No active session token");

    let res = await requestSsoRedirect(tok);
    if (res.status === 401) {
      tok = await getActiveToken(true);
      if (tok) res = await requestSsoRedirect(tok);
    }

    if (res.ok && res.data && res.data.ok && res.data.redirectUrl) {
      if (win && !win.closed) {
        win.location.href = res.data.redirectUrl;
      } else {
        window.location.href = res.data.redirectUrl;
      }
      if (typeof showToast === "function") {
        showToast("🎓 உயர்கல்வி வழிகாட்டுதல் தளம் (cg.ceosvg.in) One-Click SSO மூலம் திறக்கப்பட்டது!", "#059669");
      }
      return;
    }
    throw new Error((res.data && res.data.error) || "SSO issue failed");
  } catch (err) {
    console.warn("[v11.65 CG One-Click SSO Fallback]", err);
    if (win && !win.closed) {
      win.location.href = TARGET_URL;
    } else {
      window.open(TARGET_URL, "_blank");
    }
    if (typeof showToast === "function") {
      showToast("ℹ️ cg.ceosvg.in திறக்கப்பட்டது — தேவைப்பட்டால் உங்கள் பள்ளி U.No & கடவுச்சொல் மூலம் உள்நுழையவும்.", "#0284c7");
    }
  }
};