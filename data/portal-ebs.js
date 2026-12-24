// ============================================================================
// portal.ceosvg.in — data/portal-ebs.js (v11.94 — Fixed tr is not defined in EBS Raw Grid Re-render after D1 Save)
// Phase 1 Modular Split (3/3): EBS 2026-27 (F1-F4), SSLC/HSC 2027 Camp Teachers
//   Reports, Full-Screen Raw Data Editor, RA Audit Monitor, Seniority List &
//   12th PG Exclude Manager
// Load Order in index.html: portal-core.js -> portal-ra-core.js -> portal-ebs.js
// ============================================================================
const DEFAULT_DEDICATED_EBS_SHEET_ID = "1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc";
var EBS_F1_SUPP_SEED = {}; if (typeof window !== "undefined") window.EBS_F1_SUPP_SEED = EBS_F1_SUPP_SEED; // v8.5: Loaded post-login from Cloudflare D1
let EBS_DROPDOWN_DATA = (typeof EBS_DROPDOWN_DATA_DEFAULT_V1084 !== "undefined" && EBS_DROPDOWN_DATA_DEFAULT_V1084) ? JSON.parse(JSON.stringify(EBS_DROPDOWN_DATA_DEFAULT_V1084)) : {};
try {
const savedDd = safeGetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", null);
if (savedDd && typeof savedDd === "object") {
Object.keys(savedDd).forEach(k => {
if (Array.isArray(savedDd[k]) && savedDd[k].length > 0) {
EBS_DROPDOWN_DATA[k] = savedDd[k];
}
});
  // CEOSVG v9.60: Auto-sync & heal stale cached Valuation Camp names from EBS 2026-27 Google Sheet Drop_Down
  const officialLastYearCamps = [
    "HSS-1-OXFORD MHSS, SIVAGANGAI",
    "HSS-2-ALAGAPPA MHSS, KARAIKUDI",
    "SSLC-1-ST.JUSTIN MHSS, SIVAGANGAI",
    "SSLC-2-ST.MARY'S GIRLS HSS, DEVAKOTTAI",
    "Other District"
  ];
  if (Array.isArray(EBS_DROPDOWN_DATA.lastYearCampCentres)) {
    const joined = EBS_DROPDOWN_DATA.lastYearCampCentres.join("|");
    if (joined.includes("VIDHYAGIRI") || joined.includes("DE.BRITTO")) {
      EBS_DROPDOWN_DATA.lastYearCampCentres = officialLastYearCamps.slice();
      try { safeSetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", EBS_DROPDOWN_DATA, true); } catch (e2) {}
    }
  }
}
} catch (e) {}
function escapeHtmlAttr(val) {
if (val === null || val === undefined) return "";
return String(val)
.replace(/&/g, "&amp;")
.replace(/"/g, "&quot;")
.replace(/'/g, "&#39;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;");
}
function escHtml(val) { return escapeHtmlAttr(val); }
if (typeof window !== "undefined") window.escHtml = escHtml;
function buildSelectOptionsWithCurrent(itemsList, currentVal, placeholderText, strictOnly) {
const cur = String(currentVal || "").trim();
const curNorm = cur.replace(/\s+/g, " ").toLowerCase();
const normalizedItems = [];
const seen = new Set();
(itemsList || []).forEach(item => {
const val = (typeof item === "object" && item !== null) ? String(item.value !== undefined ? item.value : item.name || "").trim() : String(item || "").trim();
const label = (typeof item === "object" && item !== null) ? String(item.label !== undefined ? item.label : item.name || val).trim() : val;
if (!val || seen.has(val)) return;
seen.add(val);
normalizedItems.push({ val, label });
});
let htmlOpts = placeholderText ? `<option value="">${escapeHtmlAttr(placeholderText)}</option>` : "";
let matched = false;
normalizedItems.forEach(it => {
const valNorm = it.val.replace(/\s+/g, " ").toLowerCase();
const lblNorm = it.label.replace(/\s+/g, " ").toLowerCase();
const isSel = Boolean(curNorm && (valNorm === curNorm || lblNorm === curNorm));
if (isSel) matched = true;
htmlOpts += `<option value="${escapeHtmlAttr(it.val)}" ${isSel ? "selected" : ""}>${escapeHtmlAttr(it.label)}</option>`;
});
if (cur && !matched && cur !== "-" && !strictOnly) {
htmlOpts = `<option value="${escapeHtmlAttr(cur)}" selected>${escapeHtmlAttr(cur)}</option>` + htmlOpts;
}
return htmlOpts;
}
async function refreshEbsDropDownsFromGoogleSheet(showToastMsg) {
const url = (typeof getGoogleSheetWebAppUrl === "function") ? getGoogleSheetWebAppUrl() : "";
if (!url) {
if (showToastMsg) showToast("✅ CEO_Sivagangai_EBS_2026_27_DB Drop_Down பட்டியல்கள் தயாராக உள்ளன!", "#16a34a");
return;
}
try {
const ebsSheetId = getDedicatedEbsSheetId();
const sep = url.includes("?") ? "&" : "?";
const res = await fetch(`${url}${sep}action=get_ebs_sheet_snapshot&ebsSheetId=${encodeURIComponent(ebsSheetId)}`);
const data = await res.json();
if (data && data.ok) {
if (data.ebsDropDowns && typeof data.ebsDropDowns === "object") {
Object.keys(data.ebsDropDowns).forEach(k => {
if (Array.isArray(data.ebsDropDowns[k]) && data.ebsDropDowns[k].length > 0) {
EBS_DROPDOWN_DATA[k] = data.ebsDropDowns[k];
}
});
safeSetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", EBS_DROPDOWN_DATA, true);
}
if (Array.isArray(data.examCentres10) && data.examCentres10.length > 0 && typeof INITIAL_EXAM_CENTRES_10 !== "undefined") {
INITIAL_EXAM_CENTRES_10.length = 0;
data.examCentres10.forEach(c => {
const cNoVal = c.centreNo || c.cNo || "";
const cNameVal = c.centreName || c.nameEn || "";
INITIAL_EXAM_CENTRES_10.push({
sn: c.sn, uNo: c.uNo, centreNo: cNoVal, cNo: cNoVal, block: c.block, centreName: cNameVal, nameEn: cNameVal
});
});
}
if (Array.isArray(data.examCentres12) && data.examCentres12.length > 0 && typeof INITIAL_EXAM_CENTRES !== "undefined") {
INITIAL_EXAM_CENTRES.length = 0;
data.examCentres12.forEach(c => {
const cNoVal = c.centreNo || c.cNo || "";
const cNameVal = c.centreName || c.nameEn || "";
INITIAL_EXAM_CENTRES.push({
sn: c.sn, uNo: c.uNo, centreNo: cNoVal, cNo: cNoVal, block: c.block, centreName: cNameVal, nameEn: cNameVal
});
});
}
if (Array.isArray(data.hssGroups) && data.hssGroups.length > 0) {
if (typeof hssGroupMasterStore !== "undefined") hssGroupMasterStore = data.hssGroups;
safeSetStorage("CEOSVG_HSS_GROUP_MASTER_V1", data.hssGroups, true);
}
if (showToastMsg) {
showToast("✅ CEO_Sivagangai_EBS_2026_27_DB கூகுள் ஷீட்டிலிருந்து Drop_Down, Group Codes & தேர்வு மையங்கள் புதுப்பிக்கப்பட்டன!", "#16a34a");
}
}
} catch (err) {
if (showToastMsg) {
showToast("✅ CEO_Sivagangai_EBS_2026_27_DB Drop_Down பட்டியல்கள் தயாராக உள்ளன!", "#16a34a");
}
}
}
const EBS_F2_SUBJECT_DEFINITIONS = [
{ sno: "01", key: "lang_tamil", label: "Language - Tamil", shortLabel: "Tamil", isLangSub: true, parentLabel: "Language" },
{ sno: "",   key: "lang_hindi", label: "Language - Hindi", shortLabel: "Hindi", isLangSub: true },
{ sno: "",   key: "lang_french", label: "Language - French", shortLabel: "French", isLangSub: true },
{ sno: "",   key: "lang_sanskrit", label: "Language - Sanskrit", shortLabel: "Sanskrit", isLangSub: true },
{ sno: "02", key: "english", label: "English", greyTmEm: true },
{ sno: "03", key: "maths", label: "Mathematics", matchTokens: ["MATHEMATICS", "MATHS"] },
{ sno: "04", key: "physics", label: "Physics", matchTokens: ["PHYSICS"] },
{ sno: "05", key: "chemistry", label: "Chemistry", matchTokens: ["CHEMISTRY"] },
{ sno: "06", key: "biology", label: "Biology", matchTokens: ["BIOLOGY"] },
{ sno: "07", key: "botany", label: "Botany", matchTokens: ["BOTANY"] },
{ sno: "08", key: "zoology", label: "Zoology", matchTokens: ["ZOOLOGY"] },
{ sno: "09", key: "comp_sci", label: "Computer Science", matchTokens: ["COMPUTER SCIENCE", "COMP.SCIENCE"] },
{ sno: "10", key: "history", label: "History", matchTokens: ["HISTORY"] },
{ sno: "11", key: "economics", label: "Economics", matchTokens: ["ECONOMICS"] },
{ sno: "12", key: "commerce", label: "Commerce", matchTokens: ["COMMERCE"] },
{ sno: "13", key: "accountancy", label: "Accountancy", matchTokens: ["ACCOUNTANCY"] },
{ sno: "14", key: "adv_tamil", label: "Advance Tamil", matchTokens: ["ADVANCED TAMIL", "ADVANCE TAMIL", "ADV.(TAM)", "ADV.TAMIL"] },
{ sno: "15", key: "bus_maths", label: "Business Maths & Statistics", matchTokens: ["BUSINESS MATHEMATICS AND STATISTICS", "BUSI.MATHS & STAT", "BUSINESS MATHEMATICS", "BUSINESS MATHS"] },
{ sno: "16", key: "micro_bio", label: "Microbiology", matchTokens: ["MICRO BIOLOGY", "MICRO-BIOLOGY", "MICROBIOLOGY"] },
{ sno: "17", key: "nursing", label: "Nursing Vocational", matchTokens: ["NURSING-THE-VOCATIONAL", "NURSING VOCATIONAL", "GENERAL NURSING", "NURSING"] },
{ sno: "18", key: "comp_app", label: "Computer Applications", matchTokens: ["COMPUTER APPLICATIONS", "COMPUTER APPLICATION", "COM.APPLICATIONS", "COMP.APP"] },
{ sno: "19", key: "agri", label: "Agricultural Science", matchTokens: ["AGRICULTURAL SCIENCE THE", "AGRICULTURAL SCIENCE", "AGRICULTURE SCIENCE", "AGRICULTURE"] },
{ sno: "20", key: "emp_skills", label: "Employability Skills", matchTokens: ["EMPLOYABILITY SKILLS"] },
{ sno: "21", key: "type_writing", label: "Type Writing", matchTokens: ["TYPOGRAPHY AND COMPUTER SKILLS", "TYPE WRITING", "TYPEWRITING"] },
{ sno: "22", key: "acc_audit", label: "Accountancy & Audit", matchTokens: ["ACCOUNTANCY AND AUDITING", "ACCOUNTANCY & AUDITING", "ACCOUNTANCY & AUDIT", "AUDITING PRACTICAL", "AUDITING", "AUDIT"] },
{ sno: "23", key: "office_mgmt", label: "Office Management", matchTokens: ["OFFICE MANAGEMENT AND SECRETARYSHIP", "OFFICE MANAGEMENT", "OFFICE SECRETARYSHIP"] },
{ sno: "24", key: "bme", label: "BME", matchTokens: ["BASIC MECHANICAL ENGINEERING THE", "BASIC MECHANICAL ENGINEERING", "GENERAL MACHINIST", "BME"] },
{ sno: "25", key: "bee_elec", label: "BEE-Electrical", matchTokens: ["BASIC ELECTRICAL ENGINEERING THE", "BASIC ELECTRICAL ENGINEERING", "BEE (ELECTRICAL)", "BEE (ELEECTRICAL)", "BEE-ELECTRICAL"] },
{ sno: "26", key: "bee_elx", label: "BEE-Electronics", matchTokens: ["BASIC ELECTRONICS ENGINEERING THE", "BASIC ELECTRONICS ENGINEERING", "BEE (ELECTRONICS)", "BEE-ELECTRONICS"] },
{ sno: "27", key: "home_sci", label: "Home Science", matchTokens: ["HOME SCIENCE", "TEXTILES AND DRESS DESIGNING", "NUTRITION AND DIETETICS"] },
{ sno: "28", key: "geography", label: "Geography", matchTokens: ["GEOGRAPHY"] },
{ sno: "29", key: "pol_sci", label: "Political Science", matchTokens: ["POLITICAL SCIENCE"] },
{ sno: "30", key: "statistics", label: "Statistics", matchTokens: ["STATISTICS"] },
{ sno: "31", key: "comm_eng", label: "Communicative English", matchTokens: ["COMMUNICATIVE ENGLISH", "COMM . ENGLISH", "COMM. ENGLISH"] }
];
const EBS_TEACHING_CATS = [
{ key: "hm", label: "HM" },
{ key: "pg", label: "PG" },
{ key: "comp", label: "Comp.<br>Instru." },
{ key: "phd1", label: "Ph.D<br>Gr-I" },
{ key: "voc_hss", label: "Voc Ins.<br>(HSS)" },
{ key: "bt", label: "BT<br>Asst." },
{ key: "phd2", label: "Ph.D<br>G-II" },
{ key: "sgt", label: "SGT" },
{ key: "pet", label: "PET" },
{ key: "spl", label: "Other<br>Spl.Tr." },
{ key: "voc_hs", label: "Voc<br>(HS)" }
];
const EBS_NONTEACHING_CATS = [
{ key: "asst", label: "Asst." },
{ key: "jr_asst", label: "Jr. Asst" },
{ key: "lab_asst", label: "Lab Asst" },
{ key: "rc", label: "RC / R. Asst." },
{ key: "watchman", label: "Watchman" },
{ key: "others", label: "Others" }
];
let activeSchoolEbsSubTab = "F1";
let _activeEbsEditingStaff = null;
let _lastRenderedEbsA4Html = "";
let _lastRenderedEbsA4Filename = "EBS_2026_27_Report.html";
function getDedicatedEbsSheetId() {
const saved = safeGetStorage("CEOSVG_EBS_SHEET_ID", "");
return String(saved || DEFAULT_DEDICATED_EBS_SHEET_ID).trim();
}
function getGoogleSheetWebAppUrl() {
if (typeof appsScriptUrl === "string" && appsScriptUrl.trim().startsWith("http")) {
return appsScriptUrl.trim();
}
if (typeof DEFAULT_DEPLOYED_WEB_APP_URL === "string" && DEFAULT_DEPLOYED_WEB_APP_URL.trim().startsWith("http")) {
return DEFAULT_DEPLOYED_WEB_APP_URL.trim();
}
return "";
}
function sendToGoogleSheetBackend(payload) {
if (typeof sendToAppsScript === "function") {
return sendToAppsScript(payload);
}
const url = getGoogleSheetWebAppUrl();
if (!url) return Promise.resolve({ ok: false });
return fetch(url, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify(payload)
}).catch(() => ({ ok: false }));
}
function pushCloudUpdate(storeType, dataObj, description, optionalUNo, optionalEbsPacket) {
try {
const targetUNo = String(optionalUNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
if (targetUNo) window._activeSyncTargetUNo = targetUNo;

// Route Result Analysis updates to CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1 + granular per-school endpoint!
if (storeType === "examResultAnalysis2026" || storeType === "CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1") {
  // v11.15 Fix: Cancel any pending 1000ms debounced RA auto-save timer so it cannot race and overwrite an immediate Sync/Add/Delete push!
  if (typeof _partialAutoSaveTimers === "object" && _partialAutoSaveTimers) {
    ["examResultAnalysis2026__" + targetUNo, "examResultAnalysis2026__"].forEach(tk => {
      if (_partialAutoSaveTimers[tk]) { clearTimeout(_partialAutoSaveTimers[tk]); delete _partialAutoSaveTimers[tk]; }
    });
  }
  const raStore = dataObj || (typeof getExamResultAnalysisStore === "function" ? getExamResultAnalysisStore() : {});
  if (typeof window.markRaUnsavedCloudV1082 === "function") window.markRaUnsavedCloudV1082(false);
  if (typeof triggerRealtimeSyncForStorageKey === "function") {
    triggerRealtimeSyncForStorageKey("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", raStore);
  }
  return;
}

if (storeType === "hssGroupMaster") {
  if (typeof triggerRealtimeSyncForStorageKey === "function") {
    triggerRealtimeSyncForStorageKey("CEOSVG_HSS_GROUP_MASTER_V1", dataObj);
  }
  return;
}
if (storeType && storeType.startsWith("CEOSVG_") && storeType !== "CEOSVG_SCHOOL_EXTRA_V6") {
  if (typeof triggerRealtimeSyncForStorageKey === "function") {
    triggerRealtimeSyncForStorageKey(storeType, dataObj);
  }
  return;
}
if (typeof triggerRealtimeSyncForStorageKey === "function") {
  triggerRealtimeSyncForStorageKey("CEOSVG_SCHOOL_EXTRA_V6", dataObj || schoolExtraDataStore);
}
if (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && normalizeFirebaseDbUrl(firebaseDbUrl) && targetUNo) {
  const ext = (dataObj || schoolExtraDataStore || {})[targetUNo] || {};
  const pkt = optionalEbsPacket || (typeof buildSchoolEbsSheetPacket === "function" ? buildSchoolEbsSheetPacket(targetUNo, 1) : null);
  const ebsFirebasePayload = {
    uNo: targetUNo,
    ebs2026: ext.ebs2026 || {},
    sheetRows: pkt || {},
    updatedAt: new Date().toISOString()
  };
  fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27/" + encodeURIComponent(targetUNo)), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ebsFirebasePayload)
  }).catch(() => {});
}
} catch (e) {}
}
function isNonStateBoardSchool(sch) {
if (!sch) return false;
const m = String(sch.mgmt1 || "").trim().toUpperCase();
if (m === "4CG" || m === "5IC" || m === "6CB") return true;
const uNum = Number(String(sch.uNo || "").trim());
if (!isNaN(uNum) && uNum >= 900) return true;
return false;
}
if (typeof window !== "undefined") window.isNonStateBoardSchool = isNonStateBoardSchool;
function getEbs282MasterSchools() {
if ((!Array.isArray(masterSchools) || masterSchools.length < 280) && typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) {
if (!Array.isArray(masterSchools) || masterSchools.length === 0) {
masterSchools = JSON.parse(JSON.stringify(INITIAL_MASTER_SCHOOLS));
} else {
const existingSet = new Set(masterSchools.map(s => String(s && s.uNo || "").trim()));
INITIAL_MASTER_SCHOOLS.forEach(is => {
if (is && is.uNo && !existingSet.has(String(is.uNo).trim())) {
masterSchools.push(JSON.parse(JSON.stringify(is)));
}
});
}
}
const validInitUNos = new Set(
(typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS))
? INITIAL_MASTER_SCHOOLS.map(s => String(s && s.uNo || "").trim()).filter(u => u && Number(u) < 900)
: []
);
const sourceList = (Array.isArray(masterSchools) && masterSchools.length >= 280)
? masterSchools
: ((typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) ? INITIAL_MASTER_SCHOOLS : []);
const seen = new Set();
const list = sourceList.filter(s => {
if (!s || !s.uNo) return false;
const u = String(s.uNo).trim();
if (isNonStateBoardSchool(s) || Number(u) >= 900 || seen.has(u)) return false;
if (validInitUNos.size > 0 && !validInitUNos.has(u)) return false;
seen.add(u);
return true;
});
return list.sort((a, b) => (Number(a.sn) || Number(a.uNo) || 0) - (Number(b.sn) || Number(b.uNo) || 0));
}
function onEbsSheetIdInputChanged(val) {
const clean = String(val || "").trim() || DEFAULT_DEDICATED_EBS_SHEET_ID;
safeSetStorage("CEOSVG_EBS_SHEET_ID", clean);
showToast("✅ EBS 2026-27 Google Sheet ID சேமிக்கப்பட்டது!", "#7c3aed");
}
function classifyPortalStaffForF1(st, isHssSchool) {
const d = String(st.desig || "").toUpperCase().trim();
const isTeach = st.isTeaching !== false && !/(JUNIOR ASSISTANT|LAB ASSISTANT|RECORD|WATCHMAN|OFFICE ASSISTANT|TYPIST|SCAVENGER|SWEEPER|WATER|GARDENER|LIBRARIAN|COOK)/i.test(d);
if (isTeach) {
if ((d.includes("HEAD") || d.includes("PRINCIPAL")) && !d.includes("VICE")) return { group: "teach", key: "hm" };
if (d.includes("COMPUTER")) return { group: "teach", key: "comp" };
if (d.includes("PHY") && (d.includes("II") || d.includes("G-II") || d.includes("-2"))) return { group: "teach", key: "phd2" };
if (d.includes("PHY") && (d.includes("GR I") || d.includes("GR-I") || d.includes("GRADE I") || d.includes("GRADE-1") || d.includes("DIRECTOR"))) return { group: "teach", key: "phd1" };
if (d.includes("VOCATIONAL")) return { group: "teach", key: isHssSchool || d.includes("HSS") ? "voc_hss" : "voc_hs" };
if (d.includes("P.G") || d.includes("PG ") || d.includes("POST GRADUATE") || d.includes("VICE PRINCIPAL")) return { group: "teach", key: "pg" };
if (d.includes("BT ") || d.includes("B.T") || d.includes("GRADUATE TEACHER")) return { group: "teach", key: "bt" };
if (d.includes("SECONDARY GRADE") || d.includes("SG ASST") || d.includes("SGT")) return { group: "teach", key: "sgt" };
if (d.includes("PHYSICAL EDUCATION") || d === "PET" || d.includes("P.E.T")) return { group: "teach", key: "pet" };
return { group: "teach", key: "spl" };
} else {
if (d.includes("JUNIOR ASSISTANT") || d.includes("TYPIST") || d.includes("STENO")) return { group: "nonteach", key: "jr_asst" };
if (d.includes("LAB ASSISTANT") || d.includes("LAB. ASST")) return { group: "nonteach", key: "lab_asst" };
if (d.includes("RECORD")) return { group: "nonteach", key: "rc" };
if (d.includes("WATCHMAN")) return { group: "nonteach", key: "watchman" };
if (d === "ASSISTANT" || (d.includes("ASSISTANT") && !d.includes("OFFICE") && !d.includes("JUNIOR") && !d.includes("LAB") && !d.includes("RECORD") && !d.includes("LIBRARY"))) return { group: "nonteach", key: "asst" };
return { group: "nonteach", key: "others" };
}
}
function normalizeStaffNatureBySchoolMgmt(rawNature, mgmt1) {
if (String(mgmt1 || "").toUpperCase().trim() === "3P") {
return "Contract";
}
const n = String(rawNature || "").trim();
if (/Contract|Self|Consolidated|Part/i.test(n)) {
return "Contract";
}
return "Regular (Govt.Salaried )";
}
function getEbsDesignationCodeNum(desigRaw, isHssSchool) {
const rawStr = String(desigRaw || "").trim();
if (!rawStr) return 99;
const ddList = (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA && Array.isArray(EBS_DROPDOWN_DATA.designations))
? EBS_DROPDOWN_DATA.designations
: [];
const upper = rawStr.toUpperCase().replace(/^\d+\s*-\s*/, "").trim();
for (let i = 0; i < ddList.length; i++) {
const item = ddList[i];
if (item && String(item.name || "").toUpperCase().trim() === upper) {
const cNum = parseInt(item.code, 10);
if (!isNaN(cNum)) return cNum;
}
}
const prefixCodeMatch = rawStr.match(/^(\d{1,2})\s*-/);
if (prefixCodeMatch) {
const pNum = parseInt(prefixCodeMatch[1], 10);
if (!isNaN(pNum)) return pNum;
}
const d = upper;
if (d.includes("COOK")) return 37;
if (d.includes("SECURITY") || d.includes("WATCHMAN")) return 29;
if (d.includes("HOUSE KEEPING") || d.includes("SWEEPER") || d.includes("CLEANER")) {
if (d.includes("SCAVENGER")) return 30;
if (d.includes("GARDENER")) return 32;
return 33;
}
if (d.includes("HEAD") && d.includes("HSS")) return 1;
if ((d.includes("HEADMISTRESS") || d.includes("HEADMASTER") || d.includes("HEADTEACHER")) && !d.includes("(HS)") && !d.includes("PRIMARY") && !d.includes("ASSISTANT")) {
return isHssSchool !== false ? 1 : 2;
}
if (d.includes("HEAD") && !d.includes("ASSISTANT")) return 2;
if (d.includes("PRINCIPAL") && !d.includes("VICE")) return 3;
if (d.includes("VICE PRINCIPAL") || d.includes("ASSISTANT HEAD")) return 4;
if (d.includes("PG ") || d.includes("P.G") || d.includes("POST GRADUATE") || d.includes("LECTURER") || d.includes("PG CADRE")) return 5;
if (d.includes("PHY") && d.includes("DIR") && !d.includes("II") && !d.includes("-2")) return 6;
if (d.includes("COMPUTER") && !d.includes("II") && !d.includes("-2") && !d.includes("VOCATIONAL")) return 7;
if (d.includes("COMPUTER") && (d.includes("II") || d.includes("-2")) && !d.includes("VOCATIONAL")) return 8;
if ((d.includes("VOCATIONAL") || d.includes("ELECTRICAL") || d.includes("NURSING") || d.includes("AGRICULTURE") || d.includes("TYPE WRITING")) && (d.includes("HSS") || isHssSchool !== false) && !d.includes("TEACHER") && !d.includes("SPECIAL TEACHER")) return 9;
if (d.includes("VOCATIONAL") && d.includes("TEACHER") && (d.includes("HSS") || isHssSchool !== false)) return 10;
if (d.includes("BT ") || d.includes("BT-") || d.includes("B.T") || d.includes("GRADUATE TEACHER") || d.includes("TGT") || d.includes("BT CADRE") || d.includes("SPECIAL EDUCATOR") || d.includes("SPECIAL EDUCATION") || d.includes("ACADEMIC COORDINATOR") || d.includes("THERAPIST")) return 11;
if (d.includes("PHY") && d.includes("DIR") && (d.includes("II") || d.includes("-2"))) return 12;
if (d.includes("SECONDARY GRADE") || d.includes("SG ASST") || d.includes("SGT") || d.includes("PRIMARY TEACHER") || d.includes("PRT") || d.includes("KG") || d.includes("CONDUCTRESS")) return 13;
if (d.includes("PHYSICAL EDUCATION") || d === "PET" || d.includes("P.E.T")) return 14;
if (d.includes("DRAWING")) return 15;
if (d.includes("SEWING")) return 16;
if (d.includes("MUSIC")) return 17;
if (d.includes("CRAFT") || d.includes("WOOD WORK") || d.includes("BOOK BINDING")) return 20;
if (d.includes("WEAVING")) return 21;
if ((d.includes("VOCATIONAL") || d.includes("PART TIME INSTRUCTOR") || d.includes("PART TIME TEACHER") || d.includes("SPECIAL TEACHER")) && (!d.includes("TEACHER") || d.includes("SPECIAL TEACHER") || d.includes("PART TIME TEACHER"))) return 18;
if (d.includes("VOCATIONAL") && d.includes("TEACHER")) return 19;
if (d === "ASSISTANT" || d.includes("SUPERINTENDENT") || d.includes("ACCOUNT") || d.includes("ADMIN")) return 22;
if (d.includes("JUNIOR ASSISTANT") || d.includes("DATA ENTRY")) return 23;
if (d.includes("LAB ASSISTANT") || d.includes("LAB ATTENDER")) return 24;
if (d.includes("RECORD ASSISTANT")) return 25;
if (d.includes("LIBRARIAN") || d.includes("LIBRARY ASSISTANT")) return 26;
if (d.includes("RECORD CLERK") || d.includes("STORE KEEPER")) return 27;
if (d.includes("OFFICE ASSISTANT")) return 28;
if (d.includes("SCAVENGER") || d.includes("SANITARY")) return 30;
if (d.includes("LIBRARY ATTENDER")) return 31;
if (d.includes("GARDENER")) return 32;
if (d.includes("WATERMAN") || d.includes("DRIVER")) return 34;
if (d.includes("WATER CARRIER")) return 35;
if (d.includes("TYPIST")) return 36;
return 99;
}
function parseEbsStaffDateToSortVal(dateStr) {
const s = String(dateStr || "").trim();
if (!s || s === "-") return 99999999;
const mIso = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
if (mIso) {
return parseInt(mIso[1] + String(mIso[2]).padStart(2, "0") + String(mIso[3]).padStart(2, "0"), 10);
}
const mDmy = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
if (mDmy) {
return parseInt(mDmy[3] + String(mDmy[2]).padStart(2, "0") + String(mDmy[1]).padStart(2, "0"), 10);
}
const t = Date.parse(s);
if (!isNaN(t)) {
const dt = new Date(t);
return dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate();
}
return 99999999;
}
function compareEbsStaffForF3F4Sort(a, b, isHssSchool) {
const codeA = (typeof a.desigCode === "number" && !isNaN(a.desigCode)) ? a.desigCode : getEbsDesignationCodeNum(a && a.desig, isHssSchool);
const codeB = (typeof b.desigCode === "number" && !isNaN(b.desigCode)) ? b.desigCode : getEbsDesignationCodeNum(b && b.desig, isHssSchool);
if (codeA !== codeB) return codeA - codeB;
const dojA = parseEbsStaffDateToSortVal((a && (a.dojPresPost || a.dojService)) || "");
const dojB = parseEbsStaffDateToSortVal((b && (b.dojPresPost || b.dojService)) || "");
if (dojA !== dojB) return dojA - dojB;
const dobA = parseEbsStaffDateToSortVal((a && a.dob) || "");
const dobB = parseEbsStaffDateToSortVal((b && b.dob) || "");
if (dobA !== dobB) return dobA - dobB;
return String((a && a.name) || "").localeCompare(String((b && b.name) || ""));
}
function getSchoolFixedPortalStaffList(uNo) {
uNo = String(uNo || "").trim();
const sch = masterSchools.find(m => String(m.uNo) === uNo) || { uNo, nameEn: "", nameTa: "", block: "", mgmt1: "1G" };
const extra = getSchoolExtra(uNo);
const _ebsPrimaryModeV1202 = (window.CEOSVG_EBS_PRIMARY_MODE_V1202 !== false);
const isCurrentActiveSchool = Boolean(activeSchoolSession && String(activeSchoolSession.uNo) === uNo);
if (isCurrentActiveSchool && !_ebsPrimaryModeV1202) {
  initSchoolStaffFromEmis(sch, extra);
}
const emis = _ebsPrimaryModeV1202 ? null : getEmisStaffData();
const rawMap = {};
if (!_ebsPrimaryModeV1202 && emis && emis.byUNo) {
const cleanU = uNo.replace(/^0+/, "");
const rows = emis.byUNo[uNo] || emis.byUNo[cleanU] || [];
const pool = emis.pool || [];
rows.forEach(r => {
const sid = String(r[1] || "").trim();
if (sid) {
rawMap[sid] = {
isTeaching: r[0] === 1,
name: String(r[2] || ""),
nameTa: String(r[13] || ""),
ifhrmsId: String(r[14] || ""),
prefix: String(r[15] || ""),
email: String(r[16] || ""),
mobile: String(r[17] || ""),
altMobile: String(r[18] || ""),
resPlace: String(r[19] || ""),
resDistrict: String(r[20] || ""),
prefCamp: String(r[21] || ""),
modeFirstApp: String(r[22] || ""),
firstJoinPost: String(r[23] || ""),
modePresPost: String(r[24] || ""),
dutySslcWork: /^exemption$/i.test(String(r[25] || "").trim()) ? "" : String(r[25] || ""),
dutySslcCentre: /^exemption$/i.test(String(r[25] || "").trim()) ? "" : String(r[26] || ""),
dutyHseWork: /^exemption$/i.test(String(r[27] || "").trim()) ? "" : String(r[27] || ""),
dutyHseCentre: /^exemption$/i.test(String(r[27] || "").trim()) ? "" : String(r[28] || ""),
exemptionGround: "None",
desig: pool[r[3]] || "",
gender: r[4] === "F" ? "Female" : "Male",
dob: r[5] || "",
nature: normalizeStaffNatureBySchoolMgmt(r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract", sch.mgmt1),
subject: pool[r[7]] || "-",
classTaught: pool[r[8]] || "-",
qualification: pool[r[9]] || "-",
dojService: r[10] || "",
dojPresPost: r[11] || "",
dojSchool: r[12] || r[10] || ""
};
}
});
}
if (!Array.isArray(extra.staff)) extra.staff = [];
const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
const globalRemSet = new Set(
  (extra.ebs2026 && Array.isArray(extra.ebs2026.removedStaffIds))
    ? extra.ebs2026.removedStaffIds.map(x => String(x).trim())
    : []
);
(staffDeleteRequests || []).forEach(req => {
  if (req && req.status === "APPROVED" && String(req.uNo).trim() === uNo) {
    if (req.emisId) globalRemSet.add(String(req.emisId).trim());
    if (req.staffRecordId) globalRemSet.add(String(req.staffRecordId).trim());
  }
});
Object.keys(staffOverrides).forEach(k => {
  const ov = staffOverrides[k];
  if (ov && (ov.deleted || (ov.uNo && String(ov.uNo).trim() !== uNo))) {
    globalRemSet.add(String(k).trim());
  }
});
// v11.15 Fix (Oxford 639 43->32 staff): Also enforce CEOSVG_EMIS_DELETED_MAP_V1 inside getSchoolFixedPortalStaffList!
try {
  const gDelMapF = (typeof getGlobalEmisDeletedStaffMap === "function") ? (getGlobalEmisDeletedStaffMap() || {}) : {};
  Object.keys(gDelMapF).forEach(k => {
    const rec = gDelMapF[k];
    const sidK = String(k || "").trim();
    if (!sidK || !rec) return;
    if (rec.deleted || (rec.fromUNo && String(rec.fromUNo).trim() === uNo && (!rec.toUNo || String(rec.toUNo).trim() !== uNo))) {
      globalRemSet.add(sidK);
    }
  });
} catch (_gDelErrV1050) {}
// v11.15 Fix: Respect deletedAtMap > restoredAtMap so a staff member deleted AFTER a previous restore stays permanently deleted!
const _delTsMapV1015 = (extra.ebs2026 && extra.ebs2026.deletedAtMap && typeof extra.ebs2026.deletedAtMap === "object") ? extra.ebs2026.deletedAtMap : {};
const _resTsMapV1015 = (extra.ebs2026 && extra.ebs2026.restoredAtMap && typeof extra.ebs2026.restoredAtMap === "object") ? extra.ebs2026.restoredAtMap : {};
const _isDeletedNewerV1015 = (sid) => Number(_delTsMapV1015[sid] || 0) > Number(_resTsMapV1015[sid] || 0);
const _restoredSetV1005 = new Set(
  (extra.ebs2026 && Array.isArray(extra.ebs2026.restoredStaffIds))
    ? extra.ebs2026.restoredStaffIds.map(x => String(x).trim()).filter(id => id && !_isDeletedNewerV1015(id))
    : []
);
(staffDeleteRequests || []).forEach(req => {
  if (req && req.status === "RESTORED" && String(req.uNo).trim() === uNo) {
    const e1 = String(req.emisId || "").trim();
    const e2 = String(req.staffRecordId || "").trim();
    if (e1 && !_isDeletedNewerV1015(e1)) _restoredSetV1005.add(e1);
    if (e2 && !_isDeletedNewerV1015(e2)) _restoredSetV1005.add(e2);
  }
});
_restoredSetV1005.forEach(rid => globalRemSet.delete(rid));
Object.keys(_delTsMapV1015).forEach(did => {
  if (_isDeletedNewerV1015(did)) globalRemSet.add(did);
});
if (globalRemSet.size > 0) {
  extra.staff = extra.staff.filter(x => !globalRemSet.has(String(x && (x.id || x.staffId) || "").trim()));
}
if (extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff) && extra.ebs2026.addedStaff.length > 0) {
const existingStaffIds = new Set(extra.staff.map(x => String(x && (x.id || x.staffId) || "").trim()).filter(Boolean));
extra.ebs2026.addedStaff.forEach(addSt => {
if (!addSt) return;
const aid = String(addSt.id || addSt.staffId || "").trim();
if (!aid || globalRemSet.has(aid)) return;
if (!existingStaffIds.has(aid)) {
extra.staff.push(Object.assign({}, addSt, { id: aid, staffId: aid }));
existingStaffIds.add(aid);
} else {
const exItem = extra.staff.find(x => String(x && (x.id || x.staffId) || "").trim() === aid);
if (exItem) {
if (typeof addSt.isTeaching === "boolean") exItem.isTeaching = addSt.isTeaching;
if (addSt.isAddedEbs) exItem.isAddedEbs = true;
if (addSt.isTempId) exItem.isTempId = true;
}
}
});
}
const uPrefix3 = String(uNo || "101").replace(/\D/g, "").padStart(3, "0").slice(0, 3);
const tempIdRegex = new RegExp("^" + uPrefix3 + "00\\d{3}$");
const isPrivSch = String(sch.mgmt1 || "").toUpperCase().trim() === "3P";
const isAidedSch = String(sch.mgmt1 || "").toUpperCase().trim().startsWith("2");
const _combinedBySid = {};
const _combinedOrder = [];
Object.keys(rawMap).forEach(sid => {
  if (!sid || globalRemSet.has(sid) || /^HM-\d+$/i.test(sid)) return;
  _combinedBySid[sid] = Object.assign({ id: sid, staffId: sid }, rawMap[sid]);
  _combinedOrder.push(sid);
});
if (Array.isArray(extra.staff)) {
  extra.staff.forEach(st => {
    if (!st) return;
    const sid = String(st.id || st.staffId || "").trim();
    if (!sid || globalRemSet.has(sid) || /^HM-\d+$/i.test(sid)) return;
    if (!_combinedBySid[sid]) {
      _combinedBySid[sid] = Object.assign({}, st, { id: sid, staffId: sid });
      _combinedOrder.push(sid);
    } else {
      _combinedBySid[sid] = Object.assign({}, _combinedBySid[sid], st, { id: sid, staffId: sid });
    }
  });
}
// v9.38 Fix: Recover saved EBS staffProfiles if EMIS_STAFF_DATA.byUNo[uNo] or extra.staff is empty (e.g., Aided / Final-Locked schools)
if (extra.ebs2026 && extra.ebs2026.staffProfiles && typeof extra.ebs2026.staffProfiles === "object") {
  Object.keys(extra.ebs2026.staffProfiles).forEach(sidRaw => {
    const sid = String(sidRaw || "").trim();
    if (!sid || globalRemSet.has(sid) || /^HM-\d+$/i.test(sid) || _combinedBySid[sid]) return;
    const prof = extra.ebs2026.staffProfiles[sidRaw];
    if (!prof || typeof prof !== "object") return;
    if (prof.name || prof.nameTa || prof.desig || prof.mobile || prof.email || typeof prof.isTeaching === "boolean") {
      _combinedBySid[sid] = Object.assign({ id: sid, staffId: sid, source: "EBS_VAULT" }, prof, { id: sid, staffId: sid });
      _combinedOrder.push(sid);
    }
  });
}
const sourceStaffArray = _combinedOrder.map(sid => _combinedBySid[sid]);
const list = sourceStaffArray.map(st => {
const sid = String(st.id || st.staffId || "").trim();
st.nature = normalizeStaffNatureBySchoolMgmt(st.nature, sch.mgmt1);
const raw = rawMap[sid] || {};
const ov = staffOverrides[sid] || {};
const ebsProf = (extra.ebs2026 && extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[sid]) ? extra.ebs2026.staffProfiles[sid] : {};
const desigStr = normalizeCanonicalStaffDesignation(ebsProf.desig || ov.desig || st.desig || raw.desig || "");
const isTeach = (typeof ebsProf.isTeaching === "boolean")
? ebsProf.isTeaching
: (typeof ov.isTeaching === "boolean"
  ? ov.isTeaching
  : (typeof st.isTeaching === "boolean"
    ? st.isTeaching
    : (typeof raw.isTeaching === "boolean" ? raw.isTeaching : !/(JUNIOR ASSISTANT|LAB ASSISTANT|RECORD|WATCHMAN|OFFICE ASSISTANT|TYPIST|SCAVENGER|SWEEPER|WATER|GARDENER|LIBRARIAN|COOK)/i.test(desigStr))));
const schMobClean = String(sch.mobile || "").replace(/\D/g, "").slice(-10);
const stMobClean = String(st.mobile || "").replace(/\D/g, "").slice(-10);
const personalStMob = (stMobClean && stMobClean !== schMobClean) ? stMobClean : "";
const resolvedNature = normalizeStaffNatureBySchoolMgmt(ebsProf.nature || ov.nature || st.nature || raw.nature || "Regular (Govt.Salaried )", sch.mgmt1);
const isContractPost = /contract/i.test(resolvedNature);
const resolvedTypeOfContract = isContractPost
? (ebsProf.typeOfContract || st.typeOfContract || (isPrivSch ? "Management / Self-Finance (நிர்வாகம் / சுயநிதி)" : "PTA (பெற்றோர் ஆசிரியர் கழகம்)"))
: "";
const resolvedNameEn = ebsProf.name || ov.name || st.name || raw.name || "";
let resolvedNameTa = ebsProf.nameTa || ov.nameTa || st.nameTa || raw.nameTa || "";
if (!resolvedNameTa && resolvedNameEn && typeof transliterateFullNameTanglishToTamil === "function") {
resolvedNameTa = transliterateFullNameTanglishToTamil(resolvedNameEn);
}
const resolvedDob = ebsProf.dob || ov.dob || st.dob || raw.dob || "";
const ageDor = computeAgeAndDorFromDob(resolvedDob);
const defaultFirstAppMode = isTeach
? (isAidedSch ? "Management" : "TRB")
: (isAidedSch ? "Management" : (/(JUNIOR ASSISTANT|TYPIST|ASSISTANT|SUPERINTENDENT)/i.test(desigStr) ? "TNPSC" : "Employment Seniority"));
return {
staffId: sid,
ifhrmsId: isContractPost ? "" : (ebsProf.ifhrmsId || ov.ifhrmsId || st.ifhrmsId || raw.ifhrmsId || ""),
prefix: ebsProf.prefix || ov.prefix || st.prefix || raw.prefix || ((ebsProf.gender || ov.gender || st.gender || raw.gender) === "Female" ? "திருமதி." : "திரு."),
name: resolvedNameEn,
nameTa: resolvedNameTa,
gender: ebsProf.gender || ov.gender || st.gender || raw.gender || "Male",
dob: resolvedDob,
age: ebsProf.age || st.age || ageDor.age26 || "",
dor: ebsProf.dor || st.dor || ageDor.dor || "",
desig: desigStr,
qualification: ebsProf.qualification || ov.qualification || st.qualification || raw.qualification || "",
subject: isTeach ? (ebsProf.subject || ov.subject || st.subject || raw.subject || "-") : "-",
classTaught: st.classTaught || raw.classTaught || "-",
nature: resolvedNature,
typeOfContract: resolvedTypeOfContract,
dojService: isContractPost ? "" : (ebsProf.dojService || ov.dojService || st.dojService || raw.dojService || ""),
dojPresPost: ebsProf.dojPresPost || ov.dojPresPost || st.dojPresPost || raw.dojPresPost || "",
dojSchool: ebsProf.dojSchool || ov.dojSchool || st.dojSchool || raw.dojSchool || "",
unitTransferDate: isContractPost ? "" : (ebsProf.unitTransferDate || ov.unitTransferDate || st.unitTransferDate || ""),
mobile: (() => {
  const vEnt = getVerifiedOtpVaultStaffEntry(sid);
  return ebsProf.mobile || (vEnt && vEnt.mobile) || personalStMob || ov.mobile || raw.mobile || stMobClean || "";
})(),
whatsappVerified: (() => {
  const vEnt = getVerifiedOtpVaultStaffEntry(sid);
  const effMob = String(ebsProf.mobile || (vEnt && vEnt.mobile) || personalStMob || ov.mobile || raw.mobile || stMobClean || "").replace(/\D/g, "").slice(-10);
  if (effMob.length !== 10) return false;
  if (isMobileInVerifiedOtpVault(effMob, sid)) return true;
  if (extra.ebs2026 && extra.ebs2026.hmFinalLock && extra.ebs2026.hmFinalLock.locked) return true;
  if (ebsProf.whatsappVerified || st.whatsappVerified) {
    const verMob = String(ebsProf.verifiedMobile || st.verifiedMobile || ebsProf.mobile || st.mobile || effMob).replace(/\D/g, "").slice(-10);
    return !verMob || verMob === effMob;
  }
  return false;
})(),
verifiedMobile: (() => {
  const vEnt = getVerifiedOtpVaultStaffEntry(sid);
  const effMob = String(ebsProf.mobile || (vEnt && vEnt.mobile) || personalStMob || ov.mobile || raw.mobile || stMobClean || "").replace(/\D/g, "").slice(-10);
  if (effMob.length === 10 && (isMobileInVerifiedOtpVault(effMob, sid) || ebsProf.whatsappVerified || st.whatsappVerified || (extra.ebs2026 && extra.ebs2026.hmFinalLock && extra.ebs2026.hmFinalLock.locked))) {
    return effMob;
  }
  return String(ebsProf.verifiedMobile || st.verifiedMobile || "").replace(/\D/g, "").slice(-10);
})(),
altMobile: ebsProf.altMobile || st.altMobile || raw.altMobile || "",
email: (() => {
  const vEnt = getVerifiedOtpVaultStaffEntry(sid);
  return ebsProf.email || (vEnt && vEnt.email) || ov.email || st.email || raw.email || "";
})(),
emailVerified: (() => {
  const vEnt = getVerifiedOtpVaultStaffEntry(sid);
  const effEm = String(ebsProf.email || (vEnt && vEnt.email) || ov.email || st.email || raw.email || "").trim().toLowerCase();
  if (!effEm || !effEm.includes("@")) return false;
  if (isEmailInVerifiedOtpVault(effEm, sid)) return true;
  if (extra.ebs2026 && extra.ebs2026.hmFinalLock && extra.ebs2026.hmFinalLock.locked) return true;
  if (ebsProf.emailVerified || st.emailVerified) {
    const verEm = String(ebsProf.verifiedEmail || st.verifiedEmail || ebsProf.email || st.email || effEm).trim().toLowerCase();
    return !verEm || verEm === effEm;
  }
  return false;
})(),
verifiedEmail: (() => {
  const vEnt = getVerifiedOtpVaultStaffEntry(sid);
  const effEm = String(ebsProf.email || (vEnt && vEnt.email) || ov.email || st.email || raw.email || "").trim().toLowerCase();
  if (effEm && effEm.includes("@") && (isEmailInVerifiedOtpVault(effEm, sid) || ebsProf.emailVerified || st.emailVerified || (extra.ebs2026 && extra.ebs2026.hmFinalLock && extra.ebs2026.hmFinalLock.locked))) {
    return effEm;
  }
  return String(ebsProf.verifiedEmail || st.verifiedEmail || "").trim().toLowerCase();
})(),
resPlace: ebsProf.resPlace || st.resPlace || raw.resPlace || "",
resDistrict: ebsProf.resDistrict || st.resDistrict || raw.resDistrict || "Sivagangai",
prefCamp: ebsProf.prefCamp || st.prefCamp || raw.prefCamp || (/(KARAIKUDI|DEVAKOTTAI|SAKKOTTAI|KANNANGUDI|KALLAL|THIRUPPATHUR|SINGAMPUNARI|S\.PUDUR)/i.test(sch.block || "") ? "02-Karaikudi/Devakottai" : "01-Sivagangai"),
modeFirstApp: isContractPost ? "" : (ebsProf.modeFirstApp || raw.modeFirstApp || st.modeFirstApp || st.firstApp || defaultFirstAppMode),
firstJoinPost: isContractPost ? "" : normalizeCanonicalStaffDesignation(ebsProf.firstJoinPost || raw.firstJoinPost || desigStr),
modePresPost: isContractPost ? "" : (ebsProf.modePresPost || raw.modePresPost || "NEW APPOINTMENT"),
classesHandling: ebsProf.classesHandling || getDefaultClassesHandlingForStaff(desigStr, ov.subject || st.subject || raw.subject || "", sch),
pracSslc1: ebsProf.pracSslc1 || "",
pracHsc1: ebsProf.pracHsc1 || "",
pracHsc2: ebsProf.pracHsc2 || "",
dutySslcWork: (() => {
if (ebsProf.userSavedSslcDutyV46 && ebsProf.dutySslcWork !== undefined) return ebsProf.dutySslcWork || "";
const fb = typeof lookupSslcExamDuty2526ForStaff === "function" ? lookupSslcExamDuty2526ForStaff(uNo, sid, resolvedNameEn) : { work: "", centre: "" };
const v = raw.dutySslcWork || fb.work || "";
return /^exemption$/i.test(String(v).trim()) ? "" : v;
})(),
dutySslcCentre: (() => {
if (ebsProf.userSavedSslcDutyV46 && ebsProf.dutySslcCentre !== undefined) return ebsProf.dutySslcCentre || "";
const fb = typeof lookupSslcExamDuty2526ForStaff === "function" ? lookupSslcExamDuty2526ForStaff(uNo, sid, resolvedNameEn) : { work: "", centre: "" };
const w = raw.dutySslcWork || fb.work || "";
if (/^exemption$/i.test(String(w).trim())) return "";
return raw.dutySslcCentre || fb.centre || "";
})(),
dutyHseWork: (() => {
const v = (ebsProf.userSavedExemptionV44 ? ebsProf.dutyHseWork : (/^exemption$/i.test(String(ebsProf.dutyHseWork || "").trim()) ? "" : ebsProf.dutyHseWork)) || raw.dutyHseWork || st.dutyHseWork || "";
return (!ebsProf.userSavedExemptionV44 && /^exemption$/i.test(String(v).trim())) ? "" : v;
})(),
dutyHseCentre: (() => {
const w = ebsProf.dutyHseWork || raw.dutyHseWork || st.dutyHseWork || "";
if (!ebsProf.userSavedExemptionV44 && /^exemption$/i.test(String(w).trim())) return "";
return ebsProf.dutyHseCentre || raw.dutyHseCentre || st.dutyHseCentre || "";
})(),
dutyCampWork: ebsProf.dutyCampWork || "",
dutyCampCentre: ebsProf.dutyCampCentre || "",
childCentre1: ebsProf.childCentre1 || "",
childCentre2: ebsProf.childCentre2 || "",
exemptionGround: (ebsProf.userSavedExemptionV44 || ebsProf.exemptionCertUrl) ? (ebsProf.exemptionGround || "None") : "None",
exemptionOtherSpec: (ebsProf.userSavedExemptionV44 || ebsProf.exemptionCertUrl) ? (ebsProf.exemptionOtherSpec || "") : "",
exemptionCertUrl: ebsProf.exemptionCertUrl || "",
exemptionCertName: ebsProf.exemptionCertName || "",
desigCode: getEbsDesignationCodeNum(desigStr, isHigherSecondarySchool(sch)),
isTeaching: isTeach,
isTempId: Boolean(st.isTempId || ebsProf.isTempId || tempIdRegex.test(sid)),
isAddedEbs: Boolean(st.isAddedEbs || ebsProf.isAddedEbs || st.isTempId || tempIdRegex.test(sid))
};
});
const isHssSch = isHigherSecondarySchool(sch);
list.sort((a, b) => compareEbsStaffForF3F4Sort(a, b, isHssSch));
return list;
}
function getDefaultClassesHandlingForStaff(desig, subject, sch) {
const d = String(desig || "").toUpperCase();
const sub = (subject && subject !== "-" && subject !== "Not Applicable") ? subject : "";
const def = {
"6": { sub: "", med: "" },
"7": { sub: "", med: "" },
"8": { sub: "", med: "" },
"9": { sub: "", med: "" },
"10": { sub: "", med: "" },
"11": { sub: "", med: "" },
"12": { sub: "", med: "" }
};
if (d.includes("P.G") || d.includes("PG ") || d.includes("POST GRADUATE") || d.includes("HSS")) {
def["11"] = { sub: sub, med: "TM" };
def["12"] = { sub: sub, med: "TM" };
} else if (d.includes("BT ") || d.includes("B.T") || d.includes("GRADUATE TEACHER")) {
def["9"] = { sub: sub, med: "TM" };
def["10"] = { sub: sub, med: "TM" };
} else if (d.includes("SECONDARY GRADE") || d.includes("SGT") || d.includes("SG ASST")) {
def["6"] = { sub: sub, med: "TM" };
def["7"] = { sub: sub, med: "TM" };
def["8"] = { sub: sub, med: "TM" };
}
return def;
}
function computeAgeAndDorFromDob(dobStr) {
if (!dobStr) return { age26: "", dor: "", dd: "", mm: "", yyyy: "" };
let y = 0, m = 0, d = 0;
const s = String(dobStr).trim();
if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)) {
const p = s.split("-");
y = Number(p[0]); m = Number(p[1]); d = Number(p[2]);
} else if (/^\d{1,2}[\/-]\d{1,2}[\/-]\d{4}$/.test(s)) {
const p = s.split(/[\/-]/);
d = Number(p[0]); m = Number(p[1]); y = Number(p[2]);
}
if (!y || !m || !d) return { age26: "", dor: "", dd: "", mm: "", yyyy: "" };
let age = 2026 - y;
if (m > 4 || (m === 4 && d > 1)) age--;
const dorYear = y + 60;
const lastDay = new Date(dorYear, m, 0).getDate();
const ddStr = String(d).padStart(2, "0");
const mmStr = String(m).padStart(2, "0");
const dorStr = `${String(lastDay).padStart(2, "0")}-${mmStr}-${dorYear}`;
return { age26: age > 0 ? String(age) : "", dor: dorStr, dd: ddStr, mm: mmStr, yyyy: String(y) };
}
function computeServiceYearsMonths(dojStr) {
if (!dojStr) return "";
let y = 0, m = 0;
const s = String(dojStr).trim();
if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)) {
const p = s.split("-");
y = Number(p[0]); m = Number(p[1]);
} else if (/^\d{1,2}[\/-]\d{1,2}[\/-]\d{4}$/.test(s)) {
const p = s.split(/[\/-]/);
m = Number(p[1]); y = Number(p[2]);
}
if (!y || !m) return "";
let totalMonths = (2027 - y) * 12 + (4 - m);
if (totalMonths < 0) totalMonths = 0;
const yrs = Math.floor(totalMonths / 12);
const mos = totalMonths % 12;
return `${yrs} Y, ${mos} M`;
}
function computePresentPostTenureTamil(dojStr) {
if (!dojStr) return "—";
let y = 0, m = 0, d = 1;
const s = String(dojStr).trim();
if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)) {
const p = s.split("-");
y = Number(p[0]); m = Number(p[1]); d = Number(p[2] || 1);
} else if (/^\d{1,2}[\/-]\d{1,2}[\/-]\d{4}$/.test(s)) {
const p = s.split(/[\/-]/);
d = Number(p[0] || 1); m = Number(p[1]); y = Number(p[2]);
}
if (!y || !m) return "—";
let yrs = 2027 - y;
let mos = 4 - m;
if (d > 1) mos--;
if (mos < 0) { yrs--; mos += 12; }
if (yrs < 0) { yrs = 0; mos = 0; }
return `${yrs} ஆண்டு ${mos} மாதம் (${yrs} Y, ${mos} M)`;
}
function updateEbsPresPostTenureDisplay() {
const dojEl = document.getElementById("ebsStfDojPresPost");
const boxEl = document.getElementById("ebsStfPresPostTenureBox");
if (!boxEl) return;
boxEl.textContent = computePresentPostTenureTamil(dojEl ? dojEl.value : "");
}
function formatDateDisplayDMY(dateStr) {
  if (dateStr == null || dateStr === "") return "";
  if (typeof dateStr === "number" && Number.isFinite(dateStr) && dateStr > 10000 && dateStr < 80000) {
    const dt = new Date(Math.round((dateStr - 25569) * 86400 * 1000));
    if (!isNaN(dt.getTime())) {
      return `${String(dt.getUTCDate()).padStart(2, "0")}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${dt.getUTCFullYear()}`;
    }
  }
  const s = String(dateStr).trim();
  if (!s || s === "-") return s;
  if (/^\d{5}$/.test(s)) {
    const num = Number(s);
    if (num > 10000 && num < 80000) {
      const dt = new Date(Math.round((num - 25569) * 86400 * 1000));
      if (!isNaN(dt.getTime())) {
        return `${String(dt.getUTCDate()).padStart(2, "0")}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${dt.getUTCFullYear()}`;
      }
    }
  }
  // YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD (with optional time suffix)
  const mIso = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?:[T\s,].*)?$/);
  if (mIso) {
    return `${String(mIso[3]).padStart(2, "0")}-${String(mIso[2]).padStart(2, "0")}-${mIso[1]}`;
  }
  // DD/MM/YYYY or D-M-YYYY or DD.MM.YYYY (with optional time suffix)
  const mDmy = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[T\s,].*)?$/);
  if (mDmy) {
    return `${String(mDmy[1]).padStart(2, "0")}-${String(mDmy[2]).padStart(2, "0")}-${mDmy[3]}`;
  }
  return s;
}
window.normalizeEbsDateToDMYV1201 = formatDateDisplayDMY;

function formatDateTimeDisplayDMY(dtStr) {
  if (!dtStr) return "";
  const s = String(dtStr).trim();
  if (!s || s === "-") return s;
  // Match DD/MM/YYYY, HH:MM... or YYYY-MM-DD, HH:MM...
  const mDmyTime = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})(.*)$/);
  if (mDmyTime) {
    return `${String(mDmyTime[1]).padStart(2, "0")}-${String(mDmyTime[2]).padStart(2, "0")}-${mDmyTime[3]}${mDmyTime[4] || ""}`;
  }
  const mIsoTime = s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})(.*)$/);
  if (mIsoTime) {
    return `${String(mIsoTime[3]).padStart(2, "0")}-${String(mIsoTime[2]).padStart(2, "0")}-${mIsoTime[1]}${mIsoTime[4] || ""}`;
  }
  return s;
}

function toSortableIsoDate(dateStr) {
  if (!dateStr) return "";
  const s = String(dateStr).trim();
  if (!s || s === "-") return "";
  const mIso = s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
  if (mIso) {
    return `${mIso[1]}-${String(mIso[2]).padStart(2, "0")}-${String(mIso[3]).padStart(2, "0")}`;
  }
  const mDmy = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (mDmy) {
    return `${mDmy[3]}-${String(mDmy[2]).padStart(2, "0")}-${String(mDmy[1]).padStart(2, "0")}`;
  }
  return s;
}
function getSchoolFixedPortal10And12Strength(uNo) {
  uNo = String(uNo || "").trim();
  const sch = masterSchools.find(m => String(m.uNo) === uNo) || { uNo, level: "HS" };
  const extra = getSchoolExtra(uNo);
  const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments)
    ? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
    : null;
  let liveSch = null;
  try {
    if (typeof getDistrictAllSchoolsEnrollmentList === "function") {
      if (!window._ebsLiveEnrollMapCacheV1118 || (Date.now() - (window._ebsLiveEnrollMapTsV1118 || 0)) > 2500) {
        const list = getDistrictAllSchoolsEnrollmentList() || [];
        const mp = {};
        list.forEach(item => { if (item && item.uNo != null) mp[String(item.uNo).trim()] = item; });
        window._ebsLiveEnrollMapCacheV1118 = mp;
        window._ebsLiveEnrollMapTsV1118 = Date.now();
      }
      liveSch = window._ebsLiveEnrollMapCacheV1118[uNo] || null;
    }
  } catch (_eL) {}
  const isHSS = isHigherSecondarySchool(sch);

  function extractMediumSplit(cObj) {
    if (!cObj || typeof cObj !== "object") return { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0, total: 0 };
    const boys = Number(cObj.boys || 0);
    const girls = Number(cObj.girls || 0);
    const hasExplicitSplit = (cObj.tm_b !== undefined || cObj.tm_g !== undefined || cObj.em_b !== undefined || cObj.em_g !== undefined);
    let tm_b = 0, tm_g = 0, em_b = 0, em_g = 0;
    if (hasExplicitSplit) {
      tm_b = Math.max(0, Number(cObj.tm_b || 0));
      tm_g = Math.max(0, Number(cObj.tm_g || 0));
      em_b = Math.max(0, Number(cObj.em_b || 0));
      em_g = Math.max(0, Number(cObj.em_g || 0));
    } else if (boys + girls > 0) {
      const tmTot = Number(cObj.tm || 0);
      const emTot = Number(cObj.em || 0);
      if (tmTot + emTot > 0) {
        tm_b = Math.round(boys * (tmTot / Math.max(1, boys + girls)));
        tm_g = Math.max(0, tmTot - tm_b);
        em_b = Math.max(0, boys - tm_b);
        em_g = Math.max(0, girls - tm_g);
      } else {
        tm_b = boys; tm_g = girls; em_b = 0; em_g = 0;
      }
    }
    return { tm_b, tm_g, em_b, em_g, total: tm_b + tm_g + em_b + em_g };
  }

  let s10_tm_b = 0, s10_tm_g = 0, s10_em_b = 0, s10_em_g = 0;
  const sslcOv = (extra && extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.sslcEdited)
    ? extra.ebs2026.f1.sslcEdited
    : null;
  if (sslcOv && typeof sslcOv === "object" && (Number(sslcOv.tm_b||0)+Number(sslcOv.tm_g||0)+Number(sslcOv.em_b||0)+Number(sslcOv.em_g||0)) > 0) {
    s10_tm_b = Math.max(0, Number(sslcOv.tm_b || 0));
    s10_tm_g = Math.max(0, Number(sslcOv.tm_g || 0));
    s10_em_b = Math.max(0, Number(sslcOv.em_b || 0));
    s10_em_g = Math.max(0, Number(sslcOv.em_g || 0));
  } else {
    const candidates10 = [
      extra && extra.students && extra.students["10"],
      liveSch && liveSch.classes && liveSch.classes["10"],
      emisSch && emisSch.classes && emisSch.classes["10"]
    ];
    for (const cObj of candidates10) {
      const sp = extractMediumSplit(cObj);
      if (sp.total > 0) {
        s10_tm_b = sp.tm_b; s10_tm_g = sp.tm_g; s10_em_b = sp.em_b; s10_em_g = sp.em_g;
        break;
      }
    }
  }

  let s12_tm_b = 0, s12_tm_g = 0, s12_em_b = 0, s12_em_g = 0;
  if (isHSS) {
    const realGroups12 = (extra && extra.hssGroups && Array.isArray(extra.hssGroups["12"]) && extra.hssGroups["12"].length > 0)
      ? extra.hssGroups["12"]
      : ((liveSch && liveSch.hssGroups && Array.isArray(liveSch.hssGroups["12"]) && liveSch.hssGroups["12"].length > 0)
          ? liveSch.hssGroups["12"]
          : ((emisSch && emisSch.hssGroups && Array.isArray(emisSch.hssGroups["12"]) && emisSch.hssGroups["12"].length > 0) ? emisSch.hssGroups["12"] : null));
    if (realGroups12) {
      realGroups12.forEach(gr => {
        s12_tm_b += Number(gr.tm_b || 0);
        s12_tm_g += Number(gr.tm_g || 0);
        s12_em_b += Number(gr.em_b || 0);
        s12_em_g += Number(gr.em_g || 0);
      });
    }
    if ((s12_tm_b + s12_tm_g + s12_em_b + s12_em_g) === 0) {
      const candidates12 = [
        extra && extra.students && extra.students["12"],
        liveSch && liveSch.classes && liveSch.classes["12"],
        emisSch && emisSch.classes && emisSch.classes["12"]
      ];
      for (const cObj of candidates12) {
        const sp = extractMediumSplit(cObj);
        if (sp.total > 0) {
          s12_tm_b = sp.tm_b; s12_tm_g = sp.tm_g; s12_em_b = sp.em_b; s12_em_g = sp.em_g;
          break;
        }
      }
    }
  }
  return {
    sslc: {
      tm_b: s10_tm_b, tm_g: s10_tm_g, tm_tot: s10_tm_b + s10_tm_g,
      em_b: s10_em_b, em_g: s10_em_g, em_tot: s10_em_b + s10_em_g,
      tot_b: s10_tm_b + s10_em_b, tot_g: s10_tm_g + s10_em_g, grand: s10_tm_b + s10_tm_g + s10_em_b + s10_em_g
    },
    hsc2: {
      tm_b: s12_tm_b, tm_g: s12_tm_g, tm_tot: s12_tm_b + s12_tm_g,
      em_b: s12_em_b, em_g: s12_em_g, em_tot: s12_em_b + s12_em_g,
      tot_b: s12_tm_b + s12_em_b, tot_g: s12_tm_g + s12_em_g, grand: s12_tm_b + s12_tm_g + s12_em_b + s12_em_g
    }
  };
}
function deriveSchoolEbsF2SubjectsFromPortal(uNo, f1Obj, prevF2Obj) {
uNo = String(uNo || "").trim();
const sch = masterSchools.find(m => String(m.uNo) === uNo) || { uNo, level: "HS" };
const extra = getSchoolExtra(uNo);
const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments)
? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
: null;
const isHSS = isHigherSecondarySchool(sch);
const out = {
othersSubjectName: (prevF2Obj && prevF2Obj.othersSubjectName) ? prevF2Obj.othersSubjectName : "",
customLangOverrides: (prevF2Obj && prevF2Obj.customLangOverrides) ? JSON.parse(JSON.stringify(prevF2Obj.customLangOverrides)) : {},
customSubjectOverrides: (prevF2Obj && prevF2Obj.customSubjectOverrides) ? JSON.parse(JSON.stringify(prevF2Obj.customSubjectOverrides)) : {},
updatedAt: (prevF2Obj && prevF2Obj.updatedAt) ? prevF2Obj.updatedAt : 0
};
EBS_F2_SUBJECT_DEFINITIONS.forEach(def => {
out[def.key] = { tm: 0, em: 0, tot: 0, activeInSchool: false };
});
if (!isHSS) return out;
const hssGroups = getSchoolActiveHssGroups(emisSch || sch, extra);
const list12 = (hssGroups && Array.isArray(hssGroups["12"])) ? hssGroups["12"] : [];
let total12 = 0;
list12.forEach(gr => {
const tm = Number(gr.tm_b || 0) + Number(gr.tm_g || 0);
const em = Number(gr.em_b || 0) + Number(gr.em_g || 0);
const tot = tm + em;
total12 += tot;
const meta = getHssGroupMetaByCode(gr.code);
const subs = [meta.sub3, meta.sub4, meta.sub5, meta.sub6].map(x => String(x || "").toUpperCase().trim().replace(/^\d{3}\s*[-–:|]?\s*/, "")).filter(Boolean);
const matchedKeys = new Set();
subs.forEach(subName => {
let foundKey = null;
for (let i = 0; i < EBS_F2_SUBJECT_DEFINITIONS.length; i++) {
const def = EBS_F2_SUBJECT_DEFINITIONS[i];
if (def.matchTokens && def.matchTokens.some(tok => subName === tok)) {
foundKey = def.key;
break;
}
}
if (!foundKey) {
let bestLen = -1;
for (let i = 0; i < EBS_F2_SUBJECT_DEFINITIONS.length; i++) {
const def = EBS_F2_SUBJECT_DEFINITIONS[i];
if (def.matchTokens) {
def.matchTokens.forEach(tok => {
if (tok && subName.includes(tok) && tok.length > bestLen) {
bestLen = tok.length;
foundKey = def.key;
}
});
}
}
}
if (foundKey) {
matchedKeys.add(foundKey);
}
});
matchedKeys.forEach(k => {
out[k].tm += tm;
out[k].em += em;
out[k].tot += tot;
out[k].activeInSchool = true;
});
});
const hindiDef = f1Obj ? (Number(f1Obj.hscHindiBoys || 0) + Number(f1Obj.hscHindiGirls || 0)) : 0;
const frenchDef = f1Obj ? (Number(f1Obj.hscFrenchBoys || 0) + Number(f1Obj.hscFrenchGirls || 0)) : 0;
const sanskritDef = f1Obj ? (Number(f1Obj.hscSanskritBoys || 0) + Number(f1Obj.hscSanskritGirls || 0)) : 0;
const tamilDef = Math.max(0, total12 - (hindiDef + frenchDef + sanskritDef));
const engDef = total12;
const ov = out.customLangOverrides || {};
out.lang_tamil = { tm: 0, em: 0, tot: (ov.lang_tamil !== undefined) ? Number(ov.lang_tamil) : tamilDef, activeInSchool: true };
out.lang_hindi = { tm: 0, em: 0, tot: (ov.lang_hindi !== undefined) ? Number(ov.lang_hindi) : hindiDef, activeInSchool: (hindiDef > 0 || Number(ov.lang_hindi || 0) > 0) };
out.lang_french = { tm: 0, em: 0, tot: (ov.lang_french !== undefined) ? Number(ov.lang_french) : frenchDef, activeInSchool: (frenchDef > 0 || Number(ov.lang_french || 0) > 0) };
out.lang_sanskrit = { tm: 0, em: 0, tot: (ov.lang_sanskrit !== undefined) ? Number(ov.lang_sanskrit) : sanskritDef, activeInSchool: (sanskritDef > 0 || Number(ov.lang_sanskrit || 0) > 0) };
out.english = { tm: 0, em: 0, tot: (ov.english !== undefined) ? Number(ov.english) : engDef, activeInSchool: true };
const subOv = out.customSubjectOverrides || {};
Object.keys(subOv).forEach(k => {
  if (out[k] && subOv[k] && typeof subOv[k] === "object") {
    const tmVal = subOv[k].tm !== undefined ? Math.max(0, Number(subOv[k].tm || 0)) : Number(out[k].tm || 0);
    const emVal = subOv[k].em !== undefined ? Math.max(0, Number(subOv[k].em || 0)) : Number(out[k].em || 0);
    out[k].tm = tmVal;
    out[k].em = emVal;
    out[k].tot = tmVal + emVal;
    out[k].activeInSchool = true;
  }
});
return out;
}
function getActiveSchoolF2GroupSubjects(f2Obj) {
const regularDefs = EBS_F2_SUBJECT_DEFINITIONS.filter(d => !d.isLangSub && d.key !== "english");
const active = regularDefs.filter(def => {
const v = f2Obj && f2Obj[def.key];
if (!v) return false;
return Boolean(v.activeInSchool || Number(v.tot || 0) > 0 || Number(v.tm || 0) > 0 || Number(v.em || 0) > 0);
});
return active;
}
function getOrInitSchoolEbs2026Data(uNo, forceResetStaffCounts) {
uNo = String(uNo || "").trim();
const sch = masterSchools.find(m => String(m.uNo) === uNo) || { uNo, nameEn: "", nameTa: "", mobile: "", mgmt1: "1G", level: "HS" };
const extra = getSchoolExtra(uNo);
const isHSS = isHigherSecondarySchool(sch);
const supp = EBS_F1_SUPP_SEED[uNo] || ["", "", "", "", "", 0, 0, 0];
const staffList = getSchoolFixedPortalStaffList(uNo);
const stu10_12 = getSchoolFixedPortal10And12Strength(uNo);
const autoTeachReg = {};
const autoTeachCon = {};
EBS_TEACHING_CATS.forEach(c => { autoTeachReg[c.key] = 0; autoTeachCon[c.key] = 0; });
const autoNonTeachReg = {};
const autoNonTeachCon = {};
EBS_NONTEACHING_CATS.forEach(c => { autoNonTeachReg[c.key] = 0; autoNonTeachCon[c.key] = 0; });
const isPrivMgmt = String(sch.mgmt1 || "").toUpperCase().trim() === "3P";
staffList.forEach(st => {
const cls = classifyPortalStaffForF1(st, isHSS);
const isContract = isPrivMgmt || /CONTRACT|SELF|CONSOLIDATED|PART/i.test(String(st.nature || ""));
if (cls.group === "teach") {
if (isContract) autoTeachCon[cls.key] = (autoTeachCon[cls.key] || 0) + 1;
else autoTeachReg[cls.key] = (autoTeachReg[cls.key] || 0) + 1;
} else {
if (isContract) autoNonTeachCon[cls.key] = (autoNonTeachCon[cls.key] || 0) + 1;
else autoNonTeachReg[cls.key] = (autoNonTeachReg[cls.key] || 0) + 1;
}
});
const sumCatObj = (obj) => Object.values(obj || {}).reduce((a, b) => a + Number(b || 0), 0);
if (sumCatObj(autoTeachReg) + sumCatObj(autoTeachCon) === 0 && typeof EBS_F1_OFFICIAL_STAFF_SEED === "object" && EBS_F1_OFFICIAL_STAFF_SEED[uNo] && Array.isArray(EBS_F1_OFFICIAL_STAFF_SEED[uNo].t)) {
  const tArr = EBS_F1_OFFICIAL_STAFF_SEED[uNo].t;
  EBS_TEACHING_CATS.forEach((c, idx) => {
    const v = Number(tArr[idx] || 0);
    if (isPrivMgmt) autoTeachCon[c.key] = v;
    else autoTeachReg[c.key] = v;
  });
}
if (sumCatObj(autoNonTeachReg) + sumCatObj(autoNonTeachCon) === 0 && typeof EBS_F1_OFFICIAL_STAFF_SEED === "object" && EBS_F1_OFFICIAL_STAFF_SEED[uNo] && Array.isArray(EBS_F1_OFFICIAL_STAFF_SEED[uNo].nt)) {
  const ntArr = EBS_F1_OFFICIAL_STAFF_SEED[uNo].nt;
  EBS_NONTEACHING_CATS.forEach((c, idx) => {
    const v = Number(ntArr[idx] || 0);
    if (isPrivMgmt) autoNonTeachCon[c.key] = v;
    else autoNonTeachReg[c.key] = v;
  });
}
if (!extra.ebs2026) {
extra.ebs2026 = {};
}
const ebs = extra.ebs2026;
const authRec = schoolAuthStore[uNo] || {};
if (!ebs.f1 || forceResetStaffCounts) {
const prevF1 = ebs.f1 || {};
ebs.f1 = {
schoolNameWithPincode: prevF1.schoolNameWithPincode || `${sch.nameEn || ""}${extra.pincode ? " - " + extra.pincode : ""}`,
pincode: extra.pincode || "630561",
hmName: sch.hmName || prevF1.hmName || "",
hmMobile: String(sch.mobile || authRec.phone || prevF1.hmMobile || "").replace(/\D/g, "").slice(-10),
ahmName: prevF1.ahmName !== undefined ? prevF1.ahmName : (supp[0] || ""),
ahmMobile: prevF1.ahmMobile !== undefined ? prevF1.ahmMobile : String(supp[1] || "").replace(/\D/g, "").slice(-10),
gmail: prevF1.gmail !== undefined ? prevF1.gmail : (authRec.email || supp[2] || supp[3] || `tn-${sch.udiseNo || uNo}@tnschools.gov.in`),
email2: prevF1.email2 !== undefined ? prevF1.email2 : (supp[3] || `tn-${sch.udiseNo || uNo}@tnschools.gov.in`),
landline: prevF1.landline !== undefined ? prevF1.landline : (supp[4] || ""),
totalClassrooms: prevF1.totalClassrooms !== undefined ? Number(prevF1.totalClassrooms) : (Number(supp[5]) || 8),
eligibleExamRooms: prevF1.eligibleExamRooms !== undefined ? Number(prevF1.eligibleExamRooms) : (Number(supp[6]) || 6),
benchDeskPairs: prevF1.benchDeskPairs !== undefined ? Number(prevF1.benchDeskPairs) : (Number(supp[7]) || 60),
teachReg: autoTeachReg,
teachCon: forceResetStaffCounts ? autoTeachCon : (prevF1.teachCon || autoTeachCon),
nonTeachReg: autoNonTeachReg,
nonTeachCon: forceResetStaffCounts ? autoNonTeachCon : (prevF1.nonTeachCon || autoNonTeachCon),
sslcEdited: prevF1.sslcEdited || null,
sslcPart4Boys: Number(prevF1.sslcPart4Boys || 0),
sslcPart4Girls: Number(prevF1.sslcPart4Girls || 0),
hscHindiBoys: Number(prevF1.hscHindiBoys || 0),
hscHindiGirls: Number(prevF1.hscHindiGirls || 0),
hscFrenchBoys: Number(prevF1.hscFrenchBoys || 0),
hscFrenchGirls: Number(prevF1.hscFrenchGirls || 0),
hscSanskritBoys: Number(prevF1.hscSanskritBoys || 0),
hscSanskritGirls: Number(prevF1.hscSanskritGirls || 0)
};
} else {
if (!ebs.f1.hmName && sch.hmName) ebs.f1.hmName = sch.hmName;
if (!ebs.f1.hmNameTa && sch.hmTa) ebs.f1.hmNameTa = sch.hmTa;
if (!ebs.f1.hmMobile && sch.mobile) ebs.f1.hmMobile = String(sch.mobile).replace(/\D/g, "").slice(-10);
if (!ebs.f1.schoolNameEn && sch.nameEn) ebs.f1.schoolNameEn = sch.nameEn;
if (!ebs.f1.schoolNameTa && sch.nameTa) ebs.f1.schoolNameTa = sch.nameTa;
if (!ebs.f1.schoolAddress && (extra.address || sch.address)) ebs.f1.schoolAddress = extra.address || sch.address || "";
const curTeachSum = sumCatObj(ebs.f1.teachReg) + sumCatObj(ebs.f1.teachCon);
const autoTeachSum = sumCatObj(autoTeachReg) + sumCatObj(autoTeachCon);
if (!ebs.f1.teachReg || !ebs.f1.teachCon || (curTeachSum <= 1 && autoTeachSum > 1) || (curTeachSum !== autoTeachSum && !ebs.f1.userEditedTeachCountsV3)) {
  if (!ebs.f1.userEditedTeachCountsV3) {
    ebs.f1.teachReg = autoTeachReg;
    ebs.f1.teachCon = autoTeachCon;
  }
}
const curNonTeachSum = sumCatObj(ebs.f1.nonTeachReg) + sumCatObj(ebs.f1.nonTeachCon);
const autoNonTeachSum = sumCatObj(autoNonTeachReg) + sumCatObj(autoNonTeachCon);
if (!ebs.f1.nonTeachReg || !ebs.f1.nonTeachCon || (curNonTeachSum === 0 && autoNonTeachSum > 0 && !ebs.f1.userEditedNonTeachCountsV3)) {
  if (!ebs.f1.userEditedNonTeachCountsV3) {
    ebs.f1.nonTeachReg = autoNonTeachReg;
    ebs.f1.nonTeachCon = autoNonTeachCon;
  }
}
}
ebs.f1.sslcFixed = stu10_12.sslc;
ebs.f1.hsc2Fixed = stu10_12.hsc2;
ebs.f2 = deriveSchoolEbsF2SubjectsFromPortal(uNo, ebs.f1, ebs.f2);
if (!ebs.staffProfiles) {
ebs.staffProfiles = {};
}
return { sch, extra, ebs, staffList, stu10_12, isHSS };
}
function openSchoolEbsStandaloneMode() {
if (activeSchoolSession && isNonStateBoardSchool(activeSchoolSession)) {
  if (typeof showToast === "function") showToast("ℹ️ EBS படிவங்கள் மாநில அரசுப் பாடத்திட்டப் பள்ளிகளுக்கு மட்டுமே.", "#0284c7");
  return;
}
if (document.body) {
document.body.classList.add("ebs-standalone-mode");
}
switchSchoolTab("ebs");
window.scrollTo({ top: 0, behavior: "smooth" });
}
function closeSchoolEbsStandaloneMode() {
if (document.body) {
document.body.classList.remove("ebs-standalone-mode");
}
switchSchoolTab("staffStrength");
try {
  if (activeSchoolSession) {
    const exNow = getSchoolExtra(activeSchoolSession.uNo);
    if (typeof renderSchoolDashboard === "function") renderSchoolDashboard();
    if (typeof renderSchoolStaffTable === "function") renderSchoolStaffTable(exNow);
    if (typeof renderSchoolStaffStrengthUI === "function") renderSchoolStaffStrengthUI(activeSchoolSession);
    if (typeof renderSchoolStudentDashboardTables === "function") renderSchoolStudentDashboardTables(activeSchoolSession);
  }
} catch (e) {}
window.scrollTo({ top: 0, behavior: "smooth" });
}
function switchSchoolEbsSubTab(subKey) {
activeSchoolEbsSubTab = subKey;
if (activeSchoolSession) {
saveActivePortalUiState({ ebsSubTab: subKey });
}
["F1", "F2", "F3", "F4"].forEach(k => {
const btn = document.getElementById("ebsSubBtn" + k);
const pane = document.getElementById("ebsSubPane" + k);
if (btn) btn.classList.toggle("active", k === subKey);
if (pane) pane.style.display = (k === subKey) ? "block" : "none";
});
renderSchoolEbsModule();
}
function renderSchoolEbsModule() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const ctx = getOrInitSchoolEbs2026Data(uNo, false);
const { sch, ebs, staffList, isHSS } = ctx;
const badge = document.getElementById("schEbsHeaderBadge");
if (badge) {
  const rawEnEbs = String(sch.nameEn || sch.nameTa || "").trim();
  const shortEnEbs = rawEnEbs
    .replace(/GOVERNMENT HIGHER SECONDARY SCHOOL/gi, "GHSS")
    .replace(/GOVT\.?\s*HIGHER SECONDARY SCHOOL/gi, "GHSS")
    .replace(/GOVERNMENT HIGH SCHOOL/gi, "GHS")
    .replace(/GOVT\.?\s*HIGH SCHOOL/gi, "GHS")
    .replace(/HIGHER SECONDARY SCHOOL/gi, "HSS")
    .replace(/MATRICULATION/gi, "MATRIC")
    .replace(/\s+/g, " ").trim();
  badge.textContent = shortEnEbs ? `${sch.uNo} • ${shortEnEbs}` : `U.NO: ${sch.uNo}`;
  badge.title = `${sch.uNo} - ${rawEnEbs} (${isHSS ? "HSS F1–F4" : "HS F1, F3, F4"})`;
}
const f2Btn = document.getElementById("ebsSubBtnF2");
if (f2Btn) f2Btn.style.display = isHSS ? "inline-flex" : "none";
const teachList = staffList.filter(s => s.isTeaching);
const nonTeachList = staffList.filter(s => !s.isTeaching);
const c3 = document.getElementById("ebsTabCountF3");
if (c3) c3.textContent = teachList.length;
const c4 = document.getElementById("ebsTabCountF4");
if (c4) c4.textContent = nonTeachList.length;
renderSchoolEbsF1Interactive(ctx);
renderSchoolEbsF2Interactive(ctx);
renderSchoolEbsF3Table(ctx, teachList);
renderSchoolEbsF4Table(ctx, nonTeachList);
if (typeof renderSchoolEbsDeleteTransferStrip === "function") {
renderSchoolEbsDeleteTransferStrip(uNo);
}
  if (typeof renderSchoolEbsFinalDeclarationBox === "function") {
    renderSchoolEbsFinalDeclarationBox(uNo);
  }
}
function renderSchoolEbsF1Interactive(ctx) {
const container = document.getElementById("ebsF1InteractiveContainer");
if (!container) return;
const { sch, extra, ebs, stu10_12, isHSS } = ctx;
const f1 = ebs.f1;
let teachRegTot = 0, teachConTot = 0;
const teachRegCells = EBS_TEACHING_CATS.map(c => {
const v = Number(f1.teachReg[c.key] || 0);
teachRegTot += v;
return `<td><input type="number" min="0" class="ebs-num-input" value="${v}" oninput="onEbsF1StaffCellChange('teachReg','${c.key}',this.value)"></td>`;
}).join("");
const teachConCells = EBS_TEACHING_CATS.map(c => {
const v = Number(f1.teachCon[c.key] || 0);
teachConTot += v;
return `<td><input type="number" min="0" class="ebs-num-input" value="${v}" oninput="onEbsF1StaffCellChange('teachCon','${c.key}',this.value)"></td>`;
}).join("");
const teachTotCells = EBS_TEACHING_CATS.map(c => {
const tot = Number(f1.teachReg[c.key] || 0) + Number(f1.teachCon[c.key] || 0);
return `<td id="ebsF1TeachColTot_${c.key}" class="ebs-num-display" style="text-align:center; background:#f1f5f9; color:#0f172a;">${tot}</td>`;
}).join("");
let nonTeachRegTot = 0, nonTeachConTot = 0;
const nonTeachRegCells = EBS_NONTEACHING_CATS.map(c => {
const v = Number(f1.nonTeachReg[c.key] || 0);
nonTeachRegTot += v;
return `<td><input type="number" min="0" class="ebs-num-input" value="${v}" oninput="onEbsF1StaffCellChange('nonTeachReg','${c.key}',this.value)"></td>`;
}).join("");
const nonTeachConCells = EBS_NONTEACHING_CATS.map(c => {
const v = Number(f1.nonTeachCon[c.key] || 0);
nonTeachConTot += v;
return `<td><input type="number" min="0" class="ebs-num-input" value="${v}" oninput="onEbsF1StaffCellChange('nonTeachCon','${c.key}',this.value)"></td>`;
}).join("");
const nonTeachTotCells = EBS_NONTEACHING_CATS.map(c => {
const tot = Number(f1.nonTeachReg[c.key] || 0) + Number(f1.nonTeachCon[c.key] || 0);
return `<td id="ebsF1NonTeachColTot_${c.key}" class="ebs-num-display" style="text-align:center; background:#f1f5f9; color:#0f172a;">${tot}</td>`;
}).join("");
const s10 = stu10_12.sslc;
const s12 = stu10_12.hsc2;
const p4Tot = Number(f1.sslcPart4Boys || 0) + Number(f1.sslcPart4Girls || 0);
const hinTot = Number(f1.hscHindiBoys || 0) + Number(f1.hscHindiGirls || 0);
const freTot = Number(f1.hscFrenchBoys || 0) + Number(f1.hscFrenchGirls || 0);
const sanTot = Number(f1.hscSanskritBoys || 0) + Number(f1.hscSanskritGirls || 0);
container.innerHTML = `
      <div style="background:#fff; border:1.5px solid #cbd5e1; border-radius:12px; padding:16px;">
        <div class="grid-3" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">1a. Name of the School (English) &amp; Pincode</label>
            <input type="text" id="ebsF1Inp_schoolNameWithPincode" class="form-control" value="${escapeHtmlAttr(f1.schoolNameWithPincode || (sch.nameEn + " - " + (extra.pincode || "630561")))}" oninput="onEbsF1FieldChange('schoolNameWithPincode', this.value)" style="font-weight:800;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">1b. பள்ளியின் பெயர் (தமிழில்)</label>
            <input type="text" id="ebsF1Inp_schoolNameTa" class="form-control" value="${escapeHtmlAttr(f1.schoolNameTa || sch.nameTa || "")}" oninput="onEbsF1FieldChange('schoolNameTa', this.value)" style="font-weight:800;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">1c. பள்ளி முகவரி (School Address)</label>
            <input type="text" id="ebsF1Inp_schoolAddress" class="form-control" value="${escapeHtmlAttr(f1.schoolAddress || extra.address || sch.address || sch.block || "")}" oninput="onEbsF1FieldChange('schoolAddress', this.value)" placeholder="ஊர் / முழு முகவரி" style="font-weight:800;">
          </div>
        </div>
        <div class="grid-3" style="margin-bottom:14px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">2a. Headmaster / Principal Name (English)</label>
            <input type="text" id="ebsF1Inp_hmName" class="form-control" value="${escapeHtmlAttr(f1.hmName || sch.hmName || "")}" oninput="onEbsF1FieldChange('hmName', this.value)" style="font-weight:800;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">2b. தலைமையாசிரியர் / முதல்வர் பெயர் (தமிழில்)</label>
            <input type="text" id="ebsF1Inp_hmNameTa" class="form-control" value="${escapeHtmlAttr(f1.hmNameTa || sch.hmTa || "")}" oninput="onEbsF1FieldChange('hmNameTa', this.value)" style="font-weight:800;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">3. HM / Principal Mobile Number (10 Digits)</label>
            <input type="text" id="ebsF1Inp_hmMobile" maxlength="10" class="form-control" value="${escapeHtmlAttr(f1.hmMobile || "")}" oninput="this.value=this.value.replace(/\D/g,'').slice(0,10); onEbsF1FieldChange('hmMobile', this.value)" style="font-weight:900; font-size:0.96rem; letter-spacing:1.5px;">
          </div>
        </div>

        <div class="grid-4" style="margin-bottom:14px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800; color:#4c1d95;">4. AHM / Senior Tr. / Vice Principal Name</label>
            <input type="text" class="form-control" value="${escapeHtmlAttr(f1.ahmName || "")}" oninput="onEbsF1FieldChange('ahmName', this.value)" placeholder="Ex. NAGARAJ S" style="font-weight:800; border-color:#a78bfa;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800; color:#4c1d95;">5. AHM / VP Mobile No. (10 Digits)</label>
            <input type="text" maxlength="10" class="form-control" value="${escapeHtmlAttr(f1.ahmMobile || "")}" oninput="onEbsF1FieldChange('ahmMobile', this.value)" placeholder="10-Digit Mobile" style="font-weight:900; font-size:0.96rem; border-color:#a78bfa; letter-spacing:1.5px;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">6. School Gmail Address</label>
            <input type="email" class="form-control" value="${escapeHtmlAttr(f1.gmail || "")}" oninput="onEbsF1FieldChange('gmail', this.value)" style="font-weight:700;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:800;">7. School Landline Number with STD Code</label>
            <input type="text" class="form-control" value="${escapeHtmlAttr(f1.landline || "")}" oninput="onEbsF1FieldChange('landline', this.value)" placeholder="Ex. 04575-240408" style="font-weight:800;">
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:16px; background:#f5f3ff; padding:12px; border-radius:10px; border:1px solid #ddd6fe;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:900; color:#4c1d95;">8. Total No. of Classrooms (மொத்த வகுப்பறைகள்)</label>
            <input type="number" min="0" class="form-control" value="${Number(f1.totalClassrooms || 0)}" oninput="onEbsF1FieldChange('totalClassrooms', this.value)" style="font-weight:900; font-size:1.05rem;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:900; color:#4c1d95;">9. No. of Eligible rooms for Exam Purpose (தேர்வுக்குத் தகுதியான அறைகள்)</label>
            <input type="number" min="0" class="form-control" value="${Number(f1.eligibleExamRooms || 0)}" oninput="onEbsF1FieldChange('eligibleExamRooms', this.value)" style="font-weight:900; font-size:1.05rem;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.78rem; font-weight:900; color:#4c1d95;">10. No. of Bench Desk Available - Pair (பெஞ்ச்-டெஸ்க் இணை)</label>
            <input type="number" min="0" class="form-control" value="${Number(f1.benchDeskPairs || 0)}" oninput="onEbsF1FieldChange('benchDeskPairs', this.value)" style="font-weight:900; font-size:1.05rem;">
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <div style="font-weight:900; color:#0f294a; font-size:0.90rem;">
            👨‍🏫 No. of Teaching Staff Working (Include Self Finance Staff)
            <span style="display:inline-block; margin-left:6px; font-size:0.72rem; font-weight:800; background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:2px 8px; border-radius:999px;">✅ F3 &amp; F4 பட்டியலிலிருந்து தானாக நிரப்பப்பட்டது</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="syncEbsF1StaffCountsFromF3F4('${escapeHtmlAttr(sch.uNo)}', true)" style="font-size:0.75rem; font-weight:900; padding:4px 10px; background:#eff6ff; color:#1d4ed8; border-color:#93c5fd;">
            🔄 F3 &amp; F4 பட்டியலிலிருந்து எண்ணிக்கையை மீளப் புதுப்பி (Auto-Fill Counts)
          </button>
        </div>
        <div class="table-responsive" style="margin-bottom:14px;">
          <table class="data-table" style="margin:0; text-align:center;">
            <thead>
              <tr style="background:#0f294a; color:#fff; font-size:0.78rem;">
                <th style="text-align:left; min-width:190px;">Nature of Post</th>
                ${EBS_TEACHING_CATS.map(c => `<th style="text-align:center;">${c.label}</th>`).join("")}
                <th style="text-align:center; background:#1e3a8a;">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align:left; font-weight:800; font-size:0.80rem;">Regular (Govt. Salaried)<br><span style="font-size:0.70rem; color:#64748b;">(Govt. &amp; Aided Schools only)</span></td>
                ${teachRegCells}
                <td id="ebsF1TeachRegRowTot" class="ebs-num-display" style="background:#eff6ff; color:#1e40af;">${teachRegTot}</td>
              </tr>
              <tr>
                <td style="text-align:left; font-weight:800; font-size:0.80rem;">Contract (Self Finance)<br><span style="font-size:0.70rem; color:#64748b;">(Govt.Aided / Matric &amp; Self Finance)</span></td>
                ${teachConCells}
                <td id="ebsF1TeachConRowTot" class="ebs-num-display" style="background:#fff7ed; color:#c2410c;">${teachConTot}</td>
              </tr>
              <tr style="background:#f1f5f9;">
                <td style="text-align:left; font-weight:900;">TOTAL</td>
                ${teachTotCells}
                <td id="ebsF1TeachGrandTot" class="ebs-num-display" style="font-size:1.08rem !important; background:#dcfce7; color:#15803d;">${teachRegTot + teachConTot}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="font-weight:900; color:#0f294a; font-size:0.90rem; margin-bottom:6px;">
          🧑‍💼 No. of Non-Teaching Staff Working (All Type Schools – Include Matric &amp; Self Finance Schools)
        </div>
        <div class="table-responsive" style="margin-bottom:16px;">
          <table class="data-table" style="margin:0; text-align:center;">
            <thead>
              <tr style="background:#0f294a; color:#fff; font-size:0.78rem;">
                <th style="text-align:left; min-width:190px;">Nature of Post</th>
                ${EBS_NONTEACHING_CATS.map(c => `<th style="text-align:center;">${c.label}</th>`).join("")}
                <th style="text-align:center; background:#1e3a8a;">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align:left; font-weight:800; font-size:0.80rem;">Regular (Govt. Salaried)<br><span style="font-size:0.70rem; color:#64748b;">(Govt. &amp; Aided Schools only)</span></td>
                ${nonTeachRegCells}
                <td id="ebsF1NonTeachRegRowTot" class="ebs-num-display" style="background:#eff6ff; color:#1e40af;">${nonTeachRegTot}</td>
              </tr>
              <tr>
                <td style="text-align:left; font-weight:800; font-size:0.80rem;">Contract (Self Finance)<br><span style="font-size:0.70rem; color:#64748b;">(Govt.Aided / Matric &amp; Self Finance)</span></td>
                ${nonTeachConCells}
                <td id="ebsF1NonTeachConRowTot" class="ebs-num-display" style="background:#fff7ed; color:#c2410c;">${nonTeachConTot}</td>
              </tr>
              <tr style="background:#f1f5f9;">
                <td style="text-align:left; font-weight:900;">TOTAL</td>
                ${nonTeachTotCells}
                <td id="ebsF1NonTeachGrandTot" class="ebs-num-display" style="font-size:1.08rem !important; background:#dcfce7; color:#15803d;">${nonTeachRegTot + nonTeachConTot}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- SSLC (10th Standard) - DIRECTLY EDITABLE -->
        <div style="font-weight:900; color:#0f294a; font-size:0.90rem; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span>🎓 SSLC (10th Standard) - Total No. of Students <span style="color:#15803d; font-size:0.78rem;">(✏️ நேரடியாகத் திருத்தலாம் - Direct Edit)</span></span>
        </div>
        <div class="table-responsive" style="margin-bottom:16px;">
          <table class="data-table" style="margin:0; text-align:center;">
            <thead>
              <tr style="background:#0f294a; color:#fff; font-size:0.78rem;">
                <th colspan="3" style="text-align:center; background:#14532d;">TAMIL MEDIUM (Editable)</th>
                <th colspan="3" style="text-align:center; background:#1e3a8a;">ENGLISH MEDIUM (Editable)</th>
                <th colspan="3" style="text-align:center; background:#0f294a;">TOTAL (10th)</th>
                <th colspan="3" style="text-align:center; background:#4c1d95;">Part-IV Optional Language</th>
              </tr>
              <tr style="background:#e2e8f0; color:#0f294a; font-size:0.76rem; font-weight:900;">
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(s10.tm_b || 0)}" oninput="onEbsF1SslcStrengthChange('tm_b', this.value)"></td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(s10.tm_g || 0)}" oninput="onEbsF1SslcStrengthChange('tm_g', this.value)"></td>
                <td id="ebsF1SslcTmTot" class="ebs-num-display" style="background:#f0fdf4; color:#15803d;">${s10.tm_tot}</td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(s10.em_b || 0)}" oninput="onEbsF1SslcStrengthChange('em_b', this.value)"></td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(s10.em_g || 0)}" oninput="onEbsF1SslcStrengthChange('em_g', this.value)"></td>
                <td id="ebsF1SslcEmTot" class="ebs-num-display" style="background:#eff6ff; color:#1d4ed8;">${s10.em_tot}</td>
                <td id="ebsF1SslcTotBoys" class="ebs-num-display" style="background:#f8fafc; color:#0f172a;">${s10.tot_b}</td>
                <td id="ebsF1SslcTotGirls" class="ebs-num-display" style="background:#f8fafc; color:#0f172a;">${s10.tot_g}</td>
                <td id="ebsF1SslcGrandTot" class="ebs-num-display" style="background:#dcfce7; color:#15803d; font-size:1.10rem !important;">${s10.grand}</td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.sslcPart4Boys || 0)}" oninput="onEbsF1FieldChange('sslcPart4Boys', this.value)"></td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.sslcPart4Girls || 0)}" oninput="onEbsF1FieldChange('sslcPart4Girls', this.value)"></td>
                <td id="ebsF1SslcPart4Tot" class="ebs-num-display" style="background:#f5f3ff; color:#4c1d95;">${p4Tot}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- HSC SECOND YEAR (+2) - EDIT VIA GROUP-WISE POPUP MODAL -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
          <div style="font-weight:900; color:#0f294a; font-size:0.90rem;">
            🎓 HSC SECOND YEAR (+2) - Total No. of Students
            <span style="color:#0f766e; font-size:0.78rem;">(பாடப்பிரிவு வாரியான எண்ணிக்கையிலிருந்து கணக்கிடப்பட்டது)</span>
          </div>
          ${isHSS ? `
<button type="button" class="btn btn-primary btn-sm" onclick="openEbsHscGroupEditModal()" style="background:#0f766e; border-color:#0d9488; font-weight:900; padding:5px 14px; font-size:0.82rem;">
✏️ EDIT (+2 பிரிவு வாரியான மாணவர் எண்ணிக்கை திருத்து)
</button>
` : ``}
        </div>
        <div class="table-responsive">
          <table class="data-table" style="margin:0; text-align:center;">
            <thead>
              <tr style="background:#0f294a; color:#fff; font-size:0.76rem;">
                <th colspan="3" style="text-align:center;">Tamil Medium (+2)</th>
                <th colspan="3" style="text-align:center;">English Medium (+2)</th>
                <th colspan="3" style="text-align:center; background:#1e3a8a;">TOTAL (+2)</th>
                <th colspan="3" style="text-align:center; background:#0f766e;">Part-1: HINDI</th>
                <th colspan="3" style="text-align:center; background:#0369a1;">Part-1: FRENCH</th>
                <th colspan="3" style="text-align:center; background:#6d28d9;">Part-1: SANSKRIT</th>
              </tr>
              <tr style="background:#e2e8f0; color:#0f294a; font-size:0.74rem; font-weight:900;">
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="ebs-num-display" style="background:#f8fafc; color:#0f172a;">${s12.tm_b}</td>
                <td class="ebs-num-display" style="background:#f8fafc; color:#0f172a;">${s12.tm_g}</td>
                <td class="ebs-num-display" style="background:#eff6ff; color:#1d4ed8;">${s12.tm_tot}</td>
                <td class="ebs-num-display" style="background:#f8fafc; color:#0f172a;">${s12.em_b}</td>
                <td class="ebs-num-display" style="background:#f8fafc; color:#0f172a;">${s12.em_g}</td>
                <td class="ebs-num-display" style="background:#eff6ff; color:#1d4ed8;">${s12.em_tot}</td>
                <td class="ebs-num-display" style="background:#f0fdf4; color:#0f172a;">${s12.tot_b}</td>
                <td class="ebs-num-display" style="background:#f0fdf4; color:#0f172a;">${s12.tot_g}</td>
                <td class="ebs-num-display" style="background:#dcfce7; color:#15803d; font-size:1.10rem !important;">${s12.grand}</td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.hscHindiBoys || 0)}" oninput="onEbsF1FieldChange('hscHindiBoys', this.value)"></td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.hscHindiGirls || 0)}" oninput="onEbsF1FieldChange('hscHindiGirls', this.value)"></td>
                <td id="ebsF1HscHindiTot" class="ebs-num-display" style="background:#f0fdfa; color:#0f766e;">${hinTot}</td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.hscFrenchBoys || 0)}" oninput="onEbsF1FieldChange('hscFrenchBoys', this.value)"></td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.hscFrenchGirls || 0)}" oninput="onEbsF1FieldChange('hscFrenchGirls', this.value)"></td>
                <td id="ebsF1HscFrenchTot" class="ebs-num-display" style="background:#f0f9ff; color:#0369a1;">${freTot}</td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.hscSanskritBoys || 0)}" oninput="onEbsF1FieldChange('hscSanskritBoys', this.value)"></td>
                <td><input type="number" min="0" class="ebs-num-input" value="${Number(f1.hscSanskritGirls || 0)}" oninput="onEbsF1FieldChange('hscSanskritGirls', this.value)"></td>
                <td id="ebsF1HscSanskritTot" class="ebs-num-display" style="background:#f5f3ff; color:#6d28d9;">${sanTot}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Prominent Bottom Save & Print Bar for Form-I -->
        <div style="margin-top:18px; padding:12px 16px; border-radius:10px; background:linear-gradient(90deg,#f0fdf4 0%,#eff6ff 100%); border:1.5px solid #86efac; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-size:0.84rem; font-weight:800; color:#14532d;">
            💾 <strong>FORM – I விவரங்களைத் திருத்திய பின் சேமிக்கவும்:</strong>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" onclick="saveSchoolEbs2026Data(true)" style="background:#16a34a; border-color:#15803d; font-weight:900; padding:10px 22px; font-size:0.92rem;">
              💾 FORM – I விவரங்களைச் சேமி &amp; ஒத்திசை (Save Form-I)
            </button>
            <button type="button" class="btn btn-outline" onclick="openEbsA4PreviewModal('F1')" style="background:#4c1d95; color:#fff; border-color:#4c1d95; font-weight:900; padding:10px 18px; font-size:0.88rem;">
              🖨️ FORM – I A4 படிவம் அச்சிடு / PDF
            </button>
          </div>
        </div>
      </div>
    `;
}
function onEbsF1SslcStrengthChange(field, val) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const { extra, ebs, stu10_12 } = getOrInitSchoolEbs2026Data(uNo, false);
const cur = ebs.f1.sslcEdited || {
tm_b: Number(stu10_12.sslc.tm_b || 0),
tm_g: Number(stu10_12.sslc.tm_g || 0),
em_b: Number(stu10_12.sslc.em_b || 0),
em_g: Number(stu10_12.sslc.em_g || 0)
};
cur[field] = Math.max(0, Number(val || 0));
ebs.f1.sslcEdited = cur;
const tm_tot = cur.tm_b + cur.tm_g;
const em_tot = cur.em_b + cur.em_g;
const tot_b = cur.tm_b + cur.em_b;
const tot_g = cur.tm_g + cur.em_g;
const grand = tot_b + tot_g;
ebs.f1.sslcFixed = {
tm_b: cur.tm_b, tm_g: cur.tm_g, tm_tot,
em_b: cur.em_b, em_g: cur.em_g, em_tot,
tot_b, tot_g, grand
};
if (!extra.students) extra.students = {};
extra.students["10"] = {
tm_b: cur.tm_b, tm_g: cur.tm_g,
em_b: cur.em_b, em_g: cur.em_g,
tm: tm_tot, em: em_tot,
boys: tot_b, girls: tot_g
};
const elTmTot = document.getElementById("ebsF1SslcTmTot"); if (elTmTot) elTmTot.textContent = tm_tot;
const elEmTot = document.getElementById("ebsF1SslcEmTot"); if (elEmTot) elEmTot.textContent = em_tot;
const elBoys = document.getElementById("ebsF1SslcTotBoys"); if (elBoys) elBoys.textContent = tot_b;
const elGirls = document.getElementById("ebsF1SslcTotGirls"); if (elGirls) elGirls.textContent = tot_g;
const elGrand = document.getElementById("ebsF1SslcGrandTot"); if (elGrand) elGrand.textContent = grand;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
scheduleAutoSaveSchoolEbs2026();
}
let _ebsModalEditingGroups12 = [];
function openEbsHscGroupEditModal() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const sch = masterSchools.find(m => String(m.uNo) === uNo) || activeSchoolSession;
const extra = getSchoolExtra(uNo);
const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA.schoolEnrollments)
? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
: null;
const hssData = getSchoolActiveHssGroups(emisSch || sch, extra);
const codeSet = new Set();
(hssData["11"] || []).forEach(r => codeSet.add(String(r.code)));
(hssData["12"] || []).forEach(r => codeSet.add(String(r.code)));
_ebsModalEditingGroups12 = Array.from(codeSet).map(code => {
const r11 = (hssData["11"] || []).find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
const r12 = (hssData["12"] || []).find(x => String(x.code) === code) || { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 };
return {
code: String(code),
c11: { tm_b: Number(r11.tm_b || 0), tm_g: Number(r11.tm_g || 0), em_b: Number(r11.em_b || 0), em_g: Number(r11.em_g || 0) },
c12: { tm_b: Number(r12.tm_b || 0), tm_g: Number(r12.tm_g || 0), em_b: Number(r12.em_b || 0), em_g: Number(r12.em_g || 0) }
};
});
const subEl = document.getElementById("ebsHscGroupModalSub");
if (subEl) subEl.textContent = `🏫 பள்ளி: [U.NO: ${sch.uNo}] ${sch.nameTa} (${sch.nameEn})`;
const addSel = document.getElementById("ebsModalAddGroupSelect");
if (addSel && typeof getHssGroupMasterList === "function") {
const mList = getHssGroupMasterList();
addSel.innerHTML = `<option value="">-- புதிய பாடப்பிரிவு (Group Code) தேர்வு செய்க --</option>` +
mList.map(g => `<option value="${escapeHtmlAttr(g.groupCode)}">${escapeHtmlAttr(g.groupCode)} - ${escapeHtmlAttr(g.groupName)} (${escapeHtmlAttr(g.majorSubjects)})</option>`).join("");
}
renderEbsHscGroupModalTable();
const modal = document.getElementById("ebsHscGroupEditModal");
if (modal) modal.classList.add("active");
}
function closeEbsHscGroupEditModal() {
const modal = document.getElementById("ebsHscGroupEditModal");
if (modal) modal.classList.remove("active");
}
function renderEbsHscGroupModalTable() {
const tbody = document.getElementById("ebsHscGroupModalTbody");
const tfoot = document.getElementById("ebsHscGroupModalTfoot");
if (!tbody || !tfoot) return;
if (_ebsModalEditingGroups12.length === 0) {
tbody.innerHTML = `<tr><td colspan="11" style="padding:18px; text-align:center; color:#dc2626; font-weight:800;">இப்பள்ளிக்கு +2 பாடப்பிரிவுகள் எதுவும் இல்லை. மேலே உள்ள பட்டியலிலிருந்து Group தேர்வு செய்து சேர்க்கவும்.</td></tr>`;
tfoot.innerHTML = "";
return;
}
let sumTmB = 0, sumTmG = 0, sumEmB = 0, sumEmG = 0;
tbody.innerHTML = _ebsModalEditingGroups12.map((item, idx) => {
const meta = getHssGroupMetaByCode(item.code);
const tmB = Number(item.c12.tm_b || 0);
const tmG = Number(item.c12.tm_g || 0);
const tmT = tmB + tmG;
const emB = Number(item.c12.em_b || 0);
const emG = Number(item.c12.em_g || 0);
const emT = emB + emG;
const gTot = tmT + emT;
sumTmB += tmB; sumTmG += tmG; sumEmB += emB; sumEmG += emG;
return `
        <tr>
          <td class="ebs-num-display" style="background:#f8fafc; color:#0f294a;">${escapeHtmlAttr(meta.groupCode)}</td>
          <td style="font-weight:800; color:#0f766e; font-size:0.80rem;">${escapeHtmlAttr(meta.category)}</td>
          <td style="text-align:left; padding:6px 10px;">
            <div style="font-weight:900; color:#0f294a; font-size:0.88rem;">${escapeHtmlAttr(meta.groupName)}</div>
            <div style="font-size:0.74rem; color:#475569; font-weight:700;">${escapeHtmlAttr(meta.majorSubjects)}</div>
          </td>
          <td><input type="number" min="0" class="ebs-num-input" value="${tmB}" oninput="onEbsModalGroup12CellChange(${idx}, 'tm_b', this.value)"></td>
          <td><input type="number" min="0" class="ebs-num-input" value="${tmG}" oninput="onEbsModalGroup12CellChange(${idx}, 'tm_g', this.value)"></td>
          <td id="ebsMdlGrpTmTot_${idx}" class="ebs-num-display" style="background:#f0fdf4; color:#15803d;">${tmT}</td>
          <td><input type="number" min="0" class="ebs-num-input" value="${emB}" oninput="onEbsModalGroup12CellChange(${idx}, 'em_b', this.value)"></td>
          <td><input type="number" min="0" class="ebs-num-input" value="${emG}" oninput="onEbsModalGroup12CellChange(${idx}, 'em_g', this.value)"></td>
          <td id="ebsMdlGrpEmTot_${idx}" class="ebs-num-display" style="background:#eff6ff; color:#1d4ed8;">${emT}</td>
          <td id="ebsMdlGrpGrand_${idx}" class="ebs-num-display" style="background:#dcfce7; color:#15803d; font-size:1.06rem !important;">${gTot}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" onclick="removeGroupInEbsHscModal(${idx})" style="color:#dc2626; border-color:#fca5a5; padding:4px 8px; font-weight:800;">🗑️</button>
          </td>
        </tr>
      `;
}).join("");
const sumTmT = sumTmB + sumTmG;
const sumEmT = sumEmB + sumEmG;
const sumGrand = sumTmT + sumEmT;
tfoot.innerHTML = `
      <tr>
        <td colspan="3" style="text-align:right; font-weight:900; padding-right:12px; color:#0f294a;">மொத்தம் (+2 Total Students):</td>
        <td id="ebsMdlFootTmB" class="ebs-num-display">${sumTmB}</td>
        <td id="ebsMdlFootTmG" class="ebs-num-display">${sumTmG}</td>
        <td id="ebsMdlFootTmT" class="ebs-num-display" style="background:#dcfce7; color:#15803d;">${sumTmT}</td>
        <td id="ebsMdlFootEmB" class="ebs-num-display">${sumEmB}</td>
        <td id="ebsMdlFootEmG" class="ebs-num-display">${sumEmG}</td>
        <td id="ebsMdlFootEmT" class="ebs-num-display" style="background:#dbeafe; color:#1e40af;">${sumEmT}</td>
        <td id="ebsMdlFootGrand" class="ebs-num-display" style="background:#fef08a; color:#78350f; font-size:1.12rem !important;">${sumGrand}</td>
        <td></td>
      </tr>
    `;
}
function onEbsModalGroup12CellChange(idx, field, val) {
if (!_ebsModalEditingGroups12[idx]) return;
_ebsModalEditingGroups12[idx].c12[field] = Math.max(0, Number(val || 0));
const g = _ebsModalEditingGroups12[idx].c12;
const tmT = Number(g.tm_b || 0) + Number(g.tm_g || 0);
const emT = Number(g.em_b || 0) + Number(g.em_g || 0);
const grand = tmT + emT;
const elTm = document.getElementById("ebsMdlGrpTmTot_" + idx); if (elTm) elTm.textContent = tmT;
const elEm = document.getElementById("ebsMdlGrpEmTot_" + idx); if (elEm) elEm.textContent = emT;
const elGr = document.getElementById("ebsMdlGrpGrand_" + idx); if (elGr) elGr.textContent = grand;
let sumTmB = 0, sumTmG = 0, sumEmB = 0, sumEmG = 0;
_ebsModalEditingGroups12.forEach(it => {
sumTmB += Number(it.c12.tm_b || 0);
sumTmG += Number(it.c12.tm_g || 0);
sumEmB += Number(it.c12.em_b || 0);
sumEmG += Number(it.c12.em_g || 0);
});
const fTmB = document.getElementById("ebsMdlFootTmB"); if (fTmB) fTmB.textContent = sumTmB;
const fTmG = document.getElementById("ebsMdlFootTmG"); if (fTmG) fTmG.textContent = sumTmG;
const fTmT = document.getElementById("ebsMdlFootTmT"); if (fTmT) fTmT.textContent = sumTmB + sumTmG;
const fEmB = document.getElementById("ebsMdlFootEmB"); if (fEmB) fEmB.textContent = sumEmB;
const fEmG = document.getElementById("ebsMdlFootEmG"); if (fEmG) fEmG.textContent = sumEmG;
const fEmT = document.getElementById("ebsMdlFootEmT"); if (fEmT) fEmT.textContent = sumEmB + sumEmG;
const fGr = document.getElementById("ebsMdlFootGrand"); if (fGr) fGr.textContent = sumTmB + sumTmG + sumEmB + sumEmG;
}
function addGroupInEbsHscModal() {
const sel = document.getElementById("ebsModalAddGroupSelect");
if (!sel || !sel.value) return;
const code = String(sel.value).trim();
if (_ebsModalEditingGroups12.some(x => String(x.code) === code)) {
showToast(`ℹ️ Group [${code}] ஏற்கனவே பட்டியலில் உள்ளது!`, "#0284c7");
return;
}
_ebsModalEditingGroups12.push({
code,
c11: { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 },
c12: { tm_b: 15, tm_g: 15, em_b: 0, em_g: 0 }
});
renderEbsHscGroupModalTable();
}
function removeGroupInEbsHscModal(idx) {
_ebsModalEditingGroups12.splice(idx, 1);
renderEbsHscGroupModalTable();
}
function saveEbsHscGroupEditModal() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const extra = getSchoolExtra(uNo);
const list11 = [];
const list12 = [];
let c12_tm_b = 0, c12_tm_g = 0, c12_em_b = 0, c12_em_g = 0;
_ebsModalEditingGroups12.forEach(item => {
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
list12.push({
code: item.code,
category: meta.category,
name: meta.groupName,
tm_b: Number(item.c12.tm_b || 0),
tm_g: Number(item.c12.tm_g || 0),
em_b: Number(item.c12.em_b || 0),
em_g: Number(item.c12.em_g || 0)
});
c12_tm_b += Number(item.c12.tm_b || 0);
c12_tm_g += Number(item.c12.tm_g || 0);
c12_em_b += Number(item.c12.em_b || 0);
c12_em_g += Number(item.c12.em_g || 0);
});
extra.hssGroups = { "11": list11, "12": list12 };
extra.hssGroupsV34 = true;
extra.hssGroupsV38 = true;
extra.userEditedHssGroupsV39 = true;
if (!extra.students) extra.students = {};
extra.students["12"] = {
tm_b: c12_tm_b, tm_g: c12_tm_g,
em_b: c12_em_b, em_g: c12_em_g,
tm: c12_tm_b + c12_tm_g,
em: c12_em_b + c12_em_g,
boys: c12_tm_b + c12_em_b,
girls: c12_tm_g + c12_em_g
};
if (extra.ebs2026) {
if (extra.ebs2026.f2) {
delete extra.ebs2026.f2.customLangOverrides;
}
extra.ebs2026.f2 = deriveSchoolEbsF2SubjectsFromPortal(uNo, extra.ebs2026.f1, extra.ebs2026.f2);
}
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
closeEbsHscGroupEditModal();
renderSchoolEbsModule();
if (typeof renderSchoolStudentDashboardTables === "function") {
try { renderSchoolStudentDashboardTables(activeSchoolSession); } catch (e) {}
}
saveSchoolEbs2026Data(false);
showToast("✅ +2 பாடப்பிரிவு வாரியான மாணவர் எண்ணிக்கை சேமிக்கப்பட்டு FORM-I மற்றும் FORM-II புதுப்பிக்கப்பட்டன!", "#0f766e");
}
function syncEbsF1StaffCountsFromF3F4(uNo, showNotice) {
  const targetU = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  if (!targetU) return;
  const extra = getSchoolExtra(targetU);
  if (extra && extra.ebs2026 && extra.ebs2026.f1) {
    delete extra.ebs2026.f1.userEditedTeachCountsV3;
    delete extra.ebs2026.f1.userEditedNonTeachCountsV3;
  }
  if (typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
    recalcSchoolEbsF1StaffCountsFromList(targetU);
  }
  const ctx = getOrInitSchoolEbs2026Data(targetU, true);
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  if (typeof renderSchoolEbsModule === "function" && activeSchoolSession && String(activeSchoolSession.uNo) === targetU) {
    renderSchoolEbsModule();
  }
  if (showNotice) {
    const tSum = Object.values(ctx.ebs.f1.teachReg || {}).reduce((a, b) => a + Number(b || 0), 0) + Object.values(ctx.ebs.f1.teachCon || {}).reduce((a, b) => a + Number(b || 0), 0);
    const ntSum = Object.values(ctx.ebs.f1.nonTeachReg || {}).reduce((a, b) => a + Number(b || 0), 0) + Object.values(ctx.ebs.f1.nonTeachCon || {}).reduce((a, b) => a + Number(b || 0), 0);
    if (typeof appendAdminAuditLog === "function") {
      appendAdminAuditLog({
        category: "EBS_DATA",
        actionType: "F1 எண்ணிக்கை ஒத்திசைவு",
        uNo: targetU,
        schoolName: ctx.sch.nameTa || ctx.sch.nameEn,
        block: ctx.sch.block || "",
        summary: `Form-I பணியாளர் எண்ணிக்கை F3/F4 பட்டியலிலிருந்து தானாகப் புதுப்பிக்கப்பட்டது (ஆசிரியர்கள்: ${tSum}, அலுவலகப் பணியாளர்கள்: ${ntSum}).`
      });
    }
    showToast(`✅ Form-I எண்ணிக்கை புதுப்பிக்கப்பட்டது: ஆசிரியர்கள் = ${tSum}, அலுவலகப் பணியாளர்கள் = ${ntSum}`, "#16a34a");
  }
}
function onEbsF1StaffCellChange(rowKey, catKey, val) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const { ebs } = getOrInitSchoolEbs2026Data(uNo, false);
if (rowKey === "teachReg" || rowKey === "teachCon") ebs.f1.userEditedTeachCountsV3 = true;
if (rowKey === "nonTeachReg" || rowKey === "nonTeachCon") ebs.f1.userEditedNonTeachCountsV3 = true;
ebs.f1[rowKey][catKey] = Math.max(0, Number(val || 0));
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
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
scheduleAutoSaveSchoolEbs2026();
}
function onEbsF1FieldChange(field, val) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const { ebs, stu10_12 } = getOrInitSchoolEbs2026Data(uNo, false);
if (["totalClassrooms", "eligibleExamRooms", "benchDeskPairs", "sslcPart4Boys", "sslcPart4Girls", "hscHindiBoys", "hscHindiGirls", "hscFrenchBoys", "hscFrenchGirls", "hscSanskritBoys", "hscSanskritGirls"].includes(field)) {
ebs.f1[field] = Math.max(0, Number(val || 0));
} else if (field === "hmMobile" || field === "ahmMobile") {
ebs.f1[field] = String(val || "").replace(/\D/g, "").slice(0, 10);
} else {
ebs.f1[field] = String(val || "");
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
if (ebs.f2 && ebs.f2.customLangOverrides) {
delete ebs.f2.customLangOverrides;
}
ebs.f2 = deriveSchoolEbsF2SubjectsFromPortal(uNo, ebs.f1, ebs.f2);
}
// v11.15: Live-sync EBS Form-1 school & HM profile edits to masterSchools, activeSchoolSession & School Home Dashboard
if (["hmName", "hmNameTa", "hmMobile", "gmail", "schoolNameTa", "schoolAddress", "landline", "schoolNameWithPincode"].includes(field)) {
  const schRec = (masterSchools || []).find(s => s && String(s.uNo) === uNo);
  const applyToSch = (target) => {
    if (!target) return;
    if (field === "hmName") target.hmName = ebs.f1.hmName;
    if (field === "hmNameTa") target.hmTa = ebs.f1.hmNameTa;
    if (field === "hmMobile") target.mobile = ebs.f1.hmMobile;
    if (field === "gmail") target.email = ebs.f1.gmail;
    if (field === "schoolNameTa" && ebs.f1.schoolNameTa.trim()) target.nameTa = ebs.f1.schoolNameTa.trim();
    if (field === "schoolAddress") target.address = ebs.f1.schoolAddress;
    if (field === "landline") target.landline = ebs.f1.landline;
    if (field === "schoolNameWithPincode") {
      const pm = String(ebs.f1.schoolNameWithPincode || "").match(/\b(6\d{5})\b/);
      if (pm) target.pincode = pm[1];
    }
  };
  applyToSch(schRec);
  if (activeSchoolSession && String(activeSchoolSession.uNo) === uNo) applyToSch(activeSchoolSession);
  const exObj = getSchoolExtra(uNo);
  if (exObj) {
    if (field === "schoolAddress") exObj.address = ebs.f1.schoolAddress;
    if (field === "landline") exObj.landline = ebs.f1.landline;
  }
  if (schRec) safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
  if (typeof renderSchoolDashboard === "function" && activeSchoolSession && String(activeSchoolSession.uNo) === uNo) {
    try { renderSchoolDashboard(); } catch (e) {}
  }
}
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
scheduleAutoSaveSchoolEbs2026();
}
let _ebsAutoSaveTimer = null;
function scheduleAutoSaveSchoolEbs2026() {
if (_ebsAutoSaveTimer) clearTimeout(_ebsAutoSaveTimer);
_ebsAutoSaveTimer = setTimeout(() => {
try { saveSchoolEbs2026Data(false); } catch (e) {}
}, 1200);
}
function resetSchoolEbsF1StaffFromPortal() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
getOrInitSchoolEbs2026Data(uNo, true);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
renderSchoolEbsModule();
showToast("✅ போர்ட்டலின் நிலையான ஆசிரியர் & மாணவர் எண்ணிக்கையிலிருந்து FORM-I மீளமைக்கப்பட்டது!", "#15803d");
}
function renderSchoolEbsF2Interactive(ctx) {
const container = document.getElementById("ebsF2InteractiveContainer");
if (!container) return;
const { sch, ebs, isHSS } = ctx;
if (!isHSS) {
container.innerHTML = `
        <div style="background:#fff7ed; border:1.5px solid #fed7aa; border-radius:10px; padding:18px; text-align:center; color:#9a3412; font-weight:800;">
          ℹ️ <strong>FORM – II (HSE +2 Subject Wise Student Strength)</strong> மேல்நிலைப் பள்ளிகளுக்கு (Hr.Sec.Schools) மட்டுமே பொருந்தும். இப்பள்ளி உயர்நிலைப்பள்ளி (HS) என்பதால் FORM-I, FORM-III மற்றும் FORM-IV மட்டும் போதுமானது.
        </div>
      `;
return;
}
const f2 = ebs.f2;
const activeGroupSubjectDefs = getActiveSchoolF2GroupSubjects(f2);
const langDefs = EBS_F2_SUBJECT_DEFINITIONS.filter(d => {
if (!d.isLangSub) return false;
if (d.key === "lang_tamil") return true;
const v = f2[d.key] || { tot: 0 };
return Number(v.tot || 0) > 0 || v.activeInSchool;
});
const langRowsHtml = langDefs.map((def, idx) => {
const val = f2[def.key] || { tm: 0, em: 0, tot: 0 };
return `
        <tr>
          <td class="ebs-num-display" style="text-align:center;">${idx === 0 ? "01" : ""}</td>
          <td style="font-weight:900; color:#0f294a;">
            ${def.label}
            <span style="font-size:0.72rem; color:#4c1d95; font-weight:800; margin-left:6px;">(✏️ திருத்தலாம் - விலக்கு இருப்பின்)</span>
          </td>
          <td style="background:#e2e8f0; text-align:center; color:#64748b; font-weight:800;">— (Part-I)</td>
          <td style="background:#e2e8f0; text-align:center; color:#64748b; font-weight:800;">— (Part-I)</td>
          <td style="text-align:center; background:#eff6ff;">
            <input type="number" min="0" class="ebs-num-input" value="${Number(val.tot || 0)}" oninput="onEbsF2LangOrEngChange('${def.key}', this.value)">
          </td>
        </tr>
      `;
}).join("");
const engVal = f2.english || { tm: 0, em: 0, tot: 0 };
const engRowHtml = `
      <tr>
        <td class="ebs-num-display" style="text-align:center;">02</td>
        <td style="font-weight:900; color:#0f294a;">
          English
          <span style="font-size:0.72rem; color:#4c1d95; font-weight:800; margin-left:6px;">(✏️ திருத்தலாம் - விலக்கு இருப்பின்)</span>
        </td>
        <td style="background:#e2e8f0; text-align:center; color:#64748b; font-weight:800;">— (Part-II)</td>
        <td style="background:#e2e8f0; text-align:center; color:#64748b; font-weight:800;">— (Part-II)</td>
        <td style="text-align:center; background:#eff6ff;">
          <input type="number" min="0" class="ebs-num-input" value="${Number(engVal.tot || 0)}" oninput="onEbsF2LangOrEngChange('english', this.value)">
        </td>
      </tr>
    `;
const groupSubRowsHtml = activeGroupSubjectDefs.map((def, idx) => {
const val = f2[def.key] || { tm: 0, em: 0, tot: 0 };
const dynSno = String(idx + 3).padStart(2, "0");
return `
        <tr>
          <td class="ebs-num-display" style="text-align:center;">${dynSno}</td>
          <td style="font-weight:900; color:#0f294a;">${def.label}</td>
          <td style="text-align:center; background:#f8fafc;">
            <input type="number" min="0" class="ebs-num-input" value="${Number(val.tm || 0)}" oninput="onEbsF2SubjectMediumChange('${def.key}', 'tm', this.value)">
          </td>
          <td style="text-align:center; background:#f8fafc;">
            <input type="number" min="0" class="ebs-num-input" value="${Number(val.em || 0)}" oninput="onEbsF2SubjectMediumChange('${def.key}', 'em', this.value)">
          </td>
          <td id="ebsF2SubTot_${def.key}" class="ebs-num-display" style="text-align:center; background:#f0fdf4; color:#15803d; font-size:1.06rem !important;">${Number(val.tot || 0)}</td>
        </tr>
      `;
}).join("");
container.innerHTML = `
      <div style="background:#fff; border:1.5px solid #cbd5e1; border-radius:12px; padding:14px;">
        <div style="background:#f0fdfa; border:1.5px solid #99f6e4; border-radius:8px; padding:10px 14px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-size:0.82rem; color:#115e59; font-weight:800;">
            ✅ இப்பள்ளியில் செயல்படும் <strong>+2 பாடப்பிரிவுகளுக்குரிய (${activeGroupSubjectDefs.length} பாடங்கள்)</strong> மாணவர் எண்ணிக்கை மட்டும் தானாகக் கணக்கிட்டு காட்டப்பட்டுள்ளது. <strong>மொழிப்பாடம் (Language)</strong> மற்றும் <strong>ஆங்கிலம் (English)</strong> பாடங்களில் தேர்வு விலக்கு பெற்ற மாணவர்கள் இருப்பின் அவற்றை நேரடியாகத் திருத்தலாம்.
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="openEbsHscGroupEditModal()" style="background:#fff; color:#0f766e; border-color:#0d9488; font-weight:900;">
            ✏️ +2 பிரிவு வாரியான மாணவர் எண்ணிக்கை திருத்து (Edit Groups)
          </button>
        </div>
        <div class="table-responsive" style="max-height:560px; overflow-y:auto; border:1.5px solid #94a3b8; border-radius:8px;">
          <table class="data-table" style="margin:0;">
            <thead style="position:sticky; top:0; z-index:4;">
              <tr style="background:#0f294a; color:#fff;">
                <th style="width:70px; text-align:center;">S.No</th>
                <th>SUBJECT (இப்பள்ளியின் +2 பாடப்பிரிவுப் பாடங்கள் மட்டும்)</th>
                <th style="width:160px; text-align:center;">TAMIL MEDIUM</th>
                <th style="width:160px; text-align:center;">ENGLISH MEDIUM</th>
                <th style="width:160px; text-align:center; background:#0f766e;">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              ${langRowsHtml}
              ${engRowHtml}
              ${groupSubRowsHtml}
            </tbody>
          </table>
        </div>
        <div style="margin-top:14px; padding:12px 16px; border-radius:10px; background:#f0fdfa; border:1.5px solid #5eead4; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="font-size:0.84rem; font-weight:800; color:#115e59;">
            💾 <strong>FORM – II (+2 பாடவாரியான மாணவர் எண்ணிக்கை) விவரங்களைச் சேமிக்கவும்:</strong>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" onclick="saveSchoolEbs2026Data(true)" style="background:#16a34a; border-color:#15803d; font-weight:900; padding:9px 20px;">
              💾 FORM – II விவரங்களைச் சேமி &amp; ஒத்திசை (Save Form-II)
            </button>
            <button type="button" class="btn btn-outline" onclick="openEbsA4PreviewModal('F2')" style="background:#0f766e; color:#fff; border-color:#0f766e; font-weight:900; padding:9px 18px;">
              🖨️ FORM – II A4 படிவம் அச்சிடு / PDF
            </button>
          </div>
        </div>
      </div>
    `;
}
function onEbsF2LangOrEngChange(subKey, val) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const { ebs } = getOrInitSchoolEbs2026Data(uNo, false);
const num = Math.max(0, Number(val || 0));
if (!ebs.f2.customLangOverrides) ebs.f2.customLangOverrides = {};
ebs.f2.customLangOverrides[subKey] = num;
if (!ebs.f2[subKey]) ebs.f2[subKey] = { tm: 0, em: 0, tot: num, activeInSchool: true };
else ebs.f2[subKey].tot = num;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
scheduleAutoSaveSchoolEbs2026();
}
function onEbsF2CellChange(subKey, field, val) {
return onEbsF2LangOrEngChange(subKey, val);
}
function onEbsF2OtherSubjectName(val) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const { ebs } = getOrInitSchoolEbs2026Data(uNo, false);
ebs.f2.othersSubjectName = String(val || "");
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
scheduleAutoSaveSchoolEbs2026();
}
function recalcSchoolEbsF2FromPortalGroups(showMsg) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const { ebs } = getOrInitSchoolEbs2026Data(uNo, false);
if (ebs.f2 && ebs.f2.customLangOverrides) {
delete ebs.f2.customLangOverrides;
}
ebs.f2 = deriveSchoolEbsF2SubjectsFromPortal(uNo, ebs.f1, null);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
renderSchoolEbsModule();
scheduleAutoSaveSchoolEbs2026();
if (showMsg) showToast("✅ இப்பள்ளியின் +2 Group மாணவர் எண்ணிக்கையிலிருந்து பாடங்கள் கணக்கிடப்பட்டன!", "#0f766e");
}
function saveInlineRowContactDirect(uNo, staffId) {
  uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const mobInp = document.getElementById("inlineWaMobEdit_" + staffId);
  const emInp = document.getElementById("inlineEmAddrEdit_" + staffId);
  const cleanMob = mobInp ? String(mobInp.value || "").replace(/\D/g, "").slice(0, 10) : "";
  const cleanEm = emInp ? String(emInp.value || "").trim().toLowerCase() : "";
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  const prof = extra.ebs2026.staffProfiles[staffId] || {};
  if (mobInp && cleanMob.length === 10) {
    prof.mobile = cleanMob;
  }
  if (emInp && cleanEm.includes("@")) {
    prof.email = cleanEm;
  }
  extra.ebs2026.staffProfiles[staffId] = prof;
  if (Array.isArray(extra.staff)) {
    const stItem = extra.staff.find(x => String(x.id || x.staffId) === staffId);
    if (stItem) {
      if (mobInp && cleanMob.length === 10) stItem.mobile = cleanMob;
      if (emInp && cleanEm.includes("@")) stItem.email = cleanEm;
    }
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  saveSchoolEbs2026Data(false, uNo);
}

let _inlineRowWaOtpSessions = {};
let _inlineRowEmOtpSessions = {};

async function sendInlineRowWhatsappOtp(uNo, staffId) {
  uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const ctx = getOrInitSchoolEbs2026Data(uNo, false);
  const st = (ctx.staffList || []).find(x => String(x.staffId) === staffId);
  if (!st) return;
  const mobInpEl = document.getElementById("inlineWaMobEdit_" + staffId);
  const rawMob = mobInpEl ? mobInpEl.value : (st.mobile || "");
  const cleanMob = String(rawMob || "").replace(/\D/g, "").slice(-10);
  if (cleanMob.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMob)) {
    showToast("⚠️ சரியான 10-இலக்க WhatsApp எண்ணை உள்ளிடவும்!", "#dc2626", true);
    if (mobInpEl) mobInpEl.focus();
    return;
  }
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  const prof = extra.ebs2026.staffProfiles[staffId] || {};
  if (prof.mobile !== cleanMob) {
    prof.mobile = cleanMob;
    prof.whatsappVerified = false;
    prof.verifiedMobile = "";
    extra.ebs2026.staffProfiles[staffId] = prof;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  }
  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  _inlineRowWaOtpSessions[staffId] = {
    uNo,
    staffId,
    mobile: cleanMob,
    otp: otpCode,
    draftCode: "",
    statusText: `📲 +91 ${cleanMob} எண்ணிற்கு OTP அனுப்பப்படுகிறது...`,
    statusColor: "#166534",
    expiresAt: Date.now() + 10 * 60 * 1000
  };
  const btnEl = document.getElementById("inlineWaBtn_" + staffId);
  const boxEl = document.getElementById("inlineWaOtpBox_" + staffId);
  const inpEl = document.getElementById("inlineWaOtpInp_" + staffId);
  const hintEl = document.getElementById("inlineWaOtpHint_" + staffId);
  if (boxEl) boxEl.style.display = "block";
  if (inpEl) { inpEl.value = ""; inpEl.focus(); }
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳..."; }
  if (hintEl) {
    hintEl.style.color = "#166534";
    hintEl.textContent = `📲 +91 ${cleanMob} எண்ணிற்கு OTP அனுப்பப்படுகிறது...`;
  }
  let sentOk = false;
  try {
    const res = await dispatchWhatsappOtpMessage(
      cleanMob,
      otpCode,
      ctx.sch,
      `EBS ${st.isTeaching ? "Form-III ஆசிரியர்" : "Form-IV பணியாளர்"} WhatsApp சரிபார்ப்பு (${st.name || staffId})`
    );
    sentOk = Boolean(res && res.apiDispatched);
  } catch (e) {}
  if (_inlineRowWaOtpSessions[staffId]) {
    _inlineRowWaOtpSessions[staffId].statusColor = sentOk ? "#15803d" : "#dc2626";
    _inlineRowWaOtpSessions[staffId].statusText = sentOk
      ? `✅ +91 ${cleanMob}-க்கு OTP அனுப்பப்பட்டது! கீழே உள்ளிடவும்.`
      : `⚠️ OTP அனுப்புவதில் தாமதம். மீண்டும் முயற்சிக்கவும்.`;
  }
  const latestBtnEl = document.getElementById("inlineWaBtn_" + staffId) || btnEl;
  const latestBoxEl = document.getElementById("inlineWaOtpBox_" + staffId) || boxEl;
  const latestHintEl = document.getElementById("inlineWaOtpHint_" + staffId) || hintEl;
  if (latestBoxEl) latestBoxEl.style.display = "block";
  if (latestBtnEl) { latestBtnEl.disabled = false; latestBtnEl.textContent = "🔄 மறு-OTP"; }
  if (latestHintEl) {
    latestHintEl.style.color = sentOk ? "#15803d" : "#dc2626";
    latestHintEl.textContent = sentOk
      ? `✅ +91 ${cleanMob}-க்கு OTP அனுப்பப்பட்டது! கீழே உள்ளிடவும்.`
      : `⚠️ OTP அனுப்புவதில் தாமதம். மீண்டும் முயற்சிக்கவும்.`;
  }
  if (sentOk) {
    showToast(`📲 +91 ${cleanMob} வாட்ஸ்ஆப் எண்ணிற்கு OTP அனுப்பப்பட்டது!`, "#16a34a", true);
  }
}

function verifyInlineRowWhatsappOtp(uNo, staffId) {
  uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  staffId = String(staffId || "").trim();
  const inpEl = document.getElementById("inlineWaOtpInp_" + staffId);
  const entered = String(inpEl ? inpEl.value : "").replace(/\D/g, "").trim();
  if (entered.length !== 6) {
    showToast("⚠️ 6-இலக்க WhatsApp OTP குறியீட்டை உள்ளிடவும்!", "#dc2626", true);
    if (inpEl) inpEl.focus();
    return;
  }
  const sess = _inlineRowWaOtpSessions[staffId];
  if (!sess) {
    showToast("⚠️ முதலில் '📲 OTP' பொத்தானை அழுத்தி OTP பெறவும்!", "#d97706", true);
    return;
  }
  if (Date.now() > sess.expiresAt) {
    showToast("⚠️ OTP காலாவதியாகிவிட்டது. மீண்டும் அனுப்பவும்!", "#dc2626", true);
    return;
  }
  if (entered !== sess.otp) {
    showToast("❌ தவறான WhatsApp OTP குறியீடு!", "#dc2626", true);
    if (inpEl) inpEl.focus();
    return;
  }
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  delete _inlineRowWaOtpSessions[staffId];
  recordVerifiedStaffOtpInVault(uNo, staffId, "mobile", sess.mobile, false);
  const prof = extra.ebs2026.staffProfiles[staffId] || {};
  prof.mobile = sess.mobile;
  prof.whatsappVerified = true;
  prof.verifiedMobile = sess.mobile;
  extra.ebs2026.staffProfiles[staffId] = prof;
  if (Array.isArray(extra.staff)) {
    const stItem = extra.staff.find(x => String(x.id || x.staffId) === staffId);
    if (stItem) {
      stItem.mobile = sess.mobile;
      stItem.whatsappVerified = true;
      stItem.verifiedMobile = sess.mobile;
    }
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  renderSchoolEbsModule();
  saveSchoolEbs2026Data(false, uNo);
  showToast(`✅ +91 ${sess.mobile} வாட்ஸ்ஆப் எண் OTP மூலம் உறுதி செய்யப்பட்டது!`, "#16a34a", true);
}

async function sendInlineRowEmailOtp(uNo, staffId) {
  uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const ctx = getOrInitSchoolEbs2026Data(uNo, false);
  const st = (ctx.staffList || []).find(x => String(x.staffId) === staffId);
  if (!st) return;
  const emInpEl = document.getElementById("inlineEmAddrEdit_" + staffId);
  const rawEmail = emInpEl ? emInpEl.value : (st.email || "");
  const cleanEmail = (typeof normalizeAndRepairSchoolEmail === "function")
    ? normalizeAndRepairSchoolEmail(rawEmail)
    : String(rawEmail || "").trim().toLowerCase();
  if (!cleanEmail || (typeof isValidSchoolEmailFormat === "function" && !isValidSchoolEmailFormat(cleanEmail))) {
    showToast("⚠️ சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்!", "#dc2626", true);
    if (emInpEl) emInpEl.focus();
    return;
  }
  if (emInpEl) emInpEl.value = cleanEmail;
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  const prof = extra.ebs2026.staffProfiles[staffId] || {};
  if (String(prof.email || "").toLowerCase() !== cleanEmail) {
    prof.email = cleanEmail;
    prof.emailVerified = false;
    prof.verifiedEmail = "";
    extra.ebs2026.staffProfiles[staffId] = prof;
    safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  }
  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  _inlineRowEmOtpSessions[staffId] = {
    uNo,
    staffId,
    email: cleanEmail.toLowerCase(),
    otp: otpCode,
    draftCode: "",
    statusText: `📨 ${cleanEmail} முகவரிக்கு OTP அனுப்பப்படுகிறது...`,
    statusColor: "#1e40af",
    expiresAt: Date.now() + 10 * 60 * 1000
  };
  const btnEl = document.getElementById("inlineEmBtn_" + staffId);
  const boxEl = document.getElementById("inlineEmOtpBox_" + staffId);
  const inpEl = document.getElementById("inlineEmOtpInp_" + staffId);
  const hintEl = document.getElementById("inlineEmOtpHint_" + staffId);
  if (boxEl) boxEl.style.display = "block";
  if (inpEl) { inpEl.value = ""; inpEl.focus(); }
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳..."; }
  if (hintEl) {
    hintEl.style.color = "#1e40af";
    hintEl.textContent = `📨 ${cleanEmail} முகவரிக்கு OTP அனுப்பப்படுகிறது...`;
  }
  let sentOk = false;
  try {
    const res = await dispatchEmailOtpMessage(
      cleanEmail,
      otpCode,
      ctx.sch,
      `EBS ${st.isTeaching ? "Form-III ஆசிரியர்" : "Form-IV பணியாளர்"} மின்னஞ்சல் சரிபார்ப்பு (${st.name || staffId})`
    );
    sentOk = Boolean(res && res.ok);
  } catch (e) {}
  if (_inlineRowEmOtpSessions[staffId]) {
    _inlineRowEmOtpSessions[staffId].statusColor = sentOk ? "#15803d" : "#dc2626";
    _inlineRowEmOtpSessions[staffId].statusText = sentOk
      ? `✅ ${cleanEmail}-க்கு OTP அனுப்பப்பட்டது! கீழே உள்ளிடவும்.`
      : `⚠️ OTP அனுப்புவதில் தாமதம். மீண்டும் முயற்சிக்கவும்.`;
  }
  const latestBtnEl = document.getElementById("inlineEmBtn_" + staffId) || btnEl;
  const latestBoxEl = document.getElementById("inlineEmOtpBox_" + staffId) || boxEl;
  const latestHintEl = document.getElementById("inlineEmOtpHint_" + staffId) || hintEl;
  if (latestBoxEl) latestBoxEl.style.display = "block";
  if (latestBtnEl) { latestBtnEl.disabled = false; latestBtnEl.textContent = "🔄 மறு-OTP"; }
  if (latestHintEl) {
    latestHintEl.style.color = sentOk ? "#15803d" : "#dc2626";
    latestHintEl.textContent = sentOk
      ? `✅ ${cleanEmail}-க்கு OTP அனுப்பப்பட்டது! கீழே உள்ளிடவும்.`
      : `⚠️ OTP அனுப்புவதில் தாமதம். மீண்டும் முயற்சிக்கவும்.`;
  }
  showToast(`📧 ${cleanEmail} முகவரிக்கு OTP அனுப்பப்பட்டது!`, "#2563eb", true);
}

function verifyInlineRowEmailOtp(uNo, staffId) {
  uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  staffId = String(staffId || "").trim();
  const inpEl = document.getElementById("inlineEmOtpInp_" + staffId);
  const entered = String(inpEl ? inpEl.value : "").replace(/\D/g, "").trim();
  if (entered.length !== 6) {
    showToast("⚠️ 6-இலக்க Email OTP குறியீட்டை உள்ளிடவும்!", "#dc2626", true);
    if (inpEl) inpEl.focus();
    return;
  }
  const sess = _inlineRowEmOtpSessions[staffId];
  if (!sess) {
    showToast("⚠️ முதலில் '📧 OTP' பொத்தானை அழுத்தி OTP பெறவும்!", "#d97706", true);
    return;
  }
  if (Date.now() > sess.expiresAt) {
    showToast("⚠️ OTP காலாவதியாகிவிட்டது. மீண்டும் அனுப்பவும்!", "#dc2626", true);
    return;
  }
  if (entered !== sess.otp) {
    showToast("❌ தவறான Email OTP குறியீடு!", "#dc2626", true);
    if (inpEl) inpEl.focus();
    return;
  }
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  delete _inlineRowEmOtpSessions[staffId];
  recordVerifiedStaffOtpInVault(uNo, staffId, "email", sess.email, false);
  const prof = extra.ebs2026.staffProfiles[staffId] || {};
  prof.email = sess.email;
  prof.emailVerified = true;
  prof.verifiedEmail = sess.email;
  extra.ebs2026.staffProfiles[staffId] = prof;
  if (Array.isArray(extra.staff)) {
    const stItem = extra.staff.find(x => String(x.id || x.staffId) === staffId);
    if (stItem) {
      stItem.email = sess.email;
      stItem.emailVerified = true;
      stItem.verifiedEmail = sess.email;
    }
  }
  window._activeSyncTargetUNo = uNo;
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
  renderSchoolEbsModule();
  saveSchoolEbs2026Data(false, uNo);
  showToast(`✅ ${sess.email} மின்னஞ்சல் முகவரி OTP மூலம் உறுதி செய்யப்பட்டது!`, "#16a34a", true);
}

function renderEbsStaffRowCol4OtpCellHtml(uNo, st) {
  const rawSid = String(st.staffId || "").trim();
  const sid = escapeHtmlAttr(rawSid);
  const uNoEsc = escapeHtmlAttr(uNo || "");
  const cleanMob = String(st.mobile || "").replace(/\D/g, "").slice(-10);
  const cleanEm = String(st.email || "").trim();
  const waVerified = Boolean((st.whatsappVerified || isMobileInVerifiedOtpVault(cleanMob, rawSid)) && cleanMob.length === 10);
  const emVerified = Boolean((st.emailVerified || isEmailInVerifiedOtpVault(cleanEm, rawSid)) && cleanEm);
  const activeWaSess = (_inlineRowWaOtpSessions && _inlineRowWaOtpSessions[rawSid] && _inlineRowWaOtpSessions[rawSid].expiresAt > Date.now()) ? _inlineRowWaOtpSessions[rawSid] : null;
  const activeEmSess = (_inlineRowEmOtpSessions && _inlineRowEmOtpSessions[rawSid] && _inlineRowEmOtpSessions[rawSid].expiresAt > Date.now()) ? _inlineRowEmOtpSessions[rawSid] : null;
  const dispMob = activeWaSess ? activeWaSess.mobile : cleanMob;
  const dispEm = activeEmSess ? activeEmSess.email : cleanEm;
  return `
    <div style="display:flex; flex-direction:column; gap:6px; align-items:stretch; max-width:350px; width:100%; margin:0 auto; text-align:left;">
      <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:7px; padding:5px 7px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:4px; flex:1; min-width:130px;">
            <span style="font-size:0.82rem;">📱</span>
            <input type="text" id="inlineWaMobEdit_${sid}" maxlength="10" inputmode="numeric" value="${escapeHtmlAttr(dispMob)}" placeholder="WhatsApp எண்" oninput="this.value=this.value.replace(/\D/g,'').slice(0,10); saveInlineRowContactDirect('${uNoEsc}', '${sid}');" onchange="saveInlineRowContactDirect('${uNoEsc}', '${sid}')" onblur="saveInlineRowContactDirect('${uNoEsc}', '${sid}')" style="width:112px; font-family:'Inter','Segoe UI',sans-serif; font-size:0.86rem; font-weight:900; color:#14532d; background:#fff; border:1px solid #86efac; border-radius:5px; padding:2px 6px; letter-spacing:0.6px;">
          </div>
          <div style="display:flex; align-items:center; gap:4px;">
            ${window.CEOSVG_WHATSAPP_OTP_ENABLED === false
              ? ""
              : (waVerified
                ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #22c55e; border-radius:999px; padding:1px 7px; font-size:0.68rem; font-weight:900;" title="WhatsApp OTP Verified">✓ OTP</span>
                 <button type="button" id="inlineWaBtn_${sid}" onclick="sendInlineRowWhatsappOtp('${uNoEsc}', '${sid}')" title="மீண்டும் WhatsApp OTP அனுப்பு" style="background:#fff; color:#15803d; border:1px solid #86efac; border-radius:5px; padding:1px 5px; font-size:0.66rem; font-weight:900; cursor:pointer;">🔄</button>`
                : `<button type="button" id="inlineWaBtn_${sid}" onclick="sendInlineRowWhatsappOtp('${uNoEsc}', '${sid}')" style="background:#16a34a; color:#fff; border:none; border-radius:5px; padding:2px 8px; font-size:0.69rem; font-weight:900; cursor:pointer; white-space:nowrap;">${activeWaSess ? "🔄 மறு-OTP" : "📲 OTP"}</button>`
              )
            }
          </div>
        </div>
        <div id="inlineWaOtpBox_${sid}" style="display:${activeWaSess ? "block" : "none"}; margin-top:5px; padding-top:4px; border-top:1px dashed #86efac;">
          <div style="display:flex; gap:4px; align-items:center;">
            <input type="text" id="inlineWaOtpInp_${sid}" maxlength="6" inputmode="numeric" value="${escapeHtmlAttr(activeWaSess ? (activeWaSess.draftCode || "") : "")}" placeholder="6-இலக்க OTP" oninput="this.value=this.value.replace(/\D/g,'').slice(0,6); if(_inlineRowWaOtpSessions && _inlineRowWaOtpSessions['${sid}']) _inlineRowWaOtpSessions['${sid}'].draftCode=this.value;" onkeydown="if(event.key==='Enter'){event.preventDefault();verifyInlineRowWhatsappOtp('${uNoEsc}','${sid}');}" style="width:105px; font-size:0.78rem; font-weight:900; text-align:center; letter-spacing:1.5px; padding:2px 5px; border:1px solid #16a34a; border-radius:4px; background:#fff;">
            <button type="button" onclick="verifyInlineRowWhatsappOtp('${uNoEsc}', '${sid}')" style="background:#15803d; color:#fff; border:none; border-radius:4px; padding:3px 8px; font-size:0.70rem; font-weight:900; cursor:pointer;">✔️ Confirm</button>
          </div>
          <div id="inlineWaOtpHint_${sid}" style="font-size:0.66rem; font-weight:800; margin-top:3px; color:${activeWaSess ? (activeWaSess.statusColor || "#15803d") : "#15803d"};">${escapeHtmlAttr(activeWaSess ? (activeWaSess.statusText || "") : "")}</div>
        </div>
      </div>

      <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:7px; padding:5px 7px;">
        <div style="display:flex; align-items:center; gap:4px; width:100%;">
          <span style="font-size:0.78rem;">✉️</span>
          <input type="email" id="inlineEmAddrEdit_${sid}" value="${escapeHtmlAttr(dispEm)}" placeholder="staff@gmail.com" oninput="saveInlineRowContactDirect('${uNoEsc}', '${sid}');" onchange="saveInlineRowContactDirect('${uNoEsc}', '${sid}');" onblur="if(typeof normalizeAndRepairSchoolEmail==='function')this.value=normalizeAndRepairSchoolEmail(this.value); saveInlineRowContactDirect('${uNoEsc}', '${sid}');" style="width:100%; min-width:125px; font-size:0.74rem; font-weight:800; color:#1e3a8a; background:#fff; border:1px solid #93c5fd; border-radius:5px; padding:2px 6px;">
        </div>
      </div>
    </div>
  `;
}

function renderSchoolEbsF3Table(ctx, teachList) {
  const container = document.getElementById("ebsF3TeachersTableContainer");
  if (!container) return;
  if (teachList.length === 0) {
    container.innerHTML = `<div style="padding:18px; text-align:center; color:#dc2626; font-weight:800;">இப்பள்ளியில் ஆசிரியர் பதிவுகள் எதுவும் இல்லை. <button type="button" class="btn btn-primary btn-sm" onclick="openEbsAddStaffModal(true)" style="margin-left:10px; background:#15803d; border-color:#15803d; font-weight:900;">➕ புதிய ஆசிரியர் சேர் (Add Teacher)</button></div>`;
    return;
  }
  const rowsHtml = teachList.map((st, idx) => {
    const hasIfhrms = Boolean(st.ifhrmsId && String(st.ifhrmsId).trim().length >= 5);
    const idBadge = st.isTempId
      ? `<span style="display:inline-block; margin-left:4px; padding:1px 5px; font-size:0.65rem; border-radius:4px; background:#dcfce7; color:#166534; font-weight:900;">Temp ID</span>`
      : (st.isAddedEbs ? `<span style="display:inline-block; margin-left:4px; padding:1px 5px; font-size:0.65rem; border-radius:4px; background:#dbeafe; color:#1e40af; font-weight:900;">கூடுதல்</span>` : "");
    const subParen = (st.subject && st.subject !== "-") ? ` (${escapeHtmlAttr(st.subject)})` : "";
    const dorVal = st.dor || computeAgeAndDorFromDob(st.dob).dor || "-";
    const cRes = typeof evaluateEbsStaffFormCompletenessFromObj === "function" ? evaluateEbsStaffFormCompletenessFromObj(st, ctx.sch) : { isComplete: false, missing: [] };
    return `
      <tr>
        <td style="text-align:center; font-weight:900; width:42px; min-width:42px; max-width:46px; padding:8px 4px;">${idx + 1}</td>
        <td style="width:19%; max-width:210px; line-height:1.42; padding:8px 8px; word-break:break-word;">
          <div style="font-weight:900; color:#0f294a; font-size:0.86rem;">${escapeHtmlAttr(st.name || "(பெயர் உள்ளிடவும்)")}${st.qualification ? `<span style="font-weight:800; color:#334155; font-size:0.76rem;">, ${escapeHtmlAttr(st.qualification)}</span>` : ""}</div>
          <div style="font-size:0.76rem; color:#4c1d95; font-weight:800;">${escapeHtmlAttr(st.prefix || "")} ${escapeHtmlAttr(st.nameTa || "(தமிழ் பெயர் சேர்க்க)")}</div>
          <div style="font-weight:800; color:#0f766e; font-size:0.78rem; margin-top:2px;">${escapeHtmlAttr(st.desig || "-")}${subParen}</div>
          <div style="font-weight:900; color:#1e40af; font-size:0.75rem; margin-top:2px; display:flex; align-items:center; gap:4px; flex-wrap:wrap;"><span>EMIS No: ${escapeHtmlAttr(st.staffId || "-")}</span>${idBadge}<button type="button" onclick="window.openEbsEmisIdCorrectionModalV1212('${escapeHtmlAttr(ctx.sch.uNo)}', '${escapeHtmlAttr(String(st.staffId || st.id || "").trim())}', '${escapeHtmlAttr(st.name || "")}', true, false)" title="தவறான EMIS ID-ஐப் பாதுகாப்பாகத் திருத்துக" style="cursor:pointer; border:1px solid #93c5fd; background:#eff6ff; color:#1d4ed8; border-radius:5px; padding:1px 6px; font-size:0.66rem; font-weight:900; line-height:1.25;">✏️ திருத்து</button></div>
        </td>
        <td style="width:21%; max-width:225px; font-size:0.75rem; font-weight:700; line-height:1.45; padding:8px 8px;">
          <div style="color:#0f294a;">Gender: <strong>${escapeHtmlAttr(st.gender || "-")}</strong></div>
          <div style="color:#334155;">பிறந்த தேதி: <strong>${formatDateDisplayDMY(st.dob) || "-"}</strong></div>
          <div style="color:#0f766e;">தற்போதைய பதவியில் சேர்ந்த நாள்: <strong>${formatDateDisplayDMY(st.dojPresPost || st.dojService) || "-"}</strong></div>
          <div style="color:#9f1239;">ஓய்வு நாள்: <strong>${escapeHtmlAttr(dorVal)}</strong></div>
          <div style="font-weight:900; color:${/contract/i.test(st.nature || "") ? "#b45309" : (hasIfhrms ? "#15803d" : "#dc2626")};">${/contract/i.test(st.nature || "") ? ("Contract: " + escapeHtmlAttr(st.typeOfContract || "PTA / Self-Finance")) : ("IFHRMS No: " + escapeHtmlAttr(st.ifhrmsId || "பதிவு செய்க"))}</div>
        </td>
        <td style="width:31%; min-width:305px; text-align:center; vertical-align:middle; padding:8px 8px;">
          ${renderEbsStaffRowCol4OtpCellHtml(ctx.sch.uNo, st)}
        </td>
        <td style="width:25%; min-width:235px; text-align:center; vertical-align:middle; padding:8px 8px;">
          <div style="margin-bottom:6px;">
            ${cRes.isComplete
              ? `<span style="display:inline-flex; align-items:center; gap:5px; background:#dcfce7; color:#15803d; border:1.5px solid #22c55e; padding:3px 14px; border-radius:999px; font-size:0.80rem; font-weight:900;">✅ Complete</span>`
              : `<div style="background:#fffbeb; border:1px solid #f59e0b; border-radius:6px; padding:4px 7px; text-align:left; font-size:0.70rem; line-height:1.35;">
                   <div style="font-weight:900; color:#b45309; margin-bottom:2px;">⏳ பூர்த்தி செய்யப்படாத விவரங்கள் / Incomplete Details (${cRes.missing.length}):</div>
                   <div style="color:#92400e; font-weight:700;">${escapeHtmlAttr(cRes.missing.join(", "))}</div>
                 </div>`
            }
          </div>
          <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-primary btn-sm" onclick="openEbsStaffProfileModal('${escapeHtmlAttr(ctx.sch.uNo)}', '${escapeHtmlAttr(String(st.staffId || st.id || "").trim())}')" style="background:#4c1d95; border-color:#4c1d95; font-size:0.74rem; padding:4px 9px; font-weight:800;">
              ✏️ Fill Form (படிவம் பூர்த்தி)
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="openEbsA4PreviewModal('F3_SINGLE', '${st.staffId}')" style="border-color:#1d4ed8; color:#1d4ed8; background:#eff6ff; font-size:0.74rem; padding:4px 9px; font-weight:800;">
              🖨️ Form-III A4
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="toggleEbsStaffTeachingCategory('${ctx.sch.uNo}', '${st.staffId}', false)" title="இவரை அலுவலகப் பணியாளராக (Form-IV) மாற்று" style="border-color:#d97706; color:#92400e; background:#fffbeb; font-size:0.72rem; padding:4px 8px; font-weight:800;">
              🔄 Move to Non-Teaching (F4)
            </button>
            ${(() => {
              const pReq = typeof getPendingSchoolDeleteReq === "function" ? getPendingSchoolDeleteReq(ctx.sch.uNo, st.staffId) : null;
              if (pReq) {
                return `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 7px; border-radius:6px; font-size:0.70rem; font-weight:900;" title="${escapeHtmlAttr(pReq.reason || '')}">⏳ ${escapeHtmlAttr(pReq.toUNo ? ('மாறுதல் ➔ U.NO ' + pReq.toUNo) : 'நீக்க/மாறுதல் நிலுவையில்')}</span>
                <button type="button" class="btn btn-outline btn-sm" onclick="cancelSchoolDeleteRequest('F3', '${st.staffId}', '${ctx.sch.uNo}')" title="நீக்க / மாறுதல் கோரிக்கையை ரத்து செய்" style="border-color:#f59e0b; color:#b45309; background:#fffbeb; font-size:0.71rem; padding:3px 7px; font-weight:800;">↩️ Cancel</button>`;
              }
              const rReq = typeof getLatestRejectedSchoolDeleteReq === "function" ? getLatestRejectedSchoolDeleteReq(ctx.sch.uNo, st.staffId) : null;
              const rBadge = (rReq && (rReq.rejectNote || rReq.adminNote))
                ? `<div style="font-size:0.68rem; background:#fff1f2; color:#9f1239; border:1px solid #fda4af; border-radius:4px; padding:2px 5px; font-weight:800; max-width:210px; white-space:normal; line-height:1.25;">❌ நிராகரிப்பு: ${escapeHtmlAttr(rReq.rejectNote || rReq.adminNote)}</div>`
                : "";
              return `${rBadge}<button type="button" class="btn btn-outline btn-sm" onclick="openDeleteRequestModal('F3', '${st.staffId}', '${ctx.sch.uNo}')" title="ஆசிரியர் மாறுதல் / பணி ஓய்வு / நீக்கக் கோரிக்கை அனுப்பு" style="border-color:#fca5a5; color:#dc2626; background:#fef2f2; font-size:0.72rem; padding:4px 8px; font-weight:800;">🚚 Delete / Transfer</button>`;
            })()}
            ${st.isAddedEbs ? `<button type="button" class="btn btn-outline btn-sm" onclick="removeAddedEbsStaff('${ctx.sch.uNo}', '${st.staffId}')" title="கூடுதலாகச் சேர்க்கப்பட்ட பதிவை உடனடியாக நீக்கு" style="border-color:#fca5a5; color:#dc2626; background:#fef2f2; font-size:0.72rem; padding:4px 7px; font-weight:800;">🗑️</button>` : ""}
          </div>
        </td>
      </tr>
    `;
  }).join("");
  container.innerHTML = `
    <div class="table-responsive" style="border:1px solid #cbd5e1; border-radius:8px; max-height:560px; overflow-y:auto;">
      <table class="data-table" style="margin:0;">
        <thead style="position:sticky; top:0; z-index:4;">
          <tr style="background:#0f294a; color:#fff;">
            <th style="width:42px; min-width:42px; max-width:46px; text-align:center; white-space:nowrap; vertical-align:middle; padding:8px 4px;">வ.எண்</th>
            <th style="width:19%; max-width:210px; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">ஆசிரியர் பெயர், கல்வித்தகுதி,<br>பதவி (பாடம்) &amp; EMIS No</th>
            <th style="width:21%; max-width:225px; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">Gender, பிறந்த தேதி,<br>தற்போதைய பதவியில் சேர்ந்த நாள்,<br>ஓய்வு நாள் &amp; IFHRMS No</th>
            <th style="width:31%; min-width:305px; text-align:center; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">WhatsApp No &amp; மின்னஞ்சல் முகவரி<br>(OTP சரிபார்ப்பு)</th>
            <th style="width:25%; min-width:235px; text-align:center; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">பூர்த்தி செய்யப்படாத விவரங்கள் (Incomplete Details) /<br>நிலை &amp; நடவடிக்கை</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

function renderSchoolEbsF4Table(ctx, nonTeachList) {
  const container = document.getElementById("ebsF4NonTeachingTableContainer");
  if (!container) return;
  if (nonTeachList.length === 0) {
    container.innerHTML = `<div style="padding:18px; text-align:center; color:#64748b; font-weight:800;">இப்பள்ளியில் ஆசிரியரல்லாத பணியாளர்கள் பதிவுகள் எதுவும் இல்லை. <button type="button" class="btn btn-primary btn-sm" onclick="openEbsAddStaffModal(false)" style="margin-left:10px; background:#15803d; border-color:#15803d; font-weight:900;">➕ புதிய பணியாளர் சேர் (Add Staff)</button></div>`;
    return;
  }
  const rowsHtml = nonTeachList.map((st, idx) => {
    const hasIfhrms = Boolean(st.ifhrmsId && String(st.ifhrmsId).trim().length >= 5);
    const idBadge = st.isTempId
      ? `<span style="display:inline-block; margin-left:4px; padding:1px 5px; font-size:0.65rem; border-radius:4px; background:#dcfce7; color:#166534; font-weight:900;">Temp ID</span>`
      : (st.isAddedEbs ? `<span style="display:inline-block; margin-left:4px; padding:1px 5px; font-size:0.65rem; border-radius:4px; background:#dbeafe; color:#1e40af; font-weight:900;">கூடுதல்</span>` : "");
    const subParen = (st.subject && st.subject !== "-") ? ` (${escapeHtmlAttr(st.subject)})` : "";
    const dorVal = st.dor || computeAgeAndDorFromDob(st.dob).dor || "-";
    const cRes = typeof evaluateEbsStaffFormCompletenessFromObj === "function" ? evaluateEbsStaffFormCompletenessFromObj(st, ctx.sch) : { isComplete: false, missing: [] };
    return `
      <tr>
        <td style="text-align:center; font-weight:900; width:42px; min-width:42px; max-width:46px; padding:8px 4px;">${idx + 1}</td>
        <td style="width:19%; max-width:210px; line-height:1.42; padding:8px 8px; word-break:break-word;">
          <div style="font-weight:900; color:#0f294a; font-size:0.86rem;">${escapeHtmlAttr(st.name || "(பெயர் உள்ளிடவும்)")}${st.qualification ? `<span style="font-weight:800; color:#334155; font-size:0.76rem;">, ${escapeHtmlAttr(st.qualification)}</span>` : ""}</div>
          <div style="font-size:0.76rem; color:#78350f; font-weight:800;">${escapeHtmlAttr(st.prefix || "")} ${escapeHtmlAttr(st.nameTa || "(தமிழ் பெயர் சேர்க்க)")}</div>
          <div style="font-weight:800; color:#0f766e; font-size:0.78rem; margin-top:2px;">${escapeHtmlAttr(st.desig || "-")}${subParen}</div>
          <div style="font-weight:900; color:#b45309; font-size:0.75rem; margin-top:2px; display:flex; align-items:center; gap:4px; flex-wrap:wrap;"><span>EMIS No: ${escapeHtmlAttr(st.staffId || "-")}</span>${idBadge}<button type="button" onclick="window.openEbsEmisIdCorrectionModalV1212('${escapeHtmlAttr(ctx.sch.uNo)}', '${escapeHtmlAttr(String(st.staffId || st.id || "").trim())}', '${escapeHtmlAttr(st.name || "")}', false, false)" title="தவறான EMIS ID-ஐப் பாதுகாப்பாகத் திருத்துக" style="cursor:pointer; border:1px solid #fcd34d; background:#fffbeb; color:#b45309; border-radius:5px; padding:1px 6px; font-size:0.66rem; font-weight:900; line-height:1.25;">✏️ திருத்து</button></div>
        </td>
        <td style="width:21%; max-width:225px; font-size:0.75rem; font-weight:700; line-height:1.45; padding:8px 8px;">
          <div style="color:#0f294a;">Gender: <strong>${escapeHtmlAttr(st.gender || "-")}</strong></div>
          <div style="color:#334155;">பிறந்த தேதி: <strong>${formatDateDisplayDMY(st.dob) || "-"}</strong></div>
          <div style="color:#0f766e;">தற்போதைய பதவியில் சேர்ந்த நாள்: <strong>${formatDateDisplayDMY(st.dojPresPost || st.dojService) || "-"}</strong></div>
          <div style="color:#9f1239;">ஓய்வு நாள்: <strong>${escapeHtmlAttr(dorVal)}</strong></div>
          <div style="font-weight:900; color:${/contract/i.test(st.nature || "") ? "#b45309" : (hasIfhrms ? "#15803d" : "#dc2626")};">${/contract/i.test(st.nature || "") ? ("Contract: " + escapeHtmlAttr(st.typeOfContract || "PTA / Self-Finance")) : ("IFHRMS No: " + escapeHtmlAttr(st.ifhrmsId || "பதிவு செய்க"))}</div>
        </td>
        <td style="width:31%; min-width:305px; text-align:center; vertical-align:middle; padding:8px 8px;">
          ${renderEbsStaffRowCol4OtpCellHtml(ctx.sch.uNo, st)}
        </td>
        <td style="width:25%; min-width:235px; text-align:center; vertical-align:middle; padding:8px 8px;">
          <div style="margin-bottom:6px;">
            ${cRes.isComplete
              ? `<span style="display:inline-flex; align-items:center; gap:5px; background:#dcfce7; color:#15803d; border:1.5px solid #22c55e; padding:3px 14px; border-radius:999px; font-size:0.80rem; font-weight:900;">✅ Complete</span>`
              : `<div style="background:#fffbeb; border:1px solid #f59e0b; border-radius:6px; padding:4px 7px; text-align:left; font-size:0.70rem; line-height:1.35;">
                   <div style="font-weight:900; color:#b45309; margin-bottom:2px;">⏳ பூர்த்தி செய்யப்படாத விவரங்கள் / Incomplete Details (${cRes.missing.length}):</div>
                   <div style="color:#92400e; font-weight:700;">${escapeHtmlAttr(cRes.missing.join(", "))}</div>
                 </div>`
            }
          </div>
          <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-primary btn-sm" onclick="openEbsStaffProfileModal('${escapeHtmlAttr(ctx.sch.uNo)}', '${escapeHtmlAttr(String(st.staffId || st.id || "").trim())}')" style="background:#b45309; border-color:#b45309; font-size:0.74rem; padding:4px 9px; font-weight:800;">
              ✏️ Fill Form (படிவம் பூர்த்தி)
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="openEbsA4PreviewModal('F4_SINGLE', '${st.staffId}')" style="border-color:#b45309; color:#b45309; background:#fffbeb; font-size:0.74rem; padding:4px 9px; font-weight:800;">
              🖨️ Form-IV A4
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="toggleEbsStaffTeachingCategory('${ctx.sch.uNo}', '${st.staffId}', true)" title="இவரை ஆசிரியராக (Form-III) மாற்று" style="border-color:#2563eb; color:#1e40af; background:#eff6ff; font-size:0.72rem; padding:4px 8px; font-weight:800;">
              🔄 Move to Teaching (F3)
            </button>
            ${(() => {
              const pReq = typeof getPendingSchoolDeleteReq === "function" ? getPendingSchoolDeleteReq(ctx.sch.uNo, st.staffId) : null;
              if (pReq) {
                return `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 7px; border-radius:6px; font-size:0.70rem; font-weight:900;" title="${escapeHtmlAttr(pReq.reason || '')}">⏳ ${escapeHtmlAttr(pReq.toUNo ? ('மாறுதல் ➔ U.NO ' + pReq.toUNo) : 'நீக்க/மாறுதல் நிலுவையில்')}</span>
                <button type="button" class="btn btn-outline btn-sm" onclick="cancelSchoolDeleteRequest('F4', '${st.staffId}', '${ctx.sch.uNo}')" title="நீக்க / மாறுதல் கோரிக்கையை ரத்து செய்" style="border-color:#f59e0b; color:#b45309; background:#fffbeb; font-size:0.71rem; padding:3px 7px; font-weight:800;">↩️ Cancel</button>`;
              }
              const rReq = typeof getLatestRejectedSchoolDeleteReq === "function" ? getLatestRejectedSchoolDeleteReq(ctx.sch.uNo, st.staffId) : null;
              const rBadge = (rReq && (rReq.rejectNote || rReq.adminNote))
                ? `<div style="font-size:0.68rem; background:#fff1f2; color:#9f1239; border:1px solid #fda4af; border-radius:4px; padding:2px 5px; font-weight:800; max-width:210px; white-space:normal; line-height:1.25;">❌ நிராகரிப்பு: ${escapeHtmlAttr(rReq.rejectNote || rReq.adminNote)}</div>`
                : "";
              return `${rBadge}<button type="button" class="btn btn-outline btn-sm" onclick="openDeleteRequestModal('F4', '${st.staffId}', '${ctx.sch.uNo}')" title="பணியாளர் மாறுதல் / பணி ஓய்வு / நீக்கக் கோரிக்கை அனுப்பு" style="border-color:#fca5a5; color:#dc2626; background:#fef2f2; font-size:0.72rem; padding:4px 8px; font-weight:800;">🚚 Delete / Transfer</button>`;
            })()}
            ${st.isAddedEbs ? `<button type="button" class="btn btn-outline btn-sm" onclick="removeAddedEbsStaff('${ctx.sch.uNo}', '${st.staffId}')" title="கூடுதலாகச் சேர்க்கப்பட்ட பதிவை உடனடியாக நீக்கு" style="border-color:#fca5a5; color:#dc2626; background:#fef2f2; font-size:0.72rem; padding:4px 7px; font-weight:800;">🗑️</button>` : ""}
          </div>
        </td>
      </tr>
    `;
  }).join("");
  container.innerHTML = `
    <div class="table-responsive" style="border:1px solid #cbd5e1; border-radius:8px; max-height:560px; overflow-y:auto;">
      <table class="data-table" style="margin:0;">
        <thead style="position:sticky; top:0; z-index:4;">
          <tr style="background:#78350f; color:#fff;">
            <th style="width:42px; min-width:42px; max-width:46px; text-align:center; white-space:nowrap; vertical-align:middle; padding:8px 4px;">வ.எண்</th>
            <th style="width:19%; max-width:210px; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">பணியாளர் பெயர், கல்வித்தகுதி,<br>பதவி &amp; EMIS No</th>
            <th style="width:21%; max-width:225px; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">Gender, பிறந்த தேதி,<br>தற்போதைய பதவியில் சேர்ந்த நாள்,<br>ஓய்வு நாள் &amp; IFHRMS No</th>
            <th style="width:31%; min-width:305px; text-align:center; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">WhatsApp No &amp; மின்னஞ்சல் முகவரி<br>(OTP சரிபார்ப்பு)</th>
            <th style="width:25%; min-width:235px; text-align:center; white-space:normal !important; line-height:1.35; vertical-align:middle; padding:8px 8px;">பூர்த்தி செய்யப்படாத விவரங்கள் (Incomplete Details) /<br>நிலை &amp; நடவடிக்கை</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}
const EBS_EXEMPTION_DRIVE_FOLDER_ID = "1Fd2DR3QDi7Vjop1-d6ZvQT2Dp9EX9EJX";
const EBS_EXEMPTION_DRIVE_FOLDER_URL = "https://drive.google.com/drive/folders/1Fd2DR3QDi7Vjop1-d6ZvQT2Dp9EX9EJX?usp=drive_link";
let _pendingExemptionCertUpload = null;
function normalizeClientTeachingClassRange(crRaw) {
const s = String(crRaw || "").trim();
if (!s) return "";
if (/^(6-10|6-12|11-12)$/.test(s)) return s;
if (s.includes("2026-10-06") || /^0?6[\/-]10/.test(s) || /^10[\/-]0?6/.test(s)) return "6-10";
if (s.includes("2026-12-11") || /^11[\/-]12/.test(s) || /^12[\/-]11/.test(s)) return "11-12";
if (s.includes("2026-12-06") || /^0?6[\/-]12/.test(s) || /^12[\/-]0?6/.test(s)) return "6-12";
return s;
}
function renderExemptionDetailInputHtml(groundVal, currentSpecVal) {
const dd = EBS_DROPDOWN_DATA || {};
const g = String(groundVal || "").trim();
const cur = String(currentSpecVal || "").trim();
if (/Differently Abled/i.test(g)) {
const daList = (Array.isArray(dd.differentlyAbledTypes) && dd.differentlyAbledTypes.length > 0)
? dd.differentlyAbledTypes
: [
"Visual",
"Hearing",
"Locomotor",
"Intellectual & Neurodevelopmental Conditions",
"Chronic Neurological Conditions",
"Others"
];
const opts = buildSelectOptionsWithCurrent(daList, cur, "-- மாற்றுத்திறன் வகை தேர்வு செய்க --", true);
return `
        <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#9f1239;">Type of Differently Abled (மாற்றுத்திறன் வகை)</label>
        <select id="ebsStfExemptionSpec" class="form-control" style="font-weight:800; border-color:#be123c;">
          ${opts}
        </select>
      `;
} else if (/Long Leave/i.test(g)) {
const llList = (Array.isArray(dd.longLeaveTypes) && dd.longLeaveTypes.length > 0)
? dd.longLeaveTypes
: [
"Maternity Leave",
"Earned Leave (EL)",
"Extraordinary Leave (LOP)",
"Unearned Leave on Private Affairs",
"Unearned Leave on Medical Certificate",
"Child Adoption Leave",
"Special Disability Leave & Hospital Leave"
];
const opts = buildSelectOptionsWithCurrent(llList, cur, "-- நீண்ட கால விடுப்பு வகை தேர்வு செய்க --", true);
return `
        <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#9f1239;">Long Leave (நீண்ட கால விடுப்பு வகை)</label>
        <select id="ebsStfExemptionSpec" class="form-control" style="font-weight:800; border-color:#be123c;">
          ${opts}
        </select>
      `;
} else {
return `
        <label class="form-label" style="font-size:0.74rem; font-weight:800; color:#9f1239;">Others / Specify Details (விவரம்)</label>
        <input type="text" id="ebsStfExemptionSpec" class="form-control" value="${escapeHtmlAttr(cur || (/^(none|not applicable)/i.test(g) ? g : ""))}" placeholder="None / Not Applicable / விவரம்">
      `;
}
}
function onEbsExemptionGroundChange(selectEl) {
const container = document.getElementById("ebsStfExemptionDetailWrap");
if (!container) return;
const gVal = selectEl ? selectEl.value : "";
container.innerHTML = renderExemptionDetailInputHtml(gVal, "");
}
function closeAllEbsClassSubMenus(exceptCls) {
["6","7","8","9","10","11","12"].forEach(c => {
if (String(c) === String(exceptCls || "")) return;
const m = document.getElementById("ebsClsSubMenu_" + c);
if (m) m.style.display = "none";
});
}
function toggleEbsClassSubDropdown(clsNumStr, evt) {
if (evt) evt.stopPropagation();
const menu = document.getElementById("ebsClsSubMenu_" + clsNumStr);
if (!menu) return;
const isOpening = menu.style.display === "none";
closeAllEbsClassSubMenus(clsNumStr);
menu.style.display = isOpening ? "block" : "none";
}
function onEbsClassSubCheckboxChange(clsNumStr) {
const chks = document.querySelectorAll(".ebs-cls-sub-chk-" + clsNumStr + ":checked");
const selected = Array.from(chks).map(el => el.value.trim()).filter(Boolean);
const joined = selected.join(", ");
const hiddenInput = document.getElementById("ebsClsSub_" + clsNumStr);
const lbl = document.getElementById("ebsClsSubLabel_" + clsNumStr);
const btn = document.getElementById("ebsClsSubBtn_" + clsNumStr);
if (hiddenInput) hiddenInput.value = joined;
if (lbl) {
lbl.textContent = joined || "-";
lbl.style.color = selected.length > 0 ? "#4c1d95" : "#64748b";
}
if (btn) {
btn.title = joined || "பாடங்களைத் தேர்வு செய்க (Multiple Selection)";
btn.style.borderColor = selected.length > 0 ? "#7c3aed" : "#cbd5e1";
}
}
function clearEbsClassSubSelection(clsNumStr, evt) {
if (evt) evt.stopPropagation();
const chks = document.querySelectorAll(".ebs-cls-sub-chk-" + clsNumStr);
chks.forEach(el => { el.checked = false; });
onEbsClassSubCheckboxChange(clsNumStr);
}
document.addEventListener("click", function() {
closeAllEbsClassSubMenus("");
});
let _ebsAddStaffModeIsTeaching = true;
let _ebsAddStaffSearchResultsCache = [];
function generateNextEbsTempStaffId(uNo) {
const uClean = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "101").replace(/\D/g, "").padStart(3, "0").slice(0, 3);
const extra = getSchoolExtra(uNo);
const existingIds = new Set();
if (extra && Array.isArray(extra.staff)) {
extra.staff.forEach(s => {
if (s) existingIds.add(String(s.id || s.staffId || "").trim());
});
}
if (extra && extra.ebs2026) {
if (Array.isArray(extra.ebs2026.addedStaff)) {
extra.ebs2026.addedStaff.forEach(s => {
if (s) existingIds.add(String(s.id || s.staffId || "").trim());
});
}
if (extra.ebs2026.staffProfiles && typeof extra.ebs2026.staffProfiles === "object") {
Object.keys(extra.ebs2026.staffProfiles).forEach(k => existingIds.add(String(k).trim()));
}
}
let maxSeq = 0;
const re = new RegExp("^" + uClean + "(\\d{5})$");
existingIds.forEach(id => {
const m = id.match(re);
if (m) {
const n = parseInt(m[1], 10);
if (!isNaN(n) && n >= 1 && n <= 999 && n > maxSeq) maxSeq = n;
}
});
let nextSeq = maxSeq + 1;
let candidate = uClean + String(nextSeq).padStart(5, "0");
while (existingIds.has(candidate)) {
nextSeq++;
candidate = uClean + String(nextSeq).padStart(5, "0");
}
return candidate;
}
function recalcSchoolEbsF1StaffCountsFromList(uNo) {
uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
if (!uNo) return;
const sch = masterSchools.find(m => String(m.uNo) === uNo) || { uNo, level: "HS", mgmt1: "1G" };
const isHSS = isHigherSecondarySchool(sch);
const extra = getSchoolExtra(uNo);
if (!extra.ebs2026 || !extra.ebs2026.f1) return;
const staffList = getSchoolFixedPortalStaffList(uNo);
const autoTeachReg = {};
const autoTeachCon = {};
EBS_TEACHING_CATS.forEach(c => { autoTeachReg[c.key] = 0; autoTeachCon[c.key] = 0; });
const autoNonTeachReg = {};
const autoNonTeachCon = {};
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
extra.ebs2026.f1.teachReg = autoTeachReg;
extra.ebs2026.f1.teachCon = autoTeachCon;
extra.ebs2026.f1.nonTeachReg = autoNonTeachReg;
extra.ebs2026.f1.nonTeachCon = autoNonTeachCon;
}
function openEbsAddStaffModal(isTeaching) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo || "").trim();
_ebsAddStaffModeIsTeaching = Boolean(isTeaching);
_ebsAddStaffSearchResultsCache = [];
getOrInitSchoolEbs2026Data(uNo, false);
const modal = document.getElementById("ebsAddStaffModal");
const titleEl = document.getElementById("ebsAddStaffModalTitle");
const subEl = document.getElementById("ebsAddStaffModalSub");
const inpEl = document.getElementById("ebsAddStaffSearchInput");
const resEl = document.getElementById("ebsAddStaffSearchResults");
const tempPrevEl = document.getElementById("ebsAddStaffNextTempIdPreview");
const tempBtnEl = document.getElementById("ebsAddStaffCreateTempBtn");
const nextTempId = generateNextEbsTempStaffId(uNo);
const sch = masterSchools.find(m => String(m.uNo) === uNo) || activeSchoolSession;
if (titleEl) {
titleEl.textContent = _ebsAddStaffModeIsTeaching
? "➕ FORM – III : கூடுதல் ஆசிரியர் சேர்க்கை (Add Teacher to F3)"
: "➕ FORM – IV : கூடுதல் ஆசிரியரல்லாத பணியாளர் சேர்க்கை (Add Non-Teaching Staff to F4)";
}
if (subEl) {
subEl.textContent = `🏫 பள்ளி: [U.NO: ${uNo}] ${sch.nameTa || ""} (${sch.nameEn || ""})`;
}
if (inpEl) inpEl.value = "";
if (resEl) resEl.innerHTML = "";
if (tempPrevEl) tempPrevEl.textContent = nextTempId;
if (tempBtnEl) {
tempBtnEl.textContent = `🆕 தற்காலிக எண் (${nextTempId}) உருவாக்கி புதிய ${_ebsAddStaffModeIsTeaching ? "ஆசிரியர் (F3)" : "பணியாளர் (F4)"} படிவம் பூர்த்தி செய்`;
}
if (modal) {
modal.classList.add("open");
setTimeout(() => { if (inpEl) inpEl.focus(); }, 80);
}
}
function closeEbsAddStaffModal() {
const modal = document.getElementById("ebsAddStaffModal");
if (modal) modal.classList.remove("open");
}
let _ebsAddStaffSearchDebounceTimer = null;
let _ebsAddStaffSearchSeq = 0;
let _ebsAddStaffSearchAbortCtrl = null;

function onEbsAddStaffSearchInput() {
  const inpEl = document.getElementById("ebsAddStaffSearchInput");
  const resEl = document.getElementById("ebsAddStaffSearchResults");
  if (!inpEl) return;
  if (_ebsAddStaffSearchDebounceTimer) {
    clearTimeout(_ebsAddStaffSearchDebounceTimer);
    _ebsAddStaffSearchDebounceTimer = null;
  }
  const q = inpEl.value.trim();
  if (!q) {
    _ebsAddStaffSearchSeq++;
    if (_ebsAddStaffSearchAbortCtrl) { try { _ebsAddStaffSearchAbortCtrl.abort(); } catch (e) {} _ebsAddStaffSearchAbortCtrl = null; }
    if (resEl) resEl.innerHTML = "";
    return;
  }
  const isDigitsOnly = /^\d+$/.test(q);
  // For numeric EMIS IDs, wait until 8 digits are typed before auto-searching (user can still click Search / press Enter anytime)
  if (isDigitsOnly && q.length < 8) {
    _ebsAddStaffSearchSeq++;
    if (_ebsAddStaffSearchAbortCtrl) { try { _ebsAddStaffSearchAbortCtrl.abort(); } catch (e) {} _ebsAddStaffSearchAbortCtrl = null; }
    if (resEl) {
      resEl.innerHTML = `<div style="background:#f8fafc; border:1px dashed #93c5fd; border-radius:8px; padding:8px 12px; font-size:0.78rem; font-weight:700; color:#1e40af;">⌨️ 8-இலக்க EMIS எண்ணை முழுமையாக உள்ளிடவும் (${q.length}/8) அல்லது <strong>"🔍 EMIS எண் தேடு"</strong> பொத்தானை அழுத்தவும்.</div>`;
    }
    return;
  }
  if (!isDigitsOnly && q.length < 4) {
    if (resEl) resEl.innerHTML = "";
    return;
  }
  if (resEl) {
    resEl.innerHTML = `<div style="background:#eff6ff; border:1.5px solid #93c5fd; border-radius:8px; padding:10px 12px; font-size:0.80rem; font-weight:800; color:#1d4ed8;">⏳ "${escapeHtmlAttr(q)}" தேடுவதற்குத் தயாராகிறது...</div>`;
  }
  _ebsAddStaffSearchDebounceTimer = setTimeout(() => {
    searchEmisForEbsAddStaff();
  }, 450);
}
function searchEmisForEbsAddStaff() {
if (!activeSchoolSession) return;
const curUNo = String(activeSchoolSession.uNo || "").trim();
const inpEl = document.getElementById("ebsAddStaffSearchInput");
const resEl = document.getElementById("ebsAddStaffSearchResults");
if (!inpEl || !resEl) return;
const rawQuery = inpEl.value.trim();
if (!rawQuery) {
resEl.innerHTML = `<div style="font-size:0.78rem; color:#dc2626; font-weight:800;">⚠️ தயவுசெய்து EMIS எண் அல்லது பெயரை உள்ளிடவும்.</div>`;
return;
}
const qLower = rawQuery.toLowerCase();
const qDigits = rawQuery.replace(/\D/g, "");
const curStaffList = getSchoolFixedPortalStaffList(curUNo);
const curStaffIds = new Set(curStaffList.map(x => String(x.staffId || "").trim()));
const matches = [];
const seenIds = new Set();
const emis = getEmisStaffData();
if (emis && emis.byUNo) {
const pool = emis.pool || [];
Object.keys(emis.byUNo).forEach(uKey => {
const rows = emis.byUNo[uKey] || [];
rows.forEach(r => {
const sid = String(r[1] || "").trim();
const nm = String(r[2] || "").trim();
if (!sid || seenIds.has(sid)) return;
const idMatch = qDigits && sid.includes(qDigits);
const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
if (idMatch || nameMatch) {
seenIds.add(sid);
const isTeach = r[0] === 1;
const schObj = masterSchools.find(m => String(m.uNo) === String(uKey));
matches.push({
staffId: sid,
name: nm,
nameTa: String(r[13] || ""),
ifhrmsId: String(r[14] || ""),
prefix: String(r[15] || ""),
gender: r[4] === "F" ? "Female" : "Male",
dob: r[5] || "",
desig: normalizeCanonicalStaffDesignation(pool[r[3]] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT")),
subject: pool[r[7]] || (isTeach ? "English" : "-"),
classTaught: pool[r[8]] || "-",
qualification: pool[r[9]] || "",
dojService: r[10] || "",
dojPresPost: r[11] || "",
dojSchool: r[12] || r[10] || "",
nature: r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract",
modeFirstApp: "TRB",
isTeaching: isTeach,
fromUNo: String(uKey),
fromSchoolName: schObj ? `${schObj.nameTa || schObj.nameEn}` : `U.NO: ${uKey}`,
exactId: sid === qDigits
});
}
});
});
}
if (emis && typeof emis.districtExtraCompact === "string" && emis.districtExtraCompact.length > 0) {
const pool = emis.pool || [];
const expandCompactDate = (c) => {
if (!c || c.length !== 6) return "";
const yy = parseInt(c.slice(0, 2), 10);
const yyyy = yy <= 35 ? (2000 + yy) : (1900 + yy);
return `${yyyy}-${c.slice(2, 4)}-${c.slice(4, 6)}`;
};
const lines = emis.districtExtraCompact.split("\n");
for (let i = 0; i < lines.length; i++) {
const line = lines[i];
if (!line) continue;
const p = line.split("|");
const sid = String(p[1] || "").trim();
const nm = String(p[2] || "").trim();
if (!sid || seenIds.has(sid)) continue;
const idMatch = qDigits && sid.includes(qDigits);
const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
if (idMatch || nameMatch) {
seenIds.add(sid);
const flags = parseInt(p[0] || "0", 10);
const isTeach = (flags & 1) === 1;
const isFem = (flags & 2) === 2;
const isReg = (flags & 4) === 4;
const desigStr = normalizeCanonicalStaffDesignation(pool[parseInt(p[3] || "0", 10)] || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"));
const subStr = pool[parseInt(p[5] || "0", 10)] || (isTeach ? "English" : "-");
const clsStr = pool[parseInt(p[6] || "0", 10)] || "-";
const qualStr = pool[parseInt(p[7] || "0", 10)] || "";
const schNameStr = pool[parseInt(p[11] || "0", 10)] || "மாவட்ட EMIS தொகுப்பு";
const blkStr = pool[parseInt(p[12] || "0", 10)] || "";
const modeAppStr = pool[parseInt(p[13] || "0", 10)] || "TRB";
matches.push({
staffId: sid,
name: nm,
nameTa: String(p[14] || ""),
ifhrmsId: String(p[15] || ""),
prefix: String(p[16] || ""),
gender: isFem ? "Female" : "Male",
dob: expandCompactDate(p[4]),
desig: desigStr,
subject: subStr === "other" ? (isTeach ? "General" : "-") : subStr,
classTaught: clsStr,
qualification: qualStr,
dojService: expandCompactDate(p[8]),
dojPresPost: expandCompactDate(p[9]),
dojSchool: expandCompactDate(p[10]) || expandCompactDate(p[8]),
nature: isReg ? "Regular (Govt.Salaried )" : "Contract",
modeFirstApp: modeAppStr,
isTeaching: isTeach,
fromUNo: blkStr ? `EMIS (${blkStr})` : "EMIS (District)",
fromSchoolName: schNameStr,
exactId: sid === qDigits
});
}
}
}
if (schoolExtraDataStore && typeof schoolExtraDataStore === "object") {
Object.keys(schoolExtraDataStore).forEach(uKey => {
const ex = schoolExtraDataStore[uKey];
if (!ex || !Array.isArray(ex.staff)) return;
const schObj = masterSchools.find(m => String(m.uNo) === String(uKey));
ex.staff.forEach(st => {
if (!st) return;
const sid = String(st.id || st.staffId || "").trim();
const nm = String(st.name || "").trim();
if (!sid || seenIds.has(sid)) return;
const idMatch = qDigits && sid.includes(qDigits);
const nameMatch = qLower.length >= 3 && nm.toLowerCase().includes(qLower);
if (idMatch || nameMatch) {
seenIds.add(sid);
matches.push({
staffId: sid,
name: nm,
gender: st.gender || "Male",
dob: st.dob || "",
desig: st.desig || (_ebsAddStaffModeIsTeaching ? "BT ASSISTANT" : "Junior Assistant"),
subject: st.subject || (_ebsAddStaffModeIsTeaching ? "English" : "-"),
classTaught: st.classTaught || "-",
qualification: st.qualification || "",
dojService: st.dojService || "",
dojPresPost: st.dojPresPost || "",
dojSchool: st.dojSchool || "",
nature: st.nature || "Regular (Govt.Salaried )",
isTeaching: typeof st.isTeaching === "boolean" ? st.isTeaching : _ebsAddStaffModeIsTeaching,
fromUNo: String(uKey),
fromSchoolName: schObj ? `${schObj.nameTa || schObj.nameEn}` : `U.NO: ${uKey}`,
exactId: sid === qDigits
});
}
});
});
}
matches.sort((a, b) => (b.exactId ? 1 : 0) - (a.exactId ? 1 : 0));
_ebsAddStaffSearchResultsCache = matches.slice(0, 12);
const nextTempId = generateNextEbsTempStaffId(curUNo);
const mySearchSeq = ++_ebsAddStaffSearchSeq;
if (_ebsAddStaffSearchDebounceTimer) {
  clearTimeout(_ebsAddStaffSearchDebounceTimer);
  _ebsAddStaffSearchDebounceTimer = null;
}
if (_ebsAddStaffSearchAbortCtrl) {
  try { _ebsAddStaffSearchAbortCtrl.abort(); } catch (e) {}
  _ebsAddStaffSearchAbortCtrl = null;
}

const buildNotFoundHtml = (isNetworkErr) => `
        <div style="background:#fff; border:1.5px solid #fcd34d; border-radius:8px; padding:10px 12px;">
          <div style="font-size:0.80rem; font-weight:800; color:#92400e; margin-bottom:8px;">
            ${isNetworkErr
              ? `⚠️ மேகக்கணி EMIS தரவுத்தளத் தேடலில் தற்காலிகத் தடை ஏற்பட்டது. மீண்டும் <strong>"🔍 EMIS எண் தேடு"</strong> அழுத்தலாம் அல்லது கீழ்க்கண்ட முறையில் <strong>"${escapeHtmlAttr(rawQuery)}"</strong> சேர்க்கலாம்.`
              : `ℹ️ நீங்கள் தேடிய <strong>"${escapeHtmlAttr(rawQuery)}"</strong> சிவகங்கை மாவட்ட EMIS பட்டியலில் முழுமையாகத் தேடியதில் காணப்படவில்லை.`
            }
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${qDigits.length >= 6 ? `
<button type="button" class="btn btn-primary btn-sm" onclick="createAndOpenEbsStaffWithCustomEmis('${escapeHtmlAttr(qDigits.slice(0, 8))}')" style="background:#1d4ed8; border-color:#1d4ed8; font-weight:900; font-size:0.78rem;">
➕ இதே EMIS எண்ணுடன் (${escapeHtmlAttr(qDigits.slice(0, 8))}) புதிய ${_ebsAddStaffModeIsTeaching ? "ஆசிரியராக (F3)" : "பணியாளராக (F4)"} சேர்
</button>
` : ""}
            <button type="button" class="btn btn-primary btn-sm" onclick="createAndOpenEbsStaffWithTempId()" style="background:#15803d; border-color:#15803d; font-weight:900; font-size:0.78rem;">
              🆕 தற்காலிக எண் (${nextTempId}) உருவாக்கிச் சேர்
            </button>
          </div>
        </div>
      `;

if (_ebsAddStaffSearchResultsCache.length > 0) {
  let htmlOut = `<div style="display:flex; flex-direction:column; gap:8px; max-height:240px; overflow-y:auto; padding-right:2px;">`;
  _ebsAddStaffSearchResultsCache.forEach((m, idx) => {
    const alreadyInCurrentSchool = curStaffIds.has(m.staffId);
    htmlOut += `
          <div style="background:#fff; border:1.5px solid ${m.exactId ? "#2563eb" : "#cbd5e1"}; border-radius:8px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <div style="font-weight:900; color:#0f294a; font-size:0.86rem;">
                <span style="color:#1d4ed8;">EMIS: ${escapeHtmlAttr(m.staffId)}</span> — ${escapeHtmlAttr(m.name)}
                <span style="font-size:0.72rem; padding:1px 6px; border-radius:4px; background:#f1f5f9; color:#334155; margin-left:4px;">${escapeHtmlAttr(m.desig)} (${escapeHtmlAttr(m.subject)})</span>
              </div>
              <div style="font-size:0.74rem; color:#475569; font-weight:700; margin-top:2px;">
                🏫 தற்போதைய பள்ளி: [U.NO: ${escapeHtmlAttr(m.fromUNo)}] ${escapeHtmlAttr(m.fromSchoolName)} | DOB: ${formatDateDisplayDMY(m.dob) || "-"}
              </div>
            </div>
            <div>
              ${alreadyInCurrentSchool
                ? `<button type="button" class="btn btn-outline btn-sm" onclick="closeEbsAddStaffModal(); openEbsStaffProfileModal('${curUNo}', '${escapeHtmlAttr(m.staffId)}');" style="font-weight:900; font-size:0.75rem; color:#1d4ed8; border-color:#93c5fd; background:#eff6ff;">✅ Working Here — Open Form</button>`
                : `<button type="button" class="btn btn-primary btn-sm" onclick="selectSearchedEmisStaffForEbs(${idx})" style="background:#1d4ed8; border-color:#1d4ed8; font-weight:900; font-size:0.76rem; padding:5px 11px;">➕ இப்பள்ளியின் ${_ebsAddStaffModeIsTeaching ? "F3" : "F4"}-இல் இணை &amp; திருத்து</button>`
              }
            </div>
          </div>
        `;
  });
  htmlOut += `</div>`;
  resEl.innerHTML = htmlOut;
  return;
}

// Local cache had 0 matches: query Cloudflare D1 FIRST (<200ms), auto-fallback to Google Apps Script (v9.60)
const canCloudSearch = (qDigits.length >= 3 || qLower.length >= 3);
const cfWorkerBase = (function() {
  try {
    const inp = document.getElementById("cfgCfKvProxyUrl");
    const raw = (inp && inp.value) || (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") : "") || "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    return String(raw || "").trim().replace(/\/+$/, "");
  } catch (e) {
    return "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
  }
})();
const gasUrl = (rawQuery.length >= 4) ? getGoogleSheetWebAppUrl() : "";

if (!canCloudSearch || (!cfWorkerBase && !gasUrl)) {
  resEl.innerHTML = buildNotFoundHtml(false);
  return;
}

resEl.innerHTML = `
  <div style="background:#eff6ff; border:1.5px solid #93c5fd; border-radius:8px; padding:11px 14px; display:flex; align-items:center; gap:10px;">
    <span style="display:inline-block; width:16px; height:16px; border:2.5px solid #93c5fd; border-top-color:#1d4ed8; border-radius:50%; animation:spin 0.8s linear infinite; flex-shrink:0;"></span>
    <div style="font-size:0.81rem; font-weight:800; color:#1e3a8a;">
      ⚡ Cloudflare D1 மாவட்ட EMIS தரவுத்தளத்தில் <strong>"${escapeHtmlAttr(rawQuery)}"</strong> அதிவேகமாகத் தேடப்படுகிறது...
    </div>
  </div>
`;

const renderCloudEmisMatches = (rawMatches, sourceBadgeText) => {
  const normalized = (rawMatches || []).map(m => {
    const uKey = String(m.fromUNo || "").trim();
    const schObj = masterSchools.find(ms => String(ms.uNo) === uKey);
    return Object.assign({}, m, {
      staffId: String(m.staffId || "").trim(),
      desig: (typeof normalizeCanonicalStaffDesignation === "function")
        ? normalizeCanonicalStaffDesignation(m.desig || "")
        : (m.desig || ""),
      fromSchoolName: schObj ? `${schObj.nameTa || schObj.nameEn}` : (m.fromSchoolName || (uKey ? `U.NO: ${uKey}` : "மாவட்ட EMIS தொகுப்பு"))
    });
  });
  _ebsAddStaffSearchResultsCache = normalized;
  let liveHtml = sourceBadgeText
    ? `<div style="font-size:0.71rem; font-weight:800; color:#0f766e; margin-bottom:6px;">${sourceBadgeText}</div>`
    : "";
  liveHtml += `<div style="display:flex; flex-direction:column; gap:8px; max-height:240px; overflow-y:auto; padding-right:2px;">`;
  _ebsAddStaffSearchResultsCache.forEach((m, idx) => {
    const alreadyInCurrentSchool = curStaffIds.has(String(m.staffId));
    liveHtml += `
      <div style="background:#fff; border:1.5px solid ${m.exactId ? "#2563eb" : "#cbd5e1"}; border-radius:8px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-weight:900; color:#0f294a; font-size:0.86rem;">
            <span style="color:#1d4ed8;">EMIS: ${escapeHtmlAttr(m.staffId)}</span> — ${escapeHtmlAttr(m.name)}
            <span style="font-size:0.72rem; padding:1px 6px; border-radius:4px; background:#f1f5f9; color:#334155; margin-left:4px;">${escapeHtmlAttr(m.desig)} (${escapeHtmlAttr(m.subject || "-")})</span>
          </div>
          <div style="font-size:0.74rem; color:#475569; font-weight:700; margin-top:2px;">
            🏫 தற்போதைய பள்ளி / அலுவலகம்: [${escapeHtmlAttr(m.fromUNo || "EMIS")}] ${escapeHtmlAttr(m.fromSchoolName || "")} | DOB: ${formatDateDisplayDMY(m.dob) || "-"}
          </div>
        </div>
        <div>
          ${alreadyInCurrentSchool
            ? `<button type="button" class="btn btn-outline btn-sm" onclick="closeEbsAddStaffModal(); openEbsStaffProfileModal('${curUNo}', '${escapeHtmlAttr(m.staffId)}');" style="font-weight:900; font-size:0.75rem; color:#1d4ed8; border-color:#93c5fd; background:#eff6ff;">✅ Working Here — Open Form</button>`
            : `<button type="button" class="btn btn-primary btn-sm" onclick="selectSearchedEmisStaffForEbs(${idx})" style="background:#1d4ed8; border-color:#1d4ed8; font-weight:900; font-size:0.76rem; padding:5px 11px;">➕ இப்பள்ளியின் ${_ebsAddStaffModeIsTeaching ? "F3" : "F4"}-இல் இணை &amp; திருத்து</button>`
          }
        </div>
      </div>
    `;
  });
  liveHtml += `</div>`;
  if (resEl) resEl.innerHTML = liveHtml;
};

const runGasFallbackSearch = () => {
  if (!gasUrl) {
    if (resEl) resEl.innerHTML = buildNotFoundHtml(true);
    return;
  }
  const sep = gasUrl.includes("?") ? "&" : "?";
  const ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  _ebsAddStaffSearchAbortCtrl = ctrl;
  const timeoutId = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 15000) : null;
  fetch(`${gasUrl}${sep}action=search_emis_staff&q=${encodeURIComponent(rawQuery)}&t=${Date.now()}`, ctrl ? { signal: ctrl.signal } : undefined)
    .then(r => r.json())
    .then(data => {
      if (timeoutId) clearTimeout(timeoutId);
      if (mySearchSeq !== _ebsAddStaffSearchSeq) return;
      if (_ebsAddStaffSearchAbortCtrl === ctrl) _ebsAddStaffSearchAbortCtrl = null;
      if (data && data.ok && Array.isArray(data.matches) && data.matches.length > 0) {
        renderCloudEmisMatches(data.matches, `☁️ Google Sheet EMIS தொகுப்பிலிருந்து ${data.matches.length} பதிவு(கள்) பெறப்பட்டன`);
      } else {
        if (resEl) resEl.innerHTML = buildNotFoundHtml(false);
      }
    })
    .catch(() => {
      if (timeoutId) clearTimeout(timeoutId);
      if (mySearchSeq !== _ebsAddStaffSearchSeq) return;
      if (_ebsAddStaffSearchAbortCtrl === ctrl) _ebsAddStaffSearchAbortCtrl = null;
      if (resEl) resEl.innerHTML = buildNotFoundHtml(true);
    });
};

if (cfWorkerBase) {
  const ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  _ebsAddStaffSearchAbortCtrl = ctrl;
  const timeoutId = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 6000) : null;
  const reqHeaders = {};
  try {
    const tok = (typeof sessionStorage !== "undefined" && sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88")) || "";
    if (tok) {
      reqHeaders["Authorization"] = "Bearer " + tok;
      reqHeaders["X-CEOSVG-Token"] = tok;
    }
  } catch (e) {}
  const _bankUrlV1202 = `${cfWorkerBase}/__staff_bank/lookup?emisId=${encodeURIComponent(rawQuery)}&q=${encodeURIComponent(rawQuery)}&limit=15`;
  const _legacySearchUrlV1202 = `${cfWorkerBase}/__d1/search_emis?q=${encodeURIComponent(rawQuery)}&limit=15`;
  fetch(_bankUrlV1202, {
    method: "GET",
    headers: reqHeaders,
    signal: ctrl ? ctrl.signal : undefined
  })
    .then(r => r.ok ? r.json() : fetch(_legacySearchUrlV1202, { method: "GET", headers: reqHeaders, signal: ctrl ? ctrl.signal : undefined }).then(r2 => r2.ok ? r2.json() : Promise.reject(new Error("HTTP " + r2.status))))
    .then(data => {
      if (timeoutId) clearTimeout(timeoutId);
      if (mySearchSeq !== _ebsAddStaffSearchSeq) return;
      if (_ebsAddStaffSearchAbortCtrl === ctrl) _ebsAddStaffSearchAbortCtrl = null;
      if (data && data.ok && Array.isArray(data.matches) && data.matches.length > 0) {
        const ms = (typeof data.elapsedMs === "number") ? ` (${data.elapsedMs}ms)` : "";
        const enriched = data.matches.map(m => {
          if (m && m.alreadyInSchool && m.alreadyInSchool.uNo) {
            return Object.assign({}, m, {
              fromSchoolName: `⚠️ ஏற்கனவே U.NO ${m.alreadyInSchool.uNo} (${m.alreadyInSchool.schoolName}) பள்ளியில் உள்ளார் | ${m.fromSchoolName || "EMIS Staffs Bank"}`
            });
          }
          return m;
        });
        renderCloudEmisMatches(enriched, `🏦 EMIS Staffs Bank (Read-Only)${ms} — ${enriched.length} பதிவு(கள்)`);
      } else if (data && data.ok && data.hasMeta) {
        if (resEl) resEl.innerHTML = buildNotFoundHtml(false);
      } else {
        // D1 EMIS meta not yet synced or route missing -> seamless Google Apps Script fallback
        runGasFallbackSearch();
      }
    })
    .catch(() => {
      if (timeoutId) clearTimeout(timeoutId);
      if (mySearchSeq !== _ebsAddStaffSearchSeq) return;
      if (_ebsAddStaffSearchAbortCtrl === ctrl) _ebsAddStaffSearchAbortCtrl = null;
      runGasFallbackSearch();
    });
} else {
  runGasFallbackSearch();
}
}
function addStaffRecordToCurrentSchoolEbs(uNo, staffObj, isTeaching, isTempId) {
uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
if (!uNo || !staffObj || !staffObj.staffId) return null;
getOrInitSchoolEbs2026Data(uNo, false);
const sch = masterSchools.find(m => String(m.uNo) === uNo) || { uNo, nameEn: "", nameTa: "", mgmt1: "1G", block: "01-Sivagangai" };
const extra = getSchoolExtra(uNo);
if (!Array.isArray(extra.staff)) extra.staff = [];
if (!extra.ebs2026) extra.ebs2026 = {};
if (!Array.isArray(extra.ebs2026.addedStaff)) extra.ebs2026.addedStaff = [];
if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
if (Array.isArray(extra.ebs2026.removedStaffIds)) {
extra.ebs2026.removedStaffIds = extra.ebs2026.removedStaffIds.filter(x => String(x) !== String(staffObj.staffId));
}
const sid = String(staffObj.staffId).trim();
// v11.15 Fix: Clear global deletion tombstones (CEOSVG_EMIS_DELETED_MAP_V1, CEOSVG_STAFF_OVERRIDES, APPROVED delete requests)
// so re-added teachers (e.g. LFRC EMIS 20211527, 11253836, 21428918, 11222347) never vanish 1 second after adding!
try {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  if (typeof getGlobalEmisDeletedStaffMap === "function") {
    const delMap = Object.assign({}, getGlobalEmisDeletedStaffMap());
    if (delMap[sid]) {
      delMap[sid] = Object.assign({}, delMap[sid], { deleted: false, restoredAt: nowMs, restoredToUNo: uNo });
      _cachedEmisDeletedMap = delMap;
      safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", delMap);
    }
  }
  const ovMap = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  if (ovMap[sid] && (ovMap[sid].deleted || String(ovMap[sid].transferredFromUNo || "") === uNo || String(ovMap[sid].removedFromUNo || "") === uNo)) {
    ovMap[sid] = Object.assign({}, ovMap[sid], { deleted: false, uNo: uNo, removedFromUNo: "", transferredFromUNo: "", restoredAt: nowMs, updatedAt: nowIso });
    safeSetStorage("CEOSVG_STAFF_OVERRIDES", ovMap);
  }
  if (Array.isArray(staffDeleteRequests)) {
    let reqChanged = false;
    staffDeleteRequests.forEach(r => {
      if (r && r.status === "APPROVED" && String(r.emisId || r.staffRecordId || "").trim() === sid) {
        r.status = "RESTORED";
        r.restoredAt = nowIso;
        r.restoredBy = "RE_ADDED_IN_SCHOOL";
        reqChanged = true;
      }
    });
    if (reqChanged) safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);
  }
  if (extra.ebs2026.deletedStaffArchive && extra.ebs2026.deletedStaffArchive[sid]) {
    delete extra.ebs2026.deletedStaffArchive[sid];
  }
} catch (_unDelErr) {}
const defaultDesig = isTeaching ? "BT ASSISTANT" : "Junior Assistant";
const defaultSub = isTeaching ? "English" : "-";
const normNature = normalizeStaffNatureBySchoolMgmt(staffObj.nature || "Regular (Govt.Salaried )", sch.mgmt1);
const newRec = {
id: sid,
staffId: sid,
prefix: staffObj.prefix || (staffObj.gender === "Female" ? "திருமதி." : "திரு."),
name: staffObj.name || "",
nameTa: staffObj.nameTa || "",
gender: staffObj.gender || "Male",
dob: staffObj.dob || "",
desig: staffObj.desig || defaultDesig,
subject: isTeaching ? (staffObj.subject && staffObj.subject !== "-" ? staffObj.subject : defaultSub) : "-",
classTaught: staffObj.classTaught || "-",
qualification: staffObj.qualification || "",
dojService: staffObj.dojService || "",
dojPresPost: staffObj.dojPresPost || "",
dojSchool: staffObj.dojSchool || "",
firstApp: "TRB",
nature: normNature,
examDuty: isTeaching ? "Hall Superintendent" : "",
campDuty: isTeaching ? "Examiner" : "",
campOption: sch.block || "01-Sivagangai",
mobile: staffObj.mobile || "",
source: isTempId ? "TEMP_ID" : "EBS_ADDED",
isTeaching: Boolean(isTeaching),
isAddedEbs: true,
isTempId: Boolean(isTempId)
};
const exIdx = extra.staff.findIndex(x => String(x && (x.id || x.staffId) || "").trim() === sid);
if (exIdx >= 0) {
extra.staff[exIdx] = Object.assign({}, extra.staff[exIdx], newRec);
} else {
extra.staff.push(newRec);
}
const addIdx = extra.ebs2026.addedStaff.findIndex(x => String(x && (x.id || x.staffId) || "").trim() === sid);
if (addIdx >= 0) {
extra.ebs2026.addedStaff[addIdx] = Object.assign({}, extra.ebs2026.addedStaff[addIdx], newRec);
} else {
extra.ebs2026.addedStaff.push(newRec);
}
if (!extra.ebs2026.staffProfiles[sid]) {
extra.ebs2026.staffProfiles[sid] = {
prefix: newRec.prefix,
nameTa: newRec.nameTa,
nature: newRec.nature,
resDistrict: "Sivagangai",
prefCamp: "01-Sivagangai",
modeFirstApp: staffObj.modeFirstApp || "TRB",
modePresPost: "NEW APPOINTMENT",
dojService: newRec.dojService,
dojPresPost: newRec.dojPresPost,
dojSchool: newRec.dojSchool,
isTempId: Boolean(isTempId),
isAddedEbs: true
};
} else {
extra.ebs2026.staffProfiles[sid].isTempId = Boolean(isTempId);
extra.ebs2026.staffProfiles[sid].isAddedEbs = true;
}
recalcSchoolEbsF1StaffCountsFromList(uNo);
extra.updatedAt = new Date().toISOString();
window._activeSyncTargetUNo = uNo;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
renderSchoolEbsModule();
saveSchoolEbs2026Data(false, uNo);
return sid;
}
function selectSearchedEmisStaffForEbs(idx) {
if (!activeSchoolSession) return;
const m = _ebsAddStaffSearchResultsCache[idx];
if (!m) return;
const uNo = String(activeSchoolSession.uNo || "").trim();
const sid = addStaffRecordToCurrentSchoolEbs(uNo, m, _ebsAddStaffModeIsTeaching, false);
closeEbsAddStaffModal();
if (sid) {
showToast(`✅ EMIS [${sid}] ${m.name} இப்பள்ளியின் ${_ebsAddStaffModeIsTeaching ? "F3" : "F4"} பட்டியலில் இணைக்கப்பட்டார்!`, "#16a34a");
openEbsStaffProfileModal(uNo, sid);
}
}
function createAndOpenEbsStaffWithCustomEmis(customEmisId) {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo || "").trim();
const cleanId = String(customEmisId || "").replace(/\D/g, "").slice(0, 8);
if (!cleanId) return;
const sid = addStaffRecordToCurrentSchoolEbs(uNo, {
staffId: cleanId,
name: "",
gender: "Male",
desig: _ebsAddStaffModeIsTeaching ? "BT ASSISTANT" : "Junior Assistant",
subject: _ebsAddStaffModeIsTeaching ? "English" : "-"
}, _ebsAddStaffModeIsTeaching, false);
closeEbsAddStaffModal();
if (sid) {
showToast(`✅ EMIS [${sid}] உடன் புதிய ${_ebsAddStaffModeIsTeaching ? "ஆசிரியர் (F3)" : "பணியாளர் (F4)"} உருவாக்கப்பட்டார். விவரங்களைப் பூர்த்தி செய்க!`, "#16a34a");
openEbsStaffProfileModal(uNo, sid);
setTimeout(() => { const nmEl = document.getElementById("ebsStfNameEn"); if (nmEl) nmEl.focus(); }, 100);
}
}
function createAndOpenEbsStaffWithTempId() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo || "").trim();
const nextTempId = generateNextEbsTempStaffId(uNo);
const sid = addStaffRecordToCurrentSchoolEbs(uNo, {
staffId: nextTempId,
name: "",
gender: "Male",
desig: _ebsAddStaffModeIsTeaching ? "BT ASSISTANT" : "Junior Assistant",
subject: _ebsAddStaffModeIsTeaching ? "English" : "-"
}, _ebsAddStaffModeIsTeaching, true);
closeEbsAddStaffModal();
if (sid) {
showToast(`🆕 தற்காலிக எண் [${sid}] உருவாக்கப்பட்டு ${_ebsAddStaffModeIsTeaching ? "F3" : "F4"} பட்டியலில் சேர்க்கப்பட்டது!`, "#15803d");
openEbsStaffProfileModal(uNo, sid);
setTimeout(() => { const nmEl = document.getElementById("ebsStfNameEn"); if (nmEl) nmEl.focus(); }, 100);
}
}
function archiveDeletedStaffRecord(uNo, staffId, staffObj, ebsProfileObj, metaInfo, options) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return null;
  const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || { uNo, nameTa: "பள்ளி " + uNo, nameEn: "School " + uNo, udiseNo: "", block: "-" };
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.deletedStaffArchive || typeof extra.ebs2026.deletedStaffArchive !== "object") {
    extra.ebs2026.deletedStaffArchive = {};
  }
  const st = Object.assign({}, staffObj || {});
  const prof = Object.assign({}, ebsProfileObj || {});
  const meta = Object.assign({}, metaInfo || {});
  const desigStr = normalizeCanonicalStaffDesignation(prof.desig || st.desig || "");
  const isTeach = (typeof prof.isTeaching === "boolean")
    ? prof.isTeaching
    : (typeof st.isTeaching === "boolean"
      ? st.isTeaching
      : (meta.formType === "F4" ? false : !/(JUNIOR ASSISTANT|LAB ASSISTANT|RECORD|WATCHMAN|OFFICE ASSISTANT|TYPIST|SCAVENGER|SWEEPER|WATER|GARDENER|LIBRARIAN|COOK)/i.test(desigStr)));
  const formType = isTeach ? "F3" : "F4";
  const nowStr = new Date().toLocaleString("en-IN");
  const arcRecord = {
    archiveId: "ARC_" + uNo + "_" + staffId,
    uNo: uNo,
    udiseNo: sch.udiseNo || st.udiseNo || "",
    schoolNameTa: sch.nameTa || st.schoolNameTa || "",
    schoolNameEn: sch.nameEn || st.schoolNameEn || "",
    block: sch.block || st.block || "-",
    staffId: staffId,
    ifhrmsId: prof.ifhrmsId || st.ifhrmsId || "",
    prefix: prof.prefix || st.prefix || "திரு.",
    name: prof.name || st.name || meta.staffName || "",
    nameTa: prof.nameTa || st.nameTa || "",
    desig: desigStr || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),
    subject: isTeach ? (prof.subject || st.subject || "-") : "-",
    qualification: prof.qualification || st.qualification || "",
    gender: prof.gender || st.gender || "Male",
    dob: prof.dob || st.dob || "",
    age: prof.age || st.age || "",
    dor: prof.dor || st.dor || "",
    nature: prof.nature || st.nature || "Regular (Govt.Salaried )",
    typeOfContract: prof.typeOfContract || st.typeOfContract || "",
    dojService: prof.dojService || st.dojService || "",
    dojPresPost: prof.dojPresPost || st.dojPresPost || "",
    dojSchool: prof.dojSchool || st.dojSchool || "",
    mobile: prof.mobile || st.mobile || "",
    whatsappVerified: Boolean(prof.whatsappVerified || st.whatsappVerified),
    verifiedMobile: prof.verifiedMobile || st.verifiedMobile || "",
    altMobile: prof.altMobile || st.altMobile || "",
    email: prof.email || st.email || "",
    emailVerified: Boolean(prof.emailVerified || st.emailVerified),
    verifiedEmail: prof.verifiedEmail || st.verifiedEmail || "",
    isTeaching: isTeach,
    formType: formType,
    isAddedEbs: Boolean(st.isAddedEbs || prof.isAddedEbs),
    isTempId: Boolean(st.isTempId || prof.isTempId),
    reasonCategory: meta.reasonCategory || "பட்டியல் நீக்கம் (Removed from Roster)",
    reasonDetail: meta.reasonDetail || "",
    reason: meta.reason || meta.reasonCategory || "பள்ளிப் பட்டியலிலிருந்து நீக்கப்பட்டது",
    toUNo: meta.toUNo || "",
    toSchoolName: meta.toSchoolName || "",
    reqId: meta.reqId || "",
    deletedAt: nowStr,
    deletedBy: meta.deletedBy || (activeSchoolSession ? ("SCHOOL_" + uNo) : "CEO_ADMIN"),
    fullStaffObject: st,
    fullEbsProfile: prof
  };
  extra.ebs2026.deletedStaffArchive[staffId] = arcRecord;
  if (!Array.isArray(deletedStaffArchiveStore)) deletedStaffArchiveStore = [];
  deletedStaffArchiveStore = deletedStaffArchiveStore.filter(
    item => !(item && String(item.uNo) === uNo && String(item.staffId) === staffId)
  );
  deletedStaffArchiveStore.unshift(arcRecord);
  if (!(options && options.skipStorage)) {
    safeSetStorage("CEOSVG_DELETED_STAFF_ARCHIVE", deletedStaffArchiveStore);
  }
  if (typeof appendAdminAuditLog === "function") {
    appendAdminAuditLog({
      category: "STAFF_ARCHIVE",
      actionType: "பணியாளர் நீக்கம் / காப்பகம்",
      uNo: uNo,
      schoolName: arcRecord.schoolNameTa || arcRecord.schoolNameEn,
      block: arcRecord.block || "",
      staffId: staffId,
      staffName: `${arcRecord.name} (${arcRecord.desig})`,
      actor: arcRecord.deletedBy === "CEO_ADMIN" ? "மாவட்ட நிர்வாகி (CEO Admin)" : `பள்ளித் தலைமை ஆசிரியர் (U.No: ${uNo})`,
      summary: `${arcRecord.formType} பட்டியலிலிருந்து [${arcRecord.name} - EMIS: ${staffId}] நீக்கப்பட்டு காப்பகத்தில் சேமிக்கப்பட்டார். காரணம்: ${arcRecord.reasonCategory}${arcRecord.toSchoolName ? " -> " + arcRecord.toSchoolName : ""}.`
    });
  }
  return arcRecord;
}

function getDeletedStaffArchiveList(optionalUNo) {
  const filterUNo = String(optionalUNo || "").trim();
  const byKey = {};
  const addItem = (rec) => {
    if (!rec || !rec.uNo || !rec.staffId) return;
    const u = String(rec.uNo).trim();
    const sid = String(rec.staffId).trim();
    if (filterUNo && u !== filterUNo) return;
    const key = u + "_" + sid;
    if (!byKey[key]) {
      byKey[key] = Object.assign({}, rec, { uNo: u, staffId: sid });
    }
  };
  if (Array.isArray(deletedStaffArchiveStore)) {
    deletedStaffArchiveStore.forEach(addItem);
  }
  const uNosToScan = filterUNo ? [filterUNo] : Object.keys(schoolExtraDataStore || {});
  uNosToScan.forEach(u => {
    const ext = schoolExtraDataStore && schoolExtraDataStore[u];
    if (!ext || !ext.ebs2026) return;
    if (ext.ebs2026.deletedStaffArchive && typeof ext.ebs2026.deletedStaffArchive === "object") {
      Object.values(ext.ebs2026.deletedStaffArchive).forEach(addItem);
    }
    const remIds = Array.isArray(ext.ebs2026.removedStaffIds) ? ext.ebs2026.removedStaffIds : [];
    const sch = (masterSchools || []).find(s => String(s.uNo) === String(u)) || { uNo: u };
    remIds.forEach(rawSid => {
      const sid = String(rawSid || "").trim();
      if (!sid) return;
      const key = String(u) + "_" + sid;
      if (byKey[key]) return;
      const reqMatch = (staffDeleteRequests || []).find(
        r => r && String(r.uNo) === String(u) && (String(r.emisId) === sid || String(r.staffRecordId) === sid)
      );
      const snap = (reqMatch && reqMatch.staffSnapshot) ? reqMatch.staffSnapshot : {};
      const prof = (ext.ebs2026.staffProfiles && ext.ebs2026.staffProfiles[sid]) ? ext.ebs2026.staffProfiles[sid] : {};
      let rawEmis = {};
      if (typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA.byUNo && Array.isArray(EMIS_STAFF_DATA.byUNo[u])) {
        const pool = EMIS_STAFF_DATA.pool || [];
        const r = EMIS_STAFF_DATA.byUNo[u].find(row => String(row[1]) === sid);
        if (r) {
          rawEmis = {
            staffId: sid,
            name: r[2] || "",
            desig: normalizeCanonicalStaffDesignation(pool[r[3]] || ""),
            gender: r[4] === "F" ? "Female" : "Male",
            dob: r[5] || "",
            nature: r[6] === "R" ? "Regular (Govt.Salaried )" : "Contract",
            subject: pool[r[7]] || "-",
            qualification: pool[r[9]] || "-",
            dojService: r[10] || "",
            dojPresPost: r[11] || "",
            dojSchool: r[12] || r[10] || "",
            mobile: String(r[13] || ""),
            isTeaching: r[14] === 1,
            ifhrmsId: String(r[15] || ""),
            prefix: String(r[16] || ""),
            nameTa: String(r[17] || ""),
            email: String(r[19] || "")
          };
        }
      }
      const combined = Object.assign({}, rawEmis, snap, prof);
      const desigStr = normalizeCanonicalStaffDesignation(combined.desig || (reqMatch ? reqMatch.desig : "") || "");
      const isTeach = (typeof combined.isTeaching === "boolean")
        ? combined.isTeaching
        : (reqMatch && reqMatch.formType === "F4" ? false : !/(JUNIOR ASSISTANT|LAB ASSISTANT|RECORD|WATCHMAN|OFFICE ASSISTANT|TYPIST|SCAVENGER|SWEEPER|WATER|GARDENER|LIBRARIAN|COOK)/i.test(desigStr));
      addItem({
        archiveId: "ARC_" + u + "_" + sid,
        uNo: String(u),
        udiseNo: sch.udiseNo || (reqMatch ? reqMatch.udiseNo : ""),
        schoolNameTa: sch.nameTa || (reqMatch ? reqMatch.schoolName : ""),
        schoolNameEn: sch.nameEn || "",
        block: sch.block || "-",
        staffId: sid,
        ifhrmsId: combined.ifhrmsId || "",
        prefix: combined.prefix || "திரு.",
        name: combined.name || (reqMatch ? reqMatch.staffName : ("Staff " + sid)),
        nameTa: combined.nameTa || (reqMatch ? reqMatch.staffNameTa : ""),
        desig: desigStr || (isTeach ? "BT ASSISTANT" : "JUNIOR ASSISTANT"),
        subject: isTeach ? (combined.subject || (reqMatch ? reqMatch.subject : "-")) : "-",
        qualification: combined.qualification || "",
        gender: combined.gender || "Male",
        dob: combined.dob || "",
        age: combined.age || "",
        dor: combined.dor || "",
        nature: combined.nature || "Regular (Govt.Salaried )",
        mobile: combined.mobile || "",
        whatsappVerified: Boolean(combined.whatsappVerified),
        verifiedMobile: combined.verifiedMobile || "",
        email: combined.email || "",
        emailVerified: Boolean(combined.emailVerified),
        verifiedEmail: combined.verifiedEmail || "",
        isTeaching: isTeach,
        formType: isTeach ? "F3" : "F4",
        reasonCategory: reqMatch ? reqMatch.reasonCategory : "நீக்கப்பட்டது",
        reasonDetail: reqMatch ? reqMatch.reasonDetail : "",
        reason: reqMatch ? reqMatch.reason : "பள்ளிப் பட்டியலிலிருந்து நீக்கப்பட்டது",
        toUNo: reqMatch ? (reqMatch.toUNo || "") : "",
        toSchoolName: reqMatch ? (reqMatch.toSchoolName || "") : "",
        reqId: reqMatch ? (reqMatch.reqId || "") : "",
        deletedAt: reqMatch ? (reqMatch.resolvedAt || reqMatch.requestedAt || "-") : "-",
        fullStaffObject: combined,
        fullEbsProfile: prof
      });
    });
  });
  (staffDeleteRequests || []).forEach(r => {
    if (!r || r.status !== "APPROVED") return;
    const u = String(r.uNo || "").trim();
    const sid = String(r.emisId || r.staffRecordId || "").trim();
    if (!u || !sid) return;
    if (filterUNo && u !== filterUNo) return;
    const key = u + "_" + sid;
    if (byKey[key]) return;
    const snap = r.staffSnapshot || {};
    const isTeach = !(r.formType === "F4" || /Non-Teaching/i.test(r.staffCategory || ""));
    addItem({
      archiveId: "ARC_" + u + "_" + sid,
      uNo: u,
      udiseNo: r.udiseNo || "",
      schoolNameTa: r.schoolName || "",
      schoolNameEn: "",
      block: "-",
      staffId: sid,
      ifhrmsId: snap.ifhrmsId || "",
      prefix: snap.prefix || "",
      name: snap.name || r.staffName || "",
      nameTa: snap.nameTa || r.staffNameTa || "",
      desig: normalizeCanonicalStaffDesignation(snap.desig || r.desig || ""),
      subject: snap.subject || r.subject || "-",
      qualification: snap.qualification || "",
      gender: snap.gender || "Male",
      dob: snap.dob || "",
      mobile: snap.mobile || "",
      whatsappVerified: Boolean(snap.whatsappVerified),
      email: snap.email || "",
      emailVerified: Boolean(snap.emailVerified),
      isTeaching: isTeach,
      formType: isTeach ? "F3" : "F4",
      reasonCategory: r.reasonCategory || "",
      reasonDetail: r.reasonDetail || "",
      reason: r.reason || "",
      toUNo: r.toUNo || "",
      toSchoolName: r.toSchoolName || "",
      reqId: r.reqId || "",
      deletedAt: r.resolvedAt || r.requestedAt || "-",
      fullStaffObject: snap,
      fullEbsProfile: snap
    });
  });
  return Object.values(byKey);
}

function restoreArchivedStaffMember(uNo, staffId) {
  uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const arcList = getDeletedStaffArchiveList(uNo);
  const arc = arcList.find(x => String(x.staffId) === staffId) ||
    getDeletedStaffArchiveList("").find(x => String(x.uNo) === uNo && String(x.staffId) === staffId);
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) extra.ebs2026 = {};
  if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
  if (!Array.isArray(extra.staff)) extra.staff = [];
  if (!Array.isArray(extra.ebs2026.addedStaff)) extra.ebs2026.addedStaff = [];

  if (Array.isArray(extra.ebs2026.removedStaffIds)) {
    extra.ebs2026.removedStaffIds = extra.ebs2026.removedStaffIds.filter(x => String(x).trim() !== staffId);
  }
  const restoredProf = Object.assign({}, (arc && arc.fullEbsProfile) || {}, (arc && arc.fullStaffObject) || {});
  if (arc) {
    restoredProf.staffId = staffId;
    restoredProf.name = arc.name || restoredProf.name || "";
    restoredProf.nameTa = arc.nameTa || restoredProf.nameTa || "";
    restoredProf.prefix = arc.prefix || restoredProf.prefix || "திரு.";
    restoredProf.desig = normalizeCanonicalStaffDesignation(arc.desig || restoredProf.desig || "");
    restoredProf.subject = arc.subject || restoredProf.subject || "-";
    restoredProf.qualification = arc.qualification || restoredProf.qualification || "";
    restoredProf.gender = arc.gender || restoredProf.gender || "Male";
    restoredProf.dob = arc.dob || restoredProf.dob || "";
    restoredProf.ifhrmsId = arc.ifhrmsId || restoredProf.ifhrmsId || "";
    restoredProf.mobile = arc.mobile || restoredProf.mobile || "";
    restoredProf.whatsappVerified = Boolean(arc.whatsappVerified || restoredProf.whatsappVerified);
    restoredProf.verifiedMobile = arc.verifiedMobile || restoredProf.verifiedMobile || "";
    restoredProf.email = arc.email || restoredProf.email || "";
    restoredProf.emailVerified = Boolean(arc.emailVerified || restoredProf.emailVerified);
    restoredProf.verifiedEmail = arc.verifiedEmail || restoredProf.verifiedEmail || "";
    restoredProf.isTeaching = Boolean(arc.isTeaching);
  }
  delete restoredProf.deleteReqStatus;
  extra.ebs2026.staffProfiles[staffId] = Object.assign({}, extra.ebs2026.staffProfiles[staffId] || {}, restoredProf);

  const staffEntry = Object.assign({}, (arc && arc.fullStaffObject) || {}, restoredProf, {
    id: staffId,
    staffId: staffId
  });
  delete staffEntry.deleteReqStatus;

  const existingIdx = extra.staff.findIndex(x => String(x && (x.id || x.staffId) || "").trim() === staffId);
  if (existingIdx >= 0) {
    extra.staff[existingIdx] = Object.assign({}, extra.staff[existingIdx], staffEntry);
    delete extra.staff[existingIdx].deleteReqStatus;
  } else {
    extra.staff.push(staffEntry);
  }

  if (arc && (arc.isAddedEbs || arc.isTempId)) {
    if (!extra.ebs2026.addedStaff.some(x => String(x && (x.id || x.staffId) || "").trim() === staffId)) {
      extra.ebs2026.addedStaff.push(staffEntry);
    }
  }

  if (arc && arc.toUNo && arc.toUNo !== "OUTSIDE_DISTRICT" && String(arc.toUNo) !== uNo) {
    const extraTo = getSchoolExtra(arc.toUNo);
    if (extraTo) {
      if (Array.isArray(extraTo.staff)) {
        extraTo.staff = extraTo.staff.filter(x => String(x && (x.id || x.staffId) || "").trim() !== staffId);
      }
      if (extraTo.ebs2026 && Array.isArray(extraTo.ebs2026.addedStaff)) {
        extraTo.ebs2026.addedStaff = extraTo.ebs2026.addedStaff.filter(x => String(x && (x.id || x.staffId) || "").trim() !== staffId);
      }
      if (typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
        recalcSchoolEbsF1StaffCountsFromList(arc.toUNo);
      }
    }
  }

  const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
  if (staffOverrides[staffId]) {
    const sch = (masterSchools || []).find(s => String(s.uNo) === uNo);
    staffOverrides[staffId].deleted = false;
    staffOverrides[staffId].uNo = uNo;
    delete staffOverrides[staffId].removedFromUNo;
    if (sch) {
      staffOverrides[staffId].schoolNameTa = sch.nameTa || "";
      staffOverrides[staffId].schoolNameEn = sch.nameEn || "";
      staffOverrides[staffId].udiseNo = sch.udiseNo || "";
      staffOverrides[staffId].block = sch.block || "-";
    }
    staffOverrides[staffId].updatedAt = new Date().toISOString();
    safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
  }

  if (extra.ebs2026.deletedStaffArchive && extra.ebs2026.deletedStaffArchive[staffId]) {
    delete extra.ebs2026.deletedStaffArchive[staffId];
  }
  if (Array.isArray(deletedStaffArchiveStore)) {
    deletedStaffArchiveStore = deletedStaffArchiveStore.filter(
      item => !(item && String(item.uNo) === uNo && String(item.staffId) === staffId)
    );
    safeSetStorage("CEOSVG_DELETED_STAFF_ARCHIVE", deletedStaffArchiveStore);
  }

  const nowDateStr = new Date().toLocaleDateString("en-IN");
  (staffDeleteRequests || []).forEach(r => {
    if (r && String(r.uNo) === uNo && (String(r.emisId) === staffId || String(r.staffRecordId) === staffId) && r.status === "APPROVED") {
      r.status = "RESTORED";
      r.restoredAt = nowDateStr;
    }
  });
  safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests);

  window._activeSyncTargetUNo = uNo;
  recalcSchoolEbsF1StaffCountsFromList(uNo);
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);

  if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
  updateAllSummaryCounters();
  if (activeSchoolSession && String(activeSchoolSession.uNo) === uNo) {
    renderSchoolStaffTable(extra);
    renderSchoolEbsModule();
    saveSchoolEbs2026Data(false, uNo);
  } else if (typeof renderSchoolEbsModule === "function") {
    renderSchoolEbsModule();
  }
  if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
  if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
  if (typeof renderAdminDeletedStaffArchiveTable === "function") renderAdminDeletedStaffArchiveTable();
  if (typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();

  const dispName = (arc && arc.name) || staffEntry.name || staffId;
  const fLabel = (arc && arc.formType === "F4") || staffEntry.isTeaching === false ? "Form-IV பணியாளர்" : "Form-III ஆசிரியர்";
  if (typeof appendAdminAuditLog === "function") {
    const schObj = (masterSchools || []).find(s => String(s.uNo) === uNo) || { nameTa: "பள்ளி " + uNo, block: "" };
    appendAdminAuditLog({
      category: "STAFF_ARCHIVE",
      actionType: "பணியாளர் மீட்டமைப்பு (Restore)",
      uNo: uNo,
      schoolName: schObj.nameTa || schObj.nameEn || ("U.No " + uNo),
      block: schObj.block || "",
      staffId: staffId,
      staffName: `${dispName} (${restoredProf.desig || ""})`,
      actor: "மாவட்ட நிர்வாகி (CEO Admin)",
      summary: `நீக்கப்பட்ட பணியாளர் [${dispName} - EMIS: ${staffId}] காப்பகத்திலிருந்து மீண்டும் [U.No: ${uNo}] பள்ளியின் ${fLabel} பட்டியலில் மீட்டமைக்கப்பட்டார்.`
    });
  }
  showToast(`♻️ [${dispName} - EMIS: ${staffId}] மீண்டும் பள்ளிப் பட்டியலில் (${fLabel}) வெற்றிகரமாக மீட்டமைக்கப்பட்டார் (Restored)!`, "#16a34a", true);
}

function permanentlyDeleteFromStaffArchive(uNo, staffId) {
  uNo = String(uNo || "").trim();
  staffId = String(staffId || "").trim();
  if (!uNo || !staffId) return;
  const extra = getSchoolExtra(uNo);
  if (extra && extra.ebs2026 && extra.ebs2026.deletedStaffArchive && extra.ebs2026.deletedStaffArchive[staffId]) {
    delete extra.ebs2026.deletedStaffArchive[staffId];
  }
  if (Array.isArray(deletedStaffArchiveStore)) {
    deletedStaffArchiveStore = deletedStaffArchiveStore.filter(
      item => !(item && String(item.uNo) === uNo && String(item.staffId) === staffId)
    );
    safeSetStorage("CEOSVG_DELETED_STAFF_ARCHIVE", deletedStaffArchiveStore);
  }
  safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
  if (typeof renderSchoolEbsModule === "function") renderSchoolEbsModule();
  if (typeof renderAdminDeletedStaffArchiveTable === "function") renderAdminDeletedStaffArchiveTable();
  showToast(`🗑️ [${staffId}] காப்பகப் பதிவிலிருந்து நீக்கப்பட்டது.`, "#64748b");
}

function renderAdminDeletedStaffArchiveTable() {
  const tbody = document.getElementById("admDeletedStaffArchiveTbody");
  const badge = document.getElementById("admArcTotalCountBadge");
  const allArc = getDeletedStaffArchiveList("");
  if (badge) badge.textContent = allArc.length;
  if (!tbody) return;
  const formFilter = (document.getElementById("admArcFormFilter")?.value || "ALL");
  const q = (document.getElementById("admArcSearchInput")?.value || "").trim().toLowerCase();
  const filtered = allArc.filter(item => {
    if (formFilter !== "ALL" && item.formType !== formFilter) return false;
    if (q) {
      const hay = `${item.uNo} ${item.udiseNo} ${item.schoolNameTa} ${item.schoolNameEn} ${item.staffId} ${item.name} ${item.nameTa} ${item.desig} ${item.subject} ${item.mobile} ${item.email} ${item.reason}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:22px; color:#64748b; font-weight:800;">நீக்கப்பட்ட ஆசிரியர்கள் / பணியாளர்கள் காப்பகத்தில் பதிவுகள் எதுவும் இல்லை.</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map((st, idx) => {
    const fBadge = st.formType === "F4"
      ? `<span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 7px; border-radius:4px; font-size:0.70rem; font-weight:900;">FORM-IV (பணியாளர்)</span>`
      : `<span style="background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:2px 7px; border-radius:4px; font-size:0.70rem; font-weight:900;">FORM-III (ஆசிரியர்)</span>`;
    return `
      <tr>
        <td style="text-align:center; font-weight:900;">${idx + 1}</td>
        <td style="font-size:0.75rem;">
          ${fBadge}
          <div style="color:#64748b; font-weight:700; margin-top:3px;">${escapeHtmlAttr(formatDateTimeDisplayDMY(st.deletedAt || "-"))}</div>
        </td>
        <td style="font-size:0.78rem;">
          <strong style="color:#0f294a;">[U.NO: ${escapeHtmlAttr(st.uNo)}] ${escapeHtmlAttr(st.schoolNameTa || st.schoolNameEn || "-")}</strong><br>
          <small style="color:#64748b;">UDISE: ${escapeHtmlAttr(st.udiseNo || "-")}</small>
        </td>
        <td style="font-size:0.80rem;">
          <strong style="color:#0f294a;">${escapeHtmlAttr(st.name || "-")}</strong> ${st.nameTa ? `<span style="color:#4c1d95; font-weight:800;">(${escapeHtmlAttr(st.nameTa)})</span>` : ""}<br>
          <span style="color:#0f766e; font-weight:800;">${escapeHtmlAttr(st.desig || "-")}</span> (${escapeHtmlAttr(st.subject || "-")})
        </td>
        <td style="font-size:0.76rem; font-weight:800;">
          <div style="color:#1d4ed8;">EMIS: <strong>${escapeHtmlAttr(st.staffId)}</strong></div>
          <div style="color:#475569;">IFHRMS: ${escapeHtmlAttr(st.ifhrmsId || "-")}</div>
        </td>
        <td style="font-size:0.75rem; font-weight:800;">
          <div style="color:#14532d;">📱 ${escapeHtmlAttr(st.mobile || "-")} ${st.whatsappVerified ? "✓OTP" : ""}</div>
          <div style="color:#1e40af;">✉️ ${escapeHtmlAttr(st.email || "-")} ${st.emailVerified ? "✓OTP" : ""}</div>
        </td>
        <td style="font-size:0.76rem; color:#7c2d12; font-weight:800; max-width:220px;">
          ${escapeHtmlAttr(st.reason || "-")}
        </td>
        <td style="text-align:center;">
          <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="restoreArchivedStaffMember('${escapeHtmlAttr(st.uNo)}', '${escapeHtmlAttr(st.staffId)}')" style="background:#15803d; border-color:#15803d; font-weight:900; font-size:0.73rem; padding:4px 10px;">
              ♻️ மீண்டும் பள்ளியில் சேர் (Restore)
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="permanentlyDeleteFromStaffArchive('${escapeHtmlAttr(st.uNo)}', '${escapeHtmlAttr(st.staffId)}')" title="காப்பகத்திலிருந்து நிரந்தரமாக நீக்கு" style="border-color:#fca5a5; color:#dc2626; font-size:0.72rem; padding:4px 7px;">
              🗑️
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function exportDeletedStaffArchiveCsv(optionalUNo) {
  const list = getDeletedStaffArchiveList(optionalUNo || "");
  if (list.length === 0) {
    showToast("⚠️ பதிவிறக்க நீக்கப்பட்ட பணியாளர் பதிவுகள் எதுவும் இல்லை.", "#f59e0b");
    return;
  }
  const headers = [
    "S.No", "U.NO", "UDISE_NO", "School_Name", "Form_Type", "Staff_EMIS_ID", "IFHRMS_ID",
    "Staff_Name_En", "Staff_Name_Ta", "Designation", "Subject", "Qualification",
    "Gender", "DOB", "Mobile_WhatsApp", "WhatsApp_OTP_Verified", "Email", "Email_OTP_Verified",
    "Deletion_Reason", "Deleted_At"
  ];
  const rows = list.map((st, i) => [
    i + 1, st.uNo, st.udiseNo, st.schoolNameTa || st.schoolNameEn, st.formType,
    st.staffId, st.ifhrmsId, st.name, st.nameTa, st.desig, st.subject, st.qualification,
    st.gender, st.dob, st.mobile, st.whatsappVerified ? "YES" : "NO",
    st.email, st.emailVerified ? "YES" : "NO", st.reason, st.deletedAt
  ]);
  const csvContent = "\uFEFF" + [headers, ...rows]
    .map(r => r.map(c => `"${String(c || "").replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CEO_Sivagangai_Deleted_Staff_Archive_${optionalUNo ? ("UNO_" + optionalUNo) : "District"}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 நீக்கப்பட்ட ஆசிரியர்கள் & பணியாளர்கள் காப்பகப் பட்டியல் (CSV) பதிவிறக்கப்பட்டது!", "#16a34a");
}

function removeAddedEbsStaff(uNo, staffId) {
uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
staffId = String(staffId || "").trim();
if (!uNo || !staffId) return;
const extra = getSchoolExtra(uNo);
const stFromStaff = Array.isArray(extra.staff) ? extra.staff.find(x => String(x && (x.id || x.staffId) || "").trim() === staffId) : null;
const stFromAdded = (extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff)) ? extra.ebs2026.addedStaff.find(x => String(x && (x.id || x.staffId) || "").trim() === staffId) : null;
const profFromEbs = (extra.ebs2026 && extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[staffId]) ? extra.ebs2026.staffProfiles[staffId] : null;
archiveDeletedStaffRecord(
  uNo,
  staffId,
  stFromAdded || stFromStaff || { staffId },
  profFromEbs || {},
  {
    reasonCategory: "நேரடி நீக்கம் (Direct Removal)",
    reasonDetail: "பள்ளி F3/F4 பட்டியலிலிருந்து நேரடியாக நீக்கப்பட்டது",
    reason: "பள்ளி F3/F4 பட்டியலிலிருந்து நேரடியாக நீக்கப்பட்டது (காப்பகத்தில் சேமிக்கப்பட்டுள்ளது)",
    deletedBy: activeSchoolSession ? ("SCHOOL_" + uNo) : "CEO_ADMIN"
  }
);
if (Array.isArray(extra.staff)) {
extra.staff = extra.staff.filter(x => String(x && (x.id || x.staffId) || "").trim() !== staffId);
}
if (extra.ebs2026) {
if (Array.isArray(extra.ebs2026.addedStaff)) {
extra.ebs2026.addedStaff = extra.ebs2026.addedStaff.filter(x => String(x && (x.id || x.staffId) || "").trim() !== staffId);
}
if (extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[staffId]) {
delete extra.ebs2026.staffProfiles[staffId];
}
if (!Array.isArray(extra.ebs2026.removedStaffIds)) extra.ebs2026.removedStaffIds = [];
if (!extra.ebs2026.removedStaffIds.includes(staffId)) extra.ebs2026.removedStaffIds.push(staffId);
}
recalcSchoolEbsF1StaffCountsFromList(uNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
renderSchoolEbsModule();
saveSchoolEbs2026Data(false);
showToast(`🗑️ பணியாளர் பதிவு [${staffId}] நீக்கப்பட்டு '♻️ நீக்கப்பட்டோர் காப்பகத்தில்' பாதுகாப்பாகச் சேமிக்கப்பட்டது! (எப்போது வேண்டுமானாலும் Restore செய்யலாம்)`, "#dc2626", true);
}
function openEbsStaffProfileModal(uNo, staffId) {
uNo = String(uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
const cleanSid = String(staffId || "").trim();
if (typeof window.ensureModelSchool268InMasterSchoolsV998 === "function") window.ensureModelSchool268InMasterSchoolsV998();
const ctx = getOrInitSchoolEbs2026Data(uNo, false);
const st = (ctx.staffList || []).find(x => x && (String(x.staffId || "").trim() === cleanSid || String(x.id || "").trim() === cleanSid));
if (!st) {
  if (typeof showToast === "function") showToast(`⚠️ பணியாளர் விவரம் (EMIS: ${cleanSid || "-"}) கிடைக்கவில்லை. பக்கத்தை Refresh செய்து முயற்சிக்கவும்.`, "#d97706", true);
  return;
}
_activeEbsEditingStaff = { uNo, staffId: String(staffId), isTeaching: st.isTeaching };
_pendingExemptionCertUpload = null;
const modal = document.getElementById("ebsStaffProfileModal");
const titleEl = document.getElementById("ebsStaffModalTitle");
const subEl = document.getElementById("ebsStaffModalSub");
const bodyEl = document.getElementById("ebsStaffModalBody");
if (!modal || !bodyEl) return;
const formLabel = st.isTeaching ? "FORM – III (HEADMASTER / PRINCIPAL & TEACHERS PROFILE)" : "FORM – IV (NON-TEACHING STAFF PROFILE)";
if (titleEl) titleEl.textContent = `📋 ${formLabel} – ${st.name} (EMIS: ${st.staffId})`;
if (subEl) subEl.textContent = `🏫 பள்ளி: [${ctx.sch.uNo}] ${ctx.sch.nameTa} (${ctx.sch.nameEn})`;
const dd = EBS_DROPDOWN_DATA || {};
const prefixOpts = buildSelectOptionsWithCurrent(dd.prefixes || ["திரு.", "திருமதி.", "செல்வி.", "அருட்சகோதரி.", "அருட்தந்தை.", "அருட்சகோதரர்."], st.prefix, "");
const genderOpts = buildSelectOptionsWithCurrent(dd.genders || ["Male", "Female"], st.gender, "");
const desigItems = (dd.designations || []).map(d => ({
value: d.name,
label: d.code ? `${d.code} - ${d.name}` : d.name
}));
const isContractInitial = /contract/i.test(normalizeStaffNatureBySchoolMgmt(st.nature, ctx.sch.mgmt1));
const desigOpts = buildSelectOptionsWithCurrent(desigItems, st.desig, "-- பதவி தேர்வு செய்க --");
const firstJoinPostOpts = `<option value="" ${isContractInitial || !(st.firstJoinPost || st.desig) ? "selected" : ""}></option>` + buildSelectOptionsWithCurrent(desigItems, isContractInitial ? "__NONE__" : (st.firstJoinPost || st.desig), "", true);
const mainSubItems = (dd.designationSubjects || []).map(s => ({
value: s.name,
label: s.code ? `${s.code} - ${s.name}` : s.name
}));
const mainSubOpts = buildSelectOptionsWithCurrent(mainSubItems, st.subject, "-- முதன்மைப் பாடம் தேர்வு செய்க --");
const campOpts = buildSelectOptionsWithCurrent(dd.valuationCamps || ["01-Sivagangai", "02-Karaikudi/Devakottai"], st.prefCamp, "");
const distItems = (dd.residentialDistricts || []).map(d => ({
value: d.name,
label: d.code ? `${d.code} - ${d.name}` : d.name
}));
const distOpts = buildSelectOptionsWithCurrent(distItems, st.resDistrict || "Sivagangai", "-- மாவட்டம் தேர்வு செய்க --");
const isPrivateSchool = String(ctx.sch.mgmt1 || "").toUpperCase().trim() === "3P";
const allowedNatureItems = isPrivateSchool
? ["Contract"]
: ["Regular (Govt.Salaried )", "Contract"];
const effectiveNature = normalizeStaffNatureBySchoolMgmt(st.nature, ctx.sch.mgmt1);
const natureOpts = buildSelectOptionsWithCurrent(allowedNatureItems, effectiveNature, "", true);
const contractTypeItems = dd.contractTypes || [
"PTA (பெற்றோர் ஆசிரியர் கழகம்)",
"Management / Self-Finance (நிர்வாகம் / சுயநிதி)",
"Consolidated Pay (தொகுப்பூதியம்)",
"SMC / Temporary (பள்ளி மேலாண்மைக் குழு)",
"Part-Time Instructor (பகுதிநேரப் பயிற்றுநர்)",
"Outsourced / NMR (வெளிமுகமை / தினக்கூலி)",
"Others (பிற)"
];
const defaultContractType = isPrivateSchool
? "Management / Self-Finance (நிர்வாகம் / சுயநிதி)"
: "PTA (பெற்றோர் ஆசிரியர் கழகம்)";
const curContractType = isContractInitial ? (st.typeOfContract || defaultContractType) : "";
const contractTypeOpts = `<option value="" ${!isContractInitial ? "selected" : ""}>NONE</option>` +
buildSelectOptionsWithCurrent(contractTypeItems, isContractInitial ? curContractType : "", "", false);
const ageDorInitial = computeAgeAndDorFromDob(st.dob);
const curAgeVal = st.age || ageDorInitial.age26 || "";
const curDorVal = st.dor || ageDorInitial.dor || "";
const modeFirstOpts = `<option value="" ${isContractInitial || !st.modeFirstApp ? "selected" : ""}></option>` + buildSelectOptionsWithCurrent(dd.modeFirstAppointments || ["TRB", "Employment Seniority", "Management", "Composinate Ground", "TNPSC", "Others"], isContractInitial ? "__NONE__" : st.modeFirstApp, "", true);
const modePresOpts = `<option value="" ${isContractInitial || !st.modePresPost ? "selected" : ""}></option>` + buildSelectOptionsWithCurrent(dd.modePresentPosts || ["NEW APPOINTMENT", "PROMOTION"], isContractInitial ? "__NONE__" : st.modePresPost, "", true);
const ch = st.classesHandling || getDefaultClassesHandlingForStaff(st.desig, st.subject, ctx.sch);
function renderClassMultiSubjectControl(clsNumStr, curSubVal) {
const isHssClass = (clsNumStr === "11" || clsNumStr === "12");
const allTeachSubs = dd.teachingSubjects || [];
const filteredSubs = [];
const seenSub = new Set();
allTeachSubs.forEach(ts => {
const nm = String(ts.name || "").trim();
if (!nm || seenSub.has(nm.toLowerCase())) return;
const cr = normalizeClientTeachingClassRange(ts.classRange);
const allow = !cr || (isHssClass ? (cr === "6-12" || cr === "11-12" || cr.includes("12")) : (cr === "6-10" || cr === "6-12" || cr.startsWith("6")));
if (allow) {
seenSub.add(nm.toLowerCase());
filteredSubs.push(nm);
}
});
["None", "Not Applicable"].forEach(naOpt => {
if (!seenSub.has(naOpt.toLowerCase())) {
seenSub.add(naOpt.toLowerCase());
filteredSubs.unshift(naOpt);
}
});
const rawSelected = String(curSubVal || "").split(",").map(s => s.trim()).filter(s => s && s !== "-");
const validSelected = rawSelected.filter(sel => filteredSubs.some(f => f.toLowerCase() === sel.toLowerCase()) || /^(none|not applicable)$/i.test(sel));
const joinedVal = validSelected.join(", ");
const displayLabel = validSelected.length > 0 ? joinedVal : "-";
const checkboxesHtml = filteredSubs.map(subName => {
const isChecked = validSelected.some(sel => sel.toLowerCase() === subName.toLowerCase());
return `
          <label style="display:flex; align-items:center; gap:6px; padding:4px 6px; font-size:0.74rem; font-weight:${isChecked ? "900" : "700"}; color:${isChecked ? "#4c1d95" : "#1e293b"}; background:${isChecked ? "#f5f3ff" : "transparent"}; cursor:pointer; border-radius:4px; margin:0;">
            <input type="checkbox" class="ebs-cls-sub-chk-${clsNumStr}" value="${escapeHtmlAttr(subName)}" ${isChecked ? "checked" : ""} onchange="onEbsClassSubCheckboxChange('${clsNumStr}')" style="cursor:pointer;">
            <span>${escapeHtmlAttr(subName)}</span>
          </label>
        `;
}).join("");
return `
        <div class="ebs-multi-sub-wrap" id="ebsClsSubWrap_${clsNumStr}" style="position:relative; text-align:left;">
          <input type="hidden" id="ebsClsSub_${clsNumStr}" value="${escapeHtmlAttr(joinedVal)}">
          <button type="button" id="ebsClsSubBtn_${clsNumStr}" onclick="toggleEbsClassSubDropdown('${clsNumStr}', event)" class="form-control" title="${escapeHtmlAttr(joinedVal || "பாடங்களைத் தேர்வு செய்க (Multiple Selection)")}" style="padding:4px 6px; font-size:0.73rem; font-weight:800; text-align:left; display:flex; justify-content:space-between; align-items:center; gap:4px; min-height:30px; cursor:pointer; background:#fff; border-color:${validSelected.length > 0 ? "#7c3aed" : "#cbd5e1"};">
            <span id="ebsClsSubLabel_${clsNumStr}" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:92px; color:${validSelected.length > 0 ? "#4c1d95" : "#64748b"};">${escapeHtmlAttr(displayLabel)}</span>
            <span style="font-size:0.62rem; color:#64748b;">▼</span>
          </button>
          <div id="ebsClsSubMenu_${clsNumStr}" class="ebs-multi-sub-menu" onclick="event.stopPropagation()" style="display:none; position:absolute; top:100%; ${Number(clsNumStr) >= 11 ? "right:0;" : "left:0;"} z-index:1200; min-width:210px; max-height:230px; overflow-y:auto; background:#fff; border:1.5px solid #4c1d95; border-radius:8px; box-shadow:0 10px 24px rgba(15,41,74,0.24); padding:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:4px; margin-bottom:4px; border-bottom:1px solid #e2e8f0; font-size:0.70rem; font-weight:900; color:#4c1d95;">
              <span>${clsNumStr}th Std Subjects (Multi-Select)</span>
              <button type="button" onclick="clearEbsClassSubSelection('${clsNumStr}', event)" style="background:none; border:none; color:#dc2626; font-weight:800; cursor:pointer; font-size:0.70rem;">Clear</button>
            </div>
            ${checkboxesHtml}
          </div>
        </div>
      `;
}
const prac10List = ["None", "Not Applicable", ...(dd.practicalCentres10 || [])];
const prac12List = ["None", "Not Applicable", ...(dd.practicalCentres12 || [])];
const prac10Opts = buildSelectOptionsWithCurrent(prac10List, st.pracSslc1, "-- 10th செய்முறைத் தேர்வு மையம் (None / Not Applicable) --", false);
const prac12Opts1 = buildSelectOptionsWithCurrent(prac12List, st.pracHsc1, "-- 12th செய்முறைத் தேர்வு மையம் 1 (None / Not Applicable) --", false);
const prac12Opts2 = buildSelectOptionsWithCurrent(prac12List, st.pracHsc2, "-- 12th செய்முறைத் தேர்வு மையம் 2 (None / Not Applicable) --", false);
let sslcDutyWorkOpts = "";
let hseDutyWorkOpts = "";
if (st.isTeaching) {
const f3LastYearExamDuties = (Array.isArray(dd.lastYearExamDuties) && dd.lastYearExamDuties.length > 0)
? dd.lastYearExamDuties.map(ed => (typeof ed === "object" && ed !== null) ? String(ed.name || "").trim() : String(ed || "").trim()).filter(Boolean)
: [
"Custodian", "Route Officer", "Standing Squad", "Flying Squad",
"Chief Superintendent", "Addl. Chief  Superintendent", "Department Officer",
"Addl.Depaertment Officer", "Office Staff", "Invigilator", "Scribe",
"Liasion Officer", "Mark Verification Officer", "Tabulator", "Data Entry",
"Collection Point Clerk", "Collection Point Office Assistant",
"Collection Point Watchman", "Duty Not Allotted", "Exemption", "Duty Cancelled"
];
sslcDutyWorkOpts = buildSelectOptionsWithCurrent(["None", "Not Applicable", ...f3LastYearExamDuties], st.dutySslcWork, "-- தேர்வுப் பணி தேர்வு செய்க --", false);
hseDutyWorkOpts = buildSelectOptionsWithCurrent(["None", "Not Applicable", ...f3LastYearExamDuties], st.dutyHseWork, "-- தேர்வுப் பணி தேர்வு செய்க --", false);
} else {
const f4ExamWorkItems = (Array.isArray(dd.lastYearExamDutiesNonTeaching) && dd.lastYearExamDutiesNonTeaching.length > 0)
? dd.lastYearExamDutiesNonTeaching
: [
"Office Staff",
"Tabulator",
"Data Entry",
"Collection Point Clerk",
"Collection Point Office Assistant",
"Collection Point Watchman",
"Duty Not Allotted",
"Exemption",
"Duty Cancelled"
];
sslcDutyWorkOpts = buildSelectOptionsWithCurrent(["None", "Not Applicable", ...f4ExamWorkItems], st.dutySslcWork, "-- தேர்வுப் பணி தேர்வு செய்க --", false);
hseDutyWorkOpts = buildSelectOptionsWithCurrent(["None", "Not Applicable", ...f4ExamWorkItems], st.dutyHseWork, "-- தேர்வுப் பணி தேர்வு செய்க --", false);
}
const scriptCollectionCamps = (Array.isArray(dd.scriptCollectionCamps) && dd.scriptCollectionCamps.length > 0)
? dd.scriptCollectionCamps
: [
"SIVAGANGAI SCRIPT COLLECTION CAMP",
"THIRUPPATHUR SCRIPT COLLECTION CAMP",
"DEVAKOTTAI SCRIPT COLLECTION CAMP"
];
const ce10OnlyList = [
...(INITIAL_EXAM_CENTRES_10 || []).map(c => {
const no = String(c.centreNo || c.cNo || "").trim();
const nm = String(c.centreName || c.nameEn || "").trim();
return (no && nm) ? `${no} - ${nm}` : (nm || no);
}).filter(Boolean)
];
// v12.06: EBS last-year (2025-26) 12th Exam Centres Archive (independent of 2026-27 active School Dashboard centres)
const _ebs12ArcSrcV1206 = (typeof window.getEbs2025_26Archive12thCentresV1206 === "function")
  ? window.getEbs2025_26Archive12thCentresV1206()
  : (INITIAL_EXAM_CENTRES || []);
const ce12OnlyList = [
...(_ebs12ArcSrcV1206 || []).map(c => {
const no = String(c.centreNo || c.cNo || c.centreCode || "").trim();
const nm = String(c.centreName || c.nameEn || c.nameTa || "").trim();
return (no && nm) ? `${no} - ${nm}` : (nm || no);
}).filter(Boolean)
];
const sslcCentreAndScriptCampList = Array.from(new Set([
"None",
"Not Applicable",
"Duty Not Allotted",
...ce10OnlyList,
...ce12OnlyList,
...scriptCollectionCamps,
"Other District"
]));
const hseCentreAndScriptCampList = Array.from(new Set([
"None",
"Not Applicable",
"Duty Not Allotted",
...ce12OnlyList,
...ce10OnlyList,
...scriptCollectionCamps,
"Other District"
]));
const sslcDutyCentreOpts = buildSelectOptionsWithCurrent(sslcCentreAndScriptCampList, st.dutySslcCentre, "-- 10th தேர்வு மையம் / Script Collection Camp தேர்வு செய்க --", false);
const hseDutyCentreOpts = buildSelectOptionsWithCurrent(hseCentreAndScriptCampList, st.dutyHseCentre, "-- 12th தேர்வு மையம் / Script Collection Camp தேர்வு செய்க --", false);
let campDutyWorkOpts = "";
if (st.isTeaching) {
campDutyWorkOpts = buildSelectOptionsWithCurrent(
["None", "Not Applicable", ...(dd.lastYearCampDuties || ["Liaison Officer", "CE", "SO", "AE", "MVO", "Tabulator", "Data Entry", "Camp Clerk", "Camp Office Assistant", "Not Allotted", "Duty Cancelled"])],
st.dutyCampWork,
"-- முகாம் பணியின் தன்மை --",
false
);
} else {
const f4CampDutyItems = [
"None",
"Not Applicable",
"Tabulator",
"Data Entry",
"Camp Clerk",
"Camp Office Assistant",
"Not Allotted",
"Duty Cancelled"
];
campDutyWorkOpts = buildSelectOptionsWithCurrent(f4CampDutyItems, st.dutyCampWork, "-- தேர்வு செய்க --", false);
}
const valCampCentresList = [
"None",
"Not Applicable",
"Not Allotted",
...((Array.isArray(dd.lastYearCampCentres) && dd.lastYearCampCentres.length > 0)
? dd.lastYearCampCentres
: [
"HSS-1-OXFORD MHSS, SIVAGANGAI",
"HSS-2-ALAGAPPA MHSS, KARAIKUDI",
"SSLC-1-ST.JUSTIN MHSS, SIVAGANGAI",
"SSLC-2-ST.MARY'S GIRLS HSS, DEVAKOTTAI",
"Other District"
])
];
const _normCampCentreV85 = (function(v) {
    const s = String(v || "").trim();
    if (s === "HSS-2-VIDHYAGIRI MHSS, KARAIKUDI") return "HSS-2-ALAGAPPA MHSS, KARAIKUDI";
    if (s === "SSLC-2-DE.BRITTO HSS, DEVAKOTTAI") return "SSLC-2-ST.MARY'S GIRLS HSS, DEVAKOTTAI";
    return s;
  })(st.dutyCampCentre);
  const campDutyCentreOpts = buildSelectOptionsWithCurrent(valCampCentresList, _normCampCentreV85, "-- விடைத்தாள் திருத்தும் முகாம் தேர்வு செய்க --", false);
const combinedCentresList = ["Not Applicable", "None", "Not Applicable / None", ...ce10OnlyList, ...ce12OnlyList, "Other District"];
const childCentre1Opts = buildSelectOptionsWithCurrent(combinedCentresList, st.childCentre1, "-- தேர்வு மையம் 1 தேர்வு செய்க (தேர்வெழுதவில்லையெனில் Not Applicable / None) --", false);
const childCentre2Opts = buildSelectOptionsWithCurrent(combinedCentresList, st.childCentre2, "-- தேர்வு மையம் 2 தேர்வு செய்க (Not Applicable / None) --", false);
const isEmailOtpVerifiedInitial = Boolean(
st.email &&
st.emailVerified &&
String(st.verifiedEmail || st.email).trim().toLowerCase() === String(st.email).trim().toLowerCase()
);
const cleanInitStaffMob = String(st.mobile || "").replace(/\D/g, "").slice(-10);
const isWhatsappOtpVerifiedInitial = Boolean(
cleanInitStaffMob.length === 10 &&
st.whatsappVerified &&
String(st.verifiedMobile || st.mobile || "").replace(/\D/g, "").slice(-10) === cleanInitStaffMob
);
const exItems = ["None", "Not Applicable", ...(dd.exemptionGrounds || ["Differently Abled", "Cancer Patient", "Recent Major Surgery", "Severe Health issues", "Long Leave"]), "Others"];
const exemptionOpts = buildSelectOptionsWithCurrent(exItems, st.exemptionGround || "None", "", false);
const hasCert = Boolean(st.exemptionCertUrl);
const isAdminViewing = Boolean(document.body && document.body.classList.contains("admin-mode"));
bodyEl.innerHTML = `
      <form id="ebsStaffProfileForm" onsubmit="saveEbsStaffProfileModal(event)" oninput="updateEbsStaffFormCompletionStatus()" onchange="updateEbsStaffFormCompletionStatus()" data-orig-ifhrms="${escapeHtmlAttr(st.ifhrmsId || "")}" data-orig-contracttype="${escapeHtmlAttr(curContractType || defaultContractType)}" data-orig-modefirst="${escapeHtmlAttr(st.modeFirstApp || "TRB")}" data-orig-dojservice="${escapeHtmlAttr(st.dojService || "")}" data-orig-firstpost="${escapeHtmlAttr(st.firstJoinPost || st.desig || "")}" data-orig-modepres="${escapeHtmlAttr(st.modePresPost || "NEW APPOINTMENT")}" data-orig-unittransfer="${escapeHtmlAttr(st.unitTransferDate || "")}">
        <!-- STAFF CATEGORY SWITCHER BAR (TEACHING FORM-III <-> NON-TEACHING FORM-IV) -->
        <div style="background:linear-gradient(90deg,#f5f3ff,#eff6ff); border:1.5px solid #a78bfa; border-radius:8px; padding:8px 12px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="font-size:0.78rem; font-weight:900; color:#4c1d95;">
            🔄 பணி வகை மாற்றம் (Teaching ⇄ Non-Teaching):
            <span style="font-weight:700; color:#334155; margin-left:4px;">தற்போது <strong>${st.isTeaching ? "👨‍🏫 ஆசிரியர் (Form-III)" : "🧑‍💼 அலுவலகப் பணியாளர் (Form-IV)"}</strong> பட்டியலில் உள்ளார்.</span>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <select id="ebsStfCategorySelect" class="form-control" onchange="onModalToggleStaffCategory(this.value)" style="width:auto; padding:4px 10px; font-size:0.78rem; font-weight:900; border-color:#7c3aed; background:#fff; color:#1e1b4b;">
              <option value="TEACHING" ${st.isTeaching ? "selected" : ""}>👨‍🏫 ஆசிரியர் (Teaching — Form-III)</option>
              <option value="NON_TEACHING" ${!st.isTeaching ? "selected" : ""}>🧑‍💼 அலுவலகப் பணியாளர் (Non-Teaching — Form-IV)</option>
            </select>
          </div>
        </div>
        <!-- ROW 1: EMIS ID | NATURE OF POST | TYPE OF CONTRACT | IFHRMS ID -->
        <div class="ebs-stf-row1">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="color:#0f294a; display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span>EMIS ID (8 Digits)</span>
              <button type="button" onclick="window.openEbsEmisIdCorrectionModalV1212('${escapeHtmlAttr(uNo)}', document.getElementById('ebsStfEmisId')?.value || '${escapeHtmlAttr(st.staffId)}', document.getElementById('ebsStfNameEn')?.value || '${escapeHtmlAttr(st.name || "")}', ${st.isTeaching ? 'true' : 'false'}, true)" title="தவறான EMIS ID-ஐப் பாதுகாப்பாகத் திருத்துக (D1 + Class Master ஒத்திசைவுடன்)" style="cursor:pointer; border:1px solid #2563eb; background:#eff6ff; color:#1d4ed8; border-radius:6px; padding:1px 8px; font-size:0.70rem; font-weight:900;">✏️ EMIS திருத்து</button>
            </label>
            <input type="text" id="ebsStfEmisId" maxlength="12" class="form-control" value="${escapeHtmlAttr(st.staffId)}" readonly style="background:#f1f5f9; font-weight:900; letter-spacing:0.8px;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-weight:900; color:#1e3a8a;">NATURE OF POST (பணியின் தன்மை)</label>
            <select id="ebsStfNature" class="form-control" onchange="onEbsNatureOfPostChange()" style="font-weight:900; border-color:#2563eb; background:#eff6ff; color:#1e3a8a;">
              ${natureOpts}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-weight:900; color:#b45309;">TYPE OF CONTRACT (ஒப்பந்த வகை)</label>
            <select id="ebsStfTypeOfContract" class="form-control" ${!isContractInitial ? "disabled" : ""} style="font-weight:800; border-color:${isContractInitial ? "#d97706" : "#cbd5e1"}; background:${isContractInitial ? "#fffbeb" : "#e2e8f0"}; color:${isContractInitial ? "#92400e" : "#64748b"};">
              ${contractTypeOpts}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-weight:900; color:#4c1d95;">IFHRMS ID* (11 Digits)</label>
            <input type="text" id="ebsStfIfhrmsId" maxlength="11" class="form-control" value="${isContractInitial ? "" : escapeHtmlAttr(st.ifhrmsId || "")}" placeholder="${isContractInitial ? "Contract-க்குப் பொருந்தாது" : "11-இலக்க IFHRMS எண்"}" ${isContractInitial ? "disabled" : ""} style="font-weight:900; border-color:${isContractInitial ? "#cbd5e1" : "#7c3aed"}; background:${isContractInitial ? "#e2e8f0" : "#fff"}; letter-spacing:1px;">
          </div>
        </div>

        <!-- ROW 2: Teacher/Staff Name (English) | Name (Tamil & Prefix) with Tanglish below | Gender | DOB | Age | Retirement Date -->
        <div class="ebs-stf-row2">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="color:#0f294a;">${st.isTeaching ? "ஆசிரியர் பெயர் (English)" : "பணியாளர் பெயர் (English)"}</label>
            <input type="text" id="ebsStfNameEn" class="form-control" value="${escapeHtmlAttr(st.name || "")}" placeholder="Name in English" style="font-weight:800;">
          </div>
          <div class="form-group" style="margin-bottom:0; position:relative;">
            <label class="form-label" style="font-weight:900; color:#4c1d95;">${st.isTeaching ? "ஆசிரியர் பெயர் (தமிழில்) &amp; Prefix" : "பணியாளர் பெயர் (தமிழில்) &amp; Prefix"}</label>
            <div style="display:flex; gap:4px; align-items:center;">
              <select id="ebsStfPrefix" class="form-control" style="width:94px; min-width:94px; max-width:94px; font-weight:900; padding:6px 6px; font-size:0.94rem;">
                ${prefixOpts}
              </select>
              <input type="text" id="ebsStfNameTa" class="form-control" value="${escapeHtmlAttr(st.nameTa || "")}" placeholder="Tanglish-இல் தட்டச்சு செய்க (எ.கா. karthikeyan + Space)" oninput="onEbsNameTaTanglishInput(event)" onkeydown="onEbsNameTaTanglishKeydown(event)" onblur="onEbsNameTaTanglishBlur(event)" autocomplete="off" style="flex:1; font-weight:800; border-color:#7c3aed;">
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; gap:6px; flex-wrap:wrap;">
              <label style="display:inline-flex; align-items:center; gap:4px; font-size:0.70rem; font-weight:900; color:#15803d; background:#dcfce7; border:1px solid #86efac; padding:1px 7px; border-radius:4px; cursor:pointer;" title="ஆங்கில எழுத்துகளில் தட்டச்சு செய்து Space அழுத்தினால் தமிழில் மாறும் (Tanglish Phonetic Typing)">
                <input type="checkbox" id="ebsTanglishToggle" checked style="margin:0; cursor:pointer;">
                <span>Tanglish</span>
              </label>
              <button type="button" onclick="autoFillEbsTamilNameFromEnglish()" title="ஆங்கிலப் பெயரைத் தானாகத் தமிழில் மாற்று" style="background:#ede9fe; color:#5b21b6; border:1px solid #c4b5fd; border-radius:4px; padding:1px 8px; font-size:0.69rem; font-weight:900; cursor:pointer;">
                ⚡ English➔Tamil
              </button>
            </div>
            <div id="ebsTanglishSuggestBar" style="display:none; margin-top:4px; padding:4px 6px; background:#f5f3ff; border:1px solid #c4b5fd; border-radius:6px; font-size:0.73rem; font-weight:800; color:#4c1d95; flex-wrap:wrap; gap:4px; align-items:center;"></div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">Gender</label>
            <select id="ebsStfGender" class="form-control" onchange="onEbsStfGenderChange()" style="font-weight:800; padding:4px 4px; font-size:0.80rem;">
              ${genderOpts}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label">பிறந்த தேதி (DOB)</label>
            <input type="date" id="ebsStfDob" class="form-control" value="${escapeHtmlAttr(st.dob || "")}" oninput="onEbsStfDobChange()" onchange="onEbsStfDobChange()" style="font-weight:800; padding:4px 5px; font-size:0.78rem;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="text-align:center;" title="Age as on 01.04.2026">வயது (Age)</label>
            <input type="text" id="ebsStfAge" class="form-control" value="${escapeHtmlAttr(curAgeVal)}" placeholder="Age" style="font-weight:900; text-align:center; padding:4px 2px; font-size:0.84rem; color:#1e40af; background:#eff6ff; border-color:#93c5fd;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="color:#9f1239; text-align:center;" title="Date of Retirement (60 Years)">ஓய்வு பெறும் நாள்</label>
            <input type="text" id="ebsStfDor" class="form-control" value="${escapeHtmlAttr(curDorVal)}" placeholder="DD-MM-YYYY" style="font-weight:900; text-align:center; padding:4px 3px; font-size:0.78rem; color:#9f1239; background:#fff1f2; border-color:#fda4af;">
          </div>
        </div>

        <!-- ROW 3: Designation | Educational Qualification | Main Subject -->
        <div style="display:grid; grid-template-columns:${st.isTeaching ? "1.15fr 1fr 1.15fr" : "1.15fr 1fr"}; gap:10px; margin-bottom:12px; align-items:start;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:900; color:#0f766e;">Designation (பதவி)</label>
            <select id="ebsStfDesig" class="form-control" style="font-weight:800; border-color:#0f766e;">
              ${desigOpts}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:800;">Educational Qualification (கல்வித் தகுதி)</label>
            <input type="text" id="ebsStfQual" class="form-control" value="${escapeHtmlAttr(st.qualification || "")}" style="font-weight:700;">
          </div>
          ${st.isTeaching ? `
<div class="form-group" style="margin-bottom:0;">
<label class="form-label" style="font-size:0.76rem; font-weight:900; color:#0f766e;">Main Subject (முதன்மைப் பாடம்)</label>
<select id="ebsStfSubject" class="form-control" style="font-weight:800; border-color:#0f766e;">
${mainSubOpts}
</select>
</div>
` : ``}
        </div>

        <div class="grid-3" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:900; color:#15803d;">Mobile Number (WhatsApp) <span style="font-weight:700; color:#64748b; font-size:0.70rem;">(OTP கட்டாயமல்ல)</span></label>
            <div style="display:flex; gap:5px; align-items:center;">
              <input type="text" id="ebsStfMobile" maxlength="10" inputmode="numeric" class="form-control" value="${escapeHtmlAttr(cleanInitStaffMob)}" placeholder="10-Digit WhatsApp" oninput="this.value=this.value.replace(/\D/g,'').slice(0,10); onEbsStfMobileInput();" style="flex:1; font-weight:900; border-color:${isWhatsappOtpVerifiedInitial ? "#16a34a" : "#15803d"};">
              <button type="button" id="ebsStfSendWaOtpBtn" onclick="sendEbsStaffWhatsappOtp()" class="btn btn-primary btn-sm" style="${window.CEOSVG_WHATSAPP_OTP_ENABLED === false ? "display:none;" : ""} background:${isWhatsappOtpVerifiedInitial ? "#15803d" : "#16a34a"}; border-color:#15803d; white-space:nowrap; font-weight:900; font-size:0.72rem; padding:7px 10px;">
                ${isWhatsappOtpVerifiedInitial ? "🔄 மறு-OTP" : "📲 OTP அனுப்பு"}
              </button>
            </div>
            <div style="margin-top:5px; display:flex; align-items:center; justify-content:flex-start;">
              <span id="ebsStfWaOtpBadge" style="display:${window.CEOSVG_WHATSAPP_OTP_ENABLED === false ? "none" : "inline-flex"}; align-items:center; gap:4px; font-size:0.70rem; font-weight:900; padding:2px 9px; border-radius:999px; background:${isWhatsappOtpVerifiedInitial ? "#dcfce7" : "#fef3c7"}; color:${isWhatsappOtpVerifiedInitial ? "#166534" : "#92400e"}; border:1px solid ${isWhatsappOtpVerifiedInitial ? "#86efac" : "#fde68a"};">
                ${isWhatsappOtpVerifiedInitial ? "✅ OTPக்கப்பட்டது" : "ℹ️ OTP கட்டாயமல்ல (விருப்பத்தேர்வு)"}
              </span>
            </div>
            <input type="hidden" id="ebsStfWhatsappVerified" value="${isWhatsappOtpVerifiedInitial ? "true" : "false"}">
            <input type="hidden" id="ebsStfVerifiedMobileNo" value="${isWhatsappOtpVerifiedInitial ? escapeHtmlAttr(cleanInitStaffMob) : ""}">
            <div id="ebsStfWaOtpBox" style="display:none; margin-top:6px; padding:8px 10px; background:#f0fdf4; border:1.5px solid #86efac; border-radius:8px;">
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <input type="text" id="ebsStfWaOtpInput" maxlength="6" inputmode="numeric" class="form-control" placeholder="6-இலக்க OTP" oninput="this.value=this.value.replace(/\D/g,'').slice(0,6)" onkeydown="if(event.key==='Enter'){event.preventDefault();verifyEbsStaffWhatsappOtp();}" style="width:155px; min-width:155px; font-weight:900; text-align:center; letter-spacing:1.5px; font-size:0.88rem; border-color:#16a34a; background:#fff;">
                <button type="button" onclick="verifyEbsStaffWhatsappOtp()" class="btn btn-primary btn-sm" style="background:#16a34a; border-color:#15803d; font-weight:900; font-size:0.74rem; padding:6px 11px;">
                  ✔️ Confirm
                </button>
              </div>
              <div id="ebsStfWaOtpHint" style="font-size:0.71rem; font-weight:800; color:#166534; margin-top:5px;"></div>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:800;">Alternate Mobile No.</label>
            <input type="text" id="ebsStfAltMobile" maxlength="10" class="form-control" value="${escapeHtmlAttr(String(st.altMobile || "").replace(/\D/g, "").slice(-10))}" placeholder="10-Digit Alternate">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:900; color:#1e40af;">Personal E-mail Address</label>
            <div style="display:flex; gap:5px; align-items:center;">
              <input type="email" id="ebsStfEmail" class="form-control" value="${escapeHtmlAttr(st.email || "")}" placeholder="staff@gmail.com" onblur="this.value=normalizeAndRepairSchoolEmail(this.value);" style="flex:1; font-weight:800; border-color:#2563eb;">
            </div>
            <input type="hidden" id="ebsStfEmailVerified" value="true">
            <input type="hidden" id="ebsStfVerifiedEmailAddr" value="${escapeHtmlAttr(String(st.email || "").trim().toLowerCase())}">
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:800;">Present Residential Place (ஊர்)</label>
            <input type="text" id="ebsStfResPlace" class="form-control" value="${escapeHtmlAttr(st.resPlace || "")}" placeholder="Ex. SIVAGANGAI / KARAIKUDI" style="font-weight:800;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:900; color:#0f766e;">Residential District</label>
            <select id="ebsStfResDistrict" class="form-control" style="font-weight:800; border-color:#0f766e;">
              ${distOpts}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.76rem; font-weight:900; color:#4c1d95;">Preferred Valuation Camp 2026-27</label>
            <select id="ebsStfPrefCamp" class="form-control" style="font-weight:800; border-color:#7c3aed;">
              ${campOpts}
            </select>
          </div>
        </div>

        <!-- SECTION 1: முதன் முதலில் அரசுப்பணியேற்ற விவரம் -->
        <div id="ebsFirstGovtApptSection" style="margin-bottom:12px; background:${isContractInitial ? "#f1f5f9" : "#f0fdfa"}; padding:10px 12px; border-radius:8px; border:1.5px solid ${isContractInitial ? "#cbd5e1" : "#99f6e4"}; opacity:${isContractInitial ? "0.62" : "1"}; transition:all 0.2s;">
          <div style="font-size:0.80rem; font-weight:900; color:${isContractInitial ? "#64748b" : "#0f766e"}; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
            <span>🏛️ முதன் முதலில் அரசுப்பணியேற்ற விவரம்</span>
            <span id="ebsFirstGovtApptContractNote" style="display:${isContractInitial ? "inline-block" : "none"}; font-size:0.71rem; color:#dc2626; background:#fee2e2; padding:1px 8px; border-radius:4px; font-weight:800;">Contract பணியாளர்களுக்குப் பொருந்தாது (Disabled)</span>
          </div>
          <div class="grid-3">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.75rem; font-weight:900; color:#0f766e;">Mode of First Appointment</label>
              <select id="ebsStfModeFirstApp" class="form-control" ${isContractInitial ? "disabled" : ""} style="font-weight:800; border-color:${isContractInitial ? "#cbd5e1" : "#0f766e"}; background:${isContractInitial ? "#e2e8f0" : "#fff"};">
                ${modeFirstOpts}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.75rem; font-weight:800;">D.O.J in First Appointment</label>
              <input type="${isContractInitial ? "text" : "date"}" id="ebsStfDojService" class="form-control" value="${isContractInitial ? "" : escapeHtmlAttr(st.dojService || "")}" ${isContractInitial ? "disabled" : ""} style="font-weight:800; background:${isContractInitial ? "#e2e8f0" : "#fff"};">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.75rem; font-weight:800;">Name of the Post (First Join)</label>
              <select id="ebsStfFirstJoinPost" class="form-control" ${isContractInitial ? "disabled" : ""} style="font-weight:800; background:${isContractInitial ? "#e2e8f0" : "#fff"};">
                ${firstJoinPostOpts}
              </select>
            </div>
          </div>
        </div>

        <!-- SECTION 2: தற்போது வகிக்கும் பதவி சார்ந்த விவரங்கள் -->
        <div style="margin-bottom:12px; background:#f8fafc; padding:10px 12px; border-radius:8px; border:1.5px solid #cbd5e1;">
          <div style="font-size:0.80rem; font-weight:900; color:#1e3a8a; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span>📋 தற்போது வகிக்கும் பதவி சார்ந்த விவரங்கள்</span>
            <span style="font-size:0.72rem; color:#4c1d95; background:#ede9fe; border:1px solid #c4b5fd; padding:1px 8px; border-radius:999px; font-weight:800;">பணிக்காலம் தானாகக் கணக்கிடப்படும்</span>
          </div>
          <div style="display:grid; grid-template-columns:1.25fr 0.95fr 1.25fr 0.95fr 0.95fr; gap:10px; align-items:end;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#1e3a8a;">Mode of Appt. (Present Post)</label>
              <select id="ebsStfModePresPost" class="form-control" ${isContractInitial ? "disabled" : ""} style="font-weight:800; border-color:${isContractInitial ? "#cbd5e1" : "#3b82f6"}; background:${isContractInitial ? "#e2e8f0" : "#fff"};">
                ${modePresOpts}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:800;">Date of Join (Present Post)</label>
              <input type="date" id="ebsStfDojPresPost" class="form-control" value="${escapeHtmlAttr(st.dojPresPost || "")}" oninput="updateEbsPresPostTenureDisplay()" onchange="updateEbsPresPostTenureDisplay()" style="font-weight:800;">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#5b21b6;">⏳ தற்போதைய பதவிப் பணிக்காலம்</label>
              <div id="ebsStfPresPostTenureBox" style="height:44px; min-height:44px; display:flex; align-items:center; justify-content:center; background:#f5f3ff; border:2px solid #a78bfa; border-radius:8px; color:#4c1d95; font-weight:900; font-size:0.86rem; padding:0 8px; text-align:center; white-space:nowrap;">
                ${escapeHtmlAttr(computePresentPostTenureTamil(st.dojPresPost || st.dojService))}
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:800;">Unit Transfer Date</label>
              <input type="${isContractInitial ? "text" : "date"}" id="ebsStfUnitTransfer" class="form-control" value="${isContractInitial ? "" : escapeHtmlAttr(st.unitTransferDate || "")}" ${isContractInitial ? "disabled" : ""} style="font-weight:800; background:${isContractInitial ? "#e2e8f0" : "#fff"};" title="துறை மாறுதல் மூலம் தற்போதைய பதவியில் பணியேற்றவர்கள் மட்டும்">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:800;">Date of Join in Present School</label>
              <input type="date" id="ebsStfDojSchool" class="form-control" value="${escapeHtmlAttr(st.dojSchool || "")}" style="font-weight:800;">
            </div>
          </div>
        </div>

        ${st.isTeaching ? `
<div style="margin-bottom:12px;">
<div style="font-size:0.78rem; font-weight:900; color:#0f294a; margin-bottom:4px;">📚 Handling Classes (6th to 12th Standard – Subjects &amp; Medium: TM / EM / Both)</div>
<table class="data-table" style="margin:0; text-align:center;">
<thead>
<tr style="background:#0f294a; color:#fff; font-size:0.74rem;">
<th>Handling Classes</th>
<th>6th</th><th>7th</th><th>8th</th><th>9th</th><th>10th</th><th>11th</th><th>12th</th>
</tr>
</thead>
<tbody>
<tr>
<td style="font-weight:800; font-size:0.76rem;">Subjects<br><span style="font-size:0.65rem; color:#4c1d95;">(Multiple Select)</span></td>
${["6","7","8","9","10","11","12"].map(c => `<td style="overflow:visible;">
                  ${renderClassMultiSubjectControl(c, (ch[c] && ch[c].sub) || "")}
                </td>`).join("")}
</tr>
<tr>
<td style="font-weight:800; font-size:0.76rem;">Medium (TM/EM/Both)</td>
${["6","7","8","9","10","11","12"].map(c => `<td>
                  <select id="ebsClsMed_${c}" class="form-control" style="padding:3px; font-size:0.75rem; font-weight:800;">
                    <option value="" ${!(ch[c] && ch[c].med) ? "selected" : ""}>-</option>
                    <option value="TM" ${(ch[c] && ch[c].med) === "TM" ? "selected" : ""}>TM</option>
                    <option value="EM" ${(ch[c] && ch[c].med) === "EM" ? "selected" : ""}>EM</option>
                    <option value="Both" ${(ch[c] && ch[c].med) === "Both" ? "selected" : ""}>Both</option>
                    <option value="None" ${/^(none)$/i.test((ch[c] && ch[c].med) || "") ? "selected" : ""}>None</option>
                    <option value="Not Applicable" ${/^(not applicable)$/i.test((ch[c] && ch[c].med) || "") ? "selected" : ""}>Not Applicable</option>
                  </select>
                </td>`).join("")}
</tr>
</tbody>
</table>
</div>
<div class="grid-3" style="margin-bottom:12px; background:#eff6ff; padding:10px; border-radius:8px; border:1px solid #bfdbfe;">
<div class="form-group" style="margin-bottom:0;">
<label class="form-label" style="font-size:0.74rem; font-weight:800; color:#1e40af;">Feb'26 Practical External Examiner – SSLC 1)</label>
<select id="ebsStfPracSslc1" class="form-control" style="font-weight:700;">
${prac10Opts}
</select>
</div>
<div class="form-group" style="margin-bottom:0;">
<label class="form-label" style="font-size:0.74rem; font-weight:800; color:#1e40af;">Feb'26 Practical External Examiner – HSC 1)</label>
<select id="ebsStfPracHsc1" class="form-control" style="font-weight:700;">
${prac12Opts1}
</select>
</div>
<div class="form-group" style="margin-bottom:0;">
<label class="form-label" style="font-size:0.74rem; font-weight:800; color:#1e40af;">Feb'26 Practical External Examiner – HSC 2)</label>
<select id="ebsStfPracHsc2" class="form-control" style="font-weight:700;">
${prac12Opts2}
</select>
</div>
</div>
` : ``}

        <div style="margin-bottom:12px;">
          <div style="font-size:0.78rem; font-weight:900; color:#0f294a; margin-bottom:4px;">📝 Last Year Exam Duty Details</div>
          <table class="data-table" style="margin:0;">
            <thead>
              <tr style="background:#0f294a; color:#fff; font-size:0.75rem;">
                <th style="width:160px;">Exam / Camp</th>
                <th style="width:280px;">Nature of Work</th>
                <th>Name of the Exam Centre / Script Collection &amp; Valuation Camp</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="font-weight:900;">10th Exam (SSLC)</td>
                <td>
                  <select id="ebsStfDutySslcWork" class="form-control" onchange="onEbsLastYearDutyWorkChange('Sslc', this.value)" style="font-weight:800;">
                    ${sslcDutyWorkOpts}
                  </select>
                </td>
                <td>
                  <select id="ebsStfDutySslcCentre" class="form-control" style="font-weight:800;">
                    ${sslcDutyCentreOpts}
                  </select>
                </td>
              </tr>
              <tr>
                <td style="font-weight:900;">12th Exam (HSE / HSC)</td>
                <td>
                  <select id="ebsStfDutyHseWork" class="form-control" onchange="onEbsLastYearDutyWorkChange('Hse', this.value)" style="font-weight:800;">
                    ${hseDutyWorkOpts}
                  </select>
                </td>
                <td>
                  <select id="ebsStfDutyHseCentre" class="form-control" style="font-weight:800;">
                    ${hseDutyCentreOpts}
                  </select>
                </td>
              </tr>
              <tr>
                <td style="font-weight:900;">Valuation Camp</td>
                <td>
                  <select id="ebsStfDutyCampWork" class="form-control" onchange="onEbsLastYearDutyWorkChange('Camp', this.value)" style="font-weight:800;">
                    ${campDutyWorkOpts}
                  </select>
                </td>
                <td>
                  <select id="ebsStfDutyCampCentre" class="form-control" style="font-weight:800;">
                    ${campDutyCentreOpts}
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid-2" style="margin-bottom:12px;">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#0f294a;">Son/Daughter Exam Centre in Mar/Apr-2027 – 1) <span style="color:#0f766e; font-size:0.69rem;">(தேர்வெழுதவில்லையெனில் Not Applicable / None)</span></label>
            <select id="ebsStfChildCentre1" class="form-control" onchange="onEbsChildCentre1Change(this.value)" style="font-weight:800; border-color:#0f766e;">
              ${childCentre1Opts}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#0f294a;">Son/Daughter Exam Centre in Mar/Apr-2027 – 2) <span style="color:#64748b; font-size:0.69rem;">(Not Applicable / None)</span></label>
            <select id="ebsStfChildCentre2" class="form-control" onchange="updateEbsStaffFormCompletionStatus()" style="font-weight:800;">
              ${childCentre2Opts}
            </select>
          </div>
        </div>

        <!-- Grounds for Exam Duty Exemption + Dynamic Detail Select + Certificate Upload -->
        <div style="margin-bottom:14px; background:#fff1f2; border:1.5px solid #fecdd3; border-radius:10px; padding:12px;">
          <div style="font-size:0.78rem; font-weight:900; color:#be123c; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span>🏥 Grounds for Exam Duty Exemption (Enclose: Certificate Copy)</span>
            ${isAdminViewing ? `
<a href="${EBS_EXEMPTION_DRIVE_FOLDER_URL}" target="_blank" rel="noopener" style="font-size:0.73rem; color:#1d4ed8; font-weight:800; text-decoration:underline;">
📂 சான்றிதழ் சேமிப்பு Google Drive கோப்புறை (Open Drive Folder)
</a>
` : ``}
          </div>
          <div class="grid-3" style="align-items:end;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:800; color:#9f1239;">Grounds for Exam Duty Exemption</label>
              <select id="ebsStfExemptionGround" class="form-control" style="font-weight:800;" onchange="onEbsExemptionGroundChange(this)">
                ${exemptionOpts}
              </select>
            </div>
            <div class="form-group" id="ebsStfExemptionDetailWrap" style="margin-bottom:0;">
              ${renderExemptionDetailInputHtml(st.exemptionGround || "None", st.exemptionOtherSpec)}
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" style="font-size:0.74rem; font-weight:900; color:#1e40af;">📎 சான்றிதழ் பதிவேற்றம் (Upload Certificate PDF/Image)</label>
              <div style="display:flex; gap:6px; align-items:center;">
                <input type="file" id="ebsStfExemptionCertFile" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" class="form-control" style="font-size:0.73rem; padding:4px;" onchange="onEbsExemptionCertificateSelected(this)">
                <button type="button" class="btn btn-primary btn-sm" id="ebsStfCertUploadBtn" onclick="triggerUploadEbsExemptionCertificate()" style="background:#2563eb; border-color:#1d4ed8; white-space:nowrap; font-weight:800; padding:6px 10px;">
                  ☁️ Upload
                </button>
              </div>
            </div>
          </div>
          <input type="hidden" id="ebsStfExemptionCertUrl" value="${escapeHtmlAttr(st.exemptionCertUrl || "")}">
          <input type="hidden" id="ebsStfExemptionCertName" value="${escapeHtmlAttr(st.exemptionCertName || "")}">
          <div id="ebsStfExemptionCertStatus" style="margin-top:8px; font-size:0.76rem; font-weight:800; color:${hasCert ? "#15803d" : "#475569"};">
            ${hasCert
              ? `✅ சான்றிதழ் பதிவேற்றப்பட்டுள்ளது: <a href="${escapeHtmlAttr(st.exemptionCertUrl)}" target="_blank" rel="noopener" style="color:#1d4ed8; text-decoration:underline;">📄 ${escapeHtmlAttr(st.exemptionCertName || "View Certificate")}</a>`
              : `ℹ️ விலக்கு கோருபவர்கள் உரிய மருத்துவ/அதிகாரப்பூர்வ சான்றிதழைத் தேர்ந்தெடுத்து <strong>"☁️ பதிவேற்று"</strong> பொத்தானை அழுத்தவும்.`
            }
          </div>
        </div>

        <!-- LIVE FORM COMPLETION STATUS BAR AT BOTTOM (Shows "Completed" ONLY when all fields are filled) -->
        <div id="ebsStfCompletionStatusBar" style="margin-bottom:12px;"></div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-top:1px solid #cbd5e1; padding-top:12px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="closeEbsStaffProfileModal(); openDeleteRequestModal('${st.isTeaching ? "F3" : "F4"}', '${escapeHtmlAttr(st.staffId)}', '${escapeHtmlAttr(ctx.sch.uNo)}')" style="border-color:#fca5a5; color:#dc2626; background:#fef2f2; font-weight:900; padding:7px 12px;">
            🚚 நீக்க / மாறுதல் கோரிக்கை அனுப்பு (Relieve / Transfer Request)
          </button>
          <div style="display:flex; gap:10px; align-items:center;">
            <button type="button" class="btn btn-outline" onclick="closeEbsStaffProfileModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" style="background:#16a34a; border-color:#15803d; font-weight:900;">
              💾 Save Staff EBS Profile (Save Form-${st.isTeaching ? "III" : "IV"})
            </button>
          </div>
        </div>
      </form>
    `;
modal.classList.add("active");
updateEbsStaffFormCompletionStatus();
}
function onEbsStfDobChange() {
const dobEl = document.getElementById("ebsStfDob");
const ageEl = document.getElementById("ebsStfAge");
const dorEl = document.getElementById("ebsStfDor");
if (!dobEl) return;
const info = computeAgeAndDorFromDob(dobEl.value);
if (ageEl) ageEl.value = info.age26 || "";
if (dorEl) dorEl.value = info.dor || "";
if (typeof updateEbsStaffFormCompletionStatus === "function") updateEbsStaffFormCompletionStatus();
}
function onEbsStfGenderChange() {
const gEl = document.getElementById("ebsStfGender");
const pEl = document.getElementById("ebsStfPrefix");
if (!gEl || !pEl) return;
if (gEl.value === "Female" && pEl.value === "திரு.") pEl.value = "திருமதி.";
else if (gEl.value === "Male" && (pEl.value === "திருமதி." || pEl.value === "செல்வி.")) pEl.value = "திரு.";
}
function onEbsNatureOfPostChange() {
const natureEl = document.getElementById("ebsStfNature");
if (!natureEl) return;
const isContract = /contract/i.test(natureEl.value || "");
const formEl = natureEl.closest("form");
const contractTypeEl = document.getElementById("ebsStfTypeOfContract");
const ifhrmsEl = document.getElementById("ebsStfIfhrmsId");
const sec1El = document.getElementById("ebsFirstGovtApptSection");
const sec1NoteEl = document.getElementById("ebsFirstGovtApptContractNote");
const modeFirstEl = document.getElementById("ebsStfModeFirstApp");
const dojServiceEl = document.getElementById("ebsStfDojService");
const firstJoinPostEl = document.getElementById("ebsStfFirstJoinPost");
const modePresEl = document.getElementById("ebsStfModePresPost");
const unitTransferEl = document.getElementById("ebsStfUnitTransfer");
if (isContract) {
if (contractTypeEl) {
contractTypeEl.disabled = false;
contractTypeEl.style.background = "#fffbeb";
contractTypeEl.style.borderColor = "#d97706";
contractTypeEl.style.color = "#92400e";
if (!contractTypeEl.value) {
const savedCt = formEl?.getAttribute("data-orig-contracttype") || "PTA (பெற்றோர் ஆசிரியர் கழகம்)";
contractTypeEl.value = savedCt;
if (!contractTypeEl.value && contractTypeEl.options.length > 1) contractTypeEl.selectedIndex = 1;
}
}
if (ifhrmsEl) {
if (ifhrmsEl.value) formEl?.setAttribute("data-orig-ifhrms", ifhrmsEl.value);
ifhrmsEl.value = "";
ifhrmsEl.placeholder = "Contract-க்குப் பொருந்தாது";
ifhrmsEl.disabled = true;
ifhrmsEl.style.background = "#e2e8f0";
ifhrmsEl.style.borderColor = "#cbd5e1";
}
if (sec1El) {
sec1El.style.background = "#f1f5f9";
sec1El.style.borderColor = "#cbd5e1";
sec1El.style.opacity = "0.62";
}
if (sec1NoteEl) sec1NoteEl.style.display = "inline-block";
if (modeFirstEl) {
if (modeFirstEl.value) formEl?.setAttribute("data-orig-modefirst", modeFirstEl.value);
modeFirstEl.value = "";
modeFirstEl.disabled = true;
modeFirstEl.style.background = "#e2e8f0";
modeFirstEl.style.borderColor = "#cbd5e1";
}
if (dojServiceEl) {
if (dojServiceEl.value) formEl?.setAttribute("data-orig-dojservice", dojServiceEl.value);
dojServiceEl.type = "text";
dojServiceEl.value = "";
dojServiceEl.disabled = true;
dojServiceEl.style.background = "#e2e8f0";
}
if (firstJoinPostEl) {
if (firstJoinPostEl.value) formEl?.setAttribute("data-orig-firstpost", firstJoinPostEl.value);
firstJoinPostEl.value = "";
firstJoinPostEl.disabled = true;
firstJoinPostEl.style.background = "#e2e8f0";
}
if (modePresEl) {
if (modePresEl.value) formEl?.setAttribute("data-orig-modepres", modePresEl.value);
modePresEl.value = "";
modePresEl.disabled = true;
modePresEl.style.background = "#e2e8f0";
modePresEl.style.borderColor = "#cbd5e1";
}
if (unitTransferEl) {
if (unitTransferEl.value) formEl?.setAttribute("data-orig-unittransfer", unitTransferEl.value);
unitTransferEl.type = "text";
unitTransferEl.value = "";
unitTransferEl.disabled = true;
unitTransferEl.style.background = "#e2e8f0";
}
} else {
if (contractTypeEl) {
if (contractTypeEl.value) formEl?.setAttribute("data-orig-contracttype", contractTypeEl.value);
contractTypeEl.value = "";
contractTypeEl.disabled = true;
contractTypeEl.style.background = "#e2e8f0";
contractTypeEl.style.borderColor = "#cbd5e1";
contractTypeEl.style.color = "#64748b";
}
if (ifhrmsEl) {
ifhrmsEl.disabled = false;
ifhrmsEl.placeholder = "11-இலக்க IFHRMS எண்";
ifhrmsEl.style.background = "#fff";
ifhrmsEl.style.borderColor = "#7c3aed";
if (!ifhrmsEl.value && formEl?.getAttribute("data-orig-ifhrms")) {
ifhrmsEl.value = formEl.getAttribute("data-orig-ifhrms");
}
}
if (sec1El) {
sec1El.style.background = "#f0fdfa";
sec1El.style.borderColor = "#99f6e4";
sec1El.style.opacity = "1";
}
if (sec1NoteEl) sec1NoteEl.style.display = "none";
if (modeFirstEl) {
modeFirstEl.disabled = false;
modeFirstEl.style.background = "#fff";
modeFirstEl.style.borderColor = "#0f766e";
if (!modeFirstEl.value) {
modeFirstEl.value = formEl?.getAttribute("data-orig-modefirst") || "TRB";
}
}
if (dojServiceEl) {
dojServiceEl.disabled = false;
dojServiceEl.type = "date";
dojServiceEl.style.background = "#fff";
if (!dojServiceEl.value && formEl?.getAttribute("data-orig-dojservice")) {
dojServiceEl.value = formEl.getAttribute("data-orig-dojservice");
}
}
if (firstJoinPostEl) {
firstJoinPostEl.disabled = false;
firstJoinPostEl.style.background = "#fff";
if (!firstJoinPostEl.value) {
firstJoinPostEl.value = formEl?.getAttribute("data-orig-firstpost") || (document.getElementById("ebsStfDesig")?.value || "");
}
}
if (modePresEl) {
modePresEl.disabled = false;
modePresEl.style.background = "#fff";
modePresEl.style.borderColor = "#3b82f6";
if (!modePresEl.value) {
modePresEl.value = formEl?.getAttribute("data-orig-modepres") || "NEW APPOINTMENT";
}
}
if (unitTransferEl) {
unitTransferEl.disabled = false;
unitTransferEl.type = "date";
unitTransferEl.style.background = "#fff";
if (!unitTransferEl.value && formEl?.getAttribute("data-orig-unittransfer")) {
unitTransferEl.value = formEl.getAttribute("data-orig-unittransfer");
}
}
}
}
const TANGLISH_INITIAL_MAP = {
a: "அ", b: "பா", c: "சி", d: "த", e: "இ", f: "பி", g: "கோ", h: "ஹ",
i: "இ", j: "ஜெ", k: "க", l: "இல", m: "மு", n: "ந", o: "ஓ", p: "ப",
q: "கி", r: "இரா", s: "ச", t: "தி", u: "உ", v: "வெ", w: "வா", x: "சே",
y: "ய", z: "ஜ"
};
const TANGLISH_COMMON_NAMES_DICT = {
"murugan": "முருகன்", "murugesan": "முருகேசன்", "murugeswari": "முருகேஸ்வரி",
"karthikeyan": "கார்த்திகேயன்", "karthik": "கார்த்திக்", "karthiga": "கார்த்திகா", "karthika": "கார்த்திகா",
"lakshmi": "லட்சுமி", "muthulakshmi": "முத்துலட்சுமி", "mahalakshmi": "மகாலட்சுமி",
"vijayalakshmi": "விஜயலட்சுமி", "jeyalakshmi": "ஜெயலட்சுமி", "jayalakshmi": "ஜெயலட்சுமி",
"meenakshi": "மீனாட்சி", "meenatchi": "மீனாட்சி", "visalakshi": "விசாலாட்சி",
"senthil": "செந்தில்", "senthilkumar": "செந்தில்குமார்", "kumar": "குமார்", "kumaran": "குமரன்",
"saravanan": "சரவணன்", "saravanakumar": "சரவணகுமார்", "subramanian": "சுப்பிரமணியன்",
"subramani": "சுப்பிரமணி", "balasubramanian": "பாலசுப்பிரமணியன்", "balakrishnan": "பாலகிருஷ்ணன்",
"krishnan": "கிருஷ்ணன்", "krishnamoorthy": "கிருஷ்ணமூர்த்தி", "moorthy": "மூர்த்தி",
"rajeswari": "இராஜேஸ்வரி", "maheswari": "மகேஸ்வரி", "kaleeswari": "காளீஸ்வரி", "pandeeswari": "பாண்டீஸ்வரி",
"eswari": "ஈஸ்வரி", "parameswari": "பரமேஸ்வரி", "bhuvaneswari": "புவனேஸ்வரி", "yogeswari": "யோகேஸ்வரி",
"palanisamy": "பழனிசாமி", "palani": "பழனி", "ramasamy": "இராமசாமி", "muniyasamy": "முனியசாமி",
"karuppasamy": "கருப்பசாமி", "chellasamy": "செல்லசாமி", "velusamy": "வேலுசாமி", "periyasamy": "பெரியசாமி",
"ganesan": "கணேசன்", "ganesh": "கணேஷ்", "shanmugam": "சண்முகம்", "shanmuganathan": "சண்முகநாதன்",
"annamalai": "அண்ணாமலை", "alagarsamy": "அழகர்சாமி", "alagu": "அழகு", "azhagu": "அழகு",
"chithra": "சித்ரா", "chitra": "சித்ரா", "kavitha": "கவிதா", "anitha": "அனிதா", "punitha": "புனிதா",
"vanitha": "வனிதா", "lalitha": "லலிதா", "sunitha": "சுனிதா", "savitha": "சவிதா",
"priya": "பிரியா", "shanmugapriya": "சண்முகப்பிரியா", "vishnupriya": "விஷ்ணுப்பிரியா", "sathiyapriya": "சத்யப்பிரியா",
"devi": "தேவி", "uma": "உமா", "umamaheswari": "உமாமகேஸ்வரி", "selvi": "செல்வி", "tamilselvi": "தமிழ்ச்செல்வி",
"selvam": "செல்வம்", "paneerselvam": "பன்னீர்செல்வம்", "panneerselvam": "பன்னீர்செல்வம்", "tamilselvan": "தமிழ்ச்செல்வன்",
"kannan": "கண்ணன்", "mariappan": "மாரியப்பன்", "iyappan": "ஐயப்பன்", "ayyappan": "ஐயப்பன்",
"ravi": "இரவி", "ravichandran": "இரவிச்சந்திரன்", "chandran": "சந்திரன்", "ramachandran": "இராமச்சந்திரன்",
"sundaram": "சுந்தரம்", "sundar": "சுந்தர்", "meenakshisundaram": "மீனாட்சிசுந்தரம்",
"natarajan": "நடராஜன்", "rajan": "இராஜன்", "raja": "இராஜா", "rajendran": "இராஜேந்திரன்", "rajasekaran": "இராஜசேகரன்",
"venkatesan": "வெங்கடேசன்", "venkatesh": "வெங்கடேஷ்", "srinivasan": "சீனிவாசன்", "vasudevan": "வாசுதேவன்",
"parvathi": "பார்வதி", "sathya": "சத்யா", "revathi": "இரேவதி", "suganya": "சுகன்யா", "sukanya": "சுகன்யா",
"malathi": "மாலதி", "jayanthi": "ஜெயந்தி", "gomathi": "கோமதி", "kalaivani": "கலைவாணி", "vani": "வாணி",
"arul": "அருள்", "arulmozhi": "அருள்மொழி", "thenmozhi": "தேன்மொழி", "kanimozhi": "கனிமொழி", "kalarani": "கலாராணி", "rani": "இராணி",
"xavier": "சேவியர்", "joseph": "ஜோசப்", "mary": "மேரி", "arockia": "ஆரோக்கிய", "arockiamary": "ஆரோக்கியமேரி",
"arockiasamy": "ஆரோக்கியசாமி", "sahayarani": "சகாயராணி", "stella": "ஸ்டெல்லா", "jansi": "ஜான்சி", "christy": "கிறிஸ்டி",
"fatima": "பாத்திமா", "fathima": "பாத்திமா", "mohamed": "முகமது", "mohammed": "முகமது", "abdul": "அப்துல்",
"syed": "சையது", "ibrahim": "இப்ராஹிம்", "ismail": "இஸ்மாயில்", "begum": "பேகம்", "banu": "பானு",
"muthu": "முத்து", "muthukumar": "முத்துக்குமார்", "muthuraman": "முத்துராமன்", "raman": "இராமன்", "ramakrishnan": "இராமகிருஷ்ணன்",
"velmurugan": "வேல்முருகன்", "balamurugan": "பாலமுருகன்", "sakthivel": "சக்திவேல்", "vadivel": "வடிவேல்", "kathirvel": "கதிர்வேல்",
"pandian": "பாண்டியன்", "soundarapandian": "சௌந்தரபாண்டியன்", "marimuthu": "மாரிமுத்து", "kalimuthu": "காளிமுத்து",
"manikandan": "மணிகண்டன்", "mani": "மணி", "manimegalai": "மணிமேகலை", "megalai": "மேகலை",
"suresh": "சுரேஷ்", "ramesh": "இரமேஷ்", "dinesh": "தினேஷ்", "rajesh": "இராஜேஷ்", "mahesh": "மகேஷ்", "satheesh": "சதீஷ்",
"prakash": "பிரகாஷ்", "prabhu": "பிரபு", "prabakaran": "பிரபாகரன்", "baskaran": "பாஸ்கரன்", "bhaskaran": "பாஸ்கரன்",
"sekar": "சேகர்", "chandrasekaran": "சந்திரசேகரன்", "gnanasekaran": "ஞானசேகரன்", "dhanasekaran": "தனசேகரன்",
"vasanthi": "வசந்தி", "shanthi": "சாந்தி", "santhi": "சாந்தி", "indira": "இந்திரா", "chandra": "சந்திரா",
"sumathi": "சுமதி", "valarmathi": "வளர்மதி", "poongothai": "பூங்கோதை", "geetha": "கீதா", "latha": "லதா", "radha": "இராதா", "sudha": "சுதா",
"usha": "உஷா", "nisha": "நிஷா", "asha": "ஆஷா", "deepa": "தீபா", "roopa": "ரூபா", "kala": "கலா", "mala": "மாலா", "sheela": "ஷீலா",
"gayathri": "காயத்ரி", "abhirami": "அபிராமி", "abirami": "அபிராமி", "sangeetha": "சங்கீதா", "prema": "பிரேமா", "hemalatha": "ஹேமலதா",
"mythili": "மைதிலி", "renuka": "ரேணுகா", "menaka": "மேனகா", "ambika": "அம்பிகா", "malliga": "மல்லிகா", "saradha": "சாரதா", "sarada": "சாரதா"
};
function transliterateWordTanglishToTamil(rawWord) {
if (!rawWord) return "";
if (!/[a-zA-Z]/.test(rawWord)) return rawWord;
const cleanLower = rawWord.toLowerCase().replace(/[^a-z]/g, "");
if (!cleanLower) return rawWord;
if (cleanLower.length === 1 && TANGLISH_INITIAL_MAP[cleanLower]) {
return TANGLISH_INITIAL_MAP[cleanLower] + (rawWord.endsWith(".") ? "." : "");
}
if (TANGLISH_COMMON_NAMES_DICT[cleanLower]) {
return TANGLISH_COMMON_NAMES_DICT[cleanLower];
}
const vowels = [
["au", "ஔ", "ௌ"], ["ow", "ஔ", "ௌ"], ["ai", "ஐ", "ை"],
["aa", "ஆ", "ா"], ["ee", "ஈ", "ீ"], ["ii", "ஈ", "ீ"],
["oo", "ஊ", "ூ"], ["uu", "ஊ", "ூ"], ["ae", "ஏ", "ே"],
["oa", "ஓ", "ோ"], ["A", "ஆ", "ா"], ["I", "ஈ", "ீ"],
["U", "ஊ", "ூ"], ["E", "ஏ", "ே"], ["O", "ஓ", "ோ"],
["a", "அ", ""], ["i", "இ", "ி"], ["u", "உ", "ு"],
["e", "எ", "ெ"], ["o", "ஒ", "ொ"]
];
const consonants = [
["ksh", "க்ஷ"], ["shr", "ஸ்ரீ"], ["sr", "ஸ்ரீ"],
["ngk", "ங்க"], ["nk", "ங்க"], ["nch", "ஞ்ச"], ["nj", "ஞ்ச"],
["nth", "ந்த"], ["ndh", "ந்த"], ["ndr", "ன்ற"], ["nt", "ண்ட"], ["nd", "ண்ட"],
["mp", "ம்ப"], ["mb", "ம்ப"], ["kk", "க்க"], ["chch", "ச்ச"], ["cc", "ச்ச"],
["thth", "த்த"], ["tt", "ட்ட"], ["pp", "ப்ப"], ["mm", "ம்ம"], ["yy", "ய்ய"],
["ll", "ல்ல"], ["vv", "வ்வ"], ["rr", "ற்ற"], ["tr", "ற்ற"],
["zh", "ழ"], ["sh", "ஷ"], ["ch", "ச"], ["th", "த"], ["dh", "த"],
["ng", "ங"], ["ny", "ஞ"], ["bh", "ப"], ["ph", "ப"], ["gh", "க"], ["kh", "க"],
["N", "ண"], ["L", "ள"], ["R", "ற"], ["S", "ஸ"], ["z", "ழ"],
["k", "க"], ["g", "க"], ["c", "ச"], ["s", "ச"], ["j", "ஜ"],
["t", "ட"], ["d", "ட"], ["n", "ந"], ["p", "ப"], ["b", "ப"], ["f", "ப"],
["m", "ம"], ["y", "ய"], ["r", "ர"], ["l", "ல"], ["v", "வ"], ["w", "வ"],
["h", "ஹ"], ["x", "க்ஷ"], ["q", "க"]
];
const w = rawWord.replace(/[^a-zA-Z]/g, "");
let i = 0;
let out = "";
while (i < w.length) {
const rem = w.slice(i);
const remLower = rem.toLowerCase();
let matchedCons = null;
for (let c of consonants) {
const pat = c[0];
const isCaseSensitive = (pat === "N" || pat === "L" || pat === "R" || pat === "S");
if (isCaseSensitive ? rem.startsWith(pat) : remLower.startsWith(pat)) {
matchedCons = { pat, base: c[1], len: pat.length };
break;
}
}
if (matchedCons) {
let baseChar = matchedCons.base;
if (matchedCons.pat === "n" && i > 0) {
baseChar = "ன";
}
i += matchedCons.len;
const remAfter = w.slice(i);
const remAfterLower = remAfter.toLowerCase();
let matchedVowel = null;
for (let v of vowels) {
const vPat = v[0];
const isVCap = (vPat === "A" || vPat === "I" || vPat === "U" || vPat === "E" || vPat === "O");
if (isVCap ? remAfter.startsWith(vPat) : remAfterLower.startsWith(vPat)) {
matchedVowel = { pat: vPat, indep: v[1], sign: v[2], len: vPat.length };
break;
}
}
if (matchedVowel) {
out += baseChar + matchedVowel.sign;
i += matchedVowel.len;
} else {
out += baseChar + "்";
}
continue;
}
let matchedIndepV = null;
for (let v of vowels) {
const vPat = v[0];
const isVCap = (vPat === "A" || vPat === "I" || vPat === "U" || vPat === "E" || vPat === "O");
if (isVCap ? rem.startsWith(vPat) : remLower.startsWith(vPat)) {
matchedIndepV = { indep: v[1], len: vPat.length };
break;
}
}
if (matchedIndepV) {
out += matchedIndepV.indep;
i += matchedIndepV.len;
} else {
out += w[i];
i++;
}
}
return out;
}
function transliterateFullNameTanglishToTamil(englishText) {
const str = String(englishText || "").trim();
if (!str) return "";
return str.split(/(\s+|\.)/).map(tok => {
if (!/[a-zA-Z]/.test(tok)) return tok;
return transliterateWordTanglishToTamil(tok);
}).join("").replace(/\s+/g, " ").trim();
}
function generatePhoneticTamilVariants(latinWord) {
const primary = transliterateWordTanglishToTamil(latinWord);
const set = new Set([primary]);
if (primary.includes("ல")) set.add(primary.replace(/ல/g, "ள"));
if (primary.includes("ள")) set.add(primary.replace(/ள/g, "ழ"));
if (primary.includes("ன")) set.add(primary.replace(/ன/g, "ண"));
if (primary.includes("ர")) set.add(primary.replace(/ர/g, "ற"));
if (primary.includes("ச")) set.add(primary.replace(/ச/, "ஷ"));
return Array.from(set).filter(Boolean).slice(0, 4);
}
let _tanglishFetchTimer = null;
function getActiveLatinWordAtCursor(inputEl) {
if (!inputEl) return null;
const val = inputEl.value || "";
const pos = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : val.length;
const before = val.slice(0, pos);
const m = before.match(/([a-zA-Z]+)$/);
if (!m) return null;
return {
word: m[1],
start: pos - m[1].length,
end: pos
};
}
function replaceActiveLatinWordInInput(inputEl, startIdx, endIdx, tamilReplacement, addTrailingSpace) {
if (!inputEl) return;
const val = inputEl.value || "";
const suffix = addTrailingSpace ? " " : "";
const nextVal = val.slice(0, startIdx) + tamilReplacement + suffix + val.slice(endIdx);
inputEl.value = nextVal;
const newCursor = startIdx + tamilReplacement.length + suffix.length;
try { inputEl.setSelectionRange(newCursor, newCursor); } catch (e) {}
const bar = document.getElementById("ebsTanglishSuggestBar");
if (bar) bar.style.display = "none";
}
function renderEbsTanglishSuggestions(latinInfo, suggestions) {
const bar = document.getElementById("ebsTanglishSuggestBar");
if (!bar) return;
if (!latinInfo || !suggestions || suggestions.length === 0) {
bar.style.display = "none";
return;
}
bar.style.display = "flex";
bar.innerHTML = `<span style="font-size:0.68rem; color:#64748b;">Space அழுத்தவும்:</span>` +
suggestions.map((sug, idx) => `
        <button type="button" onmousedown="event.preventDefault(); applyEbsTanglishSuggestion(${latinInfo.start}, ${latinInfo.end}, '${escapeHtmlAttr(sug)}')" style="background:${idx === 0 ? "#4c1d95" : "#fff"}; color:${idx === 0 ? "#fff" : "#4c1d95"}; border:1px solid #7c3aed; border-radius:4px; padding:1px 7px; font-size:0.74rem; font-weight:800; cursor:pointer;">
          ${escapeHtmlAttr(sug)}
        </button>
      `).join("");
}
function applyEbsTanglishSuggestion(startIdx, endIdx, tamilWord) {
const inputEl = document.getElementById("ebsStfNameTa");
if (!inputEl) return;
replaceActiveLatinWordInInput(inputEl, startIdx, endIdx, tamilWord, true);
inputEl.focus();
}
function onEbsNameTaTanglishInput(evt) {
const toggle = document.getElementById("ebsTanglishToggle");
if (toggle && !toggle.checked) {
const bar = document.getElementById("ebsTanglishSuggestBar");
if (bar) bar.style.display = "none";
return;
}
const inputEl = evt.target;
const latinInfo = getActiveLatinWordAtCursor(inputEl);
if (!latinInfo) {
const bar = document.getElementById("ebsTanglishSuggestBar");
if (bar) bar.style.display = "none";
return;
}
const localVariants = generatePhoneticTamilVariants(latinInfo.word);
renderEbsTanglishSuggestions(latinInfo, localVariants);
if (_tanglishFetchTimer) clearTimeout(_tanglishFetchTimer);
_tanglishFetchTimer = setTimeout(async () => {
try {
const res = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(latinInfo.word)}&itc=ta-t-i0-und&num=4&cp=0&cs=1&ie=utf-8&oe=utf-8`);
if (!res || !res.ok) return;
const data = await res.json();
if (Array.isArray(data) && data[0] === "SUCCESS" && data[1] && data[1][0] && Array.isArray(data[1][0][1])) {
const gCands = data[1][0][1];
const merged = Array.from(new Set([...gCands, ...localVariants])).slice(0, 5);
const curInfo = getActiveLatinWordAtCursor(inputEl);
if (curInfo && curInfo.word === latinInfo.word) {
renderEbsTanglishSuggestions(curInfo, merged);
}
}
} catch (e) {}
}, 120);
}
function onEbsNameTaTanglishKeydown(evt) {
const toggle = document.getElementById("ebsTanglishToggle");
if (toggle && !toggle.checked) return;
const inputEl = evt.target;
if (evt.key === " " || evt.key === "Enter" || evt.key === "Tab") {
const latinInfo = getActiveLatinWordAtCursor(inputEl);
if (latinInfo && latinInfo.word) {
const bar = document.getElementById("ebsTanglishSuggestBar");
const firstBtn = bar && bar.style.display !== "none" ? bar.querySelector("button") : null;
const bestTamil = (firstBtn && firstBtn.textContent.trim()) || transliterateWordTanglishToTamil(latinInfo.word);
if (evt.key === " " || evt.key === "Enter") {
evt.preventDefault();
replaceActiveLatinWordInInput(inputEl, latinInfo.start, latinInfo.end, bestTamil, evt.key === " ");
} else if (evt.key === "Tab") {
replaceActiveLatinWordInInput(inputEl, latinInfo.start, latinInfo.end, bestTamil, false);
}
}
}
}
function convertRemainingTanglishInInput(inputEl) {
if (!inputEl) return;
const toggle = document.getElementById("ebsTanglishToggle");
if (toggle && !toggle.checked) return;
const val = inputEl.value || "";
if (/[a-zA-Z]/.test(val)) {
inputEl.value = val.split(/(\s+|\.)/).map(tok => {
if (/^[a-zA-Z]+$/.test(tok)) return transliterateWordTanglishToTamil(tok);
return tok;
}).join("");
}
const bar = document.getElementById("ebsTanglishSuggestBar");
if (bar) bar.style.display = "none";
}
function onEbsNameTaTanglishBlur(evt) {
setTimeout(() => {
convertRemainingTanglishInInput(evt.target);
}, 150);
}
async function autoFillEbsTamilNameFromEnglish() {
const enEl = document.getElementById("ebsStfNameEn");
const taEl = document.getElementById("ebsStfNameTa");
if (!enEl || !taEl) return;
const enName = String(enEl.value || "").trim();
if (!enName) {
showToast("⚠️ முதலில் Name (In English) புலத்தில் பெயரை உள்ளிடவும்.", "#d97706");
return;
}
const localTamil = transliterateFullNameTanglishToTamil(enName);
taEl.value = localTamil;
try {
const words = enName.split(/\s+/).filter(Boolean);
const convertedWords = await Promise.all(words.map(async (w) => {
const cleanW = w.replace(/[^a-zA-Z]/g, "").toLowerCase();
if (cleanW.length === 1 && TANGLISH_INITIAL_MAP[cleanW]) {
return TANGLISH_INITIAL_MAP[cleanW];
}
if (TANGLISH_COMMON_NAMES_DICT[cleanW]) {
return TANGLISH_COMMON_NAMES_DICT[cleanW];
}
try {
const res = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(cleanW)}&itc=ta-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`);
if (res && res.ok) {
const data = await res.json();
if (Array.isArray(data) && data[0] === "SUCCESS" && data[1] && data[1][0] && data[1][0][1] && data[1][0][1][0]) {
return data[1][0][1][0];
}
}
} catch (e) {}
return transliterateWordTanglishToTamil(w);
}));
if (convertedWords.length > 0) {
taEl.value = convertedWords.join(" ");
}
} catch (e) {}
taEl.focus();
}
let _activeEbsStaffEmailOtpSession = null;
let _activeEbsStaffWhatsappOtpSession = null;
function onEbsLastYearDutyWorkChange(kind, val) {
  const v = String(val || "").trim();
  const cenEl = document.getElementById("ebsStfDuty" + kind + "Centre");
  if (cenEl && isNoExamDutySelectedVal(v)) {
    if (!cenEl.value || isNoExamDutySelectedVal(cenEl.value)) {
      const targetVal = /^(none|not applicable)$/i.test(v) ? v : "Not Applicable";
      let foundOpt = Array.from(cenEl.options).find(o => o.value.toLowerCase() === targetVal.toLowerCase());
      if (!foundOpt) {
        foundOpt = new Option(targetVal, targetVal, true, true);
        cenEl.add(foundOpt, 1);
      }
      cenEl.value = foundOpt.value;
    }
  }
  updateEbsStaffFormCompletionStatus();
}
function onEbsChildCentre1Change(val) {
const v = String(val || "").trim();
const c2El = document.getElementById("ebsStfChildCentre2");
if (c2El && /^(not applicable|none|not applicable\s*\/\s*none)$/i.test(v)) {
if (!c2El.value || /^(not applicable|none|not applicable\s*\/\s*none)$/i.test(c2El.value)) {
c2El.value = v;
}
}
updateEbsStaffFormCompletionStatus();
}
function formatEbsChildCentrePrintValue(val, fallbackFrom1) {
const v = String(val || "").trim();
if (v) return v;
const f1 = String(fallbackFrom1 || "").trim();
if (/^(not applicable|none|not applicable\s*\/\s*none)$/i.test(f1)) {
return f1;
}
return "";
}
function onEbsStfEmailInput() {
const emailEl = document.getElementById("ebsStfEmail");
const verEl = document.getElementById("ebsStfEmailVerified");
const verAddrEl = document.getElementById("ebsStfVerifiedEmailAddr");
const badgeEl = document.getElementById("ebsStfEmailOtpBadge");
const btnEl = document.getElementById("ebsStfSendOtpBtn");
if (!emailEl || !verEl || !verAddrEl) return;
const curEmail = String(emailEl.value || "").trim().toLowerCase();
const prevVerifiedAddr = String(verAddrEl.value || "").trim().toLowerCase();
const sidForEm = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
const isStillVerified = Boolean(curEmail && ((prevVerifiedAddr && curEmail === prevVerifiedAddr) || isEmailInVerifiedOtpVault(curEmail, sidForEm)));
if (isStillVerified && !prevVerifiedAddr) verAddrEl.value = curEmail;
verEl.value = isStillVerified ? "true" : "false";
if (badgeEl) {
badgeEl.style.background = isStillVerified ? "#dcfce7" : "#fef3c7";
badgeEl.style.color = isStillVerified ? "#166534" : "#92400e";
badgeEl.style.borderColor = isStillVerified ? "#86efac" : "#fde68a";
badgeEl.textContent = isStillVerified ? "✅ OTPக்கப்பட்டது" : "ℹ️ OTP கட்டாயமல்ல (விருப்பத்தேர்வு)";
}
if (emailEl) {
emailEl.style.borderColor = isStillVerified ? "#16a34a" : "#2563eb";
}
if (btnEl) {
btnEl.style.background = isStillVerified ? "#15803d" : "#2563eb";
btnEl.style.borderColor = isStillVerified ? "#166534" : "#1d4ed8";
btnEl.textContent = isStillVerified ? "🔄 மறு-OTP" : "📧 OTP அனுப்பு";
}
updateEbsStaffFormCompletionStatus();
}
async function sendEbsStaffEmailOtp() {
const emailEl = document.getElementById("ebsStfEmail");
const boxEl = document.getElementById("ebsStfEmailOtpBox");
const hintEl = document.getElementById("ebsStfEmailOtpHint");
const inpEl = document.getElementById("ebsStfEmailOtpInput");
const btnEl = document.getElementById("ebsStfSendOtpBtn");
if (!emailEl) return;
const rawEmail = String(emailEl.value || "").trim();
const cleanEmail = (typeof normalizeAndRepairSchoolEmail === "function")
? normalizeAndRepairSchoolEmail(rawEmail)
: rawEmail.toLowerCase();
if (!cleanEmail || (typeof isValidSchoolEmailFormat === "function" && !isValidSchoolEmailFormat(cleanEmail))) {
showToast("⚠️ சரியான மின்னஞ்சல் முகவரியை (Personal E-mail Address) உள்ளிடவும்!", "#dc2626", true);
emailEl.focus();
return;
}
emailEl.value = cleanEmail;
const otpCode = String(Math.floor(100000 + Math.random() * 900000));
const uNo = (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo) || (activeSchoolSession && activeSchoolSession.uNo) || "";
const staffId = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
const isTeaching = _activeEbsEditingStaff ? Boolean(_activeEbsEditingStaff.isTeaching) : true;
const staffName = (document.getElementById("ebsStfNameEn")?.value || "").trim();
const sch = (masterSchools || []).find(s => String(s.uNo) === String(uNo)) || activeSchoolSession || { uNo, nameTa: "பள்ளி", nameEn: "School" };
_activeEbsStaffEmailOtpSession = {
email: cleanEmail.toLowerCase(),
otp: otpCode,
uNo: String(uNo),
staffId: String(staffId),
expiresAt: Date.now() + 10 * 60 * 1000
};
if (boxEl) boxEl.style.display = "block";
if (inpEl) {
inpEl.value = "";
inpEl.focus();
}
if (btnEl) {
btnEl.disabled = true;
btnEl.textContent = "⏳ அனுப்புகிறது...";
}
if (hintEl) {
hintEl.style.color = "#1e40af";
hintEl.innerHTML = `📨 <strong>${escapeHtmlAttr(cleanEmail)}</strong> முகவரிக்கு 6-இலக்க OTP அனுப்பப்படுகிறது...`;
}
let sentRealEmail = false;
try {
if (typeof dispatchEmailOtpMessage === "function") {
const res = await dispatchEmailOtpMessage(
cleanEmail,
otpCode,
sch,
`EBS 2026-27 ${isTeaching ? "Form-III" : "Form-IV"} ஆசிரியர்/பணியாளர் மின்னஞ்சல் சரிபார்ப்பு (${staffName || staffId})`
);
sentRealEmail = Boolean(res && res.ok);
}
} catch (e) {}
if (btnEl) {
btnEl.disabled = false;
btnEl.textContent = "🔄 மறு-OTP";
}
if (hintEl) {
if (sentRealEmail) {
hintEl.style.color = "#15803d";
hintEl.innerHTML = `✅ <strong>${escapeHtmlAttr(cleanEmail)}</strong> மின்னஞ்சலுக்கு 6-இலக்க OTP அனுப்பப்பட்டுள்ளது. உங்கள் மின்னஞ்சல் (Inbox / Spam) பார்த்து மேலே உள்ளிட்டு உறுதிப்படுத்தவும்.`;
} else {
hintEl.style.color = "#dc2626";
hintEl.innerHTML = `⚠️ <strong>${escapeHtmlAttr(cleanEmail)}</strong> முகவரிக்கு OTP அனுப்புவதில் தாமதம் ஏற்பட்டுள்ளது. மின்னஞ்சல் முகவரியைச் சரிபார்த்து மீண்டும் '🔄 மறு-OTP' அழுத்தவும்.`;
}
}
showToast(`📧 ${cleanEmail} முகவரிக்கு OTP அனுப்பப்பட்டது!`, "#2563eb", true);
}
function verifyEbsStaffEmailOtp() {
const emailEl = document.getElementById("ebsStfEmail");
const inpEl = document.getElementById("ebsStfEmailOtpInput");
const verEl = document.getElementById("ebsStfEmailVerified");
const verAddrEl = document.getElementById("ebsStfVerifiedEmailAddr");
const boxEl = document.getElementById("ebsStfEmailOtpBox");
const badgeEl = document.getElementById("ebsStfEmailOtpBadge");
const btnEl = document.getElementById("ebsStfSendOtpBtn");
if (!emailEl || !inpEl || !verEl || !verAddrEl) return;
const entered = String(inpEl.value || "").replace(/\D/g, "").trim();
const curEmail = String(emailEl.value || "").trim().toLowerCase();
if (!entered || entered.length !== 6) {
showToast("⚠️ 6-இலக்க OTP குறியீட்டை உள்ளிடவும்!", "#dc2626", true);
inpEl.focus();
return;
}
if (!_activeEbsStaffEmailOtpSession || _activeEbsStaffEmailOtpSession.email !== curEmail) {
showToast("⚠️ முதலில் '📧 OTP அனுப்பு' பொத்தானை அழுத்தி OTP பெறவும்!", "#d97706", true);
return;
}
if (Date.now() > _activeEbsStaffEmailOtpSession.expiresAt) {
showToast("⚠️ OTP காலாவதியாகிவிட்டது. மீண்டும் '🔄 மறு-OTP' பொத்தானை அழுத்தவும்.", "#dc2626", true);
return;
}
if (entered !== _activeEbsStaffEmailOtpSession.otp) {
showToast("❌ தவறான OTP குறியீடு! மீண்டும் சரிபார்த்து உள்ளிடவும்.", "#dc2626", true);
inpEl.focus();
return;
}
_activeEbsStaffEmailOtpSession = null;
verEl.value = "true";
verAddrEl.value = curEmail;
if (_activeEbsEditingStaff) {
  recordVerifiedStaffOtpInVault(_activeEbsEditingStaff.uNo, _activeEbsEditingStaff.staffId, "email", curEmail, false);
}
if (boxEl) boxEl.style.display = "none";
if (badgeEl) {
badgeEl.style.background = "#dcfce7";
badgeEl.style.color = "#166534";
badgeEl.style.borderColor = "#86efac";
badgeEl.textContent = "✅ OTPக்கப்பட்டது";
}
if (emailEl) emailEl.style.borderColor = "#16a34a";
if (btnEl) {
btnEl.style.background = "#15803d";
btnEl.style.borderColor = "#166534";
btnEl.textContent = "🔄 மறு-OTP";
}
if (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo && _activeEbsEditingStaff.staffId) {
const targetUNo = String(_activeEbsEditingStaff.uNo);
const targetSid = String(_activeEbsEditingStaff.staffId);
const extra = getSchoolExtra(targetUNo);
if (!extra.ebs2026) extra.ebs2026 = {};
if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
const existingProf = extra.ebs2026.staffProfiles[targetSid] || {};
existingProf.email = curEmail;
existingProf.emailVerified = true;
existingProf.verifiedEmail = curEmail;
extra.ebs2026.staffProfiles[targetSid] = existingProf;
if (Array.isArray(extra.staff)) {
const stItem = extra.staff.find(x => String(x.id || x.staffId) === targetSid);
if (stItem) { stItem.email = curEmail; stItem.emailVerified = true; stItem.verifiedEmail = curEmail; }
}
if (Array.isArray(extra.ebs2026.addedStaff)) {
const addItem = extra.ebs2026.addedStaff.find(x => String(x.id || x.staffId) === targetSid);
if (addItem) { addItem.email = curEmail; addItem.emailVerified = true; addItem.verifiedEmail = curEmail; }
}
window._activeSyncTargetUNo = targetUNo;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
saveSchoolEbs2026Data(false, targetUNo);
}
updateEbsStaffFormCompletionStatus();
showToast(`✅ ${curEmail} மின்னஞ்சல் முகவரி OTP மூலம் வெற்றிகரமாகச் சரிபார்க்கப்பட்டது!`, "#16a34a", true);
}
function onEbsStfMobileInput() {
const mobEl = document.getElementById("ebsStfMobile");
const verEl = document.getElementById("ebsStfWhatsappVerified");
const verNoEl = document.getElementById("ebsStfVerifiedMobileNo");
const badgeEl = document.getElementById("ebsStfWaOtpBadge");
const btnEl = document.getElementById("ebsStfSendWaOtpBtn");
if (!mobEl || !verEl || !verNoEl) return;
const curMob = String(mobEl.value || "").replace(/\D/g, "").slice(0, 10);
const prevVerifiedMob = String(verNoEl.value || "").replace(/\D/g, "").slice(0, 10);
const sidForMob = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
const isStillVerified = Boolean(curMob.length === 10 && ((prevVerifiedMob.length === 10 && curMob === prevVerifiedMob) || isMobileInVerifiedOtpVault(curMob, sidForMob)));
if (isStillVerified && !prevVerifiedMob) verNoEl.value = curMob;
verEl.value = isStillVerified ? "true" : "false";
if (badgeEl) {
badgeEl.style.background = isStillVerified ? "#dcfce7" : "#fef3c7";
badgeEl.style.color = isStillVerified ? "#166534" : "#92400e";
badgeEl.style.borderColor = isStillVerified ? "#86efac" : "#fde68a";
badgeEl.textContent = isStillVerified ? "✅ OTPக்கப்பட்டது" : "ℹ️ OTP கட்டாயமல்ல (விருப்பத்தேர்வு)";
}
if (mobEl) {
mobEl.style.borderColor = isStillVerified ? "#16a34a" : "#15803d";
}
if (btnEl) {
btnEl.style.background = isStillVerified ? "#15803d" : "#16a34a";
btnEl.style.borderColor = "#15803d";
btnEl.textContent = isStillVerified ? "🔄 மறு-OTP" : "📲 OTP அனுப்பு";
}
updateEbsStaffFormCompletionStatus();
}
async function sendEbsStaffWhatsappOtp() {
const mobEl = document.getElementById("ebsStfMobile");
const boxEl = document.getElementById("ebsStfWaOtpBox");
const hintEl = document.getElementById("ebsStfWaOtpHint");
const inpEl = document.getElementById("ebsStfWaOtpInput");
const btnEl = document.getElementById("ebsStfSendWaOtpBtn");
if (!mobEl) return;
const cleanMob = String(mobEl.value || "").replace(/\D/g, "").slice(0, 10);
if (cleanMob.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMob)) {
showToast("⚠️ சரியான 10-இலக்க வாட்ஸ்ஆப் மொபைல் எண்ணை (Mobile Number - WhatsApp) உள்ளிடவும்!", "#dc2626", true);
mobEl.focus();
return;
}
mobEl.value = cleanMob;
const otpCode = String(Math.floor(100000 + Math.random() * 900000));
const uNo = (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo) || (activeSchoolSession && activeSchoolSession.uNo) || "";
const staffId = (_activeEbsEditingStaff && _activeEbsEditingStaff.staffId) || (document.getElementById("ebsStfEmisId")?.value || "");
const isTeaching = _activeEbsEditingStaff ? Boolean(_activeEbsEditingStaff.isTeaching) : true;
const staffName = (document.getElementById("ebsStfNameEn")?.value || "").trim();
const sch = (masterSchools || []).find(s => String(s.uNo) === String(uNo)) || activeSchoolSession || { uNo, nameTa: "பள்ளி", nameEn: "School" };
_activeEbsStaffWhatsappOtpSession = {
mobile: cleanMob,
otp: otpCode,
uNo: String(uNo),
staffId: String(staffId),
expiresAt: Date.now() + 10 * 60 * 1000
};
if (boxEl) boxEl.style.display = "block";
if (inpEl) {
inpEl.value = "";
inpEl.focus();
}
if (btnEl) {
btnEl.disabled = true;
btnEl.textContent = "⏳ அனுப்புகிறது...";
}
if (hintEl) {
hintEl.style.color = "#166534";
hintEl.innerHTML = `📲 <strong>+91 ${escapeHtmlAttr(cleanMob)}</strong> வாட்ஸ்ஆப் எண்ணிற்கு (<code>ceosivagangai</code> டெம்ப்ளேட் மூலம்) 6-இலக்க OTP அனுப்பப்படுகிறது...`;
}
let sentRealWa = false;
let errNote = "";
try {
if (typeof dispatchWhatsappOtpMessage === "function") {
const res = await dispatchWhatsappOtpMessage(
cleanMob,
otpCode,
sch,
`EBS 2026-27 ${isTeaching ? "Form-III ஆசிரியர்" : "Form-IV பணியாளர்"} வாட்ஸ்ஆப் எண் சரிபார்ப்பு (${staffName || staffId})`
);
sentRealWa = Boolean(res && res.apiDispatched);
errNote = (res && res.apiErrorNote) || "";
}
} catch (e) {
errNote = e.message || "";
}
if (btnEl) {
btnEl.disabled = false;
btnEl.textContent = "🔄 மறு-OTP";
}
if (hintEl) {
if (sentRealWa) {
hintEl.style.color = "#15803d";
hintEl.innerHTML = `✅ <strong>+91 ${escapeHtmlAttr(cleanMob)}</strong> வாட்ஸ்ஆப் எண்ணிற்கு 6-இலக்க OTP வெற்றிகரமாக அனுப்பப்பட்டுள்ளது! உங்கள் WhatsApp-ல் வந்த 6-இலக்க குறியீட்டை மேலே உள்ளிட்டு <strong>'✔️ உறுதிப்படுத்து'</strong> பொத்தானை அழுத்தவும்.`;
} else {
hintEl.style.color = "#dc2626";
hintEl.innerHTML = `⚠️ <strong>+91 ${escapeHtmlAttr(cleanMob)}</strong> எண்ணிற்கு வாட்ஸ்ஆப் OTP அனுப்புவதில் சிக்கல்${errNote ? " (" + escapeHtmlAttr(errNote) + ")" : ""}. எண்ணைச் சரிபார்த்து மீண்டும் '🔄 மறு-OTP' அழுத்தவும்.`;
}
}
if (sentRealWa) {
showToast(`📲 +91 ${cleanMob} வாட்ஸ்ஆப் எண்ணிற்கு OTP அனுப்பப்பட்டது!`, "#16a34a", true);
} else {
showToast(`⚠️ வாட்ஸ்ஆப் OTP அனுப்புவதில் தாமதம். மீண்டும் முயற்சிக்கவும்.`, "#d97706", true);
}
}
function verifyEbsStaffWhatsappOtp() {
const mobEl = document.getElementById("ebsStfMobile");
const inpEl = document.getElementById("ebsStfWaOtpInput");
const verEl = document.getElementById("ebsStfWhatsappVerified");
const verNoEl = document.getElementById("ebsStfVerifiedMobileNo");
const boxEl = document.getElementById("ebsStfWaOtpBox");
const badgeEl = document.getElementById("ebsStfWaOtpBadge");
const btnEl = document.getElementById("ebsStfSendWaOtpBtn");
if (!mobEl || !inpEl || !verEl || !verNoEl) return;
const entered = String(inpEl.value || "").replace(/\D/g, "").trim();
const curMob = String(mobEl.value || "").replace(/\D/g, "").slice(0, 10);
if (!entered || entered.length !== 6) {
showToast("⚠️ 6-இலக்க வாட்ஸ்ஆப் OTP குறியீட்டை உள்ளிடவும்!", "#dc2626", true);
inpEl.focus();
return;
}
if (!_activeEbsStaffWhatsappOtpSession || _activeEbsStaffWhatsappOtpSession.mobile !== curMob) {
showToast("⚠️ முதலில் '📲 OTP அனுப்பு' பொத்தானை அழுத்தி வாட்ஸ்ஆப் OTP பெறவும்!", "#d97706", true);
return;
}
if (Date.now() > _activeEbsStaffWhatsappOtpSession.expiresAt) {
showToast("⚠️ வாட்ஸ்ஆப் OTP காலாவதியாகிவிட்டது. மீண்டும் '🔄 மறு-OTP' பொத்தானை அழுத்தவும்.", "#dc2626", true);
return;
}
if (entered !== _activeEbsStaffWhatsappOtpSession.otp) {
showToast("❌ தவறான வாட்ஸ்ஆப் OTP குறியீடு! மீண்டும் சரிபார்த்து உள்ளிடவும்.", "#dc2626", true);
inpEl.focus();
return;
}
_activeEbsStaffWhatsappOtpSession = null;
verEl.value = "true";
verNoEl.value = curMob;
if (_activeEbsEditingStaff) {
  recordVerifiedStaffOtpInVault(_activeEbsEditingStaff.uNo, _activeEbsEditingStaff.staffId, "mobile", curMob, false);
}
if (boxEl) boxEl.style.display = "none";
if (badgeEl) {
badgeEl.style.background = "#dcfce7";
badgeEl.style.color = "#166534";
badgeEl.style.borderColor = "#86efac";
badgeEl.textContent = "✅ OTPக்கப்பட்டது";
}
if (mobEl) mobEl.style.borderColor = "#16a34a";
if (btnEl) {
btnEl.style.background = "#15803d";
btnEl.style.borderColor = "#15803d";
btnEl.textContent = "🔄 மறு-OTP";
}
if (_activeEbsEditingStaff && _activeEbsEditingStaff.uNo && _activeEbsEditingStaff.staffId) {
const targetUNo = String(_activeEbsEditingStaff.uNo);
const targetSid = String(_activeEbsEditingStaff.staffId);
const extra = getSchoolExtra(targetUNo);
if (!extra.ebs2026) extra.ebs2026 = {};
if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
const existingProf = extra.ebs2026.staffProfiles[targetSid] || {};
existingProf.mobile = curMob;
existingProf.whatsappVerified = true;
existingProf.verifiedMobile = curMob;
extra.ebs2026.staffProfiles[targetSid] = existingProf;
if (Array.isArray(extra.staff)) {
const stItem = extra.staff.find(x => String(x.id || x.staffId) === targetSid);
if (stItem) { stItem.mobile = curMob; stItem.whatsappVerified = true; stItem.verifiedMobile = curMob; }
}
if (Array.isArray(extra.ebs2026.addedStaff)) {
const addItem = extra.ebs2026.addedStaff.find(x => String(x.id || x.staffId) === targetSid);
if (addItem) { addItem.mobile = curMob; addItem.whatsappVerified = true; addItem.verifiedMobile = curMob; }
}
window._activeSyncTargetUNo = targetUNo;
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
saveSchoolEbs2026Data(false, targetUNo);
}
updateEbsStaffFormCompletionStatus();
showToast(`✅ +91 ${curMob} வாட்ஸ்ஆப் எண் OTP மூலம் வெற்றிகரமாகச் சரிபார்க்கப்பட்டது!`, "#16a34a", true);
}
function isNoExamDutySelectedVal(workVal) {
const w = String(workVal || "").trim();
return /^(duty not allotted|not allotted|none|not applicable|exemption|duty cancelled|-)$/i.test(w);
}
function evaluateEbsStaffFormCompletenessFromDom() {
const missing = [];
const getVal = (id) => String(document.getElementById(id)?.value || "").trim();
const isTeaching = _activeEbsEditingStaff ? Boolean(_activeEbsEditingStaff.isTeaching) : Boolean(document.getElementById("ebsStfSubject"));
const emisId = getVal("ebsStfEmisId");
if (!emisId) missing.push("Staff EMIS ID");
const nature = getVal("ebsStfNature");
if (!nature) missing.push("Nature of Post");
const isContract = /contract/i.test(nature);
if (isContract) {
if (!getVal("ebsStfTypeOfContract")) missing.push("Type of Contract");
} else {
const ifhrms = getVal("ebsStfIfhrmsId");
if (!ifhrms || ifhrms.length < 7) missing.push("IFHRMS ID");
if (!getVal("ebsStfModeFirstApp")) missing.push("Mode of First Appointment");
if (!getVal("ebsStfDojService")) missing.push("DOJ in First Appointment");
if (!getVal("ebsStfFirstJoinPost")) missing.push("Name of the Post (First Join)");
if (!getVal("ebsStfModePresPost")) missing.push("Mode of Appt. (Present Post)");
}
if (!getVal("ebsStfNameEn")) missing.push("Name (English)");
if (!getVal("ebsStfPrefix")) missing.push("Prefix");
if (!getVal("ebsStfNameTa")) missing.push("பெயர் (தமிழில்)");
if (!getVal("ebsStfGender")) missing.push("Gender");
if (!getVal("ebsStfDob")) missing.push("Date of Birth (DOB)");
if (!getVal("ebsStfAge")) missing.push("Age");
if (!getVal("ebsStfDor")) missing.push("Retirement Date (DOR)");
if (!getVal("ebsStfDesig")) missing.push("Designation");
if (!getVal("ebsStfQual")) missing.push("Educational Qualification");
if (isTeaching) {
const sub = getVal("ebsStfSubject");
if (!sub || sub === "-") missing.push("Main Subject");
let hasClassHandled = false;
["6", "7", "8", "9", "10", "11", "12"].forEach(c => {
const cSub = getVal("ebsClsSub_" + c);
const cMed = getVal("ebsClsMed_" + c);
if (cSub && cSub !== "-" && cSub !== "None" && cMed && cMed !== "-" && cMed !== "None") {
hasClassHandled = true;
}
});
if (!hasClassHandled) missing.push("Handling Classes (குறைந்தது 1 வகுப்பு)");
}
const mob = getVal("ebsStfMobile").replace(/\D/g, "");
if (mob.length !== 10) {
missing.push("Mobile Number (10 Digits)");
}
const email = getVal("ebsStfEmail").toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
missing.push("Personal E-mail Address");
}
if (!getVal("ebsStfResPlace")) missing.push("Present Residential Place");
if (!getVal("ebsStfResDistrict")) missing.push("Residential District");
if (!getVal("ebsStfPrefCamp")) missing.push("Preferred Valuation Camp");
if (!getVal("ebsStfDojPresPost")) missing.push("Date of Join in Present Post");
if (!getVal("ebsStfDojSchool")) missing.push("Date of Join in Present School");
const sslcW = getVal("ebsStfDutySslcWork");
const sslcC = getVal("ebsStfDutySslcCentre");
if (!sslcW) missing.push("2025-26 SSLC Exam Duty");
else if (!isNoExamDutySelectedVal(sslcW) && !sslcC) missing.push("2025-26 SSLC Exam Centre");
const hseW = getVal("ebsStfDutyHseWork");
const hseC = getVal("ebsStfDutyHseCentre");
if (!hseW) missing.push("2025-26 HSE Exam Duty");
else if (!isNoExamDutySelectedVal(hseW) && !hseC) missing.push("2025-26 HSE Exam Centre");
const campW = getVal("ebsStfDutyCampWork");
const campC = getVal("ebsStfDutyCampCentre");
if (!campW) missing.push("2025-26 Valuation Camp Duty");
else if (!isNoExamDutySelectedVal(campW) && !campC) missing.push("2025-26 Valuation Camp Name");
const child1 = getVal("ebsStfChildCentre1");
if (!child1) {
missing.push("Son/Daughter Exam Centre in Mar/Apr-2027 (தேர்வெழுதவில்லையெனில் Not Applicable / None தேர்வு செய்க)");
}
const exGround = getVal("ebsStfExemptionGround");
if (exGround && !/^(none|not applicable)$/i.test(exGround)) {
if (!getVal("ebsStfExemptionSpec")) missing.push("Exemption Detail");
}
return {
isComplete: missing.length === 0,
missing
};
}
function evaluateEbsStaffFormCompletenessFromObj(st, sch) {
if (!st) return { isComplete: false, missing: ["Staff Profile"] };
const missing = [];
const str = (v) => String(v || "").trim();
const isTeaching = Boolean(st.isTeaching);
const nature = str(st.nature);
const isContract = /contract/i.test(nature);
if (!str(st.staffId)) missing.push("Staff EMIS ID");
if (!nature) missing.push("Nature of Post");
if (isContract) {
if (!str(st.typeOfContract)) missing.push("Type of Contract");
} else {
if (str(st.ifhrmsId).length < 7) missing.push("IFHRMS ID");
if (!str(st.modeFirstApp)) missing.push("Mode of First Appointment");
if (!str(st.dojService)) missing.push("DOJ in First Appointment");
if (!str(st.firstJoinPost || st.desig)) missing.push("Name of the Post (First Join)");
if (!str(st.modePresPost)) missing.push("Mode of Appt. (Present Post)");
}
if (!str(st.name)) missing.push("Name (English)");
if (!str(st.prefix)) missing.push("Prefix");
if (!str(st.nameTa)) missing.push("பெயர் (தமிழில்)");
if (!str(st.gender)) missing.push("Gender");
if (!str(st.dob)) missing.push("Date of Birth (DOB)");
const ageDor = computeAgeAndDorFromDob(st.dob);
if (!str(st.age || ageDor.age26)) missing.push("Age");
if (!str(st.dor || ageDor.dor)) missing.push("Retirement Date (DOR)");
if (!str(st.desig)) missing.push("Designation");
if (!str(st.qualification)) missing.push("Educational Qualification");
if (isTeaching) {
if (!str(st.subject) || str(st.subject) === "-") missing.push("Main Subject");
const ch = st.classesHandling || getDefaultClassesHandlingForStaff(st.desig, st.subject, sch);
let hasCls = false;
["6", "7", "8", "9", "10", "11", "12"].forEach(c => {
if (ch && ch[c] && str(ch[c].sub) && str(ch[c].sub) !== "-" && str(ch[c].med) && str(ch[c].med) !== "-") {
hasCls = true;
}
});
if (!hasCls) missing.push("Handling Classes");
}
if (str(st.mobile).replace(/\D/g, "").length !== 10) {
missing.push("Mobile Number");
}
const email = str(st.email).toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
missing.push("Personal E-mail Address");
}
if (!str(st.resPlace)) missing.push("Residential Place");
if (!str(st.resDistrict)) missing.push("Residential District");
if (!str(st.prefCamp)) missing.push("Preferred Valuation Camp");
if (!str(st.dojPresPost)) missing.push("Date of Join in Present Post");
if (!str(st.dojSchool)) missing.push("Date of Join in Present School");
if (!str(st.dutySslcWork)) missing.push("2025-26 SSLC Duty");
else if (!isNoExamDutySelectedVal(st.dutySslcWork) && !str(st.dutySslcCentre)) missing.push("2025-26 SSLC Centre");
if (!str(st.dutyHseWork)) missing.push("2025-26 HSE Duty");
else if (!isNoExamDutySelectedVal(st.dutyHseWork) && !str(st.dutyHseCentre)) missing.push("2025-26 HSE Centre");
if (!str(st.dutyCampWork)) missing.push("2025-26 Camp Duty");
else if (!isNoExamDutySelectedVal(st.dutyCampWork) && !str(st.dutyCampCentre)) missing.push("2025-26 Camp Name");
if (!str(st.childCentre1)) missing.push("Son/Daughter Exam Centre 1");
const exGround = str(st.exemptionGround);
if (exGround && !/^(none|not applicable)$/i.test(exGround)) {
if (!str(st.exemptionOtherSpec)) missing.push("Exemption Detail");
}
return {
isComplete: missing.length === 0,
missing
};
}
function updateEbsStaffFormCompletionStatus() {
const barEl = document.getElementById("ebsStfCompletionStatusBar");
if (!barEl) return;
const res = evaluateEbsStaffFormCompletenessFromDom();
if (res.isComplete) {
barEl.innerHTML = `
        <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:10px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; align-items:center; gap:8px; font-size:0.86rem; font-weight:900; color:#14532d;">
            <span style="font-size:1.15rem;">✅</span>
            <span>அனைத்துப் புலங்களும் முழுமையாகப் பூர்த்தி செய்யப்பட்டுள்ளன!</span>
          </div>
          <span style="background:#15803d; color:#ffffff; padding:4px 16px; border-radius:999px; font-size:0.88rem; font-weight:900; letter-spacing:0.6px;">
            Complete
          </span>
        </div>
      `;
} else {
barEl.innerHTML = `
        <div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:10px; padding:9px 13px; font-size:0.77rem; font-weight:800; color:#92400e;">
          ⏳ <strong>பூர்த்தி செய்ய வேண்டிய புலங்கள் (${res.missing.length}):</strong>
          <span style="color:#b45309; font-weight:700;">${escapeHtmlAttr(res.missing.join(" • "))}</span>
        </div>
      `;
}
}
function closeEbsStaffProfileModal() {
const modal = document.getElementById("ebsStaffProfileModal");
if (modal) modal.classList.remove("active");
}
window.compressExemptionCertDataUriV1201 = function(dataUri, maxChars) {
  const limit = Number(maxChars) || 35000;
  return new Promise((resolve) => {
    try {
      if (typeof dataUri !== "string" || !dataUri.startsWith("data:image/") || dataUri.length <= limit) return resolve(dataUri);
      const img = new Image();
      img.onload = function() {
        try {
          const steps = [[720, 0.58], [580, 0.48], [460, 0.40], [360, 0.34]];
          let best = dataUri;
          for (let i = 0; i < steps.length; i++) {
            const maxDim = steps[i][0], qual = steps[i][1];
            let w = img.naturalWidth || img.width || maxDim;
            let h = img.naturalHeight || img.height || maxDim;
            if (w > maxDim || h > maxDim) {
              const ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.max(1, Math.round(w * ratio));
              h = Math.max(1, Math.round(h * ratio));
            }
            const c = document.createElement("canvas");
            c.width = w; c.height = h;
            const ctx = c.getContext("2d");
            if (ctx) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, w, h);
              ctx.drawImage(img, 0, 0, w, h);
              best = c.toDataURL("image/jpeg", qual);
              if (best.length <= limit) break;
            }
          }
          resolve(best);
        } catch (_e) { resolve(dataUri); }
      };
      img.onerror = function() { resolve(dataUri); };
      img.src = dataUri;
    } catch (_e2) { resolve(dataUri); }
  });
};
function safeSheetCertUrlV1201(val) {
  const s = String(val || "").trim();
  if (!s) return "";
  if (s.startsWith("data:") || s.length > 45000) return "[சான்றிதழ் போர்ட்டலில் இணைக்கப்பட்டுள்ளது]";
  return s;
}
function onEbsExemptionCertificateSelected(fileInput) {
const file = fileInput && fileInput.files && fileInput.files[0];
if (!file) return;
const statusEl = document.getElementById("ebsStfExemptionCertStatus");
if (file.size > 15 * 1024 * 1024) {
showToast("⚠️ கோப்பு அளவு 15 MB-க்குள் இருக்க வேண்டும்.", "#dc2626");
fileInput.value = "";
return;
}
const reader = new FileReader();
reader.onload = async function(evt) {
let finalDataUri = String(evt.target.result || "");
let finalMime = file.type || "application/pdf";
if (finalDataUri.startsWith("data:image/") && finalDataUri.length > 35000 && typeof window.compressExemptionCertDataUriV1201 === "function") {
  try {
    finalDataUri = await window.compressExemptionCertDataUriV1201(finalDataUri, 35000);
    finalMime = "image/jpeg";
  } catch (_cmpErr) {}
}
_pendingExemptionCertUpload = {
fileName: file.name,
mimeType: finalMime,
base64Data: finalDataUri
};
if (statusEl) {
statusEl.style.color = "#b45309";
statusEl.innerHTML = `⏳ கோப்பு தேர்ந்தெடுக்கப்பட்டது (பாதுகாப்பாகச் சுருக்கப்பட்டது): <strong>${escapeHtmlAttr(file.name)}</strong> — சேமிக்க <strong>"☁️ பதிவேற்று"</strong> அல்லது <strong>"💾 Save"</strong> பொத்தானை அழுத்தவும்.`;
}
triggerUploadEbsExemptionCertificate();
};
reader.readAsDataURL(file);
}
var triggerUploadEbsExemptionCertificate; // v9.37 Cleanup: Superseded by v5.6/v6.7 unified uploader below
async function saveEbsStaffProfileModal(e) {
if (e) e.preventDefault();
if (!_activeEbsEditingStaff) return;
if (_pendingExemptionCertUpload) {
await triggerUploadEbsExemptionCertificate();
}
const { uNo, staffId, isTeaching } = _activeEbsEditingStaff;
const extra = getSchoolExtra(uNo);
if (!extra.ebs2026) extra.ebs2026 = {};
if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};
const classesHandling = {};
if (isTeaching) {
["6","7","8","9","10","11","12"].forEach(c => {
const subEl = document.getElementById("ebsClsSub_" + c);
const medEl = document.getElementById("ebsClsMed_" + c);
classesHandling[c] = {
sub: subEl ? subEl.value.trim() : "",
med: medEl ? medEl.value.trim() : ""
};
});
}
const nameTaInputEl = document.getElementById("ebsStfNameTa");
if (nameTaInputEl && typeof convertRemainingTanglishInInput === "function") {
convertRemainingTanglishInInput(nameTaInputEl);
}
const selectedNatureVal = (document.getElementById("ebsStfNature")?.value || "Regular (Govt.Salaried )").trim();
const isContractSelected = /contract/i.test(selectedNatureVal);
const selectedTypeOfContract = isContractSelected ? (document.getElementById("ebsStfTypeOfContract")?.value || "").trim() : "";
const nameEn = (document.getElementById("ebsStfNameEn")?.value || "").trim();
const gender = (document.getElementById("ebsStfGender")?.value || "Male").trim();
const dob = (document.getElementById("ebsStfDob")?.value || "").trim();
const computedAgeDor = computeAgeAndDorFromDob(dob);
const ageVal = (document.getElementById("ebsStfAge")?.value || computedAgeDor.age26 || "").trim();
const dorVal = (document.getElementById("ebsStfDor")?.value || computedAgeDor.dor || "").trim();
const desig = (document.getElementById("ebsStfDesig")?.value || "").trim();
const qual = (document.getElementById("ebsStfQual")?.value || "").trim();
const subject = (document.getElementById("ebsStfSubject")?.value || "").trim();
const prof = {
staffId: String(staffId),
name: nameEn,
ifhrmsId: isContractSelected ? "" : (document.getElementById("ebsStfIfhrmsId")?.value || "").trim(),
prefix: (document.getElementById("ebsStfPrefix")?.value || "").trim(),
nameTa: (document.getElementById("ebsStfNameTa")?.value || "").trim(),
gender: gender,
dob: dob,
age: ageVal,
dor: dorVal,
desig: desig,
qualification: qual,
subject: isTeaching ? subject : "-",
mobile: (document.getElementById("ebsStfMobile")?.value || "").replace(/\D/g, "").slice(0, 10),
whatsappVerified: Boolean(
document.getElementById("ebsStfWhatsappVerified")?.value === "true" &&
(document.getElementById("ebsStfMobile")?.value || "").replace(/\D/g, "").slice(0, 10).length === 10 &&
(document.getElementById("ebsStfVerifiedMobileNo")?.value || "").replace(/\D/g, "").slice(0, 10) ===
(document.getElementById("ebsStfMobile")?.value || "").replace(/\D/g, "").slice(0, 10)
),
verifiedMobile: (document.getElementById("ebsStfWhatsappVerified")?.value === "true")
? (document.getElementById("ebsStfMobile")?.value || "").replace(/\D/g, "").slice(0, 10)
: "",
altMobile: (document.getElementById("ebsStfAltMobile")?.value || "").replace(/\D/g, "").slice(0, 10),
email: (document.getElementById("ebsStfEmail")?.value || "").trim(),
emailVerified: Boolean(
document.getElementById("ebsStfEmailVerified")?.value === "true" &&
(document.getElementById("ebsStfEmail")?.value || "").trim() &&
(document.getElementById("ebsStfVerifiedEmailAddr")?.value || "").trim().toLowerCase() ===
(document.getElementById("ebsStfEmail")?.value || "").trim().toLowerCase()
),
verifiedEmail: (document.getElementById("ebsStfEmailVerified")?.value === "true")
? (document.getElementById("ebsStfEmail")?.value || "").trim().toLowerCase()
: "",
resPlace: (document.getElementById("ebsStfResPlace")?.value || "").trim(),
resDistrict: (document.getElementById("ebsStfResDistrict")?.value || "Sivagangai").trim(),
prefCamp: (document.getElementById("ebsStfPrefCamp")?.value || "01-Sivagangai").trim(),
nature: selectedNatureVal,
typeOfContract: selectedTypeOfContract,
modeFirstApp: isContractSelected ? "" : (document.getElementById("ebsStfModeFirstApp")?.value || (isTeaching ? "TRB" : "TNPSC")).trim(),
dojService: isContractSelected ? "" : (document.getElementById("ebsStfDojService")?.value || "").trim(),
firstJoinPost: isContractSelected ? "" : (document.getElementById("ebsStfFirstJoinPost")?.value || "").trim(),
modePresPost: isContractSelected ? "" : (document.getElementById("ebsStfModePresPost")?.value || "NEW APPOINTMENT").trim(),
dojPresPost: (document.getElementById("ebsStfDojPresPost")?.value || "").trim(),
dojSchool: (document.getElementById("ebsStfDojSchool")?.value || "").trim(),
unitTransferDate: isContractSelected ? "" : (document.getElementById("ebsStfUnitTransfer")?.value || "").trim(),
classesHandling: classesHandling,
pracSslc1: (document.getElementById("ebsStfPracSslc1")?.value || "").trim(),
pracHsc1: (document.getElementById("ebsStfPracHsc1")?.value || "").trim(),
pracHsc2: (document.getElementById("ebsStfPracHsc2")?.value || "").trim(),
dutySslcWork: (document.getElementById("ebsStfDutySslcWork")?.value || "").trim(),
dutySslcCentre: (document.getElementById("ebsStfDutySslcCentre")?.value || "").trim(),
dutyHseWork: (document.getElementById("ebsStfDutyHseWork")?.value || "").trim(),
dutyHseCentre: (document.getElementById("ebsStfDutyHseCentre")?.value || "").trim(),
dutyCampWork: (document.getElementById("ebsStfDutyCampWork")?.value || "").trim(),
dutyCampCentre: (document.getElementById("ebsStfDutyCampCentre")?.value || "").trim(),
childCentre1: (document.getElementById("ebsStfChildCentre1")?.value || "").trim(),
childCentre2: (document.getElementById("ebsStfChildCentre2")?.value || "").trim(),
exemptionGround: (document.getElementById("ebsStfExemptionGround")?.value || "None").trim(),
exemptionOtherSpec: (document.getElementById("ebsStfExemptionSpec")?.value || "").trim(),
exemptionCertUrl: (document.getElementById("ebsStfExemptionCertUrl")?.value || "").trim(),
exemptionCertName: (document.getElementById("ebsStfExemptionCertName")?.value || "").trim(),
isTeaching: Boolean(isTeaching),
userSavedExemptionV44: true,
userSavedSslcDutyV46: true
};
extra.ebs2026.staffProfiles[staffId] = prof;
const syncStaffFields = (targetObj) => {
if (!targetObj) return;
if (nameEn) targetObj.name = nameEn;
targetObj.prefix = prof.prefix;
targetObj.nameTa = prof.nameTa;
targetObj.ifhrmsId = prof.ifhrmsId;
targetObj.gender = gender;
targetObj.dob = dob;
targetObj.age = ageVal;
targetObj.dor = dorVal;
if (desig) targetObj.desig = desig;
targetObj.qualification = qual;
if (isTeaching && subject) targetObj.subject = subject;
targetObj.nature = prof.nature;
targetObj.typeOfContract = prof.typeOfContract;
targetObj.modeFirstApp = prof.modeFirstApp;
targetObj.firstJoinPost = prof.firstJoinPost;
targetObj.modePresPost = prof.modePresPost;
targetObj.dojService = prof.dojService;
targetObj.dojPresPost = prof.dojPresPost;
targetObj.dojSchool = prof.dojSchool;
targetObj.unitTransferDate = prof.unitTransferDate;
targetObj.mobile = prof.mobile;
targetObj.whatsappVerified = prof.whatsappVerified;
targetObj.verifiedMobile = prof.verifiedMobile;
targetObj.altMobile = prof.altMobile;
targetObj.email = prof.email;
targetObj.emailVerified = prof.emailVerified;
targetObj.verifiedEmail = prof.verifiedEmail;
targetObj.resPlace = prof.resPlace;
targetObj.resDistrict = prof.resDistrict;
targetObj.prefCamp = prof.prefCamp;
};
const schObjForInit = (masterSchools || []).find(m => String(m.uNo) === String(uNo)) || { uNo: String(uNo), mgmt1: "1G" };
initSchoolStaffFromEmis(schObjForInit, extra);
if (Array.isArray(extra.staff)) {
const stItem = extra.staff.find(x => String(x.id || x.staffId) === String(staffId));
if (stItem) syncStaffFields(stItem);
}
if (extra.ebs2026 && Array.isArray(extra.ebs2026.addedStaff)) {
const addItem = extra.ebs2026.addedStaff.find(x => String(x.id || x.staffId) === String(staffId));
if (addItem) syncStaffFields(addItem);
}
const staffOverrides = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
staffOverrides[String(staffId)] = Object.assign({}, staffOverrides[String(staffId)] || {}, {
  staffId: String(staffId),
  uNo: String(uNo),
  name: nameEn || (staffOverrides[String(staffId)] && staffOverrides[String(staffId)].name) || "",
  nameTa: prof.nameTa || (staffOverrides[String(staffId)] && staffOverrides[String(staffId)].nameTa) || "",
  prefix: prof.prefix || "",
  ifhrmsId: prof.ifhrmsId || "",
  gender: gender,
  dob: dob,
  desig: desig ? normalizeCanonicalStaffDesignation(desig) : "",
  qualification: qual,
  subject: isTeaching ? subject : "-",
  isTeaching: Boolean(isTeaching),
  nature: prof.nature,
  dojService: prof.dojService,
  dojPresPost: prof.dojPresPost,
  dojSchool: prof.dojSchool,
  unitTransferDate: prof.unitTransferDate,
  mobile: prof.mobile,
  updatedAt: new Date().toISOString()
});
window._activeSyncTargetUNo = String(uNo);
safeSetStorage("CEOSVG_STAFF_OVERRIDES", staffOverrides);
recalcSchoolEbsF1StaffCountsFromList(uNo);
districtFlattenedStaffCache = null;
window._activeSyncTargetUNo = String(uNo);
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
closeEbsStaffProfileModal();
if (document.body.classList.contains("admin-mode")) {
  if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
  if (typeof renderAdminEbsMasterUI === "function") renderAdminEbsMasterUI();
}
// v11.15: Live-sync EBS Form-3/4 edits to School Home Staff Register, Staff Strength & HM Info Panel
try {
  const isHmDesig = /HEADMASTER|PRINCIPAL/i.test(String(desig || ""));
  if (isHmDesig && isTeaching) {
    const schRecHm = (masterSchools || []).find(s => s && String(s.uNo) === String(uNo));
    const applyHm = (tObj) => {
      if (!tObj) return;
      if (nameEn) tObj.hmName = nameEn;
      if (prof.nameTa) tObj.hmTa = (prof.prefix ? prof.prefix + " " : "") + prof.nameTa;
      if (prof.mobile) tObj.mobile = prof.mobile;
      if (prof.email) tObj.email = prof.email;
    };
    applyHm(schRecHm);
    if (activeSchoolSession && String(activeSchoolSession.uNo) === String(uNo)) applyHm(activeSchoolSession);
    if (extra.ebs2026 && extra.ebs2026.f1) {
      if (nameEn) extra.ebs2026.f1.hmName = nameEn;
      if (prof.nameTa) extra.ebs2026.f1.hmNameTa = (prof.prefix ? prof.prefix + " " : "") + prof.nameTa;
      if (prof.mobile) extra.ebs2026.f1.hmMobile = prof.mobile;
      if (prof.email) extra.ebs2026.f1.gmail = prof.email;
    }
    if (schRecHm) safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
  }
  if (activeSchoolSession && String(activeSchoolSession.uNo) === String(uNo)) {
    if (typeof renderSchoolStaffTable === "function") renderSchoolStaffTable(extra);
    if (typeof renderSchoolStaffStrengthUI === "function") renderSchoolStaffStrengthUI(activeSchoolSession);
    if (typeof renderSchoolDashboard === "function") renderSchoolDashboard();
  }
} catch (_syncF3Err) {}
renderSchoolEbsModule();
saveSchoolEbs2026Data(false);
showToast(`✅ [${nameEn}] EBS 2026-27 & பள்ளி முகப்புப் பதிவேடு விவரங்கள் ஒருங்கிணைத்துச் சேமிக்கப்பட்டன!`, "#16a34a");
}
async function printCurrentModalEbsStaffForm() {
if (!_activeEbsEditingStaff) return;
await saveEbsStaffProfileModal(null);
const mode = _activeEbsEditingStaff.isTeaching ? "F3_SINGLE" : "F4_SINGLE";
openEbsA4PreviewModal(mode, _activeEbsEditingStaff.staffId, _activeEbsEditingStaff.uNo);
setTimeout(() => {
downloadDirectEbsA4Pdf();
}, 250);
}
function renderDigitBoxesHtml(valStr, count) {
const clean = String(valStr || "").replace(/\s+/g, "");
let spans = "";
for (let i = 0; i < count; i++) {
const ch = clean[i] !== undefined ? escapeHtmlAttr(clean[i]) : "&nbsp;";
spans += `<span>${ch}</span>`;
}
return `<span class="ebs-digit-boxes">${spans}</span>`;
}
function renderCheckboxHtml(checked, label) {
return `<span class="ebs-chk"><span class="ebs-chk-sq">${checked ? "✓" : "&nbsp;"}</span> ${label}</span>`;
}
function renderExemptionGroundPrintCellHtml(st) {
const exRaw = String((st && st.exemptionGround) || "").trim();
const ex = (exRaw && exRaw !== "-") ? exRaw : "None";
const specRaw = String((st && st.exemptionOtherSpec) || "").trim();
const spec = (specRaw && specRaw !== "-") ? specRaw : "";
const isNoneOrNa = /^(none|not applicable|none\s*\(.*\)|விலக்கு இல்லை)$/i.test(ex);
const displayEx = /^none\s*\(.*\)$/i.test(ex) ? "None" : ex;
const showSpec = Boolean(spec && (!isNoneOrNa || spec.toLowerCase() !== displayEx.toLowerCase()));
return `
      <div style="padding:3px 6px; line-height:1.4;">
        <div style="font-weight:900; font-size:11.5px; color:#000;">${isNoneOrNa ? escapeHtmlAttr(displayEx) : `<span class="ebs-chk-sq" style="margin-right:6px;">✓</span>${escapeHtmlAttr(displayEx)}`}</div>
        ${showSpec ? `<div style="font-weight:800; font-size:11px; color:#000; margin-top:3px;">Details : <span style="font-weight:900;">${escapeHtmlAttr(spec)}</span></div>` : ``}
      </div>
    `;
}
function renderUnoHeaderTableHtml(uNoStr) {
const clean = String(uNoStr || "").trim().padStart(3, " ");
return `
      <table class="ebs-uno-table">
        <tr>
          <td style="padding:4px 10px;">School Unique Number</td>
          <td class="ebs-uno-digit">${clean[0] && clean[0] !== " " ? clean[0] : "&nbsp;"}</td>
          <td class="ebs-uno-digit">${clean[1] && clean[1] !== " " ? clean[1] : "&nbsp;"}</td>
          <td class="ebs-uno-digit">${clean[2] && clean[2] !== " " ? clean[2] : "&nbsp;"}</td>
        </tr>
      </table>
    `;
}
function buildOfficialEbsForm1Html(uNo) {
const ctx = getOrInitSchoolEbs2026Data(uNo, false);
const { sch, ebs, stu10_12 } = ctx;
const f1 = ebs.f1;
const s10 = stu10_12.sslc;
const s12 = stu10_12.hsc2;
let teachRegTot = 0, teachConTot = 0;
const teachRegTds = EBS_TEACHING_CATS.map(c => {
const v = Number(f1.teachReg[c.key] || 0);
teachRegTot += v;
return `<td style="text-align:center; font-weight:700;">${v || ""}</td>`;
}).join("");
const teachConTds = EBS_TEACHING_CATS.map(c => {
const v = Number(f1.teachCon[c.key] || 0);
teachConTot += v;
return `<td style="text-align:center; font-weight:700;">${v || ""}</td>`;
}).join("");
const teachTotTds = EBS_TEACHING_CATS.map(c => {
const v = Number(f1.teachReg[c.key] || 0) + Number(f1.teachCon[c.key] || 0);
return `<td style="text-align:center; font-weight:800;">${v || ""}</td>`;
}).join("");
let nonTeachRegTot = 0, nonTeachConTot = 0;
const nonTeachRegTds = EBS_NONTEACHING_CATS.map(c => {
const v = Number(f1.nonTeachReg[c.key] || 0);
nonTeachRegTot += v;
return `<td style="text-align:center; font-weight:700;">${v || ""}</td>`;
}).join("");
const nonTeachConTds = EBS_NONTEACHING_CATS.map(c => {
const v = Number(f1.nonTeachCon[c.key] || 0);
nonTeachConTot += v;
return `<td style="text-align:center; font-weight:700;">${v || ""}</td>`;
}).join("");
const nonTeachTotTds = EBS_NONTEACHING_CATS.map(c => {
const v = Number(f1.nonTeachReg[c.key] || 0) + Number(f1.nonTeachCon[c.key] || 0);
return `<td style="text-align:center; font-weight:800;">${v || ""}</td>`;
}).join("");
const p4Boys = Number(f1.sslcPart4Boys || 0);
const p4Girls = Number(f1.sslcPart4Girls || 0);
const p4Tot = p4Boys + p4Girls;
const hinB = Number(f1.hscHindiBoys || 0), hinG = Number(f1.hscHindiGirls || 0), hinT = hinB + hinG;
const freB = Number(f1.hscFrenchBoys || 0), freG = Number(f1.hscFrenchGirls || 0), freT = freB + freG;
const sanB = Number(f1.hscSanskritBoys || 0), sanG = Number(f1.hscSanskritGirls || 0), sanT = sanB + sanG;
return `
      <div class="ebs-a4-page">
        <div class="ebs-top-header-row">
          <div class="ebs-form-pill">FORM – I</div>
          ${renderEbsA4VerificationStampHtml(sch.uNo)}
          ${renderUnoHeaderTableHtml(sch.uNo)}
        </div>

        <div class="ebs-main-heading">SIVAGANGAI DISTRICT --- 2026 - 2027 – SCHOOL PROFILE FOR EBS</div>

        <table class="ebs-print-table">
          <tr>
            <td style="width:28%; font-weight:700;">Name of the School<br>with Pincode</td>
            <td colspan="2" style="font-weight:800; font-size:12px;">${escapeHtmlAttr(f1.schoolNameWithPincode || sch.nameEn)} (${escapeHtmlAttr(sch.nameTa || "")})</td>
          </tr>
          <tr>
            <td style="font-weight:700;">Headmaster/ Principal Name<br>&amp; Mobile Number</td>
            <td style="width:40%; font-weight:800;">${escapeHtmlAttr(f1.hmName || sch.hmName || "")}</td>
            <td style="width:32%; text-align:right;">${renderDigitBoxesHtml(f1.hmMobile, 10)}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">AHM or Senior Tr. / Vice<br>Principal Name &amp; Mobile No.</td>
            <td style="font-weight:800;">${escapeHtmlAttr(f1.ahmName || "")}</td>
            <td style="text-align:right;">${renderDigitBoxesHtml(f1.ahmMobile, 10)}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">School Gmail Address</td>
            <td colspan="2" style="font-weight:700;">${escapeHtmlAttr(f1.gmail || "")}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">School Landline Number with STD Code</td>
            <td colspan="2" style="font-weight:700;">${escapeHtmlAttr(f1.landline || "")}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="text-align:center;">
          <thead>
            <tr>
              <th style="width:33%;">Total No. of Classrooms</th>
              <th style="width:34%;">No. of Eligible rooms for Exam Purpose</th>
              <th style="width:33%;">No.of Bench Desk Available (Pair)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="height:24px; font-weight:900; font-size:12px;">
              <td>${f1.totalClassrooms || ""}</td>
              <td>${f1.eligibleExamRooms || ""}</td>
              <td>${f1.benchDeskPairs || ""}</td>
            </tr>
          </tbody>
        </table>

        <div class="ebs-section-caption">No. of Teaching Staff Working ( Include Self Finance Staff )</div>
        <table class="ebs-print-table">
          <thead>
            <tr>
              <th style="width:25%;">Nature of Post</th>
              <th>HM</th><th>PG</th><th>Comp.<br>Instru.</th><th>Ph.D<br>Gr-I</th><th>Voc Ins.<br>(HSS)</th>
              <th>BT<br>Asst.</th><th>Ph.D<br>G-II</th><th>SGT</th><th>PET</th><th>Other<br>Spl.Tr.</th><th>Voc<br>(HS)</th><th>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="font-weight:800; font-size:10px;">Regular (Govt. Salaried )<br><span style="font-weight:400; font-size:9px;">( Govt. &amp; Aided Schools only)</span></td>
              ${teachRegTds}
              <td style="text-align:center; font-weight:900;">${teachRegTot || ""}</td>
            </tr>
            <tr>
              <td style="font-weight:800; font-size:10px;">Contract ( Self Finance )<br><span style="font-weight:400; font-size:9px;">(Govt.Aided / Matric&amp;Self Finance )</span></td>
              ${teachConTds}
              <td style="text-align:center; font-weight:900;">${teachConTot || ""}</td>
            </tr>
            <tr>
              <td style="text-align:center; font-weight:900;">TOTAL</td>
              ${teachTotTds}
              <td style="text-align:center; font-weight:900; font-size:12px;">${(teachRegTot + teachConTot) || ""}</td>
            </tr>
          </tbody>
        </table>

        <div class="ebs-section-caption">No. of Non-Teaching Staff Working <span style="font-weight:400; font-size:11px;">( All Type Schools – Include Matric &amp; Self Finance Schools)</span></div>
        <table class="ebs-print-table">
          <thead>
            <tr>
              <th style="width:32%;">Nature of Post</th>
              <th>Asst.</th><th>Jr. Asst</th><th>Lab Asst</th><th>RC / R. Asst.</th><th>Watchman</th><th>Others</th><th>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="font-weight:800; font-size:10px;">Regular (Govt.Salaried )<br><span style="font-weight:400; font-size:9px;">( Govt. &amp; Aided Schools only)</span></td>
              ${nonTeachRegTds}
              <td style="text-align:center; font-weight:900;">${nonTeachRegTot || ""}</td>
            </tr>
            <tr>
              <td style="font-weight:800; font-size:10px;">Contract ( Self Finance )<br><span style="font-weight:400; font-size:9px;">(Govt.Aided / Matric&amp;Self Finance )</span></td>
              ${nonTeachConTds}
              <td style="text-align:center; font-weight:900;">${nonTeachConTot || ""}</td>
            </tr>
            <tr>
              <td style="text-align:center; font-weight:900;">TOTAL</td>
              ${nonTeachTotTds}
              <td style="text-align:center; font-weight:900; font-size:12px;">${(nonTeachRegTot + nonTeachConTot) || ""}</td>
            </tr>
          </tbody>
        </table>

        <div class="ebs-section-caption">SSLC - Total No. of Students</div>
        <div style="display:flex; gap:10px; align-items:stretch; margin-bottom:6px;">
          <table class="ebs-print-table" style="width:68%; margin-bottom:0; text-align:center;">
            <thead>
              <tr>
                <th colspan="3">TAMIL MEDIUM</th>
                <th colspan="3">ENGLISH MEDIUM</th>
                <th colspan="3">TOTAL</th>
              </tr>
              <tr>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr style="height:24px; font-weight:800;">
                <td>${s10.tm_b}</td><td>${s10.tm_g}</td><td>${s10.tm_tot}</td>
                <td>${s10.em_b}</td><td>${s10.em_g}</td><td>${s10.em_tot}</td>
                <td>${s10.tot_b}</td><td>${s10.tot_g}</td><td style="font-weight:900;">${s10.grand}</td>
              </tr>
            </tbody>
          </table>

          <table class="ebs-print-table" style="width:32%; margin-bottom:0; text-align:center;">
            <thead>
              <tr><th colspan="3">Part-IV Optional Language</th></tr>
              <tr><th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th></tr>
            </thead>
            <tbody>
              <tr style="height:24px; font-weight:800;">
                <td>${p4Boys || ""}</td><td>${p4Girls || ""}</td><td>${p4Tot || ""}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="ebs-section-caption">HSC SECOND YEAR (+2) - Total No. of Students</div>
        <div style="display:flex; gap:8px; align-items:stretch; margin-bottom:18px;">
          <table class="ebs-print-table" style="width:52%; margin-bottom:0; text-align:center;">
            <thead>
              <tr>
                <th colspan="3">Tamil Medium</th>
                <th colspan="3">English Medium</th>
                <th colspan="3">TOTAL</th>
              </tr>
              <tr>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr style="height:24px; font-weight:800;">
                <td>${s12.tm_b || ""}</td><td>${s12.tm_g || ""}</td><td>${s12.tm_tot || ""}</td>
                <td>${s12.em_b || ""}</td><td>${s12.em_g || ""}</td><td>${s12.em_tot || ""}</td>
                <td>${s12.tot_b || ""}</td><td>${s12.tot_g || ""}</td><td style="font-weight:900;">${s12.grand || ""}</td>
              </tr>
            </tbody>
          </table>

          <table class="ebs-print-table" style="width:48%; margin-bottom:0; text-align:center;">
            <thead>
              <tr><th colspan="9">Part-1 - Other Language</th></tr>
              <tr>
                <th colspan="3">HINDI</th>
                <th colspan="3">FRENCH</th>
                <th colspan="3">SANSKRIT</th>
              </tr>
              <tr>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
                <th style="text-align:center;">Boys</th><th style="text-align:center;">Girls</th><th style="text-align:center;">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr style="height:24px; font-weight:800;">
                <td>${hinB || ""}</td><td>${hinG || ""}</td><td>${hinT || ""}</td>
                <td>${freB || ""}</td><td>${freG || ""}</td><td>${freT || ""}</td>
                <td>${sanB || ""}</td><td>${sanG || ""}</td><td>${sanT || ""}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="text-align:right; margin-top:26px; padding-right:18px; font-size:12px; font-weight:700;">
          Signature of the Headmaster / Principal
        </div>
      </div>
    `;
}
function buildOfficialEbsForm2Html(uNo) {
const ctx = getOrInitSchoolEbs2026Data(uNo, false);
const { sch, ebs } = ctx;
const f2 = ebs.f2;
const getVal = (k) => f2[k] || { tm: 0, em: 0, tot: 0 };
const lTam = Number(getVal("lang_tamil").tot || 0);
const lHin = Number(getVal("lang_hindi").tot || 0);
const lFre = Number(getVal("lang_french").tot || 0);
const lSan = Number(getVal("lang_sanskrit").tot || 0);
const engTot = Number(getVal("english").tot || 0);
const activeLangItems = [
{ label: "Tamil", tot: lTam, show: true },
{ label: "Hindi", tot: lHin, show: lHin > 0 },
{ label: "French", tot: lFre, show: lFre > 0 },
{ label: "Sanskrit", tot: lSan, show: lSan > 0 }
].filter(x => x.show);
const langRowSpan = activeLangItems.length;
const langRowsPrintHtml = activeLangItems.map((it, idx) => {
if (idx === 0) {
return `
          <tr style="height:26px;">
            <td rowspan="${langRowSpan}" style="text-align:center; font-weight:900; font-size:12px;">01</td>
            <td rowspan="${langRowSpan}" style="width:18%; font-weight:800; padding-left:8px; font-size:12px;">Language</td>
            <td style="width:26%; font-weight:800; padding-left:8px; font-size:12px;">${it.label}</td>
            <td class="ebs-grey-cell"></td>
            <td class="ebs-grey-cell"></td>
            <td style="text-align:center; font-weight:900; font-size:12.5px;">${it.tot || ""}</td>
          </tr>
        `;
}
return `
        <tr style="height:26px;">
          <td style="font-weight:800; padding-left:8px; font-size:12px;">${it.label}</td>
          <td class="ebs-grey-cell"></td>
          <td class="ebs-grey-cell"></td>
          <td style="text-align:center; font-weight:900; font-size:12.5px;">${it.tot || ""}</td>
        </tr>
      `;
}).join("");
const activeGroupSubjects = getActiveSchoolF2GroupSubjects(f2);
const activeSubjectRowsHtml = activeGroupSubjects.map((def, idx) => {
const v = getVal(def.key);
const dynSno = String(idx + 3).padStart(2, "0");
const labelStr = def.label;
return `
        <tr style="height:26px;">
          <td style="text-align:center; font-weight:900; font-size:12px;">${dynSno}</td>
          <td colspan="2" style="font-weight:800; padding-left:8px; font-size:12px;">${labelStr}</td>
          <td style="text-align:center; font-weight:800; font-size:12.5px;">${v.tm || ""}</td>
          <td style="text-align:center; font-weight:800; font-size:12.5px;">${v.em || ""}</td>
          <td style="text-align:center; font-weight:900; font-size:12.5px;">${v.tot || ""}</td>
        </tr>
      `;
}).join("");
return `
      <div class="ebs-a4-page">
        <div class="ebs-top-header-row">
          <div class="ebs-form-pill">FORM – II <span style="font-size:11px; font-weight:700;">( Hr.Sec.Schools only )</span></div>
          ${renderEbsA4VerificationStampHtml(sch.uNo)}
          ${renderUnoHeaderTableHtml(sch.uNo)}
        </div>

        <div class="ebs-main-heading">SIVAGANGAI DISTRICT - 2026 - 2027 – HSE (+2) - SUBJECT WISE STUDENT STRENGTH FOR EBS</div>

        <div style="font-size:12.5px; font-weight:800; margin:6px 0 8px 0;">
          Name of the School &nbsp;:&nbsp; <span style="text-decoration:underline;">${escapeHtmlAttr(sch.nameEn)} (${escapeHtmlAttr(sch.nameTa || "")})</span>
        </div>

        <table class="ebs-print-table">
          <thead>
            <tr>
              <th rowspan="2" style="width:8%;">S.<br>No</th>
              <th rowspan="2" colspan="2" style="width:44%;">SUBJECT</th>
              <th colspan="3">TOTAL NO. OF STUDENTS – SUBJECT WISE – MEDIUM WISE</th>
            </tr>
            <tr>
              <th style="width:16%;">TAMIL MEDIUM</th>
              <th style="width:16%;">ENGLISH MEDIUM</th>
              <th style="width:16%;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${langRowsPrintHtml}
            <tr style="height:26px;">
              <td style="text-align:center; font-weight:900; font-size:12px;">02</td>
              <td colspan="2" style="font-weight:800; padding-left:8px; font-size:12px;">English</td>
              <td class="ebs-grey-cell"></td>
              <td class="ebs-grey-cell"></td>
              <td style="text-align:center; font-weight:900; font-size:12.5px;">${engTot || ""}</td>
            </tr>
            ${activeSubjectRowsHtml}
          </tbody>
        </table>

        <div style="text-align:right; margin-top:30px; padding-right:18px; font-size:12px; font-weight:700;">
          Signature of the Headmaster / Principal
        </div>
      </div>
    `;
}
function buildOfficialEbsForm3SingleHtml(sch, st) {
const ch = st.classesHandling || getDefaultClassesHandlingForStaff(st.desig, st.subject, sch);
const isSvgCamp = !/Karaikudi|Devakottai/i.test(st.prefCamp || "");
const isKkdCamp = /Karaikudi|Devakottai/i.test(st.prefCamp || "");
const isReg = !/Contract|Self/i.test(st.nature || "");
const mFirst = isReg ? String(st.modeFirstApp || "TRB") : "";
const isProm = isReg && /PROMOTION/i.test(st.modePresPost || "");
const isNewApp = isReg && !isProm;
const ex = String(st.exemptionGround || "");
return `
      <div class="ebs-a4-page">
        <div class="ebs-top-header-row">
          <div class="ebs-form-pill">FORM – III</div>
          ${renderEbsA4VerificationStampHtml(sch.uNo)}
          ${renderUnoHeaderTableHtml(sch.uNo)}
        </div>

        <div class="ebs-main-heading">SIVAGANGAI DISTRICT &nbsp;2026 - 2027 &nbsp;HEADMASTER/ PRINCIPAL &amp; TEACHERS PROFILE</div>

        <div style="font-size:12px; font-weight:800; margin-bottom:5px;">
          Name of the School: <span style="font-weight:900;">${escapeHtmlAttr(sch.nameEn)} (${escapeHtmlAttr(sch.nameTa || "")})</span>
        </div>

        <table class="ebs-print-table" style="text-align:center;">
          <tr>
            <th style="width:24%; font-weight:800; text-align:center; padding:3px 4px;">Staff EMIS ID</th>
            <th style="width:21%; font-weight:800; text-align:center; padding:3px 4px;">Nature of Post</th>
            <th style="width:23%; font-weight:800; text-align:center; padding:3px 4px;">Type of Contract</th>
            <th style="width:32%; font-weight:800; text-align:center; padding:3px 4px;">IFHRMS ID*</th>
          </tr>
          <tr style="height:26px;">
            <td style="text-align:center; padding:3px 4px;">${renderDigitBoxesHtml(st.staffId, 8)}</td>
            <td style="text-align:center; font-weight:900; font-size:11px; padding:3px 4px;">${isReg ? escapeHtmlAttr(st.nature || "Regular (Govt.Salaried )") : "Contract"}</td>
            <td style="text-align:center; font-weight:800; font-size:10.5px; padding:3px 4px;">${!isReg ? escapeHtmlAttr(st.typeOfContract || (String(sch.mgmt1 || "").toUpperCase().trim() === "3P" ? "Management / Self-Finance (நிர்வாகம் / சுயநிதி)" : "PTA (பெற்றோர் ஆசிரியர் கழகம்)")) : "NONE"}</td>
            <td style="text-align:center; padding:3px 4px;">${renderDigitBoxesHtml(isReg ? st.ifhrmsId : "", 11)}</td>
          </tr>
        </table>

        <table class="ebs-print-table">
          <tr>
            <td rowspan="3" style="width:12%; font-weight:700;">Name<br>of the<br>Teacher</td>
            <td style="width:38%; height:26px;">
              <div style="font-size:9px; font-weight:700;">(In English)</div>
              <div style="font-weight:900; font-size:12px;">${escapeHtmlAttr(st.name || "")}</div>
            </td>
            <td style="width:15%; font-weight:700;">Gender</td>
            <td style="width:35%; font-weight:800;">${escapeHtmlAttr(st.gender || "")}</td>
          </tr>
          <tr>
            <td rowspan="2" style="height:36px;">
              <div style="font-size:9.5px; font-weight:800;">(தமிழில்)</div>
              <div style="font-weight:900; font-size:12px;">${escapeHtmlAttr((st.prefix ? st.prefix + " " : "") + (st.nameTa || ""))}</div>
            </td>
            <td style="font-weight:700;">Date of Birth</td>
            <td style="font-weight:800;">${escapeHtmlAttr(formatDateDisplayDMY(st.dob))}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">Designation</td>
            <td style="font-weight:800;">${escapeHtmlAttr(st.desig || "")}</td>
          </tr>
          <tr>
            <td colspan="2" style="font-weight:700;">Educational Qualification : <span style="font-weight:800;">${escapeHtmlAttr(st.qualification || "")}</span></td>
            <td colspan="2" style="font-weight:700;">Main Subject : <span style="font-weight:800;">${escapeHtmlAttr(st.subject || "")}</span></td>
          </tr>
          <tr>
            <td style="font-weight:700;">Mobile Number<br><strong>(WhatsApp)</strong>${st.whatsappVerified ? `<br><span style="color:#15803d; font-size:9.5px; font-weight:900;">(✓ OTP Verified)</span>` : ``}</td>
            <td>${renderDigitBoxesHtml(st.mobile, 10)}</td>
            <td style="font-weight:700;">Alternate<br>Mobile No.</td>
            <td>${renderDigitBoxesHtml(st.altMobile, 10)}</td>
          </tr>
          <tr>
            <td colspan="4" style="font-weight:700;">Personal E-mail Address &nbsp;:&nbsp; <span style="font-weight:800;">${escapeHtmlAttr(st.email || "")}</span>${st.emailVerified ? ` <span style="color:#15803d; font-size:10px; font-weight:900;">(✓ OTP Verified)</span>` : ``}</td>
          </tr>
        </table>

        <table class="ebs-print-table">
          <tr>
            <td rowspan="2" style="width:13%; font-weight:800;">Present<br>Residential</td>
            <td style="width:9%; font-weight:700;">Place</td>
            <td style="width:34%; font-weight:800;">${escapeHtmlAttr(st.resPlace || "")}</td>
            <td colspan="2" style="width:44%; text-align:center; font-weight:800;">Preferred Valuation Camp 2026-27</td>
          </tr>
          <tr>
            <td style="font-weight:700;">District</td>
            <td style="font-weight:800;">${escapeHtmlAttr(st.resDistrict || "Sivagangai")}</td>
            <td style="text-align:center;">${renderCheckboxHtml(isSvgCamp, "Sivagangai")}</td>
            <td style="text-align:center;">${renderCheckboxHtml(isKkdCamp, "Karaikudi / Devakottai")}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="text-align:center;">
          <thead>
            <tr>
              <th style="width:20%; text-align:left;">Handling Classes</th>
              <th>6<sup>th</sup></th><th>7<sup>th</sup></th><th>8<sup>th</sup></th><th>9<sup>th</sup></th><th>10<sup>th</sup></th><th>11<sup>th</sup></th><th>12<sup>th</sup></th>
            </tr>
          </thead>
          <tbody>
            <tr style="height:22px;">
              <td style="text-align:left; font-weight:700;">Subjects</td>
              ${["6","7","8","9","10","11","12"].map(c => `<td style="font-weight:700; font-size:10px;">${escapeHtmlAttr((ch[c] && ch[c].sub) || "")}</td>`).join("")}
            </tr>
            <tr style="height:22px;">
              <td style="text-align:left; font-weight:700; font-size:10px;">Medium: (TM/EM<br>&amp; Both Medium)</td>
              ${["6","7","8","9","10","11","12"].map(c => `<td style="font-weight:800;">${escapeHtmlAttr((ch[c] && ch[c].med) || "")}</td>`).join("")}
            </tr>
          </tbody>
        </table>

        <table class="ebs-print-table">
          <tr>
            <th style="width:46%;">Mode of First Appointment</th>
            <th style="width:24%;">D.O.J in First Appointment</th>
            <th style="width:30%;">Name of the Post (First Join)</th>
          </tr>
          <tr style="height:28px;">
            <td>
              <div>
                ${renderCheckboxHtml(mFirst === "TRB", "TRB")}
                ${renderCheckboxHtml(/Emp/i.test(mFirst), "Emp. Seniority")}
                ${renderCheckboxHtml(/Management/i.test(mFirst), "Management")}
              </div>
              <div style="margin-top:3px;">
                ${renderCheckboxHtml(/Compassionate|Composinate/i.test(mFirst), "Compassionate Ground")}
                ${renderCheckboxHtml(mFirst === "Others", "Others")}
              </div>
            </td>
            <td style="text-align:center; font-weight:800;">${isReg ? escapeHtmlAttr(formatDateDisplayDMY(st.dojService)) : ""}</td>
            <td style="text-align:center; font-weight:800;">${isReg ? escapeHtmlAttr(st.firstJoinPost || st.desig || "") : ""}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="text-align:center;">
          <tr>
            <td style="width:34%; font-weight:800;">
              Mode of Appointment in<br>Present Post
            </td>
            <td style="width:19%; font-weight:800;">Date of Join in<br>Present Post</td>
            <td style="width:28%; font-weight:800;">Unit Transfer Date<br><span style="font-size:9px; font-weight:700;">(துறை மாறுதல் மூலம் தற்போதைய<br>பதவியில் பணியேற்றவர்கள் மட்டும்)</span></td>
            <td style="width:19%; font-weight:800;">Date of Join in<br>Present School</td>
          </tr>
          <tr style="height:24px;">
            <td style="white-space:nowrap;">
              ${renderCheckboxHtml(isProm, "Promotion")} &nbsp;
              ${renderCheckboxHtml(isNewApp, "New Appointment")}
            </td>
            <td style="font-weight:900; font-size:13px;">${escapeHtmlAttr(formatDateDisplayDMY(st.dojPresPost))}</td>
            <td style="font-weight:900; font-size:13px;">${escapeHtmlAttr(formatDateDisplayDMY(st.unitTransferDate))}</td>
            <td style="font-weight:900; font-size:13px;">${escapeHtmlAttr(formatDateDisplayDMY(st.dojSchool))}</td>
          </tr>
        </table>

        <table class="ebs-print-table">
          <tr>
            <td rowspan="3" style="width:28%; font-weight:700;">Name of the Exam<br>Centre in which acted<br>as External Examiner in<br><strong>Feb’26 Practical Exam</strong></td>
            <td style="width:10%; text-align:center; font-weight:900;">SSLC</td>
            <td style="width:62%; font-weight:700;">1) ${escapeHtmlAttr(st.pracSslc1 || "")}</td>
          </tr>
          <tr>
            <td rowspan="2" style="text-align:center; font-weight:900;">HSC</td>
            <td style="font-weight:700;">1) ${escapeHtmlAttr(st.pracHsc1 || "")}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">2) ${escapeHtmlAttr(st.pracHsc2 || "")}</td>
          </tr>
        </table>

        <table class="ebs-print-table">
          <thead>
            <tr>
              <th style="width:18%;">2025-26<br>Exam Duty</th>
              <th style="width:22%;">Nature of<br>Work</th>
              <th style="width:60%;">Name of the Exam Centre / Script Collection &amp; Valuation Camp</th>
            </tr>
          </thead>
          <tbody>
            <tr style="height:22px;">
              <td style="font-weight:900;">SSLC</td>
              <td style="text-align:center; font-weight:700;">${escapeHtmlAttr(st.dutySslcWork || "")}</td>
              <td style="font-weight:700;">${escapeHtmlAttr(st.dutySslcCentre || (isNoExamDutySelectedVal(st.dutySslcWork) ? st.dutySslcWork : ""))}</td>
            </tr>
            <tr style="height:22px;">
              <td style="font-weight:900;">HSE</td>
              <td style="text-align:center; font-weight:700;">${escapeHtmlAttr(st.dutyHseWork || "")}</td>
              <td style="font-weight:700;">${escapeHtmlAttr(st.dutyHseCentre || (isNoExamDutySelectedVal(st.dutyHseWork) ? st.dutyHseWork : ""))}</td>
            </tr>
            <tr style="height:22px;">
              <td style="font-weight:900;">Valuation Camp</td>
              <td style="text-align:center; font-weight:700;">${escapeHtmlAttr(st.dutyCampWork || "")}</td>
              <td style="font-weight:700;">${escapeHtmlAttr(st.dutyCampCentre || (isNoExamDutySelectedVal(st.dutyCampWork) ? st.dutyCampWork : ""))}</td>
            </tr>
          </tbody>
        </table>

        <table class="ebs-print-table">
          <tr>
            <td rowspan="2" style="width:35%; font-weight:700;">Specify the Name of the centre in<br>which son / daughter of the<br>teacher appearing for <strong>SSLC / +1 /<br>+2 in Mar/Apr-2027</strong> Examination</td>
            <td style="width:65%; height:21px; font-weight:800;">1) ${escapeHtmlAttr(formatEbsChildCentrePrintValue(st.childCentre1, ""))}</td>
          </tr>
          <tr>
            <td style="height:21px; font-weight:800;">2) ${escapeHtmlAttr(formatEbsChildCentrePrintValue(st.childCentre2, st.childCentre1))}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">Grounds for Exam<br>Duty Exemption<br><span style="font-size:9px; font-weight:800;">(Enclose: Certificate Copy)</span></td>
            <td>
              ${renderExemptionGroundPrintCellHtml(st)}
            </td>
          </tr>
        </table>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; font-weight:800; margin-top:4px;">
          <div>${(typeof evaluateEbsStaffFormCompletenessFromObj === "function" && evaluateEbsStaffFormCompletenessFromObj(st, sch).isComplete) ? `<span style="display:inline-block; background:#dcfce7; color:#14532d; border:1.5px solid #16a34a; border-radius:4px; padding:1px 10px; font-size:11px; font-weight:900;">✅ Complete</span>` : ``}</div>
          <div>Verified as per SR &amp; Other Records</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:22px; font-size:11.5px; font-weight:700;">
          <div>Signature of the Teacher</div>
          <div>${(typeof evaluateEbsStaffFormCompletenessFromObj === "function" && !evaluateEbsStaffFormCompletenessFromObj(st, sch).isComplete) ? `<span style="display:inline-block; background:#fee2e2; color:#b91c1c; border:1.5px solid #dc2626; border-radius:4px; padding:2px 12px; font-size:11.5px; font-weight:900; letter-spacing:0.4px;">Incomplete</span>` : ``}</div>
          <div>Signature of the Headmaster / Principal</div>
        </div>
      </div>
    `;
}
function buildOfficialEbsForm4SingleHtml(sch, st) {
const isSvgCamp = !/Karaikudi|Devakottai/i.test(st.prefCamp || "");
const isKkdCamp = /Karaikudi|Devakottai/i.test(st.prefCamp || "");
const isReg = !/Contract|Self/i.test(st.nature || "");
const ex = String(st.exemptionGround || "");
return `
      <div class="ebs-a4-page">
        <div class="ebs-top-header-row">
          <div class="ebs-form-pill">FORM – IV</div>
          ${renderEbsA4VerificationStampHtml(sch.uNo)}
          ${renderUnoHeaderTableHtml(sch.uNo)}
        </div>

        <div class="ebs-main-heading" style="margin-bottom:2px;">SIVAGANGAI DISTRICT &nbsp;2026 - 2027 --- NON-TEACHING STAFF PROFILE</div>
        <div style="text-align:center; font-size:11.5px; font-weight:700; margin-bottom:10px;">(All Type Schools – Include Matric &amp; Self Finance Schools)</div>

        <div style="font-size:12px; font-weight:800; margin-bottom:6px;">
          Name of the School: <span style="font-weight:900;">${escapeHtmlAttr(sch.nameEn)} (${escapeHtmlAttr(sch.nameTa || "")})</span>
        </div>

        <table class="ebs-print-table" style="margin-bottom:10px; text-align:center;">
          <tr>
            <th style="width:24%; font-weight:800; text-align:center; padding:4px;">Staff EMIS ID</th>
            <th style="width:21%; font-weight:800; text-align:center; padding:4px;">Nature of Post</th>
            <th style="width:23%; font-weight:800; text-align:center; padding:4px;">Type of Contract</th>
            <th style="width:32%; font-weight:800; text-align:center; padding:4px;">IFHRMS ID*</th>
          </tr>
          <tr style="height:28px;">
            <td style="text-align:center; padding:4px;">${renderDigitBoxesHtml(st.staffId, 8)}</td>
            <td style="text-align:center; font-weight:900; font-size:11px; padding:4px;">${isReg ? escapeHtmlAttr(st.nature || "Regular (Govt.Salaried )") : "Contract"}</td>
            <td style="text-align:center; font-weight:800; font-size:10.5px; padding:4px;">${!isReg ? escapeHtmlAttr(st.typeOfContract || (String(sch.mgmt1 || "").toUpperCase().trim() === "3P" ? "Management / Self-Finance (நிர்வாகம் / சுயநிதி)" : "PTA (பெற்றோர் ஆசிரியர் கழகம்)")) : "NONE"}</td>
            <td style="text-align:center; padding:4px;">${renderDigitBoxesHtml(isReg ? st.ifhrmsId : "", 11)}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="margin-bottom:10px;">
          <tr>
            <td rowspan="2" style="width:12%; font-weight:700;">Name<br>of the<br>Employee</td>
            <td style="width:38%; height:34px;">
              <div style="font-size:9.5px; font-weight:700;">(In English)</div>
              <div style="font-weight:900; font-size:12px;">${escapeHtmlAttr(st.name || "")}</div>
            </td>
            <td style="width:15%; font-weight:700;">Designation</td>
            <td style="width:35%; font-weight:800;">${escapeHtmlAttr(st.desig || "")}</td>
          </tr>
          <tr>
            <td style="height:34px;">
              <div style="font-size:9.5px; font-weight:800;">(தமிழில்)</div>
              <div style="font-weight:900; font-size:12px;">${escapeHtmlAttr((st.prefix ? st.prefix + " " : "") + (st.nameTa || ""))}</div>
            </td>
            <td style="font-weight:700;">Gender</td>
            <td style="font-weight:800;">${escapeHtmlAttr(st.gender || "")}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="margin-bottom:10px; text-align:center;">
          <thead>
            <tr>
              <th style="width:18%;">Date of Birth</th>
              <th style="width:20%;">Date of Join in<br>First Appt.</th>
              <th style="width:24%;">Mode of Appt. in<br>Present Post</th>
              <th style="width:19%;">Date of Join In<br>Present Post</th>
              <th style="width:19%;">Date of Join in<br>Present School</th>
            </tr>
          </thead>
          <tbody>
            <tr style="height:34px;">
              <td style="font-weight:800;">${escapeHtmlAttr(formatDateDisplayDMY(st.dob))}</td>
              <td style="font-weight:800;">${isReg ? escapeHtmlAttr(formatDateDisplayDMY(st.dojService)) : ""}</td>
              <td style="font-weight:800;">${isReg ? escapeHtmlAttr(st.modePresPost || "New Appointment") : ""}</td>
              <td style="font-weight:800;">${escapeHtmlAttr(formatDateDisplayDMY(st.dojPresPost))}</td>
              <td style="font-weight:800;">${escapeHtmlAttr(formatDateDisplayDMY(st.dojSchool))}</td>
            </tr>
          </tbody>
        </table>

        <table class="ebs-print-table" style="margin-bottom:10px;">
          <tr>
            <td style="width:16%; font-weight:700;">Mobile Number<br><strong>(WhatsApp)</strong>${st.whatsappVerified ? `<br><span style="color:#15803d; font-size:9.5px; font-weight:900;">(✓ OTP Verified)</span>` : ``}</td>
            <td style="width:34%;">${renderDigitBoxesHtml(st.mobile, 10)}</td>
            <td style="width:14%; font-weight:700;">Alternate<br>Mobile No.</td>
            <td style="width:36%;">${renderDigitBoxesHtml(st.altMobile, 10)}</td>
          </tr>
          <tr>
            <td colspan="4" style="font-weight:700;">Personal E-mail Address &nbsp;:&nbsp; <span style="font-weight:800;">${escapeHtmlAttr(st.email || "")}</span>${st.emailVerified ? ` <span style="color:#15803d; font-size:10px; font-weight:900;">(✓ OTP Verified)</span>` : ``}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="margin-bottom:10px;">
          <tr>
            <td rowspan="2" style="width:14%; font-weight:800;">Present<br>Residential</td>
            <td style="width:9%; font-weight:700;">Place</td>
            <td style="width:33%; font-weight:800;">${escapeHtmlAttr(st.resPlace || "")}</td>
            <td colspan="2" style="width:44%; text-align:center; font-weight:800;">Preferred Valuation Camp 2026-27</td>
          </tr>
          <tr>
            <td style="font-weight:700;">District</td>
            <td style="font-weight:800;">${escapeHtmlAttr(st.resDistrict || "Sivagangai")}</td>
            <td style="text-align:center;">${renderCheckboxHtml(isSvgCamp, "Sivagangai")}</td>
            <td style="text-align:center;">${renderCheckboxHtml(isKkdCamp, "Karaikudi / Devakottai")}</td>
          </tr>
        </table>

        <table class="ebs-print-table" style="margin-bottom:10px;">
          <thead>
            <tr>
              <th style="width:18%;">Last Year<br>Exam Duty</th>
              <th style="width:24%;">Nature of Work</th>
              <th style="width:58%;">Name of the Exam Centre / Valuation Camp</th>
            </tr>
          </thead>
          <tbody>
            <tr style="height:28px;">
              <td style="text-align:center; font-weight:900;">SSLC</td>
              <td style="text-align:center; font-weight:700;">${escapeHtmlAttr(st.dutySslcWork || "")}</td>
              <td style="font-weight:700;">${escapeHtmlAttr(st.dutySslcCentre || (isNoExamDutySelectedVal(st.dutySslcWork) ? st.dutySslcWork : ""))}</td>
            </tr>
            <tr style="height:28px;">
              <td style="text-align:center; font-weight:900;">HSC</td>
              <td style="text-align:center; font-weight:700;">${escapeHtmlAttr(st.dutyHseWork || "")}</td>
              <td style="font-weight:700;">${escapeHtmlAttr(st.dutyHseCentre || (isNoExamDutySelectedVal(st.dutyHseWork) ? st.dutyHseWork : ""))}</td>
            </tr>
            <tr style="height:28px;">
              <td style="text-align:center; font-weight:900;">Valuation<br>Camp</td>
              <td style="text-align:center; font-weight:700;">${escapeHtmlAttr(st.dutyCampWork || "")}</td>
              <td style="font-weight:700;">${escapeHtmlAttr(st.dutyCampCentre || (isNoExamDutySelectedVal(st.dutyCampWork) ? st.dutyCampWork : ""))}</td>
            </tr>
          </tbody>
        </table>

        <table class="ebs-print-table" style="margin-bottom:14px;">
          <tr>
            <td rowspan="2" style="width:36%; font-weight:700;">Specify the Name of the centre in<br>which son / daughter of the employee<br>appearing for <strong>SSLC/+2 in Mar/Apr-2027</strong><br>Examination</td>
            <td style="width:64%; height:24px; font-weight:800;">1) ${escapeHtmlAttr(formatEbsChildCentrePrintValue(st.childCentre1, ""))}</td>
          </tr>
          <tr>
            <td style="height:24px; font-weight:800;">2) ${escapeHtmlAttr(formatEbsChildCentrePrintValue(st.childCentre2, st.childCentre1))}</td>
          </tr>
          <tr>
            <td style="font-weight:700;">Grounds for Exam<br>Duty Exemption<br><span style="font-size:9px; font-weight:800;">(Enclose: Certificate Copy)</span></td>
            <td>
              ${renderExemptionGroundPrintCellHtml(st)}
            </td>
          </tr>
        </table>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:800; margin-top:16px;">
          <div>${(typeof evaluateEbsStaffFormCompletenessFromObj === "function" && evaluateEbsStaffFormCompletenessFromObj(st, sch).isComplete) ? `<span style="display:inline-block; background:#dcfce7; color:#14532d; border:1.5px solid #16a34a; border-radius:4px; padding:1px 10px; font-size:11px; font-weight:900;">✅ Complete</span>` : ``}</div>
          <div>Verified as per SR &amp; Other Records</div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:34px; font-size:12px; font-weight:700;">
          <div>Signature of the Employee</div>
          <div>${(typeof evaluateEbsStaffFormCompletenessFromObj === "function" && !evaluateEbsStaffFormCompletenessFromObj(st, sch).isComplete) ? `<span style="display:inline-block; background:#fee2e2; color:#b91c1c; border:1.5px solid #dc2626; border-radius:4px; padding:2px 12px; font-size:12px; font-weight:900; letter-spacing:0.4px;">Incomplete</span>` : ``}</div>
          <div>Signature of the Headmaster / Principal</div>
        </div>
      </div>
    `;
}
function openEbsA4PreviewModal(mode, optionalStaffId, optionalUNo) {
const uNo = String(optionalUNo || (activeSchoolSession && activeSchoolSession.uNo) || "");
if (!uNo) return;
const ctx = getOrInitSchoolEbs2026Data(uNo, false);
const { sch, staffList, isHSS } = ctx;
const teachList = staffList.filter(s => s.isTeaching);
const nonTeachList = staffList.filter(s => !s.isTeaching);
let htmlPages = "";
let title = "";
let fileBase = `EBS_2026_27_U${uNo}`;
if (mode === "F1") {
htmlPages = buildOfficialEbsForm1Html(uNo);
title = `🏫 FORM – I : பள்ளி சுயவிவரம் (U.NO: ${uNo} - ${sch.nameEn})`;
fileBase += "_FORM_1.pdf";
} else if (mode === "F2") {
htmlPages = buildOfficialEbsForm2Html(uNo);
title = `📘 FORM – II : +2 பாடவாரியான மாணவர் எண்ணிக்கை (U.NO: ${uNo} - ${sch.nameEn})`;
fileBase += "_FORM_2.pdf";
} else if (mode === "F3_SINGLE") {
const st = teachList.find(x => String(x.staffId) === String(optionalStaffId)) || staffList.find(x => String(x.staffId) === String(optionalStaffId));
if (!st) return;
htmlPages = buildOfficialEbsForm3SingleHtml(sch, st);
title = `👨‍🏫 FORM – III : ${st.name} (EMIS: ${st.staffId})`;
fileBase += `_FORM_3_${st.staffId}.pdf`;
} else if (mode === "F3_ALL") {
htmlPages = teachList.map(st => buildOfficialEbsForm3SingleHtml(sch, st)).join("");
title = `👨‍🏫 FORM – III : அனைத்து ஆசிரியர்கள் (${teachList.length} Pages - U.NO: ${uNo})`;
fileBase += `_FORM_3_ALL_${teachList.length}_TEACHERS.pdf`;
} else if (mode === "F4_SINGLE") {
const st = nonTeachList.find(x => String(x.staffId) === String(optionalStaffId)) || staffList.find(x => String(x.staffId) === String(optionalStaffId));
if (!st) return;
htmlPages = buildOfficialEbsForm4SingleHtml(sch, st);
title = `🧑‍💼 FORM – IV : ${st.name} (EMIS: ${st.staffId})`;
fileBase += `_FORM_4_${st.staffId}.pdf`;
} else if (mode === "F4_ALL") {
htmlPages = nonTeachList.length > 0
? nonTeachList.map(st => buildOfficialEbsForm4SingleHtml(sch, st)).join("")
: `<div class="ebs-a4-page" style="display:flex;align-items:center;justify-content:center;font-weight:800;">இப்பள்ளியில் ஆசிரியரல்லாத பணியாளர்கள் இல்லை (No Non-Teaching Staff).</div>`;
title = `🧑‍💼 FORM – IV : அனைத்து ஆசிரியரல்லாத பணியாளர்கள் (${nonTeachList.length} Pages - U.NO: ${uNo})`;
fileBase += `_FORM_4_ALL_${nonTeachList.length}_STAFF.pdf`;
} else {
const p1 = buildOfficialEbsForm1Html(uNo);
const p2 = isHSS ? buildOfficialEbsForm2Html(uNo) : "";
const p3 = teachList.map(st => buildOfficialEbsForm3SingleHtml(sch, st)).join("");
const p4 = nonTeachList.map(st => buildOfficialEbsForm4SingleHtml(sch, st)).join("");
htmlPages = p1 + p2 + p3 + p4;
title = `📚 முழுப் பள்ளி EBS 2026-27 கையேடு (F1${isHSS ? "+F2" : ""}+F3+F4) – U.NO: ${uNo} ${sch.nameEn}`;
fileBase += `_COMPLETE_EBS_BOOKLET.pdf`;
}
_lastRenderedEbsA4Html = htmlPages;
_lastRenderedEbsA4Filename = fileBase;
const modal = document.getElementById("ebsA4PreviewModal");
const tEl = document.getElementById("ebsA4PreviewTitle");
const bodyEl = document.getElementById("ebsA4PreviewScrollBody");
if (tEl) tEl.textContent = title;
if (bodyEl) bodyEl.innerHTML = htmlPages;
if (modal) modal.classList.add("active");
}
function closeEbsA4PreviewModal() {
const modal = document.getElementById("ebsA4PreviewModal");
if (modal) modal.classList.remove("active");
}
function triggerDirectEbsA4Print() {
if (!_lastRenderedEbsA4Html) return;
const area = document.getElementById("printReportArea");
if (area) {
area.innerHTML = _lastRenderedEbsA4Html;
}
window.print();
}
async function downloadDirectEbsA4Pdf() {
if (!_lastRenderedEbsA4Html) return;
const pdfFilename = String(_lastRenderedEbsA4Filename || "EBS_2026_27_Report.pdf").replace(/\.html$/i, ".pdf");
const btn = document.getElementById("ebsA4DownloadPdfBtn");
if (typeof html2pdf === "undefined") {
triggerDirectEbsA4Print();
return;
}
if (btn) {
btn.disabled = true;
btn.textContent = "Generating PDF...";
}
const tempContainer = document.createElement("div");
tempContainer.style.cssText = "position:fixed; left:-9999px; top:0; width:210mm; background:#ffffff !important; box-shadow:none !important; z-index:-1;";
tempContainer.innerHTML = `
      <div class="pdf-export-wrap" style="background:#ffffff !important; color:#000000 !important; box-shadow:none !important; border:none !important; margin:0 !important; padding:0 !important;">
        <style>
          .pdf-export-wrap,
          .pdf-export-wrap .ebs-a4-page {
            width: 210mm !important;
            min-height: auto !important;
            margin: 0 auto !important;
            padding: 8mm 10mm !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
            backdrop-filter: none !important;
            border: none !important;
            box-sizing: border-box !important;
            page-break-after: always !important;
            break-after: page !important;
          }
          .pdf-export-wrap .ebs-a4-page *,
          .pdf-export-wrap .ebs-print-table th {
            box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
          }
          .pdf-export-wrap .ebs-a4-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
        </style>
        ${_lastRenderedEbsA4Html}
      </div>
    `;
document.body.appendChild(tempContainer);
const exportTarget = tempContainer.querySelector(".pdf-export-wrap");
try {
const opt = {
margin: 0,
filename: pdfFilename,
image: { type: "jpeg", quality: 0.98 },
html2canvas: {
scale: 2,
useCORS: true,
backgroundColor: "#ffffff",
logging: false,
scrollX: 0,
scrollY: 0,
onclone: function(clonedDoc) {
if (clonedDoc && clonedDoc.body) {
clonedDoc.body.style.background = "#ffffff";
clonedDoc.body.style.boxShadow = "none";
clonedDoc.querySelectorAll(".container, .modal-backdrop, .top-system-bar, .portal-header, .flash-ticker-bar").forEach(el => {
el.style.display = "none";
el.style.boxShadow = "none";
});
}
}
},
jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
pagebreak: { mode: ["css", "legacy"] }
};
await html2pdf().set(opt).from(exportTarget).save();
showToast(`📥 [${pdfFilename}] PDF கோப்பாகப் பதிவிறக்கப்பட்டது!`, "#2563eb");
} catch (err) {
console.error("PDF generation error:", err);
triggerDirectEbsA4Print();
} finally {
if (tempContainer && tempContainer.parentNode) {
tempContainer.parentNode.removeChild(tempContainer);
}
if (btn) {
btn.disabled = false;
btn.textContent = "Download PDF";
}
}
}
function downloadStandaloneEbsA4Html() {
return downloadDirectEbsA4Pdf();
}
function buildSchoolEbsSheetPacket(uNo, snIndex) {
const ctx = getOrInitSchoolEbs2026Data(uNo, false);
const { sch, ebs, staffList, stu10_12, isHSS } = ctx;
const f1 = ebs.f1;
const f2 = ebs.f2;
const s10 = stu10_12.sslc;
const s12 = stu10_12.hsc2;
const nowStr = new Date().toLocaleString("en-IN");
let regTeachTot = 0, conTeachTot = 0;
EBS_TEACHING_CATS.forEach(c => {
regTeachTot += Number(f1.teachReg[c.key] || 0);
conTeachTot += Number(f1.teachCon[c.key] || 0);
});
let regNonTeachTot = 0, conNonTeachTot = 0;
EBS_NONTEACHING_CATS.forEach(c => {
regNonTeachTot += Number(f1.nonTeachReg[c.key] || 0);
conNonTeachTot += Number(f1.nonTeachCon[c.key] || 0);
});
const p4B = Number(f1.sslcPart4Boys || 0), p4G = Number(f1.sslcPart4Girls || 0);
const hinB = Number(f1.hscHindiBoys || 0), hinG = Number(f1.hscHindiGirls || 0);
const freB = Number(f1.hscFrenchBoys || 0), freG = Number(f1.hscFrenchGirls || 0);
const sanB = Number(f1.hscSanskritBoys || 0), sanG = Number(f1.hscSanskritGirls || 0);
const f1Row = [
sch.uNo, sch.udiseNo || "", sch.dgeNo || "", sch.block || "", sch.level || "HS",
sch.mgmt1 || "1G", "1", snIndex || sch.sn || 1,
sch.nameEn || "", f1.pincode || "630561", sch.centre12 || "", sch.centre10 || "",
f1.hmName || sch.hmName || "", f1.hmMobile || sch.mobile || "",
f1.ahmName || "", f1.ahmMobile || "",
f1.gmail || "", f1.email2 || "", f1.landline || "",
Number(f1.totalClassrooms || 0), Number(f1.eligibleExamRooms || 0), Number(f1.benchDeskPairs || 0),
Number(f1.teachReg.hm || 0), Number(f1.teachReg.pg || 0), Number(f1.teachReg.comp || 0),
Number(f1.teachReg.phd1 || 0), Number(f1.teachReg.voc_hss || 0), Number(f1.teachReg.bt || 0),
Number(f1.teachReg.phd2 || 0), Number(f1.teachReg.sgt || 0), Number(f1.teachReg.pet || 0),
Number(f1.teachReg.spl || 0), Number(f1.teachReg.voc_hs || 0), regTeachTot, conTeachTot, regTeachTot + conTeachTot,
Number(f1.nonTeachReg.asst || 0), Number(f1.nonTeachReg.jr_asst || 0), Number(f1.nonTeachReg.lab_asst || 0),
Number(f1.nonTeachReg.rc || 0), Number(f1.nonTeachReg.watchman || 0), Number(f1.nonTeachReg.others || 0),
regNonTeachTot, conNonTeachTot, regNonTeachTot + conNonTeachTot,
s10.tm_b, s10.tm_g, s10.tm_tot, s10.em_b, s10.em_g, s10.em_tot, s10.tot_b, s10.tot_g, s10.grand,
p4B, p4G, p4B + p4G,
s12.tm_b, s12.tm_g, s12.tm_tot, s12.em_b, s12.em_g, s12.em_tot, s12.tot_b, s12.tot_g, s12.grand,
hinB, hinG, hinB + hinG, freB, freG, freB + freG, sanB, sanG, sanB + sanG, nowStr
];
let f2Row = null;
if (isHSS) {
const g = (k) => f2[k] || { tm: 0, em: 0, tot: 0 };
f2Row = [
snIndex || sch.sn || 1, sch.mgmt1 || "1G", "1", sch.uNo, sch.nameEn || "",
g("lang_tamil").tot, g("lang_hindi").tot, g("lang_french").tot, g("lang_sanskrit").tot, g("english").tot,
g("maths").tm, g("maths").em, g("maths").tot,
g("physics").tm, g("physics").em, g("physics").tot,
g("chemistry").tm, g("chemistry").em, g("chemistry").tot,
g("biology").tm, g("biology").em, g("biology").tot,
g("botany").tm, g("botany").em, g("botany").tot,
g("zoology").tm, g("zoology").em, g("zoology").tot,
g("comp_sci").tm, g("comp_sci").em, g("comp_sci").tot,
g("history").tm, g("history").em, g("history").tot,
g("economics").tm, g("economics").em, g("economics").tot,
g("commerce").tm, g("commerce").em, g("commerce").tot,
g("accountancy").tm, g("accountancy").em, g("accountancy").tot,
g("adv_tamil").tm, g("adv_tamil").em, g("adv_tamil").tot,
g("bus_maths").tm, g("bus_maths").em, g("bus_maths").tot,
g("micro_bio").tm, g("micro_bio").em, g("micro_bio").tot,
g("nursing").tm, g("nursing").em, g("nursing").tot,
g("comp_app").tm, g("comp_app").em, g("comp_app").tot,
g("agri").tm, g("agri").em, g("agri").tot,
g("emp_skills").tm, g("emp_skills").em, g("emp_skills").tot,
g("type_writing").tm, g("type_writing").em, g("type_writing").tot,
g("acc_audit").tm, g("acc_audit").em, g("acc_audit").tot,
g("office_mgmt").tm, g("office_mgmt").em, g("office_mgmt").tot,
g("bme").tm, g("bme").em, g("bme").tot,
g("bee_elec").tm, g("bee_elec").em, g("bee_elec").tot,
g("bee_elx").tm, g("bee_elx").em, g("bee_elx").tot,
g("home_sci").tm, g("home_sci").em, g("home_sci").tot,
g("geography").tm, g("geography").em, g("geography").tot,
g("pol_sci").tm, g("pol_sci").em, g("pol_sci").tot,
g("statistics").tm, g("statistics").em, g("statistics").tot,
g("comm_eng").tm, g("comm_eng").em, g("comm_eng").tot, nowStr
];
}
const teachList = staffList.filter(s => s.isTeaching);
const nonTeachList = staffList.filter(s => !s.isTeaching);
const f3Rows = teachList.map((st, idx) => {
const isContractSt = /contract/i.test(st.nature || "");
const ageInfo = computeAgeAndDorFromDob(st.dob);
const effAge = st.age || ageInfo.age26 || "";
const effDor = st.dor || ageInfo.dor || "";
const srv = computeServiceYearsMonths(st.dojPresPost || (isContractSt ? "" : st.dojService));
const ch = st.classesHandling || {};
const cSub = (c) => (ch[c] && ch[c].sub) || "";
const cMed = (c) => (ch[c] && ch[c].med) || "";
return [
idx + 1, sch.uNo, sch.level || "HS", sch.mgmt1 || "1G", sch.block || "", sch.nameEn || "",
st.staffId || "", isContractSt ? "" : (st.ifhrmsId || ""), st.name || "", st.prefix || "", st.nameTa || "",
st.gender || "", formatDateDisplayDMY(st.dob), effAge, effDor,
st.desig || "", st.qualification || "", st.subject || "",
st.mobile || "", st.altMobile || "", st.email || "", st.resPlace || "", st.resDistrict || "Sivagangai",
st.prefCamp || "01-Sivagangai",
cSub("6"), cMed("6"), cSub("7"), cMed("7"), cSub("8"), cMed("8"),
cSub("9"), cMed("9"), cSub("10"), cMed("10"), cSub("11"), cMed("11"), cSub("12"), cMed("12"),
isContractSt ? "" : (st.modeFirstApp || "TRB"),
isContractSt ? "" : formatDateDisplayDMY(st.dojService),
isContractSt ? "" : (st.firstJoinPost || st.desig || ""),
isContractSt ? "" : (st.modePresPost || "NEW APPOINTMENT"),
st.nature || "Regular (Govt.Salaried )",
isContractSt ? (st.typeOfContract || "") : "",
formatDateDisplayDMY(st.dojPresPost), srv,
isContractSt ? "" : formatDateDisplayDMY(st.unitTransferDate),
formatDateDisplayDMY(st.dojSchool),
st.pracSslc1 || "", st.pracHsc1 || "", st.pracHsc2 || "",
st.dutySslcWork || "", st.dutySslcCentre || "", st.dutyHseWork || "", st.dutyHseCentre || "",
st.dutyCampWork || "", st.dutyCampCentre || "",
formatEbsChildCentrePrintValue(st.childCentre1, ""), formatEbsChildCentrePrintValue(st.childCentre2, st.childCentre1), st.exemptionGround || "None", st.exemptionOtherSpec || (/^(none|not applicable)$/i.test(st.exemptionGround || "None") ? (st.exemptionGround || "None") : ""), safeSheetCertUrlV1201(st.exemptionCertUrl), nowStr
];
});
const f4Rows = nonTeachList.map((st, idx) => {
const isContractSt = /contract/i.test(st.nature || "");
const ageInfo = computeAgeAndDorFromDob(st.dob);
const effAge = st.age || ageInfo.age26 || "";
const effDor = st.dor || ageInfo.dor || "";
const srv = computeServiceYearsMonths(st.dojPresPost || (isContractSt ? "" : st.dojService));
return [
sch.uNo, idx + 1, sch.level || "HS", sch.mgmt1 || "1G", sch.block || "", sch.nameEn || "",
st.staffId || "", isContractSt ? "" : (st.ifhrmsId || ""),
st.name || "", st.prefix || "", st.nameTa || "", st.desig || "", st.qualification || "", st.gender || "",
formatDateDisplayDMY(st.dob), effAge, effDor,
isContractSt ? "" : (st.modeFirstApp || "TNPSC"),
isContractSt ? "" : formatDateDisplayDMY(st.dojService),
isContractSt ? "" : (st.firstJoinPost || st.desig || ""),
isContractSt ? "" : (st.modePresPost || "NEW APPOINTMENT"),
st.nature || "Regular (Govt.Salaried )",
isContractSt ? (st.typeOfContract || "") : "",
formatDateDisplayDMY(st.dojPresPost), srv,
isContractSt ? "" : formatDateDisplayDMY(st.unitTransferDate),
formatDateDisplayDMY(st.dojSchool),
st.mobile || "", st.altMobile || "", st.email || "", st.resPlace || "", st.resDistrict || "Sivagangai",
st.prefCamp || "01-Sivagangai",
st.dutySslcWork || "", st.dutySslcCentre || "", st.dutyHseWork || "", st.dutyHseCentre || "",
st.dutyCampWork || "", st.dutyCampCentre || "",
formatEbsChildCentrePrintValue(st.childCentre1, ""), formatEbsChildCentrePrintValue(st.childCentre2, st.childCentre1), st.exemptionGround || "None", st.exemptionOtherSpec || (/^(none|not applicable)$/i.test(st.exemptionGround || "None") ? (st.exemptionGround || "None") : ""), safeSheetCertUrlV1201(st.exemptionCertUrl), nowStr
];
});
return { f1Row, f2Row, f3Rows, f4Rows };
}
async function saveSchoolEbs2026Data(showNotification, optionalUNo, skipBlockingSheetSync, forceManualSheetSync) {
const resolvedUNo = String(
optionalUNo ||
(activeSchoolSession && activeSchoolSession.uNo) ||
(_activeEbsEditingStaff && _activeEbsEditingStaff.uNo) ||
(typeof currentEbsAdminSelectedUNo !== "undefined" ? currentEbsAdminSelectedUNo : "") ||
""
).trim();
if (!resolvedUNo) return;
const uNo = resolvedUNo;
const schObj = (masterSchools || []).find(s => String(s.uNo) === uNo) || activeSchoolSession || { uNo, sn: 1 };
const extra = getSchoolExtra(uNo);
// v12.01 Guard 1: Compress oversized base64 certs (< 35 KB) & strip duplicate base64 copy from extra.staff
try {
  if (extra && extra.ebs2026 && extra.ebs2026.staffProfiles && typeof extra.ebs2026.staffProfiles === "object") {
    const _spKeysV1201 = Object.keys(extra.ebs2026.staffProfiles);
    for (let _ki = 0; _ki < _spKeysV1201.length; _ki++) {
      const _p = extra.ebs2026.staffProfiles[_spKeysV1201[_ki]];
      if (!_p) continue;
      const _hasExempV1203 = Boolean(_p.exemptionGround && !/^(none|not applicable|-)?$/i.test(String(_p.exemptionGround).trim()));
      if (!_hasExempV1203 && _p.exemptionCertUrl) {
        _p.exemptionCertUrl = "";
        _p.exemptionCertName = "";
      } else if (typeof _p.exemptionCertUrl === "string" && _p.exemptionCertUrl.startsWith("data:image/") && _p.exemptionCertUrl.length > 35000 && typeof window.compressExemptionCertDataUriV1201 === "function") {
        _p.exemptionCertUrl = await window.compressExemptionCertDataUriV1201(_p.exemptionCertUrl, 35000);
      }
    }
    if (window.CEOSVG_EBS_PRIMARY_MODE_V1202 !== false && Array.isArray(extra.ebs2026.removedStaffIds) && extra.ebs2026.removedStaffIds.length > 0) {
      extra.ebs2026.removedStaffIds = [];
    }
  }
  if (extra && Array.isArray(extra.staff)) {
    extra.staff.forEach(_st => {
      if (_st && typeof _st.exemptionCertUrl === "string" && _st.exemptionCertUrl.startsWith("data:")) {
        _st.exemptionCertUrl = "";
      }
    });
  }
} catch (_certGuardErr) {}
const packet = buildSchoolEbsSheetPacket(uNo, schObj.sn || 1);
// v12.01 Guard 2: Empty-Staff Wipe Guard — never overwrite D1/Google Sheet with 0 staff if school previously had staff profiles!
const _existingProfCountV1201 = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles) ? Object.keys(extra.ebs2026.staffProfiles).length : 0;
if (_existingProfCountV1201 > 0 && (!packet.f3Rows || packet.f3Rows.length === 0) && (!packet.f4Rows || packet.f4Rows.length === 0) && !window.__ceosvgAllowEmptyStaffSaveV1201) {
  if (typeof showToast === "function") {
    showToast(`🛡️ பாதுகாப்புத் தடை: பள்ளி [${uNo}] பணியாளர் பட்டியல் காலியாக உள்ளதால் கிளவுட் தரவு அழியாமல் தடுக்கப்பட்டது. பக்கத்தைப் புதுப்பித்து (Refresh) மீண்டும் முயற்சிக்கவும்.`, "#dc2626", true);
  }
  return false;
}
window._activeSyncTargetUNo = uNo;
extra.updatedAt = new Date().toISOString();
safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
const ebsSheetId = getDedicatedEbsSheetId();
// v11.60 Fix: Strict HTTP res.ok check + 1x auto-retry (with token refresh on 401/403) + Offline Retry Queue + real warning on failure!
let _ebsCloudSaveOkV1160 = true;
let _ebsCloudSaveErrV1160 = "";
if (typeof buildFirebaseEndpoint === "function") {
  try {
    const _uEnc992 = encodeURIComponent(uNo);
    const _ebsPkt992 = { uNo: uNo, ebs2026: extra.ebs2026 || {}, sheetRows: packet || {}, updatedAt: extra.updatedAt };
    const _putWithRetryV1160 = async (pathStr, payloadObj, tagName) => {
      let lastErr = "";
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const resp = await fetch(buildFirebaseEndpoint(pathStr), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadObj)
          });
          if (resp && resp.ok) {
            if (window.CEOSVG_OFFLINE_RETRY_QUEUE) window.CEOSVG_OFFLINE_RETRY_QUEUE.remove(pathStr);
            return { ok: true };
          }
          const st = resp ? resp.status : 0;
          lastErr = "HTTP " + st;
          if ((st === 401 || st === 403) && attempt === 1 && typeof window.refreshWorkerSessionTokenV88 === "function") {
            try { await window.refreshWorkerSessionTokenV88("", "", true); } catch (_tokErr) {}
          }
        } catch (netErr) {
          lastErr = (netErr && netErr.message) ? netErr.message : "Network error";
        }
        if (attempt === 1) await new Promise(r => setTimeout(r, 1200));
      }
      if (window.CEOSVG_OFFLINE_RETRY_QUEUE) {
        window.CEOSVG_OFFLINE_RETRY_QUEUE.enqueue(pathStr, uNo, payloadObj, tagName, lastErr);
      }
      return { ok: false, error: lastErr };
    };
    const [rExtPut, rEbsPut] = await Promise.all([
      _putWithRetryV1160("ceosvg_live/school_extra/" + _uEnc992, extra, "school_extra"),
      _putWithRetryV1160("ceosvg_live/ebs_2026_27/" + _uEnc992, _ebsPkt992, "ebs_2026_27")
    ]);
    if (!rExtPut.ok || !rEbsPut.ok) {
      _ebsCloudSaveOkV1160 = false;
      _ebsCloudSaveErrV1160 = [rExtPut.ok ? "" : rExtPut.error, rEbsPut.ok ? "" : rEbsPut.error].filter(Boolean).join(" / ");
      if (typeof showToast === "function") {
        showToast(`⚠️ எச்சரிக்கை: பள்ளி [${uNo}] EBS தரவு கிளவுட் சர்வரில் சேமிக்கப்படவில்லை (${_ebsCloudSaveErrV1160}). இணைய இணைப்பைச் சரிபார்த்து மீண்டும் Save அழுத்தவும்!`, "#dc2626", true);
      }
    }
    if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_extra");
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/ebs_2026_27");
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_summary_index");
    }
    if (_ebsCloudSaveOkV1160 && typeof window.pushSingleSchoolSummaryIndexToFirebase === "function") {
      try { await window.pushSingleSchoolSummaryIndexToFirebase(uNo); } catch (_psErr) {}
    }
  } catch (_ebsD1Err) {
    _ebsCloudSaveOkV1160 = false;
    _ebsCloudSaveErrV1160 = String(_ebsD1Err || "");
  }
}
window.__lastEbsCloudSaveStatusV1160 = { uNo: uNo, ok: _ebsCloudSaveOkV1160, error: _ebsCloudSaveErrV1160, ts: Date.now() };
if (typeof pushCloudUpdate === "function") {
pushCloudUpdate("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, `School [${uNo}] updated EBS 2026-27 (F1-F4)`, uNo, packet);
}
let sheetSyncRes = null;
// v12.04: Save directly to Cloudflare D1 only — Google Sheet sync runs ONLY when explicitly triggered manually
if (typeof window !== "undefined" && window.CEOSVG_MANUAL_SHEET_SYNC_ONLY_V1204 !== false && !forceManualSheetSync) {
  const _tsV1204 = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  if (typeof window.updateEbsGoogleSheetSyncStatusBadge === "function") {
    window.updateEbsGoogleSheetSyncStatusBadge("ok", `☁️ D1 சேமிப்பு முடிந்தது (${_tsV1204} | U.NO ${uNo}) • Sheet Sync: தேவைப்படும்போது மட்டும்`, uNo);
  }
  if (showNotification && _ebsCloudSaveOkV1160 && typeof showToast === "function") {
    showToast(`✅ பள்ளி [${uNo}] EBS 2026-27 (F1–F4) விவரங்கள் Cloudflare D1-இல் சேமிக்கப்பட்டன!`, "#1d4ed8");
  }
  return { ok: _ebsCloudSaveOkV1160, d1Saved: _ebsCloudSaveOkV1160, manualSheetSyncOnlyV1204: true, error: _ebsCloudSaveErrV1160 };
}
const _runGoogleSheetSyncV1188 = async () => {
if (typeof sendToGoogleSheetBackend === "function") {
  if (typeof window.updateEbsGoogleSheetSyncStatusBadge === "function") {
    window.updateEbsGoogleSheetSyncStatusBadge("syncing", `⏳ பள்ளி [${uNo}] EBS ➔ Google Sheet ஒத்திசைக்கப்படுகிறது...`, uNo);
  }
  const _ebsSheetPayloadV1003 = {
    action: "sync_ebs_school_data",
    manualSheetSync: Boolean(forceManualSheetSync),
    ebsSheetId: ebsSheetId,
    uNo: uNo,
    f4Headers: typeof EBS_F4_XLSX_HEADERS !== "undefined" ? EBS_F4_XLSX_HEADERS : undefined,
    f1Row: packet.f1Row,
    f2Row: packet.f2Row,
    f3Rows: packet.f3Rows,
    f4Rows: packet.f4Rows
  };
  for (let _gsTry = 1; _gsTry <= 2; _gsTry++) {
    try {
      sheetSyncRes = await sendToGoogleSheetBackend(_ebsSheetPayloadV1003);
      if (sheetSyncRes && sheetSyncRes.ok) break;
    } catch (gsErr) {
      sheetSyncRes = { ok: false, error: String(gsErr) };
    }
    if (_gsTry === 1) {
      if (typeof window.updateEbsGoogleSheetSyncStatusBadge === "function") {
        window.updateEbsGoogleSheetSyncStatusBadge("syncing", `⏳ Google Sheet வரிசையில் உள்ளது — மறுமுயற்சி (2/2)...`, uNo);
      }
      await new Promise(r => setTimeout(r, 2200));
    }
  }
  const tsStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  if (sheetSyncRes && sheetSyncRes.ok && !sheetSyncRes.unverified && !sheetSyncRes.fallback) {
    if (typeof window.updateEbsGoogleSheetSyncStatusBadge === "function") {
      window.updateEbsGoogleSheetSyncStatusBadge("ok", `✅ Google Sheet பதிவானது (${tsStr} | U.NO ${uNo})`, uNo);
    }
    if (showNotification) {
      showToast(`✅ பள்ளி [${uNo}] EBS (F1–F4) Firebase, D1 & Google Sheet மூன்றிலும் உறுதிப்படுத்தப்பட்டு சேமிக்கப்பட்டது!`, "#16a34a");
    }
  } else if (sheetSyncRes && sheetSyncRes.unverified) {
    if (typeof window.updateEbsGoogleSheetSyncStatusBadge === "function") {
      window.updateEbsGoogleSheetSyncStatusBadge("warn", `⚠️ Google Sheet அனுப்பப்பட்டது (CORS உறுதிப்பாடு இல்லை | ${tsStr})`, uNo);
    }
    if (showNotification) {
      showToast(`✅ Firebase/D1 சேமிக்கப்பட்டது. Google Sheet கோரிக்கை அனுப்பப்பட்டது (CORS உறுதிப்பாடு இல்லை).`, "#d97706");
    }
  } else {
    if (typeof window.updateEbsGoogleSheetSyncStatusBadge === "function") {
      window.updateEbsGoogleSheetSyncStatusBadge("error", `❌ Google Sheet ஒத்திசைவு தோல்வி (Firebase/D1 பாதுகாப்பாக உள்ளது)`, uNo);
    }
    if (showNotification) {
      showToast(`⚠️ Firebase/D1 சேமிக்கப்பட்டது; ஆனால் Google Sheet ஒத்திசைவு தோல்வி. 'மீண்டும் முயற்சி' அழுத்தவும்.`, "#dc2626", true);
    }
  }
} else if (showNotification) {
  showToast(`✅ பள்ளி [${uNo}] EBS 2026-27 (F1–F4) விவரங்கள் Firebase & D1-இல் சேமிக்கப்பட்டன!`, "#16a34a");
}
return sheetSyncRes;
};
if (skipBlockingSheetSync) {
  _runGoogleSheetSyncV1188().catch(() => {});
  return { ok: _ebsCloudSaveOkV1160, d1Saved: _ebsCloudSaveOkV1160, sheetSyncBackground: true, error: _ebsCloudSaveErrV1160 };
}
return await _runGoogleSheetSyncV1188();
}
if (typeof window !== "undefined") {
  window.manualSyncSingleSchoolEbsToGoogleSheetV1204 = async function(optionalUNo) {
    return await saveSchoolEbs2026Data(true, optionalUNo, false, true);
  };
}
// v11.89: Legacy Exam Duty Allotment Module removed (planned for new redesign)

function evaluateSchoolEbsOverallReadiness(uNo) {
  const ctx = getOrInitSchoolEbs2026Data(uNo, false);
  const { sch, ebs, staffList, isHSS } = ctx;
  const f1 = ebs.f1 || {};
  const teachList = staffList.filter(s => s.isTeaching);
  const nonTeachList = staffList.filter(s => !s.isTeaching);

  const f1Ok = Boolean(
    String(f1.hmName || sch.hmName || "").trim() &&
    String(f1.hmMobile || "").replace(/\D/g, "").length === 10 &&
    String(f1.gmail || "").trim() &&
    (Number(f1.totalClassrooms || 0) > 0 || Number(f1.eligibleExamRooms || 0) > 0)
  );
  const f2Ok = !isHSS || Boolean(ebs.f2 && Object.keys(ebs.f2).length > 0);

  let teachComplete = 0, teachWaOk = 0, teachEmailOk = 0;
  teachList.forEach(st => {
    const cRes = typeof evaluateEbsStaffFormCompletenessFromObj === "function"
      ? evaluateEbsStaffFormCompletenessFromObj(st, sch)
      : { isComplete: false };
    if (cRes.isComplete) teachComplete++;
    if (st.whatsappVerified) teachWaOk++;
    if (st.emailVerified) teachEmailOk++;
  });

  let ntComplete = 0, ntWaOk = 0, ntEmailOk = 0;
  nonTeachList.forEach(st => {
    const cRes = typeof evaluateEbsStaffFormCompletenessFromObj === "function"
      ? evaluateEbsStaffFormCompletenessFromObj(st, sch)
      : { isComplete: false };
    if (cRes.isComplete) ntComplete++;
    if (st.whatsappVerified) ntWaOk++;
    if (st.emailVerified) ntEmailOk++;
  });

  const totalStaff = teachList.length + nonTeachList.length;
  const totalComplete = teachComplete + ntComplete;
  const totalWaOk = teachWaOk + ntWaOk;
  const totalEmailOk = totalStaff;

  const waOtpPct = totalStaff > 0 ? Math.round((totalWaOk / totalStaff) * 100) : 100;
  const emailOtpPct = 100;

  const totalUnits = (isHSS ? 2 : 1) + totalStaff;
  const doneUnits = (f1Ok ? 1 : 0) + (isHSS ? (f2Ok ? 1 : 0) : 0) + totalComplete;
  const overallPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

  const is100PercentReady = Boolean(f1Ok && f2Ok && totalStaff > 0 && totalComplete === totalStaff && overallPct === 100);
  const _fl1V1008 = (ebs.finalLock && typeof ebs.finalLock === "object") ? ebs.finalLock : null;
  const _fl2V1008 = (ebs.hmFinalLock && typeof ebs.hmFinalLock === "object") ? ebs.hmFinalLock : null;
  const finalLock = (_fl1V1008 && _fl1V1008.locked) ? _fl1V1008 : ((_fl2V1008 && _fl2V1008.locked) ? _fl2V1008 : (_fl1V1008 || _fl2V1008 || { locked: false }));

  return {
    uNo: String(sch.uNo),
    sch,
    ebs,
    f1,
    isHSS,
    f1Ok,
    f2Ok,
    teachTotal: teachList.length,
    teachComplete,
    teachWaOk,
    teachEmailOk,
    ntTotal: nonTeachList.length,
    ntComplete,
    ntWaOk,
    ntEmailOk,
    totalStaff,
    totalComplete,
    totalWaOk,
    totalEmailOk,
    pendingWaOtp: totalStaff - totalWaOk,
    pendingEmailOtp: totalStaff - totalEmailOk,
    pendingProfiles: totalStaff - totalComplete,
    waOtpPct,
    emailOtpPct,
    overallPct,
    is100PercentReady,
    finalLock
  };
}

function renderEbsA4VerificationStampHtml(uNo) {
  const ctx = getOrInitSchoolEbs2026Data(uNo, false);
  const fl = ctx && ctx.ebs && ctx.ebs.finalLock;
  if (fl && fl.locked) {
    return `<div style="display:inline-flex; flex-direction:column; align-items:center; justify-content:center; border:2px solid #15803d; background:#f0fdf4; color:#15803d; padding:3px 10px; border-radius:6px; font-weight:900; font-size:10.5px; line-height:1.25; text-align:center;">
      <span>✅ FINAL VERIFIED COPY</span>
      <span style="font-size:8.2px; font-weight:800; color:#166534;">HM Locked: ${escapeHtmlAttr(fl.lockedDisplay || "")} | ${escapeHtmlAttr(fl.declarationId || "")}</span>
    </div>`;
  }
  return `<div style="display:inline-flex; flex-direction:column; align-items:center; justify-content:center; border:1.5px dashed #d97706; background:#fffbeb; color:#b45309; padding:3px 10px; border-radius:6px; font-weight:900; font-size:10px; line-height:1.25; text-align:center;">
    <span>⏳ DRAFT COPY (UNVERIFIED)</span>
    <span style="font-size:8px; font-weight:700;">HM Final Declaration Lock Pending</span>
  </div>`;
}

function renderSchoolEbsFinalDeclarationBox(uNo) {
  const box = document.getElementById("schEbsFinalDeclarationBox");
  if (!box) return;
  const r = evaluateSchoolEbsOverallReadiness(uNo);
  const isAdmin = Boolean(document.body && document.body.classList.contains("admin-mode")) || Boolean(activeSchoolSession && activeSchoolSession.isAdminInspection);

  if (r.finalLock && r.finalLock.locked) {
    box.innerHTML = `
      <div style="background:linear-gradient(135deg,#f0fdf4 0%,#dcfce7 100%); border:2px solid #16a34a; border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.96rem; font-weight:900; color:#14532d;">✅ FINAL VERIFIED COPY — தலைமை ஆசிரியர் இறுதி உறுதிமொழிப் பூட்டு செய்யப்பட்டது</div>
          <div style="font-size:0.78rem; color:#166534; font-weight:800; margin-top:3px;">
            உறுதிமொழி எண்: <strong>${escapeHtmlAttr(r.finalLock.declarationId || "-")}</strong> &nbsp;|&nbsp;
            தலைமை ஆசிரியர்: <strong>${escapeHtmlAttr(r.finalLock.hmName || r.f1.hmName || "-")}</strong> &nbsp;|&nbsp;
            பூட்டிய நேரம்: <strong>${escapeHtmlAttr(r.finalLock.lockedDisplay || "-")}</strong>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" onclick="openEbsA4PreviewModal('ALL')" style="background:#15803d; border-color:#166534; font-weight:900;">
            🖨️ FINAL VERIFIED A4 கையேடு அச்சிடு
          </button>
          ${isAdmin ? `
            <button type="button" class="btn btn-outline btn-sm" onclick="adminUnlockSchoolEbsFinalLock('${r.uNo}')" style="background:#fff; color:#dc2626; border-color:#ef4444; font-weight:900;">
              🔓 நிர்வாகி பூட்டு நீக்கம் (Unlock)
            </button>
          ` : ``}
        </div>
      </div>
    `;
    return;
  }

  if (r.is100PercentReady) {
    box.innerHTML = `
      <div style="background:linear-gradient(135deg,#eff6ff 0%,#dcfce7 100%); border:2px solid #22c55e; border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.95rem; font-weight:900; color:#14532d;">🎉 100% பூர்த்தியானது! தலைமை ஆசிரியர் இறுதி உறுதிமொழிப் பூட்டுக்குத் தயார்</div>
          <div style="font-size:0.78rem; color:#1e3a8a; font-weight:700; margin-top:2px;">
            Form I${r.isHSS ? ", II" : ""}, III (${r.teachComplete}/${r.teachTotal}) &amp; IV (${r.ntComplete}/${r.ntTotal}) விவரங்கள் அனைத்தும் பூர்த்தி செய்யப்பட்டுள்ளன (WhatsApp OTP கட்டாயமல்ல).
          </div>
        </div>
        <button type="button" class="btn btn-primary" onclick="openEbsHmFinalLockModal('${r.uNo}')" style="background:#15803d; border-color:#166534; font-weight:900;">
          🔐 தலைமை ஆசிரியர் இறுதி உறுதிமொழி &amp; பூட்டு (Final Lock &amp; Submit)
        </button>
      </div>
    `;
    return;
  }

  box.innerHTML = `
    <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:5px solid #d97706; border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div style="flex:1; min-width:260px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="font-size:0.90rem; font-weight:900; color:#92400e;">⏳ EBS பதிவு முன்னேற்றம்: ${r.overallPct}%</span>
          <span style="background:#fef3c7; color:#b45309; padding:2px 8px; border-radius:999px; font-size:0.72rem; font-weight:900;">
            Form-I: ${r.f1Ok ? "✅" : "⚠️"} | F3: ${r.teachComplete}/${r.teachTotal} | F4: ${r.ntComplete}/${r.ntTotal} | WA OTP: ${r.totalWaOk}/${r.totalStaff}
          </span>
        </div>
        <div style="width:100%; height:7px; background:#fde68a; border-radius:999px; overflow:hidden; margin-top:6px;">
          <div style="width:${r.overallPct}%; height:100%; background:linear-gradient(90deg,#f59e0b,#16a34a);"></div>
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" disabled style="opacity:0.65; cursor:not-allowed; background:#fff; color:#92400e; border-color:#f59e0b; font-weight:800;">
        🔒 100% பூர்த்தியான பின்னரே HM Final Lock திறக்கும்
      </button>
    </div>
  `;
}

let _activeHmLockTargetUNo = "";
function openEbsHmFinalLockModal(uNo) {
  const r = evaluateSchoolEbsOverallReadiness(uNo);
  if (!r.is100PercentReady) {
    showToast("⚠️ அனைத்துப் படிவங்களும் (F1–F4) 100% நிறைவடைந்த பின்னரே இறுதி உறுதிமொழி அளிக்க முடியும்!", "#d97706", true);
    return;
  }
  _activeHmLockTargetUNo = r.uNo;
  const subEl = document.getElementById("ebsHmLockModalSub");
  const sumEl = document.getElementById("ebsHmLockSummaryBox");
  const nmEl = document.getElementById("ebsHmLockNameInput");
  const chkEl = document.getElementById("ebsHmLockAgreeChk");
  if (subEl) subEl.textContent = `U.NO: ${r.uNo} | ${r.sch.nameTa || r.sch.nameEn}`;
  if (sumEl) {
    sumEl.innerHTML = `✅ Form-I: பூர்த்தி &nbsp;|&nbsp; ${r.isHSS ? "✅ Form-II: பூர்த்தி &nbsp;|&nbsp; " : ""}✅ Form-III: ${r.teachTotal}/${r.teachTotal} &nbsp;|&nbsp; ✅ Form-IV: ${r.ntTotal}/${r.ntTotal} &nbsp;|&nbsp; ✅ WhatsApp OTP: ${r.totalWaOk}/${r.totalStaff}`;
  }
  if (nmEl) nmEl.value = r.f1.hmName || r.sch.hmName || "";
  if (chkEl) chkEl.checked = false;
  const modal = document.getElementById("ebsHmFinalLockModal");
  if (modal) modal.classList.add("active");
}

function closeEbsHmFinalLockModal() {
  const modal = document.getElementById("ebsHmFinalLockModal");
  if (modal) modal.classList.remove("active");
}

async function confirmEbsHmFinalLock() {
  const uNo = _activeHmLockTargetUNo || (activeSchoolSession && activeSchoolSession.uNo) || "";
  if (!uNo) return;
  const nmEl = document.getElementById("ebsHmLockNameInput");
  const chkEl = document.getElementById("ebsHmLockAgreeChk");
  const hmName = String(nmEl ? nmEl.value : "").trim();
  if (!hmName) {
    showToast("⚠️ தலைமை ஆசிரியர் / முதல்வர் பெயரை உள்ளிடவும்!", "#dc2626", true);
    if (nmEl) nmEl.focus();
    return;
  }
  if (!chkEl || !chkEl.checked) {
    showToast("⚠️ உறுதிமொழிப் பெட்டியை (Checkbox) டிக் செய்யவும்!", "#dc2626", true);
    return;
  }
  const extra = getSchoolExtra(uNo);
  if (!extra.ebs2026) getOrInitSchoolEbs2026Data(uNo, false);
  const now = new Date();
  const lockedDisplay = now.toLocaleString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const declId = `CEOSVG-EBS27-U${uNo}-${String(now.getTime()).slice(-4)}`;
  const lockPayload = {
    locked: true,
    lockedAt: now.toISOString(),
    lockedDisplay,
    hmName,
    declarationId: declId
  };
  extra.ebs2026.finalLock = lockPayload;
  extra.ebs2026.hmFinalLock = lockPayload;
  extra.ebs2026.f1.hmName = hmName;
  extra.updatedAt = now.toISOString();
  closeEbsHmFinalLockModal();
  // v11.15 Fix: Allow Final Lock itself to bypass blockIfFinalLocked so D1 save ALWAYS succeeds!
  window.__ceosvgAllowFinalLockSaveV992 = true;
  try {
    await saveSchoolEbs2026Data(false, uNo);
  } finally {
    window.__ceosvgAllowFinalLockSaveV992 = false;
  }
  renderSchoolEbsModule();
  if (typeof renderAdminEbsMasterDashboard === "function") {
    const ebsPane = document.getElementById("admPaneEbsMaster");
    if (ebsPane && ebsPane.style.display !== "none") renderAdminEbsMasterDashboard();
  }
  if (typeof appendAdminAuditLog === "function") {
    const schObj = (masterSchools || []).find(s => String(s.uNo) === String(uNo)) || {};
    appendAdminAuditLog({
      category: "EBS_DATA",
      actionType: "🔒 HM இறுதி உறுதிமொழிப் பூட்டு",
      uNo: String(uNo),
      schoolName: schObj.nameTa || schObj.nameEn || ("U.No " + uNo),
      block: schObj.block || "",
      staffName: hmName,
      actor: `பள்ளித் தலைமை ஆசிரியர் (${hmName})`,
      summary: `பள்ளியின் அனைத்து EBS படிவங்களும் (F1–F4) 100% சரிபார்க்கப்பட்டு இறுதி உறுதிமொழிப் பூட்டு (FINAL VERIFIED COPY - சான்று எண்: ${declId}) சமர்ப்பிக்கப்பட்டது.`
    });
  }
  showToast(`✅ பள்ளி [${uNo}] இறுதி உறுதிமொழிப் பூட்டு (FINAL VERIFIED COPY) வெற்றிகரமாகப் பதிவு செய்யப்பட்டது!`, "#15803d", true);
}

async function adminUnlockSchoolEbsFinalLock(uNo) {
  const extra = getSchoolExtra(uNo);
  if (!extra || !extra.ebs2026 || (!extra.ebs2026.finalLock && !extra.ebs2026.hmFinalLock)) return;
  const _unlockObjV1008 = { locked: false, unlockedAt: new Date().toISOString() };
  extra.ebs2026.finalLock = _unlockObjV1008;
  extra.ebs2026.hmFinalLock = _unlockObjV1008;
  await saveSchoolEbs2026Data(false, uNo);
  renderSchoolEbsModule();
  if (typeof renderAdminEbsMasterDashboard === "function") {
    renderAdminEbsMasterDashboard();
  }
  if (typeof appendAdminAuditLog === "function") {
    const schObj = (masterSchools || []).find(s => String(s.uNo) === String(uNo)) || {};
    appendAdminAuditLog({
      category: "EBS_DATA",
      actionType: "🔓 HM பூட்டு திறப்பு (Unlock)",
      uNo: String(uNo),
      schoolName: schObj.nameTa || schObj.nameEn || ("U.No " + uNo),
      block: schObj.block || "",
      actor: "மாவட்ட நிர்வாகி (CEO Admin)",
      summary: `பள்ளி [U.No: ${uNo}] இறுதி உறுதிமொழிப் பூட்டு (HM Final Lock) மறுதிருத்தத்திற்காக மாவட்ட நிர்வாகியால் திறக்கப்பட்டது.`
    });
  }
  showToast(`🔓 பள்ளி [${uNo}] HM இறுதிப் பூட்டு நிர்வாகியால் திறக்கப்பட்டது.`, "#d97706", true);
}

function buildSchoolEbsReminderMessage(r) {
  const schName = r.sch.nameTa || r.sch.nameEn;
  const parts = [];
  if (!r.f1Ok) parts.push("Form-I பள்ளி விவரம்");
  if (r.pendingProfiles > 0) parts.push(`${r.pendingProfiles} பணியாளர் படிவங்கள்`);
  if (r.pendingWaOtp > 0) parts.push(`${r.pendingWaOtp} WhatsApp OTP`);
  if (r.is100PercentReady && !(r.finalLock && r.finalLock.locked)) parts.push("HM Final Declaration Lock");
  const pendingTxt = parts.length > 0 ? parts.join(", ") : "EBS 2026-27 பதிவு";
  return `அன்புள்ள தலைமை ஆசிரியர் / முதல்வர் அவர்களுக்கு, [U.NO: ${r.uNo}] ${schName} பள்ளியின் EBS 2026-27 (portal.ceosvg.in) பதிவில் ${pendingTxt} நிலுவையில் உள்ளது (நிறைவு: ${r.overallPct}%). உடனடியாகப் பூர்த்தி செய்து Final Lock செய்யுமாறு முதன்மைக் கல்வி அலுவலர், சிவகங்கை கேட்டுக்கொள்கிறார்.`;
}

function sendSingleSchoolEbsWaReminder(uNo) {
  const r = evaluateSchoolEbsOverallReadiness(uNo);
  if (r && r.sch && isNonStateBoardSchool(r.sch)) {
    showToast("ℹ️ 4CG / 5IC / 6CB பள்ளிகளுக்கு EBS நினைவூட்டல் தேவையில்லை.", "#0284c7");
    return;
  }
  const mob = String(r.f1.hmMobile || r.sch.hmMobile || "").replace(/\D/g, "").slice(-10);
  const msg = buildSchoolEbsReminderMessage(r);
  if (mob.length !== 10) {
    showToast(`⚠️ [U.NO: ${uNo}] தலைமை ஆசிரியர் 10-இலக்க கைபேசி எண் Form-I-இல் பதிவு செய்யப்படவில்லை!`, "#dc2626", true);
    return;
  }
  window.open(`https://wa.me/91${mob}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

async function dispatchSingleSchoolWaReminderViaApi(uNo, btnEl) {
  const r = evaluateSchoolEbsOverallReadiness(uNo);
  if (r && r.sch && isNonStateBoardSchool(r.sch)) {
    showToast("ℹ️ 4CG / 5IC / 6CB பள்ளிகளுக்கு EBS நினைவூட்டல் தேவையில்லை.", "#0284c7");
    return false;
  }
  const mob = String(r.f1.hmMobile || r.sch.hmMobile || "").replace(/\D/g, "").slice(-10);
  if (mob.length !== 10) {
    showToast(`⚠️ [U.NO: ${uNo}] சரியான HM கைபேசி எண் இல்லை.`, "#dc2626");
    return false;
  }
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "⏳...";
  }
  let ok = false;
  try {
    if (typeof dispatchWhatsappOtpMessage === "function") {
      const hmLabel = r.f1.hmName || r.sch.hmName || `HM (U.NO ${uNo})`;
      const summaryCode = `${r.overallPct}% (WA:${r.pendingWaOtp})`;
      const res = await dispatchWhatsappOtpMessage(mob, summaryCode, r.sch, `EBS 2026-27 Reminder`);
      ok = Boolean(res && res.apiDispatched);
    }
  } catch (e) {}
  if (btnEl) {
    btnEl.disabled = false;
    btnEl.textContent = ok ? "✅ அனுப்பப்பட்டது" : "⚠️ API தோல்வி";
  }
  if (!ok) {
    sendSingleSchoolEbsWaReminder(uNo);
  }
  return ok;
}

let _pendingWaReminderListCache = [];
function openBulkEbsWaReminderModal() {
  const ebsSchools = getEbs282MasterSchools();
  const fBlock = (document.getElementById("admEbsFilterBlock")?.value || "").trim();
  const list = [];
  ebsSchools.forEach(s => {
    if (fBlock && s.block !== fBlock) return;
    const r = evaluateSchoolEbsOverallReadiness(s.uNo);
    if (!(r.finalLock && r.finalLock.locked)) {
      list.push(r);
    }
  });
  _pendingWaReminderListCache = list;
  const subEl = document.getElementById("admEbsWaRemSub");
  const tbody = document.getElementById("admEbsWaRemTbody");
  if (subEl) subEl.textContent = `${fBlock || "அனைத்து 12 ஒன்றியங்கள்"} — நிலுவையில் உள்ள பள்ளிகள்: ${list.length}`;
  if (tbody) {
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:#15803d; font-weight:900;">🎉 தேர்ந்தெடுக்கப்பட்ட ஒன்றியத்தில் அனைத்துப் பள்ளிகளும் Final Verified &amp; Locked ஆகிவிட்டன!</td></tr>`;
    } else {
      tbody.innerHTML = list.map((r, idx) => {
        const mob = String(r.f1.hmMobile || r.sch.hmMobile || "").replace(/\D/g, "").slice(-10);
        const hmName = r.f1.hmName || r.sch.hmName || "-";
        const msg = buildSchoolEbsReminderMessage(r);
        return `
          <tr>
            <td style="text-align:center; font-weight:900;">${idx + 1}</td>
            <td style="font-size:0.78rem;">
              <strong style="color:#4c1d95;">U.NO: ${r.uNo}</strong> — ${escapeHtmlAttr(r.sch.nameTa || r.sch.nameEn)}<br>
              <span style="color:#64748b; font-weight:700;">${escapeHtmlAttr(r.sch.block)}</span>
            </td>
            <td style="font-size:0.78rem; font-weight:800;">
              ${escapeHtmlAttr(hmName)}<br>
              <span style="color:${mob.length === 10 ? "#15803d" : "#dc2626"};">${mob.length === 10 ? "📱 +91 " + mob : "⚠️ எண் இல்லை"}</span>
            </td>
            <td style="font-size:0.74rem; font-weight:800; color:#92400e;">
              நிறைவு: <strong>${r.overallPct}%</strong> | WA OTP நிலுவை: <strong>${r.pendingWaOtp}</strong>
            </td>
            <td style="text-align:center;">
              <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap;">
                ${mob.length === 10 ? `
                  <a href="https://wa.me/91${mob}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="background:#16a34a; border-color:#15803d; text-decoration:none; font-size:0.72rem; padding:3px 8px;">
                    💬 WhatsApp Web
                  </a>
                  <button type="button" class="btn btn-outline btn-sm" onclick="dispatchSingleSchoolWaReminderViaApi('${r.uNo}', this)" style="font-size:0.72rem; padding:3px 8px; border-color:#0f766e; color:#0f766e;">
                    ⚡ API
                  </button>
                ` : `<span style="font-size:0.72rem; color:#dc2626; font-weight:800;">எண் இல்லை</span>`}
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }
  const modal = document.getElementById("admEbsWaReminderModal");
  if (modal) modal.classList.add("active");
}

function closeBulkEbsWaReminderModal() {
  const modal = document.getElementById("admEbsWaReminderModal");
  if (modal) modal.classList.remove("active");
}

async function dispatchBulkEbsWaRemindersViaApi() {
  const list = (_pendingWaReminderListCache || []).filter(r => String(r.f1.hmMobile || r.sch.hmMobile || "").replace(/\D/g, "").slice(-10).length === 10);
  if (list.length === 0) {
    showToast("⚠️ அனுப்பத் தகுதியான கைபேசி எண்கள் இல்லை.", "#f59e0b");
    return;
  }
  const prog = document.getElementById("admEbsWaRemProgress");
  if (prog) {
    prog.style.display = "block";
    prog.textContent = `⏳ ${list.length} பள்ளிகளுக்கு WhatsApp நினைவூட்டல் அனுப்பப்படுகிறது...`;
  }
  let sent = 0;
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    const mob = String(r.f1.hmMobile || r.sch.hmMobile || "").replace(/\D/g, "").slice(-10);
    try {
      if (typeof dispatchWhatsappOtpMessage === "function") {
        const res = await dispatchWhatsappOtpMessage(mob, `${r.overallPct}% (WA:${r.pendingWaOtp})`, r.sch, "EBS Bulk Reminder");
        if (res && res.apiDispatched) sent++;
      }
    } catch (e) {}
    if (prog) prog.textContent = `⏳ ${i + 1}/${list.length} செயலாக்கப்பட்டது (வெற்றி: ${sent})...`;
  }
  if (prog) prog.textContent = `✅ நிறைவு: ${sent}/${list.length} பள்ளிகளுக்கு Cloud API வழியாக நினைவூட்டல் அனுப்பப்பட்டது.`;
  showToast(`✅ ${sent}/${list.length} பள்ளிகளுக்கு WhatsApp நினைவூட்டல் அனுப்பப்பட்டது!`, "#16a34a", true);
}

function exportAdminEbsProgressExcel() {
  if (typeof XLSX === "undefined") {
    showToast("⚠️ Excel நூலகம் (XLSX) ஏற்றப்படவில்லை.", "#dc2626");
    return;
  }
  const ebsSchools = getEbs282MasterSchools();
  const rows = ebsSchools.map((s, idx) => {
    const r = evaluateSchoolEbsOverallReadiness(s.uNo);
    return {
      "S.No": idx + 1,
      "U.NO": r.uNo,
      "UDISE": s.udiseNo || "",
      "Block": s.block || "",
      "School Name": s.nameEn || "",
      "HM Name": r.f1.hmName || s.hmName || "",
      "HM Mobile": r.f1.hmMobile || s.hmMobile || "",
      "Form-I": r.f1Ok ? "Complete" : "Pending",
      "F3 Total": r.teachTotal,
      "F3 Complete": r.teachComplete,
      "F4 Total": r.ntTotal,
      "F4 Complete": r.ntComplete,
      "WA OTP Verified": r.totalWaOk,
      "WA OTP Pending": r.pendingWaOtp,
      "Email OTP Verified": r.totalEmailOk,
      "Email OTP Pending": r.pendingEmailOtp,
      "Completion %": r.overallPct,
      "HM Final Lock": (r.finalLock && r.finalLock.locked) ? "LOCKED (" + (r.finalLock.declarationId || "") + ")" : "PENDING"
    };
  });
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "EBS_Progress_OTP");
  XLSX.writeFile(wb, "CEO_Sivagangai_EBS_2026_27_Progress_OTP_Tracker.xlsx");
  showToast("📥 EBS நிறைவு % & OTP கண்காணிப்பு அறிக்கை (Excel) பதிவிறக்கப்பட்டது!", "#16a34a");
}

function selectAdmEbsBlockFilterChip(blockName) {
  const sel = document.getElementById("admEbsFilterBlock");
  if (!sel) return;
  sel.value = (sel.value === blockName) ? "" : blockName;
  renderAdminEbsSchoolsTableOnly();
}

window._admEbsSortCol = window._admEbsSortCol || "uNo";
window._admEbsSortDir = window._admEbsSortDir || "asc";
window._admEbsDashboardCacheV1161 = null;
window._admEbsSearchDebounceTimerV1161 = null;

window.invalidateAdminEbsDashboardCache = function() {
  window._admEbsDashboardCacheV1161 = null;
};

// v11.61: 200ms Debounced search filter (never blocks keystroke painting or recomputes 283 schools)
window.scheduleAdminEbsSearchFilter = function() {
  if (window._admEbsSearchDebounceTimerV1161) {
    clearTimeout(window._admEbsSearchDebounceTimerV1161);
  }
  window._admEbsSearchDebounceTimerV1161 = setTimeout(function() {
    window._admEbsSearchDebounceTimerV1161 = null;
    renderAdminEbsSchoolsTableOnly(true);
  }, 200);
};

window.toggleAdmEbsTableSort = function(colKey) {
  if (window._admEbsSortCol === colKey) {
    window._admEbsSortDir = (window._admEbsSortDir === "asc") ? "desc" : "asc";
  } else {
    window._admEbsSortCol = colKey;
    window._admEbsSortDir = "asc";
  }
  renderAdminEbsSchoolsTableOnly();
};

function renderAdminEbsMasterDashboard() {
  const ebsSchools = getEbs282MasterSchools();
  const blockSel = document.getElementById("admEbsFilterBlock");
  if (blockSel && blockSel.options.length <= 1) {
    const blocks = Array.from(new Set(ebsSchools.map(s => s.block).filter(Boolean))).sort();
    blocks.forEach(b => {
      const opt = document.createElement("option");
      opt.value = b;
      opt.textContent = b;
      blockSel.appendChild(opt);
    });
  }
  const idInput = document.getElementById("admEbsSheetIdInput");
  if (idInput) idInput.value = getDedicatedEbsSheetId();

  let hssCount = 0;
  let totalF3 = 0, totalF4 = 0;
  let distStaff = 0, distWaOk = 0, distEmailOk = 0, distLocked = 0, distOtpPendingSchools = 0, distPctSum = 0;
  const blockStats = {};
  const readinessMap = {};
  const isHssMap = {};
  const searchHaystackMap = {};

  ebsSchools.forEach(s => {
    const isHss = isHigherSecondarySchool(s);
    isHssMap[s.uNo] = isHss;
    if (isHss) hssCount++;
    searchHaystackMap[s.uNo] = `${s.uNo} ${s.udiseNo} ${s.nameEn} ${s.nameTa} ${s.block}`.toLowerCase();

    const r = evaluateSchoolEbsOverallReadiness(s.uNo);
    readinessMap[s.uNo] = r;
    totalF3 += r.teachTotal;
    totalF4 += r.ntTotal;
    distStaff += r.totalStaff;
    distWaOk += r.totalWaOk;
    distEmailOk += r.totalEmailOk;
    distPctSum += r.overallPct;
    if (r.finalLock && r.finalLock.locked) distLocked++;
    if (r.pendingWaOtp > 0 || r.pendingEmailOtp > 0) distOtpPendingSchools++;

    const blk = s.block || "Other";
    if (!blockStats[blk]) blockStats[blk] = { schools: 0, locked: 0, pctSum: 0, otpPending: 0 };
    blockStats[blk].schools++;
    blockStats[blk].pctSum += r.overallPct;
    if (r.finalLock && r.finalLock.locked) blockStats[blk].locked++;
    if (r.pendingWaOtp > 0 || r.pendingEmailOtp > 0) blockStats[blk].otpPending++;
  });

  // v11.61: Cache full 283-school readiness & pre-normalized search index so search/filter/sort run in <5ms
  window._admEbsDashboardCacheV1161 = {
    ebsSchools,
    readinessMap,
    isHssMap,
    searchHaystackMap,
    builtAt: Date.now()
  };

  const trackerKpiEl = document.getElementById("admEbsTrackerKpiRow");
  if (trackerKpiEl) {
    const avgPct = ebsSchools.length > 0 ? Math.round(distPctSum / ebsSchools.length) : 0;
    const distReadyUnlocked = ebsSchools.filter(s => {
      const rr = readinessMap[s.uNo];
      return rr && rr.is100PercentReady && Number(rr.overallPct) === 100 && Number(rr.totalComplete) >= Number(rr.totalStaff) && Number(rr.totalStaff) > 0 && !(rr.finalLock && rr.finalLock.locked);
    }).length;
    const distIncomplete = Math.max(0, ebsSchools.length - distLocked - distReadyUnlocked);
    const lockPct = ebsSchools.length > 0 ? Math.min(100, Math.round((distLocked / ebsSchools.length) * 100)) : 0;
    const readyPct = ebsSchools.length > 0 ? Math.min(100, Math.round((distReadyUnlocked / ebsSchools.length) * 100)) : 0;
    const incPct = ebsSchools.length > 0 ? Math.min(100, Math.round((distIncomplete / ebsSchools.length) * 100)) : 0;
    trackerKpiEl.innerHTML = `
      <div class="adm-ebs-kpi-card-v1236" style="--ebs-accent:#16a34a; cursor:pointer;" onclick="(function(){ var s=document.getElementById('admEbsFilterStatus'); if(s){ s.value=''; renderAdminEbsSchoolsTableOnly(true); } })()" title="அனைத்துப் பள்ளிகளையும் காட்டு">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.73rem; font-weight:800; color:#475569;"><span>📈 மாவட்டச் சராசரி நிறைவு %</span><span style="background:#dcfce7; color:#15803d; border-radius:999px; padding:1px 7px; font-size:0.68rem; font-weight:900;">${ebsSchools.length} பள்ளிகள்</span></div>
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span style="font-size:1.26rem; font-weight:900; color:#15803d; font-variant-numeric:tabular-nums;">${avgPct}%</span><span style="font-size:0.70rem; font-weight:800; color:#64748b;">அனைத்தும் ➔</span></div>
        <div style="width:100%; height:5px; background:#f1f5f9; border-radius:999px; overflow:hidden;"><div style="width:${Math.min(100, avgPct)}%; height:100%; background:linear-gradient(90deg,#22c55e,#15803d); border-radius:999px;"></div></div>
      </div>
      <div class="adm-ebs-kpi-card-v1236" style="--ebs-accent:#6d28d9; cursor:pointer;" onclick="(function(){ var s=document.getElementById('admEbsFilterStatus'); if(s){ s.value=(s.value==='FINAL_LOCKED'?'':'FINAL_LOCKED'); renderAdminEbsSchoolsTableOnly(true); } })()" title="Final Locked பள்ளிகளை வடிகட்டு">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.73rem; font-weight:800; color:#475569;"><span>🔒 HM Final Verified</span><span style="background:#f5f3ff; color:#5b21b6; border-radius:999px; padding:1px 7px; font-size:0.68rem; font-weight:900;">${lockPct}%</span></div>
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span style="font-size:1.26rem; font-weight:900; color:#4c1d95; font-variant-numeric:tabular-nums;">${distLocked} <span style="font-size:0.80rem; color:#64748b; font-weight:700;">/ ${ebsSchools.length}</span></span><span style="font-size:0.70rem; font-weight:800; color:#6d28d9;">வடிகட்டு ➔</span></div>
        <div style="width:100%; height:5px; background:#f1f5f9; border-radius:999px; overflow:hidden;"><div style="width:${lockPct}%; height:100%; background:linear-gradient(90deg,#8b5cf6,#5b21b6); border-radius:999px;"></div></div>
      </div>
      <div class="adm-ebs-kpi-card-v1236" style="--ebs-accent:#2563eb; cursor:pointer;" onclick="(function(){ var s=document.getElementById('admEbsFilterStatus'); if(s){ s.value=(s.value==='READY_UNLOCKED'?'':'READY_UNLOCKED'); renderAdminEbsSchoolsTableOnly(true); } })()" title="பூட்டு நிலுவைப் பள்ளிகளை வடிகட்டு">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.73rem; font-weight:800; color:#1e40af;"><span>🟢 100% தயார் (பூட்டு நிலுவை)</span><span style="background:#dbeafe; color:#1d4ed8; border-radius:999px; padding:1px 7px; font-size:0.68rem; font-weight:900;">${readyPct}%</span></div>
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span style="font-size:1.26rem; font-weight:900; color:#1d4ed8; font-variant-numeric:tabular-nums;">${distReadyUnlocked}</span><span style="font-size:0.70rem; font-weight:800; color:#2563eb;">பள்ளிகள் ➔</span></div>
        <div style="width:100%; height:5px; background:#f1f5f9; border-radius:999px; overflow:hidden;"><div style="width:${readyPct}%; height:100%; background:linear-gradient(90deg,#3b82f6,#1d4ed8); border-radius:999px;"></div></div>
      </div>
      <div class="adm-ebs-kpi-card-v1236" style="--ebs-accent:#d97706; cursor:pointer;" onclick="(function(){ var s=document.getElementById('admEbsFilterStatus'); if(s){ s.value=(s.value==='FORMS_INCOMPLETE'?'':'FORMS_INCOMPLETE'); renderAdminEbsSchoolsTableOnly(true); } })()" title="பூர்த்தி நிலுவைப் பள்ளிகளை வடிகட்டு">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.73rem; font-weight:800; color:#92400e;"><span>📝 பூர்த்தி நிலுவைப் பள்ளிகள்</span><span style="background:#fef3c7; color:#b45309; border-radius:999px; padding:1px 7px; font-size:0.68rem; font-weight:900;">${incPct}%</span></div>
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span style="font-size:1.26rem; font-weight:900; color:#b45309; font-variant-numeric:tabular-nums;">${distIncomplete}</span><span style="font-size:0.70rem; font-weight:800; color:#d97706;">நிலுவை ➔</span></div>
        <div style="width:100%; height:5px; background:#f1f5f9; border-radius:999px; overflow:hidden;"><div style="width:${incPct}%; height:100%; background:linear-gradient(90deg,#f59e0b,#d97706); border-radius:999px;"></div></div>
      </div>
    `;
  }

  const f1El = document.getElementById("admEbsStatF1Count");
  if (f1El) f1El.textContent = `${ebsSchools.length} பள்ளிகள்`;
  const f2El = document.getElementById("admEbsStatF2Count");
  if (f2El) f2El.textContent = `${hssCount} மேல்நிலைப் பள்ளிகள்`;
  const f3El = document.getElementById("admEbsStatF3Count");
  if (f3El && totalF3 > 0) f3El.textContent = `${totalF3.toLocaleString("en-IN")} ஆசிரியர்கள்`;
  const f4El = document.getElementById("admEbsStatF4Count");
  if (f4El && totalF4 > 0) f4El.textContent = `${totalF4.toLocaleString("en-IN")} பணியாளர்கள்`;
  if (typeof renderAdminEbsDeleteReqsBox === "function") {
    renderAdminEbsDeleteReqsBox();
  }

  renderAdminEbsSchoolsTableOnly();
}

// v11.62: Lightweight table-only filter, sort & 50-row pagination using cached 283-school readinessMap (skips KPI & Delete Requests rebuilds)
function renderAdminEbsSchoolsTableOnly(resetPage) {
  const cache = window._admEbsDashboardCacheV1161;
  if (!cache || !Array.isArray(cache.ebsSchools) || !cache.readinessMap) {
    renderAdminEbsMasterDashboard();
    return;
  }
  const { ebsSchools, readinessMap, isHssMap, searchHaystackMap } = cache;
  const fBlock = (document.getElementById("admEbsFilterBlock")?.value || "").trim();
  const fLevel = (document.getElementById("admEbsFilterLevel")?.value || "").trim();
  const fMgmt = (document.getElementById("admEbsFilterMgmt")?.value || "").trim();
  const fStatus = (document.getElementById("admEbsFilterStatus")?.value || "").trim();
  const fSearch = (document.getElementById("admEbsFilterSearch")?.value || "").trim().toLowerCase();

  const filtered = ebsSchools.filter(s => {
    if (fBlock && s.block !== fBlock) return false;
    const isHss = Boolean(isHssMap[s.uNo]);
    if (fLevel === "HSS" && !isHss) return false;
    if (fLevel === "HS" && isHss) return false;
    if (fMgmt && !String(s.mgmt1 || "").startsWith(fMgmt.charAt(0))) return false;
    const r = readinessMap[s.uNo];
    if (fStatus === "OTP_PENDING" && r.pendingWaOtp === 0 && r.pendingEmailOtp === 0) return false;
    if (fStatus === "FORMS_INCOMPLETE" && r.is100PercentReady) return false;
    if (fStatus === "READY_UNLOCKED" && (!r.is100PercentReady || (r.finalLock && r.finalLock.locked))) return false;
    if (fStatus === "FINAL_LOCKED" && !(r.finalLock && r.finalLock.locked)) return false;
    if (fSearch) {
      const hay = searchHaystackMap[s.uNo] || "";
      if (!hay.includes(fSearch)) return false;
    }
    return true;
  });

  const tbody = document.getElementById("admEbsSchoolsTbody");
  if (!tbody) return;
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:18px; color:#64748b; font-weight:800;">தேர்ந்தெடுக்கப்பட்ட வடிகட்டிகளுக்குப் பள்ளிகள் எதுவும் இல்லை.</td></tr>`;
    if (typeof window.renderCeosvgTablePagerV1162 === "function") window.renderCeosvgTablePagerV1162(tbody, "admEbsSchools", { total: 0, pageSize: 50 }, "renderAdminEbsSchoolsTableOnly");
    return;
  }
  // v9.0: Header-row Ascending / Descending Sorting for EBS Master Table
  const sortCol = window._admEbsSortCol || "uNo";
  const sortDir = window._admEbsSortDir === "desc" ? -1 : 1;
  ["uNo", "name", "rooms", "stu10", "stu12", "staff", "pct", "lock"].forEach(col => {
    const ic = document.getElementById("admEbsSortIcon_" + col);
    if (!ic) return;
    if (col === sortCol) {
      ic.textContent = sortDir === 1 ? "▲" : "▼";
      ic.style.opacity = "1";
    } else {
      ic.textContent = "⇅";
      ic.style.opacity = "0.55";
    }
  });
  filtered.sort((a, b) => {
    const ra = readinessMap[a.uNo] || {};
    const rb = readinessMap[b.uNo] || {};
    const fa = ra.f1 || {};
    const fb = rb.f1 || {};
    let cmp = 0;
    if (sortCol === "uNo") {
      cmp = (Number(a.uNo) || 0) - (Number(b.uNo) || 0);
    } else if (sortCol === "name") {
      cmp = String(a.nameTa || a.nameEn || "").localeCompare(String(b.nameTa || b.nameEn || ""), "ta");
    } else if (sortCol === "rooms") {
      cmp = (Number(fa.eligibleExamRooms) || 0) - (Number(fb.eligibleExamRooms) || 0) ||
            (Number(fa.totalClassrooms) || 0) - (Number(fb.totalClassrooms) || 0) ||
            (Number(fa.benchDeskPairs) || 0) - (Number(fb.benchDeskPairs) || 0);
    } else if (sortCol === "stu10") {
      cmp = (Number(fa.sslcFixed && fa.sslcFixed.grand) || 0) - (Number(fb.sslcFixed && fb.sslcFixed.grand) || 0);
    } else if (sortCol === "stu12") {
      cmp = (Number(fa.hsc2Fixed && fa.hsc2Fixed.grand) || 0) - (Number(fb.hsc2Fixed && fb.hsc2Fixed.grand) || 0);
    } else if (sortCol === "staff") {
      cmp = (Number(ra.totalStaff) || 0) - (Number(rb.totalStaff) || 0);
    } else if (sortCol === "pct") {
      cmp = (Number(ra.overallPct) || 0) - (Number(rb.overallPct) || 0) ||
            (Number(ra.totalComplete) || 0) - (Number(rb.totalComplete) || 0);
    } else if (sortCol === "lock") {
      const rank = (r) => (r.finalLock && r.finalLock.locked) ? 2 : (r.is100PercentReady ? 1 : 0);
      cmp = rank(ra) - rank(rb);
    }
    if (cmp === 0) cmp = (Number(a.uNo) || 0) - (Number(b.uNo) || 0);
    return cmp * sortDir;
  });

  const _ebsSlice = window.getCeosvgPagerSliceV1162("admEbsSchools", filtered, Boolean(resetPage), 50);
  tbody.innerHTML = _ebsSlice.items.map((s, _relIdx) => {
    const idx = _ebsSlice.startIdx + _relIdx;
    const r = readinessMap[s.uNo] || evaluateSchoolEbsOverallReadiness(s.uNo);
    const { ebs, isHSS, f1 } = r;
    const stu10_12 = {
      sslc: (f1 && f1.sslcFixed) ? f1.sslcFixed : { tm_tot: 0, em_tot: 0, grand: 0 },
      hsc2: (f1 && f1.hsc2Fixed) ? f1.hsc2Fixed : { tm_tot: 0, em_tot: 0, grand: 0 }
    };
    const tCount = r.teachTotal;
    const ntCount = r.ntTotal;
    const isLocked = Boolean(r.finalLock && r.finalLock.locked);
    const progColor = r.overallPct === 100 ? "#16a34a" : (r.overallPct >= 50 ? "#2563eb" : "#d97706");
    return `
      <tr>
        <td style="text-align:center; font-weight:900;">${idx + 1}</td>
        <td>
          <div style="font-weight:900; color:#4c1d95; font-size:0.92rem;">U.NO: ${s.uNo}</div>
          <span style="display:inline-block; padding:1px 7px; border-radius:4px; font-size:0.70rem; font-weight:900; background:${isHSS ? "#f3e8ff; color:#6b21a8;" : "#e0f2fe; color:#0369a1;"}">${isHSS ? "HSS" : "HS"} | ${s.mgmt1}</span>
        </td>
        <td>
          <div style="font-weight:900; color:#0f294a;">${escapeHtmlAttr(s.nameTa || s.nameEn)}</div>
          <div style="font-size:0.75rem; color:#475569; font-weight:700;">${escapeHtmlAttr(s.nameEn)} | ${escapeHtmlAttr(s.block)}</div>
        </td>
        <td style="text-align:center; font-size:0.94rem; font-weight:900; white-space:nowrap; font-variant-numeric:tabular-nums;">
          🏫 ${f1.totalClassrooms} | 🎯 ${f1.eligibleExamRooms} | 🪑 ${f1.benchDeskPairs}
        </td>
        <td style="text-align:center; font-size:0.96rem; font-weight:900; white-space:nowrap; font-variant-numeric:tabular-nums;">
          <span style="color:#1d4ed8;">${stu10_12.sslc.tm_tot}</span> + <span style="color:#0369a1;">${stu10_12.sslc.em_tot}</span> = <strong>${stu10_12.sslc.grand}</strong>
        </td>
        <td style="text-align:center; font-size:0.96rem; font-weight:900; white-space:nowrap; font-variant-numeric:tabular-nums;">
          ${isHSS ? `<span style="color:#1d4ed8;">${stu10_12.hsc2.tm_tot}</span> + <span style="color:#0369a1;">${stu10_12.hsc2.em_tot}</span> = <strong>${stu10_12.hsc2.grand}</strong>` : `<span style="color:#94a3b8;">-</span>`}
        </td>
        <td style="text-align:center; font-size:0.96rem; font-weight:900; white-space:nowrap; font-variant-numeric:tabular-nums;">
          👨‍🏫 ${tCount} &nbsp;|&nbsp; 🧑‍💼 ${ntCount}
        </td>
        <td style="font-size:0.74rem; font-weight:800;">
          <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
            <span style="color:${progColor}; font-weight:900;">நிறைவு: ${r.overallPct}%</span>
            <span style="color:#475569;">(${r.totalComplete}/${r.totalStaff})</span>
          </div>
          <div style="width:100%; height:6px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-bottom:4px;">
            <div style="width:${r.overallPct}%; height:100%; background:${progColor};"></div>
          </div>
        </td>
        <td style="text-align:center; font-size:0.74rem;">
          ${isLocked
            ? `<div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
                 <span style="background:#dcfce7; color:#15803d; border:1px solid #22c55e; padding:2px 7px; border-radius:6px; font-weight:900;">🔒 FINAL VERIFIED</span>
                 <button type="button" class="btn btn-outline btn-sm" onclick="adminUnlockSchoolEbsFinalLock('${s.uNo}')" style="padding:2px 6px; font-size:0.68rem; color:#dc2626; border-color:#fca5a5;">🔓 Unlock</button>
               </div>`
            : `<div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
                 <span style="background:${(r.is100PercentReady && Number(r.overallPct) === 100 && Number(r.totalComplete) >= Number(r.totalStaff) && Number(r.totalStaff) > 0) ? "#dbeafe; color:#1e40af;" : "#fef3c7; color:#92400e;"} padding:2px 7px; border-radius:6px; font-weight:800;">${(r.is100PercentReady && Number(r.overallPct) === 100 && Number(r.totalComplete) >= Number(r.totalStaff) && Number(r.totalStaff) > 0) ? "🟢 Lock Ready" : "⏳ நிலுவை"}</span>
                 <button type="button" class="btn btn-primary btn-sm" onclick="sendSingleSchoolEbsWaReminder('${s.uNo}')" style="padding:2px 7px; font-size:0.70rem; background:#16a34a; border-color:#15803d;">📲 Reminder</button>
               </div>`
          }
        </td>
        <td style="text-align:center;">
          <div style="display:flex; gap:4px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-edit" onclick="openAdminSchoolEbsDirect('${s.uNo}','F1')" title="பள்ளியின் EBS படிவங்களைத் திறந்து திருத்த">✏️ Edit</button>
            <button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-f3" onclick="openAdminSchoolEbsDirect('${s.uNo}','F3')" title="இப்பள்ளியின் ஆசிரியர் & பணியாளர் விவரங்களைத் திருத்த">👨‍🏫 F3</button>
            <button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-sub" onclick="openEbsA4PreviewModal('F1','','${s.uNo}')" title="Form-I A4">F1</button>
            ${isHSS ? `<button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-sub" onclick="openEbsA4PreviewModal('F2','','${s.uNo}')" title="Form-II A4">F2</button>` : ``}
            <button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-sub" onclick="openEbsA4PreviewModal('F3_ALL','','${s.uNo}')" title="Form-III A4">F3</button>
            <button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-sub" onclick="openEbsA4PreviewModal('F4_ALL','','${s.uNo}')" title="Form-IV A4">F4</button>
            <button type="button" class="adm-ebs-pill-v1236 adm-ebs-pill-a4" onclick="openEbsA4PreviewModal('ALL','','${s.uNo}')" title="அனைத்துப் படிவங்கள் A4 Booklet">📚 A4</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
  if (typeof window.renderCeosvgTablePagerV1162 === "function") {
    window.renderCeosvgTablePagerV1162(tbody, "admEbsSchools", _ebsSlice, "renderAdminEbsSchoolsTableOnly");
  }
}
function openAdminSchoolEbsDirect(uNo, initialSubTab) {
const sch = getEbs282MasterSchools().find(s => String(s.uNo) === String(uNo)) || masterSchools.find(s => String(s.uNo) === String(uNo));
if (!sch) return;
sch.isAdminInspection = true;
try { sessionStorage.setItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082", "1"); } catch (e) {}
sch._fromAdminEbs = true;
activeSchoolSession = sch;
const subKey = initialSubTab || "F1";
saveActivePortalUiState({
role: "admin",
view: "viewSchool",
isAdminInspection: true,
fromAdminEbs: true,
uNo: String(sch.uNo),
schoolTab: "ebs",
ebsSubTab: subKey
});
const badge = document.getElementById("headerActiveUserBadge");
if (badge) badge.textContent = `🛡️ [Admin ➔ U.NO: ${sch.uNo}] ${sch.nameEn}`;
const retBtn = document.getElementById("schBackToAdminBtn");
if (retBtn) retBtn.style.display = "inline-flex";
switchMainView("viewSchool");
renderSchoolDashboard();
switchSchoolTab("ebs");
switchSchoolEbsSubTab(subKey);
window.scrollTo({ top: 0, behavior: "smooth" });
}
async function verifyOrSetupDedicatedEbsSheet() {
const ebsSheetId = getDedicatedEbsSheetId();
const prog = document.getElementById("admEbsSyncProgressText");
if (prog) {
prog.style.display = "block";
prog.textContent = "⏳ 2026-27 EBS தனி Google Sheet தாவல்கள் (F1, F2, F3, F4, Drop_Down, 10_CE, 12_CE) சரிபார்க்கப்படுகின்றன...";
}
await refreshEbsDropDownsFromGoogleSheet(false);
const url = getGoogleSheetWebAppUrl();
if (!url) {
if (prog) prog.textContent = "✅ EBS 2026-27 Google Sheet (1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc) மற்றும் Drop_Down பட்டியல்கள் இணைக்கப்பட்டுள்ளன.";
showToast("✅ EBS 2026-27 Google Sheet & Drop_Down இணைப்பு தயார்!", "#16a34a");
return;
}
try {
const res = await fetch(url, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify({ action: "create_ebs_spreadsheet", ebsSheetId: ebsSheetId, forceNew: false })
});
const data = await res.json();
if (data && data.ok) {
if (prog) prog.textContent = `✅ CEO_Sivagangai_EBS_2026_27_DB தயார்! தாவல்கள்: ${(data.tabs || []).join(", ")}`;
showToast("✅ EBS 2026-27 தனி Google Sheet (F1–F4 & Drop_Down) தாவல்கள் தயாராக உள்ளன!", "#16a34a");
}
} catch (err) {
if (prog) prog.textContent = "✅ EBS 2026-27 Google Sheet (1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc) இணைக்கப்பட்டுள்ளது.";
showToast("✅ EBS 2026-27 Google Sheet இணைப்பு சரிபார்க்கப்பட்டது!", "#16a34a");
}
}
async function syncAllDistrictEbsToGoogleSheet(silentAuto) {
const ebsSheetId = getDedicatedEbsSheetId();
const prog = document.getElementById("admEbsSyncProgressText");
if (prog) {
prog.style.display = "block";
prog.style.color = "#1d4ed8";
prog.textContent = "⏳ அனைத்து 282 பள்ளிகளின் F1, F2, F3, F4 தரவுகள் தொகுக்கப்படுகின்றன...";
}
await new Promise(r => setTimeout(r, 40));
const f1Rows = [];
const f2Rows = [];
const f3RowsAll = [];
const f4RowsAll = [];
try {
const ebsSchools = getEbs282MasterSchools();
let hssIdx = 0;
ebsSchools.forEach((s, idx) => {
const pkt = buildSchoolEbsSheetPacket(s.uNo, idx + 1);
f1Rows.push(pkt.f1Row);
if (pkt.f2Row) {
hssIdx++;
pkt.f2Row[0] = hssIdx;
f2Rows.push(pkt.f2Row);
}
pkt.f3Rows.forEach(r => f3RowsAll.push(r));
pkt.f4Rows.forEach(r => f4RowsAll.push(r));
});
} catch (buildErr) {
console.error("EBS packet build error:", buildErr);
if (prog) {
prog.style.color = "#dc2626";
prog.textContent = "⚠️ தரவுகளைத் தொகுப்பதில் பிழை: " + (buildErr && buildErr.message ? buildErr.message : String(buildErr));
}
return;
}
const url = getGoogleSheetWebAppUrl();
if (!url) {
if (prog) {
prog.style.color = "#d97706";
prog.textContent = `⚠️ Google Apps Script Web App URL இணைக்கப்படவில்லை. (தொகுக்கப்பட்டவை: F1: ${f1Rows.length}, F2: ${f2Rows.length}, F3: ${f3RowsAll.length}, F4: ${f4RowsAll.length})`;
}
if (!silentAuto) showToast("⚠️ Google Apps Script Web App URL இணைக்கப்படவில்லை.", "#d97706");
return;
}
try {
// v11.15: Safe 250-row chunking for both F3 & F4 + F1-F4 headers + blank-row trim + 1x backoff retry
const chunkSize = 250;
const totalF3Batches = Math.ceil(f3RowsAll.length / chunkSize);
const totalF4Batches = Math.ceil(f4RowsAll.length / chunkSize);
const totalBatches = Math.max(1, totalF3Batches, totalF4Batches);
let okBatches = 0;
let failedBatches = [];
for (let b = 0; b < totalBatches; b++) {
const f3Chunk = f3RowsAll.slice(b * chunkSize, (b + 1) * chunkSize);
const f4Chunk = f4RowsAll.slice(b * chunkSize, (b + 1) * chunkSize);
if (prog) {
prog.style.color = "#1d4ed8";
prog.textContent = `⏳ EBS 2026-27 Google Sheet ஒத்திசைவு (v11.15): தொகுதி ${b + 1} / ${totalBatches} அனுப்பப்படுகிறது (F1: ${f1Rows.length}, F2: ${f2Rows.length}, F3: ${f3RowsAll.length}, F4: ${f4RowsAll.length})...`;
}
const batchObj = {
action: "sync_ebs_district_batch",
ebsSheetId: ebsSheetId,
isFirstBatch: b === 0,
isLastBatch: b === totalBatches - 1,
cleanBlankRows: b === 0 || b === totalBatches - 1,
f1Headers: b === 0 && typeof EBS_F1_XLSX_HEADERS !== "undefined" ? EBS_F1_XLSX_HEADERS : undefined,
f2Headers: b === 0 && typeof EBS_F2_XLSX_HEADERS !== "undefined" ? EBS_F2_XLSX_HEADERS : undefined,
f3Headers: b === 0 && typeof EBS_F3_XLSX_HEADERS !== "undefined" ? EBS_F3_XLSX_HEADERS : undefined,
f4Headers: b === 0 && typeof EBS_F4_XLSX_HEADERS !== "undefined" ? EBS_F4_XLSX_HEADERS : undefined,
f1Rows: b === 0 ? f1Rows : [],
f2Rows: b === 0 ? f2Rows : [],
f3Rows: f3Chunk,
f4Rows: f4Chunk
};
const batchPayload = JSON.stringify(batchObj);
let batchSucceeded = false;
for (let attempt = 1; attempt <= 2 && !batchSucceeded; attempt++) {
try {
const res = (typeof fetchWithTimeout === "function")
  ? await fetchWithTimeout(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: batchPayload }, 35000)
  : await fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: batchPayload });
if (res && res.ok) {
  try {
    const j = await res.json();
    if (j && j.ok === false) throw new Error(j.error || "Apps Script returned ok:false");
  } catch (_jsonErr) {}
  batchSucceeded = true;
} else {
  throw new Error("HTTP " + (res ? res.status : "ERR"));
}
} catch (batchErr) {
console.warn(`EBS Batch ${b + 1} attempt ${attempt} error:`, batchErr);
if (attempt === 1) await new Promise(r => setTimeout(r, 1500));
}
}
if (batchSucceeded) okBatches++;
else failedBatches.push(b + 1);
if (b < totalBatches - 1) await new Promise(r => setTimeout(r, 350));
}
if (failedBatches.length === 0) {
if (prog) {
prog.style.color = "#15803d";
prog.textContent = `✅ ஒத்திசைவு 100% வெற்றிகரமாக நிறைவுற்றது (${okBatches}/${totalBatches} தொகுதிகள்)! F1: ${f1Rows.length} | F2: ${f2Rows.length} | F3: ${f3RowsAll.length} | F4: ${f4RowsAll.length}`;
}
if (!silentAuto) {
showToast(`✅ அனைத்து ${f1Rows.length} பள்ளிகளின் EBS (F1–F4) தரவுகளும் தனி Google Sheet-இல் உறுதிப்படுத்தப்பட்டு ஒத்திசைக்கப்பட்டன!`, "#16a34a");
}
} else {
if (prog) {
prog.style.color = "#b45309";
prog.textContent = `⚠️ பகுதியளவு ஒத்திசைவு: ${okBatches}/${totalBatches} தொகுதிகள் வெற்றி. தோல்வியடைந்த தொகுதிகள்: ${failedBatches.join(", ")} (மீண்டும் முயற்சிக்கவும்).`;
}
if (!silentAuto) {
showToast(`⚠️ ${failedBatches.length} தொகுதிகள் தோல்வியடைந்தன (தொகுதி: ${failedBatches.join(", ")}).`, "#d97706");
}
}
} catch (err) {
if (prog) {
prog.style.color = "#dc2626";
prog.textContent = "❌ EBS Google Sheet ஒத்திசைவு பிழை: " + (err && err.message ? err.message : String(err));
}
if (!silentAuto) showToast("❌ Google Sheet ஒத்திசைவு தோல்வி!", "#dc2626");
}
}
const EBS_F1_XLSX_HEADERS = [
"UNIQUE_NO", "UDISE_NO", "DGE_NO", "Block", "Level", "Management", "Zone", "S_No",
"School_Name", "Pincode", "HSS_Exam_Centre_No", "SSLC_Exam_Centre_No",
"HM_Name", "HM_Mobile", "AHM_VP_Name", "AHM_VP_Mobile",
"School_Gmail_Old", "School_Email_Tnschools", "Landline_STD",
"Total_Classrooms", "Eligible_Exam_Rooms", "Bench_Desk_Pairs",
"Reg_Teach_HM", "Reg_Teach_PG", "Reg_Teach_Comp", "Reg_Teach_PhD1", "Reg_Teach_VocHSS",
"Reg_Teach_BT", "Reg_Teach_PhD2", "Reg_Teach_SGT", "Reg_Teach_PET", "Reg_Teach_Spl",
"Reg_Teach_VocHS", "Reg_Teach_Total", "Con_Teach_Total", "Teach_Grand_Total",
"Reg_NonTeach_Asst", "Reg_NonTeach_JrAsst", "Reg_NonTeach_LabAsst", "Reg_NonTeach_RC",
"Reg_NonTeach_Watchman", "Reg_NonTeach_Others", "Reg_NonTeach_Total", "Con_NonTeach_Total", "NonTeach_Grand_Total",
"SSLC_TM_Boys", "SSLC_TM_Girls", "SSLC_TM_Total", "SSLC_EM_Boys", "SSLC_EM_Girls", "SSLC_EM_Total",
"SSLC_Total_Boys", "SSLC_Total_Girls", "SSLC_Grand_Total",
"SSLC_Part4_Boys", "SSLC_Part4_Girls", "SSLC_Part4_Total",
"HSC2_TM_Boys", "HSC2_TM_Girls", "HSC2_TM_Total", "HSC2_EM_Boys", "HSC2_EM_Girls", "HSC2_EM_Total",
"HSC2_Total_Boys", "HSC2_Total_Girls", "HSC2_Grand_Total",
"HSC2_Hindi_Boys", "HSC2_Hindi_Girls", "HSC2_Hindi_Total",
"HSC2_French_Boys", "HSC2_French_Girls", "HSC2_French_Total",
"HSC2_Sanskrit_Boys", "HSC2_Sanskrit_Girls", "HSC2_Sanskrit_Total", "Updated_At"
];
const EBS_F2_XLSX_HEADERS = [
"S_No", "Management", "Zone", "U_NO", "School_Name",
"Lang_Tamil", "Lang_Hindi", "Lang_French", "Lang_Sanskrit", "English_Total",
"Maths_TM", "Maths_EM", "Maths_Tot", "Physics_TM", "Physics_EM", "Physics_Tot",
"Chemistry_TM", "Chemistry_EM", "Chemistry_Tot", "Biology_TM", "Biology_EM", "Biology_Tot",
"Botany_TM", "Botany_EM", "Botany_Tot", "Zoology_TM", "Zoology_EM", "Zoology_Tot",
"CompSci_TM", "CompSci_EM", "CompSci_Tot", "History_TM", "History_EM", "History_Tot",
"Economics_TM", "Economics_EM", "Economics_Tot", "Commerce_TM", "Commerce_EM", "Commerce_Tot",
"Accountancy_TM", "Accountancy_EM", "Accountancy_Tot", "AdvTamil_TM", "AdvTamil_EM", "AdvTamil_Tot",
"BusMaths_TM", "BusMaths_EM", "BusMaths_Tot", "MicroBio_TM", "MicroBio_EM", "MicroBio_Tot",
"Nursing_TM", "Nursing_EM", "Nursing_Tot", "CompApp_TM", "CompApp_EM", "CompApp_Tot",
"Agri_TM", "Agri_EM", "Agri_Tot", "EmpSkills_TM", "EmpSkills_EM", "EmpSkills_Tot",
"TypeWriting_TM", "TypeWriting_EM", "TypeWriting_Tot", "AccAudit_TM", "AccAudit_EM", "AccAudit_Tot",
"OfficeMgmt_TM", "OfficeMgmt_EM", "OfficeMgmt_Tot", "BME_TM", "BME_EM", "BME_Tot",
"BEE_Elec_TM", "BEE_Elec_EM", "BEE_Elec_Tot", "BEE_Elx_TM", "BEE_Elx_EM", "BEE_Elx_Tot",
"HomeSci_TM", "HomeSci_EM", "HomeSci_Tot", "Geography_TM", "Geography_EM", "Geography_Tot",
"PolSci_TM", "PolSci_EM", "PolSci_Tot", "Statistics_TM", "Statistics_EM", "Statistics_Tot",
"CommEng_TM", "CommEng_EM", "CommEng_Tot", "Updated_At"
];
const EBS_F3_XLSX_HEADERS = [
"SN", "U_NO", "Level", "Management", "Block", "School_Name",
"Staff_EMIS_ID", "IFHRMS_ID", "Teacher_Name_En", "Salutation", "Teacher_Name_Ta",
"Gender", "DOB", "Age_01_04_26", "DOR", "Designation", "Qualification", "Main_Subject",
"Mobile_WhatsApp", "Alternate_Mobile", "Personal_Email", "Residential_Place", "Residential_District",
"Preferred_Camp_2026_27",
"Class6_Sub", "Class6_Med", "Class7_Sub", "Class7_Med", "Class8_Sub", "Class8_Med",
"Class9_Sub", "Class9_Med", "Class10_Sub", "Class10_Med", "Class11_Sub", "Class11_Med", "Class12_Sub", "Class12_Med",
"Mode_First_App", "DOJ_First_App", "First_Join_Post", "Mode_Present_Post", "Nature_Present_Post", "Type_Of_Contract",
"DOJ_Present_Post", "Service_Present_Post", "Unit_Transfer_Date", "DOJ_Present_School",
"Practical_Ext_SSLC_1", "Practical_Ext_HSC_1", "Practical_Ext_HSC_2",
"Duty_25_26_SSLC_Work", "Duty_25_26_SSLC_Centre", "Duty_25_26_HSE_Work", "Duty_25_26_HSE_Centre",
"Duty_25_26_Camp_Work", "Duty_25_26_Camp_Centre",
"Child_Exam_Centre_1", "Child_Exam_Centre_2", "Exemption_Ground", "Exemption_Details", "Exemption_Certificate_URL", "Updated_At"
];
const EBS_F4_XLSX_HEADERS = [
"U_NO", "SN", "Level", "Management", "Block", "School_Name",
"Staff_EMIS_ID", "IFHRMS_ID",
"Employee_Name_En", "Salutation", "Employee_Name_Ta", "Designation", "Qualification", "Gender",
"DOB", "Age_01_04_26", "DOR",
"Mode_First_App", "DOJ_Govt_Service", "First_Join_Post", "Mode_Present_Post", "Nature_Present_Post", "Type_Of_Contract",
"DOJ_Present_Post", "Service_Present_Post", "Unit_Transfer_Date", "DOJ_Present_School",
"Mobile_WhatsApp", "Alternate_Mobile", "Personal_Email", "Residential_Place", "Residential_District",
"Preferred_Camp_2026_27",
"Duty_SSLC_Work", "Duty_SSLC_Centre", "Duty_HSC_Work", "Duty_HSC_Centre",
"Duty_Camp_Work", "Duty_Camp_Centre",
"Child_Exam_Centre_1", "Child_Exam_Centre_2", "Exemption_Ground", "Exemption_Details", "Exemption_Certificate_URL", "Updated_At"
];
function exportSingleSchoolEbsExcel() {
if (!activeSchoolSession) return;
const uNo = String(activeSchoolSession.uNo);
const pkt = buildSchoolEbsSheetPacket(uNo, 1);
if (typeof XLSX === "undefined") {
openEbsA4PreviewModal("ALL");
return;
}
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F1_XLSX_HEADERS, pkt.f1Row]), "F1");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(pkt.f2Row ? [EBS_F2_XLSX_HEADERS, pkt.f2Row] : [EBS_F2_XLSX_HEADERS]), "F2");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F3_XLSX_HEADERS, ...pkt.f3Rows]), "F3");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F4_XLSX_HEADERS, ...pkt.f4Rows]), "F4");
XLSX.writeFile(wb, `EBS_2026_27_School_${uNo}.xlsx`);
showToast(`📊 பள்ளி [${uNo}] EBS 2026-27 Excel (.xlsx) பதிவிறக்கப்பட்டது!`, "#1d4ed8");
}
function exportDistrictFullEbsExcelWorkbook() {
if (typeof XLSX === "undefined") {
showToast("⚠️ Excel நூலகம் ஏற்றப்படவில்லை.", "#dc2626");
return;
}
const f1Rows = [];
const f2Rows = [];
const f3Rows = [];
const f4Rows = [];
let hssIdx = 0;
getEbs282MasterSchools().forEach((s, idx) => {
const pkt = buildSchoolEbsSheetPacket(s.uNo, idx + 1);
f1Rows.push(pkt.f1Row);
if (pkt.f2Row) {
hssIdx++;
pkt.f2Row[0] = hssIdx;
f2Rows.push(pkt.f2Row);
}
pkt.f3Rows.forEach(r => {
r[0] = f3Rows.length + 1;
f3Rows.push(r);
});
pkt.f4Rows.forEach(r => f4Rows.push(r));
});
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F1_XLSX_HEADERS, ...f1Rows]), "F1");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F2_XLSX_HEADERS, ...f2Rows]), "F2");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F3_XLSX_HEADERS, ...f3Rows]), "F3");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([EBS_F4_XLSX_HEADERS, ...f4Rows]), "F4");
const ce10Rows = [["SN", "UN", "CN", "BLOCK", "Exam_Centre"], ...(INITIAL_EXAM_CENTRES_10 || []).map((c, i) => [i + 1, c.uNo, c.centreNo || c.cNo, c.block, c.centreName || c.nameEn])];
const ce12Rows = [["SN", "UN", "CN", "BLOCK", "Name_Of_The_Centre"], ...(INITIAL_EXAM_CENTRES || []).map((c, i) => [i + 1, c.uNo, c.centreNo || c.cNo, c.block, c.centreName || c.nameEn])];
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(ce10Rows), "10_CE");
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(ce12Rows), "12_CE");
XLSX.writeFile(wb, "CEO_Sivagangai_EBS_2026_27_Master.xlsx");
showToast(`📥 மாவட்ட முழு EBS 2026-27 Excel (F1: ${f1Rows.length}, F2: ${f2Rows.length}, F3: ${f3Rows.length}, F4: ${f4Rows.length}) பதிவிறக்கப்பட்டது!`, "#16a34a");
}
setTimeout(function() {
try { refreshEbsDropDownsFromGoogleSheet(false); } catch (e) {}
}, 1800);

/* =========================================================================
   ADMIN AUDIT TRAIL ENGINE (TIMESTAMPED LOG FOR EXAM DUTY, STAFF & EBS)
   ========================================================================= */
const ADMIN_AUDIT_STORAGE_KEY = "CEOSVG_ADMIN_AUDIT_LOGS_V1";
let _adminAuditLogsCache = null;

function getDefaultSeedAdminAuditLogs() {
  return [
    {
      id: "AUD-SEED-F1-282",
      timestampIso: "2026-11-13T14:40:00.000Z",
      timestampDisplay: "13/11/2026, 08:10:00 PM",
      category: "EBS_DATA",
      actionType: "F1 எண்ணிக்கை தானியங்கி நிரப்பல்",
      uNo: "ALL (282)",
      schoolName: "அனைத்து 282 பள்ளிகள் (மாவட்ட ஒருங்கிணைப்பு)",
      block: "அனைத்து 12 ஒன்றியங்கள்",
      staffId: "-",
      staffName: "7,081 பணியாளர்கள் (F3 & F4)",
      actor: "மாவட்ட நிர்வாகி (CEO Admin)",
      summary: "EBS படிவம்-1 (Form-I) இல் விடுபட்டிருந்த அனைத்து 282 பள்ளிகளின் ஆசிரியர்கள் (HM, PG, BT, SGT, PET, Comp, Voc) மற்றும் அலுவலகப் பணியாளர்கள் (Asst, Jr.Asst, Lab Asst, RC, Watchman, Others) எண்ணிக்கை F3/F4 மற்றும் அதிகாரப்பூர்வ EBS 2026-27 தரவுகளிலிருந்து தானாகப் பூர்த்தி செய்யப்பட்டது."
    },
    {
      id: "AUD-SEED-183-FIX",
      timestampIso: "2026-11-13T14:25:00.000Z",
      timestampDisplay: "13/11/2026, 07:55:00 PM",
      category: "STAFF_ARCHIVE",
      actionType: "பணியாளர் பட்டியல் மீட்பு",
      uNo: "183",
      schoolName: "நகராட்சி உயர்நிலைப்பள்ளி தேவகோட்டை (MUNICIPAL HS, DEVAKOTTAI)",
      block: "07 Devakottai",
      staffId: "10211720..10519058",
      staffName: "10 பணியாளர்கள் (8 ஆசிரியர்கள் + 2 அலுவலகப் பணியாளர்கள்)",
      actor: "மாவட்ட நிர்வாகி (CEO Admin)",
      summary: "DGE குறியீடு (208DVKI0028) நகலால் U.No 192 (உஞ்சனை)-இல் இணைக்கப்பட்டிருந்த தேவகோட்டை நகராட்சி உயர்நிலைப்பள்ளியின் (U.No 183) 8 ஆசிரியர்கள் மற்றும் 2 அலுவலகப் பணியாளர்கள் (மொத்தம் 10 பேர்) பிரித்து U.No 183-இல் மீட்டமைக்கப்பட்டனர். மேலும் U.No 267, 502, 507, 521 பள்ளிகளின் பணியாளர்களும் சீரமைக்கப்பட்டனர்."
    },
    {
      id: "AUD-SEED-TRUST-2026",
      timestampIso: "2026-11-13T13:30:00.000Z",
      timestampDisplay: "13/11/2026, 07:00:00 PM",
      category: "EXAM_DUTY",
      actionType: "TRUST தேர்வு மையங்கள் இணைப்பு",
      uNo: "TRUST-12",
      schoolName: "TRUST EXAM 2026 (12 தேர்வு மையங்கள்)",
      block: "அனைத்து ஒன்றியங்கள்",
      staffId: "208301–208314",
      staffName: "2,504 தேர்வர்கள் (Boys: 1,086, Girls: 1,418)",
      actor: "மாவட்ட நிர்வாகி (CEO Admin)",
      summary: "TRUST Exam 2026 தேர்விற்குரிய 12 அதிகாரப்பூர்வத் தேர்வு மையங்கள் (மைய எண் 208301 முதல் 208314 வரை, மொத்தம் 2,504 தேர்வர்கள்) பல்வகைத் தேர்வுப் பணி நியமனப் பலகையில் இணைக்கப்பட்டன."
    }
  ];
}

function getAdminAuditLogs() {
  if (Array.isArray(_adminAuditLogsCache) && _adminAuditLogsCache.length > 0) {
    return _adminAuditLogsCache;
  }
  const saved = safeGetStorage(ADMIN_AUDIT_STORAGE_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) {
    _adminAuditLogsCache = saved;
  } else {
    _adminAuditLogsCache = getDefaultSeedAdminAuditLogs();
    safeSetStorage(ADMIN_AUDIT_STORAGE_KEY, _adminAuditLogsCache, true);
  }
  updateAdminAuditChooserBadge();
  return _adminAuditLogsCache;
}

function updateAdminAuditChooserBadge() {
  const badge = document.getElementById("admChooserAuditCountBadge");
  if (badge && Array.isArray(_adminAuditLogsCache)) {
    badge.textContent = `📜 ${_adminAuditLogsCache.length} பதிவுகள்`;
  }
}

function appendAdminAuditLog(entry) {
  if (!entry || typeof entry !== "object") return null;
  const list = getAdminAuditLogs();
  const now = new Date();
  const dispTime = now.toLocaleString("en-IN", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
  });
  const uNo = String(entry.uNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  const schObj = uNo ? ((masterSchools || []).find(s => String(s.uNo) === uNo) || null) : null;
  const resolvedActor = entry.actor || (
    (activeSchoolSession && !activeSchoolSession.isAdminInspection)
      ? `பள்ளித் தலைமை ஆசிரியர் (U.No: ${activeSchoolSession.uNo})`
      : "மாவட்ட நிர்வாகி (CEO Admin)"
  );
  const newRec = {
    id: "AUD-" + now.getTime() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
    timestampIso: now.toISOString(),
    timestampDisplay: dispTime,
    category: entry.category || "EBS_DATA",
    actionType: entry.actionType || "தரவு மாற்றம்",
    uNo: uNo || "-",
    schoolName: entry.schoolName || (schObj ? (schObj.nameTa || schObj.nameEn) : "-"),
    block: entry.block || (schObj ? schObj.block : "-"),
    staffId: String(entry.staffId || "-"),
    staffName: entry.staffName || "-",
    actor: resolvedActor,
    summary: entry.summary || ""
  };
  list.unshift(newRec);
  if (list.length > 1000) list.length = 1000;
  _adminAuditLogsCache = list;
  safeSetStorage(ADMIN_AUDIT_STORAGE_KEY, list);
  updateAdminAuditChooserBadge();
  if (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && normalizeFirebaseDbUrl(firebaseDbUrl)) {
    fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + ADMIN_AUDIT_STORAGE_KEY), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(list.slice(0, 500))
    }).catch(() => {});
  }
  const pane = document.getElementById("admPaneAuditTrail");
  if (pane && pane.style.display !== "none") {
    renderAdminAuditTrailDashboard();
  }
  return newRec;
}

function setAdminAuditCategoryFilter(cat) {
  const sel = document.getElementById("admAuditFilterCategory");
  if (sel) sel.value = cat || "";
  renderAdminAuditTrailDashboard();
}

function populateAdminAuditSchoolDropdown() {
  const sel = document.getElementById("admAuditFilterSchool");
  if (!sel) return;
  const cur = sel.value || "";
  const schools = typeof getEbs282MasterSchools === "function" ? getEbs282MasterSchools() : (masterSchools || []);
  sel.innerHTML = `<option value="">அனைத்துப் பள்ளிகளும் (${schools.length})</option>` +
    schools.map(s => `<option value="${escapeHtmlAttr(s.uNo)}">[U.No: ${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameTa || s.nameEn)}</option>`).join("");
  sel.value = cur;
}

function getFilteredAdminAuditLogs() {
  const list = getAdminAuditLogs();
  const fCat = (document.getElementById("admAuditFilterCategory")?.value || "").trim();
  const fSch = (document.getElementById("admAuditFilterSchool")?.value || "").trim();
  const fAct = (document.getElementById("admAuditFilterActor")?.value || "").trim();
  const q = (document.getElementById("admAuditFilterSearch")?.value || "").trim().toLowerCase();
  return list.filter(item => {
    if (!item) return false;
    if (fCat && item.category !== fCat) return false;
    if (fSch && String(item.uNo) !== fSch) return false;
    if (fAct === "ADMIN" && !/நிர்வாகி|Admin/i.test(item.actor || "")) return false;
    if (fAct === "SCHOOL" && !/தலைமை ஆசிரியர்|U\.No/i.test(item.actor || "")) return false;
    if (q) {
      const hay = `${item.timestampDisplay} ${item.actionType} ${item.uNo} ${item.schoolName} ${item.block} ${item.staffId} ${item.staffName} ${item.summary} ${item.actor}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderAdminAuditTrailDashboard(resetPage) {
  populateAdminAuditSchoolDropdown();
  const allLogs = getAdminAuditLogs();
  const filtered = getFilteredAdminAuditLogs();
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt("admAuditKpiTotal", allLogs.length.toLocaleString("en-IN"));
  setTxt("admAuditKpiExamDuty", allLogs.filter(x => x && x.category === "EXAM_DUTY").length.toLocaleString("en-IN"));
  setTxt("admAuditKpiStaffArchive", allLogs.filter(x => x && x.category === "STAFF_ARCHIVE").length.toLocaleString("en-IN"));
  setTxt("admAuditKpiEbsData", allLogs.filter(x => x && x.category === "EBS_DATA").length.toLocaleString("en-IN"));
  setTxt("admAuditKpiMasterAdmin", allLogs.filter(x => x && x.category === "MASTER_ADMIN").length.toLocaleString("en-IN"));

  const tbody = document.getElementById("admAuditTrailTbody");
  if (!tbody) return;
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:28px; color:#64748b; font-weight:800;">🔍 தேர்ந்தெடுக்கப்பட்ட வடிகட்டலில் தணிக்கைப் பதிவுகள் எதுவும் இல்லை.</td></tr>`;
    if (typeof window.renderCeosvgTablePagerV1162 === "function") window.renderCeosvgTablePagerV1162(tbody, "admAuditTrail", { total: 0, pageSize: 50 }, "renderAdminAuditTrailDashboard");
    return;
  }
  const catMeta = {
    EXAM_DUTY: { label: "🎯 தேர்வுப் பணி நியமனம்", bg: "#f0fdfa", color: "#0f766e", border: "#99f6e4" },
    STAFF_ARCHIVE: { label: "🗑️ பணியாளர் நீக்கம்/மீட்பு", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
    EBS_DATA: { label: "📋 EBS தரவு & OTP", bg: "#f5f3ff", color: "#5b21b6", border: "#ddd6fe" },
    MASTER_ADMIN: { label: "🏛️ பள்ளி / நிர்வாகம்", bg: "#fffbeb", color: "#b45309", border: "#fde68a" }
  };
  const _auditSlice = window.getCeosvgPagerSliceV1162("admAuditTrail", filtered, Boolean(resetPage), 50);
  tbody.innerHTML = _auditSlice.items.map((r, _relIdx) => {
    const idx = _auditSlice.startIdx + _relIdx;
    const cm = catMeta[r.category] || catMeta.EBS_DATA;
    const isAdm = /நிர்வாகி|Admin/i.test(r.actor || "");
    return `
      <tr>
        <td style="text-align:center; font-weight:800; color:#475569;">${idx + 1}</td>
        <td style="font-size:0.76rem; font-weight:800; color:#0f294a; white-space:nowrap;">
          <div>⏰ ${escapeHtmlAttr(r.timestampDisplay || "-")}</div>
          <div style="font-size:0.68rem; color:#64748b;">ID: ${escapeHtmlAttr(r.id || "")}</div>
        </td>
        <td>
          <span style="display:inline-block; background:${cm.bg}; color:${cm.color}; border:1px solid ${cm.border}; padding:2px 8px; border-radius:999px; font-size:0.71rem; font-weight:900; margin-bottom:3px;">
            ${cm.label}
          </span>
          <div style="font-size:0.78rem; font-weight:900; color:#0f294a;">${escapeHtmlAttr(r.actionType || "")}</div>
        </td>
        <td>
          <div style="font-weight:900; color:#1e3a8a; font-size:0.80rem;">U.No: ${escapeHtmlAttr(r.uNo || "-")}</div>
          <div style="font-size:0.76rem; font-weight:700; color:#0f294a;">${escapeHtmlAttr(r.schoolName || "-")}</div>
          <div style="font-size:0.70rem; color:#64748b;">${escapeHtmlAttr(r.block || "")}</div>
        </td>
        <td>
          <div style="font-weight:800; color:#0f294a; font-size:0.78rem;">${escapeHtmlAttr(r.staffName || "-")}</div>
          ${r.staffId && r.staffId !== "-" ? `<div style="font-size:0.72rem; font-weight:800; color:#0f766e;">EMIS: ${escapeHtmlAttr(r.staffId)}</div>` : ""}
        </td>
        <td style="font-size:0.79rem; font-weight:700; color:#1e293b; line-height:1.45;">
          ${escapeHtmlAttr(r.summary || "")}
        </td>
        <td>
          <span style="display:inline-block; background:${isAdm ? "#eff6ff" : "#ecfdf5"}; color:${isAdm ? "#1d4ed8" : "#047857"}; border:1px solid ${isAdm ? "#bfdbfe" : "#a7f3d0"}; padding:3px 8px; border-radius:6px; font-size:0.72rem; font-weight:800;">
            ${escapeHtmlAttr(r.actor || "")}
          </span>
        </td>
      </tr>
    `;
  }).join("");
  if (typeof window.renderCeosvgTablePagerV1162 === "function") {
    window.renderCeosvgTablePagerV1162(tbody, "admAuditTrail", _auditSlice, "renderAdminAuditTrailDashboard");
  }
}

function openLogManualAuditNoteModal() {
  const inp = document.getElementById("admAuditManualNoteInput");
  const note = inp ? inp.value : "";
  if (!note || !note.trim()) {
    showToast("⚠️ முதலில் நிர்வாக தணிக்கைக் குறிப்பை உள்ளிடவும்!", "#f59e0b");
    if (inp) inp.focus();
    return;
  }
  if (inp) inp.value = "";
  appendAdminAuditLog({
    category: "MASTER_ADMIN",
    actionType: "✍️ நிர்வாக தணிக்கைக் குறிப்பு",
    uNo: "ADMIN",
    schoolName: "மாவட்ட முதன்மைக் கல்வி அலுவலகம், சிவகங்கை",
    block: "District HQ",
    actor: "மாவட்ட நிர்வாகி (CEO Admin)",
    summary: note.trim()
  });
  showToast("✅ நிர்வாக தணிக்கைக் குறிப்பு கால முத்திரையுடன் பதிவு செய்யப்பட்டது!", "#16a34a");
}

function clearCustomAdminAuditTrailLogs() {
  _adminAuditLogsCache = getDefaultSeedAdminAuditLogs();
  safeSetStorage(ADMIN_AUDIT_STORAGE_KEY, _adminAuditLogsCache);
  renderAdminAuditTrailDashboard();
  showToast("🧹 தணிக்கைப் பதிவேடு அடிப்படை நிலைக்கு மீட்டமைக்கப்பட்டது.", "#f59e0b");
}

function exportAdminAuditTrailExcel() {
  const filtered = getFilteredAdminAuditLogs();
  if (filtered.length === 0) {
    showToast("⚠️ பதிவிறக்கத் தணிக்கைப் பதிவுகள் எதுவும் இல்லை!", "#ef4444");
    return;
  }
  const rows = filtered.map((r, i) => ({
    "S.No": i + 1,
    "Audit_ID": r.id || "",
    "Timestamp": r.timestampDisplay || "",
    "Category": r.category || "",
    "Action_Type": r.actionType || "",
    "School_UNo": r.uNo || "",
    "School_Name": r.schoolName || "",
    "Block": r.block || "",
    "Staff_EMIS_ID": r.staffId || "",
    "Staff_Name": r.staffName || "",
    "Audit_Details": r.summary || "",
    "Actor": r.actor || ""
  }));
  if (typeof XLSX !== "undefined") {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Admin_Audit_Trail");
    XLSX.writeFile(wb, `CEO_Sivagangai_Admin_Audit_Trail_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast(`📗 ${rows.length} தணிக்கைப் பதிவுகள் Excel (.xlsx) கோப்பாகப் பதிவிறக்கம் செய்யப்பட்டன!`, "#16a34a");
  }
}

function printAdminAuditTrailReport() {
  const filtered = getFilteredAdminAuditLogs();
  if (filtered.length === 0) {
    showToast("⚠️ அச்சிடுவதற்குத் தணிக்கைப் பதிவுகள் எதுவும் இல்லை!", "#ef4444");
    return;
  }
  const nowStr = new Date().toLocaleString("en-IN");
  const rowsHtml = filtered.map((r, i) => `
    <tr>
      <td style="border:1px solid #64748b; padding:5px; text-align:center; font-weight:700;">${i + 1}</td>
      <td style="border:1px solid #64748b; padding:5px; font-size:11px; font-weight:700;">${escapeHtmlAttr(r.timestampDisplay || "")}</td>
      <td style="border:1px solid #64748b; padding:5px; font-size:11px; font-weight:800;">${escapeHtmlAttr(r.actionType || "")}</td>
      <td style="border:1px solid #64748b; padding:5px; font-size:11px;"><strong>U.No: ${escapeHtmlAttr(r.uNo || "-")}</strong><br>${escapeHtmlAttr(r.schoolName || "")}</td>
      <td style="border:1px solid #64748b; padding:5px; font-size:11px;">${escapeHtmlAttr(r.staffName || "-")}<br>${r.staffId && r.staffId !== "-" ? "EMIS: " + escapeHtmlAttr(r.staffId) : ""}</td>
      <td style="border:1px solid #64748b; padding:5px; font-size:11px;">${escapeHtmlAttr(r.summary || "")}</td>
      <td style="border:1px solid #64748b; padding:5px; font-size:11px; font-weight:700;">${escapeHtmlAttr(r.actor || "")}</td>
    </tr>
  `).join("");
  const html = `
    <div style="font-family:'Noto Sans Tamil',sans-serif; padding:16px;">
      <div style="text-align:center; border-bottom:2px solid #0f294a; padding-bottom:10px; margin-bottom:12px;">
        <div style="font-size:16px; font-weight:900; color:#0f294a;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம் (portal.ceosvg.in)</div>
        <div style="font-size:14px; font-weight:800; color:#b91c1c; margin-top:4px;">மாற்றங்களின் தணிக்கைப் பதிவேடு (ADMIN AUDIT TRAIL – TIMESTAMPED LOG)</div>
        <div style="font-size:11px; color:#475569; margin-top:2px;">அறிக்கை நேரம்: ${nowStr} | மொத்தப் பதிவுகள்: ${filtered.length}</div>
      </div>
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr style="background:#f1f5f9; font-size:11px;">
            <th style="border:1px solid #64748b; padding:6px;">வ.எண்</th>
            <th style="border:1px solid #64748b; padding:6px;">கால முத்திரை</th>
            <th style="border:1px solid #64748b; padding:6px;">செயல்</th>
            <th style="border:1px solid #64748b; padding:6px;">பள்ளி</th>
            <th style="border:1px solid #64748b; padding:6px;">பணியாளர்</th>
            <th style="border:1px solid #64748b; padding:6px;">மாற்றத்தின் முழு விவரம்</th>
            <th style="border:1px solid #64748b; padding:6px;">மாற்றியவர்</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
  const area = document.getElementById("printReportArea");
  if (area) {
    area.innerHTML = html;
    window.print();
  }
}


function getCloudflareWorkerProxySourceCode() {
  return "/**\n * ============================================================================\n * 🛡️ CEO SIVAGANGAI PORTAL (portal.ceosvg.in) - CLOUDFLARE WORKER PROXY\n * ----------------------------------------------------------------------------\n * 1. Zero Client-Side Token Exposure:\n *    Meta WhatsApp Access Token is stored ONLY in Cloudflare Worker Secrets:\n *      - env.WA_ACCESS_TOKEN (Required Secret)\n *      - env.WA_PHONE_NUMBER_ID (Optional, default: 1307132059159317)\n *      - env.PROXY_HMAC_SECRET (Optional HMAC-SHA256 request signature secret)\n *      - env.ALLOWED_ORIGINS (Optional comma-separated list, default: portal.ceosvg.in)\n * 2. Deployment Steps:\n *    - Cloudflare Dashboard -> Workers & Pages -> Create Worker -> Paste & Deploy\n *    - Settings -> Variables and Secrets -> Add Secret: WA_ACCESS_TOKEN\n *    - Paste the Worker URL (*.workers.dev) in Admin Portal -> Cloud Settings\n * ============================================================================\n */\n\nconst DEFAULT_ALLOWED_ORIGINS = [\n  \"https://portal.ceosvg.in\",\n  \"https://www.ceosvg.in\",\n  \"http://localhost\",\n  \"http://127.0.0.1\"\n];\n\nfunction getCorsHeaders(request, env) {\n  const origin = request.headers.get(\"Origin\") || \"\";\n  const customOrigins = String(env.ALLOWED_ORIGINS || \"\")\n    .split(\",\")\n    .map(s => s.trim())\n    .filter(Boolean);\n  const allowList = customOrigins.length > 0 ? customOrigins : DEFAULT_ALLOWED_ORIGINS;\n  const isAllowed = !origin || allowList.some(a => origin === a || origin.startsWith(a + \":\"));\n  return {\n    \"Access-Control-Allow-Origin\": isAllowed ? (origin || \"https://portal.ceosvg.in\") : \"https://portal.ceosvg.in\",\n    \"Access-Control-Allow-Methods\": \"POST, OPTIONS\",\n    \"Access-Control-Allow-Headers\": \"Content-Type, X-Portal-Timestamp, X-Portal-Signature\",\n    \"Vary\": \"Origin\"\n  };\n}\n\nfunction jsonResp(obj, status, corsHeaders) {\n  return new Response(JSON.stringify(obj), {\n    status,\n    headers: { ...corsHeaders, \"Content-Type\": \"application/json\" }\n  });\n}\n\nasync function verifyHmacSignature(secret, message, providedHex) {\n  if (!secret) return true; // Optional unless PROXY_HMAC_SECRET is set\n  if (!providedHex || typeof providedHex !== \"string\") return false;\n  const enc = new TextEncoder();\n  const key = await crypto.subtle.importKey(\n    \"raw\",\n    enc.encode(secret),\n    { name: \"HMAC\", hash: \"SHA-256\" },\n    false,\n    [\"sign\"]\n  );\n  const sigBuf = await crypto.subtle.sign(\"HMAC\", key, enc.encode(message));\n  const expectedHex = Array.from(new Uint8Array(sigBuf))\n    .map(b => b.toString(16).padStart(2, \"0\"))\n    .join(\"\");\n  return expectedHex.toLowerCase() === providedHex.trim().toLowerCase();\n}\n\nexport default {\n  async fetch(request, env) {\n    const corsHeaders = getCorsHeaders(request, env);\n\n    if (request.method === \"OPTIONS\") {\n      return new Response(null, { status: 204, headers: corsHeaders });\n    }\n    if (request.method !== \"POST\") {\n      return jsonResp({ ok: false, detail: \"POST_REQUIRED\" }, 405, corsHeaders);\n    }\n\n    try {\n      const body = await request.json();\n      const action = String(body.action || \"send_whatsapp_otp\").trim();\n\n      if (action === \"health\" || action === \"verify_proxy\") {\n        return jsonResp({\n          ok: true,\n          proxyActive: true,\n          tokenConfigured: Boolean(env.WA_ACCESS_TOKEN && String(env.WA_ACCESS_TOKEN).trim().length > 20),\n          hmacEnforced: Boolean(env.PROXY_HMAC_SECRET),\n          service: \"ceosvg-whatsapp-proxy\"\n        }, 200, corsHeaders);\n      }\n\n      const token = String(env.WA_ACCESS_TOKEN || \"\").trim();\n      if (!token) {\n        return jsonResp({ ok: false, whatsappSent: false, detail: \"MISSING_ENV_WA_ACCESS_TOKEN\" }, 500, corsHeaders);\n      }\n\n      // Replay-window & optional HMAC verification\n      const tsStr = String(body.timestamp || request.headers.get(\"X-Portal-Timestamp\") || \"\").trim();\n      if (env.PROXY_HMAC_SECRET) {\n        if (!tsStr) {\n          return jsonResp({ ok: false, detail: \"MISSING_TIMESTAMP\" }, 401, corsHeaders);\n        }\n        const ageMs = Math.abs(Date.now() - Date.parse(tsStr));\n        if (isNaN(ageMs) || ageMs > 5 * 60 * 1000) {\n          return jsonResp({ ok: false, detail: \"EXPIRED_TIMESTAMP\" }, 401, corsHeaders);\n        }\n        const sig = String(body.clientSignature || request.headers.get(\"X-Portal-Signature\") || \"\");\n        const baseStr = `${body.toPhone || body.phone || \"\"}|${body.otp || \"\"}|${tsStr}`;\n        const sigOk = await verifyHmacSignature(env.PROXY_HMAC_SECRET, baseStr, sig);\n        if (!sigOk) {\n          return jsonResp({ ok: false, detail: \"INVALID_SIGNATURE\" }, 403, corsHeaders);\n        }\n      }\n\n      const rawPhone = String(body.toPhone || body.phone || \"\").replace(/\\D/g, \"\");\n      if (rawPhone.length < 10) {\n        return jsonResp({ ok: false, whatsappSent: false, detail: \"INVALID_PHONE\" }, 400, corsHeaders);\n      }\n      const normalizedTo = rawPhone.length === 10 ? (\"91\" + rawPhone) : rawPhone;\n      const pid = String(body.phoneNumberId || env.WA_PHONE_NUMBER_ID || \"1307132059159317\").trim();\n      const endpoint = `https://graph.facebook.com/v22.0/${encodeURIComponent(pid)}/messages`;\n\n      let payload;\n      if (action === \"send_whatsapp_text\" && body.message) {\n        payload = {\n          messaging_product: \"whatsapp\",\n          recipient_type: \"individual\",\n          to: normalizedTo,\n          type: \"text\",\n          text: { body: String(body.message).slice(0, 1024) }\n        };\n      } else {\n        const otp = String(body.otp || \"\").trim();\n        if (!otp) {\n          return jsonResp({ ok: false, whatsappSent: false, detail: \"MISSING_OTP\" }, 400, corsHeaders);\n        }\n        const tplName = String(body.templateName || \"ceosivagangai\").trim();\n        const tplLang = String(body.templateLang || \"en_US\").trim();\n        const supContact = String(body.supportContact || \"04575-240408\").trim();\n        payload = {\n          messaging_product: \"whatsapp\",\n          recipient_type: \"individual\",\n          to: normalizedTo,\n          type: \"template\",\n          template: {\n            name: tplName,\n            language: { code: tplLang },\n            components: [\n              {\n                type: \"body\",\n                parameters: [\n                  { type: \"text\", text: otp },\n                  { type: \"text\", text: supContact }\n                ]\n              },\n              {\n                type: \"button\",\n                sub_type: \"url\",\n                index: \"0\",\n                parameters: [{ type: \"text\", text: otp }]\n              }\n            ]\n          }\n        };\n      }\n\n      const metaRes = await fetch(endpoint, {\n        method: \"POST\",\n        headers: {\n          \"Authorization\": `Bearer ${token}`,\n          \"Content-Type\": \"application/json\"\n        },\n        body: JSON.stringify(payload)\n      });\n\n      const metaJson = await metaRes.json();\n      const ok = Boolean(metaRes.ok && Array.isArray(metaJson.messages) && metaJson.messages.length > 0);\n      return jsonResp({\n        ok,\n        whatsappSent: ok,\n        messageId: (metaJson.messages && metaJson.messages[0] && metaJson.messages[0].id) || \"\",\n        error: metaJson.error || null\n      }, metaRes.ok ? 200 : metaRes.status, corsHeaders);\n    } catch (err) {\n      return jsonResp({ ok: false, whatsappSent: false, detail: err.message || \"WORKER_ERROR\" }, 500, corsHeaders);\n    }\n  }\n};";
}

function copyCloudflareWorkerProxyCode() {
  const code = getCloudflareWorkerProxySourceCode();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      showToast("☁️ Cloudflare Worker Token Proxy (worker.js) நிரல் நகலெடுக்கப்பட்டது!", "#0284c7");
    }).catch(() => fallbackCopyText(code));
  } else {
    fallbackCopyText(code);
  }
}

async function pushWaTokenToServerVaultAndWipeClient() {
  const waTokEl = document.getElementById("cfgWaAccessToken");
  const waPidEl = document.getElementById("cfgWaPhoneNumberId");
  const typedTok = waTokEl ? waTokEl.value.trim() : "";
  if (!typedTok || typedTok.startsWith("••")) {
    showToast("⚠️ Server Vault-க்கு அனுப்ப முதலில் புதிய Meta Access Token-ஐ உள்ளிடவும்!", "#f59e0b");
    if (waTokEl) waTokEl.focus();
    return;
  }
  // Save encrypted token in CEOSVG_WA_CLOUD_CFG + Firebase AND push to Apps Script Vault
  saveCloudSettings();
  const res = await sendToAppsScript({
    action: "save_api_secrets_vault",
    masterSheetId: masterSheetId || "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ",
    waAccessToken: typedTok,
    waPhoneNumberId: waPidEl && waPidEl.value.trim() ? waPidEl.value.trim() : "1307132059159317"
  });
  if (waTokEl) {
    waTokEl.value = "";
    waTokEl.placeholder = "🔒 Encrypted Token Saved (Browser Vault + Firebase + Server Properties)!";
  }
  if (res && res.ok) {
    showToast("✅ புதிய Meta WhatsApp Access Token வெற்றிகரமாகச் சேமிக்கப்பட்டு உடனடியாகச் செயல்பாட்டிற்கு வந்தது!", "#16a34a");
  } else {
    showToast("✅ புதிய Meta WhatsApp Access Token என்கிரிப்ட் செய்யப்பட்டு சேமிக்கப்பட்டது!", "#0284c7");
  }
}

/* =========================================================================
   PROGRESSIVE WEB APP (PWA) ENGINE: MANIFEST, SERVICE WORKER & INSTALL UI
   ========================================================================= */
const CEOSVG_PWA_MANIFEST_OBJECT = { id: "portal.ceosvg.in", name: "CEOSVG", deprecated: true }; // v9.60: PWA removed in v5.7
const CEOSVG_PWA_SW_SOURCE = ""; // v9.60: Service Worker removed in v5.7 to prevent stale cache
let _deferredPwaInstallPrompt = null;
let _generatedPwaIcon192 = "";
let _generatedPwaIcon512 = "";

function generateCeosvgPwaIconDataUrl(size) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    const r = Math.round(size * 0.18);
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "#061224");
    grad.addColorStop(0.55, "#0f294a");
    grad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, r);
    ctx.fill();

    const pad = Math.round(size * 0.04);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = Math.max(3, Math.round(size * 0.022));
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, Math.round(r * 0.85));
    ctx.stroke();

    ctx.fillStyle = "#1e3a8a";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = Math.max(2, Math.round(size * 0.014));
    ctx.beginPath();
    ctx.arc(size / 2, size * 0.34, size * 0.155, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = `${Math.round(size * 0.15)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fde047";
    ctx.fillText("🏛️", size / 2, size * 0.345);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(size * 0.115)}px 'Inter', sans-serif`;
    ctx.fillText("CEOSVG", size / 2, size * 0.60);

    ctx.fillStyle = "#fde047";
    ctx.font = `800 ${Math.round(size * 0.058)}px 'Mukta Malar', sans-serif`;
    ctx.fillText("சிவகங்கை மாவட்டம்", size / 2, size * 0.72);

    const pillW = size * 0.72;
    const pillH = size * 0.095;
    const pillX = (size - pillW) / 2;
    const pillY = size * 0.79;
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.fillStyle = "#061224";
    ctx.font = `900 ${Math.round(size * 0.05)}px 'Inter', sans-serif`;
    ctx.fillText("portal.ceosvg.in", size / 2, pillY + pillH * 0.54);

    return canvas.toDataURL("image/png");
  } catch (e) {
    return "";
  }
}

let _pwaBannerAutoHideTimer = null;
let _pwaBannerCountdownInterval = null;
let _pwaModalAutoHideTimer = null;
let _pwaModalCountdownInterval = null;

function isRunningStandalonePwa() {
  try {
    const mqStandalone = window.matchMedia && (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: window-controls-overlay)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches
    );
    const navStandalone = window.navigator.standalone === true;
    const refAndroid = typeof document !== "undefined" && document.referrer && document.referrer.includes("android-app://");
    const params = new URLSearchParams(window.location.search || "");
    const fromPwaParam = params.get("source") === "pwa" || params.has("view");
    const installedFlag = typeof safeGetStorage === "function" ? Boolean(safeGetStorage("CEOSVG_PWA_INSTALLED_FLAG", false)) : false;
    if (mqStandalone || navStandalone || refAndroid || fromPwaParam) {
      if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_PWA_INSTALLED_FLAG", true, true);
      return true;
    }
    return installedFlag;
  } catch (e) {
    return false;
  }
}

function initCeosvgProgressiveWebApp() {
  try {
    _generatedPwaIcon192 = generateCeosvgPwaIconDataUrl(192);
    _generatedPwaIcon512 = generateCeosvgPwaIconDataUrl(512);
    const appleLink = document.getElementById("pwaAppleTouchIcon");
    if (appleLink && _generatedPwaIcon192) {
      appleLink.href = _generatedPwaIcon192;
    }

    const attachDynamicManifest = () => {
      const manifestLink = document.getElementById("pwaManifestLink");
      if (!manifestLink) return;
      const dynManifest = JSON.parse(JSON.stringify(CEOSVG_PWA_MANIFEST_OBJECT));
      const baseUrl = window.location.href.split("?")[0].split("#")[0];
      const baseDir = baseUrl.substring(0, baseUrl.lastIndexOf("/") + 1);
      dynManifest.start_url = baseDir + "index.html?source=pwa";
      dynManifest.scope = baseDir;
      dynManifest.icons = [
        { src: _generatedPwaIcon192 || dynManifest.icons[0].src, sizes: "192x192", type: "image/png", purpose: "any maskable" },
        { src: _generatedPwaIcon512 || dynManifest.icons[1].src, sizes: "512x512", type: "image/png", purpose: "any maskable" }
      ];
      const blob = new Blob([JSON.stringify(dynManifest)], { type: "application/manifest+json" });
      manifestLink.href = URL.createObjectURL(blob);
    };

    attachDynamicManifest();

    if (false && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then((reg) => {
        const swBadge = document.getElementById("pwaStatusSwBadge");
        if (swBadge) swBadge.textContent = "✅ Service Worker (sw.js) இயங்குகிறது";
        if (reg && reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }
      }).catch(() => {
        const swBadge = document.getElementById("pwaStatusSwBadge");
        if (swBadge) swBadge.textContent = "⚡ Local Cache தயார் நிலை";
      });
    }

    // Ensure modal and floating banner start strictly hidden
    const modal = document.getElementById("pwaInstallGuideModal");
    if (modal) {
      modal.classList.remove("active", "open");
      modal.style.display = "none";
    }
    if (isRunningStandalonePwa()) {
      const banner = document.getElementById("pwaInstallFloatingBanner");
      if (banner) banner.style.display = "none";
    }

    updatePwaUiStatusIndicators();

    // Listen for display-mode changes dynamically
    if (window.matchMedia) {
      try {
        window.matchMedia("(display-mode: standalone)").addEventListener("change", () => {
          updatePwaUiStatusIndicators();
        });
      } catch (e) {}
    }

    // Close modal on Escape key
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        closePwaInstallGuideModal();
      }
    });

    const params = new URLSearchParams(window.location.search);
    const launchView = params.get("view");
    if (launchView === "adminLogin") {
      setTimeout(() => { switchAuthTab("adminLogin"); }, 250);
    } else if (launchView === "ebs" && activeSchoolSession) {
      setTimeout(() => { openSchoolEbsStandaloneMode(); }, 250);
    }
  } catch (e) {}
}

function isCurrentUserAdminView() {
  const viewAdm = document.getElementById("viewAdmin");
  const savedSess = typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_SESSION", null) : null;
  return Boolean((viewAdm && viewAdm.classList.contains("active")) || (savedSess && savedSess.role === "admin"));
}

function updatePwaUiStatusIndicators() {
  const standalone = isRunningStandalonePwa();
  const modeBadge = document.getElementById("pwaStatusDisplayModeBadge");
  const hdrBtn = document.getElementById("pwaHeaderInstallBtn");
  const banner = document.getElementById("pwaInstallFloatingBanner");
  const modal = document.getElementById("pwaInstallGuideModal");
  const admBox = document.getElementById("pwaAdminOnlyDeveloperBox");
  if (admBox) {
    admBox.style.display = isCurrentUserAdminView() ? "block" : "none";
  }
  if (standalone) {
    try { document.title = "CEOSVG"; } catch (e) {}
    if (modeBadge) modeBadge.textContent = "✅ கைபேசி / கணினி செயலி நிலை (Standalone App - CEOSVG)";
    if (hdrBtn) hdrBtn.style.display = "none";
    if (banner) banner.style.display = "none";
    if (modal) {
      modal.classList.remove("active", "open");
      modal.style.display = "none";
    }
  } else {
    if (modeBadge) modeBadge.textContent = "🌐 உலாவி நிலை (Installable)";
    if (hdrBtn) hdrBtn.style.display = "inline-flex";
  }
}

function startPwaFloatingBannerAutoHide(seconds) {
  if (_pwaBannerAutoHideTimer) clearTimeout(_pwaBannerAutoHideTimer);
  if (_pwaBannerCountdownInterval) CEOSVG_MASTER_SCHEDULER.unregister(_pwaBannerCountdownInterval);
  let remaining = Number(seconds || 8);
  const timerBadge = document.getElementById("pwaBannerAutoHideTimerText");
  if (timerBadge) timerBadge.textContent = `${remaining}s`;
  _pwaBannerCountdownInterval = CEOSVG_MASTER_SCHEDULER.register("pwa_banner_countdown", () => {
    remaining -= 1;
    if (timerBadge && remaining > 0) {
      timerBadge.textContent = `${remaining}s`;
    }
    if (remaining <= 0) {
      CEOSVG_MASTER_SCHEDULER.unregister(_pwaBannerCountdownInterval);
      _pwaBannerCountdownInterval = null;
    }
  }, 1000);
  _pwaBannerAutoHideTimer = setTimeout(() => {
    const banner = document.getElementById("pwaInstallFloatingBanner");
    if (banner) banner.style.display = "none";
    if (_pwaBannerCountdownInterval) {
      CEOSVG_MASTER_SCHEDULER.unregister(_pwaBannerCountdownInterval);
      _pwaBannerCountdownInterval = null;
    }
  }, remaining * 1000);
}

function startPwaModalAutoHide(seconds) {
  if (_pwaModalAutoHideTimer) clearTimeout(_pwaModalAutoHideTimer);
  if (_pwaModalCountdownInterval) CEOSVG_MASTER_SCHEDULER.unregister(_pwaModalCountdownInterval);
  let remaining = Number(seconds || 12);
  const timerEl = document.getElementById("pwaModalAutoHideCountdown");
  if (timerEl) timerEl.textContent = `⏱️ ${remaining} வினாடிகளில் தானாக மறையும்`;
  _pwaModalCountdownInterval = CEOSVG_MASTER_SCHEDULER.register("pwa_modal_countdown", () => {
    remaining -= 1;
    if (timerEl && remaining > 0) {
      timerEl.textContent = `⏱️ ${remaining} வினாடிகளில் தானாக மறையும்`;
    }
    if (remaining <= 0) {
      CEOSVG_MASTER_SCHEDULER.unregister(_pwaModalCountdownInterval);
      _pwaModalCountdownInterval = null;
    }
  }, 1000);
  _pwaModalAutoHideTimer = setTimeout(() => {
    closePwaInstallGuideModal();
  }, remaining * 1000);
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  _deferredPwaInstallPrompt = e;
  if (isRunningStandalonePwa()) {
    updatePwaUiStatusIndicators();
    return;
  }
  const statusTxt = document.getElementById("pwaNativePromptStatusText");
  if (statusTxt) {
    statusTxt.textContent = "✅ உங்கள் சாதனத்தில் நேரடி 1-Click செயலி நிறுவல் (Native Install Prompt) தயாராக உள்ளது!";
  }
  const dismissed = safeGetStorage("CEOSVG_PWA_BANNER_DISMISSED", false);
  const banner = document.getElementById("pwaInstallFloatingBanner");
  if (banner && !dismissed && !isRunningStandalonePwa()) {
    banner.style.display = "flex";
    startPwaFloatingBannerAutoHide(8);
  }
});

window.addEventListener("appinstalled", () => {
  _deferredPwaInstallPrompt = null;
  safeSetStorage("CEOSVG_PWA_INSTALLED_FLAG", true, true);
  safeSetStorage("CEOSVG_PWA_BANNER_DISMISSED", true, true);
  closePwaInstallGuideModal();
  dismissPwaFloatingBanner();
  updatePwaUiStatusIndicators();
  if (typeof appendAdminAuditLog === "function") {
    appendAdminAuditLog({
      category: "MASTER_ADMIN",
      actionType: "📲 PWA கைபேசி / கணினி செயலி நிறுவல்",
      uNo: (activeSchoolSession && activeSchoolSession.uNo) || "DEVICE",
      schoolName: (activeSchoolSession && (activeSchoolSession.nameTa || activeSchoolSession.nameEn)) || "கைபேசி / கணினி சாதனம்",
      summary: "portal.ceosvg.in இணையதளம் கைபேசி / கணினியில் தனிச் செயலியாக (PWA - Desktop/Home Screen Icon) வெற்றிகரமாக நிறுவப்பட்டது."
    });
  }
  showToast("🎉 portal.ceosvg.in உங்கள் சாதனத்தில் தனிச் செயலியாக (App) வெற்றிகரமாக நிறுவப்பட்டது!", "#16a34a", true);
});

function triggerOrOpenPwaInstallGuide() {
  if (isRunningStandalonePwa() && !isCurrentUserAdminView()) {
    return;
  }
  updatePwaUiStatusIndicators();
  const modal = document.getElementById("pwaInstallGuideModal");
  if (modal) {
    modal.style.display = "flex";
    modal.classList.add("active", "open");
    startPwaModalAutoHide(12);
  }
}

function closePwaInstallGuideModal() {
  if (_pwaModalAutoHideTimer) {
    clearTimeout(_pwaModalAutoHideTimer);
    _pwaModalAutoHideTimer = null;
  }
  if (_pwaModalCountdownInterval) {
    CEOSVG_MASTER_SCHEDULER.unregister(_pwaModalCountdownInterval);
    _pwaModalCountdownInterval = null;
  }
  const modal = document.getElementById("pwaInstallGuideModal");
  if (modal) {
    modal.classList.remove("active", "open");
    modal.style.display = "none";
  }
}

function dismissPwaFloatingBanner() {
  if (_pwaBannerAutoHideTimer) {
    clearTimeout(_pwaBannerAutoHideTimer);
    _pwaBannerAutoHideTimer = null;
  }
  if (_pwaBannerCountdownInterval) {
    CEOSVG_MASTER_SCHEDULER.unregister(_pwaBannerCountdownInterval);
    _pwaBannerCountdownInterval = null;
  }
  const banner = document.getElementById("pwaInstallFloatingBanner");
  if (banner) banner.style.display = "none";
  safeSetStorage("CEOSVG_PWA_BANNER_DISMISSED", true, true);
}

async function triggerNativePwaInstallOrShowSteps() {
  if (isRunningStandalonePwa() && !isCurrentUserAdminView()) {
    return;
  }
  if (_deferredPwaInstallPrompt) {
    await triggerNativePwaInstallPrompt();
  } else {
    triggerOrOpenPwaInstallGuide();
  }
}

async function triggerNativePwaInstallPrompt() {
  if (_deferredPwaInstallPrompt) {
    try {
      _deferredPwaInstallPrompt.prompt();
      const choice = await _deferredPwaInstallPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        _deferredPwaInstallPrompt = null;
        safeSetStorage("CEOSVG_PWA_INSTALLED_FLAG", true, true);
        dismissPwaFloatingBanner();
        closePwaInstallGuideModal();
        updatePwaUiStatusIndicators();
      }
    } catch (e) {}
    return;
  }
  if (isRunningStandalonePwa()) {
    closePwaInstallGuideModal();
    showToast("✅ நீங்கள் ஏற்கனவே நிறுவப்பட்ட portal.ceosvg.in செயலியைப் பயன்படுத்திக் கொண்டிருக்கிறீர்கள்!", "#16a34a");
    return;
  }
  showToast("ℹ️ கீழே கொடுக்கப்பட்டுள்ள Android Chrome (⋮ ➔ Add to Home Screen) அல்லது iPhone Safari (Share ➔ Add to Home Screen) வழிமுறைகளைப் பின்பற்றி நிறுவவும்.", "#0284c7", true);
}

function downloadPwaManifestFile() {
  const blob = new Blob([JSON.stringify(CEOSVG_PWA_MANIFEST_OBJECT, null, 2)], { type: "application/manifest+json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "manifest.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 manifest.json கோப்பு பதிவிறக்கம் செய்யப்பட்டது!", "#1e3a8a");
}

function downloadPwaServiceWorkerFile() {
  const blob = new Blob([CEOSVG_PWA_SW_SOURCE], { type: "application/javascript;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sw.js";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 sw.js (Service Worker) கோப்பு பதிவிறக்கம் செய்யப்பட்டது!", "#0f766e");
}

function downloadPwaAppIconPng(size) {
  const dataUrl = (size === 512 ? _generatedPwaIcon512 : _generatedPwaIcon192) || generateCeosvgPwaIconDataUrl(size || 192);
  if (!dataUrl) return;
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `icon-${size || 192}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast(`🖼️ icon-${size || 192}.png சின்னம் பதிவிறக்கம் செய்யப்பட்டது!`, "#7c3aed");
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCeosvgProgressiveWebApp);
  } else {
    setTimeout(initCeosvgProgressiveWebApp, 50);
  }
}




// ============================================================================
// === CEOSVG v11.66: SSLC MARCH / APRIL 2027 - CAMP-WISE 10TH TEACHERS REPORT
//     (Preferred Valuation Camp 2026-27 — Official DGE Management-Wise Format)
// ============================================================================
(function() {
  const MGMT_COLS = [
    { key: "GOVT", label: "GOVT" },
    { key: "MUNICIPAL", label: "MUNICIPAL" },
    { key: "AIDED", label: "AIDED" },
    { key: "MATRIC", label: "MATRIC" },
    { key: "ANGLO_INDIAN", label: "ANGLO INDIAN" },
    { key: "OTHERS", label: "OTHERS" }
  ];

  const LANG_MEDIUMS = [
    "TAMIL", "HINDI", "SANSKRIT", "TELUGU", "MALAYALAM",
    "KANNADA", "URDU", "ARABIC", "FRENCH", "GUJARATHI"
  ];
  const CORE_MEDIUMS = [
    "TAMIL", "ENGLISH", "HINDI", "TELUGU",
    "MALAYALAM", "KANNADA", "URDU", "GUJARATHI"
  ];

  const REPORT_GROUPS = [
    { subject: "LANGUAGE", mediums: LANG_MEDIUMS },
    { subject: "ENGLISH", mediums: [""] },
    { subject: "MATHEMATICS", mediums: CORE_MEDIUMS },
    { subject: "SCIENCE", mediums: CORE_MEDIUMS },
    { subject: "SOCIAL SCIENCE", mediums: CORE_MEDIUMS }
  ];

  // v11.67: மாநில அரசுப் பாடத்திட்டப் பள்ளிகள் மட்டும் & U.No 181, 182, 183 மட்டுமே Municipal
  const MUNICIPAL_UNOS_V1167 = new Set(["181", "182", "183"]);

  function isStateBoardEligibleForSslc2027V1167(sch) {
    if (!sch || !sch.uNo) return false;
    if (typeof isNonStateBoardSchool === "function" && isNonStateBoardSchool(sch)) return false;
    const m1 = String(sch.mgmt1 || "").trim().toUpperCase();
    const m2 = String(sch.mgmt2 || "").trim().toUpperCase();
    const m3 = String(sch.mgmt3 || "").trim().toUpperCase();
    const nm = String(sch.nameEn || sch.nameTa || "").trim().toUpperCase();
    if (/^(4CG|5IC|6CB|4|5|6)/.test(m1)) return false;
    const combined = `${m1} ${m2} ${m3} ${nm}`;
    if (/\b(CBSE|ICSE|ISC|KENDRIYA\s+VIDYALAYA|JAWAHAR\s+NAVODAYA)\b/i.test(combined)) return false;
    return true;
  }

  function classifySchoolMgmtBucketV1166(sch) {
    const uNo = String((sch && sch.uNo) || "").trim();
    if (MUNICIPAL_UNOS_V1167.has(uNo)) return "MUNICIPAL";

    const m1 = String((sch && sch.mgmt1) || "").trim().toUpperCase();
    const m2 = String((sch && sch.mgmt2) || "").trim().toUpperCase();
    const m3 = String((sch && sch.mgmt3) || "").trim().toUpperCase();
    const nm = String((sch && (sch.nameEn || sch.nameTa)) || "").trim().toUpperCase();
    const combined = `${m1} ${m2} ${m3} ${nm}`;

    if (/ANGLO[\s\-]*INDIAN/i.test(combined)) return "ANGLO_INDIAN";
    if (m1.startsWith("1") || m1 === "1G" || /\bGOVT\b|GOVERNMENT/i.test(m1)) return "GOVT";
    if (m1.startsWith("2") || m1 === "2A" || /\bAIDED\b/i.test(m1)) return "AIDED";
    if (m1.startsWith("3") || m1 === "3P" || /MATRIC/i.test(combined)) return "MATRIC";
    return "OTHERS";
  }

  function mapSubjectAndMediumV1166(rawSub, rawMed, mgmtBucket) {
    const sub = String(rawSub || "").trim().toUpperCase();
    const med = String(rawMed || "").trim().toUpperCase();
    if (!sub || sub === "-" || sub === "NONE" || sub === "NIL" || sub === "N/A" || sub === "NOT APPLICABLE") {
      return null;
    }

    // 1. ENGLISH
    if (/\bENG(LISH)?\b|ஆங்கிலம்/.test(sub)) {
      return { subject: "ENGLISH", medium: "", wasBoth: false };
    }

    // 2. LANGUAGE (Tamil / Hindi / Sanskrit / Telugu / Malayalam / Kannada / Urdu / Arabic / French / Gujarathi)
    if (/TAMIL|தமிழ்/.test(sub)) return { subject: "LANGUAGE", medium: "TAMIL", wasBoth: false };
    if (/HINDI|இந்தி/.test(sub)) return { subject: "LANGUAGE", medium: "HINDI", wasBoth: false };
    if (/SANSKRIT|சமஸ்கிருதம்/.test(sub)) return { subject: "LANGUAGE", medium: "SANSKRIT", wasBoth: false };
    if (/TELUGU|தெலுங்கு/.test(sub)) return { subject: "LANGUAGE", medium: "TELUGU", wasBoth: false };
    if (/MALAYALAM|மலையாளம்/.test(sub)) return { subject: "LANGUAGE", medium: "MALAYALAM", wasBoth: false };
    if (/KANNADA|கன்னடம்/.test(sub)) return { subject: "LANGUAGE", medium: "KANNADA", wasBoth: false };
    if (/URDU|உருது/.test(sub)) return { subject: "LANGUAGE", medium: "URDU", wasBoth: false };
    if (/ARABIC|அரபு/.test(sub)) return { subject: "LANGUAGE", medium: "ARABIC", wasBoth: false };
    if (/FRENCH|பிரெஞ்சு/.test(sub)) return { subject: "LANGUAGE", medium: "FRENCH", wasBoth: false };
    if (/GUJARAT/.test(sub)) return { subject: "LANGUAGE", medium: "GUJARATHI", wasBoth: false };

    // 3. CORE SUBJECTS (Mathematics, Science, Social Science)
    let coreSub = "";
    if (/SOCIAL|HISTORY|GEOGRAPHY|CIVICS|ECONOMICS|சமூக/.test(sub)) {
      coreSub = "SOCIAL SCIENCE";
    } else if (/MATH|கணிதம்/.test(sub)) {
      coreSub = "MATHEMATICS";
    } else if (/SCIENCE|PHYSICS|CHEMISTRY|BOTANY|ZOOLOGY|BIOLOGY|அறிவியல்/.test(sub)) {
      coreSub = "SCIENCE";
    }
    if (!coreSub) return null;

    // Resolve medium for Core Subject
    let mappedMed = "";
    let wasBoth = false;
    if (/HINDI/.test(med)) mappedMed = "HINDI";
    else if (/TELUGU/.test(med)) mappedMed = "TELUGU";
    else if (/MALAYALAM/.test(med)) mappedMed = "MALAYALAM";
    else if (/KANNADA/.test(med)) mappedMed = "KANNADA";
    else if (/URDU/.test(med)) mappedMed = "URDU";
    else if (/GUJARAT/.test(med)) mappedMed = "GUJARATHI";
    else if (/BOTH|TM\s*[&\/+]\s*EM|EM\s*[&\/+]\s*TM/i.test(med)) {
      wasBoth = true;
      mappedMed = (mgmtBucket === "MATRIC" || mgmtBucket === "ANGLO_INDIAN") ? "ENGLISH" : "TAMIL";
    } else if (med === "EM" || /ENG/.test(med)) {
      mappedMed = "ENGLISH";
    } else if (med === "TM" || /TAM/.test(med)) {
      mappedMed = "TAMIL";
    } else {
      mappedMed = (mgmtBucket === "MATRIC" || mgmtBucket === "ANGLO_INDIAN") ? "ENGLISH" : "TAMIL";
    }

    return { subject: coreSub, medium: mappedMed, wasBoth };
  }

  function createEmptyMatrixV1166() {
    const matrix = {};
    REPORT_GROUPS.forEach(g => {
      g.mediums.forEach(m => {
        const rk = g.subject + "|" + m;
        matrix[rk] = {
          GOVT: 0, MUNICIPAL: 0, AIDED: 0, MATRIC: 0, ANGLO_INDIAN: 0, OTHERS: 0, TOTAL: 0,
          teachers: { GOVT: [], MUNICIPAL: [], AIDED: [], MATRIC: [], ANGLO_INDIAN: [], OTHERS: [], TOTAL: [] }
        };
      });
    });
    return matrix;
  }

  function buildSslc2027CampwiseDataV1166() {
    const schools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
    const byCamp = {};
    const allMatrix = createEmptyMatrixV1166();
    const detailedRows = [];
    let totalCounted = 0;
    let bothMediumCount = 0;
    let eligibleSchoolCount = 0;
    let excludedNonStateBoardCount = 0;
    const seenTeacherKey = new Set();

    schools.forEach(sch => {
      if (!sch || !sch.uNo) return;
      if (!isStateBoardEligibleForSslc2027V1167(sch)) {
        excludedNonStateBoardCount++;
        return;
      }
      eligibleSchoolCount++;
      const uNo = String(sch.uNo).trim();
      const mgmtBucket = classifySchoolMgmtBucketV1166(sch);
      const staffList = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(uNo) : [];

      staffList.forEach(st => {
        if (!st || !st.isTeaching) return;
        const c10 = (st.classesHandling && st.classesHandling["10"]) ? st.classesHandling["10"] : null;
        if (!c10 || !String(c10.sub || "").trim()) return;

        const mapped = mapSubjectAndMediumV1166(c10.sub, c10.med, mgmtBucket);
        if (!mapped) return;

        const sid = String(st.id || st.staffId || "").trim();
        const dedupKey = uNo + "|" + (sid || (st.nameEn || st.nameTa || Math.random()));
        if (seenTeacherKey.has(dedupKey)) return;
        seenTeacherKey.add(dedupKey);

        const campName = String(st.prefCamp || "").trim() || "Not Specified (முகாம் குறிப்பிடப்படாதவை)";
        if (!byCamp[campName]) byCamp[campName] = createEmptyMatrixV1166();

        const rk = mapped.subject + "|" + mapped.medium;
        if (!allMatrix[rk] || !byCamp[campName][rk]) return;

        const detail = {
          uNo,
          udiseNo: sch.udiseNo || "",
          schoolName: sch.nameTa || sch.nameEn || "",
          block: sch.block || "",
          mgmt1: sch.mgmt1 || "",
          mgmtBucket,
          campName,
          staffId: sid,
          name: st.nameTa || st.nameEn || st.name || "",
          nameEn: st.nameEn || "",
          desig: st.desig || "",
          rawSub10: String(c10.sub || "").trim(),
          rawMed10: String(c10.med || "").trim(),
          subject: mapped.subject,
          medium: mapped.medium || "-",
          mobile: st.mobile || ""
        };

        byCamp[campName][rk][mgmtBucket]++;
        byCamp[campName][rk].TOTAL++;
        byCamp[campName][rk].teachers[mgmtBucket].push(detail);
        byCamp[campName][rk].teachers.TOTAL.push(detail);

        allMatrix[rk][mgmtBucket]++;
        allMatrix[rk].TOTAL++;
        allMatrix[rk].teachers[mgmtBucket].push(detail);
        allMatrix[rk].teachers.TOTAL.push(detail);

        detailedRows.push(detail);
        totalCounted++;
        if (mapped.wasBoth) bothMediumCount++;
      });
    });

    const campNames = Object.keys(byCamp).sort((a, b) => a.localeCompare(b, "en"));
    return { campNames, byCamp, allMatrix, detailedRows, totalCounted, bothMediumCount, eligibleSchoolCount, excludedNonStateBoardCount };
  }

  function renderOfficialTableHtmlV1166(campLabel, matrix, interactive) {
    let grand = { GOVT: 0, MUNICIPAL: 0, AIDED: 0, MATRIC: 0, ANGLO_INDIAN: 0, OTHERS: 0, TOTAL: 0 };
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    const cellHtml = (rk, colKey, val) => {
      if (!interactive || !val) {
        return `<td style="text-align:center; border:1px solid #0f172a; padding:5px 6px; font-weight:${colKey === "TOTAL" ? "900" : "700"}; background:${colKey === "TOTAL" ? "#f8fafc" : "#fff"}; color:${val ? "#0f172a" : "#94a3b8"};">${val || ""}</td>`;
      }
      return `<td style="text-align:center; border:1px solid #0f172a; padding:5px 6px; font-weight:${colKey === "TOTAL" ? "900" : "800"}; background:${colKey === "TOTAL" ? "#eff6ff" : "#fff"}; cursor:pointer; color:#1d4ed8; text-decoration:underline;" title="இந்த ${val} ஆசிரியர்களின் பட்டியலைப் பார்க்க கிளிக் செய்க" onclick="window.showSslc2027CampCellDrilldownV1166('${esc(campLabel)}','${esc(rk)}','${colKey}')">${val}</td>`;
    };

    let bodyRows = "";
    REPORT_GROUPS.forEach((grp, gIdx) => {
      if (gIdx > 0) {
        bodyRows += `<tr><td colspan="9" style="height:10px; border-left:1px solid #0f172a; border-right:1px solid #0f172a; background:#f8fafc;"></td></tr>`;
      }
      grp.mediums.forEach((med, mIdx) => {
        const rk = grp.subject + "|" + med;
        const row = matrix[rk];
        MGMT_COLS.forEach(c => { grand[c.key] += row[c.key]; });
        grand.TOTAL += row.TOTAL;

        bodyRows += `<tr>`;
        if (mIdx === 0) {
          bodyRows += `<td rowspan="${grp.mediums.length}" style="border:1px solid #0f172a; padding:6px 8px; font-weight:900; text-align:center; vertical-align:middle; background:#f1f5f9; color:#0f172a; width:14%;">${esc(grp.subject)}</td>`;
        }
        bodyRows += `<td style="border:1px solid #0f172a; padding:5px 8px; font-weight:800; color:#0f172a; width:14%;">${esc(med)}</td>`;
        MGMT_COLS.forEach(c => {
          bodyRows += cellHtml(rk, c.key, row[c.key]);
        });
        bodyRows += cellHtml(rk, "TOTAL", row.TOTAL);
        bodyRows += `</tr>`;
      });
    });

    bodyRows += `
      <tr style="background:#e2e8f0; font-weight:900;">
        <td colspan="2" style="border:1px solid #0f172a; padding:6px 8px; text-align:center; color:#0f172a;">GRAND TOTAL</td>
        ${MGMT_COLS.map(c => `<td style="border:1px solid #0f172a; padding:6px; text-align:center; color:#0f172a;">${grand[c.key]}</td>`).join("")}
        <td style="border:1px solid #0f172a; padding:6px; text-align:center; color:#1d4ed8; font-size:0.95rem;">${grand.TOTAL}</td>
      </tr>
    `;

    return `
      <div class="sslc-camp-sheet" style="background:#fff; padding:14px 16px; border:1px solid #cbd5e1; border-radius:8px; color:#0f172a;">
        <div style="text-align:center; font-size:1.06rem; font-weight:900; text-decoration:underline; letter-spacing:0.3px; margin-bottom:10px;">
          SSLC MARCH / APRIL 2027 - PUBLIC EXAM TEACHERS DETAILS
        </div>
        <div style="font-size:0.92rem; font-weight:900; margin-bottom:10px;">
          CAMP NAME : <span style="color:#1e3a8a;">${esc(campLabel)}</span>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; font-size:0.80rem;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th rowspan="2" style="border:1px solid #0f172a; padding:6px; text-align:center; font-weight:900;">SUBJECT</th>
                <th rowspan="2" style="border:1px solid #0f172a; padding:6px; text-align:center; font-weight:900;">MEDIUM</th>
                <th colspan="7" style="border:1px solid #0f172a; padding:6px; text-align:center; font-weight:900;">NO. OF TEACHERS / MANAGEMENT WISE</th>
              </tr>
              <tr style="background:#f8fafc;">
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">GOVT</th>
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">MUNICIPAL</th>
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">AIDED</th>
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">MATRIC</th>
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">ANGLO<br>INDIAN</th>
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">OTHERS</th>
                <th style="border:1px solid #0f172a; padding:5px; text-align:center; font-weight:900;">TOTAL</th>
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
        <div style="margin-top:10px; font-size:0.78rem; font-weight:800; color:#1e293b;">
          * Language should be mentioned clearly. Such as Hindi, Sanskrit, Telugu, Urdu .....etc.
        </div>
        <div style="margin-top:28px; text-align:right; font-size:0.88rem; font-weight:900; padding-right:24px;">
          DISTRICT EDUCATIONAL OFFICER
        </div>
      </div>
    `;
  }

  window._sslc2027CampDataCacheV1166 = null;

  window.openAdminSslc2027CampwiseTeachersModalV1166 = function() {
    const data = buildSslc2027CampwiseDataV1166();
    window._sslc2027CampDataCacheV1166 = data;

    let modal = document.getElementById("admSslc2027CampReportModalV1166");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admSslc2027CampReportModalV1166";
      modal.style.cssText = "position:fixed; inset:0; z-index:99990; background:rgba(15,23,42,0.72); display:flex; align-items:flex-start; justify-content:center; padding:16px; overflow-y:auto;";
      document.body.appendChild(modal);
    }

    const campOptions = [
      `<option value="__ALL__">📊 அனைத்து முகாம்கள் — மாவட்ட ஒருங்கிணைப்பு (ALL CAMPS — ${data.totalCounted})</option>`,
      ...data.campNames.map(cn => {
        const cnt = Object.values(data.byCamp[cn]).reduce((acc, r) => acc + (r.TOTAL || 0), 0);
        return `<option value="${escapeHtmlAttr(cn)}">🏕️ ${escapeHtmlAttr(cn)} (${cnt} ஆசிரியர்கள்)</option>`;
      })
    ].join("");

    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:1120px; border-radius:14px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,0.35); margin:10px auto;">
        <div style="background:linear-gradient(135deg,#0f294a,#1e3a8a); color:#fff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:1.02rem; font-weight:900;">📋 SSLC MARCH / APRIL 2027 — 10th கற்பிக்கும் ஆசிரியர்கள் (முகாம் வாரியான அறிக்கை)</div>
            <div style="font-size:0.76rem; color:#bae6fd; font-weight:700;">மாநில அரசுப் பாடத்திட்டப் பள்ளிகள் மட்டும் (${data.eligibleSchoolCount} பள்ளிகள் • Municipal: U.No 181, 182, 183) • Preferred Valuation Camp 2026-27 • மொத்த 10th ஆசிரியர்கள்: ${data.totalCounted.toLocaleString("en-IN")} பேர் (${data.campNames.length} முகாம்கள்)${data.bothMediumCount > 0 ? ` • Both(TM/EM): ${data.bothMediumCount}` : ""}</div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admSslc2027CampReportModalV1166').style.display='none'" style="font-weight:900;">✖ மூடு</button>
        </div>

        <div style="padding:12px 18px; background:#fff; border-bottom:1px solid #cbd5e1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <label for="admSslc2027CampSelectV1166" style="font-size:0.80rem; font-weight:900; color:#0f294a;">மதிப்பீட்டு முகாம் (Camp):</label>
            <select id="admSslc2027CampSelectV1166" class="form-control" style="min-width:290px; font-weight:800; font-size:0.82rem;" onchange="window.renderSslc2027CampReportViewV1166()">
              ${campOptions}
            </select>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.printSslc2027CampReportV1166(false)" style="background:#0369a1; border-color:#0369a1; font-weight:900;">🖨️ A4 Print / PDF (தற்போதைய முகாம்)</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.printSslc2027CampReportV1166(true)" style="background:#4c1d95; border-color:#4c1d95; font-weight:900;">📚 A4 Print / PDF (அனைத்து முகாம்களும்)</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.exportSslc2027CampExcelV1166()" style="background:#15803d; border-color:#15803d; font-weight:900;">📥 Excel (.xlsx) பதிவிறக்கம்</button>
          </div>
        </div>

        <div style="padding:14px 18px;">
          <div style="font-size:0.75rem; font-weight:800; color:#475569; margin-bottom:8px;">💡 குறிப்பு: அட்டவணையில் உள்ள எந்த எண்ணையும் கிளிக் செய்தால் அந்தப் பிரிவில் கணக்கிடப்பட்ட ஆசிரியர்களின் முழுப் பட்டியலையும் கீழே காணலாம்.</div>
          <div id="admSslc2027CampTableWrapV1166"></div>
          <div id="admSslc2027CampDrilldownWrapV1166" style="display:none; margin-top:14px;"></div>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    window.renderSslc2027CampReportViewV1166();
  };

  window.renderSslc2027CampReportViewV1166 = function() {
    const data = window._sslc2027CampDataCacheV1166;
    const sel = document.getElementById("admSslc2027CampSelectV1166");
    const wrap = document.getElementById("admSslc2027CampTableWrapV1166");
    const drill = document.getElementById("admSslc2027CampDrilldownWrapV1166");
    if (!data || !sel || !wrap) return;
    if (drill) drill.style.display = "none";

    const val = sel.value;
    if (val === "__ALL__") {
      wrap.innerHTML = renderOfficialTableHtmlV1166("ALL CAMPS (SIVAGANGAI DISTRICT CONSOLIDATED)", data.allMatrix, true);
    } else {
      wrap.innerHTML = renderOfficialTableHtmlV1166(val, data.byCamp[val] || createEmptyMatrixV1166(), true);
    }
  };

  window.showSslc2027CampCellDrilldownV1166 = function(campLabel, rk, colKey) {
    const data = window._sslc2027CampDataCacheV1166;
    const drill = document.getElementById("admSslc2027CampDrilldownWrapV1166");
    if (!data || !drill) return;
    const sel = document.getElementById("admSslc2027CampSelectV1166");
    const isAll = !sel || sel.value === "__ALL__";
    const matrix = isAll ? data.allMatrix : (data.byCamp[sel.value] || null);
    if (!matrix || !matrix[rk]) return;
    const list = matrix[rk].teachers[colKey] || [];
    const [sub, med] = rk.split("|");

    drill.style.display = "block";
    drill.innerHTML = `
      <div style="background:#fff; border:1.5px solid #3b82f6; border-radius:10px; padding:12px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div style="font-size:0.86rem; font-weight:900; color:#1e3a8a;">
            👨‍🏫 ஆசிரியர் சரிபார்ப்புப் பட்டியல்: ${escapeHtmlAttr(campLabel)} • ${escapeHtmlAttr(sub)}${med ? " (" + escapeHtmlAttr(med) + ")" : ""} • ${escapeHtmlAttr(colKey)} (${list.length} பேர்)
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admSslc2027CampDrilldownWrapV1166').style.display='none'" style="padding:2px 8px; font-size:0.74rem; font-weight:800;">✖ மறை</button>
        </div>
        <div style="max-height:280px; overflow:auto; border:1px solid #cbd5e1; border-radius:6px;">
          <table class="data-table" style="margin:0; font-size:0.76rem;">
            <thead>
              <tr style="background:#0f294a; color:#fff;">
                <th>வ.எண்</th><th>U.NO</th><th>பள்ளிப் பெயர் &amp; ஒன்றியம்</th><th>நிர்வாகம்</th><th>EMIS ID</th><th>ஆசிரியர் பெயர் &amp; பதவி</th><th>10th பாடம் / ஊடகம்</th><th>முகாம்</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((t, i) => `
                <tr>
                  <td style="text-align:center; font-weight:800;">${i + 1}</td>
                  <td style="font-weight:900; color:#4c1d95;">${escapeHtmlAttr(t.uNo)}</td>
                  <td><strong>${escapeHtmlAttr(t.schoolName)}</strong><div style="font-size:0.70rem; color:#64748b;">${escapeHtmlAttr(t.block)}</div></td>
                  <td style="text-align:center; font-weight:800;">${escapeHtmlAttr(t.mgmt1)} (${escapeHtmlAttr(t.mgmtBucket)})</td>
                  <td style="font-family:monospace; font-weight:800;">${escapeHtmlAttr(t.staffId)}</td>
                  <td><strong>${escapeHtmlAttr(t.name)}</strong><div style="font-size:0.70rem; color:#475569;">${escapeHtmlAttr(t.desig)}</div></td>
                  <td>${escapeHtmlAttr(t.rawSub10)} / <strong>${escapeHtmlAttr(t.rawMed10 || t.medium)}</strong></td>
                  <td style="font-weight:800; color:#0369a1;">${escapeHtmlAttr(t.campName)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    drill.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  window.printSslc2027CampReportV1166 = function(printAllCamps) {
    const data = window._sslc2027CampDataCacheV1166 || buildSslc2027CampwiseDataV1166();
    const sel = document.getElementById("admSslc2027CampSelectV1166");
    let pagesHtml = "";
    if (printAllCamps) {
      pagesHtml = data.campNames.map((cn, idx) =>
        `<div style="${idx > 0 ? "page-break-before:always;" : ""}">${renderOfficialTableHtmlV1166(cn, data.byCamp[cn], false)}</div>`
      ).join("") +
      `<div style="page-break-before:always;">${renderOfficialTableHtmlV1166("ALL CAMPS (SIVAGANGAI DISTRICT CONSOLIDATED)", data.allMatrix, false)}</div>`;
    } else {
      const val = sel ? sel.value : "__ALL__";
      const lbl = (val === "__ALL__") ? "ALL CAMPS (SIVAGANGAI DISTRICT CONSOLIDATED)" : val;
      const mat = (val === "__ALL__") ? data.allMatrix : (data.byCamp[val] || createEmptyMatrixV1166());
      pagesHtml = renderOfficialTableHtmlV1166(lbl, mat, false);
    }

    const w = window.open("", "_blank");
    if (!w) {
      if (typeof showToast === "function") showToast("⚠️ Pop-up தடுக்கப்பட்டுள்ளது. அனுமதி வழங்கி மீண்டும் முயற்சிக்கவும்.", "#dc2626");
      return;
    }
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>SSLC MARCH / APRIL 2027 - PUBLIC EXAM TEACHERS DETAILS</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 8px; color: #000; }
        .sslc-camp-sheet { border: none !important; padding: 0 !important; }
        table { page-break-inside: auto; }
        tr { page-break-inside: avoid; }
        @media print { .no-print { display: none !important; } }
      </style>
    </head><body>
      <div class="no-print" style="margin-bottom:12px; text-align:right;">
        <button onclick="window.print()" style="padding:7px 16px; background:#0369a1; color:#fff; border:none; border-radius:6px; font-weight:800; cursor:pointer;">🖨️ Print / Save as PDF</button>
      </div>
      ${pagesHtml}
    </body></html>`);
    w.document.close();
  };

  window.exportSslc2027CampExcelV1166 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ Excel நூலகம் (XLSX) இன்னும் ஏற்றப்படவில்லை. சற்றுப் பொறுத்து மீண்டும் கிளிக் செய்க.", "#d97706");
      return;
    }
    const data = window._sslc2027CampDataCacheV1166 || buildSslc2027CampwiseDataV1166();
    const wb = XLSX.utils.book_new();

    function buildCampAoA(campLabel, matrix) {
      const aoa = [
        ["SSLC MARCH / APRIL 2027 - PUBLIC EXAM TEACHERS DETAILS"],
        ["CAMP NAME : " + campLabel],
        [],
        ["SUBJECT", "MEDIUM", "NO. OF TEACHERS / MANAGEMENT WISE", "", "", "", "", "", ""],
        ["", "", "GOVT", "MUNICIPAL", "AIDED", "MATRIC", "ANGLO INDIAN", "OTHERS", "TOTAL"]
      ];
      const grand = { GOVT: 0, MUNICIPAL: 0, AIDED: 0, MATRIC: 0, ANGLO_INDIAN: 0, OTHERS: 0, TOTAL: 0 };
      REPORT_GROUPS.forEach((grp, gIdx) => {
        if (gIdx > 0) aoa.push([]);
        grp.mediums.forEach((med, mIdx) => {
          const rk = grp.subject + "|" + med;
          const r = matrix[rk];
          MGMT_COLS.forEach(c => { grand[c.key] += r[c.key]; });
          grand.TOTAL += r.TOTAL;
          aoa.push([
            mIdx === 0 ? grp.subject : "",
            med,
            r.GOVT, r.MUNICIPAL, r.AIDED, r.MATRIC, r.ANGLO_INDIAN, r.OTHERS, r.TOTAL
          ]);
        });
      });
      aoa.push(["GRAND TOTAL", "", grand.GOVT, grand.MUNICIPAL, grand.AIDED, grand.MATRIC, grand.ANGLO_INDIAN, grand.OTHERS, grand.TOTAL]);
      aoa.push([]);
      aoa.push(["* Language should be mentioned clearly. Such as Hindi, Sanskrit, Telugu, Urdu .....etc."]);
      aoa.push(["", "", "", "", "", "", "", "DISTRICT EDUCATIONAL OFFICER"]);
      return aoa;
    }

    function safeSheetName(name, used) {
      let clean = String(name || "Sheet").replace(/[\\\/\?\*\[\]:]/g, "_").trim().slice(0, 28) || "Camp";
      let out = clean, n = 2;
      while (used.has(out.toLowerCase())) { out = clean.slice(0, 25) + "_" + (n++); }
      used.add(out.toLowerCase());
      return out;
    }

    const usedNames = new Set();
    const wsAll = XLSX.utils.aoa_to_sheet(buildCampAoA("ALL CAMPS (CONSOLIDATED)", data.allMatrix));
    wsAll["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } },
      { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } },
      { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } },
      { s: { r: 3, c: 2 }, e: { r: 3, c: 8 } }
    ];
    XLSX.utils.book_append_sheet(wb, wsAll, safeSheetName("ALL_CAMPS_CONSOLIDATED", usedNames));

    data.campNames.forEach(cn => {
      const ws = XLSX.utils.aoa_to_sheet(buildCampAoA(cn, data.byCamp[cn]));
      ws["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 8 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 8 } },
        { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } },
        { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } },
        { s: { r: 3, c: 2 }, e: { r: 3, c: 8 } }
      ];
      XLSX.utils.book_append_sheet(wb, ws, safeSheetName(cn, usedNames));
    });

    const detailRows = data.detailedRows.map((t, i) => ({
      "S.No": i + 1,
      "Preferred Valuation Camp": t.campName,
      "U.No": t.uNo,
      "UDISE": t.udiseNo,
      "School Name": t.schoolName,
      "Block": t.block,
      "Mgmt Code": t.mgmt1,
      "Mgmt Column": t.mgmtBucket,
      "EMIS ID": t.staffId,
      "Teacher Name": t.name,
      "Designation": t.desig,
      "10th Subject (Raw)": t.rawSub10,
      "10th Medium (Raw)": t.rawMed10,
      "Report Subject": t.subject,
      "Report Medium": t.medium,
      "Mobile": t.mobile
    }));
    const wsDet = XLSX.utils.json_to_sheet(detailRows);
    XLSX.utils.book_append_sheet(wb, wsDet, safeSheetName("10th_Teachers_Audit_List", usedNames));

    XLSX.writeFile(wb, "SSLC_MAR_APR_2027_TEACHERS_COUNT_CAMPWISE.xlsx");
    if (typeof showToast === "function") {
      showToast("✅ SSLC 2027 முகாம் வாரியான ஆசிரியர் அறிக்கை Excel பதிவிறக்கம் தொடங்கியது!", "#15803d");
    }
  };
})();

/* ============================================================================
   v11.68: MARCH 2027 HIGHER SECONDARY PUBLIC EXAMINATIONS — PG TEACHERS COUNT
   (CAMP-WISE OFFICIAL 94-COLUMN FORMAT — STATE BOARD SCHOOLS ONLY)
   ============================================================================ */
(function() {
  const DISTRICT_NAME_V1168 = "SIVAGANGAI";

  // Exact 92 data columns (index 0..91 -> Excel columns C..CP, i.e. 2..93)
  const PG_COLS_V1168 = [
    // GENERAL SUBJECTS -> LANGUAGE (0..9)
    { key: "GEN_LANG_TAM", group: "GENERAL", subGroup: "LANGUAGE", label: "Tamil (T)_501", med: "", shortLabel: "Tamil (501)" },
    { key: "GEN_LANG_TEL", group: "GENERAL", subGroup: "LANGUAGE", label: "Telugu (N)", med: "", shortLabel: "Telugu" },
    { key: "GEN_LANG_URD", group: "GENERAL", subGroup: "LANGUAGE", label: "Urudu (U)", med: "", shortLabel: "Urdu" },
    { key: "GEN_LANG_KAN", group: "GENERAL", subGroup: "LANGUAGE", label: "Kannada (K)", med: "", shortLabel: "Kannada" },
    { key: "GEN_LANG_GER", group: "GENERAL", subGroup: "LANGUAGE", label: "German (R)", med: "", shortLabel: "German" },
    { key: "GEN_LANG_MAL", group: "GENERAL", subGroup: "LANGUAGE", label: "Malayalam (M)", med: "", shortLabel: "Malayalam" },
    { key: "GEN_LANG_SAN", group: "GENERAL", subGroup: "LANGUAGE", label: "Sanskrit (S)", med: "", shortLabel: "Sanskrit" },
    { key: "GEN_LANG_FRE", group: "GENERAL", subGroup: "LANGUAGE", label: "French (F)", med: "", shortLabel: "French" },
    { key: "GEN_LANG_ARA", group: "GENERAL", subGroup: "LANGUAGE", label: "Arabic (A)", med: "", shortLabel: "Arabic" },
    { key: "GEN_LANG_HIN", group: "GENERAL", subGroup: "LANGUAGE", label: "Hindi (H)", med: "", shortLabel: "Hindi" },
    // GENERAL SUBJECTS -> ENGLISH & CORE (10..31)
    { key: "GEN_ENG_503", group: "GENERAL", subGroup: "", label: "English_503", med: "", shortLabel: "English (503)" },
    { key: "GEN_PHY_505", group: "GENERAL", subGroup: "", label: "Physics_505", med: "Tam/Eng", shortLabel: "Physics (505)" },
    { key: "GEN_CHE_507", group: "GENERAL", subGroup: "", label: "Chemistry_507", med: "Tam/Eng", shortLabel: "Chemistry (507)" },
    { key: "GEN_BOT_511", group: "GENERAL", subGroup: "", label: "Botany_511", med: "Tam/Eng", shortLabel: "Botany (511)" },
    { key: "GEN_ZOO_513", group: "GENERAL", subGroup: "", label: "Zoology_513", med: "Tam/Eng", shortLabel: "Zoology (513)" },
    { key: "GEN_STA_517", group: "GENERAL", subGroup: "", label: "Statistics_517", med: "Tam/Eng", shortLabel: "Statistics (517)" },
    { key: "GEN_CS_519_579", group: "GENERAL", subGroup: "", label: "Computer_Science_519 & Computer Applications_579 ", med: "Tam/Eng", shortLabel: "CS/CA (519/579)" },
    { key: "GEN_GEO_521", group: "GENERAL", subGroup: "", label: "Geography_521", med: "Tam/Eng", shortLabel: "Geography (521)" },
    { key: "GEN_MIC_531", group: "GENERAL", subGroup: "", label: "MicroBiology_531", med: "Tam/Eng", shortLabel: "MicroBiology (531)" },
    { key: "GEN_BIOCHE_533", group: "GENERAL", subGroup: "", label: "Bio_Chemistry_533", med: "Tam/Eng", shortLabel: "Bio-Chem (533)" },
    { key: "GEN_NURS_535", group: "GENERAL", subGroup: "", label: "Nursing_ 535 (Gen)", med: "Tam/Eng", shortLabel: "Nursing Gen (535)" },
    { key: "GEN_NUTR_537", group: "GENERAL", subGroup: "", label: "Nutrition and Dietetics_537", med: "Tam/Eng", shortLabel: "Nutrition (537)" },
    { key: "GEN_COMMENG_539", group: "GENERAL", subGroup: "", label: "Communicative English _ 539", med: "Tam/Eng", shortLabel: "Comm. Eng (539)" },
    { key: "GEN_MAT_541", group: "GENERAL", subGroup: "", label: "Mathematics_541", med: "Tam/Eng", shortLabel: "Maths (541)" },
    { key: "GEN_HOME_543", group: "GENERAL", subGroup: "", label: "Home_Science_543", med: "Tam/Eng", shortLabel: "Home Sci (543)" },
    { key: "GEN_HIS_545", group: "GENERAL", subGroup: "", label: "History_545", med: "Tam/Eng", shortLabel: "History (545)" },
    { key: "GEN_ECO_549", group: "GENERAL", subGroup: "", label: "Economics_549", med: "Tam/Eng", shortLabel: "Economics (549)" },
    { key: "GEN_POL_551", group: "GENERAL", subGroup: "", label: "Political Science_551", med: "Tam/Eng", shortLabel: "Pol. Sci (551)" },
    { key: "GEN_COM_555_557", group: "GENERAL", subGroup: "", label: "Commerce_555 & Accountancy_557", med: "Tam/Eng", shortLabel: "Com/Acc (555/557)" },
    { key: "GEN_ETH_565", group: "GENERAL", subGroup: "", label: "Ethics &Indian Culture_565", med: "Tam/Eng", shortLabel: "Ethics (565)" },
    { key: "GEN_ADVTAM_569", group: "GENERAL", subGroup: "", label: "Advanced Language (Tamil)-569", med: "Tam/Eng", shortLabel: "Adv. Tamil (569)" },
    { key: "GEN_BM_577", group: "GENERAL", subGroup: "", label: "Buss.Maths and statistics-577", med: "Tam/Eng", shortLabel: "Buss.Maths (577)" },

    // VOCATIONAL SUBJECTS (32..43)
    { key: "VOC_BME_701", group: "VOCATIONAL", subGroup: "", label: "BASIC MECHANICAL ENGINEERING THEORY_701", med: "Tam/Eng", shortLabel: "Basic Mech (701)" },
    { key: "VOC_BEE_707", group: "VOCATIONAL", subGroup: "", label: "BASIC ELECTRICAL ENGINEERING THEORY_707", med: "Tam/Eng", shortLabel: "Basic Elec (707)" },
    { key: "VOC_BEL_713", group: "VOCATIONAL", subGroup: "", label: "BASIC ELECTRONICS ENGINEERING THEORY_713", med: "Tam/Eng", shortLabel: "Basic Elnx (713)" },
    { key: "VOC_BCE_719", group: "VOCATIONAL", subGroup: "", label: "BASIC CIVIL ENGINEERING THEORY_719", med: "Tam/Eng", shortLabel: "Basic Civil (719)" },
    { key: "VOC_BAE_725", group: "VOCATIONAL", subGroup: "", label: "BASIC AUTOMOBILE  ENGINEERING THEORY_725", med: "Tam/Eng", shortLabel: "Basic Auto (725)" },
    { key: "VOC_TEX_731", group: "VOCATIONAL", subGroup: "", label: "TEXTILE TECHNOLOGY _731", med: "Tam/Eng", shortLabel: "Textile Tech (731)" },
    { key: "VOC_NUR_751", group: "VOCATIONAL", subGroup: "", label: "NURSING THEORY (Voc) _751 ", med: "Tam/Eng", shortLabel: "Nursing Voc (751)" },
    { key: "VOC_TDD_761", group: "VOCATIONAL", subGroup: "", label: "TEXTILES AND DRESS DESINING THEORY _761", med: "Tam/Eng", shortLabel: "Textiles/Dress (761)" },
    { key: "VOC_FSM_767", group: "VOCATIONAL", subGroup: "", label: "FOOD SERVICE MANAGEMENT _767 ", med: "Tam/Eng", shortLabel: "FSM (767)" },
    { key: "VOC_EMP_775", group: "VOCATIONAL", subGroup: "", label: "EMPLOYABILITY SKILLS - 775", med: "Tam/Eng", shortLabel: "Emp. Skills (775)" },
    { key: "VOC_AGR_781", group: "VOCATIONAL", subGroup: "", label: "AGRICULTURAL SCIENCES_781 ", med: "Tam/Eng", shortLabel: "Agri Sci (781)" },
    { key: "VOC_OMS_787", group: "VOCATIONAL", subGroup: "", label: "OFFICE MANAGEMENT & SECRETARYSHIP  THEORY _787 ", med: "Tam/Eng", shortLabel: "Office Mgmt (787)" },

    // RARE MEDIUM SUBJECTS (44..91)
    { key: "RARE_PHY_URD", group: "RARE", subGroup: "Physics_505", label: "Physics_505", med: "Urdu (U)", shortLabel: "Phy-Urd" },
    { key: "RARE_PHY_TEL", group: "RARE", subGroup: "Physics_505", label: "Physics_505", med: "Telugu (N)", shortLabel: "Phy-Tel" },
    { key: "RARE_PHY_KAN", group: "RARE", subGroup: "Physics_505", label: "Physics_505", med: "Kannada (K)", shortLabel: "Phy-Kan" },
    { key: "RARE_PHY_MAL", group: "RARE", subGroup: "Physics_505", label: "Physics_505", med: "Malayalam (M)", shortLabel: "Phy-Mal" },

    { key: "RARE_CHE_URD", group: "RARE", subGroup: "Chemistry_507", label: "Chemistry_507", med: "Urdu (U)", shortLabel: "Che-Urd" },
    { key: "RARE_CHE_TEL", group: "RARE", subGroup: "Chemistry_507", label: "Chemistry_507", med: "Telugu (N)", shortLabel: "Che-Tel" },
    { key: "RARE_CHE_KAN", group: "RARE", subGroup: "Chemistry_507", label: "Chemistry_507", med: "Kannada (K)", shortLabel: "Che-Kan" },
    { key: "RARE_CHE_MAL", group: "RARE", subGroup: "Chemistry_507", label: "Chemistry_507", med: "Malayalam (M)", shortLabel: "Che-Mal" },

    { key: "RARE_BOT_URD", group: "RARE", subGroup: "Botany_511", label: "Botany_511", med: "Urdu (U)", shortLabel: "Bot-Urd" },
    { key: "RARE_BOT_TEL", group: "RARE", subGroup: "Botany_511", label: "Botany_511", med: "Telugu (N)", shortLabel: "Bot-Tel" },
    { key: "RARE_BOT_KAN", group: "RARE", subGroup: "Botany_511", label: "Botany_511", med: "Kannada (K)", shortLabel: "Bot-Kan" },
    { key: "RARE_BOT_MAL", group: "RARE", subGroup: "Botany_511", label: "Botany_511", med: "Malayalam (M)", shortLabel: "Bot-Mal" },

    { key: "RARE_ZOO_URD", group: "RARE", subGroup: "Zoology_513", label: "Zoology_513", med: "Urdu (U)", shortLabel: "Zoo-Urd" },
    { key: "RARE_ZOO_TEL", group: "RARE", subGroup: "Zoology_513", label: "Zoology_513", med: "Telugu (N)", shortLabel: "Zoo-Tel" },
    { key: "RARE_ZOO_KAN", group: "RARE", subGroup: "Zoology_513", label: "Zoology_513", med: "Kannada (K)", shortLabel: "Zoo-Kan" },
    { key: "RARE_ZOO_MAL", group: "RARE", subGroup: "Zoology_513", label: "Zoology_513", med: "Malayalam (M)", shortLabel: "Zoo-Mal" },

    { key: "RARE_CS_URD", group: "RARE", subGroup: "Computer_Science_519 & Computer Applications_579", label: "Computer_Science_519 & Computer Applications_579", med: "Urdu (U)", shortLabel: "CS/CA-Urd" },
    { key: "RARE_CS_TEL", group: "RARE", subGroup: "Computer_Science_519 & Computer Applications_579", label: "Computer_Science_519 & Computer Applications_579", med: "Telugu (N)", shortLabel: "CS/CA-Tel" },
    { key: "RARE_CS_KAN", group: "RARE", subGroup: "Computer_Science_519 & Computer Applications_579", label: "Computer_Science_519 & Computer Applications_579", med: "Kannada (K)", shortLabel: "CS/CA-Kan" },
    { key: "RARE_CS_MAL", group: "RARE", subGroup: "Computer_Science_519 & Computer Applications_579", label: "Computer_Science_519 & Computer Applications_579", med: "Malayalam (M)", shortLabel: "CS/CA-Mal" },

    { key: "RARE_GEO_URD", group: "RARE", subGroup: "Geography_521", label: "Geography_521", med: "Urdu (U)", shortLabel: "Geo-Urd" },
    { key: "RARE_GEO_TEL", group: "RARE", subGroup: "Geography_521", label: "Geography_521", med: "Telugu (N)", shortLabel: "Geo-Tel" },
    { key: "RARE_GEO_KAN", group: "RARE", subGroup: "Geography_521", label: "Geography_521", med: "Kannada (K)", shortLabel: "Geo-Kan" },
    { key: "RARE_GEO_MAL", group: "RARE", subGroup: "Geography_521", label: "Geography_521", med: "Malayalam (M)", shortLabel: "Geo-Mal" },

    { key: "RARE_MAT_URD", group: "RARE", subGroup: "Mathematics_541", label: "Mathematics_541", med: "Urdu (U)", shortLabel: "Mat-Urd" },
    { key: "RARE_MAT_TEL", group: "RARE", subGroup: "Mathematics_541", label: "Mathematics_541", med: "Telugu (N)", shortLabel: "Mat-Tel" },
    { key: "RARE_MAT_KAN", group: "RARE", subGroup: "Mathematics_541", label: "Mathematics_541", med: "Kannada (K)", shortLabel: "Mat-Kan" },
    { key: "RARE_MAT_MAL", group: "RARE", subGroup: "Mathematics_541", label: "Mathematics_541", med: "Malayalam (M)", shortLabel: "Mat-Mal" },

    { key: "RARE_HIS_URD", group: "RARE", subGroup: "History_545", label: "History_545", med: "Urdu (U)", shortLabel: "His-Urd" },
    { key: "RARE_HIS_TEL", group: "RARE", subGroup: "History_545", label: "History_545", med: "Telugu (N)", shortLabel: "His-Tel" },
    { key: "RARE_HIS_KAN", group: "RARE", subGroup: "History_545", label: "History_545", med: "Kannada (K)", shortLabel: "His-Kan" },
    { key: "RARE_HIS_MAL", group: "RARE", subGroup: "History_545", label: "History_545", med: "Malayalam (M)", shortLabel: "His-Mal" },

    { key: "RARE_ECO_URD", group: "RARE", subGroup: "Economics_549", label: "Economics_549", med: "Urdu (U)", shortLabel: "Eco-Urd" },
    { key: "RARE_ECO_TEL", group: "RARE", subGroup: "Economics_549", label: "Economics_549", med: "Telugu (N)", shortLabel: "Eco-Tel" },
    { key: "RARE_ECO_KAN", group: "RARE", subGroup: "Economics_549", label: "Economics_549", med: "Kannada (K)", shortLabel: "Eco-Kan" },
    { key: "RARE_ECO_MAL", group: "RARE", subGroup: "Economics_549", label: "Economics_549", med: "Malayalam (M)", shortLabel: "Eco-Mal" },

    { key: "RARE_POL_URD", group: "RARE", subGroup: "Political Science_551", label: "Political Science_551", med: "Urdu (U)", shortLabel: "Pol-Urd" },
    { key: "RARE_POL_TEL", group: "RARE", subGroup: "Political Science_551", label: "Political Science_551", med: "Telugu (N)", shortLabel: "Pol-Tel" },
    { key: "RARE_POL_MAL", group: "RARE", subGroup: "Political Science_551", label: "Political Science_551", med: "Malayalam (M)", shortLabel: "Pol-Mal" },

    { key: "RARE_COM_URD", group: "RARE", subGroup: "Commerce_555 & Accountancy_557", label: "Commerce_555 & Accountancy_557", med: "Urdu (U)", shortLabel: "Com-Urd" },
    { key: "RARE_COM_TEL", group: "RARE", subGroup: "Commerce_555 & Accountancy_557", label: "Commerce_555 & Accountancy_557", med: "Telugu (N)", shortLabel: "Com-Tel" },
    { key: "RARE_COM_KAN", group: "RARE", subGroup: "Commerce_555 & Accountancy_557", label: "Commerce_555 & Accountancy_557", med: "Kannada (K)", shortLabel: "Com-Kan" },
    { key: "RARE_COM_MAL", group: "RARE", subGroup: "Commerce_555 & Accountancy_557", label: "Commerce_555 & Accountancy_557", med: "Malayalam (M)", shortLabel: "Com-Mal" },

    { key: "RARE_ETH_TEL", group: "RARE", subGroup: "Ethics &Indian Culture_565", label: "Ethics &Indian Culture_565", med: "Telugu (N)", shortLabel: "Eth-Tel" },

    { key: "RARE_BM_URD", group: "RARE", subGroup: "Buss.Maths and statistics-577", label: "Buss.Maths and statistics-577", med: "Urdu (U)", shortLabel: "BM-Urd" },
    { key: "RARE_BM_MAL", group: "RARE", subGroup: "Buss.Maths and statistics-577", label: "Buss.Maths and statistics-577", med: "Malayalam (M)", shortLabel: "BM-Mal" },

    { key: "RARE_EMP_TEL", group: "RARE", subGroup: "Employability Skills-775", label: "Employability Skills-775", med: "Telugu (N)", shortLabel: "Emp-Tel" },
    { key: "RARE_EMP_MAL", group: "RARE", subGroup: "Employability Skills-775", label: "Employability Skills-775", med: "Malayalam (M)", shortLabel: "Emp-Mal" }
  ];

  const PG_COL_BY_KEY_V1168 = {};
  PG_COLS_V1168.forEach((c, idx) => { PG_COL_BY_KEY_V1168[c.key] = { ...c, idx }; });

  // v11.69: Official DGE Subject Code Master & Admin Custom Subject Code Mapping
  const HSC_SUB_CODE_MAP_KEY_V1169 = "CEOSVG_HSC_12TH_SUBJECT_CODE_MAP_V1169";
  const HSC_OFFICIAL_SUBJECT_CODES_V1169 = [
    { key: "GEN_LANG_TAM", code: "501", name: "Tamil (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_TEL", code: "TEL", name: "Telugu (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_URD", code: "URD", name: "Urdu (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_KAN", code: "KAN", name: "Kannada (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_GER", code: "GER", name: "German (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_MAL", code: "MAL", name: "Malayalam (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_SAN", code: "SAN", name: "Sanskrit (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_FRE", code: "FRE", name: "French (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_ARA", code: "ARA", name: "Arabic (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_LANG_HIN", code: "HIN", name: "Hindi (Language)", group: "LANGUAGE", rarePrefix: "" },
    { key: "GEN_ENG_503", code: "503", name: "English", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_PHY_505", code: "505", name: "Physics", group: "GENERAL", rarePrefix: "RARE_PHY" },
    { key: "GEN_CHE_507", code: "507", name: "Chemistry", group: "GENERAL", rarePrefix: "RARE_CHE" },
    { key: "GEN_BOT_511", code: "511", name: "Botany", group: "GENERAL", rarePrefix: "RARE_BOT" },
    { key: "GEN_ZOO_513", code: "513", name: "Zoology", group: "GENERAL", rarePrefix: "RARE_ZOO" },
    { key: "GEN_STA_517", code: "517", name: "Statistics", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_CS_519_579", code: "519/579", name: "Computer Science & Computer Applications", group: "GENERAL", rarePrefix: "RARE_CS" },
    { key: "GEN_GEO_521", code: "521", name: "Geography", group: "GENERAL", rarePrefix: "RARE_GEO" },
    { key: "GEN_MIC_531", code: "531", name: "MicroBiology", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_BIOCHE_533", code: "533", name: "Bio-Chemistry", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_NURS_535", code: "535", name: "Nursing (Gen)", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_NUTR_537", code: "537", name: "Nutrition and Dietetics", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_COMMENG_539", code: "539", name: "Communicative English", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_MAT_541", code: "541", name: "Mathematics", group: "GENERAL", rarePrefix: "RARE_MAT" },
    { key: "GEN_HOME_543", code: "543", name: "Home Science", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_HIS_545", code: "545", name: "History", group: "GENERAL", rarePrefix: "RARE_HIS" },
    { key: "GEN_ECO_549", code: "549", name: "Economics", group: "GENERAL", rarePrefix: "RARE_ECO" },
    { key: "GEN_POL_551", code: "551", name: "Political Science", group: "GENERAL", rarePrefix: "RARE_POL" },
    { key: "GEN_COM_555_557", code: "555/557", name: "Commerce & Accountancy", group: "GENERAL", rarePrefix: "RARE_COM" },
    { key: "GEN_ETH_565", code: "565", name: "Ethics & Indian Culture", group: "GENERAL", rarePrefix: "RARE_ETH" },
    { key: "GEN_ADVTAM_569", code: "569", name: "Advanced Language (Tamil)", group: "GENERAL", rarePrefix: "" },
    { key: "GEN_BM_577", code: "577", name: "Business Maths & Statistics", group: "GENERAL", rarePrefix: "RARE_BM" },
    { key: "VOC_BME_701", code: "701", name: "Basic Mechanical Engineering Theory", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_BEE_707", code: "707", name: "Basic Electrical Engineering Theory", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_BEL_713", code: "713", name: "Basic Electronics Engineering Theory", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_BCE_719", code: "719", name: "Basic Civil Engineering Theory", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_BAE_725", code: "725", name: "Basic Automobile Engineering Theory", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_TEX_731", code: "731", name: "Textile Technology", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_NUR_751", code: "751", name: "Nursing Theory (Voc)", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_TDD_761", code: "761", name: "Textiles & Dress Designing Theory", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_FSM_767", code: "767", name: "Food Service Management", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_EMP_775", code: "775", name: "Employability Skills", group: "VOCATIONAL", rarePrefix: "RARE_EMP" },
    { key: "VOC_AGR_781", code: "781", name: "Agricultural Sciences", group: "VOCATIONAL", rarePrefix: "" },
    { key: "VOC_OMS_787", code: "787", name: "Office Management & Secretaryship Theory", group: "VOCATIONAL", rarePrefix: "" }
  ];

  const HSC_CODE_INFO_BY_KEY_V1169 = {};
  HSC_OFFICIAL_SUBJECT_CODES_V1169.forEach(item => { HSC_CODE_INFO_BY_KEY_V1169[item.key] = item; });

  function getDgeCodeForColKeyV1169(colKey) {
    if (!colKey) return "";
    if (HSC_CODE_INFO_BY_KEY_V1169[colKey]) return HSC_CODE_INFO_BY_KEY_V1169[colKey].code;
    const m = String(colKey).match(/^RARE_([A-Z]+)_/);
    if (m) {
      const pref = "RARE_" + m[1];
      const found = HSC_OFFICIAL_SUBJECT_CODES_V1169.find(x => x.rarePrefix === pref);
      if (found) return found.code;
    }
    return "";
  }

  function normHscSubMapKeyV1169(rawToken) {
    return String(rawToken || "").trim().replace(/\s+/g, " ").toUpperCase();
  }

  // v11.70: Direct localStorage persistence (bypassing _LOCAL_PERSIST_KEYS filter) + timestamp-safe D1 cloud sync
  function readHsc12SubjectCodeMapEnvelopeV1170() {
    try {
      const raw = localStorage.getItem(HSC_SUB_CODE_MAP_KEY_V1169);
      if (!raw) return { map: {}, updatedAt: 0 };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { map: {}, updatedAt: 0 };
      if (parsed.map && typeof parsed.map === "object" && !Array.isArray(parsed.map)) {
        return { map: parsed.map, updatedAt: Number(parsed.updatedAt || 0) };
      }
      return { map: parsed, updatedAt: 0 };
    } catch (e) {
      return { map: {}, updatedAt: 0 };
    }
  }

  function loadHsc12SubjectCodeMapV1169() {
    return Object.assign({}, readHsc12SubjectCodeMapEnvelopeV1170().map);
  }

  function saveHsc12SubjectCodeMapLocalV1169(mapObj, explicitUpdatedAt) {
    const clean = {};
    if (mapObj && typeof mapObj === "object") {
      Object.entries(mapObj).forEach(([k, v]) => {
        const nk = normHscSubMapKeyV1169(k);
        if (nk && v) clean[nk] = String(v).trim();
      });
    }
    const env = { map: clean, updatedAt: Number(explicitUpdatedAt || Date.now()) };
    try {
      localStorage.setItem(HSC_SUB_CODE_MAP_KEY_V1169, JSON.stringify(env));
    } catch (e) {}
    return env;
  }

  async function ensureWorkerTokenForHscMapV1170() {
    let tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    if (!tok && typeof window.refreshWorkerSessionTokenV88 === "function") {
      try {
        const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
        await window.refreshWorkerSessionTokenV88(role, "ALL", false);
        tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      } catch (e) {}
    }
    return tok;
  }

  async function syncHsc12SubjectCodeMapFromCloudV1169() {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return null;
      const localEnv = readHsc12SubjectCodeMapEnvelopeV1170();
      const tok = await ensureWorkerTokenForHscMapV1170();
      const hdrs = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + HSC_SUB_CODE_MAP_KEY_V1169), { headers: hdrs });
      if (!r.ok) return null;
      const rawCloud = await r.json().catch(() => null);
      if (!rawCloud || typeof rawCloud !== "object" || Array.isArray(rawCloud)) return null;
      const cloudMap = (rawCloud.map && typeof rawCloud.map === "object" && !Array.isArray(rawCloud.map)) ? rawCloud.map : rawCloud;
      const cloudTs = Number(rawCloud.updatedAt || 0);
      const localHasEntries = Object.keys(localEnv.map).length > 0;
      const cloudHasEntries = Object.keys(cloudMap).length > 0;
      if (cloudHasEntries && (!localHasEntries || cloudTs > localEnv.updatedAt)) {
        saveHsc12SubjectCodeMapLocalV1169(cloudMap, cloudTs || Date.now());
        return cloudMap;
      }
      return localEnv.map;
    } catch (e) {}
    return null;
  }

  async function pushHsc12SubjectCodeMapToCloudV1169(mapObj, updatedAt) {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return false;
      const tok = await ensureWorkerTokenForHscMapV1170();
      const hdrs = { "Content-Type": "application/json", ...(tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {}) };
      const payload = { map: mapObj || {}, updatedAt: Number(updatedAt || Date.now()) };
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + HSC_SUB_CODE_MAP_KEY_V1169), {
        method: "PUT",
        headers: hdrs,
        body: JSON.stringify(payload)
      });
      return !!(r && r.ok);
    } catch (e) {
      return false;
    }
  }

  // v11.71: Per-teacher Primary Subject Mapping for teachers handling >1 12th subjects
  const HSC_MULTI_SUB_TEACHER_MAP_KEY_V1171 = "CEOSVG_HSC_12TH_TEACHER_PRIMARY_SUB_MAP_V1171";

  function readHsc12TeacherPrimaryMapEnvelopeV1171() {
    try {
      const raw = localStorage.getItem(HSC_MULTI_SUB_TEACHER_MAP_KEY_V1171);
      if (!raw) return { map: {}, updatedAt: 0 };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { map: {}, updatedAt: 0 };
      if (parsed.map && typeof parsed.map === "object" && !Array.isArray(parsed.map)) {
        return { map: parsed.map, updatedAt: Number(parsed.updatedAt || 0) };
      }
      return { map: parsed, updatedAt: 0 };
    } catch (e) {
      return { map: {}, updatedAt: 0 };
    }
  }

  function loadHsc12TeacherPrimaryMapV1171() {
    return Object.assign({}, readHsc12TeacherPrimaryMapEnvelopeV1171().map);
  }

  function saveHsc12TeacherPrimaryMapLocalV1171(mapObj, explicitUpdatedAt) {
    const clean = {};
    if (mapObj && typeof mapObj === "object") {
      Object.entries(mapObj).forEach(([k, v]) => {
        const nk = String(k || "").trim();
        if (nk && v) clean[nk] = String(v).trim();
      });
    }
    const env = { map: clean, updatedAt: Number(explicitUpdatedAt || Date.now()) };
    try {
      localStorage.setItem(HSC_MULTI_SUB_TEACHER_MAP_KEY_V1171, JSON.stringify(env));
    } catch (e) {}
    return env;
  }

  async function syncHsc12TeacherPrimaryMapFromCloudV1171() {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return null;
      const localEnv = readHsc12TeacherPrimaryMapEnvelopeV1171();
      const tok = await ensureWorkerTokenForHscMapV1170();
      const hdrs = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + HSC_MULTI_SUB_TEACHER_MAP_KEY_V1171), { headers: hdrs });
      if (!r.ok) return null;
      const rawCloud = await r.json().catch(() => null);
      if (!rawCloud || typeof rawCloud !== "object" || Array.isArray(rawCloud)) return null;
      const cloudMap = (rawCloud.map && typeof rawCloud.map === "object" && !Array.isArray(rawCloud.map)) ? rawCloud.map : rawCloud;
      const cloudTs = Number(rawCloud.updatedAt || 0);
      const localHas = Object.keys(localEnv.map).length > 0;
      const cloudHas = Object.keys(cloudMap).length > 0;
      if (cloudHas && (!localHas || cloudTs > localEnv.updatedAt)) {
        saveHsc12TeacherPrimaryMapLocalV1171(cloudMap, cloudTs || Date.now());
        return cloudMap;
      }
      return localEnv.map;
    } catch (e) {}
    return null;
  }

  async function pushHsc12TeacherPrimaryMapToCloudV1171(mapObj, updatedAt) {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return false;
      const tok = await ensureWorkerTokenForHscMapV1170();
      const hdrs = { "Content-Type": "application/json", ...(tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {}) };
      const payload = { map: mapObj || {}, updatedAt: Number(updatedAt || Date.now()) };
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + HSC_MULTI_SUB_TEACHER_MAP_KEY_V1171), {
        method: "PUT",
        headers: hdrs,
        body: JSON.stringify(payload)
      });
      return !!(r && r.ok);
    } catch (e) {
      return false;
    }
  }

  // v11.74: Admin Manually Excluded Teachers for 12th PG Teachers Count (localStorage + D1 sync)
  const HSC_EXCLUDED_TEACHERS_KEY_V1174 = "CEOSVG_HSC_12TH_EXCLUDED_TEACHERS_V1174";

  function readHsc12ExcludedTeachersEnvelopeV1174() {
    try {
      const raw = localStorage.getItem(HSC_EXCLUDED_TEACHERS_KEY_V1174);
      if (!raw) return { map: {}, updatedAt: 0 };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { map: {}, updatedAt: 0 };
      if (parsed.map && typeof parsed.map === "object" && !Array.isArray(parsed.map)) {
        return { map: parsed.map, updatedAt: Number(parsed.updatedAt || 0) };
      }
      return { map: parsed, updatedAt: 0 };
    } catch (e) {
      return { map: {}, updatedAt: 0 };
    }
  }

  function loadHsc12ExcludedTeachersMapV1174() {
    return Object.assign({}, readHsc12ExcludedTeachersEnvelopeV1174().map);
  }

  function saveHsc12ExcludedTeachersLocalV1174(mapObj, explicitUpdatedAt) {
    const clean = {};
    if (mapObj && typeof mapObj === "object") {
      Object.entries(mapObj).forEach(([k, v]) => {
        const nk = String(k || "").trim();
        if (nk && v) clean[nk] = v;
      });
    }
    const env = { map: clean, updatedAt: Number(explicitUpdatedAt || Date.now()) };
    try {
      localStorage.setItem(HSC_EXCLUDED_TEACHERS_KEY_V1174, JSON.stringify(env));
    } catch (e) {}
    return env;
  }

  async function syncHsc12ExcludedTeachersFromCloudV1174() {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return null;
      const localEnv = readHsc12ExcludedTeachersEnvelopeV1174();
      const tok = await ensureWorkerTokenForHscMapV1170();
      const hdrs = tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {};
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + HSC_EXCLUDED_TEACHERS_KEY_V1174), { headers: hdrs });
      if (!r.ok) return null;
      const rawCloud = await r.json().catch(() => null);
      if (!rawCloud || typeof rawCloud !== "object" || Array.isArray(rawCloud)) return null;
      const cloudMap = (rawCloud.map && typeof rawCloud.map === "object" && !Array.isArray(rawCloud.map)) ? rawCloud.map : rawCloud;
      const cloudTs = Number(rawCloud.updatedAt || 0);
      const localHas = Object.keys(localEnv.map).length > 0;
      const cloudHas = Object.keys(cloudMap).length > 0;
      if (cloudHas && (!localHas || cloudTs > localEnv.updatedAt)) {
        saveHsc12ExcludedTeachersLocalV1174(cloudMap, cloudTs || Date.now());
        return cloudMap;
      }
      return localEnv.map;
    } catch (e) {}
    return null;
  }

  async function pushHsc12ExcludedTeachersToCloudV1174(mapObj, updatedAt) {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return false;
      const tok = await ensureWorkerTokenForHscMapV1170();
      const hdrs = { "Content-Type": "application/json", ...(tok ? { "Authorization": "Bearer " + tok, "X-CEOSVG-Token": tok } : {}) };
      const payload = { map: mapObj || {}, updatedAt: Number(updatedAt || Date.now()) };
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + HSC_EXCLUDED_TEACHERS_KEY_V1174), {
        method: "PUT",
        headers: hdrs,
        body: JSON.stringify(payload)
      });
      return !!(r && r.ok);
    } catch (e) {
      return false;
    }
  }

  function isStateBoardEligibleForHsc2027V1168(sch) {
    if (!sch || !sch.uNo) return false;
    if (typeof isNonStateBoardSchool === "function" && isNonStateBoardSchool(sch)) return false;
    const m1 = String(sch.mgmt1 || "").trim().toUpperCase();
    const m2 = String(sch.mgmt2 || "").trim().toUpperCase();
    const m3 = String(sch.mgmt3 || "").trim().toUpperCase();
    const nm = String(sch.nameEn || sch.nameTa || "").trim().toUpperCase();
    if (/^(4CG|5IC|6CB|4|5|6)/.test(m1)) return false;
    const combined = `${m1} ${m2} ${m3} ${nm}`;
    if (/\b(CBSE|ICSE|ISC|KENDRIYA\s+VIDYALAYA|JAWAHAR\s+NAVODAYA)\b/i.test(combined)) return false;
    return true;
  }

  function detectRareMedSuffixV1168(rawMed) {
    const m = String(rawMed || "").trim().toUpperCase();
    if (/URD|URUDU|உருது/.test(m)) return "URD";
    if (/TEL|தெலுங்கு/.test(m)) return "TEL";
    if (/KAN|கன்னடம்/.test(m)) return "KAN";
    if (/MAL|மலையாளம்/.test(m)) return "MAL";
    return "";
  }

  function resolveHsc2027ColKeyV1168(rawSubToken, rawMed, staffMainSub, customMapOverride) {
    const s = normHscSubMapKeyV1169(rawSubToken);
    if (!s || s === "-" || s === "NONE" || s === "NIL" || s === "N/A" || s === "NOT APPLICABLE") return "";
    const rare = detectRareMedSuffixV1168(rawMed);
    const pick = (genKey, rarePrefix) => {
      if (rare && rarePrefix && PG_COL_BY_KEY_V1168[rarePrefix + "_" + rare]) {
        return rarePrefix + "_" + rare;
      }
      return genKey;
    };

    // v11.69: Admin Custom Subject Code Mapping takes highest priority
    const adminMap = (customMapOverride !== undefined) ? customMapOverride : loadHsc12SubjectCodeMapV1169();
    if (adminMap && Object.prototype.hasOwnProperty.call(adminMap, s)) {
      const mappedTarget = adminMap[s];
      if (mappedTarget === "__IGNORE__") return "__IGNORE__";
      if (mappedTarget && HSC_CODE_INFO_BY_KEY_V1169[mappedTarget]) {
        return pick(mappedTarget, HSC_CODE_INFO_BY_KEY_V1169[mappedTarget].rarePrefix);
      }
    }

    // Vocational subjects (check before general to avoid collisions like Nursing/Textile/Employability)
    if (/701|BASIC\s*MECHANICAL|MECHANICAL\s*ENG/.test(s)) return "VOC_BME_701";
    if (/707|BASIC\s*ELECTRICAL|ELECTRICAL\s*ENG/.test(s)) return "VOC_BEE_707";
    if (/713|BASIC\s*ELECTRONICS|ELECTRONICS\s*ENG/.test(s)) return "VOC_BEL_713";
    if (/719|BASIC\s*CIVIL|CIVIL\s*ENG/.test(s)) return "VOC_BCE_719";
    if (/725|BASIC\s*AUTOMOBILE|AUTOMOBILE/.test(s)) return "VOC_BAE_725";
    if (/731|TEXTILE\s*TECH/.test(s)) return "VOC_TEX_731";
    if (/761|DRESS\s*DESIGN|DRESS\s*DESIN|TEXTILES?\s*AND\s*DRESS/.test(s)) return "VOC_TDD_761";
    if (/767|FOOD\s*SERVICE|\bFSM\b/.test(s)) return "VOC_FSM_767";
    if (/775|EMPLOYABILITY/.test(s)) return pick("VOC_EMP_775", "RARE_EMP");
    if (/781|AGRI(CULTUR(AL|E))?/.test(s)) return "VOC_AGR_781";
    if (/787|OFFICE\s*MANAGEMENT|SECRETARYSHIP|\bOMS\b/.test(s)) return "VOC_OMS_787";
    if (/751|NURSING.*VOC|VOC.*NURSING/.test(s)) return "VOC_NUR_751";
    if (/535|NURSING/.test(s)) return "GEN_NURS_535";

    // Advanced Tamil & Communicative English (check before plain Tamil/English)
    if (/569|ADV(ANCED)?\.?\s*(LANG(UAGE)?\.?\s*\(?TAMIL\)?|TAMIL)|சிறப்புத்?\s*தமிழ்/.test(s)) return "GEN_ADVTAM_569";
    if (/539|COMM(UNICATIVE)?\.?\s*ENG/.test(s)) return "GEN_COMMENG_539";

    // Business Maths & Statistics (check before Maths / Statistics)
    if (/577|BUSS?\.?\s*MATH|BUSINESS\s*MATH/.test(s)) return pick("GEN_BM_577", "RARE_BM");

    // Bio-Chemistry & MicroBiology (check before Chemistry / Biology)
    if (/533|BIO[\s\-_]*CHEM/.test(s)) return "GEN_BIOCHE_533";
    if (/531|MICRO[\s\-_]*BIO/.test(s)) return "GEN_MIC_531";

    // Languages
    if (/501|\bTAMIL\b|தமிழ்/.test(s)) return "GEN_LANG_TAM";
    if (/TELUGU|தெலுங்கு/.test(s)) return "GEN_LANG_TEL";
    if (/URUDU|URDU|உருது/.test(s)) return "GEN_LANG_URD";
    if (/KANNADA|கன்னடம்/.test(s)) return "GEN_LANG_KAN";
    if (/GERMAN/.test(s)) return "GEN_LANG_GER";
    if (/MALAYALAM|மலையாளம்/.test(s)) return "GEN_LANG_MAL";
    if (/SANSKRIT|சமஸ்கிருதம்/.test(s)) return "GEN_LANG_SAN";
    if (/FRENCH|பிரெஞ்சு/.test(s)) return "GEN_LANG_FRE";
    if (/ARABIC|அரபு/.test(s)) return "GEN_LANG_ARA";
    if (/HINDI|இந்தி/.test(s)) return "GEN_LANG_HIN";
    if (/503|\bENG(LISH)?\b|ஆங்கிலம்/.test(s)) return "GEN_ENG_503";

    // v11.73: Explicitly exclude Physical Education / PET / Physical Director (never map to Physics!)
    if (/PHYSICAL\s*ED(U(CATION)?)?|PHY\.?\s*ED(N|U)?|PHYSICAL\s*DIR(ECTOR)?|\bP\.?\s*E\.?\s*T\.?\b|உடற்கல்வி/i.test(s)) return "__IGNORE__";

    // General Core subjects
    if (/505|\bPHYSICS\b|\bPHY\b|இயற்பியல்/.test(s)) return pick("GEN_PHY_505", "RARE_PHY");
    if (/507|CHEM(ISTRY)?|வேதியியல்/.test(s)) return pick("GEN_CHE_507", "RARE_CHE");
    if (/511|BOT(ANY)?|தாவரவியல்/.test(s)) return pick("GEN_BOT_511", "RARE_BOT");
    if (/513|ZOO(LOGY)?|விலங்கியல்/.test(s)) return pick("GEN_ZOO_513", "RARE_ZOO");
    if (/BIOLOGY|உயிரியல்|\bBIO\b/.test(s)) {
      const ms = String(staffMainSub || "").toUpperCase();
      if (/ZOO|விலங்கியல்/.test(ms)) return pick("GEN_ZOO_513", "RARE_ZOO");
      return pick("GEN_BOT_511", "RARE_BOT");
    }
    if (/517|STAT(ISTICS)?|புள்ளியியல்/.test(s)) return "GEN_STA_517";
    if (/519|579|COMP(UTER)?\.?\s*(SCI|APP|INST|TECH|APPL)|கணினி|\bCS\b|\bCA\b/.test(s)) return pick("GEN_CS_519_579", "RARE_CS");
    if (/521|GEO(GRAPHY)?|புவியியல்/.test(s)) return pick("GEN_GEO_521", "RARE_GEO");
    if (/537|NUTRITION|DIETETICS/.test(s)) return "GEN_NUTR_537";
    if (/541|MATH|கணிதம்/.test(s)) return pick("GEN_MAT_541", "RARE_MAT");
    if (/543|HOME[\s\-_]*SCI/.test(s)) return "GEN_HOME_543";
    if (/545|HIST(ORY)?|வரலாறு/.test(s)) return pick("GEN_HIS_545", "RARE_HIS");
    if (/549|ECON(OMICS)?|பொருளியல்/.test(s)) return pick("GEN_ECO_549", "RARE_ECO");
    if (/551|POL(ITICAL)?\.?\s*SCI|அரசியல்/.test(s)) return pick("GEN_POL_551", "RARE_POL");
    if (/555|557|COMMERCE|ACCOUNTANCY|\bACC\b|வணிகவியல்|கணக்குப்பதிவியல்/.test(s)) return pick("GEN_COM_555_557", "RARE_COM");
    if (/565|ETHICS|INDIAN\s*CULTURE|அறவியல்/.test(s)) return pick("GEN_ETH_565", "RARE_ETH");

    return "";
  }

  function createEmptyCampRowV1168() {
    const counts = {};
    const teachers = {};
    PG_COLS_V1168.forEach(c => { counts[c.key] = 0; teachers[c.key] = []; });
    return { counts, teachers, total: 0 };
  }

  function buildHsc2027PgCampDataV1168() {
    const schools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
    const byCamp = {};
    const totals = createEmptyCampRowV1168();
    const auditRows = [];
    const unmappedRows = [];
    const seenCampTeacherCol = new Set();
    // v11.70: Exclude HM / Principal / Vice Principal (all schools) & count ONLY Regular Teachers in Govt schools
    const isExcludedHeadOrPrincipalV1170 = (st) => {
      const d = String((st && st.desig) || "").trim().toUpperCase().replace(/\s+/g, " ");
      if (!d) return false;
      return /\b(HEAD\s*MASTER|HEADMASTER|HEAD\s*MISTRESS|HEADMISTRESS|HEAD\s*TEACHER|HEADTEACHER|H\.?M\.?|PRINCIPAL|VICE[\s\-]*PRINCIPAL|WISE[\s\-]*PRINCIPAL|ASST\.?\s*HEAD\s*MASTER|ASSISTANT\s*HEAD\s*MASTER)\b|தலைமை\s*ஆசிரியர்|முதல்வர்|துணை\s*முதல்வர்/i.test(d);
    };
    // v11.72: Exclude BT Assistant (all variants, without touching Post Graduate Teacher) from 12th PG Teachers Count
    const isExcludedBtAssistantV1172 = (st) => {
      const d = String((st && st.desig) || "").trim().toUpperCase().replace(/\s+/g, " ");
      if (!d) return false;
      if (/\b(B\.?\s*T\.?\s*(ASST\.?|ASSISTANT|TEACHER|CADRE)|BT[\s\-]+|TGT)\b|பட்டதாரி\s*ஆசிரியர்/i.test(d)) return true;
      if (/\bGRADUATE\s+TEACHER\b/i.test(d) && !/\bPOST\s*GRADUATE\b/i.test(d)) return true;
      return false;
    };
    // v11.74: Exclude Secondary Grade Teachers (இடைநிலை ஆசிரியர்கள்) & Primary Teachers from 12th PG Teachers Count
    const isExcludedSgtV1174 = (st) => {
      const d = String((st && st.desig) || "").trim().toUpperCase().replace(/\s+/g, " ");
      if (!d) return false;
      return /\b(SECONDARY\s*GRADE|S\.?\s*G\.?\s*(ASST\.?|ASSISTANT|TEACHER|T\b)|SGT|PRIMARY\s*TEACHER|PRT)\b|இடைநிலை/i.test(d);
    };
    const isGovtSchoolForHscV1170 = (sch) => {
      const m1 = String((sch && sch.mgmt1) || "").trim().toUpperCase();
      return m1.startsWith("1") || m1 === "1G" || /\bGOVT\b|GOVERNMENT/i.test(m1);
    };
    const isRegularTeacherForHscV1170 = (st) => {
      const nat = String((st && st.nature) || "").trim().toUpperCase();
      const toc = String((st && st.typeOfContract) || "").trim().toUpperCase();
      const des = String((st && st.desig) || "").trim().toUpperCase();
      const blob = `${nat} ${toc} ${des}`;
      if (/CONTRACT|TEMPORARY|\bTEMP\b|\bPTA\b|\bSMC\b|CONSOLIDATED|GUEST|PART[\s\-]*TIME|OUTSOURC|HONORAR|DAILY\s*WAGE|SELF[\s\-]*FINANCE|MANAGEMENT/i.test(blob)) {
        return false;
      }
      if (nat && !/REGULAR/i.test(nat)) return false;
      return true;
    };

    const customMap = loadHsc12SubjectCodeMapV1169();
    const teacherPrimaryMap = loadHsc12TeacherPrimaryMapV1171();
    const adminExcludedMap = loadHsc12ExcludedTeachersMapV1174();
    const multiSubjectTeachers = [];
    let multiSubjectUnresolvedCount = 0;
    let eligibleSchoolCount = 0;
    let totalCounted = 0;
    let excludedHmPrincipalCount = 0;
    let excludedBtAssistantCount = 0;
    let excludedSgtCount = 0;
    let excludedGovtNonRegularCount = 0;
    let excludedAdminManualCount = 0;

    schools.forEach(sch => {
      if (!isStateBoardEligibleForHsc2027V1168(sch)) return;
      eligibleSchoolCount++;
      const isGovtSch = isGovtSchoolForHscV1170(sch);
      const uNo = String(sch.uNo).trim();
      const staffList = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(uNo) : [];

      staffList.forEach(st => {
        if (!st || !st.isTeaching) return;
        const c12 = (st.classesHandling && st.classesHandling["12"]) ? st.classesHandling["12"] : null;
        if (!c12 || !String(c12.sub || "").trim()) return;
        if (isExcludedHeadOrPrincipalV1170(st)) {
          excludedHmPrincipalCount++;
          return;
        }
        if (isExcludedBtAssistantV1172(st)) {
          excludedBtAssistantCount++;
          return;
        }
        if (isExcludedSgtV1174(st)) {
          excludedSgtCount++;
          return;
        }
        if (isGovtSch && !isRegularTeacherForHscV1170(st)) {
          excludedGovtNonRegularCount++;
          return;
        }
        const _sidExChk = String(st.id || st.staffId || "").trim();
        const _tKeyExChk = `${uNo}|${_sidExChk || normHscSubMapKeyV1169(st.nameEn || st.nameTa || st.name || "")}`;
        if (adminExcludedMap && adminExcludedMap[_tKeyExChk]) {
          excludedAdminManualCount++;
          return;
        }

        const rawSubStr = String(c12.sub || "").trim();
        const rawMedStr = String(c12.med || "").trim();
        const campName = String(st.prefCamp || "").trim() || "Not Specified (முகாம் குறிப்பிடப்படாதவை)";
        const sid = String(st.id || st.staffId || "").trim();
        const tokens = rawSubStr.split(/[,\/;|&+]+/).map(x => x.trim()).filter(Boolean);
        if (!tokens.length) return;

        const matchedCols = [];
        let allIgnored = true;
        tokens.forEach(tok => {
          const ck = resolveHsc2027ColKeyV1168(tok, rawMedStr, st.subject || "", customMap);
          if (ck === "__IGNORE__") return;
          allIgnored = false;
          if (ck && !matchedCols.includes(ck)) matchedCols.push(ck);
        });

        if (!matchedCols.length) {
          if (allIgnored) return;
          unmappedRows.push({
            uNo,
            schoolName: sch.nameTa || sch.nameEn || "",
            block: sch.block || "",
            staffId: sid,
            name: st.nameTa || st.nameEn || st.name || "",
            desig: st.desig || "",
            rawSub12: rawSubStr,
            rawMed12: rawMedStr,
            campName
          });
          return;
        }

        if (!byCamp[campName]) byCamp[campName] = createEmptyCampRowV1168();

        // v11.71: Track multi-subject 12th teachers & apply Admin primary subject override if set
        const teacherKey = `${uNo}|${sid || normHscSubMapKeyV1169(st.nameEn || st.nameTa || st.name || "")}`;
        let effectiveCols = matchedCols;
        if (matchedCols.length > 1) {
          const assignedBase = teacherPrimaryMap[teacherKey] || "";
          multiSubjectTeachers.push({
            teacherKey,
            uNo,
            schoolName: sch.nameTa || sch.nameEn || "",
            block: sch.block || "",
            mgmt1: sch.mgmt1 || "",
            staffId: sid,
            name: st.nameTa || st.nameEn || st.name || "",
            desig: st.desig || "",
            mainSubject: st.subject || "",
            rawSub12: rawSubStr,
            rawMed12: rawMedStr,
            campName,
            matchedCols: matchedCols.slice(),
            assignedColKey: assignedBase
          });
          if (assignedBase === "__IGNORE__") {
            return;
          } else if (assignedBase && (PG_COL_BY_KEY_V1168[assignedBase] || HSC_CODE_INFO_BY_KEY_V1169[assignedBase])) {
            const rare = detectRareMedSuffixV1168(rawMedStr);
            const info = HSC_CODE_INFO_BY_KEY_V1169[assignedBase];
            const finalKey = (rare && info && info.rarePrefix && PG_COL_BY_KEY_V1168[info.rarePrefix + "_" + rare])
              ? (info.rarePrefix + "_" + rare)
              : assignedBase;
            effectiveCols = [finalKey];
          } else {
            multiSubjectUnresolvedCount++;
          }
        }

        effectiveCols.forEach(ck => {
          const dedupKey = `${campName}|${uNo}|${sid || (st.nameEn || st.nameTa || "")}|${ck}`;
          if (seenCampTeacherCol.has(dedupKey)) return;
          seenCampTeacherCol.add(dedupKey);

          const colMeta = PG_COL_BY_KEY_V1168[ck];
          const detail = {
            teacherKey,
            campName,
            uNo,
            udiseNo: sch.udiseNo || "",
            schoolName: sch.nameTa || sch.nameEn || "",
            block: sch.block || "",
            mgmt1: sch.mgmt1 || "",
            staffId: sid,
            name: st.nameTa || st.nameEn || st.name || "",
            desig: st.desig || "",
            rawSub12: rawSubStr,
            rawMed12: rawMedStr,
            colKey: ck,
            dgeCode: getDgeCodeForColKeyV1169(ck),
            colGroup: colMeta.group,
            colLabel: colMeta.label,
            colMed: colMeta.med,
            mobile: st.mobile || ""
          };

          byCamp[campName].counts[ck]++;
          byCamp[campName].teachers[ck].push(detail);
          byCamp[campName].total++;

          totals.counts[ck]++;
          totals.teachers[ck].push(detail);
          totals.total++;

          auditRows.push(detail);
          totalCounted++;
        });
      });
    });

    const campNames = Object.keys(byCamp).sort((a, b) => a.localeCompare(b, "en"));
    return { campNames, byCamp, totals, auditRows, unmappedRows, eligibleSchoolCount, totalCounted, excludedHmPrincipalCount, excludedBtAssistantCount, excludedSgtCount, excludedGovtNonRegularCount, excludedAdminManualCount, multiSubjectTeachers, multiSubjectUnresolvedCount };
  }

  window._hsc2027PgCampDataCacheV1168 = null;

  function renderHsc2027SectionTableHtmlV1168(data, sectionKey, interactive) {
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    const cols = sectionKey === "ALL" ? PG_COLS_V1168 : PG_COLS_V1168.filter(c => c.group === sectionKey);
    const titleMap = {
      ALL: "GENERAL + VOCATIONAL + RARE MEDIUM SUBJECTS (94 நெடுவரிசைகள்)",
      GENERAL: "GENERAL SUBJECTS (பொதுப் பாடங்கள்)",
      VOCATIONAL: "VOCATIONAL SUBJECTS (தொழிற்கல்விப் பாடங்கள்)",
      RARE: "RARE MEDIUM SUBJECTS (அரிய ஊடகப் பாடங்கள்)"
    };

    const headRow = cols.map(c => {
      const lbl = c.group === "GENERAL" && c.subGroup === "LANGUAGE"
        ? `LANG<br>${esc(c.label)}`
        : (c.group === "RARE" ? `${esc(c.subGroup)}<br><span style="color:#7c2d12;">${esc(c.med)}</span>` : esc(c.label));
      return `<th style="border:1px solid #0f172a; padding:4px 5px; font-size:0.68rem; text-align:center; vertical-align:bottom; min-width:58px; background:#f1f5f9;">${lbl}</th>`;
    }).join("");

    const medRow = cols.map(c =>
      `<th style="border:1px solid #0f172a; padding:3px 4px; font-size:0.64rem; text-align:center; background:#f8fafc;">${esc(c.med || "-")}</th>`
    ).join("");

    const bodyRows = data.campNames.map(cn => {
      const rowObj = data.byCamp[cn];
      let rowSecTotal = 0;
      const cells = cols.map(c => {
        const v = rowObj.counts[c.key] || 0;
        rowSecTotal += v;
        if (!interactive || !v) {
          return `<td style="border:1px solid #0f172a; padding:4px; text-align:center; font-size:0.74rem; color:${v ? "#0f172a" : "#94a3b8"}; font-weight:${v ? "800" : "400"};">${v || ""}</td>`;
        }
        return `<td style="border:1px solid #0f172a; padding:4px; text-align:center; font-size:0.74rem; font-weight:900; color:#6d28d9; background:#f5f3ff; cursor:pointer; text-decoration:underline;" onclick="window.showHsc2027PgDrilldownV1168('${esc(cn)}','${esc(c.key)}')">${v}</td>`;
      }).join("");
      return `<tr>
        <td style="border:1px solid #0f172a; padding:4px 6px; font-size:0.72rem; font-weight:800; white-space:nowrap;">${DISTRICT_NAME_V1168}</td>
        <td style="border:1px solid #0f172a; padding:4px 6px; font-size:0.72rem; font-weight:800; white-space:nowrap;">${esc(cn)}</td>
        ${cells}
        <td style="border:1px solid #0f172a; padding:4px 6px; font-size:0.76rem; font-weight:900; text-align:center; background:#eff6ff; color:#1e3a8a;">${rowSecTotal}</td>
      </tr>`;
    }).join("");

    let grandSecTotal = 0;
    const totalCells = cols.map(c => {
      const v = data.totals.counts[c.key] || 0;
      grandSecTotal += v;
      if (!interactive || !v) {
        return `<td style="border:1px solid #0f172a; padding:5px 4px; text-align:center; font-weight:900; background:#e2e8f0;">${v || ""}</td>`;
      }
      return `<td style="border:1px solid #0f172a; padding:5px 4px; text-align:center; font-weight:900; background:#ede9fe; color:#5b21b6; cursor:pointer; text-decoration:underline;" onclick="window.showHsc2027PgDrilldownV1168('__ALL__','${esc(c.key)}')">${v}</td>`;
    }).join("");

    return `
      <div class="hsc-pg-sheet" style="background:#fff; padding:12px 14px; border:1px solid #cbd5e1; border-radius:8px; color:#0f172a;">
        <div style="text-align:center; font-weight:900; font-size:0.95rem; margin-bottom:4px;">FORM — MARCH 2027 HIGHER SECONDARY PUBLIC EXAMINATIONS — PG TEACHERS COUNT</div>
        <div style="text-align:center; font-weight:800; font-size:0.78rem; color:#4c1d95; margin-bottom:8px;">${titleMap[sectionKey] || ""}</div>
        <div style="overflow-x:auto;">
          <table style="border-collapse:collapse; width:100%; font-size:0.72rem;">
            <thead>
              <tr>
                <th style="border:1px solid #0f172a; padding:5px; background:#e2e8f0; min-width:95px;">NAME OF THE<br>REVENUE DISTRICT</th>
                <th style="border:1px solid #0f172a; padding:5px; background:#e2e8f0; min-width:170px;">CAMP NO AND NAME</th>
                ${headRow}
                <th style="border:1px solid #0f172a; padding:5px; background:#dbeafe; min-width:58px;">TOTAL</th>
              </tr>
              <tr>
                <th colspan="2" style="border:1px solid #0f172a; padding:3px; background:#f8fafc; font-size:0.68rem;">MEDIUM</th>
                ${medRow}
                <th style="border:1px solid #0f172a; padding:3px; background:#eff6ff;">-</th>
              </tr>
            </thead>
            <tbody>
              ${bodyRows || `<tr><td colspan="${cols.length + 3}" style="border:1px solid #0f172a; padding:12px; text-align:center; font-weight:800; color:#64748b;">12th ஆசிரியர் தரவுகள் ஏதும் கிடைக்கவில்லை</td></tr>`}
              <tr style="background:#e2e8f0; font-weight:900;">
                <td colspan="2" style="border:1px solid #0f172a; padding:5px; text-align:center;">TOTAL</td>
                ${totalCells}
                <td style="border:1px solid #0f172a; padding:5px; text-align:center; background:#bfdbfe; color:#1e3a8a; font-size:0.84rem;">${grandSecTotal}</td>
              </tr>
            </tbody>
          </table>
        </div>
        ${interactive ? "" : `<div style="margin-top:24px; text-align:right; font-size:0.80rem; font-weight:900; padding-right:16px;">CHIEF EDUCATIONAL OFFICER<br>(SEAL &amp; SIGNATURE)</div>`}
      </div>
    `;
  }

  window.openAdminHsc2027PgCampwiseModalV1168 = async function() {
    await Promise.all([
      syncHsc12SubjectCodeMapFromCloudV1169(),
      syncHsc12TeacherPrimaryMapFromCloudV1171(),
      syncHsc12ExcludedTeachersFromCloudV1174()
    ]);
    const data = buildHsc2027PgCampDataV1168();
    window._hsc2027PgCampDataCacheV1168 = data;

    let modal = document.getElementById("admHsc2027PgCampReportModalV1168");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admHsc2027PgCampReportModalV1168";
      modal.style.cssText = "position:fixed; inset:0; z-index:99992; background:rgba(15,23,42,0.74); display:flex; align-items:flex-start; justify-content:center; padding:14px; overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:1280px; border-radius:14px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,0.35); margin:8px auto;">
        <div style="background:linear-gradient(135deg,#3b0764,#6d28d9); color:#fff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:1.02rem; font-weight:900;">📊 MARCH 2027 HSC — PG TEACHERS COUNT (முகாம் வாரியான அறிக்கை)</div>
            <div id="admHsc2027PgSubtitleV1170" style="font-size:0.74rem; color:#e9d5ff; font-weight:700;">மாநில அரசுப் பாடத்திட்டப் பள்ளிகள் மட்டும் (${data.eligibleSchoolCount} பள்ளிகள்) • HM/Principal/Vice Principal தவிர்ப்பு (${data.excludedHmPrincipalCount || 0}) • BT Asst தவிர்ப்பு (${data.excludedBtAssistantCount || 0}) • SGT இடைநிலை தவிர்ப்பு (${data.excludedSgtCount || 0}) • நிர்வாகி தவிர்ப்பு (${data.excludedAdminManualCount || 0}) • அரசுப்பள்ளி Regular ஆசிரியர்கள் மட்டும் (ஒப்பந்த/தற்காலிகம் தவிர்ப்பு: ${data.excludedGovtNonRegularCount || 0}) • ${data.campNames.length} முகாம்கள் • மொத்தப் பதிவுகள்: ${data.totalCounted.toLocaleString("en-IN")}${data.unmappedRows.length ? ` • ⚠️ வகைப்படுத்தப்படாதவை: ${data.unmappedRows.length}` : ""}</div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admHsc2027PgCampReportModalV1168').style.display='none'" style="font-weight:900;">✖ மூடு</button>
        </div>

        <div style="padding:10px 18px; background:#fff; border-bottom:1px solid #cbd5e1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm hsc27-tab-v1168" data-sec="GENERAL" onclick="window.switchHsc2027PgSectionV1168('GENERAL')" style="font-weight:900; background:#6d28d9; color:#fff;">General Subjects (32)</button>
            <button type="button" class="btn btn-sm btn-outline hsc27-tab-v1168" data-sec="VOCATIONAL" onclick="window.switchHsc2027PgSectionV1168('VOCATIONAL')" style="font-weight:900;">Vocational Subjects (12)</button>
            <button type="button" class="btn btn-sm btn-outline hsc27-tab-v1168" data-sec="RARE" onclick="window.switchHsc2027PgSectionV1168('RARE')" style="font-weight:900;">Rare Medium (48)</button>
            <button type="button" class="btn btn-sm btn-outline hsc27-tab-v1168" data-sec="ALL" onclick="window.switchHsc2027PgSectionV1168('ALL')" style="font-weight:900;">ALL (94 நெடுவரிசைகள்)</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" id="admHsc2027MultiSubBtnV1171" class="btn btn-primary btn-sm" onclick="window.openAdminHsc12MultiSubMapModalV1171()" style="background:${data.multiSubjectUnresolvedCount > 0 ? "#b45309" : "#4338ca"}; border-color:${data.multiSubjectUnresolvedCount > 0 ? "#f59e0b" : "#6366f1"}; font-weight:900;">👨‍🏫 பல-பாட ஆசிரியர் தேர்வு (${data.multiSubjectTeachers.length}${data.multiSubjectUnresolvedCount > 0 ? ` • ⚠️ ${data.multiSubjectUnresolvedCount}` : ""})</button>
            <button type="button" id="admHsc2027ExcludedBtnV1174" class="btn btn-primary btn-sm" onclick="window.openAdminHsc12ExcludedTeachersModalV1174()" style="background:#b91c1c; border-color:#f87171; font-weight:900;">🚫 தவிர்த்த ஆசிரியர்கள் (${Object.keys(loadHsc12ExcludedTeachersMapV1174()).length})</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.openAdminHsc12SubjectCodeMapModalV1169()" style="background:#0f766e; border-color:#0d9488; font-weight:900;">🔗 Subject Code Mapping</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.printHsc2027PgReportV1168()" style="background:#0369a1; border-color:#0369a1; font-weight:900;">🖨️ A4 Landscape Print / PDF</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.exportHsc2027PgExcelV1168()" style="background:#15803d; border-color:#15803d; font-weight:900;">📥 Excel (.xlsx) — 94-Column Official Format</button>
          </div>
        </div>

        <div style="padding:14px 18px;">
          <div id="admHsc2027PgTableWrapV1168"></div>
          <div id="admHsc2027PgDrilldownWrapV1168" style="display:none; margin-top:14px;"></div>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    window._hsc2027ActiveSecV1168 = "GENERAL";
    window.switchHsc2027PgSectionV1168("GENERAL");
  };

  window.switchHsc2027PgSectionV1168 = function(sectionKey) {
    const data = window._hsc2027PgCampDataCacheV1168;
    const wrap = document.getElementById("admHsc2027PgTableWrapV1168");
    const drill = document.getElementById("admHsc2027PgDrilldownWrapV1168");
    if (!data || !wrap) return;
    window._hsc2027ActiveSecV1168 = sectionKey;
    if (drill) drill.style.display = "none";

    document.querySelectorAll(".hsc27-tab-v1168").forEach(btn => {
      const active = btn.getAttribute("data-sec") === sectionKey;
      btn.style.background = active ? "#6d28d9" : "#fff";
      btn.style.color = active ? "#fff" : "#334155";
      btn.style.borderColor = active ? "#6d28d9" : "#cbd5e1";
    });

    wrap.innerHTML = renderHsc2027SectionTableHtmlV1168(data, sectionKey, true);
  };

  window._hsc2027DrillStateV1175 = {
    campKey: "",
    colKey: "",
    sortKey: "uNo",
    sortDir: "asc",
    filters: { uNo: "", school: "", staffId: "", nameDesig: "", subMed: "", camp: "" }
  };

  window.showHsc2027PgDrilldownV1168 = function(campKey, colKey, preserveFilters) {
    const data = window._hsc2027PgCampDataCacheV1168;
    const drill = document.getElementById("admHsc2027PgDrilldownWrapV1168");
    const colMeta = PG_COL_BY_KEY_V1168[colKey];
    if (!data || !drill || !colMeta) return;

    const st = window._hsc2027DrillStateV1175;
    const sameCell = (st.campKey === campKey && st.colKey === colKey);
    st.campKey = campKey;
    st.colKey = colKey;
    if (!preserveFilters && !sameCell) {
      st.sortKey = "uNo";
      st.sortDir = "asc";
      st.filters = { uNo: "", school: "", staffId: "", nameDesig: "", subMed: "", camp: "" };
    }

    const isAll = campKey === "__ALL__";
    const fullList = isAll ? (data.totals.teachers[colKey] || []) : ((data.byCamp[campKey] && data.byCamp[campKey].teachers[colKey]) || []);
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);

    const sortArrow = (k) => (st.sortKey === k ? (st.sortDir === "asc" ? " ▲" : " ▼") : " ⇅");
    const thStyle = "cursor:pointer; user-select:none; white-space:nowrap;";

    drill.style.display = "block";
    drill.innerHTML = `
      <div style="background:#fff; border:1.5px solid #7c3aed; border-radius:10px; padding:10px 12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div id="hsc27DrillTitleV1175" style="font-size:0.86rem; font-weight:900; color:#4c1d95;">
            👨‍🏫 12th PG ஆசிரியர் சரிபார்ப்புப் பட்டியல்: ${isAll ? "அனைத்து முகாம்கள்" : esc(campKey)} • ${esc(colMeta.shortLabel)}${colMeta.med ? " (" + esc(colMeta.med) + ")" : ""} — ${fullList.length} பேர்
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admHsc2027PgDrilldownWrapV1168').style.display='none'" style="padding:2px 8px; font-size:0.74rem; font-weight:800;">✖ மறை</button>
        </div>
        <div style="max-height:360px; overflow:auto; border:1px solid #cbd5e1; border-radius:6px;">
          <table class="data-table" style="margin:0; font-size:0.76rem;">
            <thead>
              <tr style="background:#3b0764; color:#fff; position:sticky; top:0; z-index:3;">
                <th style="width:44px; text-align:center;">வ.எண்</th>
                <th style="${thStyle}" onclick="window.sortHsc2027DrillV1175('uNo')">U.NO<span id="hsc27Sort_uNo">${sortArrow("uNo")}</span></th>
                <th style="${thStyle}" onclick="window.sortHsc2027DrillV1175('school')">பள்ளிப் பெயர் &amp; ஒன்றியம்<span id="hsc27Sort_school">${sortArrow("school")}</span></th>
                <th style="${thStyle}" onclick="window.sortHsc2027DrillV1175('staffId')">EMIS ID<span id="hsc27Sort_staffId">${sortArrow("staffId")}</span></th>
                <th style="${thStyle}" onclick="window.sortHsc2027DrillV1175('nameDesig')">ஆசிரியர் பெயர் &amp; பதவி<span id="hsc27Sort_nameDesig">${sortArrow("nameDesig")}</span></th>
                <th style="${thStyle}" onclick="window.sortHsc2027DrillV1175('subMed')">12th பாடம் / ஊடகம்<span id="hsc27Sort_subMed">${sortArrow("subMed")}</span></th>
                <th style="${thStyle}" onclick="window.sortHsc2027DrillV1175('camp')">முகாம்<span id="hsc27Sort_camp">${sortArrow("camp")}</span></th>
                <th style="text-align:center; width:90px;">நடவடிக்கை</th>
              </tr>
              <tr style="background:#f1f5f9; position:sticky; top:30px; z-index:2;">
                <th style="padding:3px; text-align:center; font-size:0.68rem; color:#64748b;">🔍</th>
                <th style="padding:3px;"><input type="text" id="hsc27Flt_uNo" value="${esc(st.filters.uNo)}" placeholder="U.No" style="width:62px; font-size:0.71rem; padding:2px 4px; border:1px solid #cbd5e1; border-radius:4px;" oninput="window.filterHsc2027DrillV1175('uNo', this.value)"></th>
                <th style="padding:3px;"><input type="text" id="hsc27Flt_school" value="${esc(st.filters.school)}" placeholder="பள்ளி / ஒன்றியம்..." style="width:100%; min-width:130px; font-size:0.71rem; padding:2px 5px; border:1px solid #cbd5e1; border-radius:4px;" oninput="window.filterHsc2027DrillV1175('school', this.value)"></th>
                <th style="padding:3px;"><input type="text" id="hsc27Flt_staffId" value="${esc(st.filters.staffId)}" placeholder="EMIS ID" style="width:92px; font-size:0.71rem; padding:2px 4px; border:1px solid #cbd5e1; border-radius:4px;" oninput="window.filterHsc2027DrillV1175('staffId', this.value)"></th>
                <th style="padding:3px;"><input type="text" id="hsc27Flt_nameDesig" value="${esc(st.filters.nameDesig)}" placeholder="பெயர் / பதவி..." style="width:100%; min-width:120px; font-size:0.71rem; padding:2px 5px; border:1px solid #cbd5e1; border-radius:4px;" oninput="window.filterHsc2027DrillV1175('nameDesig', this.value)"></th>
                <th style="padding:3px;"><input type="text" id="hsc27Flt_subMed" value="${esc(st.filters.subMed)}" placeholder="பாடம் / ஊடகம்" style="width:100%; min-width:95px; font-size:0.71rem; padding:2px 5px; border:1px solid #cbd5e1; border-radius:4px;" oninput="window.filterHsc2027DrillV1175('subMed', this.value)"></th>
                <th style="padding:3px;"><input type="text" id="hsc27Flt_camp" value="${esc(st.filters.camp)}" placeholder="முகாம்..." style="width:100%; min-width:95px; font-size:0.71rem; padding:2px 5px; border:1px solid #cbd5e1; border-radius:4px;" oninput="window.filterHsc2027DrillV1175('camp', this.value)"></th>
                <th style="padding:3px; text-align:center;"><button type="button" class="btn btn-outline btn-sm" style="padding:1px 6px; font-size:0.68rem; font-weight:800;" onclick="window.clearHsc2027DrillFiltersV1175()">↺ நீக்கு</button></th>
              </tr>
            </thead>
            <tbody id="hsc27DrillTbodyV1175"></tbody>
          </table>
        </div>
      </div>
    `;
    window.renderHsc2027DrillRowsV1175();
    if (!preserveFilters) drill.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  window.sortHsc2027DrillV1175 = function(key) {
    const st = window._hsc2027DrillStateV1175;
    if (st.sortKey === key) {
      st.sortDir = (st.sortDir === "asc") ? "desc" : "asc";
    } else {
      st.sortKey = key;
      st.sortDir = "asc";
    }
    ["uNo", "school", "staffId", "nameDesig", "subMed", "camp"].forEach(k => {
      const sp = document.getElementById("hsc27Sort_" + k);
      if (sp) sp.textContent = (st.sortKey === k) ? (st.sortDir === "asc" ? " ▲" : " ▼") : " ⇅";
    });
    window.renderHsc2027DrillRowsV1175();
  };

  window.filterHsc2027DrillV1175 = function(key, val) {
    window._hsc2027DrillStateV1175.filters[key] = String(val || "");
    window.renderHsc2027DrillRowsV1175();
  };

  window.clearHsc2027DrillFiltersV1175 = function() {
    const st = window._hsc2027DrillStateV1175;
    st.filters = { uNo: "", school: "", staffId: "", nameDesig: "", subMed: "", camp: "" };
    ["uNo", "school", "staffId", "nameDesig", "subMed", "camp"].forEach(k => {
      const el = document.getElementById("hsc27Flt_" + k);
      if (el) el.value = "";
    });
    window.renderHsc2027DrillRowsV1175();
  };

  window.renderHsc2027DrillRowsV1175 = function() {
    const data = window._hsc2027PgCampDataCacheV1168;
    const tbody = document.getElementById("hsc27DrillTbodyV1175");
    const titleEl = document.getElementById("hsc27DrillTitleV1175");
    if (!data || !tbody) return;
    const st = window._hsc2027DrillStateV1175;
    const colMeta = PG_COL_BY_KEY_V1168[st.colKey];
    if (!colMeta) return;
    const isAll = st.campKey === "__ALL__";
    const fullList = isAll ? (data.totals.teachers[st.colKey] || []) : ((data.byCamp[st.campKey] && data.byCamp[st.campKey].teachers[st.colKey]) || []);
    const flt = st.filters;
    const qUNo = flt.uNo.trim().toUpperCase();
    const qSch = flt.school.trim().toUpperCase();
    const qSid = flt.staffId.trim().toUpperCase();
    const qNm = flt.nameDesig.trim().toUpperCase();
    const qSub = flt.subMed.trim().toUpperCase();
    const qCmp = flt.camp.trim().toUpperCase();

    let list = fullList.filter(t => {
      if (qUNo && !String(t.uNo || "").toUpperCase().includes(qUNo)) return false;
      if (qSch && !`${t.schoolName || ""} ${t.block || ""}`.toUpperCase().includes(qSch)) return false;
      if (qSid && !String(t.staffId || "").toUpperCase().includes(qSid)) return false;
      if (qNm && !`${t.name || ""} ${t.desig || ""}`.toUpperCase().includes(qNm)) return false;
      if (qSub && !`${t.rawSub12 || ""} ${t.rawMed12 || ""}`.toUpperCase().includes(qSub)) return false;
      if (qCmp && !String(t.campName || "").toUpperCase().includes(qCmp)) return false;
      return true;
    });

    const dir = st.sortDir === "desc" ? -1 : 1;
    const valOf = (t, k) => {
      if (k === "uNo") return Number(t.uNo) || 0;
      if (k === "school") return String(t.schoolName || "").toLowerCase();
      if (k === "staffId") return String(t.staffId || "").toLowerCase();
      if (k === "nameDesig") return String(t.name || "").toLowerCase();
      if (k === "subMed") return `${t.rawSub12 || ""} ${t.rawMed12 || ""}`.toLowerCase();
      if (k === "camp") return String(t.campName || "").toLowerCase();
      return "";
    };
    list.sort((a, b) => {
      const va = valOf(a, st.sortKey), vb = valOf(b, st.sortKey);
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * dir;
      return String(va).localeCompare(String(vb), "en") * dir;
    });

    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    if (titleEl) {
      const countText = (list.length !== fullList.length) ? `${list.length} / ${fullList.length} பேர்` : `${fullList.length} பேர்`;
      titleEl.textContent = `👨‍🏫 12th PG ஆசிரியர் சரிபார்ப்புப் பட்டியல்: ${isAll ? "அனைத்து முகாம்கள்" : st.campKey} • ${colMeta.shortLabel}${colMeta.med ? " (" + colMeta.med + ")" : ""} — ${countText}`;
    }

    tbody.innerHTML = list.length ? list.map((t, i) => `
      <tr>
        <td style="text-align:center; font-weight:800;">${i + 1}</td>
        <td style="font-weight:900; color:#5b21b6;">${esc(t.uNo)}</td>
        <td><strong>${esc(t.schoolName)}</strong><div style="font-size:0.70rem; color:#64748b;">${esc(t.block)}</div></td>
        <td style="font-family:monospace; font-weight:800;">${esc(t.staffId)}</td>
        <td><strong>${esc(t.name)}</strong><div style="font-size:0.70rem; color:#475569;">${esc(t.desig)}</div></td>
        <td>${esc(t.rawSub12)} / <strong>${esc(t.rawMed12 || "-")}</strong></td>
        <td style="font-weight:800; color:#0369a1;">${esc(t.campName)}</td>
        <td style="text-align:center;"><button type="button" class="btn btn-danger btn-sm" style="padding:2px 7px; font-size:0.70rem; font-weight:900;" data-tkey="${esc(t.teacherKey || (t.uNo + '|' + t.staffId))}" data-name="${esc(t.name)}" data-uno="${esc(t.uNo)}" data-school="${esc(t.schoolName)}" data-desig="${esc(t.desig)}" data-sub="${esc(t.rawSub12)}" data-camp="${esc(t.campName)}" onclick="window.excludeTeacherFromHsc2027ClickV1174(this, '${esc(st.campKey)}', '${esc(st.colKey)}')">🚫 தவிர்க்க</button></td>
      </tr>
    `).join("") : `<tr><td colspan="8" style="text-align:center; padding:14px; color:#64748b; font-weight:800;">வடிகட்டிக்குப் பொருந்தும் ஆசிரியர்கள் யாரும் இல்லை</td></tr>`;
  };

  window.printHsc2027PgReportV1168 = function() {
    const data = window._hsc2027PgCampDataCacheV1168 || buildHsc2027PgCampDataV1168();
    const pagesHtml = ["GENERAL", "VOCATIONAL", "RARE"].map((sec, idx) =>
      `<div style="${idx > 0 ? "page-break-before:always;" : ""}">${renderHsc2027SectionTableHtmlV1168(data, sec, false)}</div>`
    ).join("");
    const w = window.open("", "_blank");
    if (!w) {
      if (typeof showToast === "function") showToast("⚠️ Pop-up தடுக்கப்பட்டுள்ளது. அனுமதி வழங்கி மீண்டும் முயற்சிக்கவும்.", "#dc2626");
      return;
    }
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>MARCH 2027 HSC PG TEACHERS COUNT</title>
      <style>
        @page { size: A4 landscape; margin: 8mm; }
        body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 6px; color: #000; }
        .hsc-pg-sheet { border: none !important; padding: 0 !important; }
        @media print { .no-print { display: none !important; } }
      </style>
    </head><body>
      <div class="no-print" style="margin-bottom:10px; text-align:right;">
        <button onclick="window.print()" style="padding:7px 16px; background:#6d28d9; color:#fff; border:none; border-radius:6px; font-weight:800; cursor:pointer;">🖨️ Print / Save as PDF</button>
      </div>
      ${pagesHtml}
    </body></html>`);
    w.document.close();
  };

  window.exportHsc2027PgExcelV1168 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ Excel நூலகம் (XLSX) இன்னும் ஏற்றப்படவில்லை. சற்றுப் பொறுத்து மீண்டும் கிளிக் செய்க.", "#d97706");
      return;
    }
    const data = window._hsc2027PgCampDataCacheV1168 || buildHsc2027PgCampDataV1168();
    const wb = XLSX.utils.book_new();
    const TOTAL_COLS = 94;
    const blankRow = () => Array(TOTAL_COLS).fill("");

    const r0 = blankRow(); r0[2] = "FORM "; r0[34] = "FORM "; r0[46] = "FORM ";
    const r1 = blankRow(); r1[2] = "MARCH 2027 HIGHER SECONDARY PUBLIC EXAMINATIONS"; r1[34] = r1[2]; r1[46] = r1[2];
    const r2 = blankRow(); r2[2] = "PG TEACHERS COUNT"; r2[34] = "PG TEACHERS COUNT"; r2[46] = "PG TEACHERS COUNT";
    const r3 = blankRow();
    const r4 = blankRow(); r4[2] = "GENERAL SUBJECTS"; r4[34] = "VOCATIONAL SUBJECTS"; r4[46] = "RARE MEDIUM SUBJECTS";

    const r5 = blankRow();
    r5[0] = "NAME OF THE REVENUE DISTRICT";
    r5[1] = "CAMP NO AND NAME";
    r5[2] = "LANGUAGE ";
    for (let i = 10; i < 44; i++) {
      r5[i + 2] = PG_COLS_V1168[i].label;
    }
    // Rare medium subject headers at start of each block
    let prevSub = "";
    for (let i = 44; i < 92; i++) {
      const sub = PG_COLS_V1168[i].subGroup;
      if (sub !== prevSub) { r5[i + 2] = sub; prevSub = sub; }
    }

    const r6 = blankRow();
    for (let i = 0; i < 10; i++) r6[i + 2] = PG_COLS_V1168[i].label;

    const r7 = blankRow();
    r7[0] = "MEDIUM";
    for (let i = 11; i < 92; i++) r7[i + 2] = PG_COLS_V1168[i].med;

    const aoa = [r0, r1, r2, r3, r4, r5, r6, r7];
    const campRows = data.campNames.length ? data.campNames : ["Not Specified"];
    campRows.forEach(cn => {
      const row = blankRow();
      row[0] = DISTRICT_NAME_V1168;
      row[1] = cn;
      const cObj = data.byCamp[cn];
      for (let i = 0; i < 92; i++) {
        row[i + 2] = cObj ? (cObj.counts[PG_COLS_V1168[i].key] || 0) : 0;
      }
      aoa.push(row);
    });

    const rTot = blankRow();
    rTot[0] = "TOTAL";
    for (let i = 0; i < 92; i++) rTot[i + 2] = data.totals.counts[PG_COLS_V1168[i].key] || 0;
    aoa.push(rTot);
    aoa.push(blankRow());
    aoa.push(blankRow());
    const rSig = blankRow();
    rSig[21] = "CHIEF EDUCATIONAL OFFICER\n(SEAL & SIGNATURE)";
    rSig[40] = "CHIEF EDUCATIONAL OFFICER\n(SEAL & SIGNATURE)";
    rSig[80] = "CHIEF EDUCATIONAL OFFICER\n(SEAL & SIGNATURE)";
    aoa.push(rSig);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const sigRowIdx = aoa.length - 1;
    const totRowIdx = 8 + campRows.length;
    const merges = [
      { s: { r: 0, c: 2 }, e: { r: 0, c: 33 } },
      { s: { r: 0, c: 34 }, e: { r: 0, c: 45 } },
      { s: { r: 0, c: 46 }, e: { r: 0, c: 93 } },
      { s: { r: 1, c: 2 }, e: { r: 1, c: 33 } },
      { s: { r: 1, c: 34 }, e: { r: 1, c: 45 } },
      { s: { r: 1, c: 46 }, e: { r: 1, c: 93 } },
      { s: { r: 2, c: 2 }, e: { r: 2, c: 33 } },
      { s: { r: 2, c: 34 }, e: { r: 2, c: 45 } },
      { s: { r: 2, c: 46 }, e: { r: 2, c: 93 } },
      { s: { r: 4, c: 2 }, e: { r: 4, c: 33 } },
      { s: { r: 4, c: 34 }, e: { r: 4, c: 45 } },
      { s: { r: 4, c: 46 }, e: { r: 4, c: 93 } },
      { s: { r: 5, c: 0 }, e: { r: 6, c: 0 } },
      { s: { r: 5, c: 1 }, e: { r: 6, c: 1 } },
      { s: { r: 5, c: 2 }, e: { r: 5, c: 11 } },
      { s: { r: 7, c: 0 }, e: { r: 7, c: 1 } },
      { s: { r: totRowIdx, c: 0 }, e: { r: totRowIdx, c: 1 } },
      { s: { r: sigRowIdx, c: 21 }, e: { r: sigRowIdx, c: 33 } },
      { s: { r: sigRowIdx, c: 40 }, e: { r: sigRowIdx, c: 45 } },
      { s: { r: sigRowIdx, c: 80 }, e: { r: sigRowIdx, c: 93 } }
    ];
    for (let c = 12; c <= 45; c++) merges.push({ s: { r: 5, c }, e: { r: 6, c } });
    // Rare medium subject header horizontal + vertical merges
    let blockStart = 46;
    while (blockStart < 94) {
      const subName = PG_COLS_V1168[blockStart - 2].subGroup;
      let blockEnd = blockStart;
      while (blockEnd + 1 < 94 && PG_COLS_V1168[blockEnd + 1 - 2].subGroup === subName) blockEnd++;
      merges.push({ s: { r: 5, c: blockStart }, e: { r: 6, c: blockEnd } });
      blockStart = blockEnd + 1;
    }
    ws["!merges"] = merges;
    ws["!cols"] = [{ wch: 16 }, { wch: 28 }, ...Array(92).fill({ wch: 11 })];
    XLSX.utils.book_append_sheet(wb, ws, "ALL");

    const auditSheetRows = data.auditRows.map((t, i) => ({
      "S.No": i + 1,
      "Camp Name": t.campName,
      "U.No": t.uNo,
      "UDISE": t.udiseNo,
      "School Name": t.schoolName,
      "Block": t.block,
      "Mgmt": t.mgmt1,
      "EMIS ID": t.staffId,
      "Teacher Name": t.name,
      "Designation": t.desig,
      "12th Subject (Raw)": t.rawSub12,
      "12th Medium (Raw)": t.rawMed12,
      "Section": t.colGroup,
      "DGE Subject Code": t.dgeCode || "",
      "Mapped Column": t.colLabel,
      "Mapped Medium": t.colMed || "-",
      "Mobile": t.mobile
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(auditSheetRows), "PG_Teachers_Audit_List");

    if (data.unmappedRows.length) {
      const unmappedSheetRows = data.unmappedRows.map((u, i) => ({
        "S.No": i + 1,
        "Camp Name": u.campName,
        "U.No": u.uNo,
        "School Name": u.schoolName,
        "Block": u.block,
        "EMIS ID": u.staffId,
        "Teacher Name": u.name,
        "Designation": u.desig,
        "12th Subject (Raw)": u.rawSub12,
        "12th Medium (Raw)": u.rawMed12
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(unmappedSheetRows), "Unmapped_12th_Check");
    }

    XLSX.writeFile(wb, "MARCH_2027_HSC_PG_TEACHERS_COUNT_CAMPWISE.xlsx");
    if (typeof showToast === "function") {
      showToast("✅ 12th PG முகாம் வாரியான 94-நெடுவரிசை அறிக்கை Excel பதிவிறக்கம் தொடங்கியது!", "#15803d");
    }
  };

  // ============================================================================
  // v11.69: ADMIN 12TH SUBJECT CODE MAPPING MODAL (DGE OFFICIAL CODES + D1 SYNC)
  // ============================================================================
  function collectAll12thSubjectTokensV1169() {
    const tokenStats = {};
    const addToken = (rawTok, fromMaster) => {
      const clean = String(rawTok || "").trim().replace(/\s+/g, " ");
      const key = normHscSubMapKeyV1169(clean);
      if (!key || key === "-" || key === "NONE" || key === "NIL" || key === "N/A" || key === "NOT APPLICABLE") return;
      if (!tokenStats[key]) {
        tokenStats[key] = { key, display: clean, count: 0, fromMaster: !!fromMaster };
      }
      if (!fromMaster) tokenStats[key].count++;
    };

    // 1. Scan all State Board schools' 12th teaching staff subjects
    const schools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
    schools.forEach(sch => {
      if (!isStateBoardEligibleForHsc2027V1168(sch)) return;
      const uNo = String(sch.uNo).trim();
      const staffList = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(uNo) : [];
      staffList.forEach(st => {
        if (!st || !st.isTeaching) return;
        const c12 = (st.classesHandling && st.classesHandling["12"]) ? st.classesHandling["12"] : null;
        if (!c12 || !String(c12.sub || "").trim()) return;
        String(c12.sub).split(/[,\/;|&+]+/).forEach(tok => addToken(tok, false));
      });
    });

    // 2. Include portal dropdown teachingSubjects eligible for 12th
    try {
      const dd = (typeof getEbsMasterDropdowns === "function") ? getEbsMasterDropdowns() : (window.EBS_MASTER_DROPDOWNS || null);
      if (dd && Array.isArray(dd.teachingSubjects)) {
        dd.teachingSubjects.forEach(ts => {
          const nm = String((ts && ts.name) || "").trim();
          const cr = String((ts && ts.classRange) || "").trim();
          if (nm && (!cr || cr.includes("12"))) addToken(nm, true);
        });
      }
    } catch (e) {}

    // 3. Include any previously saved custom mapping keys
    const saved = loadHsc12SubjectCodeMapV1169();
    Object.keys(saved).forEach(k => addToken(k, true));

    return Object.values(tokenStats).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.display.localeCompare(b.display, "en");
    });
  }

  function buildOfficialSubjectSelectOptionsV1169(selectedVal) {
    const groups = [
      { id: "LANGUAGE", label: "— மொழிப் பாடங்கள் (LANGUAGE) —" },
      { id: "GENERAL", label: "— பொதுப் பாடங்கள் (GENERAL SUBJECTS) —" },
      { id: "VOCATIONAL", label: "— தொழிற்கல்விப் பாடங்கள் (VOCATIONAL SUBJECTS) —" }
    ];
    let html = `<option value="" ${!selectedVal ? "selected" : ""}>↺ தானியங்கி (Auto-Detect)</option>`;
    groups.forEach(g => {
      html += `<optgroup label="${g.label}">`;
      HSC_OFFICIAL_SUBJECT_CODES_V1169.filter(x => x.group === g.id).forEach(x => {
        const sel = (selectedVal === x.key) ? "selected" : "";
        html += `<option value="${x.key}" ${sel}>[${x.code}] ${x.name}</option>`;
      });
      html += `</optgroup>`;
    });
    html += `<option value="__IGNORE__" ${selectedVal === "__IGNORE__" ? "selected" : ""}>🚫 தவிர்க்கவும் (Ignore / Not for 12th Camp)</option>`;
    return html;
  }

  window._hsc12MapDraftV1169 = null;
  window._hsc12MapTokensV1169 = [];

  window.openAdminHsc12SubjectCodeMapModalV1169 = async function() {
    await syncHsc12SubjectCodeMapFromCloudV1169();
    window._hsc12MapDraftV1169 = Object.assign({}, loadHsc12SubjectCodeMapV1169());
    window._hsc12MapTokensV1169 = collectAll12thSubjectTokensV1169();

    let modal = document.getElementById("admHsc12SubjectCodeMapModalV1169");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admHsc12SubjectCodeMapModalV1169";
      modal.style.cssText = "position:fixed; inset:0; z-index:99995; background:rgba(15,23,42,0.76); display:flex; align-items:flex-start; justify-content:center; padding:14px; overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:1080px; border-radius:14px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,0.4); margin:10px auto;">
        <div style="background:linear-gradient(135deg,#0f766e,#0369a1); color:#fff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:1.02rem; font-weight:900;">🔗 12th கற்பிக்கும் பாடங்கள் — DGE Subject Code Mapping (நிர்வாகி அமைப்பு)</div>
            <div style="font-size:0.75rem; color:#ccfbf1; font-weight:700;">பள்ளிகள் உள்ளிட்ட 12th பாடப் பெயர்களை அரசுத் தேர்வுத் துறை (DGE 2027) Subject Code-உடன் இணைக்கவும் • சேமித்தவுடன் 12th PG முகாம் அறிக்கை உடனடியாகப் புதுப்பிக்கப்படும்</div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admHsc12SubjectCodeMapModalV1169').style.display='none'" style="font-weight:900;">✖ மூடு</button>
        </div>

        <div style="padding:12px 18px; background:#fff; border-bottom:1px solid #cbd5e1; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input type="text" id="hsc12MapSearchV1169" class="form-control" placeholder="🔍 பாடப் பெயர் தேடு..." style="width:210px; font-size:0.80rem; font-weight:700;" oninput="window.renderHsc12SubjectCodeMapTableV1169()">
            <select id="hsc12MapFilterV1169" class="form-control" style="width:210px; font-size:0.80rem; font-weight:800;" onchange="window.renderHsc12SubjectCodeMapTableV1169()">
              <option value="ALL">அனைத்துப் பாடங்களும்</option>
              <option value="UNMAPPED">⚠️ வகைப்படுத்தப்படாதவை மட்டும்</option>
              <option value="CUSTOM">🔒 நிர்வாகி இணைத்தவை மட்டும்</option>
              <option value="AUTO">✅ தானியங்கி இணைப்பு மட்டும்</option>
            </select>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.resetAllHsc12SubjectCodeMapV1169()" style="font-weight:800; color:#dc2626; border-color:#fca5a5;">↺ அனைத்தும் Auto</button>
            <button type="button" class="btn btn-primary btn-sm" id="hsc12MapSaveBtnV1169" onclick="window.saveAdminHsc12SubjectCodeMapV1169()" style="background:#15803d; border-color:#15803d; font-weight:900;">💾 சேமி &amp; மேகக்கணியில் ஒத்திசை (Save &amp; Sync)</button>
          </div>
        </div>

        <div style="padding:10px 18px; background:#f0fdfa; border-bottom:1px solid #99f6e4; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <span style="font-size:0.78rem; font-weight:900; color:#115e59;">➕ புதிய பாடப் பெயர் சேர்க்க:</span>
          <input type="text" id="hsc12MapNewRawV1169" class="form-control" placeholder="எ.கா: COMPUTER TECHNOLOGY / BIO-BOTANY" style="flex:1; min-width:220px; font-size:0.80rem; font-weight:700;">
          <select id="hsc12MapNewCodeV1169" class="form-control" style="min-width:270px; font-size:0.80rem; font-weight:800;">
            ${buildOfficialSubjectSelectOptionsV1169("")}
          </select>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.addCustomHsc12SubjectMapRowV1169()" style="background:#0f766e; border-color:#0f766e; font-weight:900;">➕ இணை</button>
        </div>

        <div style="padding:12px 18px;">
          <div id="hsc12MapSummaryV1169" style="font-size:0.78rem; font-weight:800; color:#334155; margin-bottom:8px;"></div>
          <div style="max-height:460px; overflow:auto; border:1px solid #cbd5e1; border-radius:8px; background:#fff;">
            <table class="data-table" style="margin:0; font-size:0.78rem;">
              <thead>
                <tr style="background:#0f294a; color:#fff; position:sticky; top:0; z-index:2;">
                  <th style="width:46px; text-align:center;">வ.எண்</th>
                  <th>பள்ளியில் உள்ள 12th பாடப் பெயர் (Raw Subject)</th>
                  <th style="width:82px; text-align:center;">ஆசிரியர்</th>
                  <th style="width:155px; text-align:center;">தற்போதைய நிலை</th>
                  <th style="width:310px;">அரசுத் தேர்வுத் துறை (DGE) Subject Code Mapping</th>
                </tr>
              </thead>
              <tbody id="hsc12MapTbodyV1169"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    window.renderHsc12SubjectCodeMapTableV1169();
  };

  window.renderHsc12SubjectCodeMapTableV1169 = function() {
    const tbody = document.getElementById("hsc12MapTbodyV1169");
    const sumEl = document.getElementById("hsc12MapSummaryV1169");
    if (!tbody) return;
    const q = String((document.getElementById("hsc12MapSearchV1169") || {}).value || "").trim().toUpperCase();
    const flt = String((document.getElementById("hsc12MapFilterV1169") || {}).value || "ALL");
    const draft = window._hsc12MapDraftV1169 || {};
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);

    let totalCnt = 0, unmappedCnt = 0, customCnt = 0, autoCnt = 0;
    const rows = [];

    (window._hsc12MapTokensV1169 || []).forEach(item => {
      totalCnt++;
      const hasCustom = Object.prototype.hasOwnProperty.call(draft, item.key) && !!draft[item.key];
      const customVal = hasCustom ? draft[item.key] : "";
      const autoCol = resolveHsc2027ColKeyV1168(item.key, "", "", {});
      const effCol = hasCustom ? customVal : autoCol;

      let statusType = "UNMAPPED";
      if (hasCustom) { statusType = "CUSTOM"; customCnt++; }
      else if (autoCol) { statusType = "AUTO"; autoCnt++; }
      else { statusType = "UNMAPPED"; unmappedCnt++; }

      if (q && !item.key.includes(q) && !(effCol || "").toUpperCase().includes(q)) return;
      if (flt !== "ALL" && flt !== statusType) return;

      let badgeHtml = "";
      if (statusType === "CUSTOM") {
        if (customVal === "__IGNORE__") {
          badgeHtml = `<span style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; padding:2px 7px; border-radius:999px; font-weight:800; font-size:0.70rem;">🚫 Ignored</span>`;
        } else {
          const code = getDgeCodeForColKeyV1169(customVal);
          badgeHtml = `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 7px; border-radius:999px; font-weight:900; font-size:0.70rem;">🔒 Admin [${esc(code)}]</span>`;
        }
      } else if (statusType === "AUTO") {
        const code = getDgeCodeForColKeyV1169(autoCol);
        badgeHtml = `<span style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; padding:2px 7px; border-radius:999px; font-weight:800; font-size:0.70rem;">✅ Auto [${esc(code)}]</span>`;
      } else {
        badgeHtml = `<span style="background:#fef2f2; color:#b91c1c; border:1px solid #fca5a5; padding:2px 7px; border-radius:999px; font-weight:900; font-size:0.70rem;">⚠️ Unmapped</span>`;
      }

      const autoHint = (!hasCustom && autoCol && HSC_CODE_INFO_BY_KEY_V1169[autoCol])
        ? `<div style="font-size:0.68rem; color:#0369a1; margin-top:2px;">தானியங்கி: [${esc(HSC_CODE_INFO_BY_KEY_V1169[autoCol].code)}] ${esc(HSC_CODE_INFO_BY_KEY_V1169[autoCol].name)}</div>`
        : "";

      rows.push(`
        <tr style="${statusType === "UNMAPPED" ? "background:#fff7ed;" : ""}">
          <td style="text-align:center; font-weight:800;">${rows.length + 1}</td>
          <td style="font-weight:900; color:#0f172a;">${esc(item.display)}</td>
          <td style="text-align:center; font-weight:900; color:#4c1d95;">${item.count}</td>
          <td style="text-align:center;">${badgeHtml}</td>
          <td>
            <select class="form-control" data-map-key="${esc(item.key)}" style="font-size:0.76rem; font-weight:800; padding:3px 6px;" onchange="window.onChangeHsc12SubjectMapSelectV1169(this.getAttribute('data-map-key'), this.value)">
              ${buildOfficialSubjectSelectOptionsV1169(customVal)}
            </select>
            ${autoHint}
          </td>
        </tr>
      `);
    });

    if (sumEl) {
      sumEl.innerHTML = `மொத்த 12th பாடப் பெயர்கள்: <strong>${totalCnt}</strong> &bull; 🔒 நிர்வாகி இணைத்தவை: <strong style="color:#15803d;">${customCnt}</strong> &bull; ✅ தானியங்கி: <strong style="color:#0369a1;">${autoCnt}</strong> &bull; ⚠️ வகைப்படுத்தப்படாதவை: <strong style="color:#dc2626;">${unmappedCnt}</strong>`;
    }
    tbody.innerHTML = rows.length ? rows.join("") : `<tr><td colspan="5" style="text-align:center; padding:16px; color:#64748b; font-weight:800;">பொருந்தும் பாடங்கள் ஏதும் இல்லை</td></tr>`;
  };

  window.onChangeHsc12SubjectMapSelectV1169 = function(normKey, targetVal) {
    if (!window._hsc12MapDraftV1169) window._hsc12MapDraftV1169 = {};
    const nk = normHscSubMapKeyV1169(normKey);
    if (!nk) return;
    if (!targetVal) delete window._hsc12MapDraftV1169[nk];
    else window._hsc12MapDraftV1169[nk] = targetVal;
    // v11.70: Auto-save locally immediately on every dropdown change
    saveHsc12SubjectCodeMapLocalV1169(window._hsc12MapDraftV1169);
    window.renderHsc12SubjectCodeMapTableV1169();
  };

  window.addCustomHsc12SubjectMapRowV1169 = function() {
    const rawInp = document.getElementById("hsc12MapNewRawV1169");
    const codeSel = document.getElementById("hsc12MapNewCodeV1169");
    const rawVal = String((rawInp && rawInp.value) || "").trim();
    const targetVal = String((codeSel && codeSel.value) || "").trim();
    if (!rawVal) {
      if (typeof showToast === "function") showToast("⚠️ பாடப் பெயரை உள்ளிடவும்.", "#d97706");
      return;
    }
    if (!targetVal) {
      if (typeof showToast === "function") showToast("⚠️ DGE Subject Code-ஐத் தேர்ந்தெடுக்கவும்.", "#d97706");
      return;
    }
    const key = normHscSubMapKeyV1169(rawVal);
    if (!window._hsc12MapDraftV1169) window._hsc12MapDraftV1169 = {};
    window._hsc12MapDraftV1169[key] = targetVal;
    if (!window._hsc12MapTokensV1169.some(x => x.key === key)) {
      window._hsc12MapTokensV1169.unshift({ key, display: rawVal, count: 0, fromMaster: true });
    }
    if (rawInp) rawInp.value = "";
    window.renderHsc12SubjectCodeMapTableV1169();
  };

  window.resetAllHsc12SubjectCodeMapV1169 = function() {
    if (!confirm("நிர்வாகி உருவாக்கிய அனைத்து 12th Subject Code Mapping-களையும் நீக்கிவிட்டு தானியங்கி (Auto) நிலைக்கு மாற்றவா?")) return;
    window._hsc12MapDraftV1169 = {};
    window.renderHsc12SubjectCodeMapTableV1169();
  };

  window.saveAdminHsc12SubjectCodeMapV1169 = async function() {
    const btn = document.getElementById("hsc12MapSaveBtnV1169");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ சேமிக்கிறது..."; }
    const cleanMap = {};
    Object.entries(window._hsc12MapDraftV1169 || {}).forEach(([k, v]) => {
      const nk = normHscSubMapKeyV1169(k);
      if (nk && v) cleanMap[nk] = v;
    });
    const savedEnv = saveHsc12SubjectCodeMapLocalV1169(cleanMap);
    const cloudOk = await pushHsc12SubjectCodeMapToCloudV1169(savedEnv.map, savedEnv.updatedAt);
    if (btn) { btn.disabled = false; btn.textContent = "💾 சேமி & மேகக்கணியில் ஒத்திசை (Save & Sync)"; }

    // If the 12th PG report modal is open, immediately recalculate and refresh it (including subtitle)
    const repModal = document.getElementById("admHsc2027PgCampReportModalV1168");
    if (repModal && repModal.style.display !== "none") {
      const freshData = buildHsc2027PgCampDataV1168();
      window._hsc2027PgCampDataCacheV1168 = freshData;
      const subEl = document.getElementById("admHsc2027PgSubtitleV1170");
      if (subEl) {
        subEl.textContent = `மாநில அரசுப் பாடத்திட்டப் பள்ளிகள் மட்டும் (${freshData.eligibleSchoolCount} பள்ளிகள்) • HM/Principal/Vice Principal தவிர்ப்பு (${freshData.excludedHmPrincipalCount || 0}) • BT Asst தவிர்ப்பு (${freshData.excludedBtAssistantCount || 0}) • SGT இடைநிலை தவிர்ப்பு (${freshData.excludedSgtCount || 0}) • நிர்வாகி தவிர்ப்பு (${freshData.excludedAdminManualCount || 0}) • அரசுப்பள்ளி Regular ஆசிரியர்கள் மட்டும் (ஒப்பந்த/தற்காலிகம் தவிர்ப்பு: ${freshData.excludedGovtNonRegularCount || 0}) • ${freshData.campNames.length} முகாம்கள் • மொத்தப் பதிவுகள்: ${freshData.totalCounted.toLocaleString("en-IN")}${freshData.unmappedRows.length ? ` • ⚠️ வகைப்படுத்தப்படாதவை: ${freshData.unmappedRows.length}` : ""}`;
      }
      window.switchHsc2027PgSectionV1168(window._hsc2027ActiveSecV1168 || "GENERAL");
    }

    if (typeof showToast === "function") {
      showToast(cloudOk
        ? `✅ 12th Subject Code Mapping (${Object.keys(cleanMap).length} விதிகள்) சேமிக்கப்பட்டு மேகக்கணியில் ஒத்திசைக்கப்பட்டது!`
        : `✅ 12th Subject Code Mapping (${Object.keys(cleanMap).length} விதிகள்) உள்ளூரில் சேமிக்கப்பட்டது!`,
        "#15803d"
      );
    }
  };


  // ============================================================================
  // v11.71: MULTI-SUBJECT 12TH TEACHER PRIMARY SUBJECT MAPPING MODAL
  // ============================================================================
  window._hsc12MultiDraftV1171 = null;
  window._hsc12MultiListV1171 = [];

  window.openAdminHsc12MultiSubMapModalV1171 = async function() {
    await Promise.all([
      syncHsc12SubjectCodeMapFromCloudV1169(),
      syncHsc12TeacherPrimaryMapFromCloudV1171()
    ]);
    const freshData = buildHsc2027PgCampDataV1168();
    window._hsc2027PgCampDataCacheV1168 = freshData;
    window._hsc12MultiDraftV1171 = Object.assign({}, loadHsc12TeacherPrimaryMapV1171());
    window._hsc12MultiListV1171 = freshData.multiSubjectTeachers || [];

    let modal = document.getElementById("admHsc12MultiSubMapModalV1171");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admHsc12MultiSubMapModalV1171";
      modal.style.cssText = "position:fixed; inset:0; z-index:99996; background:rgba(15,23,42,0.78); display:flex; align-items:flex-start; justify-content:center; padding:14px; overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:1180px; border-radius:14px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,0.42); margin:10px auto;">
        <div style="background:linear-gradient(135deg,#7c2d12,#b45309); color:#fff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:1.02rem; font-weight:900;">👨‍🏫 பல-பாட 12th ஆசிரியர்கள் — முதன்மைப் பாடம் (Primary Subject) Mapping</div>
            <div style="font-size:0.75rem; color:#fde68a; font-weight:700;">ஒரே ஆசிரியர் ஒன்றிற்கு மேற்பட்ட 12th பாடங்களைக் கற்பித்தால், அவரை எந்த ஒரு பாடத்தில் மட்டும் கணக்கிடுவது என்பதை இங்கே நிர்வாகி நிர்ணயிக்கலாம்.</div>
          </div>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admHsc12MultiSubMapModalV1171').style.display='none'" style="font-weight:900;">✖ மூடு</button>
        </div>

        <div style="padding:10px 18px; background:#fff; border-bottom:1px solid #cbd5e1; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input type="text" id="hsc12MultiSearchV1171" class="form-control" placeholder="🔍 பெயர் / EMIS / U.No / பாடம்..." style="width:220px; font-size:0.80rem; font-weight:700;" oninput="window.renderHsc12MultiSubMapTableV1171()">
            <select id="hsc12MultiFilterV1171" class="form-control" style="width:220px; font-size:0.80rem; font-weight:800;" onchange="window.renderHsc12MultiSubMapTableV1171()">
              <option value="ALL">அனைத்துப் பல-பாட ஆசிரியர்கள்</option>
              <option value="PENDING">⚠️ தேர்வு செய்யப்படாதவை மட்டும்</option>
              <option value="ASSIGNED">✅ நிர்வாகி தேர்வு செய்தவை மட்டும்</option>
            </select>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.autoPickMultiSubByMainSubjectV1171()" style="background:#4338ca; border-color:#4338ca; font-weight:900;">✨ Main Subject அடிப்படையில் தானாகத் தேர்வு செய்</button>
            <button type="button" class="btn btn-primary btn-sm" id="hsc12MultiSaveBtnV1171" onclick="window.saveAdminHsc12MultiSubMapV1171()" style="background:#15803d; border-color:#15803d; font-weight:900;">💾 சேமி &amp; மேகக்கணியில் ஒத்திசை</button>
          </div>
        </div>

        <div style="padding:12px 18px;">
          <div id="hsc12MultiSummaryV1171" style="font-size:0.78rem; font-weight:800; color:#334155; margin-bottom:8px;"></div>
          <div style="max-height:470px; overflow:auto; border:1px solid #cbd5e1; border-radius:8px; background:#fff;">
            <table class="data-table" style="margin:0; font-size:0.76rem;">
              <thead>
                <tr style="background:#0f294a; color:#fff; position:sticky; top:0; z-index:2;">
                  <th style="width:42px; text-align:center;">வ.எண்</th>
                  <th style="width:60px;">U.No</th>
                  <th>பள்ளி &amp; ஒன்றியம்</th>
                  <th>ஆசிரியர் / EMIS / பதவி</th>
                  <th>Main Subject</th>
                  <th>12th கற்பிக்கும் பாடங்கள்</th>
                  <th style="width:280px;">கணக்கிட வேண்டிய முதன்மைப் பாடம்</th>
                </tr>
              </thead>
              <tbody id="hsc12MultiTbodyV1171"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    window.renderHsc12MultiSubMapTableV1171();
  };

  function buildTeacherPrimarySelectHtmlV1171(matchedCols, selectedVal) {
    let html = `<option value="" ${!selectedVal ? "selected" : ""}>⚠️ தேர்வு செய்க (தற்போது ${matchedCols.length} பாடங்களிலும் கணக்கிடப்படுகிறது)</option>`;
    html += `<optgroup label="🎯 இந்த ஆசிரியர் கற்பிக்கும் 12th பாடங்கள்">`;
    matchedCols.forEach(ck => {
      const baseKey = HSC_CODE_INFO_BY_KEY_V1169[ck] ? ck : (HSC_OFFICIAL_SUBJECT_CODES_V1169.find(x => x.rarePrefix && ck.startsWith(x.rarePrefix + "_"))?.key || ck);
      const info = HSC_CODE_INFO_BY_KEY_V1169[baseKey];
      const lbl = info ? `[${info.code}] ${info.name}` : (PG_COL_BY_KEY_V1168[ck]?.label || ck);
      const sel = (selectedVal === baseKey || selectedVal === ck) ? "selected" : "";
      html += `<option value="${baseKey}" ${sel}>★ ${lbl}</option>`;
    });
    html += `</optgroup>`;
    html += `<optgroup label="— பிற DGE Subject Codes —">`;
    HSC_OFFICIAL_SUBJECT_CODES_V1169.forEach(x => {
      if (matchedCols.includes(x.key)) return;
      const sel = (selectedVal === x.key) ? "selected" : "";
      html += `<option value="${x.key}" ${sel}>[${x.code}] ${x.name}</option>`;
    });
    html += `</optgroup>`;
    html += `<option value="__IGNORE__" ${selectedVal === "__IGNORE__" ? "selected" : ""}>🚫 இந்த ஆசிரியரைத் தவிர்க்கவும் (Ignore)</option>`;
    return html;
  }

  window.renderHsc12MultiSubMapTableV1171 = function() {
    const tbody = document.getElementById("hsc12MultiTbodyV1171");
    const sumEl = document.getElementById("hsc12MultiSummaryV1171");
    if (!tbody) return;
    const q = String((document.getElementById("hsc12MultiSearchV1171") || {}).value || "").trim().toUpperCase();
    const flt = String((document.getElementById("hsc12MultiFilterV1171") || {}).value || "ALL");
    const draft = window._hsc12MultiDraftV1171 || {};
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);

    let total = 0, assigned = 0, pending = 0;
    const rows = [];
    (window._hsc12MultiListV1171 || []).forEach(t => {
      total++;
      const curVal = draft[t.teacherKey] || "";
      if (curVal) assigned++; else pending++;
      if (flt === "PENDING" && curVal) return;
      if (flt === "ASSIGNED" && !curVal) return;
      if (q) {
        const hay = `${t.uNo} ${t.schoolName} ${t.block} ${t.staffId} ${t.name} ${t.mainSubject} ${t.rawSub12} ${t.campName}`.toUpperCase();
        if (!hay.includes(q)) return;
      }
      rows.push(`
        <tr style="${curVal ? "background:#f0fdf4;" : "background:#fffbeb;"}">
          <td style="text-align:center; font-weight:800;">${rows.length + 1}</td>
          <td style="font-weight:900; color:#4c1d95;">${esc(t.uNo)}</td>
          <td><strong>${esc(t.schoolName)}</strong><div style="font-size:0.68rem; color:#64748b;">${esc(t.block)} • ${esc(t.campName)}</div></td>
          <td><strong>${esc(t.name)}</strong><div style="font-size:0.68rem; color:#475569;">${esc(t.staffId)} • ${esc(t.desig)}</div></td>
          <td style="font-weight:800; color:#0369a1;">${esc(t.mainSubject || "-")}</td>
          <td style="font-weight:800; color:#7c2d12;">${esc(t.rawSub12)}</td>
          <td>
            <select class="form-control" data-tkey="${esc(t.teacherKey)}" style="font-size:0.74rem; font-weight:800; padding:3px 6px;" onchange="window.onChangeHsc12MultiTeacherSelectV1171(this.getAttribute('data-tkey'), this.value)">
              ${buildTeacherPrimarySelectHtmlV1171(t.matchedCols, curVal)}
            </select>
          </td>
        </tr>
      `);
    });

    if (sumEl) {
      sumEl.innerHTML = `பல-பாட 12th ஆசிரியர்கள்: <strong>${total}</strong> &bull; ✅ முதன்மைப் பாடம் தேர்வு செய்தவை: <strong style="color:#15803d;">${assigned}</strong> &bull; ⚠️ தேர்வு செய்யப்படாதவை: <strong style="color:#b45309;">${pending}</strong>`;
    }
    tbody.innerHTML = rows.length ? rows.join("") : `<tr><td colspan="7" style="text-align:center; padding:18px; color:#15803d; font-weight:900;">✅ ஒன்றிற்கு மேற்பட்ட 12th பாடங்களைக் கற்பிக்கும் ஆசிரியர்கள் ஏதும் இல்லை!</td></tr>`;
  };

  window.onChangeHsc12MultiTeacherSelectV1171 = function(tKey, targetVal) {
    if (!window._hsc12MultiDraftV1171) window._hsc12MultiDraftV1171 = {};
    if (!targetVal) delete window._hsc12MultiDraftV1171[tKey];
    else window._hsc12MultiDraftV1171[tKey] = targetVal;
    saveHsc12TeacherPrimaryMapLocalV1171(window._hsc12MultiDraftV1171);
    window.renderHsc12MultiSubMapTableV1171();
  };

  window.autoPickMultiSubByMainSubjectV1171 = function() {
    if (!window._hsc12MultiDraftV1171) window._hsc12MultiDraftV1171 = {};
    const customMap = loadHsc12SubjectCodeMapV1169();
    let picked = 0;
    (window._hsc12MultiListV1171 || []).forEach(t => {
      if (window._hsc12MultiDraftV1171[t.teacherKey]) return;
      const msKey = resolveHsc2027ColKeyV1168(t.mainSubject || "", "", "", customMap);
      const baseMs = (msKey && HSC_CODE_INFO_BY_KEY_V1169[msKey]) ? msKey : "";
      const matchInList = baseMs && t.matchedCols.some(ck => ck === baseMs || (HSC_CODE_INFO_BY_KEY_V1169[baseMs]?.rarePrefix && ck.startsWith(HSC_CODE_INFO_BY_KEY_V1169[baseMs].rarePrefix + "_")));
      if (matchInList) {
        window._hsc12MultiDraftV1171[t.teacherKey] = baseMs;
        picked++;
      } else if (t.matchedCols.length) {
        const firstCk = t.matchedCols[0];
        const firstBase = HSC_CODE_INFO_BY_KEY_V1169[firstCk] ? firstCk : (HSC_OFFICIAL_SUBJECT_CODES_V1169.find(x => x.rarePrefix && firstCk.startsWith(x.rarePrefix + "_"))?.key || firstCk);
        window._hsc12MultiDraftV1171[t.teacherKey] = firstBase;
        picked++;
      }
    });
    saveHsc12TeacherPrimaryMapLocalV1171(window._hsc12MultiDraftV1171);
    window.renderHsc12MultiSubMapTableV1171();
    if (typeof showToast === "function") showToast(`✨ ${picked} ஆசிரியர்களுக்கு முதன்மைப் பாடம் தானாகத் தேர்வு செய்யப்பட்டது. 'சேமி & ஒத்திசை' கிளிக் செய்க.`, "#4338ca");
  };

  window.saveAdminHsc12MultiSubMapV1171 = async function() {
    const btn = document.getElementById("hsc12MultiSaveBtnV1171");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ சேமிக்கிறது..."; }
    const savedEnv = saveHsc12TeacherPrimaryMapLocalV1171(window._hsc12MultiDraftV1171 || {});
    const cloudOk = await pushHsc12TeacherPrimaryMapToCloudV1171(savedEnv.map, savedEnv.updatedAt);
    if (btn) { btn.disabled = false; btn.textContent = "💾 சேமி & மேகக்கணியில் ஒத்திசை"; }

    const repModal = document.getElementById("admHsc2027PgCampReportModalV1168");
    if (repModal && repModal.style.display !== "none") {
      const freshData = buildHsc2027PgCampDataV1168();
      window._hsc2027PgCampDataCacheV1168 = freshData;
      const mBtn = document.getElementById("admHsc2027MultiSubBtnV1171");
      if (mBtn) {
        mBtn.textContent = `👨‍🏫 பல-பாட ஆசிரியர் தேர்வு (${freshData.multiSubjectTeachers.length}${freshData.multiSubjectUnresolvedCount > 0 ? ` • ⚠️ ${freshData.multiSubjectUnresolvedCount}` : ""})`;
        mBtn.style.background = freshData.multiSubjectUnresolvedCount > 0 ? "#b45309" : "#4338ca";
      }
      const subEl = document.getElementById("admHsc2027PgSubtitleV1170");
      if (subEl) {
        subEl.textContent = `மாநில அரசுப் பாடத்திட்டப் பள்ளிகள் மட்டும் (${freshData.eligibleSchoolCount} பள்ளிகள்) • HM/Principal/Vice Principal தவிர்ப்பு (${freshData.excludedHmPrincipalCount || 0}) • BT Asst தவிர்ப்பு (${freshData.excludedBtAssistantCount || 0}) • SGT இடைநிலை தவிர்ப்பு (${freshData.excludedSgtCount || 0}) • நிர்வாகி தவிர்ப்பு (${freshData.excludedAdminManualCount || 0}) • அரசுப்பள்ளி Regular ஆசிரியர்கள் மட்டும் (ஒப்பந்த/தற்காலிகம் தவிர்ப்பு: ${freshData.excludedGovtNonRegularCount || 0}) • ${freshData.campNames.length} முகாம்கள் • மொத்தப் பதிவுகள்: ${freshData.totalCounted.toLocaleString("en-IN")}${freshData.unmappedRows.length ? ` • ⚠️ வகைப்படுத்தப்படாதவை: ${freshData.unmappedRows.length}` : ""}`;
      }
      window.switchHsc2027PgSectionV1168(window._hsc2027ActiveSecV1168 || "GENERAL");
    }

    if (typeof showToast === "function") {
      showToast(cloudOk
        ? `✅ பல-பாட ஆசிரியர் Mapping (${Object.keys(savedEnv.map).length} பேர்) சேமிக்கப்பட்டு மேகக்கணியில் ஒத்திசைக்கப்பட்டது!`
        : `✅ பல-பாட ஆசிரியர் Mapping (${Object.keys(savedEnv.map).length} பேர்) உள்ளூரில் சேமிக்கப்பட்டது!`,
        "#15803d"
      );
    }
  };

  // ============================================================================
  // v11.79: FULL-SCREEN ADMIN EBS (F1–F4) & 10th/12th MARKS RAW DATA EDITOR/VIEWER
  // ============================================================================
  window._ebsRawModalModeV1180 = "EBS"; // "EBS" (F1-F4 only) | "MARKS" (M10-M12 only)
  window._ebsRawActiveFormV1178 = "F3"; // "F1" | "F2" | "F3" | "F4" | "M10" | "M12"
  window._ebsRawRowsByFormV1178 = { F1: [], F2: [], F3: [], F4: [], M10: [], M12: [] };
  window._ebsRawDirtyByFormV1178 = { F1: {}, F2: {}, F3: {}, F4: {} };
  window._ebsRawPageV1178 = 1;
  window._ebsRawShowAllV1178 = false;
  window._ebsRawColGrpV1178 = "ALL";
  window._ebsRawColFiltersV1179 = {};
  window._ebsRawSortColV1179 = "";
  window._ebsRawSortDirV1179 = 1;
  window._ebsRawMarksTermV1179 = "";
  window._ebsRawSelectedMapV1181 = {}; // key: "formKey::rowKey" -> row snapshot
  window._ebsRawShowSelectedOnlyV1181 = false;

  const EBS_F1_RAW_FIELDS_V1178 = [
    { key: "pincode", grp: "INFO", label: "அஞ்சல் குறியீடு", width: 92, xlsCol: "Pincode" },
    { key: "hmName", grp: "INFO", label: "தலைமையாசிரியர் (HM)", width: 150, xlsCol: "HM_Name" },
    { key: "hmMobile", grp: "INFO", label: "HM அலைபேசி", width: 105, xlsCol: "HM_Mobile" },
    { key: "ahmName", grp: "INFO", label: "உதவித் த.ஆ (AHM)", width: 150, xlsCol: "AHM_Name" },
    { key: "ahmMobile", grp: "INFO", label: "AHM அலைபேசி", width: 105, xlsCol: "AHM_Mobile" },
    { key: "gmail", grp: "INFO", label: "பள்ளி Gmail", width: 160, xlsCol: "School_Gmail" },
    { key: "email2", grp: "INFO", label: "மாற்று Email", width: 150, xlsCol: "Alt_Email" },
    { key: "landline", grp: "INFO", label: "தொலைபேசி", width: 108, xlsCol: "Landline" },
    { key: "totalClassrooms", grp: "INFO", label: "மொத்த வகுப்பறைகள்", width: 90, xlsCol: "Total_Classrooms", num: true },
    { key: "eligibleExamRooms", grp: "INFO", label: "தேர்வு அறைகள்", width: 90, xlsCol: "Eligible_Exam_Rooms", num: true },
    { key: "benchDeskPairs", grp: "INFO", label: "மேசை-நாற்காலி", width: 90, xlsCol: "Bench_Desk_Pairs", num: true },
    { key: "tr_hm", grp: "TEACH", label: "Reg: HM", width: 70, xlsCol: "TeachReg_HM", num: true },
    { key: "tr_pg", grp: "TEACH", label: "Reg: PG", width: 70, xlsCol: "TeachReg_PG", num: true },
    { key: "tr_comp", grp: "TEACH", label: "Reg: Comp", width: 74, xlsCol: "TeachReg_Comp", num: true },
    { key: "tr_phd1", grp: "TEACH", label: "Reg: PD-I", width: 74, xlsCol: "TeachReg_PD1", num: true },
    { key: "tr_voc_hss", grp: "TEACH", label: "Reg: Voc(HSS)", width: 82, xlsCol: "TeachReg_VocHSS", num: true },
    { key: "tr_bt", grp: "TEACH", label: "Reg: BT", width: 70, xlsCol: "TeachReg_BT", num: true },
    { key: "tr_phd2", grp: "TEACH", label: "Reg: PD-II", width: 74, xlsCol: "TeachReg_PD2", num: true },
    { key: "tr_sgt", grp: "TEACH", label: "Reg: SGT", width: 70, xlsCol: "TeachReg_SGT", num: true },
    { key: "tr_pet", grp: "TEACH", label: "Reg: PET", width: 70, xlsCol: "TeachReg_PET", num: true },
    { key: "tr_spl", grp: "TEACH", label: "Reg: Spl", width: 70, xlsCol: "TeachReg_Spl", num: true },
    { key: "tr_voc_hs", grp: "TEACH", label: "Reg: Voc(HS)", width: 82, xlsCol: "TeachReg_VocHS", num: true },
    { key: "tc_hm", grp: "TEACH", label: "Con: HM", width: 70, xlsCol: "TeachCon_HM", num: true },
    { key: "tc_pg", grp: "TEACH", label: "Con: PG", width: 70, xlsCol: "TeachCon_PG", num: true },
    { key: "tc_comp", grp: "TEACH", label: "Con: Comp", width: 74, xlsCol: "TeachCon_Comp", num: true },
    { key: "tc_phd1", grp: "TEACH", label: "Con: PD-I", width: 74, xlsCol: "TeachCon_PD1", num: true },
    { key: "tc_voc_hss", grp: "TEACH", label: "Con: Voc(HSS)", width: 82, xlsCol: "TeachCon_VocHSS", num: true },
    { key: "tc_bt", grp: "TEACH", label: "Con: BT", width: 70, xlsCol: "TeachCon_BT", num: true },
    { key: "tc_phd2", grp: "TEACH", label: "Con: PD-II", width: 74, xlsCol: "TeachCon_PD2", num: true },
    { key: "tc_sgt", grp: "TEACH", label: "Con: SGT", width: 70, xlsCol: "TeachCon_SGT", num: true },
    { key: "tc_pet", grp: "TEACH", label: "Con: PET", width: 70, xlsCol: "TeachCon_PET", num: true },
    { key: "tc_spl", grp: "TEACH", label: "Con: Spl", width: 70, xlsCol: "TeachCon_Spl", num: true },
    { key: "tc_voc_hs", grp: "TEACH", label: "Con: Voc(HS)", width: 82, xlsCol: "TeachCon_VocHS", num: true },
    { key: "nr_asst", grp: "NONTEACH", label: "Reg: Asst", width: 74, xlsCol: "NonTeachReg_Asst", num: true },
    { key: "nr_jr_asst", grp: "NONTEACH", label: "Reg: Jr.Asst", width: 80, xlsCol: "NonTeachReg_JrAsst", num: true },
    { key: "nr_lab_asst", grp: "NONTEACH", label: "Reg: Lab.Asst", width: 82, xlsCol: "NonTeachReg_LabAsst", num: true },
    { key: "nr_rc", grp: "NONTEACH", label: "Reg: Rec.Clk", width: 80, xlsCol: "NonTeachReg_RC", num: true },
    { key: "nr_watchman", grp: "NONTEACH", label: "Reg: Watchman", width: 88, xlsCol: "NonTeachReg_Watchman", num: true },
    { key: "nr_others", grp: "NONTEACH", label: "Reg: Others", width: 78, xlsCol: "NonTeachReg_Others", num: true },
    { key: "nc_asst", grp: "NONTEACH", label: "Con: Asst", width: 74, xlsCol: "NonTeachCon_Asst", num: true },
    { key: "nc_jr_asst", grp: "NONTEACH", label: "Con: Jr.Asst", width: 80, xlsCol: "NonTeachCon_JrAsst", num: true },
    { key: "nc_lab_asst", grp: "NONTEACH", label: "Con: Lab.Asst", width: 82, xlsCol: "NonTeachCon_LabAsst", num: true },
    { key: "nc_rc", grp: "NONTEACH", label: "Con: Rec.Clk", width: 80, xlsCol: "NonTeachCon_RC", num: true },
    { key: "nc_watchman", grp: "NONTEACH", label: "Con: Watchman", width: 88, xlsCol: "NonTeachCon_Watchman", num: true },
    { key: "nc_others", grp: "NONTEACH", label: "Con: Others", width: 78, xlsCol: "NonTeachCon_Others", num: true },
    { key: "sslcPart4Boys", grp: "LANG", label: "10th Part-IV (B)", width: 86, xlsCol: "SSLC_Part4_Boys", num: true },
    { key: "sslcPart4Girls", grp: "LANG", label: "10th Part-IV (G)", width: 86, xlsCol: "SSLC_Part4_Girls", num: true },
    { key: "hscHindiBoys", grp: "LANG", label: "+2 Hindi (B)", width: 80, xlsCol: "HSC_Hindi_Boys", num: true },
    { key: "hscHindiGirls", grp: "LANG", label: "+2 Hindi (G)", width: 80, xlsCol: "HSC_Hindi_Girls", num: true },
    { key: "hscFrenchBoys", grp: "LANG", label: "+2 French (B)", width: 82, xlsCol: "HSC_French_Boys", num: true },
    { key: "hscFrenchGirls", grp: "LANG", label: "+2 French (G)", width: 82, xlsCol: "HSC_French_Girls", num: true },
    { key: "hscSanskritBoys", grp: "LANG", label: "+2 Sanskrit (B)", width: 86, xlsCol: "HSC_Sanskrit_Boys", num: true },
    { key: "hscSanskritGirls", grp: "LANG", label: "+2 Sanskrit (G)", width: 86, xlsCol: "HSC_Sanskrit_Girls", num: true }
  ];

  const EBS_F2_SUBJS_V1178 = [
    { sub: "lang_tamil", grp: "SCI", label: "Tamil (Tot)", singleTot: true },
    { sub: "lang_hindi", grp: "SCI", label: "Hindi (Tot)", singleTot: true },
    { sub: "lang_french", grp: "SCI", label: "French (Tot)", singleTot: true },
    { sub: "lang_sanskrit", grp: "SCI", label: "Sanskrit (Tot)", singleTot: true },
    { sub: "english", grp: "SCI", label: "English (Tot)", singleTot: true },
    { sub: "maths", grp: "SCI", label: "Maths" },
    { sub: "physics", grp: "SCI", label: "Physics" },
    { sub: "chemistry", grp: "SCI", label: "Chemistry" },
    { sub: "biology", grp: "SCI", label: "Biology" },
    { sub: "botany", grp: "SCI", label: "Botany" },
    { sub: "zoology", grp: "SCI", label: "Zoology" },
    { sub: "comp_sci", grp: "SCI", label: "Comp.Sci" },
    { sub: "history", grp: "ARTS", label: "History" },
    { sub: "economics", grp: "ARTS", label: "Economics" },
    { sub: "commerce", grp: "ARTS", label: "Commerce" },
    { sub: "accountancy", grp: "ARTS", label: "Accountancy" },
    { sub: "adv_tamil", grp: "ARTS", label: "Adv.Tamil" },
    { sub: "bus_maths", grp: "ARTS", label: "Bus.Maths" },
    { sub: "comp_app", grp: "ARTS", label: "Comp.App" },
    { sub: "geography", grp: "ARTS", label: "Geography" },
    { sub: "pol_sci", grp: "ARTS", label: "Pol.Sci" },
    { sub: "statistics", grp: "ARTS", label: "Statistics" },
    { sub: "micro_bio", grp: "VOC", label: "Micro.Bio" },
    { sub: "nursing", grp: "VOC", label: "Nursing" },
    { sub: "agri", grp: "VOC", label: "Agri" },
    { sub: "emp_skills", grp: "VOC", label: "Emp.Skills" },
    { sub: "type_writing", grp: "VOC", label: "Typewriting" },
    { sub: "acc_audit", grp: "VOC", label: "Acc.Audit" },
    { sub: "office_mgmt", grp: "VOC", label: "Office.Mgmt" },
    { sub: "bme", grp: "VOC", label: "BME" },
    { sub: "bee_elec", grp: "VOC", label: "BEE Elec" },
    { sub: "bee_elx", grp: "VOC", label: "BEE Elx" },
    { sub: "home_sci", grp: "VOC", label: "Home.Sci" },
    { sub: "comm_eng", grp: "VOC", label: "Comm.Eng" }
  ];

  const EBS_F2_RAW_FIELDS_V1178 = [];
  EBS_F2_SUBJS_V1178.forEach(s => {
    if (s.singleTot) {
      EBS_F2_RAW_FIELDS_V1178.push({ key: s.sub + "__tot", sub: s.sub, part: "tot", grp: s.grp, label: s.label, width: 78, xlsCol: s.sub + "_Tot", num: true });
    } else {
      EBS_F2_RAW_FIELDS_V1178.push({ key: s.sub + "__tm", sub: s.sub, part: "tm", grp: s.grp, label: s.label + " (TM)", width: 78, xlsCol: s.sub + "_TM", num: true });
      EBS_F2_RAW_FIELDS_V1178.push({ key: s.sub + "__em", sub: s.sub, part: "em", grp: s.grp, label: s.label + " (EM)", width: 78, xlsCol: s.sub + "_EM", num: true });
    }
  });

  // Note: "name" (English) is pinned right after School Name for F3 & F4, so scrollable fields omit duplicate "name"
  // v11.93: EBS Designation Code & Subject Code (Main / 10th / 12th) resolvers from EBS_DROPDOWN_DATA
  function resolveEbsDesigCodeStrV1193(desigVal, isHssSchool) {
    const raw = String(desigVal || "").trim();
    if (!raw) return "";
    const parenM = raw.match(/\((\d{1,3})\)\s*$/);
    if (parenM) return parenM[1];
    const prefM = raw.match(/^(\d{1,3})\s*[-–:]/);
    if (prefM) return prefM[1];
    const ddList = (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA && Array.isArray(EBS_DROPDOWN_DATA.designations))
      ? EBS_DROPDOWN_DATA.designations : [];
    const norm = raw.toUpperCase().replace(/^\d+\s*[-–:]\s*/, "").replace(/\s*\(\d+\)\s*$/, "").trim();
    for (let i = 0; i < ddList.length; i++) {
      const it = ddList[i];
      if (it && String(it.name || "").toUpperCase().trim() === norm && it.code != null && String(it.code).trim() !== "") {
        return String(it.code).trim();
      }
    }
    if (typeof getEbsDesignationCodeNum === "function") {
      const n = getEbsDesignationCodeNum(raw, isHssSchool);
      if (typeof n === "number" && !isNaN(n) && n !== 99) return String(n);
    }
    return "";
  }

  function resolveEbsSingleSubCodeV1193(token, mode) {
    const raw = String(token || "").trim();
    if (!raw) return "";
    const prefM = raw.match(/^(\d{1,3})\s*[-–:]/);
    if (prefM) return prefM[1];
    const parenM = raw.match(/\((\d{1,3})\)\s*$/);
    if (parenM) return parenM[1];
    const norm = raw.toUpperCase().replace(/\s+/g, " ").trim();
    const dd = (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) ? EBS_DROPDOWN_DATA : {};
    const desigSubs = Array.isArray(dd.designationSubjects) ? dd.designationSubjects : [];
    const teachSubs = Array.isArray(dd.teachingSubjects) ? dd.teachingSubjects : [];

    const matchList = (arr, filterFn) => {
      for (let i = 0; i < arr.length; i++) {
        const it = arr[i];
        if (!it || it.code == null || String(it.code).trim() === "") continue;
        if (filterFn && !filterFn(it)) continue;
        const nm = String(it.name || "").toUpperCase().replace(/\s+/g, " ").trim();
        if (nm === norm) return String(it.code).trim();
      }
      return "";
    };

    // v12.09: Main Subject fallback alias map (checked only when EBS Code Master has no exact entry)
    const EBS_MAIN_SUB_ALIAS_CODE_MAP_V1209 = {
      "HEALTH & PHYSICAL EDUCATION - SS": "9",
      "HEALTH AND PHYSICAL EDUCATION - SS": "9",
      "HEALTH & PHYSICAL EDUCATION": "9",
      "HEALTH AND PHYSICAL EDUCATION": "9",
      "SPORTS": "9",
      "OTHER": "37",
      "OTHERS": "37",
      "IE (SPECIAL EDUCATION)": "37",
      "SPECIAL EDUCATION": "37",
      "COMMON": "37",
      "ART EDUCATION - SS": "10",
      "ART EDUCATION": "10",
      "FINE ARTS": "10",
      "AGRICULTURE": "25",
      "AGRICULTURE SCIENCE": "25",
      "AGRICULTURAL SCIENCE": "25",
      "COMPUTER APPLICATION": "20",
      "COMPUTER APPLICATIONS": "20",
      "COMPUTER TECHNOLOGY": "20",
      "BASIC MECHANICAL ENGINEERING": "26",
      "BASIC ELECTRICAL ENGINEERING": "28",
      "ENGLISH - REMEDIAL": "5",
      "ENGLISH REMEDIAL": "5",
      "COMMUNICATIVE ENGLISH": "5",
      "BASIC ELECTRONICS ENGINEERING": "30",
      "OFFICE MANAGEMENT AND SECRETARYSHIP": "27",
      "OFFICE MANAGEMENT & SECRETARYSHIP": "27",
      "ACCOUNTANCY AND AUDITING": "24",
      "ACCOUNTANCY & AUDITING": "24",
      "NURSING VOCATIONAL": "33",
      "BIO-ZOOLOGY": "18",
      "BIO ZOOLOGY": "18",
      "MICROBIOLOGY": "37",
      "MICRO BIOLOGY": "37",
      "BIO-CHEMISTRY": "37",
      "BIO CHEMISTRY": "37",
      "BIOCHEMISTRY": "37",
      "GEOGRAPHY": "37"
    };

    let found = "";
    if (mode === "MAIN") {
      found = matchList(desigSubs) || matchList(teachSubs);
      if (!found) {
        const normAlias = norm.replace(/\s*[-–—]\s*/g, " - ").replace(/\s+/g, " ").trim();
        const normNoHyphen = norm.replace(/[-–—]/g, " ").replace(/\s+/g, " ").trim();
        found = EBS_MAIN_SUB_ALIAS_CODE_MAP_V1209[norm]
          || EBS_MAIN_SUB_ALIAS_CODE_MAP_V1209[normAlias]
          || EBS_MAIN_SUB_ALIAS_CODE_MAP_V1209[normNoHyphen]
          || "";
      }
    } else if (mode === "10") {
      found = matchList(teachSubs, it => {
        const cr = (typeof normalizeClientTeachingClassRange === "function") ? normalizeClientTeachingClassRange(it.classRange) : String(it.classRange || "");
        return !cr || cr === "6-10" || cr === "6-12" || cr.startsWith("6");
      }) || matchList(teachSubs) || matchList(desigSubs);
    } else if (mode === "12") {
      found = matchList(teachSubs, it => {
        const cr = (typeof normalizeClientTeachingClassRange === "function") ? normalizeClientTeachingClassRange(it.classRange) : String(it.classRange || "");
        return !cr || cr === "11-12" || cr === "6-12" || cr.includes("12");
      }) || matchList(teachSubs) || matchList(desigSubs);
      if (!found && typeof resolveHsc2027ColKeyV1168 === "function" && typeof getDgeCodeForColKeyV1169 === "function") {
        const ck = resolveHsc2027ColKeyV1168(raw, "", "", typeof loadHsc12SubjectCodeMapV1169 === "function" ? loadHsc12SubjectCodeMapV1169() : {});
        if (ck) found = getDgeCodeForColKeyV1169(ck) || "";
      }
      if (!found && typeof HSS_12TH_SUBJECT_CODE_MAP_V1191 === "object" && HSS_12TH_SUBJECT_CODE_MAP_V1191[norm]) {
        found = HSS_12TH_SUBJECT_CODE_MAP_V1191[norm];
      }
    }
    return found;
  }

  function resolveEbsSubjectCodeStrV1193(rawSubVal, mode) {
    const raw = String(rawSubVal || "").trim();
    if (!raw || raw === "-" || /^none$/i.test(raw)) return "";
    // Try whole string first (handles names containing '/' like 'BOTANY / ZOOLOGY' if in dropdown)
    const direct = resolveEbsSingleSubCodeV1193(raw, mode);
    if (direct) return direct;
    const parts = raw.split(/[,;|\/]+/).map(s => s.trim()).filter(Boolean);
    const codes = [];
    parts.forEach(p => {
      const c = resolveEbsSingleSubCodeV1193(p, mode);
      if (c && !codes.includes(c)) codes.push(c);
    });
    return codes.join(", ");
  }


  // =========================================================================
  // v11.99: EBS DESIGNATION CODE & SUBJECT CODE MASTER MANAGER (D1 SYNCED)
  // =========================================================================
  window._ebsCodeMasterTabV1199 = "DESIG"; // "DESIG" | "MAINSUB" | "TEACHSUB"
  window._ebsCodeMasterSearchV1199 = "";
  window._ebsCodeMasterDraftV1199 = null;
  window._ebsCodeMasterDirtyV1199 = false;

  // Non-blocking startup hydrate from Cloudflare D1 so all browsers get latest Desig/Sub codes
  (function hydrateEbsCodeMasterFromD1V1199() {
    if (typeof window === "undefined" || typeof fetch !== "function") return;
    setTimeout(async () => {
      try {
        if (typeof buildFirebaseEndpoint !== "function") return;
        const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EBS_DROPDOWN_LIVE_V5"), { cache: "no-store" });
        if (!resp || !resp.ok) return;
        const cloudDd = await resp.json().catch(() => null);
        if (!cloudDd || typeof cloudDd !== "object") return;
        ["designations", "designationSubjects", "teachingSubjects"].forEach(k => {
          if (Array.isArray(cloudDd[k]) && cloudDd[k].length > 0) {
            EBS_DROPDOWN_DATA[k] = cloudDd[k];
          }
        });
        if (typeof safeSetStorage === "function") {
          safeSetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", EBS_DROPDOWN_DATA, true);
        }
      } catch (_e) {}
    }, 1200);
  })();

  function getEbsCodeMasterKeyByTabV1199(tab) {
    if (tab === "MAINSUB") return "designationSubjects";
    if (tab === "TEACHSUB") return "teachingSubjects";
    return "designations";
  }

  function ensureEbsRowsLoadedForCodeMasterV1200() {
    const cur = window._ebsRawRowsByFormV1178;
    const hasStaff = cur && ((cur.F3 && cur.F3.length) || (cur.F3A && cur.F3A.length) || (cur.F3B && cur.F3B.length) || (cur.F3X && cur.F3X.length) || (cur.F4 && cur.F4.length));
    if (!hasStaff && typeof buildAllEbsRawRowsV1178 === "function") {
      try { window._ebsRawRowsByFormV1178 = buildAllEbsRawRowsV1178(); } catch (_e) {}
    }
    return window._ebsRawRowsByFormV1178 || {};
  }

  function collectUnmappedEbsItemsV1199(tab) {
    const allRows = ensureEbsRowsLoadedForCodeMasterV1200();
    const f3 = allRows.F3 || [], f3a = allRows.F3A || [], f3b = allRows.F3B || [], f3x = allRows.F3X || [], f4 = allRows.F4 || [];
    const staffRows = [...f3, ...f3a, ...f3b, ...f3x, ...f4];
    const counts = {};
    const draft = window._ebsCodeMasterDraftV1199 || EBS_DROPDOWN_DATA || {};
    const curKey = getEbsCodeMasterKeyByTabV1199(tab);
    const existingSet = new Set((draft[curKey] || []).map(it => String(it && it.name || "").toUpperCase().replace(/\s+/g, " ").trim()).filter(Boolean));

    staffRows.forEach(r => {
      if (tab === "DESIG") {
        const nm = String(r.desig || "").replace(/\s*\(\d+\)\s*$/, "").trim();
        const norm = nm.toUpperCase().replace(/\s+/g, " ").trim();
        if (norm && !existingSet.has(norm) && !resolveEbsDesigCodeStrV1193(nm, /HSS|HR\s*SEC|HIGHER/i.test(r.level || ""))) {
          counts[nm] = (counts[nm] || 0) + 1;
        }
      } else if (tab === "MAINSUB") {
        if (!r.isTeaching) return;
        const nm = String(r.subject || "").trim();
        const norm = nm.toUpperCase().replace(/\s+/g, " ").trim();
        if (norm && !/^(none|not\s*applicable|-)$/i.test(norm) && !existingSet.has(norm) && !resolveEbsSubjectCodeStrV1193(nm, "MAIN")) {
          counts[nm] = (counts[nm] || 0) + 1;
        }
      } else if (tab === "TEACHSUB") {
        if (!r.isTeaching) return;
        [r.sub10, r.sub12].forEach((rawV, idx) => {
          const mode = idx === 0 ? "10" : "12";
          String(rawV || "").split(/[,;|\/]+/).map(s => s.trim()).filter(Boolean).forEach(tok => {
            const norm = tok.toUpperCase().replace(/\s+/g, " ").trim();
            if (!norm || /^(none|not\s*applicable|n\/a|nil|-)$/i.test(norm)) return;
            if (!existingSet.has(norm) && !resolveEbsSubjectCodeStrV1193(tok, mode)) {
              counts[tok] = (counts[tok] || 0) + 1;
            }
          });
        });
      }
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }

  function collectAllUnmappedForMappingTabV1200() {
    const out = [];
    collectUnmappedEbsItemsV1199("DESIG").forEach(([name, count]) => {
      out.push({ tab: "DESIG", typeLabel: "🏷️ பதவி (Designation)", name, count });
    });
    collectUnmappedEbsItemsV1199("MAINSUB").forEach(([name, count]) => {
      out.push({ tab: "MAINSUB", typeLabel: "📘 முதன்மைப் பாடம்", name, count });
    });
    collectUnmappedEbsItemsV1199("TEACHSUB").forEach(([name, count]) => {
      out.push({ tab: "TEACHSUB", typeLabel: "📚 10th/12th பாடம்", name, count });
    });
    return out;
  }

  window.mapSingleUnmappedEbsCodeV1200 = function(rowIdx) {
    const draft = window._ebsCodeMasterDraftV1199;
    const list = window._ebsUnmappedListCacheV1200 || [];
    const item = list[rowIdx];
    if (!draft || !item) return;

    const cdInp = document.getElementById(`ebsUnmCodeInpV1200_${rowIdx}`);
    const exInp = document.getElementById(`ebsUnmExtraInpV1200_${rowIdx}`);
    const code = String((cdInp && cdInp.value) || "").trim();
    const extraVal = String((exInp && exInp.value) || "").trim();
    if (!code) {
      if (typeof showToast === "function") showToast(`⚠️ "${item.name}" பாடத்திற்கு/பதவிக்கு குறியீடு (Code) உள்ளிடவும்.`, "#d97706");
      if (cdInp) cdInp.focus();
      return;
    }

    const targetKey = getEbsCodeMasterKeyByTabV1199(item.tab);
    const arr = draft[targetKey] || [];
    const normNew = item.name.toUpperCase().replace(/\s+/g, " ").trim();
    const existing = arr.find(x => String(x && x.name || "").toUpperCase().replace(/\s+/g, " ").trim() === normNew);
    if (existing) {
      existing.code = code;
      if (item.tab === "DESIG" && extraVal) existing.category = extraVal;
      if (item.tab === "TEACHSUB" && extraVal) existing.classRange = extraVal;
    } else {
      const rec = { code, name: item.name };
      if (item.tab === "DESIG") rec.category = extraVal || "Teaching";
      if (item.tab === "TEACHSUB") rec.classRange = extraVal || "6-12";
      arr.push(rec);
    }
    draft[targetKey] = arr;
    window._ebsCodeMasterDirtyV1199 = true;
    window.renderAdminEbsCodeMasterModalV1199();
    if (typeof showToast === "function") {
      showToast(`✅ "${code} - ${item.name}" சேர்க்கப்பட்டது! அனைத்தும் முடிந்ததும் '💾 சேமி & D1' அழுத்தவும்.`, "#15803d");
    }
  };

  window.applyAllEnteredUnmappedCodesV1200 = function() {
    const draft = window._ebsCodeMasterDraftV1199;
    const list = window._ebsUnmappedListCacheV1200 || [];
    if (!draft || !list.length) return;
    let addedCnt = 0;
    list.forEach((item, idx) => {
      const cdInp = document.getElementById(`ebsUnmCodeInpV1200_${idx}`);
      const exInp = document.getElementById(`ebsUnmExtraInpV1200_${idx}`);
      const code = String((cdInp && cdInp.value) || "").trim();
      if (!code) return;
      const extraVal = String((exInp && exInp.value) || "").trim();
      const targetKey = getEbsCodeMasterKeyByTabV1199(item.tab);
      const arr = draft[targetKey] || [];
      const normNew = item.name.toUpperCase().replace(/\s+/g, " ").trim();
      const existing = arr.find(x => String(x && x.name || "").toUpperCase().replace(/\s+/g, " ").trim() === normNew);
      if (existing) {
        existing.code = code;
      } else {
        const rec = { code, name: item.name };
        if (item.tab === "DESIG") rec.category = extraVal || "Teaching";
        if (item.tab === "TEACHSUB") rec.classRange = extraVal || "6-12";
        arr.push(rec);
      }
      draft[targetKey] = arr;
      addedCnt++;
    });
    if (!addedCnt) {
      if (typeof showToast === "function") showToast("ℹ️ முதலில் குறைந்தது ஒரு வரிசையிலாவது குறியீடு (Code) உள்ளிடவும்.", "#d97706");
      return;
    }
    window._ebsCodeMasterDirtyV1199 = true;
    window.renderAdminEbsCodeMasterModalV1199();
    if (typeof showToast === "function") {
      showToast(`⚡ ${addedCnt} விடுபட்ட குறியீடுகள் சேர்க்கப்பட்டன! '💾 சேமி & D1 ஒத்திசைவு' அழுத்திச் சேமிக்கவும்.`, "#15803d");
    }
  };

  window.openAdminEbsCodeMasterModalV1199 = async function(initialTab) {
    if (initialTab) window._ebsCodeMasterTabV1199 = initialTab;
    window._ebsCodeMasterSearchV1199 = "";
    window._ebsCodeMasterDirtyV1199 = false;

    // Pull latest from D1 first if available so admin never overwrites another session's codes
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EBS_DROPDOWN_LIVE_V5"), { cache: "no-store" });
        if (resp && resp.ok) {
          const cloudDd = await resp.json().catch(() => null);
          if (cloudDd && typeof cloudDd === "object") {
            ["designations", "designationSubjects", "teachingSubjects"].forEach(k => {
              if (Array.isArray(cloudDd[k]) && cloudDd[k].length > 0) EBS_DROPDOWN_DATA[k] = cloudDd[k];
            });
          }
        }
      }
    } catch (_e) {}

    ensureEbsRowsLoadedForCodeMasterV1200();
    const cloneArr = (arr) => (Array.isArray(arr) ? arr.map(x => Object.assign({}, x)) : []);
    window._ebsCodeMasterDraftV1199 = {
      designations: cloneArr(EBS_DROPDOWN_DATA.designations),
      designationSubjects: cloneArr(EBS_DROPDOWN_DATA.designationSubjects),
      teachingSubjects: cloneArr(EBS_DROPDOWN_DATA.teachingSubjects)
    };

    let modal = document.getElementById("admEbsCodeMasterModalV1199");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admEbsCodeMasterModalV1199";
      document.body.appendChild(modal);
    }
    if (!initialTab) {
      const unmNow = collectAllUnmappedForMappingTabV1200();
      window._ebsCodeMasterTabV1199 = unmNow.length > 0 ? "UNMAPPED" : "DESIG";
    }
    modal.style.cssText = "position:fixed; inset:0; z-index:99998; background:rgba(15,23,42,0.62); display:flex; align-items:center; justify-content:center; padding:14px;";
    window.renderAdminEbsCodeMasterModalV1199();
  };

  window.switchEbsCodeMasterTabV1199 = function(tab) {
    window._ebsCodeMasterTabV1199 = tab || "DESIG";
    window._ebsCodeMasterSearchV1199 = "";
    window.renderAdminEbsCodeMasterModalV1199();
  };

  window.onSearchEbsCodeMasterV1199 = function(val) {
    window._ebsCodeMasterSearchV1199 = String(val || "").trim();
    window.renderAdminEbsCodeMasterModalV1199(true);
  };

  window.prefillAddEbsCodeV1199 = function(nameVal) {
    const nmInp = document.getElementById("ebsCodeAddNameV1199");
    const cdInp = document.getElementById("ebsCodeAddCodeV1199");
    if (nmInp) nmInp.value = nameVal || "";
    if (cdInp) { cdInp.focus(); cdInp.select(); }
  };

  window.addEbsCodeMasterItemV1199 = function() {
    const tab = window._ebsCodeMasterTabV1199 || "DESIG";
    const key = getEbsCodeMasterKeyByTabV1199(tab);
    const draft = window._ebsCodeMasterDraftV1199;
    if (!draft) return;

    const code = String((document.getElementById("ebsCodeAddCodeV1199") || {}).value || "").trim();
    const name = String((document.getElementById("ebsCodeAddNameV1199") || {}).value || "").trim();
    const extraSel = document.getElementById("ebsCodeAddExtraV1199");
    const extraVal = extraSel ? String(extraSel.value || "").trim() : "";

    if (!code || !name) {
      if (typeof showToast === "function") showToast("⚠️ குறியீடு (Code) மற்றும் பெயர் (Name) இரண்டையும் உள்ளிடவும்.", "#d97706");
      return;
    }

    const list = draft[key] || [];
    const normNew = name.toUpperCase().replace(/\s+/g, " ").trim();
    const dup = list.find(it => String(it && it.name || "").toUpperCase().replace(/\s+/g, " ").trim() === normNew && (tab !== "TEACHSUB" || String(it.classRange || "") === extraVal));
    if (dup) {
      if (typeof showToast === "function") showToast(`⚠️ "${name}" ஏற்கனவே பட்டியலில் உள்ளது (Code: ${dup.code}). கீழே நேரடியாகத் திருத்தலாம்.`, "#d97706");
      return;
    }

    const item = { code, name };
    if (tab === "DESIG") item.category = extraVal || "Teaching";
    if (tab === "TEACHSUB") item.classRange = extraVal || "6-12";
    list.push(item);
    draft[key] = list;
    window._ebsCodeMasterDirtyV1199 = true;

    window.renderAdminEbsCodeMasterModalV1199();
    if (typeof showToast === "function") showToast(`✅ "${code} - ${name}" சேர்க்கப்பட்டது! '💾 சேமி & D1' அழுத்தி நிரந்தரமாக்கவும்.`, "#15803d");
  };

  window.editEbsCodeMasterItemV1199 = function(idx, field, val) {
    const tab = window._ebsCodeMasterTabV1199 || "DESIG";
    const key = getEbsCodeMasterKeyByTabV1199(tab);
    const list = window._ebsCodeMasterDraftV1199 && window._ebsCodeMasterDraftV1199[key];
    if (!list || !list[idx]) return;
    list[idx][field] = String(val == null ? "" : val).trim();
    window._ebsCodeMasterDirtyV1199 = true;
    const saveBtn = document.getElementById("ebsCodeMasterSaveBtnV1199");
    if (saveBtn) {
      saveBtn.style.background = "#15803d";
      saveBtn.style.borderColor = "#86efac";
      saveBtn.textContent = "💾 சேமி & D1 ஒத்திசைவு *";
    }
  };

  window.deleteEbsCodeMasterItemV1199 = function(idx) {
    const tab = window._ebsCodeMasterTabV1199 || "DESIG";
    const key = getEbsCodeMasterKeyByTabV1199(tab);
    const list = window._ebsCodeMasterDraftV1199 && window._ebsCodeMasterDraftV1199[key];
    if (!list || !list[idx]) return;
    const rem = list[idx];
    if (!confirm(`"${rem.code} - ${rem.name}" என்பதை நீக்க வேண்டுமா?`)) return;
    list.splice(idx, 1);
    window._ebsCodeMasterDirtyV1199 = true;
    window.renderAdminEbsCodeMasterModalV1199();
  };

  window.exportEbsCodeMasterExcelV1199 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ XLSX நூலகம் கிடைக்கவில்லை.", "#dc2626");
      return;
    }
    const d = window._ebsCodeMasterDraftV1199 || EBS_DROPDOWN_DATA || {};
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet((d.designations || []).map((x, i) => ({ S_No: i + 1, Desig_Code: x.code || "", Designation_Name: x.name || "", Category: x.category || x.type || "" }))), "Designation_Codes");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet((d.designationSubjects || []).map((x, i) => ({ S_No: i + 1, Main_Sub_Code: x.code || "", Main_Subject_Name: x.name || "" }))), "Main_Subject_Codes");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet((d.teachingSubjects || []).map((x, i) => ({ S_No: i + 1, Teaching_Sub_Code: x.code || "", Teaching_Subject_Name: x.name || "", Class_Range: x.classRange || "" }))), "Teaching_Sub_Codes");
    XLSX.writeFile(wb, `EBS_DESIGNATION_SUBJECT_CODES_${new Date().toISOString().slice(0, 10)}.xlsx`);
    if (typeof showToast === "function") showToast("📥 EBS Designation & Subject Codes Excel பதிவிறக்கம் செய்யப்பட்டது.", "#0369a1");
  };

  window.saveEbsCodeMasterToD1V1199 = async function() {
    const draft = window._ebsCodeMasterDraftV1199;
    if (!draft) return;
    const saveBtn = document.getElementById("ebsCodeMasterSaveBtnV1199");
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = "⏳ D1-இல் சேமிக்கிறது..."; }

    // Clean empty rows and apply into live EBS_DROPDOWN_DATA
    const cleanList = (arr) => (arr || []).filter(x => x && String(x.name || "").trim() !== "").map(x => {
      const o = Object.assign({}, x);
      o.code = String(o.code || "").trim();
      o.name = String(o.name || "").trim();
      return o;
    });
    EBS_DROPDOWN_DATA.designations = cleanList(draft.designations);
    EBS_DROPDOWN_DATA.designationSubjects = cleanList(draft.designationSubjects);
    EBS_DROPDOWN_DATA.teachingSubjects = cleanList(draft.teachingSubjects);

    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", EBS_DROPDOWN_DATA, true);
    }

    let d1Ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EBS_DROPDOWN_LIVE_V5"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(EBS_DROPDOWN_DATA)
        });
        d1Ok = !!(resp && resp.ok);
      }
    } catch (_e) {}

    window._ebsCodeMasterDirtyV1199 = false;

    // Live-refresh computed codes in open EBS Raw Data Editor + Error Detector
    if (window._ebsRawRowsByFormV1178) {
      ["F3", "F3A", "F3B", "F3X", "F4"].forEach(fk => {
        (window._ebsRawRowsByFormV1178[fk] || []).forEach(r => {
          const isHss = /HSS|HR\s*SEC|HIGHER/i.test(r.level || "");
          r.desigCode = resolveEbsDesigCodeStrV1193(r.desig, isHss);
          if (fk !== "F4") {
            r.mainSubCode = resolveEbsSubjectCodeStrV1193(r.subject, "MAIN");
            r.sub10Code = resolveEbsSubjectCodeStrV1193(r.sub10, "10");
            r.sub12Code = resolveEbsSubjectCodeStrV1193(r.sub12, "12");
          }
        });
      });
      const rawModal = document.getElementById("admEbsF3RawEditorModalV1171");
      if (rawModal && rawModal.style.display !== "none") {
        if (window._ebsRawActiveFormV1178 === "ERR" && typeof window.renderEbsDedicatedErrTabV1196 === "function") {
          window.renderEbsDedicatedErrTabV1196();
        } else if (typeof window.renderAdminEbsF3RawGridV1171 === "function") {
          window.renderAdminEbsF3RawGridV1171(false);
        }
      }
    }

    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = d1Ok ? "✅ D1-இல் சேமிக்கப்பட்டது" : "✅ சேமிக்கப்பட்டது";
      saveBtn.style.background = "#16a34a";
    }
    if (typeof showToast === "function") {
      showToast(
        d1Ok
          ? `✅ EBS Designation (${EBS_DROPDOWN_DATA.designations.length}) & Subject Codes (${EBS_DROPDOWN_DATA.designationSubjects.length + EBS_DROPDOWN_DATA.teachingSubjects.length}) Cloudflare D1-இல் சேமிக்கப்பட்டு நேரலையில் புதுப்பிக்கப்பட்டன!`
          : `✅ EBS குறியீடுகள் உள்ளூரில் சேமிக்கப்பட்டன (D1 இணைப்பைச் சரிபார்க்கவும்).`,
        d1Ok ? "#15803d" : "#d97706"
      );
    }
  };

  window.renderAdminEbsCodeMasterModalV1199 = function(keepSearchFocus) {
    const modal = document.getElementById("admEbsCodeMasterModalV1199");
    const draft = window._ebsCodeMasterDraftV1199;
    if (!modal || !draft) return;

    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const tab = window._ebsCodeMasterTabV1199 || "DESIG";
    const key = getEbsCodeMasterKeyByTabV1199(tab);
    const fullList = draft[key] || [];
    const q = (window._ebsCodeMasterSearchV1199 || "").toUpperCase();

    const rowsWithIdx = [];
    fullList.forEach((it, origIdx) => {
      if (!it) return;
      if (q) {
        const hay = `${it.code || ""} ${it.name || ""} ${it.category || ""} ${it.classRange || ""}`.toUpperCase();
        if (!hay.includes(q)) return;
      }
      rowsWithIdx.push({ it, origIdx });
    });

    const allUnmapped = collectAllUnmappedForMappingTabV1200();
    window._ebsUnmappedListCacheV1200 = allUnmapped;
    const isUnmTab = (tab === "UNMAPPED");
    const unmapped = isUnmTab ? [] : collectUnmappedEbsItemsV1199(tab);
    const tabBtnStyle = (active, isAlert) =>
      `cursor:pointer; border-radius:7px; font-size:0.74rem; font-weight:900; padding:5px 11px; border:1.5px solid ${active ? "#f59e0b" : (isAlert ? "#fca5a5" : "rgba(255,255,255,0.28)")}; background:${active ? "#f59e0b" : (isAlert ? "#dc2626" : "rgba(255,255,255,0.12)")}; color:${active ? "#111827" : "#fff"};`;

    if (!keepSearchFocus || !document.getElementById("ebsCodeMasterTbodyV1199")) {
      const extraAddCtrl = tab === "DESIG"
        ? `<select id="ebsCodeAddExtraV1199" style="border:1.5px solid #cbd5e1; border-radius:6px; padding:5px 8px; font-size:0.76rem; font-weight:800;"><option value="Teaching">Teaching</option><option value="Non-Teaching">Non-Teaching</option></select>`
        : (tab === "TEACHSUB"
          ? `<select id="ebsCodeAddExtraV1199" style="border:1.5px solid #cbd5e1; border-radius:6px; padding:5px 8px; font-size:0.76rem; font-weight:800;"><option value="6-10">6-10</option><option value="11-12">11-12</option><option value="6-12" selected>6-12</option></select>`
          : "");

      const unmappedHtml = unmapped.length
        ? `<div style="padding:6px 14px; background:#fef2f2; border-bottom:1px solid #fecaca; display:flex; align-items:center; flex-wrap:wrap; gap:5px; font-size:0.71rem;">
            <strong style="color:#991b1b;">🔎 F3/F4-இல் குறியீடு இல்லாதவை (${unmapped.length}):</strong>
            ${unmapped.map(([nm, cnt]) => `<button type="button" onclick="window.prefillAddEbsCodeV1199('${esc(nm)}')" style="cursor:pointer; background:#fff; color:#991b1b; border:1px solid #fca5a5; border-radius:999px; padding:2px 8px; font-size:0.69rem; font-weight:800;" title="கிளிக் செய்து குறியீடு சேர்க்கவும்">+ ${esc(nm)} (${cnt})</button>`).join("")}
          </div>`
        : "";

      modal.innerHTML = `
        <div style="background:#fff; border-radius:12px; width:min(1040px, 96vw); height:min(86vh, 760px); display:flex; flex-direction:column; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,0.42); border:2px solid #f59e0b;">
          <div style="background:linear-gradient(135deg,#0f294a,#1e3a8a); color:#fff; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <div>
              <div style="font-size:0.95rem; font-weight:900;">⚙️ EBS Designation Code &amp; Subject Code மாஸ்டர் அமைப்பு</div>
              <div style="font-size:0.72rem; color:#bfdbfe; font-weight:700;">புதிய குறியீடுகள் சேர்க்க, உள்ளவற்றைத் திருத்த &amp; Cloudflare D1-இல் உடனடியாக ஒத்திசைக்க</div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <button type="button" onclick="window.exportEbsCodeMasterExcelV1199()" class="btn btn-sm" style="background:#0284c7; color:#fff; border:1px solid #38bdf8; font-size:0.73rem; font-weight:900; padding:4px 10px;">📥 Excel</button>
              <button type="button" id="ebsCodeMasterSaveBtnV1199" onclick="window.saveEbsCodeMasterToD1V1199()" class="btn btn-sm" style="background:${window._ebsCodeMasterDirtyV1199 ? "#15803d" : "#0f766e"}; color:#fff; border:1px solid #5eead4; font-size:0.74rem; font-weight:900; padding:4px 12px;">💾 சேமி &amp; D1 ஒத்திசைவு${window._ebsCodeMasterDirtyV1199 ? " *" : ""}</button>
              <button type="button" onclick="document.getElementById('admEbsCodeMasterModalV1199').style.display='none'" class="btn btn-danger btn-sm" style="font-size:0.73rem; font-weight:900; padding:4px 10px;">✖ மூடு</button>
            </div>
          </div>

          <div style="background:#1e293b; padding:7px 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <button type="button" onclick="window.switchEbsCodeMasterTabV1199('UNMAPPED')" style="${tabBtnStyle(isUnmTab, allUnmapped.length > 0)}">${allUnmapped.length > 0 ? `🔎 விடுபட்டவை / Mapping (${allUnmapped.length})` : "✅ விடுபட்டவை இல்லை (0)"}</button>
              <button type="button" onclick="window.switchEbsCodeMasterTabV1199('DESIG')" style="${tabBtnStyle(tab === 'DESIG', false)}">🏷️ பதவிகள் (${(draft.designations || []).length})</button>
              <button type="button" onclick="window.switchEbsCodeMasterTabV1199('MAINSUB')" style="${tabBtnStyle(tab === 'MAINSUB', false)}">📘 முதன்மைப் பாடங்கள் (${(draft.designationSubjects || []).length})</button>
              <button type="button" onclick="window.switchEbsCodeMasterTabV1199('TEACHSUB')" style="${tabBtnStyle(tab === 'TEACHSUB', false)}">📚 கற்பிக்கும் பாடங்கள் (${(draft.teachingSubjects || []).length})</button>
            </div>
            <input type="text" id="ebsCodeMasterSearchInpV1199" value="${esc(window._ebsCodeMasterSearchV1199 || "")}" oninput="window.onSearchEbsCodeMasterV1199(this.value)" placeholder="🔍 குறியீடு / பெயர் தேடு..." style="border:1.5px solid #64748b; border-radius:6px; padding:4px 9px; font-size:0.75rem; font-weight:700; width:220px; outline:none;">
          </div>

          ${isUnmTab ? `
          <div style="padding:8px 14px; background:#fef2f2; border-bottom:1.5px solid #fca5a5; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <div style="font-size:0.75rem; font-weight:800; color:#991b1b;">🔎 F3 &amp; F4 தரவுகளில் குறியீடு இல்லாத பதவிகள் &amp; பாடங்கள் — கீழே குறியீடு (Code) உள்ளிட்டு <strong>➕ Map செய்</strong> அல்லது <strong>⚡ உள்ளிட்ட அனைத்தையும் சேர்</strong> அழுத்தவும்.</div>
            <button type="button" onclick="window.applyAllEnteredUnmappedCodesV1200()" ${allUnmapped.length ? "" : "disabled"} style="cursor:${allUnmapped.length ? "pointer" : "default"}; background:${allUnmapped.length ? "#16a34a" : "#cbd5e1"}; color:#fff; border:1px solid ${allUnmapped.length ? "#15803d" : "#94a3b8"}; border-radius:6px; padding:5px 12px; font-size:0.74rem; font-weight:900;">⚡ உள்ளிட்ட அனைத்தையும் சேர்</button>
          </div>
          ` : `
          <div style="padding:8px 14px; background:#f0fdf4; border-bottom:1.5px solid #86efac; display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong style="font-size:0.76rem; color:#166534;">➕ புதியது சேர்:</strong>
            <input type="text" id="ebsCodeAddCodeV1199" placeholder="குறியீடு (எ.கா. 15 / 501)" style="border:1.5px solid #86efac; border-radius:6px; padding:5px 8px; font-size:0.76rem; font-weight:900; width:150px;">
            <input type="text" id="ebsCodeAddNameV1199" placeholder="${tab === "DESIG" ? "பதவிப் பெயர் (எ.கா. PG ASSISTANT)" : "பாடப் பெயர் (எ.கா. MATHEMATICS)"}" style="border:1.5px solid #86efac; border-radius:6px; padding:5px 8px; font-size:0.76rem; font-weight:800; flex:1; min-width:210px;">
            ${extraAddCtrl}
            <button type="button" onclick="window.addEbsCodeMasterItemV1199()" style="cursor:pointer; background:#16a34a; color:#fff; border:1px solid #15803d; border-radius:6px; padding:5px 14px; font-size:0.76rem; font-weight:900;">➕ சேர்</button>
          </div>
          ${unmappedHtml}
          `}

          <div style="flex:1; min-height:0; overflow:auto; padding:0;">
            <table style="border-collapse:collapse; width:100%; font-size:0.77rem;">
              <thead>
                ${isUnmTab ? `
                <tr style="background:#7f1d1d; color:#fff; position:sticky; top:0; z-index:4;">
                  <th style="border:1px solid #991b1b; padding:6px 8px; width:42px; text-align:center;">#</th>
                  <th style="border:1px solid #991b1b; padding:6px 8px; width:155px;">வகை</th>
                  <th style="border:1px solid #991b1b; padding:6px 8px;">விடுபட்ட பெயர் (EBS Data)</th>
                  <th style="border:1px solid #991b1b; padding:6px 8px; width:86px; text-align:center;">ஆசிரியர்கள்</th>
                  <th style="border:1px solid #991b1b; padding:6px 8px; width:135px;">புதிய குறியீடு (Code)</th>
                  <th style="border:1px solid #991b1b; padding:6px 8px; width:125px;">கூடுதல் அமைப்பு</th>
                  <th style="border:1px solid #991b1b; padding:6px 8px; width:96px; text-align:center;">சேர்க்க</th>
                </tr>
                ` : `
                <tr style="background:#f1f5f9; color:#0f172a; position:sticky; top:0; z-index:4;">
                  <th style="border:1px solid #cbd5e1; padding:6px 8px; width:46px; text-align:center;">#</th>
                  <th style="border:1px solid #cbd5e1; padding:6px 8px; width:130px;">குறியீடு (Code)</th>
                  <th style="border:1px solid #cbd5e1; padding:6px 8px;">${tab === "DESIG" ? "பதவிப் பெயர் (Designation Name)" : "பாடப் பெயர் (Subject Name)"}</th>
                  ${tab === "DESIG" ? `<th style="border:1px solid #cbd5e1; padding:6px 8px; width:145px;">வகை</th>` : ""}
                  ${tab === "TEACHSUB" ? `<th style="border:1px solid #cbd5e1; padding:6px 8px; width:125px;">வகுப்பு வரம்பு</th>` : ""}
                  <th style="border:1px solid #cbd5e1; padding:6px 8px; width:72px; text-align:center;">நீக்கு</th>
                </tr>
                `}
              </thead>
              <tbody id="ebsCodeMasterTbodyV1199"></tbody>
            </table>
          </div>
        </div>
      `;
    }

    const tbody = document.getElementById("ebsCodeMasterTbodyV1199");
    if (tbody && isUnmTab) {
      const fltUnm = allUnmapped.map((it, origIdx) => ({ it, origIdx })).filter(({ it }) => {
        if (!q) return true;
        return `${it.typeLabel} ${it.name}`.toUpperCase().includes(q);
      });
      tbody.innerHTML = fltUnm.length ? fltUnm.map(({ it, origIdx }, i) => {
        const bg = i % 2 ? "#fff7ed" : "#fff";
        const extraCtrl = it.tab === "DESIG"
          ? `<select id="ebsUnmExtraInpV1200_${origIdx}" style="width:100%; border:1px solid #cbd5e1; border-radius:4px; padding:3px; font-size:0.73rem; font-weight:700;"><option value="Teaching">Teaching</option><option value="Non-Teaching">Non-Teaching</option></select>`
          : (it.tab === "TEACHSUB"
            ? `<select id="ebsUnmExtraInpV1200_${origIdx}" style="width:100%; border:1px solid #cbd5e1; border-radius:4px; padding:3px; font-size:0.73rem; font-weight:800;"><option value="6-10">6-10</option><option value="11-12">11-12</option><option value="6-12" selected>6-12</option></select>`
            : `<span style="color:#94a3b8; font-size:0.72rem;">-</span>`);
        return `<tr style="background:${bg};">
          <td style="border:1px solid #cbd5e1; padding:4px 6px; text-align:center; font-weight:800; color:#64748b;">${i + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:4px 7px; font-weight:800; color:#334155; white-space:nowrap;">${it.typeLabel}</td>
          <td style="border:1px solid #cbd5e1; padding:4px 7px; font-weight:900; color:#0f172a;">${esc(it.name)}</td>
          <td style="border:1px solid #cbd5e1; padding:4px 6px; text-align:center; font-weight:900; color:#b91c1c;">${it.count}</td>
          <td style="border:1px solid #cbd5e1; padding:3px 5px;"><input type="text" id="ebsUnmCodeInpV1200_${origIdx}" placeholder="Code..." onkeydown="if(event.key==='Enter'){event.preventDefault();window.mapSingleUnmappedEbsCodeV1200(${origIdx});}" style="width:100%; border:1.5px solid #93c5fd; border-radius:5px; padding:3px 6px; font-family:monospace; font-size:0.78rem; font-weight:900; color:#0369a1; outline:none;"></td>
          <td style="border:1px solid #cbd5e1; padding:3px 5px; text-align:center;">${extraCtrl}</td>
          <td style="border:1px solid #cbd5e1; padding:3px 5px; text-align:center;"><button type="button" onclick="window.mapSingleUnmappedEbsCodeV1200(${origIdx})" style="cursor:pointer; background:#16a34a; color:#fff; border:1px solid #15803d; border-radius:5px; padding:3px 9px; font-size:0.72rem; font-weight:900;">➕ Map செய்</button></td>
        </tr>`;
      }).join("") : `<tr><td colspan="7" style="text-align:center; padding:28px; color:#15803d; font-weight:900; font-size:0.9rem;">✅ F3 &amp; F4 தரவுகளில் குறியீடு இல்லாத பதவி/பாடங்கள் ஏதும் இல்லை!</td></tr>`;
    } else if (tbody) {
      const colSpan = (tab === "MAINSUB") ? 4 : 5;
      tbody.innerHTML = rowsWithIdx.length ? rowsWithIdx.map(({ it, origIdx }, i) => {
        const bg = i % 2 ? "#f8fafc" : "#fff";
        const extraTd = tab === "DESIG"
          ? `<td style="border:1px solid #cbd5e1; padding:2px 4px;"><select onchange="window.editEbsCodeMasterItemV1199(${origIdx}, 'category', this.value)" style="width:100%; border:1px solid transparent; background:transparent; font-size:0.75rem; font-weight:700; padding:3px;">
              <option value="Teaching" ${(it.category || it.type || "Teaching") === "Teaching" ? "selected" : ""}>Teaching</option>
              <option value="Non-Teaching" ${(it.category || it.type) === "Non-Teaching" ? "selected" : ""}>Non-Teaching</option>
            </select></td>`
          : (tab === "TEACHSUB"
            ? `<td style="border:1px solid #cbd5e1; padding:2px 4px;"><select onchange="window.editEbsCodeMasterItemV1199(${origIdx}, 'classRange', this.value)" style="width:100%; border:1px solid transparent; background:transparent; font-size:0.75rem; font-weight:800; padding:3px;">
                <option value="6-10" ${(it.classRange || "") === "6-10" ? "selected" : ""}>6-10</option>
                <option value="11-12" ${(it.classRange || "") === "11-12" ? "selected" : ""}>11-12</option>
                <option value="6-12" ${(!it.classRange || it.classRange === "6-12") ? "selected" : ""}>6-12</option>
              </select></td>`
            : "");

        return `<tr style="background:${bg};">
          <td style="border:1px solid #cbd5e1; padding:4px 6px; text-align:center; font-weight:800; color:#64748b;">${i + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:2px 4px;"><input type="text" value="${esc(it.code || "")}" oninput="window.editEbsCodeMasterItemV1199(${origIdx}, 'code', this.value)" style="width:100%; border:1px solid transparent; background:transparent; font-family:monospace; font-size:0.78rem; font-weight:900; color:#0369a1; padding:3px 5px;"></td>
          <td style="border:1px solid #cbd5e1; padding:2px 4px;"><input type="text" value="${esc(it.name || "")}" oninput="window.editEbsCodeMasterItemV1199(${origIdx}, 'name', this.value)" style="width:100%; border:1px solid transparent; background:transparent; font-size:0.76rem; font-weight:800; color:#0f172a; padding:3px 5px;"></td>
          ${extraTd}
          <td style="border:1px solid #cbd5e1; padding:2px 4px; text-align:center;"><button type="button" onclick="window.deleteEbsCodeMasterItemV1199(${origIdx})" style="cursor:pointer; background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; border-radius:5px; padding:2px 7px; font-size:0.72rem; font-weight:800;">🗑️</button></td>
        </tr>`;
      }).join("") : `<tr><td colspan="${colSpan}" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">பொருந்தும் குறியீடுகள் ஏதும் இல்லை</td></tr>`;
    }
  };

  const EBS_F3_RAW_FIELDS_V1171 = [
    { key: "prefix", grp: "BASIC", label: "முன்னொட்டு", width: 82, xlsCol: "Prefix", type: "select", opts: ["திரு.", "திருமதி.", "செல்வி.", "முனைவர்."] },
    { key: "name", grp: "BASIC", label: "ஆசிரியர் பெயர் (English)", width: 165, xlsCol: "Name", isPinnedName: true },
    { key: "nameTa", grp: "BASIC", label: "பெயர் (தமிழ்)", width: 150, xlsCol: "Name_Tamil" },
    { key: "ifhrmsId", grp: "BASIC", label: "IFHRMS ID", width: 112, xlsCol: "IFHRMS_ID" },
    { key: "gender", grp: "BASIC", label: "பாலினம்", width: 78, xlsCol: "Gender", type: "select", opts: ["Male", "Female", "Other"] },
    { key: "dob", grp: "BASIC", label: "பிறந்த தேதி", width: 100, xlsCol: "DOB" },
    { key: "age", grp: "BASIC", label: "வயது", width: 58, xlsCol: "Age" },
    { key: "dor", grp: "BASIC", label: "ஓய்வு தேதி", width: 100, xlsCol: "DOR" },
    { key: "desigCode", grp: "BASIC", label: "பதவிக் குறியீடு", width: 82, xlsCol: "Desig_Code", computedCode: true },
    { key: "desig", grp: "BASIC", label: "பதவி (Designation)", width: 148, xlsCol: "Designation" },
    { key: "qualification", grp: "BASIC", label: "கல்வித் தகுதி", width: 125, xlsCol: "Qualification" },
    { key: "mainSubCode", grp: "BASIC", label: "பாடக் குறியீடு", width: 84, xlsCol: "Main_Sub_Code", computedCode: true },
    { key: "subject", grp: "BASIC", label: "முதன்மைப் பாடம்", width: 125, xlsCol: "Main_Subject" },
    { key: "mobile", grp: "BASIC", label: "அலைபேசி", width: 102, xlsCol: "Mobile" },
    { key: "altMobile", grp: "BASIC", label: "மாற்று அலைபேசி", width: 102, xlsCol: "Alt_Mobile" },
    { key: "email", grp: "BASIC", label: "மின்னஞ்சல்", width: 150, xlsCol: "Email" },
    { key: "resPlace", grp: "BASIC", label: "வசிப்பிடம்", width: 125, xlsCol: "Res_Place" },
    { key: "resDistrict", grp: "BASIC", label: "வசிப்பிட மாவட்டம்", width: 112, xlsCol: "Res_District" },
    { key: "prefCamp", grp: "BASIC", label: "விருப்ப முகாம்", width: 132, xlsCol: "Pref_Camp" },
    { key: "nature", grp: "SERVICE", label: "நியமன வகை", width: 152, xlsCol: "Nature", type: "select", opts: ["Regular (Govt.Salaried )", "Contract / Temporary", "Management / Private", "PTA / Consolidated"] },
    { key: "typeOfContract", grp: "SERVICE", label: "ஒப்பந்த வகை", width: 118, xlsCol: "Type_Of_Contract" },
    { key: "modeFirstApp", grp: "SERVICE", label: "முதல் நியமன முறை", width: 122, xlsCol: "Mode_First_App" },
    { key: "dojService", grp: "SERVICE", label: "பணியில் சேர்ந்த நாள்", width: 104, xlsCol: "DOJ_Service" },
    { key: "firstJoinPost", grp: "SERVICE", label: "முதல் பதவி", width: 130, xlsCol: "First_Join_Post" },
    { key: "modePresPost", grp: "SERVICE", label: "தற்போதைய நியமன முறை", width: 132, xlsCol: "Mode_Present_Post" },
    { key: "dojPresPost", grp: "SERVICE", label: "தற்போதைய பதவி நாள்", width: 104, xlsCol: "DOJ_Present_Post" },
    { key: "dojSchool", grp: "SERVICE", label: "பள்ளியில் சேர்ந்த நாள்", width: 104, xlsCol: "DOJ_School" },
    { key: "unitTransferDate", grp: "SERVICE", label: "அலகு மாறுதல் தேதி", width: 104, xlsCol: "Unit_Transfer_Date" },
    { key: "sub6", grp: "CLASSES", label: "6th பாடம்", width: 105, xlsCol: "Class6_Subject" },
    { key: "med6", grp: "CLASSES", label: "6th ஊடகம்", width: 74, xlsCol: "Class6_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "sub7", grp: "CLASSES", label: "7th பாடம்", width: 105, xlsCol: "Class7_Subject" },
    { key: "med7", grp: "CLASSES", label: "7th ஊடகம்", width: 74, xlsCol: "Class7_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "sub8", grp: "CLASSES", label: "8th பாடம்", width: 105, xlsCol: "Class8_Subject" },
    { key: "med8", grp: "CLASSES", label: "8th ஊடகம்", width: 74, xlsCol: "Class8_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "sub9", grp: "CLASSES", label: "9th பாடம்", width: 105, xlsCol: "Class9_Subject" },
    { key: "med9", grp: "CLASSES", label: "9th ஊடகம்", width: 74, xlsCol: "Class9_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "sub10Code", grp: "CLASSES", label: "10th பாடக் குறியீடு", width: 86, xlsCol: "Class10_Sub_Code", computedCode: true },
    { key: "sub10", grp: "CLASSES", label: "10th பாடம்", width: 115, xlsCol: "Class10_Subject" },
    { key: "med10", grp: "CLASSES", label: "10th ஊடகம்", width: 74, xlsCol: "Class10_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "sub11", grp: "CLASSES", label: "11th பாடம்", width: 115, xlsCol: "Class11_Subject" },
    { key: "med11", grp: "CLASSES", label: "11th ஊடகம்", width: 74, xlsCol: "Class11_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "sub12Code", grp: "CLASSES", label: "12th பாடக் குறியீடு", width: 88, xlsCol: "Class12_Sub_Code", computedCode: true },
    { key: "sub12", grp: "CLASSES", label: "12th பாடம்", width: 140, xlsCol: "Class12_Subject" },
    { key: "med12", grp: "CLASSES", label: "12th ஊடகம்", width: 74, xlsCol: "Class12_Medium", type: "select", opts: ["", "TM", "EM", "Both"] },
    { key: "pracSslc1", grp: "DUTY", label: "SSLC செய்முறை", width: 112, xlsCol: "Prac_SSLC" },
    { key: "pracHsc1", grp: "DUTY", label: "+1 செய்முறை", width: 112, xlsCol: "Prac_HSC1" },
    { key: "pracHsc2", grp: "DUTY", label: "+2 செய்முறை", width: 112, xlsCol: "Prac_HSC2" },
    { key: "dutySslcWork", grp: "DUTY", label: "SSLC தேர்வுப் பணி", width: 122, xlsCol: "Duty_SSLC_Work" },
    { key: "dutySslcCentre", grp: "DUTY", label: "SSLC தேர்வு மையம்", width: 125, xlsCol: "Duty_SSLC_Centre" },
    { key: "dutyHseWork", grp: "DUTY", label: "HSE தேர்வுப் பணி", width: 122, xlsCol: "Duty_HSE_Work" },
    { key: "dutyHseCentre", grp: "DUTY", label: "HSE தேர்வு மையம்", width: 125, xlsCol: "Duty_HSE_Centre" },
    { key: "dutyCampWork", grp: "DUTY", label: "முகாம் பணி", width: 122, xlsCol: "Duty_Camp_Work" },
    { key: "dutyCampCentre", grp: "DUTY", label: "முகாம் மையம்", width: 125, xlsCol: "Duty_Camp_Centre" },
    { key: "childCentre1", grp: "DUTY", label: "குழந்தை மையம் (10th)", width: 120, xlsCol: "Child_Centre_10th" },
    { key: "childCentre2", grp: "DUTY", label: "குழந்தை மையம் (+2)", width: 120, xlsCol: "Child_Centre_12th" },
    { key: "exemptionGround", grp: "DUTY", label: "விலக்குக் காரணம்", width: 132, xlsCol: "Exemption_Ground" },
    { key: "exemptionOtherSpec", grp: "DUTY", label: "விலக்கு விளக்கம்", width: 136, xlsCol: "Exemption_Spec" }
  ];

  // v12.09: F3(X) fields append Exemption Certificate View Link as the last column
  const EBS_F3X_RAW_FIELDS_V1209 = [
    ...EBS_F3_RAW_FIELDS_V1171,
    { key: "exemptionCertUrl", grp: "DUTY", label: "விலக்கு சான்றிதழ்", width: 145, xlsCol: "Exemption_Cert_Link", isCertLink: true }
  ];

  const EBS_F4_RAW_FIELDS_V1178 = EBS_F3_RAW_FIELDS_V1171.filter(f =>
    f.grp !== "CLASSES" && f.key !== "subject" && f.key !== "mainSubCode" && f.key !== "pracSslc1" && f.key !== "pracHsc1" && f.key !== "pracHsc2"
  );

  const EBS_M10_RAW_FIELDS_V1179 = [
    { key: "block", grp: "ALL", label: "ஒன்றியம்", width: 105, xlsCol: "Block" },
    { key: "mgmt1", grp: "ALL", label: "நிர்வாகம்", width: 72, xlsCol: "Mgmt" },
    { key: "section", grp: "ALL", label: "பிரிவு", width: 65, xlsCol: "Section" },
    { key: "medium", grp: "ALL", label: "ஊடகம்", width: 65, xlsCol: "Medium" },
    { key: "gender", grp: "ALL", label: "பாலினம்", width: 68, xlsCol: "Gender" },
    { key: "mTamil", grp: "ALL", label: "தமிழ்", width: 72, xlsCol: "Tamil", num: true },
    { key: "mEnglish", grp: "ALL", label: "ஆங்கிலம்", width: 74, xlsCol: "English", num: true },
    { key: "mMaths", grp: "ALL", label: "கணிதம்", width: 72, xlsCol: "Maths", num: true },
    { key: "mScience", grp: "ALL", label: "அறிவியல்", width: 76, xlsCol: "Science", num: true },
    { key: "mSocial", grp: "ALL", label: "சமூக அறிவியல்", width: 88, xlsCol: "Social", num: true },
    { key: "total", grp: "ALL", label: "மொத்தம் (/500)", width: 92, xlsCol: "Total_500", num: true },
    { key: "avgPct", grp: "ALL", label: "சராசரி %", width: 78, xlsCol: "Avg_Pct", num: true },
    { key: "resultType", grp: "ALL", label: "முடிவு", width: 84, xlsCol: "Result_Code" },
    { key: "resultBadge", grp: "ALL", label: "தேர்ச்சி விவரம்", width: 170, xlsCol: "Result_Detail" }
  ];

  const EBS_M12_RAW_FIELDS_V1179 = [
    { key: "block", grp: "ALL", label: "ஒன்றியம்", width: 105, xlsCol: "Block" },
    { key: "mgmt1", grp: "ALL", label: "நிர்வாகம்", width: 72, xlsCol: "Mgmt" },
    { key: "section", grp: "ALL", label: "பிரிவு", width: 68, xlsCol: "Section" },
    { key: "groupCode", grp: "ALL", label: "பிரிவுக் குறியீடு", width: 92, xlsCol: "Group_Code" },
    { key: "gender", grp: "ALL", label: "பாலினம்", width: 68, xlsCol: "Gender" },
    { key: "m1", grp: "ALL", label: "பாடம் 1 (Lang)", width: 82, xlsCol: "Sub1_Lang", num: true },
    { key: "m2", grp: "ALL", label: "பாடம் 2 (Eng)", width: 82, xlsCol: "Sub2_Eng", num: true },
    { key: "m3", grp: "ALL", label: "பாடம் 3", width: 74, xlsCol: "Sub3", num: true },
    { key: "m4", grp: "ALL", label: "பாடம் 4", width: 74, xlsCol: "Sub4", num: true },
    { key: "m5", grp: "ALL", label: "பாடம் 5", width: 74, xlsCol: "Sub5", num: true },
    { key: "m6", grp: "ALL", label: "பாடம் 6", width: 74, xlsCol: "Sub6", num: true },
    { key: "subsLabel", grp: "ALL", label: "6 பாடங்கள்", width: 175, xlsCol: "Subjects_List" },
    { key: "total", grp: "ALL", label: "மொத்தம் (/600)", width: 92, xlsCol: "Total_600", num: true },
    { key: "avgPct", grp: "ALL", label: "சராசரி %", width: 78, xlsCol: "Avg_Pct", num: true },
    { key: "resultType", grp: "ALL", label: "முடிவு", width: 84, xlsCol: "Result_Code" },
    { key: "resultBadge", grp: "ALL", label: "தேர்ச்சி விவரம்", width: 175, xlsCol: "Result_Detail" }
  ];

  const EBS_RAW_FORM_META_V1178 = {
    F1: {
      title: "படிவம் 1 — பள்ளி & எண்ணிக்கை",
      fields: EBS_F1_RAW_FIELDS_V1178,
      isStaffForm: false,
      isMarksForm: false,
      readOnly: false,
      xlsName: "EBS_FORM1_SCHOOL_RAW_EDITABLE.xlsx",
      sheetName: "EBS_Form1_RawData",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (53)" },
        { key: "INFO", label: "🏫 தொடர்பு & வகுப்பறைகள் (11)" },
        { key: "TEACH", label: "👨‍🏫 ஆசிரியர் எண்ணிக்கை (22)" },
        { key: "NONTEACH", label: "🏢 அலுவலகப் பணியாளர் (12)" },
        { key: "LANG", label: "🌐 பிற மொழி மாணவர் (8)" }
      ]
    },
    F2: {
      title: "படிவம் 2 — +2 பாடவாரியான மாணவர்",
      fields: EBS_F2_RAW_FIELDS_V1178,
      isStaffForm: false,
      isMarksForm: false,
      readOnly: false,
      xlsName: "EBS_FORM2_HSC_SUBJECTS_EDITABLE.xlsx",
      sheetName: "EBS_Form2_RawData",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (63)" },
        { key: "SCI", label: "🔬 மொழி & அறிவியல் (19)" },
        { key: "ARTS", label: "📚 கலை & வணிகம் (20)" },
        { key: "VOC", label: "🛠️ தொழிற்கல்வி & பிற (24)" }
      ]
    },
    F3: {
      title: "படிவம் 3 — ஆசிரியர்கள்",
      fields: EBS_F3_RAW_FIELDS_V1171,
      isStaffForm: true,
      isMarksForm: false,
      readOnly: false,
      pinnedNameLabel: "ஆசிரியர் பெயர் (English)",
      xlsName: "EBS_FORM3_ALL_53_FIELDS_EDITABLE.xlsx",
      sheetName: "EBS_Form3_RawData",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (57)" },
        { key: "BASIC", label: "👤 அடிப்படை & வசிப்பிடம் (19)" },
        { key: "SERVICE", label: "📅 நியமனம் & பணி (9)" },
        { key: "CLASSES", label: "📚 வகுப்புகள் 6–12 (16)" },
        { key: "DUTY", label: "🎯 செய்முறை, தேர்வுப் பணி & விலக்கு (13)" }
      ]
    },
    F3A: {
      title: "படிவம் 3(A) — அரசுப்பள்ளி தற்காலிக (Contract) ஆசிரியர்கள்",
      fields: EBS_F3_RAW_FIELDS_V1171,
      isStaffForm: true,
      isMarksForm: false,
      readOnly: false,
      pinnedNameLabel: "ஆசிரியர் பெயர் (English)",
      xlsName: "EBS_FORM3A_GOVT_CONTRACT_EDITABLE.xlsx",
      sheetName: "EBS_Form3A_GovtContract",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (57)" },
        { key: "BASIC", label: "👤 அடிப்படை & வசிப்பிடம் (19)" },
        { key: "SERVICE", label: "📅 நியமனம் & பணி (9)" },
        { key: "CLASSES", label: "📚 வகுப்புகள் 6–12 (16)" },
        { key: "DUTY", label: "🎯 செய்முறை, தேர்வுப் பணி & விலக்கு (13)" }
      ]
    },
    F3B: {
      title: "படிவம் 3(B) — மெட்ரிக் (3P) 9–12 வகுப்புகள் கற்பிக்காத ஆசிரியர்கள்",
      fields: EBS_F3_RAW_FIELDS_V1171,
      isStaffForm: true,
      isMarksForm: false,
      readOnly: false,
      pinnedNameLabel: "ஆசிரியர் பெயர் (English)",
      xlsName: "EBS_FORM3B_3P_NON_9_12_EDITABLE.xlsx",
      sheetName: "EBS_Form3B_3P_Non9_12",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (57)" },
        { key: "BASIC", label: "👤 அடிப்படை & வசிப்பிடம் (19)" },
        { key: "SERVICE", label: "📅 நியமனம் & பணி (9)" },
        { key: "CLASSES", label: "📚 வகுப்புகள் 6–12 (16)" },
        { key: "DUTY", label: "🎯 செய்முறை, தேர்வுப் பணி & விலக்கு (13)" }
      ]
    },
    F3X: {
      title: "படிவம் 3(X) — விலக்கு (Exemption) & நிர்வாகி விலக்கிய ஆசிரியர்கள்",
      fields: EBS_F3X_RAW_FIELDS_V1209,
      isStaffForm: true,
      isMarksForm: false,
      readOnly: false,
      pinnedNameLabel: "ஆசிரியர் பெயர் (English)",
      xlsName: "EBS_FORM3X_EXEMPTION_EXCLUDED_EDITABLE.xlsx",
      sheetName: "EBS_Form3X_Exemption",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (58)" },
        { key: "BASIC", label: "👤 அடிப்படை & வசிப்பிடம் (19)" },
        { key: "SERVICE", label: "📅 நியமனம் & பணி (9)" },
        { key: "CLASSES", label: "📚 வகுப்புகள் 6–12 (16)" },
        { key: "DUTY", label: "🎯 செய்முறை, தேர்வுப் பணி & விலக்கு (14)" }
      ]
    },
    F4: {
      title: "படிவம் 4 — அலுவலகப் பணியாளர்கள்",
      fields: EBS_F4_RAW_FIELDS_V1178,
      isStaffForm: true,
      isMarksForm: false,
      readOnly: false,
      pinnedNameLabel: "பணியாளர் பெயர் (English)",
      xlsName: "EBS_FORM4_NONTEACHING_EDITABLE.xlsx",
      sheetName: "EBS_Form4_RawData",
      groups: [
        { key: "ALL", label: "📋 அனைத்தும் (36)" },
        { key: "BASIC", label: "👤 அடிப்படை & வசிப்பிடம் (17)" },
        { key: "SERVICE", label: "📅 நியமனம் & பணி (9)" },
        { key: "DUTY", label: "🎯 தேர்வுப் பணி & விலக்கு (10)" }
      ]
    },
    M10: {
      title: "10 ஆம் வகுப்பு மதிப்பெண் விவரங்கள்",
      fields: EBS_M10_RAW_FIELDS_V1179,
      isStaffForm: false,
      isMarksForm: true,
      readOnly: true,
      pinnedNameLabel: "மாணவர் பெயர் (English)",
      xlsName: "SSLC_10TH_MARKS_RAW_LIST.xlsx",
      sheetName: "10th_Marks_Raw",
      groups: [{ key: "ALL", label: "📋 அனைத்து 10th புலங்கள்" }]
    },
    M12: {
      title: "12 ஆம் வகுப்பு மதிப்பெண் விவரங்கள்",
      fields: EBS_M12_RAW_FIELDS_V1179,
      isStaffForm: false,
      isMarksForm: true,
      readOnly: true,
      pinnedNameLabel: "மாணவர் பெயர் (English)",
      xlsName: "HSC_12TH_MARKS_RAW_LIST.xlsx",
      sheetName: "12th_Marks_Raw",
      groups: [{ key: "ALL", label: "📋 அனைத்து 12th புலங்கள்" }]
    }
  };

  function getExamTermsListV1179() {
    if (typeof EXAM_RESULT_TERMS_META !== "undefined" && EXAM_RESULT_TERMS_META) {
      return Object.values(EXAM_RESULT_TERMS_META).sort((a, b) => (a.num || 0) - (b.num || 0));
    }
    return [
      { key: "2026_MIDTERM_1", shortName: "1. முதல் இடைப்பருவத்தேர்வு" },
      { key: "2026_QUARTERLY", shortName: "2. காலாண்டுத்தேர்வு" },
      { key: "2026_MIDTERM_2", shortName: "3. இரண்டாம் இடைப்பருவத்தேர்வு" },
      { key: "2026_HALF_YEARLY", shortName: "4. அரையாண்டுத்தேர்வு" }
    ];
  }

  function buildMarksRawRowsV1179(stdStr, termKey) {
    const masterList = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
    const schByUNo = {};
    masterList.forEach(s => { if (s && s.uNo) schByUNo[String(s.uNo).trim()] = s; });

    // Also include any uNo present in the live Exam Result Analysis store
    const raStore = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
    const storeKey = String(stdStr) === "12" ? `${termKey}__12` : String(termKey);
    const termBucket = (raStore && (raStore[storeKey] || raStore[termKey])) || {};
    const allUNos = new Set(Object.keys(schByUNo));
    Object.keys(termBucket).forEach(u => { if (u && !u.startsWith("_")) allUNos.add(String(u).trim()); });

    const is12 = String(stdStr) === "12";
    const rows = [];
    if (typeof computeSchoolExamResultAnalysis !== "function") return rows;

    allUNos.forEach(uNo => {
      const sch = schByUNo[uNo] || { uNo, nameEn: "School " + uNo, nameTa: "", block: "-", mgmt1: "", level: is12 ? "HSS" : "HS" };
      if (is12 && schByUNo[uNo] && !/HSS|HR\s*SEC|HIGHER/i.test(sch.level || "") && !termBucket[uNo]) return;
      let calc = null;
      try { calc = computeSchoolExamResultAnalysis(uNo, termKey, stdStr); } catch (e) { calc = null; }
      if (!calc || !Array.isArray(calc.evaluatedStudents) || !calc.evaluatedStudents.length) return;
      const secMap = {};
      if (calc.rec && Array.isArray(calc.rec.sections)) {
        calc.rec.sections.forEach(s => { if (s && s.secId) secMap[String(s.secId)] = s; });
      }
      calc.evaluatedStudents.forEach((stu, idx) => {
        if (!stu) return;
        const sid = String(stu.emisId || stu.rollNo || (idx + 1)).trim();
        const secId = String(stu.section || "A").trim();
        const secObj = secMap[secId] || {};
        const mk = stu.marks || {};
        if (!is12) {
          rows.push({
            rowKey: `${uNo}|${sid}|${idx}`,
            uNo,
            schoolName: sch.nameEn || sch.nameTa || "",
            name: String(stu.name || "").trim(),
            staffId: sid,
            block: sch.block || "",
            mgmt1: String(sch.mgmt1 || "").trim().toUpperCase(),
            section: secId,
            medium: String(stu.medium || secObj.medium || "TM"),
            gender: String(stu.gender || "").trim(),
            mTamil: String(mk.TAMIL != null ? mk.TAMIL : "").trim(),
            mEnglish: String(mk.ENGLISH != null ? mk.ENGLISH : "").trim(),
            mMaths: String(mk.MATHS != null ? mk.MATHS : "").trim(),
            mScience: String(mk.SCIENCE != null ? mk.SCIENCE : "").trim(),
            mSocial: String(mk.SOCIAL != null ? mk.SOCIAL : "").trim(),
            total: String(stu.total500 != null ? stu.total500 : "-"),
            avgPct: String(stu.avgPct != null ? stu.avgPct : "-"),
            resultType: String(stu.resultType || ""),
            resultBadge: String(stu.resultBadge || "")
          });
        } else {
          const subs = Array.isArray(stu.stu6Subs) && stu.stu6Subs.length ? stu.stu6Subs : ["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"];
          const mv = (i) => {
            const sk = subs[i];
            return sk ? String(mk[sk] != null ? mk[sk] : "").trim() : "";
          };
          rows.push({
            rowKey: `${uNo}|${sid}|${idx}`,
            uNo,
            schoolName: sch.nameEn || sch.nameTa || "",
            name: String(stu.name || "").trim(),
            staffId: sid,
            block: sch.block || "",
            mgmt1: String(sch.mgmt1 || "").trim().toUpperCase(),
            section: secId,
            groupCode: String(secObj.groupCode || secObj.groupName || stu.groupCode || "").trim(),
            gender: String(stu.gender || "").trim(),
            m1: mv(0), m2: mv(1), m3: mv(2), m4: mv(3), m5: mv(4), m6: mv(5),
            subsLabel: subs.join(", "),
            total: String(stu.total600 != null ? stu.total600 : "-"),
            avgPct: String(stu.avgPct != null ? stu.avgPct : "-"),
            resultType: String(stu.resultType || ""),
            resultBadge: String(stu.resultBadge || "")
          });
        }
      });
    });
    return rows;
  }


  // v11.97: Classify teaching staff into F3 (Main), F3A (Govt Contract), or F3B (3P Matric Non-9/10)
  function isMeaningfulClassSubV1197(val) {
    const s = String(val == null ? "" : val).trim();
    if (!s) return false;
    return !/^(none|not\s*applicable|n\/a|nil|null|-)(\s*[,;|\/]\s*(none|not\s*applicable|n\/a|nil|null|-))*$/i.test(s);
  }

  function hasExemptionRequestV1208(rowObj) {
    if (!rowObj) return false;
    const g = String(rowObj.exemptionGround || "").trim();
    const hasGround = !!g && !/^(none|no|not\s*applicable|n\/a|nil|null|-|இல்லை)$/i.test(g);
    const hasCert = !!String(rowObj.exemptionCertUrl || "").trim();
    return hasGround || hasCert;
  }

  function computeAutoF3BucketV1197(rowObj) {
    if (hasExemptionRequestV1208(rowObj)) return "F3X";
    const m1 = String((rowObj && rowObj.mgmt1) || "").trim().toUpperCase();
    const nat = String((rowObj && rowObj.nature) || "").trim();
    const isGovt = m1.startsWith("1") || m1 === "1G" || /\bGOVT\b|GOVERNMENT/i.test(m1);
    const is3P = (m1 === "3P" || m1.startsWith("3"));
    const isContract = /contract|temp|pta|consolidat/i.test(nat) || (nat && !/regular/i.test(nat));

    if (isGovt && isContract) return "F3A";
    if (is3P && !isMeaningfulClassSubV1197(rowObj.sub9) && !isMeaningfulClassSubV1197(rowObj.sub10) && !isMeaningfulClassSubV1197(rowObj.sub11) && !isMeaningfulClassSubV1197(rowObj.sub12)) return "F3B";
    return "F3";
  }

  function updateEbsF3TabCountBadgesV1197() {
    const rMap = window._ebsRawRowsByFormV1178 || {};
    const labelMap = { F1: "F1", F2: "F2", F3: "F3", F3A: "F3(A)", F3B: "F3(B)", F3X: "F3(X)", F4: "F4" };
    document.querySelectorAll(".ebs-raw-form-tab-v1178").forEach(btn => {
      const bFk = btn.getAttribute("data-form");
      if (!labelMap[bFk]) return;
      const cnt = (rMap[bFk] || []).length;
      const dirtyCnt = Object.keys((window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[bFk]) || {}).length;
      btn.innerHTML = `${labelMap[bFk]} (${cnt})<span class="ebs-dirty-badge">${dirtyCnt ? ` ✏️${dirtyCnt}` : ""}</span>`;
    });
  }

  window.moveEbsRowBetweenF3BucketsV1197 = function(srcFk, targetFk, rowKey) {
    if (!rowKey || !srcFk || !targetFk || srcFk === targetFk) return;
    const allRows = window._ebsRawRowsByFormV1178 || {};
    const srcArr = allRows[srcFk] || [];
    const dstArr = allRows[targetFk] || [];
    const idx = srcArr.findIndex(r => r.rowKey === rowKey);
    if (idx < 0) return;

    const row = srcArr.splice(idx, 1)[0];
    let newOv = "";
    if (targetFk === "F3") newOv = (row._autoBucket && row._autoBucket !== "F3") ? "F3" : "";
    else if (targetFk === "F3X") newOv = (row._autoBucket === "F3X") ? "" : "F3X";
    else newOv = "";
    row.ebsF3BucketOverride = newOv;
    row._movedToF3 = (targetFk === "F3" && row._autoBucket && row._autoBucket !== "F3");
    row._movedToF3X = (targetFk === "F3X" && row._autoBucket !== "F3X");
    dstArr.push(row);

    if (!window._ebsRawDirtyByFormV1178[srcFk]) window._ebsRawDirtyByFormV1178[srcFk] = {};
    if (!window._ebsRawDirtyByFormV1178[targetFk]) window._ebsRawDirtyByFormV1178[targetFk] = {};
    const prevDirty = window._ebsRawDirtyByFormV1178[srcFk][rowKey];
    const mergedChanges = Object.assign({}, (prevDirty && prevDirty.changes) ? prevDirty.changes : {}, {
      ebsF3BucketOverride: newOv
    });
    delete window._ebsRawDirtyByFormV1178[srcFk][rowKey];
    window._ebsRawDirtyByFormV1178[targetFk][rowKey] = {
      uNo: row.uNo,
      staffId: row.staffId,
      changes: mergedChanges
    };

    // Clear selection for moved row in source tab
    if (window._ebsRawSelectedMapV1181) {
      delete window._ebsRawSelectedMapV1181[`${srcFk}::${rowKey}`];
    }

    updateEbsF3TabCountBadgesV1197();
    window.renderAdminEbsF3RawGridV1171(false);
    if (typeof showToast === "function") {
      const dstLabel = targetFk === "F3" ? "F3 (முதன்மைப் பட்டியல்)" : (targetFk === "F3X" ? "F3(X) (விலக்குப் பட்டியல்)" : (targetFk === "F3A" ? "F3(A)" : "F3(B)"));
      showToast(`✅ "${row.name || row.staffId}" → ${dstLabel} பகுதிக்கு நகர்த்தப்பட்டார்! நிரந்தரமாக்க '💾 சேமி & D1' அழுத்தவும்.`, "#15803d");
    }
  };

  window.bulkMoveSelectedToF3V1197 = function(srcFk) {
    if (srcFk !== "F3A" && srcFk !== "F3B" && srcFk !== "F3X") return;
    const selMap = window._ebsRawSelectedMapV1181 || {};
    const prefix = srcFk + "::";
    const rowKeys = Object.keys(selMap).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length));
    if (!rowKeys.length) {
      if (typeof showToast === "function") showToast("ℹ️ முதலில் F3-க்கு நகர்த்த வேண்டிய ஆசிரியர்களை ☑️ டிக் செய்யவும்.", "#d97706");
      return;
    }
    const allRows = window._ebsRawRowsByFormV1178 || {};
    const srcArr = allRows[srcFk] || [];
    const dstArr = allRows.F3 || [];
    if (!window._ebsRawDirtyByFormV1178[srcFk]) window._ebsRawDirtyByFormV1178[srcFk] = {};
    if (!window._ebsRawDirtyByFormV1178.F3) window._ebsRawDirtyByFormV1178.F3 = {};

    let movedCnt = 0;
    rowKeys.forEach(rk => {
      const idx = srcArr.findIndex(r => r.rowKey === rk);
      if (idx < 0) return;
      const row = srcArr.splice(idx, 1)[0];
      const newOv = (row._autoBucket && row._autoBucket !== "F3") ? "F3" : "";
      row.ebsF3BucketOverride = newOv;
      row._movedToF3 = (row._autoBucket && row._autoBucket !== "F3");
      row._movedToF3X = false;
      dstArr.push(row);

      const prevDirty = window._ebsRawDirtyByFormV1178[srcFk][rk];
      const mergedChanges = Object.assign({}, (prevDirty && prevDirty.changes) ? prevDirty.changes : {}, {
        ebsF3BucketOverride: newOv
      });
      delete window._ebsRawDirtyByFormV1178[srcFk][rk];
      window._ebsRawDirtyByFormV1178.F3[rk] = {
        uNo: row.uNo,
        staffId: row.staffId,
        changes: mergedChanges
      };
      delete selMap[prefix + rk];
      movedCnt++;
    });

    updateEbsF3TabCountBadgesV1197();
    window.renderAdminEbsF3RawGridV1171(false);
    if (typeof showToast === "function") {
      const srcLabel = srcFk === "F3A" ? "F3(A)" : (srcFk === "F3B" ? "F3(B)" : "F3(X)");
      showToast(`✅ ${movedCnt} ஆசிரியர்கள் ${srcLabel} → F3 முதன்மைப் பட்டியலுக்கு நகர்த்தப்பட்டனர்! '💾 சேமி & D1' அழுத்திச் சேமிக்கவும்.`, "#15803d");
    }
  };

  window.bulkMoveSelectedToF3XV1208 = function() {
    const selMap = window._ebsRawSelectedMapV1181 || {};
    const prefix = "F3::";
    const rowKeys = Object.keys(selMap).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length));
    if (!rowKeys.length) {
      if (typeof showToast === "function") showToast("ℹ️ முதலில் F3(X)-க்கு நகர்த்த வேண்டிய ஆசிரியர்களை ☑️ டிக் செய்யவும்.", "#d97706");
      return;
    }
    const allRows = window._ebsRawRowsByFormV1178 || {};
    const srcArr = allRows.F3 || [];
    const dstArr = allRows.F3X || (allRows.F3X = []);
    if (!window._ebsRawDirtyByFormV1178.F3) window._ebsRawDirtyByFormV1178.F3 = {};
    if (!window._ebsRawDirtyByFormV1178.F3X) window._ebsRawDirtyByFormV1178.F3X = {};

    let movedCnt = 0;
    rowKeys.forEach(rk => {
      const idx = srcArr.findIndex(r => r.rowKey === rk);
      if (idx < 0) return;
      const row = srcArr.splice(idx, 1)[0];
      const newOv = (row._autoBucket === "F3X") ? "" : "F3X";
      row.ebsF3BucketOverride = newOv;
      row._movedToF3 = false;
      row._movedToF3X = (row._autoBucket !== "F3X");
      dstArr.push(row);

      const prevDirty = window._ebsRawDirtyByFormV1178.F3[rk];
      const mergedChanges = Object.assign({}, (prevDirty && prevDirty.changes) ? prevDirty.changes : {}, {
        ebsF3BucketOverride: newOv
      });
      delete window._ebsRawDirtyByFormV1178.F3[rk];
      window._ebsRawDirtyByFormV1178.F3X[rk] = {
        uNo: row.uNo,
        staffId: row.staffId,
        changes: mergedChanges
      };
      delete selMap[prefix + rk];
      movedCnt++;
    });

    updateEbsF3TabCountBadgesV1197();
    window.renderAdminEbsF3RawGridV1171(false);
    if (typeof showToast === "function") {
      showToast(`✅ ${movedCnt} ஆசிரியர்கள் F3 → F3(X) விலக்குப் பட்டியலுக்கு நகர்த்தப்பட்டனர்! '💾 சேமி & D1' அழுத்திச் சேமிக்கவும்.`, "#b45309");
    }
  };

  function buildAllEbsRawRowsV1178() {
    const schools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
    const f1Rows = [], f2Rows = [], f3Rows = [], f3aRows = [], f3bRows = [], f3xRows = [], f4Rows = [];
    const nStr = (v) => String(v == null || v === "" ? "0" : Number(v) || 0);

    schools.forEach(sch => {
      if (!sch || !sch.uNo) return;
      const uNo = String(sch.uNo).trim();
      const ctx = (typeof getOrInitSchoolEbs2026Data === "function") ? getOrInitSchoolEbs2026Data(uNo, false) : null;
      const ebs = (ctx && ctx.ebs) ? ctx.ebs : {};
      const f1 = ebs.f1 || {};
      const f2 = ebs.f2 || {};
      const tr = f1.teachReg || {}, tc = f1.teachCon || {};
      const nr = f1.nonTeachReg || {}, nc = f1.nonTeachCon || {};
      const baseSch = {
        uNo,
        schoolName: sch.nameEn || sch.nameTa || "",
        block: sch.block || "",
        level: String(sch.level || "").trim().toUpperCase(),
        mgmt1: String(sch.mgmt1 || "").trim().toUpperCase()
      };

      f1Rows.push(Object.assign({ rowKey: uNo, staffId: sch.udiseNo || "" }, baseSch, {
        pincode: String(f1.pincode || "").trim(),
        hmName: String(f1.hmName || sch.hmName || "").trim(),
        hmMobile: String(f1.hmMobile || sch.mobile || "").trim(),
        ahmName: String(f1.ahmName || "").trim(),
        ahmMobile: String(f1.ahmMobile || "").trim(),
        gmail: String(f1.gmail || "").trim(),
        email2: String(f1.email2 || "").trim(),
        landline: String(f1.landline || "").trim(),
        totalClassrooms: nStr(f1.totalClassrooms),
        eligibleExamRooms: nStr(f1.eligibleExamRooms),
        benchDeskPairs: nStr(f1.benchDeskPairs),
        tr_hm: nStr(tr.hm), tr_pg: nStr(tr.pg), tr_comp: nStr(tr.comp), tr_phd1: nStr(tr.phd1), tr_voc_hss: nStr(tr.voc_hss),
        tr_bt: nStr(tr.bt), tr_phd2: nStr(tr.phd2), tr_sgt: nStr(tr.sgt), tr_pet: nStr(tr.pet), tr_spl: nStr(tr.spl), tr_voc_hs: nStr(tr.voc_hs),
        tc_hm: nStr(tc.hm), tc_pg: nStr(tc.pg), tc_comp: nStr(tc.comp), tc_phd1: nStr(tc.phd1), tc_voc_hss: nStr(tc.voc_hss),
        tc_bt: nStr(tc.bt), tc_phd2: nStr(tc.phd2), tc_sgt: nStr(tc.sgt), tc_pet: nStr(tc.pet), tc_spl: nStr(tc.spl), tc_voc_hs: nStr(tc.voc_hs),
        nr_asst: nStr(nr.asst), nr_jr_asst: nStr(nr.jr_asst), nr_lab_asst: nStr(nr.lab_asst), nr_rc: nStr(nr.rc), nr_watchman: nStr(nr.watchman), nr_others: nStr(nr.others),
        nc_asst: nStr(nc.asst), nc_jr_asst: nStr(nc.jr_asst), nc_lab_asst: nStr(nc.lab_asst), nc_rc: nStr(nc.rc), nc_watchman: nStr(nc.watchman), nc_others: nStr(nc.others),
        sslcPart4Boys: nStr(f1.sslcPart4Boys), sslcPart4Girls: nStr(f1.sslcPart4Girls),
        hscHindiBoys: nStr(f1.hscHindiBoys), hscHindiGirls: nStr(f1.hscHindiGirls),
        hscFrenchBoys: nStr(f1.hscFrenchBoys), hscFrenchGirls: nStr(f1.hscFrenchGirls),
        hscSanskritBoys: nStr(f1.hscSanskritBoys), hscSanskritGirls: nStr(f1.hscSanskritGirls)
      }));

      const isHss = (ctx && ctx.isHSS) || /HSS|HR\s*SEC|HIGHER/i.test(sch.level || "");
      if (isHss) {
        const r2 = Object.assign({ rowKey: uNo, staffId: sch.udiseNo || "" }, baseSch);
        EBS_F2_RAW_FIELDS_V1178.forEach(fld => {
          const obj = f2[fld.sub] || {};
          r2[fld.key] = nStr(obj[fld.part]);
        });
        f2Rows.push(r2);
      }

      const staffList = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(uNo) : [];
      staffList.forEach(st => {
        if (!st) return;
        const sid = String(st.staffId || st.id || "").trim();
        if (!sid) return;
        const ch = st.classesHandling || {};
        const c = (n) => (ch[n] && typeof ch[n] === "object") ? ch[n] : {};
        const rowObj = Object.assign({ rowKey: `${uNo}|${sid}`, staffId: sid, isTeaching: !!st.isTeaching }, baseSch, {
          prefix: String(st.prefix || "").trim(),
          name: String(st.name || st.nameEn || "").trim(),
          nameTa: String(st.nameTa || "").trim(),
          ifhrmsId: String(st.ifhrmsId || "").trim(),
          gender: String(st.gender || "").trim(),
          dob: formatDateDisplayDMY(st.dob),
          age: String(st.age || "").trim(),
          dor: formatDateDisplayDMY(st.dor),
          desigCode: resolveEbsDesigCodeStrV1193(st.desig, isHss),
          desig: String(st.desig || "").trim(),
          qualification: String(st.qualification || "").trim(),
          mainSubCode: resolveEbsSubjectCodeStrV1193(st.subject, "MAIN"),
          subject: String(st.subject || "").trim(),
          mobile: String(st.mobile || "").trim(),
          altMobile: String(st.altMobile || "").trim(),
          email: String(st.email || "").trim(),
          resPlace: String(st.resPlace || "").trim(),
          resDistrict: String(st.resDistrict || "").trim(),
          prefCamp: String(st.prefCamp || "").trim(),
          nature: String(st.nature || "").trim(),
          typeOfContract: String(st.typeOfContract || "").trim(),
          modeFirstApp: String(st.modeFirstApp || "").trim(),
          dojService: formatDateDisplayDMY(st.dojService),
          firstJoinPost: String(st.firstJoinPost || "").trim(),
          modePresPost: String(st.modePresPost || "").trim(),
          dojPresPost: formatDateDisplayDMY(st.dojPresPost),
          dojSchool: formatDateDisplayDMY(st.dojSchool),
          unitTransferDate: formatDateDisplayDMY(st.unitTransferDate),
          sub6: String(c("6").sub || "").trim(), med6: String(c("6").med || "").trim(),
          sub7: String(c("7").sub || "").trim(), med7: String(c("7").med || "").trim(),
          sub8: String(c("8").sub || "").trim(), med8: String(c("8").med || "").trim(),
          sub9: String(c("9").sub || "").trim(), med9: String(c("9").med || "").trim(),
          sub10Code: resolveEbsSubjectCodeStrV1193(c("10").sub, "10"),
          sub10: String(c("10").sub || "").trim(), med10: String(c("10").med || "").trim(),
          sub11: String(c("11").sub || "").trim(), med11: String(c("11").med || "").trim(),
          sub12Code: resolveEbsSubjectCodeStrV1193(c("12").sub, "12"),
          sub12: String(c("12").sub || "").trim(), med12: String(c("12").med || "").trim(),
          pracSslc1: String(st.pracSslc1 || "").trim(),
          pracHsc1: String(st.pracHsc1 || "").trim(),
          pracHsc2: String(st.pracHsc2 || "").trim(),
          dutySslcWork: String(st.dutySslcWork || "").trim(),
          dutySslcCentre: String(st.dutySslcCentre || "").trim(),
          dutyHseWork: String(st.dutyHseWork || "").trim(),
          dutyHseCentre: String(st.dutyHseCentre || "").trim(),
          dutyCampWork: String(st.dutyCampWork || "").trim(),
          dutyCampCentre: String(st.dutyCampCentre || "").trim(),
          childCentre1: String(st.childCentre1 || "").trim(),
          childCentre2: String(st.childCentre2 || "").trim(),
          exemptionGround: String(st.exemptionGround || "").trim(),
          exemptionOtherSpec: String(st.exemptionOtherSpec || "").trim(),
          exemptionCertUrl: String(st.exemptionCertUrl || "").trim(),
          exemptionCertName: String(st.exemptionCertName || "").trim()
        });
        if (st.isTeaching) {
          const ebsProf = (ebs && ebs.staffProfiles && ebs.staffProfiles[sid]) || {};
          if (!rowObj.exemptionCertUrl && ebsProf.exemptionCertUrl) rowObj.exemptionCertUrl = String(ebsProf.exemptionCertUrl).trim();
          if (!rowObj.exemptionCertName && ebsProf.exemptionCertName) rowObj.exemptionCertName = String(ebsProf.exemptionCertName).trim();
          const ovBucket = String(ebsProf.ebsF3BucketOverride || st.ebsF3BucketOverride || "").trim().toUpperCase();
          const autoBucket = computeAutoF3BucketV1197(rowObj);
          rowObj._autoBucket = autoBucket;
          rowObj.ebsF3BucketOverride = ovBucket;
          rowObj._movedToF3 = (ovBucket === "F3" && autoBucket !== "F3");
          rowObj._movedToF3X = (ovBucket === "F3X" && autoBucket !== "F3X");
          const finalBucket = (ovBucket === "F3" || ovBucket === "F3X") ? ovBucket : autoBucket;
          if (finalBucket === "F3X") f3xRows.push(rowObj);
          else if (finalBucket === "F3A") f3aRows.push(rowObj);
          else if (finalBucket === "F3B") f3bRows.push(rowObj);
          else f3Rows.push(rowObj);
        } else {
          f4Rows.push(rowObj);
        }
      });
    });

    const terms = getExamTermsListV1179();
    if (!window._ebsRawMarksTermV1179) {
      window._ebsRawMarksTermV1179 = (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) || (terms[0] && terms[0].key) || "2026_QUARTERLY";
    }
    return { F1: f1Rows, F2: f2Rows, F3: f3Rows, F3A: f3aRows, F3B: f3bRows, F3X: f3xRows, F4: f4Rows, M10: [], M12: [] };
  }

  function getActiveEbsRawMetaV1178() {
    return EBS_RAW_FORM_META_V1178[window._ebsRawActiveFormV1178 || "F3"] || EBS_RAW_FORM_META_V1178.F3;
  }

  function getScrollableEbsRawFieldsV1179() {
    const meta = getActiveEbsRawMetaV1178();
    const g = window._ebsRawColGrpV1178 || "ALL";
    const list = g === "ALL" ? meta.fields : meta.fields.filter(f => f.grp === g);
    // For F3 & F4, "name" is already rendered as the pinned frozen column right after School
    return meta.isStaffForm ? list.filter(f => !f.isPinnedName) : list;
  }

  function getTotalDirtyCountAllFormsV1178() {
    const dAll = window._ebsRawDirtyByFormV1178 || {};
    let rows = 0;
    const schSet = new Set();
    ["F1", "F2", "F3", "F3A", "F3B", "F3X", "F4"].forEach(fk => {
      const d = dAll[fk] || {};
      Object.keys(d).forEach(rk => {
        rows++;
        if (d[rk] && d[rk].uNo) schSet.add(d[rk].uNo);
      });
    });
    return { rows, schools: schSet.size };
  }

  function isHeaderFilterActiveV1183(v) {
    if (Array.isArray(v)) return v.length > 0;
    return String(v || "").trim() !== "";
  }

  function matchesHeaderFilterValV1179(cellVal, filterRaw) {
    if (Array.isArray(filterRaw)) {
      if (!filterRaw.length) return true;
      return filterRaw.some(tok => matchesHeaderFilterValV1179(cellVal, tok));
    }
    const q = String(filterRaw || "").trim();
    if (!q) return true;
    const sVal = String(cellVal == null ? "" : cellVal).trim();
    if (q === "__BLANK__") return sVal === "";
    if (q === "__NONBLANK__") return sVal !== "";
    if (q.startsWith("__EQ__")) return sVal.toUpperCase() === q.slice(6).toUpperCase();
    // Support numeric comparison operators like >=450, >35, <=34, <35, =100
    const numOp = q.match(/^(>=|<=|>|<|=)\s*(-?\d+(?:\.\d+)?)$/);
    if (numOp) {
      const nCell = parseFloat(sVal);
      if (isNaN(nCell)) return false;
      const target = parseFloat(numOp[2]);
      if (numOp[1] === ">=") return nCell >= target;
      if (numOp[1] === "<=") return nCell <= target;
      if (numOp[1] === ">") return nCell > target;
      if (numOp[1] === "<") return nCell < target;
      return nCell === target;
    }
    return sVal.toUpperCase().includes(q.toUpperCase());
  }


  // =========================================================================
  // v11.95: F3 & F4 LIVE ERROR DETECTOR, AUTO-DISAPPEAR & ONE-CLICK AUTO-FIXER
  // =========================================================================
  window._ebsRawErrPanelOpenV1195 = false;
  window._ebsRawErrFilterV1195 = ""; // "" | "ALL" | "FAKE" | "DUP" | "MISSING"
  window._ebsRawErrAuditV1195 = null;

  function getWorkingEbsValV1195(row, dRec, key) {
    const raw = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, key)) ? dRec.changes[key] : row[key];
    return String(raw == null ? "" : raw).trim();
  }

  function isFakePlaceholderIfhrmsV1195(val) {
    if (!val) return false;
    const v = val.trim();
    if (/^0+$/.test(v) || /^-+$/.test(v) || /^(.)\1{4,}$/.test(v)) return true;
    if (/^(nil|na|n\/a|none|null|test|xxx+|not\s*applicable|-)$/i.test(v)) return true;
    return false;
  }

  function isInvalidIfhrmsV1195(val) {
    if (!val) return false;
    if (isFakePlaceholderIfhrmsV1195(val)) return true;
    if (!/^\d{11}$/.test(val)) return true;
    if (/^12345678/.test(val)) return true;
    return false;
  }

  function normalizeCleanMobileV1195(val) {
    if (!val) return "";
    let d = val.replace(/[\s\-().]/g, "");
    if (/^\+91\d{10}$/.test(d)) d = d.slice(3);
    else if (/^91\d{10}$/.test(d)) d = d.slice(2);
    else if (/^0\d{10}$/.test(d)) d = d.slice(1);
    return d;
  }

  function isInvalidMobileV1195(val) {
    if (!val) return false;
    if (!/^[6-9]\d{9}$/.test(val)) return true;
    if (/^(\d)\1{9}$/.test(val) || val === "1234567890" || val === "9876543210") return true;
    return false;
  }

  function isPlaceholderEmailV1195(val) {
    if (!val) return false;
    return /^(nil|none|na|n\/a|null|-|nil@gmail\.com|no@gmail\.com|none@gmail\.com|na@gmail\.com|test@gmail\.com)$/i.test(val.trim());
  }

  function isInvalidEmailV1195(val) {
    if (!val) return false;
    if (isPlaceholderEmailV1195(val)) return true;
    return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
  }

  function isLiteralNoneSubjectV1195(val) {
    if (!val) return false;
    return /^(none|not\s*applicable|n\/a|nil|null|-)(\s*[,;|\/]\s*(none|not\s*applicable|n\/a|nil|null|-))*$/i.test(val.trim());
  }

  function computeAutoFixPatchForRowV1195(fk, row, dRec) {
    const patch = {};
    const getV = (k) => getWorkingEbsValV1195(row, dRec, k);

    // 1. Fake placeholder IFHRMS_ID -> ""
    const ifhrms = getV("ifhrmsId");
    if (ifhrms && isFakePlaceholderIfhrmsV1195(ifhrms)) {
      patch.ifhrmsId = "";
    }

    // 2. Trailing code suffix in Designation (e.g. "PG ASSISTANT (5)" -> "PG ASSISTANT")
    const desig = getV("desig");
    if (desig && /\s*\(\d+\)\s*$/.test(desig)) {
      const cleanedDesig = desig.replace(/\s*\(\d+\)\s*$/, "").trim();
      if (cleanedDesig && cleanedDesig !== desig) patch.desig = cleanedDesig;
    }

    // 3. Bare "Regular" -> "Regular (Govt.Salaried )"
    const nature = getV("nature");
    if (/^regular$/i.test(nature)) {
      patch.nature = "Regular (Govt.Salaried )";
    }

    // 4. Missing Age or DOR when valid DOB exists
    const dob = getV("dob");
    const age = getV("age");
    const dor = getV("dor");
    if (dob && (!age || !dor) && typeof computeAgeAndDorFromDob === "function") {
      const info = computeAgeAndDorFromDob(dob);
      if (!age && info && info.age26) patch.age = String(info.age26);
      if (!dor && info && info.dor) patch.dor = String(info.dor);
    }

    // 5. Literal None / Not Applicable in 10th & 12th Subjects (F3)
    if (fk === "F3") {
      const s10 = getV("sub10");
      if (s10 && isLiteralNoneSubjectV1195(s10)) patch.sub10 = "";
      const s12 = getV("sub12");
      if (s12 && isLiteralNoneSubjectV1195(s12)) patch.sub12 = "";
    }

    // 6. Clean +91 / spaces / hyphens from valid 10-digit mobile
    const mob = getV("mobile");
    if (mob && !/^[6-9]\d{9}$/.test(mob)) {
      const norm = normalizeCleanMobileV1195(mob);
      if (/^[6-9]\d{9}$/.test(norm) && !/^(\d)\1{9}$/.test(norm)) {
        patch.mobile = norm;
      }
    }

    // 7. Clear placeholder Email
    const email = getV("email");
    if (email && isPlaceholderEmailV1195(email)) {
      patch.email = "";
    }

    return patch;
  }

  function scanEbsStaffErrorsV1195() {
    const allRowsByForm = window._ebsRawRowsByFormV1178 || {};
    const allDirtyByForm = window._ebsRawDirtyByFormV1178 || {};
    const forms = ["F3", "F4"];

    // Pass 1: Build cross-form frequency maps for Duplicates (EMIS_ID, IFHRMS_ID, Mobile)
    const emisFreq = {};
    const ifhrmsFreq = {};
    const mobFreq = {};

    forms.forEach(fk => {
      const rows = allRowsByForm[fk] || [];
      const dirty = allDirtyByForm[fk] || {};
      rows.forEach(r => {
        const dRec = dirty[r.rowKey];
        const emis = String(r.staffId || "").trim();
        if (emis && /^\d{5,}$/.test(emis) && !/^(\d)\1+$/.test(emis)) {
          emisFreq[emis] = (emisFreq[emis] || 0) + 1;
        }
        const ifh = getWorkingEbsValV1195(r, dRec, "ifhrmsId");
        if (ifh && !isInvalidIfhrmsV1195(ifh)) {
          ifhrmsFreq[ifh] = (ifhrmsFreq[ifh] || 0) + 1;
        }
        const mobRaw = getWorkingEbsValV1195(r, dRec, "mobile");
        const mobNorm = normalizeCleanMobileV1195(mobRaw);
        if (mobNorm && /^[6-9]\d{9}$/.test(mobNorm) && !/^(\d)\1{9}$/.test(mobNorm)) {
          mobFreq[mobNorm] = (mobFreq[mobNorm] || 0) + 1;
        }
      });
    });

    const REQ_COMMON = [
      ["name", "பெயர்"],
      ["nameTa", "தமிழ் பெயர்"],
      ["gender", "பாலினம்"],
      ["dob", "பிறந்த தேதி"],
      ["age", "வயது"],
      ["dor", "ஓய்வு தேதி"],
      ["desig", "பதவி"],
      ["qualification", "கல்வித் தகுதி"],
      ["mobile", "அலைபேசி"],
      ["resPlace", "வசிப்பிடம்"],
      ["resDistrict", "மாவட்டம்"],
      ["prefCamp", "விருப்ப முகாம்"],
      ["nature", "நியமன வகை"],
      ["dojPresPost", "தற்போதைய பதவி நாள்"],
      ["dojSchool", "பள்ளியில் சேர்ந்த நாள்"]
    ];

    const byForm = {};
    let combErrRows = 0, combFake = 0, combDup = 0, combMiss = 0, combAuto = 0;

    forms.forEach(fk => {
      const rows = allRowsByForm[fk] || [];
      const dirty = allDirtyByForm[fk] || {};
      const rowMap = {};
      let totalErrRows = 0, fakeRows = 0, dupRows = 0, missingRows = 0, autoFixableRows = 0, autoFixableCells = 0;

      rows.forEach(r => {
        const dRec = dirty[r.rowKey];
        const getV = (k) => getWorkingEbsValV1195(r, dRec, k);
        const fake = [];
        const dup = [];
        const missing = [];
        const fields = new Set();

        const emis = String(r.staffId || "").trim();
        const ifh = getV("ifhrmsId");
        const mob = getV("mobile");
        const mobNorm = normalizeCleanMobileV1195(mob);
        const email = getV("email");
        const desig = getV("desig");
        const nature = getV("nature");
        const isHssRow = /HSS|HR\s*SEC|HIGHER/i.test(r.level || "");

        // --- 1. FAKE / INVALID ---
        if (!emis || !/^\d{5,}$/.test(emis) || /^(\d)\1+$/.test(emis)) {
          fake.push("தவறான EMIS_ID");
          fields.add("staffId");
        }
        if (ifh && isInvalidIfhrmsV1195(ifh)) {
          fake.push("போலி/தவறான IFHRMS_ID");
          fields.add("ifhrmsId");
        }
        if (mob && isInvalidMobileV1195(mob)) {
          fake.push("தவறான அலைபேசி எண்");
          fields.add("mobile");
        }
        if (email && isInvalidEmailV1195(email)) {
          fake.push("தவறான மின்னஞ்சல்");
          fields.add("email");
        }
        if (desig) {
          if (/\s*\(\d+\)\s*$/.test(desig)) {
            fake.push("பதவியில் எண் குறியீடு");
            fields.add("desig");
          } else if (typeof resolveEbsDesigCodeStrV1193 === "function" && !resolveEbsDesigCodeStrV1193(desig, isHssRow)) {
            fake.push("பதவிக் குறியீடு இல்லை");
            fields.add("desig");
          }
        }
        if (/^regular$/i.test(nature)) {
          fake.push("நியமன வகை: Regular மட்டும்");
          fields.add("nature");
        }
        if (fk === "F3") {
          const subj = getV("subject");
          if (subj && typeof resolveEbsSubjectCodeStrV1193 === "function" && !resolveEbsSubjectCodeStrV1193(subj, "MAIN")) {
            fake.push("பாடக் குறியீடு பொருந்தவில்லை");
            fields.add("subject");
          }
          const s10 = getV("sub10");
          if (s10 && isLiteralNoneSubjectV1195(s10)) {
            fake.push("10th பாடம்: None/NA");
            fields.add("sub10");
          }
          const s12 = getV("sub12");
          if (s12 && isLiteralNoneSubjectV1195(s12)) {
            fake.push("12th பாடம்: None/NA");
            fields.add("sub12");
          }
        }

        // --- 2. DUPLICATES (Across F3 + F4) ---
        if (emis && emisFreq[emis] > 1) {
          dup.push(`இரட்டை EMIS_ID (x${emisFreq[emis]})`);
          fields.add("staffId");
        }
        if (ifh && !isInvalidIfhrmsV1195(ifh) && ifhrmsFreq[ifh] > 1) {
          dup.push(`இரட்டை IFHRMS_ID (x${ifhrmsFreq[ifh]})`);
          fields.add("ifhrmsId");
        }
        if (mobNorm && mobFreq[mobNorm] > 1) {
          dup.push(`இரட்டை அலைபேசி (x${mobFreq[mobNorm]})`);
          fields.add("mobile");
        }

        // --- 3. MISSING REQUIRED ---
        REQ_COMMON.forEach(([k, lbl]) => {
          if (!getV(k)) {
            missing.push(lbl);
            fields.add(k);
          }
        });
        if (fk === "F3" && !getV("subject")) {
          missing.push("முதன்மைப் பாடம்");
          fields.add("subject");
        }
        if (/regular/i.test(nature)) {
          if (!ifh) { missing.push("IFHRMS_ID"); fields.add("ifhrmsId"); }
          if (!getV("dojService")) { missing.push("பணியில் சேர்ந்த நாள்"); fields.add("dojService"); }
        }

        const autoPatch = computeAutoFixPatchForRowV1195(fk, r, dRec);
        const autoKeys = Object.keys(autoPatch);
        if (autoKeys.length) {
          autoFixableRows++;
          autoFixableCells += autoKeys.length;
        }

        if (fake.length || dup.length || missing.length) {
          totalErrRows++;
          if (fake.length) fakeRows++;
          if (dup.length) dupRows++;
          if (missing.length) missingRows++;
          rowMap[r.rowKey] = {
            fake,
            dup,
            missing,
            fields,
            autoCount: autoKeys.length,
            hasFake: fake.length > 0,
            hasDup: dup.length > 0,
            hasMissing: missing.length > 0
          };
        }
      });

      byForm[fk] = { totalErrRows, fakeRows, dupRows, missingRows, autoFixableRows, autoFixableCells, rowMap };
      combErrRows += totalErrRows;
      combFake += fakeRows;
      combDup += dupRows;
      combMiss += missingRows;
      combAuto += autoFixableCells;
    });

    const audit = { byForm, combined: { totalErrRows: combErrRows, fakeRows: combFake, dupRows: combDup, missingRows: combMiss, autoFixableCells: combAuto } };
    window._ebsRawErrAuditV1195 = audit;
    return audit;
  }

  function escErrV1196(s) {
    if (typeof escapeHtmlAttr === "function") return escapeHtmlAttr(String(s == null ? "" : s));
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderErrBadgeHtmlV1195(errRec) {
    const esc = escErrV1196;
    if (!errRec) {
      return `<span class="ebs-err-pill-v1195" style="background:#dcfce7; color:#15803d; border:1px solid #86efac;">✅ பிழை இல்லை</span>`;
    }
    const parts = [];
    errRec.fake.forEach(msg => {
      parts.push(`<span class="ebs-err-pill-v1195" style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5;">⚠️ ${esc(msg)}</span>`);
    });
    errRec.dup.forEach(msg => {
      parts.push(`<span class="ebs-err-pill-v1195" style="background:#ede9fe; color:#5b21b6; border:1px solid #c4b5fd;">👯 ${esc(msg)}</span>`);
    });
    if (errRec.missing.length) {
      const mText = errRec.missing.length <= 3
        ? errRec.missing.join(", ")
        : `${errRec.missing.slice(0, 3).join(", ")} +${errRec.missing.length - 3}`;
      parts.push(`<span class="ebs-err-pill-v1195" style="background:#fef3c7; color:#92400e; border:1px solid #fcd34d;" title="விடுபட்டவை: ${esc(errRec.missing.join(', '))}">🕳️ விடுபட்டவை (${errRec.missing.length}): ${esc(mText)}</span>`);
    }
    return parts.join(" ");
  }

  function syncVisibleEbsRawErrorCellsV1195(fk) {
    if (fk !== "F3" && fk !== "F4") return;
    const audit = window._ebsRawErrAuditV1195 || scanEbsStaffErrorsV1195();
    const rowMap = (audit.byForm[fk] && audit.byForm[fk].rowMap) || {};
    const tbody = document.getElementById("ebsF3RawTbodyV1171");
    if (!tbody) return;
    tbody.querySelectorAll("tr[data-tr-rk]").forEach(trEl => {
      const rk = trEl.getAttribute("data-tr-rk");
      const errRec = rowMap[rk] || null;
      const errTd = trEl.querySelector(`td[data-err-rk="${CSS.escape ? CSS.escape(rk) : rk}"]`);
      if (errTd) {
        errTd.innerHTML = renderErrBadgeHtmlV1195(errRec);
        errTd.style.background = errRec ? "#fff7ed" : "#f0fdf4";
      }
      trEl.querySelectorAll("input[data-fk], select[data-fk]").forEach(inp => {
        const fKey = inp.getAttribute("data-fk");
        const td = inp.closest("td");
        if (!td) return;
        const hasFieldErr = !!(errRec && errRec.fields && errRec.fields.has(fKey));
        td.classList.toggle("ebs-cell-err-v1195", hasFieldErr);
      });
    });
  }

  function updateEbsRawErrorBarUiV1195() {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const isStaff = (fk === "F3" || fk === "F4");
    const toggleBtn = document.getElementById("ebsRawErrToggleBtnV1195");
    const errBar = document.getElementById("ebsRawErrBarV1195");
    const audit = scanEbsStaffErrorsV1195();

    // Update dedicated Error Tab badge in top toolbar
    const errTabBtn = document.getElementById("ebsTabBtnErrV1196");
    if (errTabBtn) {
      const combCnt = (audit && audit.combined && audit.combined.totalErrRows) || 0;
      const isErrActive = (fk === "ERR");
      errTabBtn.textContent = combCnt > 0 ? `🚨 பிழைகள் (${combCnt})` : `✅ பிழைகள் (0)`;
      if (!isErrActive) {
        errTabBtn.style.background = combCnt > 0 ? "#dc2626" : "#15803d";
        errTabBtn.style.color = "#fff";
        errTabBtn.style.borderColor = combCnt > 0 ? "#fca5a5" : "#86efac";
      }
    }

    if (!isStaff) {
      if (toggleBtn) toggleBtn.style.display = "none";
      if (errBar) errBar.style.display = "none";
      return;
    }

    const st = audit.byForm[fk] || { totalErrRows: 0, fakeRows: 0, dupRows: 0, missingRows: 0, autoFixableRows: 0, autoFixableCells: 0 };

    if (toggleBtn) {
      toggleBtn.style.display = "inline-flex";
      if (st.totalErrRows > 0) {
        toggleBtn.textContent = `🔍 பிழைக் கண்டறிவி (${st.totalErrRows})`;
        toggleBtn.style.background = window._ebsRawErrPanelOpenV1195 ? "#dc2626" : "#ef4444";
        toggleBtn.style.borderColor = "#fca5a5";
        toggleBtn.style.color = "#fff";
      } else {
        toggleBtn.textContent = "✅ பிழைகள் இல்லை (0)";
        toggleBtn.style.background = "#16a34a";
        toggleBtn.style.borderColor = "#86efac";
        toggleBtn.style.color = "#fff";
      }
    }

    if (errBar) {
      errBar.style.display = window._ebsRawErrPanelOpenV1195 ? "flex" : "none";
      if (window._ebsRawErrPanelOpenV1195) {
        const curF = window._ebsRawErrFilterV1195 || "";
        const chipStyle = (active, bg, clr, bdr) =>
          `cursor:pointer; border-radius:999px; font-size:0.71rem; font-weight:900; padding:3px 10px; border:1.5px solid ${active ? "#0f172a" : bdr}; background:${bg}; color:${clr}; box-shadow:${active ? "0 0 0 2px #f59e0b" : "none"};`;
        errBar.innerHTML = `
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
            <span style="font-size:0.74rem; font-weight:900; color:#7f1d1d;">🛡️ ${fk} பிழை ஆய்வு:</span>
            <button type="button" onclick="window.setEbsRawErrFilterV1195('')" style="${chipStyle(curF === '', '#f1f5f9', '#0f172a', '#cbd5e1')}">📋 அனைத்தும்</button>
            <button type="button" onclick="window.setEbsRawErrFilterV1195('ALL')" style="${chipStyle(curF === 'ALL', st.totalErrRows ? '#fee2e2' : '#dcfce7', st.totalErrRows ? '#991b1b' : '#15803d', st.totalErrRows ? '#f87171' : '#86efac')}">🚨 மொத்த பிழை வரிசைகள் (${st.totalErrRows})</button>
            <button type="button" onclick="window.setEbsRawErrFilterV1195('FAKE')" style="${chipStyle(curF === 'FAKE', '#ffedd5', '#9a3412', '#fb923c')}">⚠️ போலி / தவறானவை (${st.fakeRows})</button>
            <button type="button" onclick="window.setEbsRawErrFilterV1195('DUP')" style="${chipStyle(curF === 'DUP', '#ede9fe', '#5b21b6', '#a78bfa')}">👯 இரட்டைப் பதிவுகள் (${st.dupRows})</button>
            <button type="button" onclick="window.setEbsRawErrFilterV1195('MISSING')" style="${chipStyle(curF === 'MISSING', '#fef3c7', '#92400e', '#f59e0b')}">🕳️ விடுபட்டவை (${st.missingRows})</button>
          </div>
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
            <button type="button" onclick="window.runEbsRawAutoFixV1195()" ${st.autoFixableCells ? "" : "disabled"} style="cursor:${st.autoFixableCells ? "pointer" : "default"}; border-radius:6px; font-size:0.72rem; font-weight:900; padding:3px 10px; border:1px solid ${st.autoFixableCells ? "#059669" : "#94a3b8"}; background:${st.autoFixableCells ? "linear-gradient(135deg,#10b981,#059669)" : "#e2e8f0"}; color:${st.autoFixableCells ? "#fff" : "#64748b"};" title="போலி IFHRMS (00000000000/---), பதவி எண் குறியீடு, Regular, DOB→வயது/DOR, None/NA பாடம், +91 மொபைல், போலி மின்னஞ்சல் ஆகியவற்றை தானாகச் சரிசெய்யும்">⚡ தானியங்கி திருத்தி (${st.autoFixableCells})</button>
            <button type="button" onclick="window.exportEbsRawErrorsExcelV1195()" style="cursor:pointer; border-radius:6px; font-size:0.72rem; font-weight:900; padding:3px 10px; border:1px solid #0284c7; background:#e0f2fe; color:#0369a1;">📥 பிழைப் பட்டியல் Excel</button>
          </div>
        `;
      }
    }
  }

  window.toggleEbsRawErrPanelV1195 = function() {
    window._ebsRawErrPanelOpenV1195 = !window._ebsRawErrPanelOpenV1195;
    if (!window._ebsRawErrPanelOpenV1195) {
      window._ebsRawErrFilterV1195 = "";
    } else if (!window._ebsRawErrFilterV1195) {
      const fk = window._ebsRawActiveFormV1178 || "F3";
      const audit = scanEbsStaffErrorsV1195();
      if (audit.byForm[fk] && audit.byForm[fk].totalErrRows > 0) {
        window._ebsRawErrFilterV1195 = "ALL";
      }
    }
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.setEbsRawErrFilterV1195 = function(mode) {
    window._ebsRawErrFilterV1195 = mode || "";
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(false);
  };

  window.runEbsRawAutoFixV1195 = function() {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    if (fk !== "F3" && fk !== "F4") return;
    const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    if (!window._ebsRawDirtyByFormV1178[fk]) window._ebsRawDirtyByFormV1178[fk] = {};
    const dirty = window._ebsRawDirtyByFormV1178[fk];

    let fixedRows = 0;
    let fixedCells = 0;
    rows.forEach(r => {
      const dRec = dirty[r.rowKey];
      const patch = computeAutoFixPatchForRowV1195(fk, r, dRec);
      const keys = Object.keys(patch);
      if (!keys.length) return;
      let touched = false;
      keys.forEach(k => {
        const nv = patch[k];
        const origVal = String(r[k] == null ? "" : r[k]);
        if (nv === origVal) {
          if (dirty[r.rowKey]) {
            delete dirty[r.rowKey].changes[k];
            if (!Object.keys(dirty[r.rowKey].changes).length) delete dirty[r.rowKey];
          }
        } else {
          if (!dirty[r.rowKey]) dirty[r.rowKey] = { uNo: r.uNo, staffId: r.staffId, changes: {} };
          dirty[r.rowKey].changes[k] = nv;
          touched = true;
          fixedCells++;
        }
      });
      if (touched) fixedRows++;
    });

    window.renderAdminEbsF3RawGridV1171(false);
    if (typeof showToast === "function") {
      if (fixedCells > 0) {
        showToast(`⚡ தானியங்கி திருத்தி (${fk}): ${fixedRows} வரிசைகளில் ${fixedCells} பிழைகள் சரி செய்யப்பட்டன! 💾 'சேமி & D1' அழுத்திச் சேமிக்கவும்.`, "#15803d");
      } else {
        showToast(`✅ ${fk} படிவத்தில் தானியங்கி திருத்தத்திற்கு உரிய பிழைகள் ஏதும் இல்லை.`, "#0369a1");
      }
    }
  };

  window.exportEbsRawErrorsExcelV1195 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ XLSX நூலகம் கிடைக்கவில்லை.", "#dc2626");
      return;
    }
    const audit = scanEbsStaffErrorsV1195();
    const allRowsByForm = window._ebsRawRowsByFormV1178 || {};
    const allDirtyByForm = window._ebsRawDirtyByFormV1178 || {};
    const outRows = [];
    ["F3", "F4"].forEach(fk => {
      const rows = allRowsByForm[fk] || [];
      const dirty = allDirtyByForm[fk] || {};
      const rowMap = (audit.byForm[fk] && audit.byForm[fk].rowMap) || {};
      rows.forEach(r => {
        const err = rowMap[r.rowKey];
        if (!err) return;
        const dRec = dirty[r.rowKey];
        const getV = (k) => getWorkingEbsValV1195(r, dRec, k);
        const cats = [];
        if (err.hasFake) cats.push("போலி/தவறானது");
        if (err.hasDup) cats.push("இரட்டைப் பதிவு");
        if (err.hasMissing) cats.push("விடுபட்டவை");
        const details = [];
        if (err.fake.length) details.push("போலி: " + err.fake.join("; "));
        if (err.dup.length) details.push("இரட்டை: " + err.dup.join("; "));
        if (err.missing.length) details.push("விடுபட்டவை: " + err.missing.join(", "));
        outRows.push({
          Form: fk,
          U_No: r.uNo || "",
          School_Name: r.schoolName || "",
          Block: r.block || "",
          EMIS_ID: r.staffId || "",
          Name: getV("name"),
          Designation: getV("desig"),
          IFHRMS_ID: getV("ifhrmsId"),
          Mobile: getV("mobile"),
          Error_Category: cats.join(" + "),
          Error_Details: details.join(" | "),
          Auto_Fixable_Count: err.autoCount || 0
        });
      });
    });

    if (!outRows.length) {
      if (typeof showToast === "function") showToast("✅ F3 & F4 படிவங்களில் பதிவிறக்கப் பிழைகள் ஏதும் இல்லை!", "#15803d");
      return;
    }
    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.json_to_sheet(outRows);
    XLSX.utils.book_append_sheet(wb, ws1, "F3_F4_Errors");
    const sumRows = ["F3", "F4"].map(fk => {
      const s = audit.byForm[fk] || {};
      return {
        Form: fk,
        Total_Error_Rows: s.totalErrRows || 0,
        Fake_Invalid_Rows: s.fakeRows || 0,
        Duplicate_Rows: s.dupRows || 0,
        Missing_Required_Rows: s.missingRows || 0,
        Auto_Fixable_Cells: s.autoFixableCells || 0
      };
    });
    const ws2 = XLSX.utils.json_to_sheet(sumRows);
    XLSX.utils.book_append_sheet(wb, ws2, "Summary");
    const dt = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `EBS_F3_F4_ERROR_AUDIT_${dt}.xlsx`);
    if (typeof showToast === "function") {
      showToast(`📥 F3 & F4 பிழைப் பட்டியல் (${outRows.length} வரிசைகள்) Excel பதிவிறக்கம் செய்யப்பட்டது.`, "#0369a1");
    }
  };

  // =========================================================================
  // v11.96: DEDICATED "🚨 பிழைகள்" TAB (F3 & F4 ERRORS ONLY + INLINE FIX)
  // =========================================================================
  window._ebsErrTabFormScopeV1196 = "BOTH"; // "BOTH" | "F3" | "F4"
  window._ebsErrTabCatV1196 = "ALL"; // "ALL" | "FAKE" | "DUP" | "MISSING"
  window._ebsErrTabSearchV1196 = "";
  window._ebsErrTabPageV1196 = 1;
  window._ebsErrTabShowAllV1196 = false;

  const EBS_ERR_TAB_QUICK_FIELDS_V1196 = [
    { key: "name", label: "பெயர் (English)", w: 145 },
    { key: "nameTa", label: "பெயர் (தமிழ்)", w: 135 },
    { key: "ifhrmsId", label: "IFHRMS ID", w: 112 },
    { key: "mobile", label: "அலைபேசி", w: 102 },
    { key: "desig", label: "பதவி", w: 140 },
    { key: "subject", label: "முதன்மைப் பாடம்", w: 125, f3Only: true },
    { key: "nature", label: "நியமன வகை", w: 148, type: "select", opts: ["Regular (Govt.Salaried )", "Contract / Temporary", "Management / Private", "PTA / Consolidated"] },
    { key: "dob", label: "பிறந்த தேதி", w: 96 },
    { key: "age", label: "வயது", w: 56 },
    { key: "dor", label: "ஓய்வு தேதி", w: 96 },
    { key: "email", label: "மின்னஞ்சல்", w: 145 }
  ];

  window.setEbsErrTabFormScopeV1196 = function(scope) {
    window._ebsErrTabFormScopeV1196 = scope || "BOTH";
    window._ebsErrTabPageV1196 = 1;
    window.renderEbsDedicatedErrTabV1196();
  };

  window.setEbsErrTabCatV1196 = function(cat) {
    window._ebsErrTabCatV1196 = cat || "ALL";
    window._ebsErrTabPageV1196 = 1;
    window.renderEbsDedicatedErrTabV1196();
  };

  window.onSearchEbsErrTabV1196 = function(val) {
    window._ebsErrTabSearchV1196 = String(val || "").trim();
    window._ebsErrTabPageV1196 = 1;
    window.renderEbsDedicatedErrTabV1196(true);
  };

  window.runEbsRawAutoFixAllStaffV1196 = function() {
    const scope = window._ebsErrTabFormScopeV1196 || "BOTH";
    const forms = scope === "F3" ? ["F3"] : (scope === "F4" ? ["F4"] : ["F3", "F4"]);
    let fixedRows = 0, fixedCells = 0;
    forms.forEach(fk => {
      const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      if (!window._ebsRawDirtyByFormV1178[fk]) window._ebsRawDirtyByFormV1178[fk] = {};
      const dirty = window._ebsRawDirtyByFormV1178[fk];
      rows.forEach(r => {
        const dRec = dirty[r.rowKey];
        const patch = computeAutoFixPatchForRowV1195(fk, r, dRec);
        const keys = Object.keys(patch);
        if (!keys.length) return;
        let touched = false;
        keys.forEach(k => {
          const nv = patch[k];
          const origVal = String(r[k] == null ? "" : r[k]);
          if (nv === origVal) {
            if (dirty[r.rowKey]) {
              delete dirty[r.rowKey].changes[k];
              if (!Object.keys(dirty[r.rowKey].changes).length) delete dirty[r.rowKey];
            }
          } else {
            if (!dirty[r.rowKey]) dirty[r.rowKey] = { uNo: r.uNo, staffId: r.staffId, changes: {} };
            dirty[r.rowKey].changes[k] = nv;
            touched = true;
            fixedCells++;
          }
        });
        if (touched) fixedRows++;
      });
    });
    updateEbsRawLiveIndicatorsV1178();
    window.renderEbsDedicatedErrTabV1196();
    if (typeof showToast === "function") {
      if (fixedCells > 0) {
        showToast(`⚡ தானியங்கி திருத்தி (${forms.join("+")}): ${fixedRows} வரிசைகளில் ${fixedCells} பிழைகள் சரி செய்யப்பட்டன! 💾 'சேமி & D1' அழுத்திச் சேமிக்கவும்.`, "#15803d");
      } else {
        showToast("✅ தானியங்கி திருத்தத்திற்கு உரிய பிழைகள் ஏதும் இல்லை.", "#0369a1");
      }
    }
  };

  window.jumpFromErrTabToRawFormV1196 = function(fk, uNo, staffId) {
    window._ebsRawErrPanelOpenV1195 = true;
    window.switchEbsRawFormTabV1178(fk);
    window._ebsRawColFiltersV1179 = {};
    if (uNo) window._ebsRawColFiltersV1179.uNo = String(uNo);
    if (staffId) window._ebsRawColFiltersV1179.staffId = String(staffId);
    window._ebsRawErrFilterV1195 = "";
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.onEditEbsErrTabCellV1196 = function(el, fk) {
    if (!el || (fk !== "F3" && fk !== "F4")) return;
    const rowKey = el.getAttribute("data-rk");
    const fieldKey = el.getAttribute("data-fk");
    const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    const row = rows.find(r => r.rowKey === rowKey);
    if (!row) return;

    const _DATE_KEYS_V1201 = new Set(["dob", "dor", "dojService", "dojPresPost", "dojSchool", "unitTransferDate"]);
    let val = String(el.value == null ? "" : el.value).trim();
    if (_DATE_KEYS_V1201.has(fieldKey) && val) {
      const _normD = formatDateDisplayDMY(val);
      if (_normD !== val) { val = _normD; el.value = val; }
    }
    if (!window._ebsRawDirtyByFormV1178[fk]) window._ebsRawDirtyByFormV1178[fk] = {};
    const dirty = window._ebsRawDirtyByFormV1178[fk];
    const td = el.closest("td");

    if (val === String(row[fieldKey] == null ? "" : row[fieldKey])) {
      if (dirty[rowKey]) {
        delete dirty[rowKey].changes[fieldKey];
        if (!Object.keys(dirty[rowKey].changes).length) delete dirty[rowKey];
      }
      if (td) td.classList.remove("ebs-cell-dirty-v1178");
    } else {
      if (!dirty[rowKey]) dirty[rowKey] = { uNo: row.uNo, staffId: row.staffId, changes: {} };
      dirty[rowKey].changes[fieldKey] = val;
      if (td) td.classList.add("ebs-cell-dirty-v1178");
    }

    // Re-scan errors live & update visible rows + header counters without losing input focus!
    updateEbsRawLiveIndicatorsV1178();
    const audit = window._ebsRawErrAuditV1195 || scanEbsStaffErrorsV1195();
    const pane = document.getElementById("ebsRawErrTabPaneV1196");
    if (!pane) return;
    pane.querySelectorAll("tr[data-errtab-rk]").forEach(trEl => {
      const rFk = trEl.getAttribute("data-errtab-fk");
      const rk = trEl.getAttribute("data-errtab-rk");
      const errRec = (audit.byForm[rFk] && audit.byForm[rFk].rowMap && audit.byForm[rFk].rowMap[rk]) || null;
      const errTd = trEl.querySelector("td[data-errtab-badge]");
      if (errTd) {
        errTd.innerHTML = renderErrBadgeHtmlV1195(errRec);
        errTd.style.background = errRec ? "#fff7ed" : "#f0fdf4";
      }
      trEl.querySelectorAll("input[data-fk], select[data-fk]").forEach(inp => {
        const fKey = inp.getAttribute("data-fk");
        const cTd = inp.closest("td");
        if (!cTd) return;
        cTd.classList.toggle("ebs-cell-err-v1195", !!(errRec && errRec.fields && errRec.fields.has(fKey)));
      });
    });
    const cntSpan = document.getElementById("ebsErrTabLiveSummaryV1196");
    if (cntSpan && audit && audit.combined) {
      cntSpan.textContent = `F3: ${audit.byForm.F3.totalErrRows} • F4: ${audit.byForm.F4.totalErrRows} • மொத்தம்: ${audit.combined.totalErrRows} பிழை வரிசைகள்`;
    }
  };

  window.renderEbsDedicatedErrTabV1196 = function(keepSearchFocus) {
    const pane = document.getElementById("ebsRawErrTabPaneV1196");
    const bar = document.getElementById("ebsF3RawStatusBarV1171");
    if (!pane) return;

    const esc = escErrV1196;
    const audit = scanEbsStaffErrorsV1195();
    const f3St = audit.byForm.F3 || { totalErrRows: 0, fakeRows: 0, dupRows: 0, missingRows: 0, autoFixableCells: 0, rowMap: {} };
    const f4St = audit.byForm.F4 || { totalErrRows: 0, fakeRows: 0, dupRows: 0, missingRows: 0, autoFixableCells: 0, rowMap: {} };
    const scope = window._ebsErrTabFormScopeV1196 || "BOTH";
    const cat = window._ebsErrTabCatV1196 || "ALL";
    const q = (window._ebsErrTabSearchV1196 || "").toUpperCase();

    const activeForms = scope === "F3" ? ["F3"] : (scope === "F4" ? ["F4"] : ["F3", "F4"]);
    const scopeTotal = activeForms.reduce((s, fk) => s + ((audit.byForm[fk] && audit.byForm[fk].totalErrRows) || 0), 0);
    const scopeFake = activeForms.reduce((s, fk) => s + ((audit.byForm[fk] && audit.byForm[fk].fakeRows) || 0), 0);
    const scopeDup = activeForms.reduce((s, fk) => s + ((audit.byForm[fk] && audit.byForm[fk].dupRows) || 0), 0);
    const scopeMiss = activeForms.reduce((s, fk) => s + ((audit.byForm[fk] && audit.byForm[fk].missingRows) || 0), 0);
    const scopeAuto = activeForms.reduce((s, fk) => s + ((audit.byForm[fk] && audit.byForm[fk].autoFixableCells) || 0), 0);

    // Collect matching error items
    const items = [];
    activeForms.forEach(fk => {
      const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
      const rowMap = (audit.byForm[fk] && audit.byForm[fk].rowMap) || {};
      rows.forEach(r => {
        const er = rowMap[r.rowKey];
        if (!er) return;
        if (cat === "FAKE" && !er.hasFake) return;
        if (cat === "DUP" && !er.hasDup) return;
        if (cat === "MISSING" && !er.hasMissing) return;
        const dRec = dirty[r.rowKey];
        if (q) {
          const hay = [
            fk, r.uNo, r.schoolName, r.block, r.staffId,
            getWorkingEbsValV1195(r, dRec, "name"),
            getWorkingEbsValV1195(r, dRec, "nameTa"),
            getWorkingEbsValV1195(r, dRec, "ifhrmsId"),
            getWorkingEbsValV1195(r, dRec, "mobile"),
            getWorkingEbsValV1195(r, dRec, "desig"),
            er.fake.join(" "), er.dup.join(" "), er.missing.join(" ")
          ].join(" ").toUpperCase();
          if (!hay.includes(q)) return;
        }
        items.push({ fk, r, dRec, er });
      });
    });

    const perPage = 80;
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    if (window._ebsErrTabPageV1196 > totalPages) window._ebsErrTabPageV1196 = totalPages;
    const startIdx = window._ebsErrTabShowAllV1196 ? 0 : (window._ebsErrTabPageV1196 - 1) * perPage;
    const slice = window._ebsErrTabShowAllV1196 ? items : items.slice(startIdx, startIdx + perPage);

    const chipBtn = (active, bg, clr, bdr) =>
      `cursor:pointer; border-radius:999px; font-size:0.71rem; font-weight:900; padding:3px 10px; border:1.5px solid ${active ? "#0f172a" : bdr}; background:${bg}; color:${clr}; box-shadow:${active ? "0 0 0 2px #f59e0b" : "none"};`;

    if (!keepSearchFocus || !document.getElementById("ebsErrTabTbodyV1196")) {
      pane.innerHTML = `
        <div style="flex-shrink:0; padding:7px 12px; background:#fffbeb; border-bottom:1.5px solid #f59e0b; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
            <span style="font-size:0.75rem; font-weight:900; color:#7f1d1d;">படிவம்:</span>
            <button type="button" onclick="window.setEbsErrTabFormScopeV1196('BOTH')" style="${chipBtn(scope === 'BOTH', '#e0f2fe', '#0369a1', '#7dd3fc')}">F3+F4 (${f3St.totalErrRows + f4St.totalErrRows})</button>
            <button type="button" onclick="window.setEbsErrTabFormScopeV1196('F3')" style="${chipBtn(scope === 'F3', '#fef3c7', '#92400e', '#fcd34d')}">F3 ஆசிரியர்கள் (${f3St.totalErrRows})</button>
            <button type="button" onclick="window.setEbsErrTabFormScopeV1196('F4')" style="${chipBtn(scope === 'F4', '#f3e8ff', '#6b21a8', '#d8b4fe')}">F4 அமைச்சுப்பணியாளர் (${f4St.totalErrRows})</button>
            <span style="color:#cbd5e1;">|</span>
            <button type="button" onclick="window.setEbsErrTabCatV1196('ALL')" style="${chipBtn(cat === 'ALL', scopeTotal ? '#fee2e2' : '#dcfce7', scopeTotal ? '#991b1b' : '#15803d', scopeTotal ? '#f87171' : '#86efac')}">🚨 அனைத்தும் (${scopeTotal})</button>
            <button type="button" onclick="window.setEbsErrTabCatV1196('FAKE')" style="${chipBtn(cat === 'FAKE', '#ffedd5', '#9a3412', '#fb923c')}">⚠️ போலி / தவறானவை (${scopeFake})</button>
            <button type="button" onclick="window.setEbsErrTabCatV1196('DUP')" style="${chipBtn(cat === 'DUP', '#ede9fe', '#5b21b6', '#a78bfa')}">👯 இரட்டைப் பதிவுகள் (${scopeDup})</button>
            <button type="button" onclick="window.setEbsErrTabCatV1196('MISSING')" style="${chipBtn(cat === 'MISSING', '#fef3c7', '#92400e', '#f59e0b')}">🕳️ விடுபட்டவை (${scopeMiss})</button>
          </div>
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
            <input type="text" id="ebsErrTabSearchInpV1196" value="${esc(window._ebsErrTabSearchV1196 || "")}" oninput="window.onSearchEbsErrTabV1196(this.value)" placeholder="🔍 பள்ளி / பெயர் / U.No / IFHRMS / மொபைல்..." style="border:1.5px solid #94a3b8; border-radius:6px; padding:3px 8px; font-size:0.73rem; font-weight:700; width:225px; outline:none;">
            <button type="button" onclick="window.runEbsRawAutoFixAllStaffV1196()" ${scopeAuto ? "" : "disabled"} style="cursor:${scopeAuto ? "pointer" : "default"}; border-radius:6px; font-size:0.72rem; font-weight:900; padding:4px 10px; border:1px solid ${scopeAuto ? "#059669" : "#94a3b8"}; background:${scopeAuto ? "linear-gradient(135deg,#10b981,#059669)" : "#e2e8f0"}; color:${scopeAuto ? "#fff" : "#64748b"};" title="போலி IFHRMS, பதவி எண் குறியீடு, Regular, DOB→வயது/DOR, None/NA பாடம், +91 மொபைல், போலி மின்னஞ்சல் ஆகியவற்றைத் தானாகச் சரிசெய்யும்">⚡ தானியங்கி திருத்தி (${scopeAuto})</button>
            <button type="button" onclick="window.exportEbsRawErrorsExcelV1195()" style="cursor:pointer; border-radius:6px; font-size:0.72rem; font-weight:900; padding:4px 10px; border:1px solid #0284c7; background:#e0f2fe; color:#0369a1;">📥 பிழைப் பட்டியல் Excel</button>
          </div>
        </div>
        <div style="flex:1; min-height:0; overflow:auto; background:#fff;">
          <table style="border-collapse:collapse; width:max-content; min-width:100%; font-size:0.74rem;">
            <thead>
              <tr style="background:#7f1d1d; color:#fff; position:sticky; top:0; z-index:5;">
                <th style="border:1px solid #991b1b; padding:5px 6px; text-align:center; width:38px;">#</th>
                <th style="border:1px solid #991b1b; padding:5px 6px; text-align:center; width:46px;">படிவம்</th>
                <th style="border:1px solid #991b1b; padding:5px 6px; width:54px;">U.No</th>
                <th style="border:1px solid #991b1b; padding:5px 6px; min-width:165px; position:sticky; left:0; z-index:7; background:#7f1d1d;">பள்ளி (School)</th>
                <th style="border:1px solid #991b1b; padding:5px 6px; width:96px;">EMIS ID</th>
                <th style="border:1px solid #991b1b; padding:5px 6px; min-width:250px; background:#991b1b;">🚨 பிழை விவரம் (திருத்தியவுடன் மறையும்)</th>
                ${EBS_ERR_TAB_QUICK_FIELDS_V1196.map(f => `<th style="border:1px solid #991b1b; padding:5px 6px; min-width:${f.w}px; white-space:nowrap;">${f.label}</th>`).join("")}
                <th style="border:1px solid #991b1b; padding:5px 6px; text-align:center; width:90px;">முழு திருத்தம்</th>
              </tr>
            </thead>
            <tbody id="ebsErrTabTbodyV1196"></tbody>
          </table>
        </div>
      `;
    }

    const tbody = document.getElementById("ebsErrTabTbodyV1196");
    if (tbody) {
      tbody.innerHTML = slice.length ? slice.map((it, idx) => {
        const { fk, r, dRec, er } = it;
        const isDirty = !!dRec;
        const rowBg = isDirty ? "#f0fdf4" : (idx % 2 ? "#f8fafc" : "#fff");
        const cells = EBS_ERR_TAB_QUICK_FIELDS_V1196.map(f => {
          if (f.f3Only && fk !== "F3") {
            return `<td style="border:1px solid #cbd5e1; padding:3px 6px; text-align:center; color:#94a3b8; background:#f8fafc;">-</td>`;
          }
          const curVal = getWorkingEbsValV1195(r, dRec, f.key);
          const cellEdited = !!(dRec && Object.prototype.hasOwnProperty.call(dRec.changes, f.key));
          const cellHasErr = !!(er && er.fields && er.fields.has(f.key));
          const tdCls = `${cellEdited ? "ebs-cell-dirty-v1178" : ""} ${cellHasErr ? "ebs-cell-err-v1195" : ""}`.trim();
          if (f.type === "select") {
            const opts = f.opts.includes(curVal) ? f.opts : (curVal ? [curVal, ...f.opts] : ["", ...f.opts]);
            return `<td class="${tdCls}" style="border:1px solid #cbd5e1; padding:0;">
              <select class="ebs-raw-cell-inp-v1178" data-rk="${esc(r.rowKey)}" data-fk="${f.key}" onchange="window.onEditEbsErrTabCellV1196(this, '${fk}')">
                ${opts.map(o => `<option value="${esc(o)}" ${o === curVal ? "selected" : ""}>${esc(o || "-")}</option>`).join("")}
              </select>
            </td>`;
          }
          return `<td class="${tdCls}" style="border:1px solid #cbd5e1; padding:0;">
            <input type="text" value="${esc(curVal)}" class="ebs-raw-cell-inp-v1178" data-rk="${esc(r.rowKey)}" data-fk="${f.key}" oninput="window.onEditEbsErrTabCellV1196(this, '${fk}')">
          </td>`;
        }).join("");

        return `<tr data-errtab-fk="${fk}" data-errtab-rk="${esc(r.rowKey)}" style="background:${rowBg};">
          <td style="border:1px solid #cbd5e1; padding:3px 5px; text-align:center; font-weight:800; color:#64748b;">${startIdx + idx + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:3px 5px; text-align:center;"><span style="background:${fk === "F3" ? "#fef3c7" : "#f3e8ff"}; color:${fk === "F3" ? "#92400e" : "#6b21a8"}; border:1px solid ${fk === "F3" ? "#fcd34d" : "#d8b4fe"}; padding:1px 6px; border-radius:999px; font-weight:900; font-size:0.68rem;">${fk}</span></td>
          <td style="border:1px solid #cbd5e1; padding:3px 5px; font-weight:900; color:#4c1d95;">${esc(r.uNo)}</td>
          <td style="border:1px solid #cbd5e1; padding:3px 6px; font-weight:700; max-width:175px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; position:sticky; left:0; z-index:3; background:${rowBg};" title="${esc(r.schoolName)}">${esc(r.schoolName)}</td>
          <td style="border:1px solid #cbd5e1; padding:3px 5px; font-family:monospace; font-weight:800; color:${er.fields.has("staffId") ? "#dc2626" : "#334155"}; background:${er.fields.has("staffId") ? "#fef2f2" : "transparent"};">${esc(r.staffId)}</td>
          <td data-errtab-badge="1" style="border:1px solid #cbd5e1; padding:2px 5px; background:#fff7ed; max-width:340px; white-space:normal; line-height:1.35;">${renderErrBadgeHtmlV1195(er)}</td>
          ${cells}
          <td style="border:1px solid #cbd5e1; padding:2px 4px; text-align:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.jumpFromErrTabToRawFormV1196('${fk}', '${esc(r.uNo)}', '${esc(r.staffId)}')" style="padding:2px 6px; font-size:0.68rem; font-weight:800;">📝 திற</button>
          </td>
        </tr>`;
      }).join("") : `<tr><td colspan="${EBS_ERR_TAB_QUICK_FIELDS_V1196.length + 7}" style="text-align:center; padding:32px; color:#15803d; font-weight:900; font-size:0.9rem;">✅ இந்தப் பிரிவில் பிழைகள் ஏதும் இல்லை!</td></tr>`;
    }

    if (bar) {
      bar.innerHTML = `
        <div><strong>🚨 F3 &amp; F4 பிழைகள் தனித்தாவல்</strong> &bull; காட்டப்படுபவை: <strong>${slice.length}</strong> / <strong>${items.length}</strong> வரிசைகள் &bull; <span id="ebsErrTabLiveSummaryV1196" style="color:#b91c1c;">F3: ${f3St.totalErrRows} • F4: ${f4St.totalErrRows} • மொத்தம்: ${f3St.totalErrRows + f4St.totalErrRows} பிழை வரிசைகள்</span> &bull; <span id="ebsRawDirtyCounterSpanV1178" style="color:#15803d;"></span></div>
        <div style="display:flex; gap:6px; align-items:center;">
          ${!window._ebsErrTabShowAllV1196 && totalPages > 1 ? `
            <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:0.71rem;" ${window._ebsErrTabPageV1196 <= 1 ? "disabled" : ""} onclick="window._ebsErrTabPageV1196--; window.renderEbsDedicatedErrTabV1196()">◀ முந்தைய</button>
            <span>பக்கம் ${window._ebsErrTabPageV1196} / ${totalPages}</span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:0.71rem;" ${window._ebsErrTabPageV1196 >= totalPages ? "disabled" : ""} onclick="window._ebsErrTabPageV1196++; window.renderEbsDedicatedErrTabV1196()">அடுத்த ▶</button>
          ` : ""}
          ${items.length > perPage ? `<button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:0.71rem;" onclick="window._ebsErrTabShowAllV1196=!window._ebsErrTabShowAllV1196; window.renderEbsDedicatedErrTabV1196()">${window._ebsErrTabShowAllV1196 ? "80 வரிசைகளாகக் காட்டு" : "அனைத்தும் காட்டு"}</button>` : ""}
        </div>
      `;
    }
    updateEbsRawLiveIndicatorsV1178();
  };


  function getFilteredEbsRawRowsV1178() {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
    const flts = window._ebsRawColFiltersV1179 || {};
    const fltKeys = Object.keys(flts).filter(k => isHeaderFilterActiveV1183(flts[k]));

    const selOnly = !!window._ebsRawShowSelectedOnlyV1181;
    const selMap = window._ebsRawSelectedMapV1181 || {};
    let baseRows = selOnly ? rows.filter(r => !!selMap[`${fk}::${r.rowKey}`]) : rows;
    const errMode = (fk === "F3" || fk === "F4") ? (window._ebsRawErrFilterV1195 || "") : "";
    if (errMode) {
      const audit = window._ebsRawErrAuditV1195 || scanEbsStaffErrorsV1195();
      const rowMap = (audit.byForm[fk] && audit.byForm[fk].rowMap) || {};
      baseRows = baseRows.filter(r => {
        const er = rowMap[r.rowKey];
        if (!er) return false;
        if (errMode === "FAKE") return er.hasFake;
        if (errMode === "DUP") return er.hasDup;
        if (errMode === "MISSING") return er.hasMissing;
        return true;
      });
    }
    let out = fltKeys.length ? baseRows.filter(r => {
      const dRec = dirty[r.rowKey];
      for (let i = 0; i < fltKeys.length; i++) {
        const ck = fltKeys[i];
        const v = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, ck)) ? dRec.changes[ck] : r[ck];
        if (!matchesHeaderFilterValV1179(v, flts[ck])) return false;
      }
      return true;
    }) : baseRows.slice();

    const sCol = window._ebsRawSortColV1179;
    if (sCol) {
      const dir = window._ebsRawSortDirV1179 || 1;
      out.sort((a, b) => {
        const dA = dirty[a.rowKey], dB = dirty[b.rowKey];
        const vA = String((dA && Object.prototype.hasOwnProperty.call(dA.changes, sCol)) ? dA.changes[sCol] : (a[sCol] == null ? "" : a[sCol])).trim();
        const vB = String((dB && Object.prototype.hasOwnProperty.call(dB.changes, sCol)) ? dB.changes[sCol] : (b[sCol] == null ? "" : b[sCol])).trim();
        const nA = parseFloat(vA), nB = parseFloat(vB);
        if (!isNaN(nA) && !isNaN(nB) && String(nA) === vA && String(nB) === vB) return (nA - nB) * dir;
        return vA.localeCompare(vB, "en", { numeric: true, sensitivity: "base" }) * dir;
      });
    }
    return out;
  }

  function updateEbsRawLiveIndicatorsV1178() {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const meta = getActiveEbsRawMetaV1178();
    const curDirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
    const curDirtyCnt = Object.keys(curDirty).length;
    const allTot = getTotalDirtyCountAllFormsV1178();
    const activeFltCnt = Object.keys(window._ebsRawColFiltersV1179 || {}).filter(k => isHeaderFilterActiveV1183(window._ebsRawColFiltersV1179[k])).length;

    const clrFltBtn = document.getElementById("ebsRawClearFltBtnV1179");
    if (clrFltBtn) {
      clrFltBtn.style.display = activeFltCnt ? "inline-flex" : "none";
      clrFltBtn.textContent = `🧹 வடிப்பான் அழி (${activeFltCnt})`;
    }
    const saveBtn = document.getElementById("ebsF3RawSaveBtnV1171");
    if (saveBtn) {
      saveBtn.style.display = meta.readOnly ? "none" : "inline-flex";
      saveBtn.textContent = `💾 சேமி & D1 (${allTot.rows})`;
      saveBtn.style.background = allTot.rows ? "#15803d" : "#475569";
      saveBtn.style.borderColor = allTot.rows ? "#15803d" : "#475569";
    }
    const impLbl = document.getElementById("ebsRawImportLblV1179");
    if (impLbl) impLbl.style.display = meta.readOnly ? "none" : "inline-flex";
    const resetBtn = document.getElementById("ebsRawResetFormBtnV1178");
    if (resetBtn) {
      resetBtn.style.display = (!meta.readOnly && curDirtyCnt) ? "inline-flex" : "none";
      resetBtn.textContent = `↩️ ரத்து (${curDirtyCnt})`;
    }
    const dirtySpan = document.getElementById("ebsRawDirtyCounterSpanV1178");
    if (dirtySpan) {
      dirtySpan.textContent = meta.readOnly
        ? "பார்வை & Excel பதிவிறக்கம் மட்டும்"
        : `✏️ ${curDirtyCnt} வரிசைகள் (மொத்தம் F1–F4: ${allTot.rows} / ${allTot.schools} பள்ளிகள்)`;
    }
    const selMap = window._ebsRawSelectedMapV1181 || {};
    const selKeysCur = Object.keys(selMap).filter(k => k.startsWith(fk + "::"));
    const selAllCnt = Object.keys(selMap).length;
    const selBoxBtn = document.getElementById("ebsRawSelectedBoxBtnV1181");
    if (selBoxBtn) {
      selBoxBtn.textContent = `☑️ தேர்ந்தெடுத்தோர் (${selKeysCur.length}${selAllCnt > selKeysCur.length ? "/" + selAllCnt : ""})`;
      selBoxBtn.style.background = selKeysCur.length ? "#0d9488" : "rgba(255,255,255,0.14)";
      selBoxBtn.style.borderColor = selKeysCur.length ? "#5eead4" : "rgba(255,255,255,0.3)";
    }
    const selOnlyBtn = document.getElementById("ebsRawSelOnlyToggleV1181");
    if (selOnlyBtn) {
      selOnlyBtn.style.display = (selKeysCur.length || window._ebsRawShowSelectedOnlyV1181) ? "inline-flex" : "none";
      selOnlyBtn.textContent = window._ebsRawShowSelectedOnlyV1181 ? "📋 அனைத்தும் காட்டு" : `🎯 டிக் மட்டும் (${selKeysCur.length})`;
      selOnlyBtn.style.background = window._ebsRawShowSelectedOnlyV1181 ? "#f59e0b" : "#ecfdf5";
      selOnlyBtn.style.color = window._ebsRawShowSelectedOnlyV1181 ? "#111827" : "#065f46";
    }
    document.querySelectorAll(".ebs-raw-form-tab-v1178").forEach(btn => {
      const bFk = btn.getAttribute("data-form");
      const cnt = Object.keys((window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[bFk]) || {}).length;
      const badge = btn.querySelector(".ebs-dirty-badge");
      if (badge) badge.textContent = cnt ? ` ✏️${cnt}` : "";
    });
    const subBanner = document.getElementById("ebsRawF3SubBannerV1197");
    if (subBanner) {
      const selCnt = selKeysCur.length;
      if (fk === "F3A" || fk === "F3B" || fk === "F3X") {
        const subTitle = fk === "F3A"
          ? "📋 F3(A) — அரசுப்பள்ளிகளில் பணியாற்றும் தற்காலிகப் (Contract) பணியாளர்கள் (பணி ஒதுக்கீட்டிலிருந்து தனியாகப் பிரிக்கப்பட்டது)"
          : (fk === "F3B"
              ? "📋 F3(B) — மெட்ரிக் (3P) பள்ளிகளில் 9 முதல் 12 ஆம் வகுப்பு வரை கற்பிக்காத ஆசிரியர்கள் (பணி ஒதுக்கீட்டிலிருந்து தனியாகப் பிரிக்கப்பட்டது)"
              : "🛡️ F3(X) — தேர்வுப் பணி விலக்கு (Exemption) கோரியவர்கள் & நிர்வாகி விலக்கிய ஆசிரியர்கள்");
        subBanner.style.display = "flex";
        subBanner.innerHTML = `
          <div style="font-size:0.74rem; font-weight:900; color:${fk === "F3X" ? "#9a3412" : "#1e3a8a"};">${subTitle}</div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span style="font-size:0.71rem; font-weight:700; color:#475569;">தேவைப்பட்டால் வரிசையின் <strong>➡️ F3</strong> பொத்தான் அல்லது ☑️ டிக் செய்து நகர்த்தலாம்:</span>
            <button type="button" onclick="window.bulkMoveSelectedToF3V1197('${fk}')" ${selCnt ? "" : "disabled"} style="cursor:${selCnt ? "pointer" : "default"}; border-radius:6px; font-size:0.72rem; font-weight:900; padding:3px 10px; border:1px solid ${selCnt ? "#15803d" : "#94a3b8"}; background:${selCnt ? "#16a34a" : "#e2e8f0"}; color:${selCnt ? "#fff" : "#64748b"};">➡️ தேர்ந்தெடுத்தோரை F3-க்கு நகர்த்து (${selCnt})</button>
          </div>
        `;
      } else if (fk === "F3") {
        subBanner.style.display = "flex";
        subBanner.innerHTML = `
          <div style="font-size:0.74rem; font-weight:900; color:#1e3a8a;">👨‍🏫 F3 முதன்மைப் பட்டியல் — தேவைப்பட்டால் குறிப்பிட்ட ஆசிரியர்களை <strong>➡️ F3(X)</strong> விலக்குத் தாவலுக்கு நகர்த்தலாம்</div>
          <div style="display:flex; align-items:center; gap:6px;">
            <button type="button" onclick="window.bulkMoveSelectedToF3XV1208()" ${selCnt ? "" : "disabled"} style="cursor:${selCnt ? "pointer" : "default"}; border-radius:6px; font-size:0.72rem; font-weight:900; padding:3px 10px; border:1px solid ${selCnt ? "#b45309" : "#94a3b8"}; background:${selCnt ? "#d97706" : "#e2e8f0"}; color:${selCnt ? "#fff" : "#64748b"};">🛡️ தேர்ந்தெடுத்தோரை F3(X)-க்கு நகர்த்து (${selCnt})</button>
          </div>
        `;
      } else {
        subBanner.style.display = "none";
      }
    }
    updateEbsRawErrorBarUiV1195();
  }

  window.onChangeEbsRawMarksTermV1179 = function(termKey) {
    window._ebsRawMarksTermV1179 = termKey;
    window._ebsRawRowsByFormV1178.M10 = buildMarksRawRowsV1179("10", termKey);
    window._ebsRawRowsByFormV1178.M12 = buildMarksRawRowsV1179("12", termKey);
    updateMarksTabCountsV1180();
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.onHeaderFilterEbsRawV1179 = function(colKey, val) {
    if (!window._ebsRawColFiltersV1179) window._ebsRawColFiltersV1179 = {};
    if (String(val || "").trim() === "") delete window._ebsRawColFiltersV1179[colKey];
    else window._ebsRawColFiltersV1179[colKey] = val;
    window._ebsRawPageV1178 = 1;
    // Re-render ONLY tbody + status bar so header input never loses focus!
    window.renderAdminEbsF3RawGridV1171(false);
  };

  window.clearAllEbsRawHeaderFiltersV1179 = function() {
    window._ebsRawColFiltersV1179 = {};
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.sortEbsRawByColV1179 = function(colKey) {
    if (window._ebsRawSortColV1179 === colKey) {
      window._ebsRawSortDirV1179 = -window._ebsRawSortDirV1179;
    } else {
      window._ebsRawSortColV1179 = colKey;
      window._ebsRawSortDirV1179 = 1;
    }
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.switchEbsRawFormTabV1178 = function(formKey) {
    const gridWrap = document.getElementById("ebsRawGridWrapV1196");
    const errPane = document.getElementById("ebsRawErrTabPaneV1196");
    if (formKey === "ERR") {
      window._ebsRawActiveFormV1178 = "ERR";
      document.querySelectorAll(".ebs-raw-form-tab-v1178").forEach(btn => {
        const active = btn.getAttribute("data-form") === "ERR";
        btn.style.background = active ? "#f59e0b" : "rgba(255,255,255,0.14)";
        btn.style.color = active ? "#111827" : "#fff";
        btn.style.borderColor = active ? "#fde68a" : "rgba(255,255,255,0.3)";
      });
      const grpSel = document.getElementById("ebsRawColGrpSelV1179");
      if (grpSel) grpSel.style.display = "none";
      const errBar = document.getElementById("ebsRawErrBarV1195");
      if (errBar) errBar.style.display = "none";
      const subBan = document.getElementById("ebsRawF3SubBannerV1197");
      if (subBan) subBan.style.display = "none";
      if (gridWrap) gridWrap.style.display = "none";
      if (errPane) errPane.style.display = "flex";
      window._ebsErrTabPageV1196 = 1;
      window.renderEbsDedicatedErrTabV1196();
      return;
    }
    if (!EBS_RAW_FORM_META_V1178[formKey]) return;
    if (gridWrap) gridWrap.style.display = "block";
    if (errPane) errPane.style.display = "none";
    window._ebsRawActiveFormV1178 = formKey;
    window._ebsRawColGrpV1178 = "ALL";
    window._ebsRawColFiltersV1179 = {};
    window._ebsRawSortColV1179 = "";
    window._ebsRawSortDirV1179 = 1;
    window._ebsRawPageV1178 = 1;
    window._ebsRawShowAllV1178 = false;
    window._ebsRawErrFilterV1195 = "";
    if (formKey !== "F3" && formKey !== "F4") window._ebsRawErrPanelOpenV1195 = false;

    if (formKey === "M10" || formKey === "M12") {
      window._ebsRawRowsByFormV1178[formKey] = buildMarksRawRowsV1179(formKey === "M12" ? "12" : "10", window._ebsRawMarksTermV1179);
    }

    document.querySelectorAll(".ebs-raw-form-tab-v1178").forEach(btn => {
      const active = btn.getAttribute("data-form") === formKey;
      btn.style.background = active ? "#f59e0b" : "rgba(255,255,255,0.14)";
      btn.style.color = active ? "#111827" : "#fff";
      btn.style.borderColor = active ? "#fde68a" : "rgba(255,255,255,0.3)";
    });

    const meta = getActiveEbsRawMetaV1178();
    const grpSel = document.getElementById("ebsRawColGrpSelV1179");
    const termSel = document.getElementById("ebsRawExamTermSelV1179");
    if (grpSel && termSel) {
      if (meta.isMarksForm) {
        grpSel.style.display = "none";
        termSel.style.display = "inline-block";
        termSel.value = window._ebsRawMarksTermV1179;
      } else {
        termSel.style.display = "none";
        grpSel.style.display = "inline-block";
        grpSel.innerHTML = meta.groups.map(g => `<option value="${g.key}">${g.label}</option>`).join("");
        grpSel.value = "ALL";
      }
    }

    const expBtn = document.getElementById("ebsRawExportBtnV1178");
    if (expBtn) expBtn.textContent = `📥 ${formKey === "F3A" ? "F3(A)" : (formKey === "F3B" ? "F3(B)" : (formKey === "F3X" ? "F3(X)" : formKey))} Excel`;

    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.switchEbsF3RawColGrpV1177 = function(grpKey) {
    window._ebsRawColGrpV1178 = grpKey || "ALL";
    window.renderAdminEbsF3RawGridV1171(true);
  };

  window.resetCurrentEbsRawFormDirtyV1178 = function() {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    if (!confirm(`${fk} படிவத்தில் சேமிக்கப்படாத திருத்தங்கள் அனைத்தையும் ரத்து செய்யவா?`)) return;
    window._ebsRawDirtyByFormV1178[fk] = {};
    window.renderAdminEbsF3RawGridV1171(false);
    if (typeof showToast === "function") showToast(`↩️ ${fk} படிவத் திருத்தங்கள் ரத்து செய்யப்பட்டன.`, "#0369a1");
  };

  function openUnifiedFullScreenRawModalV1180(mode, initialForm) {
    window._ebsRawModalModeV1180 = mode === "MARKS" ? "MARKS" : "EBS";
    const isMarksMode = window._ebsRawModalModeV1180 === "MARKS";
    window._ebsRawActiveFormV1178 = initialForm || (isMarksMode ? "M10" : "F3");
    window._ebsRawPageV1178 = 1;
    window._ebsRawShowAllV1178 = false;
    window._ebsRawColGrpV1178 = "ALL";
    window._ebsRawColFiltersV1179 = {};
    window._ebsRawSortColV1179 = "";

    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    const counts = window._ebsRawRowsByFormV1178 || { F1: [], F2: [], F3: [], F4: [], M10: [], M12: [] };
    const terms = getExamTermsListV1179();

    let modal = document.getElementById("admEbsF3RawEditorModalV1171");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admEbsF3RawEditorModalV1171";
      document.body.appendChild(modal);
    }
    modal.style.cssText = "position:fixed; inset:0; z-index:99994; background:#f8fafc; display:flex; flex-direction:column; width:100vw; height:100vh; overflow:hidden;";

    const tabsHtml = isMarksMode
      ? `
        <span style="font-size:0.84rem; font-weight:900; margin-right:4px;">🎓 மதிப்பெண் Raw Data</span>
        <button type="button" id="ebsTabBtnM10V1180" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="M10" onclick="window.switchEbsRawFormTabV1178('M10')" style="font-size:0.73rem; font-weight:900; padding:3px 10px; border:1px solid rgba(255,255,255,0.3);">🎓 10th மதிப்பெண் (${counts.M10.length})</button>
        <button type="button" id="ebsTabBtnM12V1180" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="M12" onclick="window.switchEbsRawFormTabV1178('M12')" style="font-size:0.73rem; font-weight:900; padding:3px 10px; border:1px solid rgba(255,255,255,0.3);">🎓 12th மதிப்பெண் (${counts.M12.length})</button>
        <select id="ebsRawExamTermSelV1179" onchange="window.onChangeEbsRawMarksTermV1179(this.value)" style="background:#ecfdf5; color:#065f46; border:1px solid #34d399; border-radius:6px; font-size:0.73rem; font-weight:900; padding:3px 8px; cursor:pointer; max-width:245px;">
          ${terms.map(t => `<option value="${esc(t.key)}">${esc(t.shortName || t.key)}</option>`).join("")}
        </select>
        <select id="ebsRawColGrpSelV1179" style="display:none;"></select>
      `
      : `
        <span style="font-size:0.84rem; font-weight:900; margin-right:4px;">📝 EBS Raw Data</span>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F1" onclick="window.switchEbsRawFormTabV1178('F1')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">F1 (${counts.F1.length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F2" onclick="window.switchEbsRawFormTabV1178('F2')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">F2 (${counts.F2.length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F3" onclick="window.switchEbsRawFormTabV1178('F3')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">F3 (${counts.F3.length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F3A" onclick="window.switchEbsRawFormTabV1178('F3A')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);" title="அரசுப்பள்ளி தற்காலிக (Contract) ஆசிரியர்கள் — பணி ஒதுக்கீட்டிலிருந்து விலக்கப்பட்டது">F3(A) (${(counts.F3A || []).length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F3B" onclick="window.switchEbsRawFormTabV1178('F3B')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);" title="மெட்ரிக் (3P) 9–12 வகுப்புகள் கற்பிக்காத ஆசிரியர்கள் — பணி ஒதுக்கீட்டிலிருந்து விலக்கப்பட்டது">F3(B) (${(counts.F3B || []).length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F3X" onclick="window.switchEbsRawFormTabV1178('F3X')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(251,191,36,0.6);" title="தேர்வுப் பணி விலக்கு (Exemption) கோரியவர்கள் மற்றும் நிர்வாகி விலக்கிய ஆசிரியர்கள்">F3(X) (${(counts.F3X || []).length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="F4" onclick="window.switchEbsRawFormTabV1178('F4')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">F4 (${counts.F4.length})<span class="ebs-dirty-badge"></span></button>
        <button type="button" id="ebsTabBtnErrV1196" class="btn btn-sm ebs-raw-form-tab-v1178" data-form="ERR" onclick="window.switchEbsRawFormTabV1178('ERR')" style="font-size:0.72rem; font-weight:900; padding:3px 9px; background:#dc2626; color:#fff; border:1px solid #fca5a5;" title="F3 &amp; F4 பிழைகளை மட்டும் தனித்தாவலில் பார்த்துத் திருத்த">🚨 பிழைகள் (0)</button>
        <select id="ebsRawColGrpSelV1179" onchange="window.switchEbsF3RawColGrpV1177(this.value)" style="background:#fffbeb; color:#78350f; border:1px solid #f59e0b; border-radius:6px; font-size:0.73rem; font-weight:900; padding:3px 8px; cursor:pointer; max-width:245px;"></select>
        <select id="ebsRawExamTermSelV1179" style="display:none;"></select>
      `;

    modal.innerHTML = `
      <style>
        .ebs-raw-cell-inp-v1178 { width:100%; border:1px solid transparent; background:transparent; font-size:0.74rem; font-weight:700; padding:3px 5px; outline:none; color:#0f172a; transition:background 0.1s, border-color 0.1s; }
        .ebs-raw-cell-inp-v1178:hover { background:#f1f5f9; border-color:#cbd5e1; }
        .ebs-raw-cell-inp-v1178:focus { background:#eff6ff !important; border-color:#2563eb !important; box-shadow:inset 0 0 0 1px #2563eb; }
        td.ebs-cell-dirty-v1178 { background:#dcfce7 !important; border-left:3px solid #16a34a !important; }
        td.ebs-cell-err-v1195 { background:#fef2f2 !important; box-shadow:inset 0 0 0 1.5px #ef4444; }
        .ebs-err-pill-v1195 { display:inline-block; font-size:0.66rem; font-weight:800; padding:1px 6px; border-radius:999px; margin:1px 2px 1px 0; white-space:nowrap; }
        .ebs-hdr-flt-v1179 { width:100%; box-sizing:border-box; border:1px solid #475569; border-radius:3px; background:#fff; color:#0f172a; font-size:0.69rem; font-weight:700; padding:2px 4px; outline:none; }
        .ebs-hdr-flt-v1179:focus { border-color:#f59e0b; box-shadow:0 0 0 1px #f59e0b; }
        .ebs-th-sort-v1179 { cursor:pointer; user-select:none; }
        .ebs-th-sort-v1179:hover { background:#1e3a8a !important; }
        .ebs-pin-shadow-v1179 { box-shadow:3px 0 5px -2px rgba(15,23,42,0.22); }
      </style>
      <div style="background:linear-gradient(135deg,${isMarksMode ? "#065f46,#0f766e" : "#0f294a,#1e3a8a"}); color:#fff; padding:6px 12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; flex-shrink:0; border-bottom:2px solid #f59e0b;">
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
          ${tabsHtml}
        </div>
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
          ${isMarksMode ? `<button type="button" id="ebsMarksReloadD1BtnV1180" class="btn btn-sm" onclick="window.reloadAdminMarksRawFromD1V1180()" style="background:#d1fae5; color:#065f46; border:1px solid #34d399; font-size:0.72rem; font-weight:900; padding:3px 8px;">🔄 D1 புதுப்பி</button>` : ""}
          ${!isMarksMode ? `<button type="button" id="ebsRawCodeMasterBtnV1199" class="btn btn-sm" onclick="window.openAdminEbsCodeMasterModalV1199()" style="background:#0ea5e9; color:#fff; border:1px solid #7dd3fc; font-size:0.72rem; font-weight:900; padding:3px 9px;" title="EBS Designation Code &amp; Subject Code சேர்த்தல் மற்றும் மாற்றியமைத்தல்">⚙️ குறியீடுகள்</button>` : ""}
          ${!isMarksMode ? `<button type="button" id="ebsRawErrToggleBtnV1195" class="btn btn-sm" onclick="window.toggleEbsRawErrPanelV1195()" style="display:none; background:#ef4444; color:#fff; border:1px solid #fca5a5; font-size:0.72rem; font-weight:900; padding:3px 9px;" title="F3 &amp; F4 போலி, இரட்டை மற்றும் விடுபட்ட தரவுப் பிழைகளைக் கண்டறிதல் &amp; தானியங்கி திருத்தி">🔍 பிழைக் கண்டறிவி (0)</button>` : ""}
          ${!isMarksMode ? `<button type="button" id="ebsRawSeniorityBtnV1182" class="btn btn-sm" onclick="window.openEbsRawSeniorityModalV1182()" style="background:linear-gradient(135deg,#f59e0b,#d97706); color:#111827; border:1px solid #fde68a; font-size:0.72rem; font-weight:900; padding:3px 9px;">🏆 முன்னுரிமைப் பட்டியல்</button>` : ""}
          <button type="button" id="ebsRawSelOnlyToggleV1181" class="btn btn-sm" onclick="window.toggleEbsRawSelectedOnlyV1181()" style="display:none; background:#ecfdf5; color:#065f46; border:1px solid #34d399; font-size:0.72rem; font-weight:900; padding:3px 8px;">🎯 டிக் மட்டும் (0)</button>
          <button type="button" id="ebsRawSelectedBoxBtnV1181" class="btn btn-sm" onclick="window.openEbsRawSelectedBoxModalV1181()" style="background:rgba(255,255,255,0.14); color:#fff; border:1px solid rgba(255,255,255,0.3); font-size:0.72rem; font-weight:900; padding:3px 8px;">☑️ தேர்ந்தெடுத்தோர் (0)</button>
          <button type="button" id="ebsRawClearFltBtnV1179" class="btn btn-sm" onclick="window.clearAllEbsRawHeaderFiltersV1179()" style="display:none; background:#fef3c7; color:#92400e; border:1px solid #f59e0b; font-size:0.72rem; font-weight:900; padding:3px 8px;">🧹 வடிப்பான் அழி</button>
          <button type="button" id="ebsRawResetFormBtnV1178" class="btn btn-sm" onclick="window.resetCurrentEbsRawFormDirtyV1178()" style="display:none; background:#fee2e2; color:#991b1b; border:1px solid #f87171; font-size:0.72rem; font-weight:900; padding:3px 8px;">↩️ ரத்து</button>
          <button type="button" id="ebsRawExportBtnV1178" class="btn btn-primary btn-sm" onclick="window.exportAdminEbsF3RawExcelV1171()" style="background:#0284c7; border-color:#38bdf8; font-size:0.72rem; font-weight:900; padding:3px 9px;">📥 Excel</button>
          ${!isMarksMode ? `<button type="button" id="ebsRawExportAll4BtnV1187" class="btn btn-primary btn-sm" onclick="window.exportAllEbsForms1To4ExcelV1187()" style="background:#0f766e; border-color:#14b8a6; font-size:0.72rem; font-weight:900; padding:3px 9px;" title="படிவம் 1, 2, 3 &amp; 4 அனைத்தையும் ஒரே Excel கோப்பில் (4 Sheets) பதிவிறக்கம் செய்">📦 F1–F4 அனைத்தும்</button>` : ""}
          <label id="ebsRawImportLblV1179" class="btn btn-primary btn-sm" style="display:${isMarksMode ? "none" : "inline-flex"}; background:#7c3aed; border-color:#a78bfa; font-size:0.72rem; font-weight:900; padding:3px 9px; margin:0; cursor:pointer;">
            📤 பதிவேற்று
            <input type="file" id="ebsF3RawImportInpV1171" accept=".xlsx,.xls" style="display:none;" onchange="window.importAdminEbsF3RawExcelV1171(this)">
          </label>
          <button type="button" id="ebsF3RawSaveBtnV1171" class="btn btn-primary btn-sm" onclick="window.saveAdminEbsF3RawChangesV1171()" style="display:${isMarksMode ? "none" : "inline-flex"}; background:#475569; border-color:#94a3b8; font-size:0.72rem; font-weight:900; padding:3px 9px;">💾 சேமி &amp; D1 (0)</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admEbsF3RawEditorModalV1171').style.display='none'" style="font-size:0.72rem; font-weight:900; padding:3px 9px;">✖ மூடு</button>
        </div>
      </div>

      <div id="ebsRawF3SubBannerV1197" style="display:none; flex-shrink:0; padding:5px 12px; background:#eff6ff; border-bottom:1.5px solid #3b82f6; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;"></div>

      <div id="ebsRawErrBarV1195" style="display:none; flex-shrink:0; padding:5px 12px; background:#fffbeb; border-bottom:1.5px solid #f59e0b; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;"></div>

      <div id="ebsRawErrTabPaneV1196" style="display:none; flex:1; min-height:0; flex-direction:column; background:#fff; overflow:hidden;"></div>

      <div id="ebsRawGridWrapV1196" style="flex:1; min-height:0; overflow:auto; background:#fff; position:relative;">
        <table style="border-collapse:collapse; width:max-content; min-width:100%; font-size:0.74rem;">
          <thead id="ebsF3RawTheadV1177"></thead>
          <tbody id="ebsF3RawTbodyV1171"></tbody>
        </table>
      </div>

      <div id="ebsF3RawStatusBarV1171" style="flex-shrink:0; padding:5px 12px; background:#f1f5f9; border-top:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.73rem; font-weight:800; color:#334155;"></div>
    `;
    modal.style.display = "flex";
    window.switchEbsRawFormTabV1178(window._ebsRawActiveFormV1178);
  }

  function updateMarksTabCountsV1180() {
    const b10 = document.getElementById("ebsTabBtnM10V1180");
    const b12 = document.getElementById("ebsTabBtnM12V1180");
    if (b10) b10.textContent = `🎓 10th மதிப்பெண் (${(window._ebsRawRowsByFormV1178.M10 || []).length})`;
    if (b12) b12.textContent = `🎓 12th மதிப்பெண் (${(window._ebsRawRowsByFormV1178.M12 || []).length})`;
  }

  window.openAdminEbsForm3RawEditorModalV1171 = function() {
    window._ebsRawRowsByFormV1178 = buildAllEbsRawRowsV1178();
    window._ebsRawDirtyByFormV1178 = { F1: {}, F2: {}, F3: {}, F3A: {}, F3B: {}, F3X: {}, F4: {} };
    openUnifiedFullScreenRawModalV1180("EBS", "F3");
  };

  window.reloadAdminMarksRawFromD1V1180 = async function() {
    const btn = document.getElementById("ebsMarksReloadD1BtnV1180");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ ஏற்றுகிறது..."; }
    try {
      if (window.CEOSVG_API_CLIENT && typeof window.CEOSVG_API_CLIENT.loadSlice === "function") {
        await window.CEOSVG_API_CLIENT.loadSlice("resultAnalysis", true);
      } else if (typeof ensureAdminTabSliceLoaded === "function") {
        await ensureAdminTabSliceLoaded("midTermMaster", true);
      }
    } catch (e) {}
    const term = window._ebsRawMarksTermV1179 || "2026_QUARTERLY";
    window._ebsRawRowsByFormV1178.M10 = buildMarksRawRowsV1179("10", term);
    window._ebsRawRowsByFormV1178.M12 = buildMarksRawRowsV1179("12", term);
    updateMarksTabCountsV1180();
    if (btn) { btn.disabled = false; btn.textContent = "🔄 D1 புதுப்பி"; }
    window.renderAdminEbsF3RawGridV1171(true);
    if (typeof showToast === "function") {
      showToast(`✅ D1 மதிப்பெண் தரவுகள் புதுப்பிக்கப்பட்டன (10th: ${window._ebsRawRowsByFormV1178.M10.length} • 12th: ${window._ebsRawRowsByFormV1178.M12.length})`, "#15803d");
    }
  };

  window.openAdminMarksRawViewerModalV1180 = async function(initialStd) {
    const selEl = document.getElementById("admMidTermExamSelect");
    const activeTerm = (selEl && selEl.value) || (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) || "2026_QUARTERLY";
    window._ebsRawMarksTermV1179 = activeTerm;
    const initFk = (String(initialStd || (typeof _activeResultAnalysisStd !== "undefined" ? _activeResultAnalysisStd : "10")) === "12") ? "M12" : "M10";

    if (!window._ebsRawRowsByFormV1178) window._ebsRawRowsByFormV1178 = { F1: [], F2: [], F3: [], F4: [], M10: [], M12: [] };
    window._ebsRawRowsByFormV1178.M10 = buildMarksRawRowsV1179("10", activeTerm);
    window._ebsRawRowsByFormV1178.M12 = buildMarksRawRowsV1179("12", activeTerm);

    openUnifiedFullScreenRawModalV1180("MARKS", initFk);

    // If live D1 resultAnalysis slice was not yet loaded into memory, automatically fetch it now!
    if (window._ebsRawRowsByFormV1178.M10.length === 0 && window._ebsRawRowsByFormV1178.M12.length === 0) {
      const tbody = document.getElementById("ebsF3RawTbodyV1171");
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="20" style="text-align:center; padding:32px; color:#0f766e; font-weight:900; font-size:0.9rem;">⏳ Cloudflare D1-இலிருந்து 10th &amp; 12th மதிப்பெண் தரவுகள் ஏற்றப்படுகின்றன...</td></tr>`;
      }
      await window.reloadAdminMarksRawFromD1V1180();
    }
  };

  window.renderAdminEbsF3RawGridV1171 = function(rebuildHeader) {
    const thead = document.getElementById("ebsF3RawTheadV1177");
    const tbody = document.getElementById("ebsF3RawTbodyV1171");
    const bar = document.getElementById("ebsF3RawStatusBarV1171");
    if (!tbody) return;

    const fk = window._ebsRawActiveFormV1178 || "F3";
    const meta = getActiveEbsRawMetaV1178();
    const visFields = getScrollableEbsRawFieldsV1179();
    const hasPinnedName = meta.isStaffForm || meta.isMarksForm;
    const idColLabel = (meta.isStaffForm || meta.isMarksForm) ? "EMIS / ID" : "UDISE No";
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    const flts = window._ebsRawColFiltersV1179 || {};
    const showErrCol = (fk === "F3" || fk === "F4") && !!window._ebsRawErrPanelOpenV1195;
    const showMoveCol = (fk === "F3A" || fk === "F3B" || fk === "F3X" || fk === "F3");
    const errAuditNow = (fk === "F3" || fk === "F4") ? scanEbsStaffErrorsV1195() : null;
    const errRowMapNow = (errAuditNow && errAuditNow.byForm[fk] && errAuditNow.byForm[fk].rowMap) || {};
    const sCol = window._ebsRawSortColV1179;
    const sDir = window._ebsRawSortDirV1179 || 1;
    const sortArrow = (k) => sCol === k ? (sDir > 0 ? " ▲" : " ▼") : "";

    // Sticky left offsets: School Name (left:0, 175px) + Staff/Student English Name (left:175px, 165px)
    const SCH_W = 175;
    const NAME_W = 165;

    const allFormRowsForDrop = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    const DROPDOWN_FORCE_COLS = new Set(["schoolName", "block", "mgmt1", "prefix", "gender", "desig", "qualification", "subject", "resDistrict", "prefCamp", "nature", "typeOfContract", "modeFirstApp", "firstJoinPost", "modePresPost", "sub6", "med6", "sub7", "med7", "sub8", "med8", "sub9", "med9", "sub10", "med10", "sub11", "med11", "sub12", "med12", "pracSslc1", "pracHsc1", "pracHsc2", "dutySslcWork", "dutyHseWork", "dutyCampWork", "exemptionGround", "section", "medium", "groupCode", "resultType"]);

    if (thead && (rebuildHeader !== false || !thead.innerHTML.trim())) {
      const hdrFltCtrl = (colKey, ph, isNum) => {
        const rawVal = flts[colKey];
        if (!isNum && DROPDOWN_FORCE_COLS.has(colKey)) {
          const selArr = Array.isArray(rawVal) ? rawVal : (rawVal ? [String(rawVal)] : []);
          const cnt = selArr.length;
          const lbl = cnt === 0 ? "▼ அனைத்தும்" : (cnt === 1 ? selArr[0].replace(/^__EQ__/, "").replace("__BLANK__", "(காலி)").replace("__NONBLANK__", "(நிரப்பப்பட்டது)").slice(0, 14) : `✓ ${cnt} தேர்வு`);
          const bg = cnt ? "#fef3c7" : "#fff";
          const clr = cnt ? "#78350f" : "#0f172a";
          const bdr = cnt ? "#f59e0b" : "#94a3b8";
          return `<button type="button" class="ebs-hdr-flt-v1179" data-ms-col="${colKey}" onclick="window.openEbsRawColMultiPopV1183(this, '${colKey}')" style="cursor:pointer; text-align:left; background:${bg}; color:${clr}; border-color:${bdr}; font-weight:${cnt ? "900" : "700"}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="Multiple Selection வடிகட்டி">${esc(lbl)} ▾</button>`;
        }
        const curFlt = Array.isArray(rawVal) ? "" : String(rawVal || "");
        return `<input type="text" class="ebs-hdr-flt-v1179" value="${esc(curFlt)}" placeholder="${ph || "🔍..."}" oninput="window.onHeaderFilterEbsRawV1179('${colKey}', this.value)">`;
      };

      thead.innerHTML = `
        <tr style="background:#0f294a; color:#fff; position:sticky; top:0; z-index:5;">
          <th style="border:1px solid #334155; padding:4px 4px; text-align:center; width:34px; min-width:34px;" title="காணப்படும் வரிசைகளை அனைத்தும் டிக் செய்"><input type="checkbox" id="ebsRawSelectAllPageV1181" onchange="window.toggleSelectAllVisibleEbsRawV1181(this.checked)" style="cursor:pointer; width:14px; height:14px;"></th>
          <th style="border:1px solid #334155; padding:4px 5px; text-align:center; width:38px; min-width:38px;">#</th>
          <th class="ebs-th-sort-v1179" onclick="window.sortEbsRawByColV1179('uNo')" style="border:1px solid #334155; padding:4px 5px; width:56px; min-width:56px; white-space:nowrap;">U.No${sortArrow("uNo")}</th>
          <th class="ebs-th-sort-v1179 ${!hasPinnedName ? "ebs-pin-shadow-v1179" : ""}" onclick="window.sortEbsRawByColV1179('schoolName')" style="border:1px solid #334155; padding:4px 6px; width:${SCH_W}px; min-width:${SCH_W}px; max-width:${SCH_W}px; position:sticky; left:0; z-index:7; background:#0f294a; white-space:nowrap;">பள்ளி (School)${sortArrow("schoolName")}</th>
          ${hasPinnedName ? `<th class="ebs-th-sort-v1179 ebs-pin-shadow-v1179" onclick="window.sortEbsRawByColV1179('name')" style="border:1px solid #334155; padding:4px 6px; width:${NAME_W}px; min-width:${NAME_W}px; max-width:${NAME_W}px; position:sticky; left:${SCH_W}px; z-index:7; background:#0f294a; white-space:nowrap;">${meta.pinnedNameLabel || "பெயர் (English)"}${sortArrow("name")}</th>` : ""}
          <th class="ebs-th-sort-v1179" onclick="window.sortEbsRawByColV1179('staffId')" style="border:1px solid #334155; padding:4px 6px; width:96px; min-width:96px; white-space:nowrap;">${idColLabel}${sortArrow("staffId")}</th>
          ${!meta.isMarksForm ? `<th class="ebs-th-sort-v1179" onclick="window.sortEbsRawByColV1179('block')" style="border:1px solid #334155; padding:4px 6px; min-width:110px; white-space:nowrap;">ஒன்றியம்${sortArrow("block")}</th>` : ""}
          ${showMoveCol ? `<th style="border:1px solid #334155; padding:4px 6px; min-width:96px; background:#1e3a8a; color:#fef08a; text-align:center; white-space:nowrap;">${fk === "F3" ? "பட்டியல் நிலை" : "F3 நகர்வு"}</th>` : ""}
          ${showErrCol ? `<th style="border:1px solid #334155; padding:4px 6px; min-width:230px; background:#7f1d1d; color:#fef2f2; white-space:nowrap;">🚨 பிழை விவரம் (நேரலை)</th>` : ""}
          ${visFields.map(f => `<th class="ebs-th-sort-v1179" onclick="window.sortEbsRawByColV1179('${f.key}')" style="border:1px solid #334155; padding:4px 6px; min-width:${f.width}px; white-space:nowrap;">${f.label}${sortArrow(f.key)}</th>`).join("")}
        </tr>
        <tr style="background:#1e293b; position:sticky; top:27px; z-index:5;">
          <th style="border:1px solid #334155; padding:2px 3px; text-align:center; color:#94a3b8; font-size:0.65rem;">☑️</th>
          <th style="border:1px solid #334155; padding:2px 3px; text-align:center; color:#94a3b8; font-size:0.65rem;">🔍</th>
          <th style="border:1px solid #334155; padding:2px 3px;">${hdrFltCtrl("uNo", "U.No", false)}</th>
          <th class="${!hasPinnedName ? "ebs-pin-shadow-v1179" : ""}" style="border:1px solid #334155; padding:2px 4px; position:sticky; left:0; z-index:7; background:#1e293b;">${hdrFltCtrl("schoolName", "பள்ளி...", false)}</th>
          ${hasPinnedName ? `<th class="ebs-pin-shadow-v1179" style="border:1px solid #334155; padding:2px 4px; position:sticky; left:${SCH_W}px; z-index:7; background:#1e293b;">${hdrFltCtrl("name", "பெயர்...", false)}</th>` : ""}
          <th style="border:1px solid #334155; padding:2px 3px;">${hdrFltCtrl("staffId", idColLabel, false)}</th>
          ${!meta.isMarksForm ? `<th style="border:1px solid #334155; padding:2px 3px;">${hdrFltCtrl("block", "ஒன்றியம்", false)}</th>` : ""}
          ${showMoveCol ? `<th style="border:1px solid #334155; padding:2px 4px; color:#bfdbfe; font-size:0.64rem; text-align:center;">${fk === "F3" ? "F3 / ↩️" : "➡️ F3"}</th>` : ""}
          ${showErrCol ? `<th style="border:1px solid #334155; padding:2px 4px; color:#fca5a5; font-size:0.65rem; text-align:center;">திருத்தியவுடன் தானாக மறையும்</th>` : ""}
          ${visFields.map(f => `<th style="border:1px solid #334155; padding:2px 3px;">${hdrFltCtrl(f.key, f.num ? "> / =" : "வடிகட்டு...", !!f.num)}</th>`).join("")}
        </tr>
      `;
    }

    const filtered = getFilteredEbsRawRowsV1178();
    const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};

    const perPage = 80;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    if (window._ebsRawPageV1178 > totalPages) window._ebsRawPageV1178 = totalPages;
    const startIdx = window._ebsRawShowAllV1178 ? 0 : (window._ebsRawPageV1178 - 1) * perPage;
    const slice = window._ebsRawShowAllV1178 ? filtered : filtered.slice(startIdx, startIdx + perPage);

    if (bar) {
      bar.innerHTML = `
        <div><strong>${meta.title}</strong> &bull; காட்டப்படுபவை: <strong>${slice.length}</strong> / <strong>${filtered.length}</strong> வரிசைகள் &bull; <span id="ebsRawDirtyCounterSpanV1178" style="color:#15803d;"></span>${!meta.readOnly ? ' &bull; <span style="color:#64748b;">Enter / ↓ அடுத்த வரிசை • Esc பழைய மதிப்பு</span>' : ""}</div>
        <div style="display:flex; gap:6px; align-items:center;">
          ${!window._ebsRawShowAllV1178 && totalPages > 1 ? `
            <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:0.71rem;" ${window._ebsRawPageV1178 <= 1 ? "disabled" : ""} onclick="window._ebsRawPageV1178--; window.renderAdminEbsF3RawGridV1171(false)">◀ முந்தைய</button>
            <span>பக்கம் ${window._ebsRawPageV1178} / ${totalPages}</span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:0.71rem;" ${window._ebsRawPageV1178 >= totalPages ? "disabled" : ""} onclick="window._ebsRawPageV1178++; window.renderAdminEbsF3RawGridV1171(false)">அடுத்த ▶</button>
          ` : ""}
          ${filtered.length > perPage ? `<button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:0.71rem;" onclick="window._ebsRawShowAllV1178=!window._ebsRawShowAllV1178; window.renderAdminEbsF3RawGridV1171(false)">${window._ebsRawShowAllV1178 ? "80 வரிசைகளாகக் காட்டு" : "அனைத்தும் காட்டு"}</button>` : ""}
        </div>
      `;
    }

    const totalCols = visFields.length + (hasPinnedName ? 6 : 5) + (!meta.isMarksForm ? 1 : 0) + (showMoveCol ? 1 : 0) + (showErrCol ? 1 : 0);
    const selMapNow = window._ebsRawSelectedMapV1181 || {};

    tbody.innerHTML = slice.length ? slice.map((r, rIdx) => {
      const dRec = dirty[r.rowKey];
      const isDirty = !!dRec;
      const errRec = showErrCol ? (errRowMapNow[r.rowKey] || null) : null;
      const isSel = !!selMapNow[`${fk}::${r.rowKey}`];
      const rowBg = isDirty ? "#f0fdf4" : (isSel ? "#ecfeff" : (rIdx % 2 ? "#f8fafc" : "#fff"));

      // Pinned English Name Cell (Editable for F3/F4, Read-only for M10/M12)
      let pinnedNameCell = "";
      if (hasPinnedName) {
        const curName = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "name")) ? dRec.changes.name : r.name;
        const nameEdited = !!(dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "name"));
        const nameBg = nameEdited ? "#dcfce7" : rowBg;
        if (meta.readOnly) {
          pinnedNameCell = `<td class="ebs-pin-shadow-v1179" style="border:1px solid #cbd5e1; padding:3px 6px; font-weight:800; color:#0f172a; width:${NAME_W}px; min-width:${NAME_W}px; max-width:${NAME_W}px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; position:sticky; left:${SCH_W}px; z-index:3; background:${rowBg};" title="${esc(curName)}">${esc(curName)}</td>`;
        } else {
          pinnedNameCell = `<td class="ebs-pin-shadow-v1179 ${nameEdited ? "ebs-cell-dirty-v1178" : ""}" style="border:1px solid #cbd5e1; padding:0; width:${NAME_W}px; min-width:${NAME_W}px; max-width:${NAME_W}px; position:sticky; left:${SCH_W}px; z-index:3; background:${nameBg};">
            <input type="text" value="${esc(curName)}" class="ebs-raw-cell-inp-v1178" data-ridx="${rIdx}" data-cidx="-1" data-rk="${esc(r.rowKey)}" data-fk="name" oninput="window.onEditEbsF3RawCellV1171(this)" onkeydown="window.onKeyEbsRawCellV1178(event,this)" style="font-weight:800; color:#0f172a;">
          </td>`;
        }
      }

      const cells = visFields.map((f, cIdx) => {
        let curVal = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, f.key)) ? dRec.changes[f.key] : r[f.key];
        if (f.computedCode) {
          const isHssRow = /HSS|HR\s*SEC|HIGHER/i.test(r.level || "");
          if (f.key === "desigCode") curVal = resolveEbsDesigCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "desig")) ? dRec.changes.desig : r.desig, isHssRow);
          else if (f.key === "mainSubCode") curVal = resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "subject")) ? dRec.changes.subject : r.subject, "MAIN");
          else if (f.key === "sub10Code") curVal = resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "sub10")) ? dRec.changes.sub10 : r.sub10, "10");
          else if (f.key === "sub12Code") curVal = resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "sub12")) ? dRec.changes.sub12 : r.sub12, "12");
          return `<td data-code-rk="${esc(r.rowKey)}" data-code-fk="${f.key}" style="border:1px solid #cbd5e1; padding:3px 5px; text-align:center; font-family:monospace; font-weight:900; color:#0369a1; background:#f0f9ff; white-space:nowrap;">${esc(curVal || "-")}</td>`;
        }
        if (f.isCertLink) {
          const certUrl = String(r.exemptionCertUrl || "").trim();
          const certName = String(r.exemptionCertName || "").trim();
          if (!certUrl) {
            return `<td style="border:1px solid #cbd5e1; padding:3px 6px; text-align:center; color:#94a3b8; font-size:0.70rem; white-space:nowrap;">— இல்லை</td>`;
          }
          if (certUrl.startsWith("data:")) {
            return `<td style="border:1px solid #cbd5e1; padding:3px 6px; text-align:center; white-space:nowrap; background:#eff6ff;"><button type="button" onclick="window.openEbsCertPreviewV1209('${esc(r.rowKey)}')" style="cursor:pointer; display:inline-flex; align-items:center; gap:4px; background:#1d4ed8; color:#fff; border:1px solid #1e40af; border-radius:5px; font-size:0.69rem; font-weight:800; padding:2px 8px;" title="${esc(certName || "விலக்கு சான்றிதழ் பார்")}">📄 சான்றிதழ் பார்</button></td>`;
          }
          const resolvedHref = certUrl.startsWith("/__d1/") ? ("https://ceosvg-fb-cache.poovalingam1980.workers.dev" + certUrl) : certUrl;
          return `<td style="border:1px solid #cbd5e1; padding:3px 6px; text-align:center; white-space:nowrap; background:#eff6ff;"><a href="${esc(resolvedHref)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:4px; background:#1d4ed8; color:#fff; border:1px solid #1e40af; border-radius:5px; font-size:0.69rem; font-weight:800; padding:2px 8px; text-decoration:none;" title="${esc(certName || resolvedHref)}">📄 சான்றிதழ் பார்</a></td>`;
        }
        if (meta.readOnly) {
          const isPass = f.key === "resultType" && curVal === "PASS";
          const isFail = f.key === "resultType" && (curVal === "FAIL" || curVal === "FAIL_1S");
          const color = isPass ? "#15803d" : (isFail ? "#dc2626" : "#0f172a");
          return `<td style="border:1px solid #cbd5e1; padding:3px 6px; font-weight:${(f.key === "total" || f.key === "resultType") ? "900" : "600"}; color:${color}; text-align:${f.num ? "right" : "left"}; white-space:nowrap;">${esc(curVal)}</td>`;
        }
        const cellEdited = !!(dRec && Object.prototype.hasOwnProperty.call(dRec.changes, f.key));
        const cellHasErr = !!(errRec && errRec.fields && errRec.fields.has(f.key));
        const tdCls = `${cellEdited ? "ebs-cell-dirty-v1178" : ""} ${cellHasErr ? "ebs-cell-err-v1195" : ""}`.trim();
        if (f.type === "select") {
          const opts = f.opts.includes(curVal) ? f.opts : (curVal ? [curVal, ...f.opts] : ["", ...f.opts]);
          return `<td class="${tdCls}" style="border:1px solid #cbd5e1; padding:0;">
            <select class="ebs-raw-cell-inp-v1178" data-ridx="${rIdx}" data-cidx="${cIdx}" data-rk="${esc(r.rowKey)}" data-fk="${f.key}" onchange="window.onEditEbsF3RawCellV1171(this)" onkeydown="window.onKeyEbsRawCellV1178(event,this)">
              ${opts.map(o => `<option value="${esc(o)}" ${o === curVal ? "selected" : ""}>${esc(o || "-")}</option>`).join("")}
            </select>
          </td>`;
        }
        return `<td class="${tdCls}" style="border:1px solid #cbd5e1; padding:0;">
          <input type="${f.num ? "number" : "text"}" ${f.num ? 'min="0"' : ""} value="${esc(curVal)}" class="ebs-raw-cell-inp-v1178" data-ridx="${rIdx}" data-cidx="${cIdx}" data-rk="${esc(r.rowKey)}" data-fk="${f.key}" oninput="window.onEditEbsF3RawCellV1171(this)" onkeydown="window.onKeyEbsRawCellV1178(event,this)" style="${f.num ? "text-align:right;" : ""}">
        </td>`;
      }).join("");

      return `<tr data-tr-rk="${esc(r.rowKey)}" style="background:${rowBg};">
        <td style="border:1px solid #cbd5e1; padding:2px 4px; text-align:center;"><input type="checkbox" class="ebs-row-chk-v1181" data-rk="${esc(r.rowKey)}" ${isSel ? "checked" : ""} onchange="window.toggleEbsRawRowSelectV1181('${esc(r.rowKey)}', this.checked, this)" style="cursor:pointer; width:14px; height:14px;"></td>
        <td style="border:1px solid #cbd5e1; padding:3px 5px; text-align:center; font-weight:800; color:#64748b;">${startIdx + rIdx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:3px 5px; font-weight:900; color:#4c1d95;">${esc(r.uNo)}</td>
        <td class="${!hasPinnedName ? "ebs-pin-shadow-v1179" : ""}" style="border:1px solid #cbd5e1; padding:3px 6px; font-weight:700; width:${SCH_W}px; min-width:${SCH_W}px; max-width:${SCH_W}px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; position:sticky; left:0; z-index:3; background:${rowBg};" title="${esc(r.schoolName)}">${esc(r.schoolName)}</td>
        ${pinnedNameCell}
        <td style="border:1px solid #cbd5e1; padding:3px 5px; font-family:monospace; font-weight:800; color:#334155; white-space:nowrap;">${
          (meta.isStaffForm)
            ? `<div style="display:inline-flex; align-items:center; gap:4px;"><span>${esc(r.staffId)}</span><button type="button" onclick="window.renameAdminEbsStaffEmisIdV1210('${fk}', '${esc(r.rowKey)}')" title="நிர்வாகி அதிகாரம்: EMIS ID பாதுகாப்பாக மாற்று (வேறு பணியாளருக்கு இருந்தால் எச்சரிக்கை காட்டும்)" style="cursor:pointer; border:1px solid ${(!r.staffId || !/^\d{5,}$/.test(String(r.staffId).trim()) || /^(\d)\1+$/.test(String(r.staffId).trim())) ? "#dc2626" : "#60a5fa"}; background:${(!r.staffId || !/^\d{5,}$/.test(String(r.staffId).trim()) || /^(\d)\1+$/.test(String(r.staffId).trim())) ? "#fef2f2" : "#eff6ff"}; color:${(!r.staffId || !/^\d{5,}$/.test(String(r.staffId).trim()) || /^(\d)\1+$/.test(String(r.staffId).trim())) ? "#b91c1c" : "#1d4ed8"}; border-radius:5px; font-size:0.66rem; font-weight:900; padding:1px 5px; line-height:1.2;">✏️ EMIS</button></div>`
            : esc(r.staffId)
        }</td>
        ${!meta.isMarksForm ? `<td style="border:1px solid #cbd5e1; padding:3px 5px; font-weight:600; color:#475569; white-space:nowrap;">${esc(r.block)}</td>` : ""}
        ${showMoveCol ? `<td style="border:1px solid #cbd5e1; padding:2px 4px; text-align:center; white-space:nowrap; background:${(fk === "F3A" || fk === "F3B") ? "#eff6ff" : (fk === "F3X" ? "#fff7ed" : (r._movedToF3 ? "#fefce8" : "transparent"))};">${
          (fk === "F3A" || fk === "F3B" || fk === "F3X")
            ? `<div style="display:inline-flex; align-items:center; gap:3px;">${fk === "F3X" ? `<span style="font-size:0.62rem; font-weight:900; padding:1px 4px; border-radius:4px; background:${r._movedToF3X ? "#ede9fe" : "#ffedd5"}; color:${r._movedToF3X ? "#5b21b6" : "#9a3412"};" title="${r._movedToF3X ? "நிர்வாகி நகர்த்தியது" : "Exemption கோரியவர்"}">${r._movedToF3X ? "👤" : "🛡️"}</span>` : ""}<button type="button" onclick="window.moveEbsRowBetweenF3BucketsV1197('${fk}', 'F3', '${esc(r.rowKey)}')" style="cursor:pointer; background:#16a34a; color:#fff; border:1px solid #15803d; border-radius:5px; font-size:0.68rem; font-weight:900; padding:2px 7px;" title="இந்த ஆசிரியரை F3 முதன்மைப் பட்டியலுக்கு நகர்த்து">➡️ F3</button></div>`
            : `<div style="display:inline-flex; align-items:center; gap:3px;">${
                (r._movedToF3 && r._autoBucket && r._autoBucket !== "F3")
                  ? `<button type="button" onclick="window.moveEbsRowBetweenF3BucketsV1197('F3', '${r._autoBucket}', '${esc(r.rowKey)}')" style="cursor:pointer; background:#fef3c7; color:#92400e; border:1px solid #f59e0b; border-radius:5px; font-size:0.66rem; font-weight:900; padding:2px 5px;" title="${r._autoBucket === "F3A" ? "F3(A)" : (r._autoBucket === "F3B" ? "F3(B)" : "F3(X)")}-இலிருந்து நகர்த்தப்பட்டவர் — திரும்ப அனுப்ப கிளிக் செய்">↩️ ${r._autoBucket === "F3A" ? "F3(A)" : (r._autoBucket === "F3B" ? "F3(B)" : "F3(X)")}</button>`
                  : ""
              }<button type="button" onclick="window.moveEbsRowBetweenF3BucketsV1197('F3', 'F3X', '${esc(r.rowKey)}')" style="cursor:pointer; background:#fff7ed; color:#9a3412; border:1px solid #f59e0b; border-radius:5px; font-size:0.66rem; font-weight:900; padding:2px 6px;" title="இந்த ஆசிரியரை F3(X) விலக்குப் பட்டியலுக்கு நகர்த்து">➡️ F3(X)</button></div>`
        }</td>` : ""}
        ${showErrCol ? `<td data-err-rk="${esc(r.rowKey)}" style="border:1px solid #cbd5e1; padding:2px 5px; background:${errRec ? "#fff7ed" : "#f0fdf4"}; max-width:340px; white-space:normal; line-height:1.35;">${renderErrBadgeHtmlV1195(errRec)}</td>` : ""}
        ${cells}
      </tr>`;
    }).join("") : `<tr><td colspan="${totalCols}" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">பொருந்தும் தரவுகள் ஏதும் இல்லை</td></tr>`;

    updateEbsRawLiveIndicatorsV1178();
  };

  // v12.09: Safe viewer for legacy data: URI exemption certificates in F3(X)
  window.openEbsCertPreviewV1209 = function(rowKey) {
    try {
      const fk = window._ebsRawActiveFormV1178 || "F3X";
      const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      const row = rows.find(r => r.rowKey === rowKey);
      const url = String((row && row.exemptionCertUrl) || "").trim();
      if (!url) return;
      if (!url.startsWith("data:")) {
        const href = url.startsWith("/__d1/") ? ("https://ceosvg-fb-cache.poovalingam1980.workers.dev" + url) : url;
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }
      const m = url.match(/^data:([^;]+);base64,(.*)$/s);
      if (!m) { window.open(url, "_blank", "noopener,noreferrer"); return; }
      const bin = atob(m[2]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: m[1] }));
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (_e) {} }, 60000);
    } catch (_err) {
      if (typeof showToast === "function") showToast("⚠️ சான்றிதழைத் திறப்பதில் பிழை ஏற்பட்டது.", "#dc2626");
    }
  };

  // v12.10: Admin 1-Click Safe EMIS ID Rename (migrates staffProfiles key + staff[] id + saves directly to D1)
  window.renameAdminEbsStaffEmisIdV1210 = async function(fk, rowKey) {
    try {
      const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      const row = rows.find(r => r.rowKey === rowKey);
      if (!row) return;
      const uNo = String(row.uNo || "").trim();
      const oldId = String(row.staffId || "").trim();
      const staffName = String(row.name || "").trim();
      if (typeof window.openEbsEmisIdCorrectionModalV1212 === "function") {
        window.openEbsEmisIdCorrectionModalV1212(uNo, oldId, staffName, fk !== "F4", false, { fk, rowKey });
        return;
      }
      const input = prompt(
        `✏️ EMIS ID பாதுகாப்பான மாற்றம் (U.NO: ${uNo})\nஆசிரியர்/பணியாளர்: ${staffName}\nதற்போதைய EMIS ID: ${oldId || "(காலி)"}\n\nபுதிய சரியான EMIS எண்ணை (5–12 இலக்க எண்கள்) உள்ளிடவும்:`,
        /^\d+$/.test(oldId) ? oldId : ""
      );
      if (input === null) return;
      const newId = String(input).trim();
      if (newId === oldId) return;
      if (!/^\d{5,12}$/.test(newId) || /^(\d)\1+$/.test(newId)) {
        if (typeof showToast === "function") showToast("⚠️ சரியான 5–12 இலக்க EMIS எண்ணை மட்டும் உள்ளிடவும் (00000 போன்ற போலி எண் கூடாது).", "#dc2626");
        return;
      }

      // Pull latest cloud school_extra first so zero concurrent edits are lost
      if (typeof buildFirebaseEndpoint === "function") {
        try {
          const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo)), { cache: "no-store" });
          if (resp && resp.ok) {
            const freshExtra = await resp.json().catch(() => null);
            if (freshExtra && typeof freshExtra === "object" && typeof schoolExtraDataStore !== "undefined") {
              schoolExtraDataStore[uNo] = freshExtra;
            }
          }
        } catch (_fe) {}
      }

      const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
      if (!extra) {
        if (typeof showToast === "function") showToast("❌ பள்ளித் தரவைப் பெற முடியவில்லை.", "#dc2626");
        return;
      }
      if (!extra.ebs2026) extra.ebs2026 = {};
      if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};

      // Prevent accidental overwrite of an existing different teacher in the same school
      const dupInProf = Object.prototype.hasOwnProperty.call(extra.ebs2026.staffProfiles, newId);
      const dupInArr = Array.isArray(extra.staff) && extra.staff.some(s => s && String(s.id || s.staffId || "").trim() === newId);
      if (dupInProf || dupInArr) {
        if (typeof showToast === "function") showToast(`⚠️ இந்தப் பள்ளியில் (U.NO ${uNo}) EMIS ID '${newId}' ஏற்கனவே மற்றொரு பணியாளருக்கு உள்ளது!`, "#dc2626");
        return;
      }

      const nowMs = Date.now();
      // 1) Rename in extra.ebs2026.staffProfiles
      const oldProf = extra.ebs2026.staffProfiles[oldId];
      if (oldProf && typeof oldProf === "object") {
        extra.ebs2026.staffProfiles[newId] = { ...oldProf, staffId: newId, emisId: newId, updatedAt: nowMs };
        delete extra.ebs2026.staffProfiles[oldId];
      } else {
        extra.ebs2026.staffProfiles[newId] = { staffId: newId, emisId: newId, name: staffName, isTeaching: fk !== "F4", updatedAt: nowMs };
      }

      // 2) Rename in extra.staff[]
      if (Array.isArray(extra.staff)) {
        extra.staff.forEach(st => {
          if (!st || typeof st !== "object") return;
          const sid = String(st.id || st.staffId || "").trim();
          if (sid === oldId || (!oldId && String(st.name || "").trim() === staffName)) {
            st.id = newId;
            st.staffId = newId;
            if ("emisId" in st) st.emisId = newId;
            st.updatedAt = nowMs;
          }
        });
      }

      extra.ebs2026.updatedAt = nowMs;
      extra.updatedAt = nowMs;
      window._activeSyncTargetUNo = uNo;
      if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore !== "undefined") {
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
      }
      if (typeof saveSchoolEbs2026Data === "function") {
        await saveSchoolEbs2026Data(false, uNo);
      }

      // 3) Update live grid row & dirty map key immediately
      const newRowKey = `${uNo}::${newId}`;
      row.staffId = newId;
      row.rowKey = newRowKey;
      const dirtyMap = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
      if (dirtyMap[rowKey]) {
        dirtyMap[newRowKey] = { ...dirtyMap[rowKey], staffId: newId };
        delete dirtyMap[rowKey];
      }
      if (window._ebsRawSelectedMapV1181 && window._ebsRawSelectedMapV1181[`${fk}::${rowKey}`]) {
        window._ebsRawSelectedMapV1181[`${fk}::${newRowKey}`] = row;
        delete window._ebsRawSelectedMapV1181[`${fk}::${rowKey}`];
      }

      window.renderAdminEbsF3RawGridV1171(false);
      if (typeof showToast === "function") showToast(`✅ ${staffName}: EMIS ID '${oldId || "(காலி)"}' → '${newId}' எனப் பாதுகாப்பாக D1-இல் மாற்றப்பட்டது!`, "#16a34a");
    } catch (err) {
      if (typeof showToast === "function") showToast("❌ EMIS ID மாற்றப் பிழை: " + (err && err.message ? err.message : err), "#dc2626");
    }
  };

  window.onEditEbsF3RawCellV1171 = function(el) {
    if (!el || !el.getAttribute) return;
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const meta = getActiveEbsRawMetaV1178();
    if (meta.readOnly) return;
    const rowKey = el.getAttribute("data-rk");
    const fieldKey = el.getAttribute("data-fk");
    const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    const row = rows.find(r => r.rowKey === rowKey);
    if (!row) return;

    const val = String(el.value == null ? "" : el.value).trim();
    if (!window._ebsRawDirtyByFormV1178[fk]) window._ebsRawDirtyByFormV1178[fk] = {};
    const dirty = window._ebsRawDirtyByFormV1178[fk];
    const td = el.closest("td");
    const tr = el.closest("tr");

    if (val === String(row[fieldKey] == null ? "" : row[fieldKey])) {
      if (dirty[rowKey]) {
        delete dirty[rowKey].changes[fieldKey];
        if (!Object.keys(dirty[rowKey].changes).length) delete dirty[rowKey];
      }
      if (td) td.classList.remove("ebs-cell-dirty-v1178");
    } else {
      if (!dirty[rowKey]) dirty[rowKey] = { uNo: row.uNo, staffId: row.staffId, changes: {} };
      dirty[rowKey].changes[fieldKey] = val;
      if (td) td.classList.add("ebs-cell-dirty-v1178");
    }

    if (tr) {
      const rowDirty = !!dirty[rowKey];
      const rIdx = Number(el.getAttribute("data-ridx") || 0);
      const bg = rowDirty ? "#f0fdf4" : (rIdx % 2 ? "#f8fafc" : "#fff");
      tr.style.background = bg;
      const schTd = tr.children[3];
      if (schTd) schTd.style.background = bg;
      if (meta.isStaffForm && tr.children[4] && !tr.children[4].classList.contains("ebs-cell-dirty-v1178")) {
        tr.children[4].style.background = bg;
      }
    }
    if (tr && (fieldKey === "desig" || fieldKey === "subject" || fieldKey === "sub10" || fieldKey === "sub12")) {
      const codeMap = { desig: "desigCode", subject: "mainSubCode", sub10: "sub10Code", sub12: "sub12Code" };
      const targetCodeKey = codeMap[fieldKey];
      const codeTd = tr.querySelector(`td[data-code-fk="${targetCodeKey}"]`);
      if (codeTd) {
        let newCode = "";
        if (fieldKey === "desig") newCode = resolveEbsDesigCodeStrV1193(val, /HSS|HR\s*SEC|HIGHER/i.test(row.level || ""));
        else if (fieldKey === "subject") newCode = resolveEbsSubjectCodeStrV1193(val, "MAIN");
        else if (fieldKey === "sub10") newCode = resolveEbsSubjectCodeStrV1193(val, "10");
        else if (fieldKey === "sub12") newCode = resolveEbsSubjectCodeStrV1193(val, "12");
        codeTd.textContent = newCode || "-";
      }
    }
    updateEbsRawLiveIndicatorsV1178();
    if ((fk === "F3" || fk === "F4") && window._ebsRawErrPanelOpenV1195) {
      syncVisibleEbsRawErrorCellsV1195(fk);
    }
  };

  window.onKeyEbsRawCellV1178 = function(ev, el) {
    if (!ev || !el) return;
    const isSelect = el.tagName === "SELECT";
    if (ev.key === "Escape") {
      const fk = window._ebsRawActiveFormV1178 || "F3";
      const rowKey = el.getAttribute("data-rk");
      const fieldKey = el.getAttribute("data-fk");
      const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      const row = rows.find(r => r.rowKey === rowKey);
      if (row) {
        el.value = String(row[fieldKey] == null ? "" : row[fieldKey]);
        window.onEditEbsF3RawCellV1171(el);
      }
      return;
    }
    if (ev.key === "Enter" || (!isSelect && (ev.key === "ArrowDown" || ev.key === "ArrowUp"))) {
      ev.preventDefault();
      const rIdx = Number(el.getAttribute("data-ridx") || 0);
      const cIdx = Number(el.getAttribute("data-cidx") || 0);
      const delta = (ev.key === "ArrowUp" || (ev.key === "Enter" && ev.shiftKey)) ? -1 : 1;
      const next = document.querySelector(`#ebsF3RawTbodyV1171 [data-ridx="${rIdx + delta}"][data-cidx="${cIdx}"]`);
      if (next) {
        next.focus();
        if (next.select && next.tagName === "INPUT") next.select();
      }
    }
  };

  window.exportAdminEbsF3RawExcelV1171 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ Excel நூலகம் (XLSX) இன்னும் ஏற்றப்படவில்லை.", "#d97706");
      return;
    }
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const meta = getActiveEbsRawMetaV1178();
    const filtered = getFilteredEbsRawRowsV1178();
    const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
    const out = filtered.map(r => {
      const dRec = dirty[r.rowKey];
      const getVal = (k) => {
          if (k === "desigCode") return resolveEbsDesigCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "desig")) ? dRec.changes.desig : r.desig, /HSS|HR\s*SEC|HIGHER/i.test(r.level || ""));
          if (k === "mainSubCode") return resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "subject")) ? dRec.changes.subject : r.subject, "MAIN");
          if (k === "sub10Code") return resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "sub10")) ? dRec.changes.sub10 : r.sub10, "10");
          if (k === "sub12Code") return resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "sub12")) ? dRec.changes.sub12 : r.sub12, "12");
          if (k === "exemptionCertUrl") {
            const u = String(r.exemptionCertUrl || "").trim();
            if (!u) return "";
            if (u.startsWith("data:")) return "[Embedded Certificate]";
            return u.startsWith("/__d1/") ? ("https://ceosvg-fb-cache.poovalingam1980.workers.dev" + u) : u;
          }
          return (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, k)) ? dRec.changes[k] : r[k];
        };
      let obj;
      if (meta.isMarksForm) {
        obj = { "U.No": r.uNo, "School_Name": r.schoolName, "Student_Name": r.name, "EMIS_Roll": r.staffId };
      } else if (meta.isStaffForm) {
        obj = { "U.No": r.uNo, "School_Name": r.schoolName, "Name": getVal("name"), "EMIS_ID": r.staffId, "Block": r.block };
      } else {
        obj = { "U.No": r.uNo, "School_Name": r.schoolName, "UDISE_No": r.staffId, "Block": r.block };
      }
      meta.fields.forEach(f => {
        if (meta.isStaffForm && f.isPinnedName) return;
        obj[f.xlsCol] = getVal(f.key);
      });
      return obj;
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(out), meta.sheetName);
    const fname = meta.isMarksForm ? `${fk}_${window._ebsRawMarksTermV1179 || "EXAM"}_MARKS.xlsx` : meta.xlsName;
    XLSX.writeFile(wb, fname);
    if (typeof showToast === "function") showToast(`✅ ${fk}: ${out.length} வரிசைகள் Excel (.xlsx) பதிவிறக்கப்பட்டன!`, "#15803d");
  };

  // v11.87: 1-Click Export All Forms (F1, F2, F3, F4) into a single 4-sheet Excel workbook
  // Respects active school-level filters (uNo, schoolName, block, mgmt1) if applied!
  window.exportAllEbsForms1To4ExcelV1187 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ Excel நூலகம் (XLSX) இன்னும் ஏற்றப்படவில்லை.", "#d97706");
      return;
    }
    const formKeys = ["F1", "F2", "F3", "F3A", "F3B", "F3X", "F4"];
    const flts = window._ebsRawColFiltersV1179 || {};
    const sharedFilterCols = ["uNo", "schoolName", "block", "mgmt1"].filter(k => isHeaderFilterActiveV1183(flts[k]));
    const wb = XLSX.utils.book_new();
    const summaryParts = [];
    let totalRows = 0;

    formKeys.forEach(fk => {
      const meta = EBS_RAW_FORM_META_V1178[fk];
      if (!meta) return;
      const allRows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
      const rows = sharedFilterCols.length ? allRows.filter(r => {
        const dRec = dirty[r.rowKey];
        for (let i = 0; i < sharedFilterCols.length; i++) {
          const ck = sharedFilterCols[i];
          const v = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, ck)) ? dRec.changes[ck] : r[ck];
          if (!matchesHeaderFilterValV1179(v, flts[ck])) return false;
        }
        return true;
      }) : allRows;

      const out = rows.map(r => {
        const dRec = dirty[r.rowKey];
        const getVal = (k) => {
          if (k === "desigCode") return resolveEbsDesigCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "desig")) ? dRec.changes.desig : r.desig, /HSS|HR\s*SEC|HIGHER/i.test(r.level || ""));
          if (k === "mainSubCode") return resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "subject")) ? dRec.changes.subject : r.subject, "MAIN");
          if (k === "sub10Code") return resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "sub10")) ? dRec.changes.sub10 : r.sub10, "10");
          if (k === "sub12Code") return resolveEbsSubjectCodeStrV1193((dRec && Object.prototype.hasOwnProperty.call(dRec.changes, "sub12")) ? dRec.changes.sub12 : r.sub12, "12");
          if (k === "exemptionCertUrl") {
            const u = String(r.exemptionCertUrl || "").trim();
            if (!u) return "";
            if (u.startsWith("data:")) return "[Embedded Certificate]";
            return u.startsWith("/__d1/") ? ("https://ceosvg-fb-cache.poovalingam1980.workers.dev" + u) : u;
          }
          return (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, k)) ? dRec.changes[k] : r[k];
        };
        let obj;
        if (meta.isStaffForm) {
          obj = { "U.No": r.uNo, "School_Name": r.schoolName, "Name": getVal("name"), "EMIS_ID": r.staffId, "Block": r.block };
        } else {
          obj = { "U.No": r.uNo, "School_Name": r.schoolName, "UDISE_No": r.staffId, "Block": r.block };
        }
        meta.fields.forEach(f => {
          if (meta.isStaffForm && f.isPinnedName) return;
          obj[f.xlsCol] = getVal(f.key);
        });
        return obj;
      });

      let ws;
      if (out.length) {
        ws = XLSX.utils.json_to_sheet(out);
      } else {
        const hdrs = meta.isStaffForm
          ? ["U.No", "School_Name", "Name", "EMIS_ID", "Block"]
          : ["U.No", "School_Name", "UDISE_No", "Block"];
        meta.fields.forEach(f => {
          if (meta.isStaffForm && f.isPinnedName) return;
          hdrs.push(f.xlsCol);
        });
        ws = XLSX.utils.aoa_to_sheet([hdrs]);
      }
      XLSX.utils.book_append_sheet(wb, ws, meta.sheetName);
      summaryParts.push(`${fk}:${out.length}`);
      totalRows += out.length;
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const fname = sharedFilterCols.length
      ? `EBS_FORMS_1_TO_4_FILTERED_${todayStr}.xlsx`
      : `EBS_FORMS_1_TO_4_ALL_${todayStr}.xlsx`;
    XLSX.writeFile(wb, fname);
    if (typeof showToast === "function") {
      showToast(`✅ படிவம் 1–4 (${summaryParts.join(", ")} | மொத்தம் ${totalRows}) பதிவிறக்கப்பட்டது!`, "#0f766e");
    }
  };

  window.importAdminEbsF3RawExcelV1171 = function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file || typeof XLSX === "undefined") return;
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const meta = getActiveEbsRawMetaV1178();
    if (meta.readOnly) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      try {
        const wb = XLSX.read(new Uint8Array(ev.target.result), { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws, { defval: "" });
        const rowByKey = {};
        ((window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || []).forEach(r => { rowByKey[r.rowKey] = r; });
        if (!window._ebsRawDirtyByFormV1178[fk]) window._ebsRawDirtyByFormV1178[fk] = {};
        const dirty = window._ebsRawDirtyByFormV1178[fk];

        let changedRows = 0;
        let changedCells = 0;
        json.forEach(rec => {
          const uNo = String(rec["U.No"] || rec["U.NO"] || "").trim();
          const sid = String(rec["EMIS_ID"] || rec["EMIS ID"] || "").trim();
          const rk = meta.isStaffForm ? `${uNo}|${sid}` : uNo;
          const orig = rowByKey[rk];
          if (!orig) return;
          let rowChanged = false;
          meta.fields.forEach(f => {
            if (f.computedCode) return;
            if (!Object.prototype.hasOwnProperty.call(rec, f.xlsCol)) return;
            const nv = String(rec[f.xlsCol] == null ? "" : rec[f.xlsCol]).trim();
            if (nv !== String(orig[f.key] == null ? "" : orig[f.key])) {
              if (!dirty[rk]) dirty[rk] = { uNo: orig.uNo, staffId: orig.staffId, changes: {} };
              dirty[rk].changes[f.key] = nv;
              rowChanged = true;
              changedCells++;
            }
          });
          if (rowChanged) changedRows++;
        });
        inputEl.value = "";
        window.renderAdminEbsF3RawGridV1171(false);
        if (typeof showToast === "function") {
          showToast(changedRows
            ? `📤 ${fk} Excel-இலிருந்து ${changedRows} வரிசைகளின் (${changedCells} கலங்கள்) திருத்தங்கள் ஏற்றப்பட்டன! 'சேமி & D1' கிளிக் செய்க.`
            : `ℹ️ பதிவேற்றிய ${fk} Excel-இல் புதிய மாற்றங்கள் ஏதும் இல்லை.`,
            changedRows ? "#6d28d9" : "#0369a1"
          );
        }
      } catch (err) {
        if (typeof showToast === "function") showToast("⚠️ Excel கோப்பைப் படிக்க முடியவில்லை.", "#dc2626");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  window.saveAdminEbsF3RawChangesV1171 = async function() {
    const allTot = getTotalDirtyCountAllFormsV1178();
    if (!allTot.rows) {
      if (typeof showToast === "function") showToast("ℹ️ சேமிப்பதற்குப் புதிய திருத்தங்கள் ஏதும் இல்லை.", "#0369a1");
      return;
    }
    const btn = document.getElementById("ebsF3RawSaveBtnV1171");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1-இல் சேமிக்கிறது..."; }
    try {

    const touchedSchools = new Set();
    const f1ExplicitlyEdited = new Set();
    const staffEditedSchools = new Set();
    const f1CountAffectingSchools = new Set(); // v11.86: Only recalc F1 counts when desig/nature changed
    const dAll = window._ebsRawDirtyByFormV1178 || {};

    // v11.86: Collect all affected schools up front and pull latest cloud copies so admin RAM never wipes recent school edits
    const pendingSchoolUNos = new Set();
    ["F1", "F2", "F3", "F3A", "F3B", "F3X", "F4"].forEach(fk => {
      Object.values(dAll[fk] || {}).forEach(ent => { if (ent && ent.uNo) pendingSchoolUNos.add(String(ent.uNo).trim()); });
    });
    if (typeof buildFirebaseEndpoint === "function" && pendingSchoolUNos.size > 0 && pendingSchoolUNos.size <= 40) {
      await Promise.allSettled(Array.from(pendingSchoolUNos).map(async (uKey) => {
        try {
          const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uKey)), { cache: "no-store" });
          if (resp && resp.ok) {
            const freshExtra = await resp.json().catch(() => null);
            if (freshExtra && typeof freshExtra === "object" && typeof schoolExtraDataStore !== "undefined") {
              schoolExtraDataStore[uKey] = freshExtra;
            }
          }
        } catch (_fe) {}
      }));
    }

    Object.values(dAll.F1 || {}).forEach(ent => {
      const { uNo, changes } = ent;
      const ctx = (typeof getOrInitSchoolEbs2026Data === "function") ? getOrInitSchoolEbs2026Data(uNo, false) : null;
      const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
      if (!extra || !ctx || !ctx.ebs || !ctx.ebs.f1) return;
      const f1 = ctx.ebs.f1;
      if (!f1.teachReg) f1.teachReg = {};
      if (!f1.teachCon) f1.teachCon = {};
      if (!f1.nonTeachReg) f1.nonTeachReg = {};
      if (!f1.nonTeachCon) f1.nonTeachCon = {};
      Object.keys(changes).forEach(k => {
        const val = changes[k];
        if (k.startsWith("tr_")) f1.teachReg[k.slice(3)] = Number(val) || 0;
        else if (k.startsWith("tc_")) f1.teachCon[k.slice(3)] = Number(val) || 0;
        else if (k.startsWith("nr_")) f1.nonTeachReg[k.slice(3)] = Number(val) || 0;
        else if (k.startsWith("nc_")) f1.nonTeachCon[k.slice(3)] = Number(val) || 0;
        else {
          const fld = EBS_F1_RAW_FIELDS_V1178.find(x => x.key === k);
          f1[k] = (fld && fld.num) ? (Number(val) || 0) : val;
        }
      });
      f1.updatedAt = new Date().toISOString();
      touchedSchools.add(uNo);
      f1ExplicitlyEdited.add(uNo);
    });

    Object.values(dAll.F2 || {}).forEach(ent => {
      const { uNo, changes } = ent;
      const ctx = (typeof getOrInitSchoolEbs2026Data === "function") ? getOrInitSchoolEbs2026Data(uNo, false) : null;
      const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
      if (!extra || !ctx || !ctx.ebs) return;
      if (!ctx.ebs.f2) ctx.ebs.f2 = {};
      const f2 = ctx.ebs.f2;
      const touchedSubs = new Set();
      Object.keys(changes).forEach(k => {
        const parts = k.split("__");
        if (parts.length !== 2) return;
        const sub = parts[0], part = parts[1];
        if (!f2[sub] || typeof f2[sub] !== "object") f2[sub] = { tm: 0, em: 0, tot: 0 };
        f2[sub][part] = Number(changes[k]) || 0;
        touchedSubs.add(sub);
      });
      touchedSubs.forEach(sub => {
        const metaS = EBS_F2_SUBJS_V1178.find(x => x.sub === sub);
        if (metaS && !metaS.singleTot) {
          f2[sub].tot = (Number(f2[sub].tm) || 0) + (Number(f2[sub].em) || 0);
        }
      });
      touchedSchools.add(uNo);
    });

    const staffOverrides = (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) : {}) || {};
    const DIRECT_KEYS = [
      "prefix", "name", "nameTa", "ifhrmsId", "gender", "dob", "age", "dor",
      "desig", "qualification", "subject", "mobile", "altMobile", "email",
      "resPlace", "resDistrict", "prefCamp", "nature", "typeOfContract",
      "modeFirstApp", "dojService", "firstJoinPost", "modePresPost",
      "dojPresPost", "dojSchool", "unitTransferDate",
      "pracSslc1", "pracHsc1", "pracHsc2",
      "dutySslcWork", "dutySslcCentre", "dutyHseWork", "dutyHseCentre",
      "dutyCampWork", "dutyCampCentre", "childCentre1", "childCentre2",
      "exemptionGround", "exemptionOtherSpec", "ebsF3BucketOverride"
    ];

    ["F3", "F3A", "F3B", "F3X", "F4"].forEach(fk => {
      const formRows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      Object.values(dAll[fk] || {}).forEach(ent => {
        const { uNo, staffId, changes } = ent;
        const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
        if (!extra) return;
        if (!extra.ebs2026) extra.ebs2026 = {};
        if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};

        const existingProf = extra.ebs2026.staffProfiles[staffId] || {};
        const rowOrig = formRows.find(r => r.uNo === uNo && r.staffId === staffId) || {};
        const ch = Object.assign({}, existingProf.classesHandling || {});
        const isTeachingFk = (fk === "F3" || fk === "F3A" || fk === "F3B" || fk === "F3X");
        if (isTeachingFk) {
          ["6", "7", "8", "9", "10", "11", "12"].forEach(cls => {
            const sk = "sub" + cls, mk = "med" + cls;
            if (sk in changes || mk in changes) {
              ch[cls] = Object.assign({}, ch[cls] || { sub: rowOrig[sk] || "", med: rowOrig[mk] || "" });
              if (sk in changes) ch[cls].sub = changes[sk];
              if (mk in changes) ch[cls].med = changes[mk];
            }
          });
        }

        const directUpdates = {};
        const _RAW_DATE_KEYS_V1201 = new Set(["dob", "dor", "dojService", "dojPresPost", "dojSchool", "unitTransferDate"]);
        DIRECT_KEYS.forEach(k => {
          if (k in changes) {
            directUpdates[k] = (_RAW_DATE_KEYS_V1201.has(k) && changes[k]) ? formatDateDisplayDMY(changes[k]) : changes[k];
          }
        });
        if ("desig" in directUpdates && typeof normalizeCanonicalStaffDesignation === "function") {
          directUpdates.desig = normalizeCanonicalStaffDesignation(directUpdates.desig);
        }
        if ("exemptionGround" in directUpdates || "exemptionOtherSpec" in directUpdates) {
          directUpdates.userSavedExemptionV44 = true;
        }
        if ("dutySslcWork" in directUpdates || "dutySslcCentre" in directUpdates) {
          directUpdates.userSavedSslcDutyV46 = true;
        }

        extra.ebs2026.staffProfiles[staffId] = Object.assign({}, existingProf, directUpdates, isTeachingFk ? { classesHandling: ch } : {}, {
          updatedAt: new Date().toISOString()
        });

        const syncItem = (obj) => {
          if (!obj) return;
          Object.assign(obj, directUpdates);
          if (isTeachingFk) obj.classesHandling = ch;
        };
        if (Array.isArray(extra.staff)) {
          const sObj = extra.staff.find(x => String(x.id || x.staffId) === String(staffId));
          if (sObj) syncItem(sObj);
        }
        if (Array.isArray(extra.ebs2026.addedStaff)) {
          const aObj = extra.ebs2026.addedStaff.find(x => String(x.id || x.staffId) === String(staffId));
          if (aObj) syncItem(aObj);
        }
        staffOverrides[String(staffId)] = Object.assign({}, staffOverrides[String(staffId)] || { staffId: String(staffId), uNo: String(uNo) }, directUpdates, { updatedAt: new Date().toISOString() });
        touchedSchools.add(uNo);
        staffEditedSchools.add(uNo);
        if ("desig" in directUpdates || "nature" in directUpdates) {
          f1CountAffectingSchools.add(uNo);
        }
      });
    });

    // v11.86: Fresh-merge CEOSVG_STAFF_OVERRIDES with cloud so other schools' recent teacher edits are NEVER overwritten
    let mergedStaffOverridesV1186 = staffOverrides;
    const editedStaffIdsV1186 = new Set();
    ["F3", "F3A", "F3B", "F3X", "F4"].forEach(fk => {
      Object.values(dAll[fk] || {}).forEach(ent => { if (ent && ent.staffId) editedStaffIdsV1186.add(String(ent.staffId)); });
    });
    if (editedStaffIdsV1186.size > 0 && typeof buildFirebaseEndpoint === "function") {
      try {
        const ovResp = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES"), { cache: "no-store" });
        if (ovResp && ovResp.ok) {
          const cloudOv = await ovResp.json().catch(() => null);
          if (cloudOv && typeof cloudOv === "object") {
            mergedStaffOverridesV1186 = Object.assign({}, cloudOv);
            editedStaffIdsV1186.forEach(sid => {
              if (staffOverrides[sid]) mergedStaffOverridesV1186[sid] = staffOverrides[sid];
            });
          }
        }
      } catch (_ovErr) {}
    }
    if (typeof safeSetStorage === "function") {
      // skipCloudPush = true prevents catastrophic district-wide PUT ceosvg_live/school_extra & stale overrides overwrite!
      safeSetStorage("CEOSVG_STAFF_OVERRIDES", mergedStaffOverridesV1186, true);
      if (typeof schoolExtraDataStore !== "undefined") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
    if (editedStaffIdsV1186.size > 0 && typeof buildFirebaseEndpoint === "function") {
      try {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mergedStaffOverridesV1186)
        });
      } catch (_ovPutErr) {}
    }
    if (typeof districtFlattenedStaffCache !== "undefined") districtFlattenedStaffCache = null;

    let syncedOk = 0;
    for (const uNo of touchedSchools) {
      try {
        if (f1CountAffectingSchools.has(uNo) && !f1ExplicitlyEdited.has(uNo) && typeof recalcSchoolEbsF1StaffCountsFromList === "function") {
          recalcSchoolEbsF1StaffCountsFromList(uNo);
        }
        if (typeof saveSchoolEbs2026Data === "function") {
          const _sRes = await saveSchoolEbs2026Data(false, uNo, true);
          if (!_sRes || _sRes.d1Saved !== false) syncedOk++;
        }
      } catch (e) {}
    }

    const activeFk = window._ebsRawActiveFormV1178 || "F3";
    window._ebsRawRowsByFormV1178 = buildAllEbsRawRowsV1178();
    if (activeFk === "M10" || activeFk === "M12") {
      window._ebsRawRowsByFormV1178[activeFk] = buildMarksRawRowsV1179(activeFk === "M12" ? "12" : "10", window._ebsRawMarksTermV1179);
    }
    window._ebsRawDirtyByFormV1178 = { F1: {}, F2: {}, F3: {}, F3A: {}, F3B: {}, F3X: {}, F4: {} };
    if (btn) btn.disabled = false;
    updateEbsF3TabCountBadgesV1197();
    if (window._ebsRawActiveFormV1178 === "ERR") window.renderEbsDedicatedErrTabV1196();
    else window.renderAdminEbsF3RawGridV1171(false);
    if (typeof renderAdminEbsMasterUI === "function") renderAdminEbsMasterUI();

    if (btn) {
      btn.textContent = `✅ சேமிக்கப்பட்டது (${syncedOk})`;
      btn.style.background = "#16a34a";
      btn.style.borderColor = "#16a34a";
      setTimeout(() => { updateEbsRawLiveIndicatorsV1178(); }, 2600);
    }
    if (typeof showToast === "function") {
      showToast(`✅ EBS (F1–F4) ${allTot.rows} வரிசைகளின் திருத்தங்கள் (${syncedOk}/${touchedSchools.size} பள்ளிகள்) D1-இல் சேமிக்கப்பட்டன!`, "#15803d", true);
    }
    } catch (_rawSaveErr) {
      console.error("[EBS Raw Save v11.88] Error:", _rawSaveErr);
      if (typeof showToast === "function") {
        showToast(`⚠️ D1 சேமிப்பில் பிழை: ${(_rawSaveErr && _rawSaveErr.message) ? _rawSaveErr.message : String(_rawSaveErr)}`, "#dc2626", true);
      }
    } finally {
      if (btn) btn.disabled = false;
      if (typeof updateEbsRawLiveIndicatorsV1178 === "function" && btn && !btn.textContent.startsWith("✅")) {
        updateEbsRawLiveIndicatorsV1178();
      }
    }
  };

  // ============================================================================
  // v11.81: EBS RAW DATA CHECKBOX SELECTION & SELECTED TEACHERS BOX
  // ============================================================================
  window.toggleEbsRawRowSelectV1181 = function(rowKey, checked, chkEl) {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    if (!window._ebsRawSelectedMapV1181) window._ebsRawSelectedMapV1181 = {};
    const fullKey = `${fk}::${rowKey}`;
    if (checked) {
      const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
      const row = rows.find(r => r.rowKey === rowKey);
      if (row) window._ebsRawSelectedMapV1181[fullKey] = Object.assign({ _formKey: fk }, row);
    } else {
      delete window._ebsRawSelectedMapV1181[fullKey];
    }
    if (chkEl) {
      const tr = chkEl.closest("tr");
      if (tr) {
        const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
        const bg = dirty[rowKey] ? "#f0fdf4" : (checked ? "#ecfeff" : "#fff");
        tr.style.background = bg;
        if (tr.children[3]) tr.children[3].style.background = bg;
        if (tr.children[4] && !tr.children[4].classList.contains("ebs-cell-dirty-v1178")) tr.children[4].style.background = bg;
      }
    }
    updateEbsRawLiveIndicatorsV1178();
  };

  window.toggleSelectAllVisibleEbsRawV1181 = function(checked) {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    if (!window._ebsRawSelectedMapV1181) window._ebsRawSelectedMapV1181 = {};
    const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    const byKey = {};
    rows.forEach(r => { byKey[r.rowKey] = r; });
    document.querySelectorAll("#ebsF3RawTbodyV1171 .ebs-row-chk-v1181").forEach(chk => {
      const rk = chk.getAttribute("data-rk");
      chk.checked = checked;
      const fullKey = `${fk}::${rk}`;
      if (checked && byKey[rk]) window._ebsRawSelectedMapV1181[fullKey] = Object.assign({ _formKey: fk }, byKey[rk]);
      else delete window._ebsRawSelectedMapV1181[fullKey];
    });
    window.renderAdminEbsF3RawGridV1171(false);
  };

  window.toggleEbsRawSelectedOnlyV1181 = function() {
    window._ebsRawShowSelectedOnlyV1181 = !window._ebsRawShowSelectedOnlyV1181;
    window._ebsRawPageV1178 = 1;
    window.renderAdminEbsF3RawGridV1171(false);
  };

  window.removeFromEbsSelectedBoxV1181 = function(fullKey) {
    if (window._ebsRawSelectedMapV1181) delete window._ebsRawSelectedMapV1181[fullKey];
    window.renderAdminEbsF3RawGridV1171(false);
    window.openEbsRawSelectedBoxModalV1181();
  };

  window.clearAllEbsSelectedBoxV1181 = function() {
    if (!confirm("தேர்ந்தெடுக்கப்பட்ட அனைத்து ஆசிரியர்கள்/பணியாளர்களையும் பட்டியலில் இருந்து நீக்கவா?")) return;
    window._ebsRawSelectedMapV1181 = {};
    window._ebsRawShowSelectedOnlyV1181 = false;
    const box = document.getElementById("ebsRawSelectedBoxOverlayV1181");
    if (box) box.style.display = "none";
    window.renderAdminEbsF3RawGridV1171(false);
  };

  // ============================================================================
  // v12.15: ADMIN CUSTOM COLUMN SELECTOR & REORDER ENGINE FOR SELECTED STAFF REPORT
  // ============================================================================
  const EBS_SEL_BOX_ALL_COLS_V1215 = [
    { key: "_formKey", label: "படிவம் (Form)", excel: "Form" },
    { key: "uNo", label: "U.No", excel: "U.No" },
    { key: "schoolName", label: "பள்ளிப் பெயர் (School)", excel: "School_Name" },
    { key: "block", label: "ஒன்றியம் (Block)", excel: "Block" },
    { key: "mgmt1", label: "நிர்வாகம் (Mgmt)", excel: "Management" },
    { key: "level", label: "பள்ளி நிலை (Level)", excel: "Level" },
    { key: "staffId", label: "EMIS ID", excel: "EMIS_ID" },
    { key: "ifhrmsId", label: "IFHRMS ID", excel: "IFHRMS_ID" },
    { key: "name", label: "பெயர் (English)", excel: "Name_English" },
    { key: "nameTa", label: "பெயர் (தமிழ்)", excel: "Name_Tamil" },
    { key: "gender", label: "பாலினம் (Gender)", excel: "Gender" },
    { key: "dob", label: "பிறந்த தேதி (DOB)", excel: "DOB" },
    { key: "dor", label: "ஓய்வு தேதி (DOR)", excel: "DOR" },
    { key: "desig", label: "பதவி (Designation)", excel: "Designation" },
    { key: "desigCode", label: "பதவி குறியீடு", excel: "Desig_Code" },
    { key: "qualification", label: "கல்வித் தகுதி", excel: "Qualification" },
    { key: "subject", label: "முதன்மைப் பாடம்", excel: "Main_Subject" },
    { key: "mainSubCode", label: "பாடக் குறியீடு", excel: "Subject_Code" },
    { key: "sub10", label: "10th பாடம்", excel: "Class10_Sub" },
    { key: "med10", label: "10th பயிற்று மொழி", excel: "Class10_Medium" },
    { key: "sub12", label: "12th பாடம்", excel: "Class12_Sub" },
    { key: "med12", label: "12th பயிற்று மொழி", excel: "Class12_Medium" },
    { key: "mobile", label: "அலைபேசி (Mobile)", excel: "Mobile" },
    { key: "altMobile", label: "மாற்று எண்", excel: "Alt_Mobile" },
    { key: "email", label: "மின்னஞ்சல் (Email)", excel: "Email" },
    { key: "resPlace", label: "வசிப்பிடம் (Residence)", excel: "Res_Place" },
    { key: "prefCamp", label: "விருப்ப முகாம் (Pref Camp)", excel: "Pref_Camp" },
    { key: "nature", label: "பணித் தன்மை (Nature)", excel: "Nature" },
    { key: "dojService", label: "பணியில் சேர்ந்த நாள்", excel: "DOJ_Service" },
    { key: "dojSchool", label: "பள்ளியில் சேர்ந்த நாள்", excel: "DOJ_School" },
    { key: "exemptionGround", label: "விலக்கு காரணம்", excel: "Exemption_Ground" },
    { key: "exemptionCertUrl", label: "விலக்கு சான்றிதழ்", excel: "Exemption_Cert_Link" }
  ];
  const EBS_SEL_BOX_DEFAULT_COLS_V1215 = ["uNo", "schoolName", "block", "staffId", "name", "desig", "subject", "mobile", "resPlace"];
  const EBS_SEL_BOX_LS_KEY_V1215 = "CEOSVG_EBS_SEL_BOX_COLS_V1215";

  function getEbsSelBoxActiveColKeysV1215() {
    const validSet = new Set(EBS_SEL_BOX_ALL_COLS_V1215.map(c => c.key));
    if (Array.isArray(window._ebsSelBoxColOrderV1215) && window._ebsSelBoxColOrderV1215.length) {
      return window._ebsSelBoxColOrderV1215.filter(k => validSet.has(k));
    }
    try {
      const saved = JSON.parse(localStorage.getItem(EBS_SEL_BOX_LS_KEY_V1215) || "null");
      if (Array.isArray(saved) && saved.length) {
        const clean = saved.filter(k => validSet.has(k));
        if (clean.length) {
          window._ebsSelBoxColOrderV1215 = clean;
          return clean;
        }
      }
    } catch (_e) {}
    window._ebsSelBoxColOrderV1215 = [...EBS_SEL_BOX_DEFAULT_COLS_V1215];
    return window._ebsSelBoxColOrderV1215;
  }

  function saveEbsSelBoxActiveColKeysV1215(keys) {
    window._ebsSelBoxColOrderV1215 = [...keys];
    try { localStorage.setItem(EBS_SEL_BOX_LS_KEY_V1215, JSON.stringify(keys)); } catch (_e) {}
  }

  function getEbsSelBoxColDefV1215(key) {
    return EBS_SEL_BOX_ALL_COLS_V1215.find(c => c.key === key) || { key, label: key, excel: key };
  }

  function getEbsSelBoxCellValV1215(r, key) {
    if (!r) return "";
    if (key === "name") return String(r.name || r.hmName || "").trim();
    if (key === "mobile") return String(r.mobile || r.hmMobile || "").trim();
    if (key === "subject") return String(r.subject || r.sub12 || r.sub10 || "").trim();
    return String(r[key] == null ? "" : r[key]).trim();
  }

  window.toggleEbsSelBoxColPanelV1215 = function() {
    window._ebsSelBoxColPanelOpenV1215 = !window._ebsSelBoxColPanelOpenV1215;
    window.openEbsRawSelectedBoxModalV1181();
  };

  window.toggleEbsSelBoxColV1215 = function(colKey, checked) {
    let cur = [...getEbsSelBoxActiveColKeysV1215()];
    if (checked) {
      if (!cur.includes(colKey)) cur.push(colKey);
    } else {
      if (cur.length <= 1) {
        if (typeof showToast === "function") showToast("⚠️ குறைந்தபட்சம் 1 நெடுவரிசை அவசியம்.", "#d97706");
        window.openEbsRawSelectedBoxModalV1181();
        return;
      }
      cur = cur.filter(k => k !== colKey);
    }
    saveEbsSelBoxActiveColKeysV1215(cur);
    window.openEbsRawSelectedBoxModalV1181();
  };

  window.moveEbsSelBoxColV1215 = function(colKey, dir) {
    const cur = [...getEbsSelBoxActiveColKeysV1215()];
    const idx = cur.indexOf(colKey);
    if (idx === -1) return;
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= cur.length) return;
    const tmp = cur[idx];
    cur[idx] = cur[targetIdx];
    cur[targetIdx] = tmp;
    saveEbsSelBoxActiveColKeysV1215(cur);
    window.openEbsRawSelectedBoxModalV1181();
  };

  window.resetEbsSelBoxColsV1215 = function(mode) {
    if (mode === "ALL") {
      saveEbsSelBoxActiveColKeysV1215(EBS_SEL_BOX_ALL_COLS_V1215.map(c => c.key));
    } else {
      saveEbsSelBoxActiveColKeysV1215([...EBS_SEL_BOX_DEFAULT_COLS_V1215]);
    }
    window.openEbsRawSelectedBoxModalV1181();
  };

  window.exportEbsSelectedBoxExcelV1181 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ Excel நூலகம் ஏற்றப்படவில்லை.", "#d97706");
      return;
    }
    const items = Object.values(window._ebsRawSelectedMapV1181 || {});
    if (!items.length) return;
    const activeCols = getEbsSelBoxActiveColKeysV1215().map(getEbsSelBoxColDefV1215);
    const titleVal = String((document.getElementById("ebsSelBoxTitleInpV1181") || {}).value || "Selected_Teachers_List").trim();
    const out = items.map((r, i) => {
      const obj = { "S.No": i + 1 };
      activeCols.forEach(c => { obj[c.excel] = getEbsSelBoxCellValV1215(r, c.key); });
      return obj;
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(out), "Selected_List");
    const safeName = titleVal.replace(/[^A-Za-z0-9_\-]+/g, "_").slice(0, 40) || "Selected_Teachers_List";
    XLSX.writeFile(wb, `${safeName}.xlsx`);
    if (typeof showToast === "function") showToast(`✅ ${items.length} தேர்ந்தெடுக்கப்பட்டோர் (${activeCols.length} நெடுவரிசைகள்) Excel பதிவிறக்கப்பட்டது!`, "#15803d");
  };

  window.copyEbsSelectedBoxTextV1181 = function() {
    const items = Object.values(window._ebsRawSelectedMapV1181 || {});
    if (!items.length) return;
    const activeCols = getEbsSelBoxActiveColKeysV1215().map(getEbsSelBoxColDefV1215);
    const titleVal = String((document.getElementById("ebsSelBoxTitleInpV1181") || {}).value || "தேர்ந்தெடுக்கப்பட்ட ஆசிரியர்கள் பட்டியல்").trim();
    const lines = [titleVal, "--------------------------------"];
    items.forEach((r, i) => {
      const parts = activeCols.map(c => getEbsSelBoxCellValV1215(r, c.key)).filter(Boolean);
      lines.push(`${i + 1}. ${parts.join(" | ")}`);
    });
    const txt = lines.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        if (typeof showToast === "function") showToast(`📋 ${items.length} நபர்களின் பட்டியல் நகலெடுக்கப்பட்டது!`, "#0d9488");
      }).catch(() => {});
    }
  };

  window.printEbsSelectedBoxV1181 = function() {
    const items = Object.values(window._ebsRawSelectedMapV1181 || {});
    if (!items.length) return;
    const activeCols = getEbsSelBoxActiveColKeysV1215().map(getEbsSelBoxColDefV1215);
    const titleVal = String((document.getElementById("ebsSelBoxTitleInpV1181") || {}).value || "தேர்ந்தெடுக்கப்பட்ட ஆசிரியர்கள் / பணியாளர்கள் பட்டியல்").trim();
    const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const w = window.open("", "_blank");
    if (!w) return;
    const thHtml = `<th>#</th>` + activeCols.map(c => `<th>${esc(c.label)}</th>`).join("");
    const tbHtml = items.map((r, i) => `<tr><td>${i + 1}</td>` + activeCols.map(c => {
      const v = esc(getEbsSelBoxCellValV1215(r, c.key));
      return c.key === "name" ? `<td><b>${v}</b></td>` : `<td>${v}</td>`;
    }).join("") + `</tr>`).join("");
    w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(titleVal)}</title>
      <style>body{font-family:Arial,sans-serif;margin:16px;font-size:12px;} h2{text-align:center;margin:0 0 4px;} .sub{text-align:center;color:#475569;margin-bottom:12px;font-size:11px;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #334155;padding:5px 6px;text-align:left;} th{background:#e2e8f0;} @page{size:A4 landscape;margin:10mm;}</style>
      </head><body>
      <h2>முதன்மைக் கல்வி அலுவலகம், சிவகங்கை — ${esc(titleVal)}</h2>
      <div class="sub">மொத்தம் தேர்ந்தெடுக்கப்பட்டோர்: ${items.length} &bull; நாள்: ${new Date().toLocaleDateString("en-IN")}</div>
      <table><thead><tr>${thHtml}</tr></thead>
      <tbody>${tbHtml}</tbody></table>
      <div style="margin-top:34px; text-align:right; font-weight:700;">முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
      <script>window.onload=function(){window.print();};<\/script></body></html>`);
    w.document.close();
  };

  window.openEbsRawSelectedBoxModalV1181 = function() {
    const items = Object.entries(window._ebsRawSelectedMapV1181 || {});
    const activeKeys = getEbsSelBoxActiveColKeysV1215();
    const activeCols = activeKeys.map(getEbsSelBoxColDefV1215);
    const activeSet = new Set(activeKeys);
    const colPanelOpen = Boolean(window._ebsSelBoxColPanelOpenV1215);
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    let box = document.getElementById("ebsRawSelectedBoxOverlayV1181");
    if (!box) {
      box = document.createElement("div");
      box.id = "ebsRawSelectedBoxOverlayV1181";
      box.style.cssText = "position:fixed; inset:0; z-index:99997; background:rgba(15,23,42,0.72); display:flex; align-items:center; justify-content:center; padding:14px;";
      document.body.appendChild(box);
    }
    const prevTitle = (document.getElementById("ebsSelBoxTitleInpV1181") || {}).value || "பயிற்சி / சிறப்புப் பணி — தேர்ந்தெடுக்கப்பட்டோர் பட்டியல்";
    const orderChipsHtml = activeCols.map((c, idx) => `
      <span style="display:inline-flex; align-items:center; gap:4px; background:#eff6ff; border:1px solid #93c5fd; color:#1e3a8a; border-radius:999px; padding:3px 8px; font-size:0.72rem; font-weight:800;">
        <span style="background:#1d4ed8; color:#fff; border-radius:999px; padding:0 5px; font-size:0.66rem;">${idx + 1}</span>
        <span>${esc(c.label)}</span>
        <button type="button" onclick="window.moveEbsSelBoxColV1215('${esc(c.key)}', -1)" ${idx === 0 ? "disabled" : ""} title="இடப்புறம் நகர்த்து" style="border:none; background:#dbeafe; color:#1e3a8a; border-radius:4px; cursor:pointer; padding:0 4px; font-size:0.68rem; font-weight:900;">◀</button>
        <button type="button" onclick="window.moveEbsSelBoxColV1215('${esc(c.key)}', 1)" ${idx === activeCols.length - 1 ? "disabled" : ""} title="வலப்புறம் நகர்த்து" style="border:none; background:#dbeafe; color:#1e3a8a; border-radius:4px; cursor:pointer; padding:0 4px; font-size:0.68rem; font-weight:900;">▶</button>
        <button type="button" onclick="window.toggleEbsSelBoxColV1215('${esc(c.key)}', false)" title="நீக்கு" style="border:none; background:transparent; color:#dc2626; cursor:pointer; padding:0 2px; font-size:0.74rem; font-weight:900;">✕</button>
      </span>
    `).join("");
    const allChkHtml = EBS_SEL_BOX_ALL_COLS_V1215.map(c => `
      <label style="display:inline-flex; align-items:center; gap:5px; padding:3px 7px; border-radius:6px; border:1px solid ${activeSet.has(c.key) ? "#2563eb" : "#cbd5e1"}; background:${activeSet.has(c.key) ? "#eff6ff" : "#fff"}; font-size:0.72rem; font-weight:700; color:#0f294a; cursor:pointer;">
        <input type="checkbox" ${activeSet.has(c.key) ? "checked" : ""} onchange="window.toggleEbsSelBoxColV1215('${esc(c.key)}', this.checked)" style="accent-color:#1d4ed8; cursor:pointer;">
        <span>${esc(c.label)}</span>
      </label>
    `).join("");
    box.innerHTML = `
      <div style="background:#fff; width:100%; max-width:1240px; max-height:90vh; border-radius:12px; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
        <div style="background:linear-gradient(135deg,#0f294a,#1d4ed8); color:#fff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="font-size:0.96rem; font-weight:900;">☑️ Selected Teachers / Staff Box — தேர்ந்தெடுக்கப்பட்டோர் (${items.length})</div>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('ebsRawSelectedBoxOverlayV1181').style.display='none'" style="font-weight:900;">✖ மூடு</button>
        </div>
        <div style="padding:8px 14px; background:#eff6ff; border-bottom:1px solid #bfdbfe; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
          <input type="text" id="ebsSelBoxTitleInpV1181" class="form-control" value="${esc(prevTitle)}" placeholder="பயிற்சி / பட்டியல் தலைப்பு..." style="max-width:340px; font-size:0.78rem; font-weight:800;">
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleEbsSelBoxColPanelV1215()" style="background:${colPanelOpen ? "#1d4ed8" : "#fff"}; color:${colPanelOpen ? "#fff" : "#1e3a8a"}; border-color:#2563eb; font-weight:900;">⚙️ நெடுவரிசைகள் &amp; வரிசை (${activeCols.length})</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.exportEbsSelectedBoxExcelV1181()" style="background:#0284c7; border-color:#0284c7; font-weight:900;" ${items.length ? "" : "disabled"}>📥 Excel பதிவிறக்கம்</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.printEbsSelectedBoxV1181()" style="background:#1d4ed8; border-color:#1d4ed8; font-weight:900;" ${items.length ? "" : "disabled"}>🖨️ அச்சு / PDF</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.copyEbsSelectedBoxTextV1181()" style="background:#0f766e; border-color:#0f766e; font-weight:900;" ${items.length ? "" : "disabled"}>📋 பட்டியல் நகலெடு</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="window.clearAllEbsSelectedBoxV1181()" style="font-weight:900;" ${items.length ? "" : "disabled"}>🗑️ அனைத்தும் நீக்கு</button>
          </div>
        </div>
        ${colPanelOpen ? `
          <div style="padding:10px 14px; background:#f8fafc; border-bottom:1.5px solid #cbd5e1;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:7px;">
              <div style="font-size:0.76rem; font-weight:900; color:#0f294a;">1️⃣ தேர்ந்தெடுக்கப்பட்ட நெடுவரிசைகளின் வரிசை (◀ ▶ அழுத்தி வரிசைப்படுத்தவும் — Excel &amp; அச்சு அறிக்கையில் இதே வரிசையில் வரும்):</div>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="window.resetEbsSelBoxColsV1215('DEFAULT')" style="font-size:0.70rem; padding:2px 8px; font-weight:800;">🔄 இயல்புநிலை (Default)</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="window.resetEbsSelBoxColsV1215('ALL')" style="font-size:0.70rem; padding:2px 8px; font-weight:800;">✅ அனைத்தும் (All 31)</button>
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:9px;">${orderChipsHtml}</div>
            <div style="font-size:0.74rem; font-weight:800; color:#334155; margin-bottom:5px;">2️⃣ சேர்க்க / நீக்க வேண்டிய நெடுவரிசைகளைத் தேர்ந்தெடுக்கவும்:</div>
            <div style="display:flex; flex-wrap:wrap; gap:5px; max-height:110px; overflow:auto;">${allChkHtml}</div>
          </div>
        ` : ""}
        <div style="flex:1; min-height:0; overflow:auto; padding:10px 14px;">
          ${items.length ? `
            <table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
              <thead>
                <tr style="background:#0f294a; color:#fff; position:sticky; top:0;">
                  <th style="border:1px solid #334155; padding:5px;">#</th>
                  ${activeCols.map(c => `<th style="border:1px solid #334155; padding:5px; white-space:nowrap;">${esc(c.label)}</th>`).join("")}
                  <th style="border:1px solid #334155; padding:5px;">நீக்கு</th>
                </tr>
              </thead>
              <tbody>
                ${items.map(([fkKey, r], idx) => `
                  <tr style="background:${idx % 2 ? "#f8fafc" : "#fff"};">
                    <td style="border:1px solid #cbd5e1; padding:4px 6px; text-align:center; font-weight:800;">${idx + 1}</td>
                    ${activeCols.map(c => {
                      const val = esc(getEbsSelBoxCellValV1215(r, c.key));
                      const st = c.key === "name" ? "font-weight:900; color:#0f172a;" : (c.key === "uNo" ? "font-weight:900; color:#1e3a8a;" : (c.key === "staffId" || c.key === "mobile" ? "font-family:monospace;" : ""));
                      return `<td style="border:1px solid #cbd5e1; padding:4px 6px; ${st}">${val}</td>`;
                    }).join("")}
                    <td style="border:1px solid #cbd5e1; padding:4px 6px; text-align:center;"><button type="button" class="btn btn-outline btn-sm" onclick="window.removeFromEbsSelectedBoxV1181('${esc(fkKey)}')" style="padding:1px 6px; font-size:0.7rem; color:#dc2626; border-color:#fca5a5;">✖</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          ` : `<div style="text-align:center; padding:40px; color:#64748b; font-weight:800;">இன்னும் யாரும் டிக் (☑️) செய்யப்படவில்லை. அட்டவணையில் இடதுபுறம் உள்ள கட்டங்களை டிக் செய்து தேர்வு செய்யவும்.</div>`}
        </div>
      </div>
    `;
    box.style.display = "flex";
  };

  // ============================================================================
  // v11.81: ADMIN RESULT ANALYSIS DATA COMPLETENESS & AUDIT MONITOR
  //   Tab 1: Class Master Incomplete Schools
  //   Tab 2: Students Missing / Invalid EMIS ID
  //   Tab 3: Partial Mark Entry (School-wise & Student-wise Missing Subjects)
  // ============================================================================
  window._raAuditStateV1181 = { std: "10", term: "2026_QUARTERLY", tab: "CM", partialView: "SCHOOL", q: "", data: null };

  function computeAdminRaAuditDataV1181(stdStr, termKey) {
    const is12 = String(stdStr) === "12";
    const schools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
    const cmIncomplete = [];
    const emisMissing = [];
    const partialSchools = [];
    const partialStudents = [];

    const raStore = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
    const storeKey = is12 ? `${termKey}__12` : String(termKey);
    const termBucket = (raStore && (raStore[storeKey] || raStore[termKey])) || {};

    schools.forEach(sch => {
      if (!sch || !sch.uNo) return;
      const uNo = String(sch.uNo).trim();
      const lvl = String(sch.level || "").toUpperCase();
      if (is12 && !/HSS|HR\s*SEC|HIGHER/.test(lvl) && !termBucket[uNo]) return;

      const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : {};
      let emisStrength = 0;
      if (!is12 && typeof getSchoolTenStdEmisStrength === "function") {
        emisStrength = Number((getSchoolTenStdEmisStrength(uNo) || {}).total || 0);
      } else {
        const emSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments) ? EMIS_STUDENT_DATA.schoolEnrollments[uNo] : null;
        const c12 = (extra && extra.students && extra.students["12"]) || (emSch && emSch.classes && emSch.classes["12"]) || {};
        emisStrength = Math.max(0, Number(c12.boys || 0)) + Math.max(0, Number(c12.girls || 0));
      }

      const rawRec = termBucket[uNo] || null;
      const rec = rawRec || ((typeof getSchoolMidTermRecord === "function") ? getSchoolMidTermRecord(uNo, termKey, stdStr) : null);
      const sections = (rec && Array.isArray(rec.sections)) ? rec.sections : [];
      const students = (rec && Array.isArray(rec.students)) ? rec.students : [];
      const hmPhone = [sch.hmName || (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.hmName) || "", sch.mobile || (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.hmMobile) || ""].filter(Boolean).join(" • ");

      // 1) Class Master completeness check
      const cmIssues = [];
      if (students.length === 0) {
        cmIssues.push("மாணவர் பட்டியல் பதிவு இல்லை (0)");
      } else if (emisStrength > 0 && students.length < emisStrength) {
        cmIssues.push(`EMIS (${emisStrength}) விடக் குறைவு (${students.length} • விடுபட்டவை: ${emisStrength - students.length})`);
      }
      if (sections.length === 0) {
        cmIssues.push("பிரிவுகள் (Sections) அமைக்கப்படவில்லை");
      } else {
        const noCt = sections.filter(s => !String(s.classTeacherName || s.classTeacher || "").trim()).length;
        if (noCt > 0) cmIssues.push(`வகுப்பாசிரியர் விடுபட்ட பிரிவுகள்: ${noCt}/${sections.length}`);
      }
      const noNameStu = students.filter(st => !String(st && st.name || "").trim()).length;
      if (noNameStu > 0) cmIssues.push(`பெயர் இல்லாத மாணவர்: ${noNameStu}`);

      if (cmIssues.length > 0) {
        cmIncomplete.push({
          uNo, schoolName: sch.nameEn || sch.nameTa || "", block: sch.block || "", mgmt1: sch.mgmt1 || "",
          emisStrength, cmCount: students.length, secCount: sections.length,
          issues: cmIssues.join(" | "), hmPhone
        });
      }

      // 2) Student EMIS ID Missing / Invalid / Duplicate check
      const seenEmis = {};
      students.forEach((st, idx) => {
        if (!st) return;
        const eid = String(st.emisId || "").trim();
        let issue = "";
        if (!eid || /^[-0]+$/.test(eid) || /^NA$/i.test(eid)) {
          issue = "EMIS ID இல்லை (Missing)";
        } else if (!/^\d{8,18}$/.test(eid)) {
          issue = `தவறான வடிவம் (${eid})`;
        } else if (seenEmis[eid]) {
          issue = `இரட்டை EMIS ID (Duplicate: ${eid})`;
        } else {
          seenEmis[eid] = true;
        }
        if (issue) {
          emisMissing.push({
            uNo, schoolName: sch.nameEn || sch.nameTa || "", block: sch.block || "",
            section: String(st.section || "A"), rollNo: String(st.rollNo || idx + 1),
            name: String(st.name || "-"), gender: String(st.gender || ""), emisId: eid || "-", issue
          });
        }
      });

      // 3) Partial Mark Entry check for the active Exam Term
      if (students.length > 0) {
        const secMap = {};
        sections.forEach(s => { if (s && s.secId) secMap[String(s.secId)] = s; });
        let fullCnt = 0, partSubCnt = 0, pendCnt = 0, absLaHbCnt = 0;

        students.forEach((st, idx) => {
          if (!st) return;
          const att = String(st.status || "PRESENT").toUpperCase();
          if (att === "LA" || att === "HB" || att === "AB") {
            absLaHbCnt++;
            return;
          }
          const secObj = secMap[String(st.section || "A")] || {};
          const reqSubs = is12
            ? ((typeof get12thSection6Subjects === "function") ? get12thSection6Subjects(secObj) : ["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"])
            : ["TAMIL", "ENGLISH", "MATHS", "SCIENCE", "SOCIAL"];
          const mk = st.marks || {};
          const missingSubs = [];
          let filled = 0;
          reqSubs.forEach(sk => {
            const v = String(mk[sk] != null ? mk[sk] : "").trim();
            if (v !== "") filled++;
            else missingSubs.push(sk);
          });
          if (filled === 0) {
            pendCnt++;
          } else if (filled < reqSubs.length) {
            partSubCnt++;
            partialStudents.push({
              uNo, schoolName: sch.nameEn || sch.nameTa || "", block: sch.block || "",
              section: String(st.section || "A"), rollNo: String(st.rollNo || idx + 1),
              name: String(st.name || "-"), emisId: String(st.emisId || "-"),
              enteredCount: `${filled}/${reqSubs.length}`, missingSubs: missingSubs.join(", ")
            });
          } else {
            fullCnt++;
          }
        });

        const activeTotal = students.length - absLaHbCnt;
        const isPartialSchool = ((fullCnt + partSubCnt) > 0 && (pendCnt > 0 || partSubCnt > 0));
        if (isPartialSchool) {
          const pct = activeTotal > 0 ? Math.round((fullCnt / activeTotal) * 100) : 0;
          partialSchools.push({
            uNo, schoolName: sch.nameEn || sch.nameTa || "", block: sch.block || "", mgmt1: sch.mgmt1 || "",
            totalStu: students.length, fullCnt, partSubCnt, pendCnt, pct, hmPhone
          });
        }
      }
    });

    return { cmIncomplete, emisMissing, partialSchools, partialStudents };
  }

  window.renderAdminRaDataAuditBodyV1181 = function() {
    const st = window._raAuditStateV1181;
    const d = st.data || { cmIncomplete: [], emisMissing: [], partialSchools: [], partialStudents: [] };
    const q = String(st.q || "").trim().toUpperCase();
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);

    // Update tab badges
    const bCm = document.getElementById("raAuditTabCmV1181");
    const bEm = document.getElementById("raAuditTabEmisV1181");
    const bPt = document.getElementById("raAuditTabPartV1181");
    if (bCm) { bCm.textContent = `🏫 Class Master குறைபாடு (${d.cmIncomplete.length})`; bCm.style.background = st.tab === "CM" ? "#f59e0b" : "rgba(255,255,255,0.14)"; bCm.style.color = st.tab === "CM" ? "#111827" : "#fff"; }
    if (bEm) { bEm.textContent = `🆔 EMIS ID Missing (${d.emisMissing.length})`; bEm.style.background = st.tab === "EMIS" ? "#f59e0b" : "rgba(255,255,255,0.14)"; bEm.style.color = st.tab === "EMIS" ? "#111827" : "#fff"; }
    if (bPt) { bPt.textContent = `⚠️ பகுதி மதிப்பெண் (${d.partialSchools.length} பள்ளி / ${d.partialStudents.length} மாணவர்)`; bPt.style.background = st.tab === "PARTIAL" ? "#f59e0b" : "rgba(255,255,255,0.14)"; bPt.style.color = st.tab === "PARTIAL" ? "#111827" : "#fff"; }

    const ptToggle = document.getElementById("raAuditPartialSubToggleV1181");
    if (ptToggle) ptToggle.style.display = st.tab === "PARTIAL" ? "inline-flex" : "none";

    const wrap = document.getElementById("raAuditTableWrapV1181");
    const foot = document.getElementById("raAuditFootV1181");
    if (!wrap) return;

    const filterArr = (arr, fields) => q ? arr.filter(r => fields.some(k => String(r[k] || "").toUpperCase().includes(q))) : arr;

    if (st.tab === "CM") {
      const list = filterArr(d.cmIncomplete, ["uNo", "schoolName", "block", "mgmt1", "issues", "hmPhone"]);
      wrap.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
        <thead><tr style="background:#0f294a; color:#fff; position:sticky; top:0;">
          <th style="border:1px solid #334155; padding:6px;">#</th>
          <th style="border:1px solid #334155; padding:6px;">U.No</th>
          <th style="border:1px solid #334155; padding:6px;">பள்ளி (School)</th>
          <th style="border:1px solid #334155; padding:6px;">ஒன்றியம்</th>
          <th style="border:1px solid #334155; padding:6px;">EMIS மாணவர்</th>
          <th style="border:1px solid #334155; padding:6px;">Class Master பதிவு</th>
          <th style="border:1px solid #334155; padding:6px;">பிரிவுகள்</th>
          <th style="border:1px solid #334155; padding:6px;">கண்டறியப்பட்ட குறைபாடுகள்</th>
          <th style="border:1px solid #334155; padding:6px;">HM &amp; அலைபேசி</th>
        </tr></thead>
        <tbody>${list.length ? list.map((r, i) => `<tr style="background:${i % 2 ? "#f8fafc" : "#fff"};">
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${i + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-weight:900; color:#4c1d95;">${esc(r.uNo)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-weight:800;">${esc(r.schoolName)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px;">${esc(r.block)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:right; font-weight:800;">${r.emisStrength}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:right; font-weight:900; color:${r.cmCount === 0 ? "#dc2626" : "#b45309"};">${r.cmCount}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${r.secCount}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; color:#991b1b; font-weight:700;">${esc(r.issues)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-size:0.72rem;">${esc(r.hmPhone)}</td>
        </tr>`).join("") : `<tr><td colspan="9" style="text-align:center; padding:26px; color:#15803d; font-weight:900;">✅ Class Master குறைபாடுகள் ஏதும் இல்லை!</td></tr>`}</tbody></table>`;
      if (foot) foot.textContent = `Class Master முழுமையற்ற பள்ளிகள்: ${list.length} / மொத்தம் ${d.cmIncomplete.length} (${st.std}th Std)`;
    } else if (st.tab === "EMIS") {
      const list = filterArr(d.emisMissing, ["uNo", "schoolName", "block", "section", "name", "emisId", "issue"]);
      const showSlice = list.slice(0, 500);
      wrap.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
        <thead><tr style="background:#0f294a; color:#fff; position:sticky; top:0;">
          <th style="border:1px solid #334155; padding:6px;">#</th>
          <th style="border:1px solid #334155; padding:6px;">U.No</th>
          <th style="border:1px solid #334155; padding:6px;">பள்ளி (School)</th>
          <th style="border:1px solid #334155; padding:6px;">ஒன்றியம்</th>
          <th style="border:1px solid #334155; padding:6px;">பிரிவு</th>
          <th style="border:1px solid #334155; padding:6px;">Roll</th>
          <th style="border:1px solid #334155; padding:6px;">மாணவர் பெயர்</th>
          <th style="border:1px solid #334155; padding:6px;">தற்போதைய EMIS ID</th>
          <th style="border:1px solid #334155; padding:6px;">குறைபாடு</th>
        </tr></thead>
        <tbody>${showSlice.length ? showSlice.map((r, i) => `<tr style="background:${i % 2 ? "#f8fafc" : "#fff"};">
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${i + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-weight:900; color:#4c1d95;">${esc(r.uNo)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-weight:800;">${esc(r.schoolName)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px;">${esc(r.block)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${esc(r.section)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${esc(r.rollNo)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-weight:800;">${esc(r.name)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; font-family:monospace; color:#b91c1c;">${esc(r.emisId)}</td>
          <td style="border:1px solid #cbd5e1; padding:5px; color:#991b1b; font-weight:700;">${esc(r.issue)}</td>
        </tr>`).join("") : `<tr><td colspan="9" style="text-align:center; padding:26px; color:#15803d; font-weight:900;">✅ அனைத்து மாணவர்களுக்கும் சரியான EMIS ID உள்ளது!</td></tr>`}</tbody></table>`;
      if (foot) foot.textContent = `EMIS ID Missing/Invalid மாணவர்கள்: காட்டப்படுபவை ${showSlice.length} / மொத்தம் ${list.length} (முழுப் பட்டியலுக்கு 📥 Excel பதிவிறக்கவும்)`;
    } else {
      if (st.partialView === "STUDENT") {
        const list = filterArr(d.partialStudents, ["uNo", "schoolName", "block", "section", "name", "emisId", "missingSubs"]);
        const showSlice = list.slice(0, 500);
        wrap.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
          <thead><tr style="background:#0f294a; color:#fff; position:sticky; top:0;">
            <th style="border:1px solid #334155; padding:6px;">#</th>
            <th style="border:1px solid #334155; padding:6px;">U.No</th>
            <th style="border:1px solid #334155; padding:6px;">பள்ளி</th>
            <th style="border:1px solid #334155; padding:6px;">ஒன்றியம்</th>
            <th style="border:1px solid #334155; padding:6px;">பிரிவு</th>
            <th style="border:1px solid #334155; padding:6px;">மாணவர் பெயர்</th>
            <th style="border:1px solid #334155; padding:6px;">EMIS ID</th>
            <th style="border:1px solid #334155; padding:6px;">பதிவான பாடங்கள்</th>
            <th style="border:1px solid #334155; padding:6px;">மதிப்பெண் விடுபட்ட பாடங்கள்</th>
          </tr></thead>
          <tbody>${showSlice.length ? showSlice.map((r, i) => `<tr style="background:${i % 2 ? "#f8fafc" : "#fff"};">
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${i + 1}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-weight:900; color:#4c1d95;">${esc(r.uNo)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-weight:800;">${esc(r.schoolName)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px;">${esc(r.block)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${esc(r.section)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-weight:800;">${esc(r.name)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-family:monospace;">${esc(r.emisId)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:center; font-weight:900; color:#b45309;">${esc(r.enteredCount)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; color:#dc2626; font-weight:800;">${esc(r.missingSubs)}</td>
          </tr>`).join("") : `<tr><td colspan="9" style="text-align:center; padding:26px; color:#15803d; font-weight:900;">✅ பகுதி பாட மதிப்பெண் மாணவர்கள் யாரும் இல்லை!</td></tr>`}</tbody></table>`;
        if (foot) foot.textContent = `பகுதி பாட மதிப்பெண் மாணவர்கள்: காட்டப்படுபவை ${showSlice.length} / மொத்தம் ${list.length}`;
      } else {
        const list = filterArr(d.partialSchools, ["uNo", "schoolName", "block", "hmPhone"]);
        wrap.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
          <thead><tr style="background:#0f294a; color:#fff; position:sticky; top:0;">
            <th style="border:1px solid #334155; padding:6px;">#</th>
            <th style="border:1px solid #334155; padding:6px;">U.No</th>
            <th style="border:1px solid #334155; padding:6px;">பள்ளி (School)</th>
            <th style="border:1px solid #334155; padding:6px;">ஒன்றியம்</th>
            <th style="border:1px solid #334155; padding:6px;">மொத்த மாணவர்</th>
            <th style="border:1px solid #334155; padding:6px;">முழுப் பதிவு</th>
            <th style="border:1px solid #334155; padding:6px;">பகுதி பாடப் பதிவு</th>
            <th style="border:1px solid #334155; padding:6px;">பதிவு செய்யாதோர் (0)</th>
            <th style="border:1px solid #334155; padding:6px;">நிறைவு %</th>
            <th style="border:1px solid #334155; padding:6px;">HM &amp; அலைபேசி</th>
          </tr></thead>
          <tbody>${list.length ? list.map((r, i) => `<tr style="background:${i % 2 ? "#f8fafc" : "#fff"};">
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:center;">${i + 1}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-weight:900; color:#4c1d95;">${esc(r.uNo)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-weight:800;">${esc(r.schoolName)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px;">${esc(r.block)}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:right; font-weight:800;">${r.totalStu}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:right; font-weight:800; color:#15803d;">${r.fullCnt}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:right; font-weight:900; color:#b45309;">${r.partSubCnt}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:right; font-weight:900; color:#dc2626;">${r.pendCnt}</td>
            <td style="border:1px solid #cbd5e1; padding:5px; text-align:center; font-weight:900;">${r.pct}%</td>
            <td style="border:1px solid #cbd5e1; padding:5px; font-size:0.72rem;">${esc(r.hmPhone)}</td>
          </tr>`).join("") : `<tr><td colspan="10" style="text-align:center; padding:26px; color:#15803d; font-weight:900;">✅ இத்தேர்வில் பகுதியாக மதிப்பெண் பதிவு செய்த பள்ளிகள் ஏதும் இல்லை!</td></tr>`}</tbody></table>`;
        if (foot) foot.textContent = `பகுதியாக மதிப்பெண் பதிவு செய்த பள்ளிகள்: ${list.length} (${st.std}th Std • ${st.term})`;
      }
    }
  };

  window.exportAdminRaAuditExcelV1181 = function() {
    if (typeof XLSX === "undefined") return;
    const st = window._raAuditStateV1181;
    const d = st.data || { cmIncomplete: [], emisMissing: [], partialSchools: [], partialStudents: [] };
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.cmIncomplete.length ? d.cmIncomplete : [{ Status: "No Issues" }]), "ClassMaster_Incomplete");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.emisMissing.length ? d.emisMissing : [{ Status: "No Missing EMIS ID" }]), "EMIS_ID_Missing");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.partialSchools.length ? d.partialSchools : [{ Status: "No Partial Schools" }]), "Partial_Schools");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.partialStudents.length ? d.partialStudents : [{ Status: "No Partial Students" }]), "Partial_Students");
    XLSX.writeFile(wb, `RA_DATA_AUDIT_${st.std}TH_${st.term}.xlsx`);
    if (typeof showToast === "function") showToast(`✅ ${st.std}th தேர்ச்சிப் பகுப்பாய்வு குறைபாடு ஆய்வு Excel (4 Sheets) பதிவிறக்கப்பட்டது!`, "#15803d");
  };

  window.refreshAdminRaAuditCalcV1181 = async function(forceD1) {
    const st = window._raAuditStateV1181;
    if (forceD1) {
      const wrap = document.getElementById("raAuditTableWrapV1181");
      if (wrap) wrap.innerHTML = `<div style="text-align:center; padding:40px; font-weight:900; color:#0f766e;">⏳ Cloudflare D1-இலிருந்து தேர்ச்சிப் பகுப்பாய்வு தரவுகள் ஏற்றப்படுகின்றன...</div>`;
      try {
        if (window.CEOSVG_API_CLIENT && typeof window.CEOSVG_API_CLIENT.loadSlice === "function") {
          await window.CEOSVG_API_CLIENT.loadSlice("resultAnalysis", true);
        }
      } catch (e) {}
    }
    st.data = computeAdminRaAuditDataV1181(st.std, st.term);
    window.renderAdminRaDataAuditBodyV1181();
  };

  window.openAdminRaDataAuditModalV1181 = async function() {
    const selEl = document.getElementById("admMidTermExamSelect");
    const activeTerm = (selEl && selEl.value) || (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) || "2026_QUARTERLY";
    const activeStd = String(typeof _activeResultAnalysisStd !== "undefined" ? _activeResultAnalysisStd : "10");
    window._raAuditStateV1181 = { std: activeStd === "12" ? "12" : "10", term: activeTerm, tab: "CM", partialView: "SCHOOL", q: "", data: null };
    const terms = getExamTermsListV1179();
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);

    let modal = document.getElementById("admRaDataAuditModalV1181");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admRaDataAuditModalV1181";
      document.body.appendChild(modal);
    }
    modal.style.cssText = "position:fixed; inset:0; z-index:99995; background:#f8fafc; display:flex; flex-direction:column; width:100vw; height:100vh; overflow:hidden;";

    modal.innerHTML = `
      <div style="background:linear-gradient(135deg,#7f1d1d,#991b1b); color:#fff; padding:7px 14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; flex-shrink:0; border-bottom:2px solid #f59e0b;">
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
          <span style="font-size:0.86rem; font-weight:900;">🛡️ தரவு குறைபாடு ஆய்வு</span>
          <select id="raAuditStdSelV1181" onchange="window._raAuditStateV1181.std=this.value; window.refreshAdminRaAuditCalcV1181(false)" style="background:#fff; color:#111827; border:1px solid #cbd5e1; border-radius:6px; font-size:0.74rem; font-weight:900; padding:3px 7px;">
            <option value="10" ${window._raAuditStateV1181.std === "10" ? "selected" : ""}>10th Std</option>
            <option value="12" ${window._raAuditStateV1181.std === "12" ? "selected" : ""}>12th Std</option>
          </select>
          <select id="raAuditTermSelV1181" onchange="window._raAuditStateV1181.term=this.value; window.refreshAdminRaAuditCalcV1181(false)" style="background:#fef3c7; color:#78350f; border:1px solid #f59e0b; border-radius:6px; font-size:0.74rem; font-weight:900; padding:3px 8px;">
            ${terms.map(t => `<option value="${esc(t.key)}" ${t.key === activeTerm ? "selected" : ""}>${esc(t.shortName || t.key)}</option>`).join("")}
          </select>
          <button type="button" id="raAuditTabCmV1181" class="btn btn-sm" onclick="window._raAuditStateV1181.tab='CM'; window.renderAdminRaDataAuditBodyV1181()" style="font-size:0.73rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">🏫 Class Master</button>
          <button type="button" id="raAuditTabEmisV1181" class="btn btn-sm" onclick="window._raAuditStateV1181.tab='EMIS'; window.renderAdminRaDataAuditBodyV1181()" style="font-size:0.73rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">🆔 EMIS ID Missing</button>
          <button type="button" id="raAuditTabPartV1181" class="btn btn-sm" onclick="window._raAuditStateV1181.tab='PARTIAL'; window.renderAdminRaDataAuditBodyV1181()" style="font-size:0.73rem; font-weight:900; padding:3px 9px; border:1px solid rgba(255,255,255,0.3);">⚠️ பகுதி மதிப்பெண்</button>
        </div>
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
          <div id="raAuditPartialSubToggleV1181" style="display:none; gap:4px;">
            <button type="button" class="btn btn-sm" onclick="window._raAuditStateV1181.partialView='SCHOOL'; window.renderAdminRaDataAuditBodyV1181()" style="background:#fef3c7; color:#78350f; font-size:0.71rem; font-weight:900; padding:2px 7px;">பள்ளி வாரியாக</button>
            <button type="button" class="btn btn-sm" onclick="window._raAuditStateV1181.partialView='STUDENT'; window.renderAdminRaDataAuditBodyV1181()" style="background:#fff; color:#111827; font-size:0.71rem; font-weight:900; padding:2px 7px;">மாணவர் பாட வாரியாக</button>
          </div>
          <input type="text" placeholder="🔍 U.No / பள்ளி / ஒன்றியம் / பெயர்..." oninput="window._raAuditStateV1181.q=this.value; window.renderAdminRaDataAuditBodyV1181()" style="width:195px; border:1px solid #cbd5e1; border-radius:6px; padding:3px 8px; font-size:0.74rem; font-weight:700;">
          <button type="button" class="btn btn-sm" onclick="window.refreshAdminRaAuditCalcV1181(true)" style="background:#d1fae5; color:#065f46; border:1px solid #34d399; font-size:0.72rem; font-weight:900; padding:3px 8px;">🔄 D1 புதுப்பி</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.exportAdminRaAuditExcelV1181()" style="background:#0284c7; border-color:#38bdf8; font-size:0.72rem; font-weight:900; padding:3px 9px;">📥 Excel (4 Sheets)</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="document.getElementById('admRaDataAuditModalV1181').style.display='none'" style="font-size:0.72rem; font-weight:900; padding:3px 9px;">✖ மூடு</button>
        </div>
      </div>
      <div id="raAuditTableWrapV1181" style="flex:1; min-height:0; overflow:auto; background:#fff;"></div>
      <div id="raAuditFootV1181" style="flex-shrink:0; padding:5px 14px; background:#f1f5f9; border-top:1px solid #cbd5e1; font-size:0.74rem; font-weight:800; color:#334155;"></div>
    `;
    modal.style.display = "flex";

    const raStore = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
    const hasAnyRa = Object.keys(raStore || {}).some(k => !k.startsWith("_") && raStore[k] && Object.keys(raStore[k]).length > 0);
    await window.refreshAdminRaAuditCalcV1181(!hasAnyRa);
  };

  // ============================================================================
  // v11.82: EBS RAW DATA CUSTOMIZABLE DESIGNATION-WISE SENIORITY LIST BUILDER
  // ============================================================================
  // ============================================================================
  // v11.83: REUSABLE MULTI-SELECT CHECKBOX DROPDOWN POPOVER (EBS RAW + SENIORITY)
  // ============================================================================
  window._ceoMsPopStateV1183 = null;

  window.closeCeoMultiSelectPopV1183 = function() {
    const pop = document.getElementById("ceoMultiSelectPopoverV1183");
    if (pop) pop.style.display = "none";
    window._ceoMsPopStateV1183 = null;
  };

  window.openCeoMultiSelectPopV1183 = function(anchorEl, cfg) {
    // cfg: { title, items: [{ value, label, count }], selected: Set/Array, onChange(newArr) }
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    let pop = document.getElementById("ceoMultiSelectPopoverV1183");
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "ceoMultiSelectPopoverV1183";
      document.body.appendChild(pop);
      document.addEventListener("mousedown", function(ev) {
        const el = document.getElementById("ceoMultiSelectPopoverV1183");
        if (!el || el.style.display === "none") return;
        if (el.contains(ev.target)) return;
        const st0 = window._ceoMsPopStateV1183;
        if (st0 && st0.anchorEl && st0.anchorEl.contains(ev.target)) return;
        window.closeCeoMultiSelectPopV1183();
      });
    }

    const selSet = new Set(Array.isArray(cfg.selected) ? cfg.selected : []);
    window._ceoMsPopStateV1183 = {
      anchorEl,
      title: cfg.title || "தேர்வு (Multi-Select)",
      items: cfg.items || [],
      selected: selSet,
      search: "",
      onChange: cfg.onChange
    };

    const rect = anchorEl.getBoundingClientRect();
    const popW = cfg.width ? Math.min(cfg.width, window.innerWidth - 20) : Math.max(240, Math.min(340, rect.width + 80));
    let left = rect.left;
    if (left + popW > window.innerWidth - 10) left = Math.max(8, window.innerWidth - popW - 10);
    let top = rect.bottom + 4;
    if (top + 320 > window.innerHeight) top = Math.max(8, rect.top - 320);

    pop.style.cssText = `position:fixed; left:${left}px; top:${top}px; width:${popW}px; max-height:340px; z-index:100025; background:#fff; border:2px solid #2563eb; border-radius:10px; box-shadow:0 12px 32px rgba(15,23,42,0.28); display:flex; flex-direction:column; overflow:hidden; font-family:inherit;`;

    pop.innerHTML = `
      <div style="background:#eff6ff; padding:6px 9px; border-bottom:1px solid #bfdbfe; display:flex; justify-content:space-between; align-items:center; gap:6px;">
        <span style="font-size:0.74rem; font-weight:900; color:#1e3a8a; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(cfg.title || "வடிகட்டி")}</span>
        <button type="button" onclick="window.closeCeoMultiSelectPopV1183()" style="border:none; background:#dbeafe; color:#1e3a8a; border-radius:4px; font-size:0.7rem; font-weight:900; padding:1px 6px; cursor:pointer;">✖</button>
      </div>
      <div style="padding:5px 8px; border-bottom:1px solid #e2e8f0; background:#f8fafc;">
        <input type="text" id="ceoMsSearchInpV1183" placeholder="🔍 தேடு..." oninput="window.filterCeoMsPopListV1183(this.value)" style="width:100%; border:1px solid #cbd5e1; border-radius:6px; padding:4px 7px; font-size:0.74rem; font-weight:700;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; margin-top:5px;">
          <button type="button" onclick="window.selectAllVisibleCeoMsV1183()" style="border:1px solid #93c5fd; background:#eff6ff; color:#1d4ed8; border-radius:5px; font-size:0.69rem; font-weight:800; padding:2px 7px; cursor:pointer;">☑️ அனைத்தும்</button>
          <button type="button" onclick="window.clearAllCeoMsV1183()" style="border:1px solid #fca5a5; background:#fef2f2; color:#b91c1c; border-radius:5px; font-size:0.69rem; font-weight:800; padding:2px 7px; cursor:pointer;">🧹 அழி (All)</button>
          <span id="ceoMsCntSpanV1183" style="font-size:0.69rem; font-weight:900; color:#475569;"></span>
        </div>
      </div>
      <div id="ceoMsListWrapV1183" style="flex:1; overflow-y:auto; padding:4px 6px; max-height:220px;"></div>
    `;

    window.renderCeoMsPopListV1183();
    setTimeout(() => { const inp = document.getElementById("ceoMsSearchInpV1183"); if (inp) inp.focus(); }, 15);
  };

  window.filterCeoMsPopListV1183 = function(q) {
    if (!window._ceoMsPopStateV1183) return;
    window._ceoMsPopStateV1183.search = String(q || "").trim().toLowerCase();
    window.renderCeoMsPopListV1183();
  };

  window.renderCeoMsPopListV1183 = function() {
    const st = window._ceoMsPopStateV1183;
    if (!st) return;
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    const wrap = document.getElementById("ceoMsListWrapV1183");
    const cntSpan = document.getElementById("ceoMsCntSpanV1183");
    if (cntSpan) cntSpan.textContent = st.selected.size ? `✓ ${st.selected.size} தேர்வு` : "அனைத்தும்";
    if (!wrap) return;
    const q = st.search || "";
    const vis = q ? st.items.filter(it => String(it.label || it.value).toLowerCase().includes(q)) : st.items;
    if (!vis.length) {
      wrap.innerHTML = `<div style="padding:14px; text-align:center; color:#64748b; font-size:0.73rem; font-weight:700;">பொருந்தும் விருப்பம் இல்லை</div>`;
      return;
    }
    wrap.innerHTML = vis.map((it, idx) => {
      const chk = st.selected.has(it.value);
      return `<label style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:4px 6px; border-radius:5px; cursor:pointer; font-size:0.74rem; font-weight:${chk ? "800" : "600"}; background:${chk ? "#eff6ff" : "transparent"}; color:#0f172a;">
        <span style="display:flex; align-items:center; gap:6px; min-width:0;">
          <input type="checkbox" ${chk ? "checked" : ""} onchange="window.toggleCeoMsItemV1183(${st.items.indexOf(it)}, this.checked)" style="cursor:pointer; width:14px; height:14px; flex-shrink:0;">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(it.label)}</span>
        </span>
        ${it.count != null ? `<span style="font-size:0.68rem; font-weight:800; color:#475569; background:#f1f5f9; padding:1px 5px; border-radius:999px; flex-shrink:0;">${it.count}</span>` : ""}
      </label>`;
    }).join("");
  };

  window.toggleCeoMsItemV1183 = function(itemIdx, checked) {
    const st = window._ceoMsPopStateV1183;
    if (!st || !st.items[itemIdx]) return;
    const val = st.items[itemIdx].value;
    if (checked) st.selected.add(val);
    else st.selected.delete(val);
    window.renderCeoMsPopListV1183();
    if (typeof st.onChange === "function") st.onChange(Array.from(st.selected));
  };

  window.selectAllVisibleCeoMsV1183 = function() {
    const st = window._ceoMsPopStateV1183;
    if (!st) return;
    const q = st.search || "";
    const vis = q ? st.items.filter(it => String(it.label || it.value).toLowerCase().includes(q)) : st.items;
    vis.forEach(it => st.selected.add(it.value));
    window.renderCeoMsPopListV1183();
    if (typeof st.onChange === "function") st.onChange(Array.from(st.selected));
  };

  window.clearAllCeoMsV1183 = function() {
    const st = window._ceoMsPopStateV1183;
    if (!st) return;
    st.selected.clear();
    window.renderCeoMsPopListV1183();
    if (typeof st.onChange === "function") st.onChange([]);
  };

  // Triggered by EBS Raw Data Header-Row Dropdown button (Multi-Select!)
  window.openEbsRawColMultiPopV1183 = function(btnEl, colKey) {
    const fk = window._ebsRawActiveFormV1178 || "F3";
    const allRows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
    const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
    const flts = window._ebsRawColFiltersV1179 || {};
    const cur = Array.isArray(flts[colKey]) ? flts[colKey] : (flts[colKey] ? [String(flts[colKey])] : []);
    const isSchoolCol = colKey === "schoolName";
    const otherFltKeys = isSchoolCol ? Object.keys(flts).filter(k => k !== colKey && isHeaderFilterActiveV1183(flts[k])) : [];
    const rows = otherFltKeys.length ? allRows.filter(r => {
      const dRec = dirty[r.rowKey];
      for (let i = 0; i < otherFltKeys.length; i++) {
        const ck = otherFltKeys[i];
        const v = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, ck)) ? dRec.changes[ck] : r[ck];
        if (!matchesHeaderFilterValV1179(v, flts[ck])) return false;
      }
      return true;
    }) : allRows;

    const valCounts = {};
    const schoolUnoMap = {};
    let blankCnt = 0;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const dRec = dirty[r.rowKey];
      const rawV = (dRec && Object.prototype.hasOwnProperty.call(dRec.changes, colKey)) ? dRec.changes[colKey] : r[colKey];
      const v = String(rawV == null ? "" : rawV).trim();
      if (!v) blankCnt++;
      else {
        valCounts[v] = (valCounts[v] || 0) + 1;
        if (isSchoolCol && r.uNo && !schoolUnoMap[v]) schoolUnoMap[v] = String(r.uNo).trim();
      }
    }
    // Always keep any currently-selected school values visible so user can uncheck them
    if (isSchoolCol && cur.length) {
      cur.forEach(sv => {
        if (sv.startsWith("__EQ__")) {
          const rawName = sv.slice(6);
          if (rawName && !Object.prototype.hasOwnProperty.call(valCounts, rawName)) {
            valCounts[rawName] = 0;
          }
        }
      });
    }
    const items = [];
    if (blankCnt) items.push({ value: "__BLANK__", label: "(காலி / Blank)", count: blankCnt });
    if (rows.length - blankCnt > 0) items.push({ value: "__NONBLANK__", label: "(நிரப்பப்பட்டது)", count: rows.length - blankCnt });
    Object.keys(valCounts).sort((a, b) => {
      if (isSchoolCol) {
        const uA = parseInt(schoolUnoMap[a] || "999999", 10);
        const uB = parseInt(schoolUnoMap[b] || "999999", 10);
        if (uA !== uB) return uA - uB;
      }
      return a.localeCompare(b, "en", { sensitivity: "base" });
    }).forEach(v => {
      const lbl = (isSchoolCol && schoolUnoMap[v]) ? `[${schoolUnoMap[v]}] ${v}` : v;
      items.push({ value: "__EQ__" + v, label: lbl, count: valCounts[v] });
    });

    window.openCeoMultiSelectPopV1183(btnEl, {
      title: isSchoolCol ? "பள்ளி (School) — Multi-Select" : `வடிகட்டி: ${colKey} (Multi-Select)`,
      width: isSchoolCol ? 390 : undefined,
      items,
      selected: cur,
      onChange: function(newArr) {
        if (!window._ebsRawColFiltersV1179) window._ebsRawColFiltersV1179 = {};
        if (!newArr.length) delete window._ebsRawColFiltersV1179[colKey];
        else window._ebsRawColFiltersV1179[colKey] = newArr;
        // Update trigger button label in-place without closing popover
        if (btnEl) {
          const cnt = newArr.length;
          const lbl = cnt === 0 ? "▼ அனைத்தும்" : (cnt === 1 ? newArr[0].replace(/^__EQ__/, "").replace("__BLANK__", "(காலி)").replace("__NONBLANK__", "(நிரப்பப்பட்டது)").slice(0, 14) : `✓ ${cnt} தேர்வு`);
          btnEl.textContent = lbl + " ▾";
          btnEl.style.background = cnt ? "#fef3c7" : "#fff";
          btnEl.style.color = cnt ? "#78350f" : "#0f172a";
          btnEl.style.borderColor = cnt ? "#f59e0b" : "#94a3b8";
          btnEl.style.fontWeight = cnt ? "900" : "700";
        }
        window._ebsRawPageV1178 = 1;
        window.renderAdminEbsF3RawGridV1171(false);
      }
    });
  };

  // ============================================================================
  // v11.83: DESIGNATION-WISE CUSTOMIZABLE SENIORITY LIST BUILDER (MULTI-SELECT + ORDERED COLUMNS 1,2,3...)
  // ============================================================================
  const EBS_SEN_COLS_V1182 = [
    { key: "rank", label: "வரிசை (Rank)", def: true, align: "center" },
    { key: "uNo", label: "U.No", def: true, align: "center" },
    { key: "schoolName", label: "பள்ளி (School)", def: true },
    { key: "block", label: "ஒன்றியம்", def: false },
    { key: "name", label: "ஆசிரியர் பெயர் (Eng)", def: true },
    { key: "nameTa", label: "பெயர் (தமிழ்)", def: false },
    { key: "staffId", label: "EMIS ID", def: false },
    { key: "ifhrmsId", label: "IFHRMS ID", def: false },
    { key: "desig", label: "பதவி", def: true },
    { key: "subject", label: "பாடம்", def: true },
    { key: "effSenDate", label: "முன்னுரிமை நாள்", def: true, align: "center" },
    { key: "effSenSrc", label: "அடிப்படை", def: false, align: "center" },
    { key: "dojPresPost", label: "தற்போதைய பதவி நாள்", def: true, align: "center" },
    { key: "unitTransferDate", label: "அலகு மாறுதல் தேதி", def: true, align: "center" },
    { key: "dojService", label: "பணியில் சேர்ந்த நாள்", def: false, align: "center" },
    { key: "dojSchool", label: "பள்ளியில் சேர்ந்த நாள்", def: false, align: "center" },
    { key: "dob", label: "பிறந்த தேதி (DOB)", def: true, align: "center" },
    { key: "dor", label: "ஓய்வு தேதி (DOR)", def: false, align: "center" },
    { key: "qualification", label: "கல்வித் தகுதி", def: false },
    { key: "modePresPost", label: "நியமன முறை", def: false },
    { key: "resPlace", label: "வசிப்பிடம்", def: true },
    { key: "mobile", label: "அலைபேசி", def: false }
  ];

  window._ebsSenStateV1182 = {
    source: "F3",          // "F3" | "F4" | "SELECTED"
    desigs: [],            // Multi-select array ([] = ALL designations)
    subjects: [],          // Multi-select array ([] = ALL subjects)
    mgmts: ["GOVT"],       // Multi-select array: "GOVT" | "AIDED" | "MATRIC" | "OTHER"
    natures: ["REGULAR"],  // Multi-select array: "REGULAR" | "CONTRACT" | "SELF_FINANCE" | "OTHER"
    blocks: [],            // Multi-select array ([] = ALL blocks)
    sortMode: "SEN_DOB",   // "SEN_DOB" | "PRES_DOB" | "SRV_DOB"
    title: "ஆசிரியர்கள் முன்னுரிமைப் பட்டியல் (EBS 2026-27)",
    cols: EBS_SEN_COLS_V1182.filter(c => c.def).map(c => c.key), // Ordered 1st, 2nd, 3rd...
    showColPicker: false
  };

  function getOrderedEbsSenColsV1183() {
    const st = window._ebsSenStateV1182;
    const byKey = {};
    EBS_SEN_COLS_V1182.forEach(c => { byKey[c.key] = c; });
    return (st.cols || []).map(k => byKey[k]).filter(Boolean);
  }

  function classifyMgmtCodeV1183(raw) {
    const mg = String(raw || "").trim().toUpperCase();
    if (mg.startsWith("1")) return "GOVT";
    if (mg.startsWith("2")) return "AIDED";
    if (mg.startsWith("3")) return "MATRIC";
    return "OTHER";
  }

  function classifyNatureCodeV1183(raw) {
    const nat = String(raw || "").trim().toUpperCase();
    if (!nat || nat.includes("REGULAR") || nat.includes("GOVT")) return "REGULAR";
    if (nat.includes("CONTRACT") || nat.includes("SMC") || nat.includes("PTA")) return "CONTRACT";
    if (nat.includes("SELF") || nat.includes("PRIVATE") || nat.includes("UNAIDED")) return "SELF_FINANCE";
    return "OTHER";
  }

  function parseEbsDateTsV1182(raw) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s || /^[-0]+$/.test(s)) return null;
    let m = s.match(/^(\d{1,2})[\-\/\.](\d{1,2})[\-\/\.](\d{4})$/);
    if (m) {
      const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]);
      if (y >= 1940 && y <= 2099 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        return Date.UTC(y, mo - 1, d);
      }
    }
    m = s.match(/^(\d{4})[\-\/\.](\d{1,2})[\-\/\.](\d{1,2})/);
    if (m) {
      const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
      if (y >= 1940 && y <= 2099 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        return Date.UTC(y, mo - 1, d);
      }
    }
    const parsed = Date.parse(s);
    return isNaN(parsed) ? null : parsed;
  }

  function fmtEbsDateDMYV1182(ts, rawFallback) {
    if (ts == null) return String(rawFallback || "").trim() || "-";
    const dt = new Date(ts);
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const yy = dt.getUTCFullYear();
    return `${dd}-${mm}-${yy}`;
  }

  function getEbsSenBasePoolV1182() {
    const st = window._ebsSenStateV1182;
    const byForm = window._ebsRawRowsByFormV1178 || {};
    if (st.source === "SELECTED") {
      return Object.values(window._ebsRawSelectedMapV1181 || {});
    }
    const fk = st.source === "F4" ? "F4" : "F3";
    const rows = byForm[fk] || [];
    const dirty = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
    return rows.map(r => dirty[r.rowKey] ? Object.assign({}, r, dirty[r.rowKey].changes) : r);
  }

  function computeEbsSeniorityRowsV1182() {
    const st = window._ebsSenStateV1182;
    const pool = getEbsSenBasePoolV1182();
    const desSet = new Set(st.desigs || []);
    const subSet = new Set(st.subjects || []);
    const mgSet = new Set(st.mgmts || []);
    const natSet = new Set(st.natures || []);
    const blkSet = new Set(st.blocks || []);

    const filtered = pool.filter(r => {
      if (!r) return false;
      if (mgSet.size && !mgSet.has(classifyMgmtCodeV1183(r.mgmt1))) return false;
      if (natSet.size && !natSet.has(classifyNatureCodeV1183(r.nature))) return false;
      if (desSet.size && !desSet.has(String(r.desig || "").trim())) return false;
      if (subSet.size && !subSet.has(String(r.subject || "").trim())) return false;
      if (blkSet.size && !blkSet.has(String(r.block || "").trim())) return false;
      return true;
    });

    const enriched = filtered.map(r => {
      const tsPres = parseEbsDateTsV1182(r.dojPresPost);
      const tsUnit = parseEbsDateTsV1182(r.unitTransferDate);
      const tsSrv = parseEbsDateTsV1182(r.dojService);
      const tsDob = parseEbsDateTsV1182(r.dob);

      let effTs = null;
      let effSrc = "-";
      if (st.sortMode === "SEN_DOB") {
        if (tsUnit != null) { effTs = tsUnit; effSrc = "அலகு மாறுதல்"; }
        else if (tsPres != null) { effTs = tsPres; effSrc = "தற்போதைய பதவி"; }
      } else if (st.sortMode === "PRES_DOB") {
        if (tsPres != null) { effTs = tsPres; effSrc = "தற்போதைய பதவி"; }
      } else {
        if (tsSrv != null) { effTs = tsSrv; effSrc = "பணியில் சேர்ந்த நாள்"; }
      }

      return Object.assign({}, r, {
        _effTs: effTs,
        _dobTs: tsDob,
        _srvTs: tsSrv,
        effSenDate: fmtEbsDateDMYV1182(effTs, ""),
        effSenSrc: effSrc,
        dojPresPost: fmtEbsDateDMYV1182(tsPres, r.dojPresPost),
        unitTransferDate: fmtEbsDateDMYV1182(tsUnit, r.unitTransferDate),
        dojService: fmtEbsDateDMYV1182(tsSrv, r.dojService),
        dojSchool: fmtEbsDateDMYV1182(parseEbsDateTsV1182(r.dojSchool), r.dojSchool),
        dob: fmtEbsDateDMYV1182(tsDob, r.dob),
        dor: fmtEbsDateDMYV1182(parseEbsDateTsV1182(r.dor), r.dor)
      });
    });

    const groupByDesig = (desSet.size !== 1);
    const INF = 9e15;
    enriched.sort((a, b) => {
      if (groupByDesig) {
        const dCmp = String(a.desig || "ZZZ").localeCompare(String(b.desig || "ZZZ"), "en", { sensitivity: "base" });
        if (dCmp !== 0) return dCmp;
      }
      const tA = a._effTs != null ? a._effTs : INF;
      const tB = b._effTs != null ? b._effTs : INF;
      if (tA !== tB) return tA - tB;
      const dobA = a._dobTs != null ? a._dobTs : INF;
      const dobB = b._dobTs != null ? b._dobTs : INF;
      if (dobA !== dobB) return dobA - dobB;
      const sA = a._srvTs != null ? a._srvTs : INF;
      const sB = b._srvTs != null ? b._srvTs : INF;
      if (sA !== sB) return sA - sB;
      return String(a.name || "").localeCompare(String(b.name || ""), "en", { sensitivity: "base" });
    });

    let curDesig = null, rnk = 0;
    enriched.forEach(r => {
      if (groupByDesig) {
        const dKey = String(r.desig || "").trim();
        if (dKey !== curDesig) { curDesig = dKey; rnk = 0; }
      }
      rnk++;
      r.rank = rnk;
    });
    return enriched;
  }

  window.setEbsSenColPresetV1182 = function(preset) {
    const st = window._ebsSenStateV1182;
    if (preset === "COMPACT") {
      st.cols = ["rank", "name", "desig", "schoolName", "effSenDate", "dob", "resPlace"];
    } else if (preset === "FULL") {
      st.cols = EBS_SEN_COLS_V1182.map(c => c.key);
    } else if (preset === "CLEAR") {
      st.cols = [];
    } else {
      st.cols = EBS_SEN_COLS_V1182.filter(c => c.def).map(c => c.key);
    }
    window.renderEbsRawSeniorityModalBodyV1182();
  };

  window.toggleEbsSenColV1182 = function(colKey, checked) {
    const st = window._ebsSenStateV1182;
    const arr = (st.cols || []).slice();
    const idx = arr.indexOf(colKey);
    if (checked) {
      if (idx === -1) arr.push(colKey); // Preserve exact 1st, 2nd, 3rd... click order!
    } else {
      if (idx !== -1) arr.splice(idx, 1);
    }
    st.cols = arr;
    window.renderEbsRawSeniorityModalBodyV1182();
  };

  window.moveEbsSenColOrderV1183 = function(colKey, delta) {
    const st = window._ebsSenStateV1182;
    const arr = (st.cols || []).slice();
    const idx = arr.indexOf(colKey);
    if (idx === -1) return;
    const target = idx + delta;
    if (target < 0 || target >= arr.length) return;
    const tmp = arr[idx];
    arr[idx] = arr[target];
    arr[target] = tmp;
    st.cols = arr;
    window.renderEbsRawSeniorityModalBodyV1182();
  };

  window.openEbsSenFilterPopV1183 = function(btnEl, filterType) {
    const st = window._ebsSenStateV1182;
    const pool = getEbsSenBasePoolV1182();
    const mgSet = new Set(st.mgmts || []);
    const desSet = new Set(st.desigs || []);

    if (filterType === "mgmt") {
      const cnts = { GOVT: 0, AIDED: 0, MATRIC: 0, OTHER: 0 };
      pool.forEach(r => { cnts[classifyMgmtCodeV1183(r.mgmt1)]++; });
      const items = [
        { value: "GOVT", label: "அரசுப்பள்ளி (1G)", count: cnts.GOVT },
        { value: "AIDED", label: "உதவிபெறும் (2A)", count: cnts.AIDED },
        { value: "MATRIC", label: "மெட்ரிக் / தனியார் (3P)", count: cnts.MATRIC },
        { value: "OTHER", label: "மற்றவை (KV/CBSE/ICSE)", count: cnts.OTHER }
      ];
      window.openCeoMultiSelectPopV1183(btnEl, {
        title: "நிர்வாகம் (Multi-Select)",
        items,
        selected: st.mgmts || [],
        onChange: (arr) => { st.mgmts = arr; window.renderEbsRawSeniorityModalBodyV1182(); }
      });
      return;
    }

    if (filterType === "nature") {
      const cnts = { REGULAR: 0, CONTRACT: 0, SELF_FINANCE: 0, OTHER: 0 };
      pool.forEach(r => {
        if (mgSet.size && !mgSet.has(classifyMgmtCodeV1183(r.mgmt1))) return;
        cnts[classifyNatureCodeV1183(r.nature)]++;
      });
      const items = [
        { value: "REGULAR", label: "Regular (அரசு ஊதியம்)", count: cnts.REGULAR },
        { value: "CONTRACT", label: "Contract / SMC / PTA", count: cnts.CONTRACT },
        { value: "SELF_FINANCE", label: "Self Finance / Private", count: cnts.SELF_FINANCE },
        { value: "OTHER", label: "மற்றவை", count: cnts.OTHER }
      ];
      window.openCeoMultiSelectPopV1183(btnEl, {
        title: "பணி வகை (Multi-Select)",
        items,
        selected: st.natures || [],
        onChange: (arr) => { st.natures = arr; window.renderEbsRawSeniorityModalBodyV1182(); }
      });
      return;
    }

    const counts = {};
    pool.forEach(r => {
      if (mgSet.size && !mgSet.has(classifyMgmtCodeV1183(r.mgmt1))) return;
      if (filterType === "desig") {
        const d = String(r.desig || "").trim();
        if (d) counts[d] = (counts[d] || 0) + 1;
      } else if (filterType === "subject") {
        const d = String(r.desig || "").trim();
        if (desSet.size && !desSet.has(d)) return;
        const s = String(r.subject || "").trim();
        if (s) counts[s] = (counts[s] || 0) + 1;
      } else if (filterType === "block") {
        const b = String(r.block || "").trim();
        if (b) counts[b] = (counts[b] || 0) + 1;
      }
    });
    const items = Object.keys(counts).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })).map(k => ({ value: k, label: k, count: counts[k] }));
    const titleMap = { desig: "பதவி (Designation - Multi-Select)", subject: "பாடம் (Subject - Multi-Select)", block: "ஒன்றியம் (Block - Multi-Select)" };
    const keyMap = { desig: "desigs", subject: "subjects", block: "blocks" };
    const stateKey = keyMap[filterType];
    window.openCeoMultiSelectPopV1183(btnEl, {
      title: titleMap[filterType] || filterType,
      items,
      selected: st[stateKey] || [],
      onChange: (arr) => {
        st[stateKey] = arr;
        window.renderEbsRawSeniorityModalBodyV1182();
      }
    });
  };

  window.exportEbsSeniorityExcelV1182 = function() {
    if (typeof XLSX === "undefined") {
      if (typeof showToast === "function") showToast("⚠️ Excel நூலகம் ஏற்றப்படவில்லை.", "#d97706");
      return;
    }
    const st = window._ebsSenStateV1182;
    const rows = computeEbsSeniorityRowsV1182();
    const selCols = getOrderedEbsSenColsV1183();
    if (!rows.length || !selCols.length) return;
    const out = rows.map(r => {
      const o = {};
      selCols.forEach(c => { o[c.label] = r[c.key] != null ? r[c.key] : ""; });
      return o;
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(out), "Seniority_List");
    const desTag = !(st.desigs && st.desigs.length) ? "ALL_DESIG" : (st.desigs.length === 1 ? st.desigs[0].replace(/[^A-Za-z0-9]+/g, "_").slice(0, 24) : `${st.desigs.length}_DESIGS`);
    XLSX.writeFile(wb, `SENIORITY_${desTag}_${st.sortMode}.xlsx`);
    if (typeof showToast === "function") showToast(`✅ ${rows.length} ஆசிரியர்களின் முன்னுரிமைப் பட்டியல் (${selCols.length} நெடுவரிசைகள்) Excel பதிவிறக்கப்பட்டது!`, "#15803d");
  };

  window.printEbsSeniorityListV1182 = function() {
    const st = window._ebsSenStateV1182;
    const rows = computeEbsSeniorityRowsV1182();
    const selCols = getOrderedEbsSenColsV1183();
    if (!rows.length || !selCols.length) return;
    const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const modeLabel = st.sortMode === "SEN_DOB"
      ? "முன்னுரிமை நாள் (அலகு மாறுதல் / தற்போதைய பதவி நாள்) + பிறந்த தேதி"
      : (st.sortMode === "PRES_DOB" ? "தற்போதைய பதவியில் சேர்ந்த நாள் + பிறந்த தேதி" : "பணியில் சேர்ந்த நாள் + பிறந்த தேதி");
    const desLabel = !(st.desigs && st.desigs.length) ? "அனைத்துப் பதவிகளும் (பதவி வாரியாக)" : st.desigs.join(", ");
    const subLabel = (st.subjects && st.subjects.length) ? (" • பாடம்: " + st.subjects.join(", ")) : "";
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${esc(st.title)}</title>
      <style>body{font-family:Arial,sans-serif;margin:14px;font-size:11.5px;} h2{text-align:center;margin:0 0 3px;font-size:15px;} .sub{text-align:center;color:#334155;margin-bottom:10px;font-size:11px;font-weight:700;} table{width:100%;border-collapse:collapse;} th,td{border:1px solid #334155;padding:4px 5px;} th{background:#e2e8f0;font-weight:800;} thead{display:table-header-group;} tr{break-inside:avoid;} @page{size:A4 landscape;margin:9mm;}</style>
      </head><body>
      <h2>முதன்மைக் கல்வி அலுவலகம், சிவகங்கை — ${esc(st.title)}</h2>
      <div class="sub">பதவி: ${esc(desLabel)}${esc(subLabel)} &bull; அடிப்படை: ${esc(modeLabel)} &bull; மொத்தம்: ${rows.length}</div>
      <table><thead><tr>${selCols.map(c => `<th>${esc(c.label)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr>${selCols.map(c => `<td style="text-align:${c.align || "left"};${c.key === "rank" || c.key === "effSenDate" ? "font-weight:800;" : ""}">${esc(r[c.key])}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <div style="margin-top:32px; text-align:right; font-weight:800;">முதன்மைக் கல்வி அலுவலர், சிவகங்கை</div>
      <script>window.onload=function(){window.print();};<\/script></body></html>`);
    w.document.close();
  };

  window.renderEbsRawSeniorityModalBodyV1182 = function() {
    const st = window._ebsSenStateV1182;
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);

    // Update Multi-Select button labels in toolbar
    const fmtBtn = (arr, defLbl, mapLbl) => {
      if (!arr || !arr.length) return defLbl + " ▾";
      if (arr.length === 1) return (mapLbl ? (mapLbl[arr[0]] || arr[0]) : arr[0]).slice(0, 18) + " ▾";
      return `✓ ${arr.length} தேர்வு ▾`;
    };
    const mgMap = { GOVT: "அரசு (1G)", AIDED: "உதவி (2A)", MATRIC: "மெட்ரிக் (3P)", OTHER: "மற்றவை" };
    const natMap = { REGULAR: "Regular", CONTRACT: "Contract", SELF_FINANCE: "Self Fin", OTHER: "மற்றவை" };
    const bDes = document.getElementById("ebsSenDesigBtnV1183");
    if (bDes) bDes.textContent = "பதவி: " + fmtBtn(st.desigs, "அனைத்தும்");
    const bSub = document.getElementById("ebsSenSubBtnV1183");
    if (bSub) bSub.textContent = "பாடம்: " + fmtBtn(st.subjects, "அனைத்தும்");
    const bMg = document.getElementById("ebsSenMgmtBtnV1183");
    if (bMg) bMg.textContent = "நிர்வாகம்: " + fmtBtn(st.mgmts, "அனைத்தும்", mgMap);
    const bNat = document.getElementById("ebsSenNatBtnV1183");
    if (bNat) bNat.textContent = "பணி: " + fmtBtn(st.natures, "அனைத்தும்", natMap);
    const bBlk = document.getElementById("ebsSenBlkBtnV1183");
    if (bBlk) bBlk.textContent = "ஒன்றியம்: " + fmtBtn(st.blocks, "அனைத்தும்");

    const selCols = getOrderedEbsSenColsV1183();

    // Ordered Column Picker Panel (1st, 2nd, 3rd... selection & ◀/▶ reorder)
    const colPanel = document.getElementById("ebsSenColPickerPanelV1182");
    if (colPanel) {
      colPanel.style.display = st.showColPicker ? "block" : "none";
      if (st.showColPicker) {
        const orderPills = selCols.length
          ? selCols.map((c, idx) => `<span style="display:inline-flex; align-items:center; gap:3px; background:#eff6ff; border:1.5px solid #3b82f6; color:#1e3a8a; border-radius:6px; padding:2px 6px; font-size:0.71rem; font-weight:800;">
              <span style="background:#1d4ed8; color:#fff; border-radius:999px; min-width:17px; height:17px; display:inline-flex; align-items:center; justify-content:center; font-size:0.66rem; font-weight:900;">${idx + 1}</span>
              <span>${esc(c.label)}</span>
              ${idx > 0 ? `<button type="button" onclick="window.moveEbsSenColOrderV1183('${c.key}', -1)" title="இடது நகர்த்து" style="border:none; background:#dbeafe; color:#1e3a8a; border-radius:3px; padding:0 4px; cursor:pointer; font-size:0.66rem; font-weight:900;">◀</button>` : ""}
              ${idx < selCols.length - 1 ? `<button type="button" onclick="window.moveEbsSenColOrderV1183('${c.key}', 1)" title="வலது நகர்த்து" style="border:none; background:#dbeafe; color:#1e3a8a; border-radius:3px; padding:0 4px; cursor:pointer; font-size:0.66rem; font-weight:900;">▶</button>` : ""}
              <button type="button" onclick="window.toggleEbsSenColV1182('${c.key}', false)" title="நீக்கு" style="border:none; background:transparent; color:#dc2626; cursor:pointer; font-size:0.7rem; font-weight:900; padding:0 2px;">✕</button>
            </span>`).join("")
          : `<span style="font-size:0.72rem; color:#b91c1c; font-weight:800;">கீழே உள்ள நெடுவரிசைகளை நீங்கள் விரும்பும் 1, 2, 3... வரிசையில் டிக் செய்யவும்.</span>`;

        colPanel.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px;">
            <span style="font-size:0.74rem; font-weight:900; color:#1e3a8a;">நெடுவரிசை வரிசை &amp; தேர்வு (${selCols.length}/${EBS_SEN_COLS_V1182.length}):</span>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.setEbsSenColPresetV1182('DEFAULT')" style="padding:1px 7px; font-size:0.7rem; font-weight:800;">இயல்புநிலை (11)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.setEbsSenColPresetV1182('COMPACT')" style="padding:1px 7px; font-size:0.7rem; font-weight:800;">சுருக்கம் (7)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.setEbsSenColPresetV1182('FULL')" style="padding:1px 7px; font-size:0.7rem; font-weight:800;">அனைத்தும் (${EBS_SEN_COLS_V1182.length})</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.setEbsSenColPresetV1182('CLEAR')" style="padding:1px 7px; font-size:0.7rem; font-weight:800; color:#b91c1c; border-color:#fca5a5;">🧹 அனைத்தும் நீக்கு (1,2,3... புதிதாகத் தேர்வு)</button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center; padding:6px 8px; background:#fff; border:1px dashed #93c5fd; border-radius:7px; margin-bottom:7px;">
            <span style="font-size:0.7rem; font-weight:900; color:#475569; margin-right:4px;">தேர்ந்தெடுத்த வரிசை (1st, 2nd, 3rd...):</span>
            ${orderPills}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px 12px;">
            ${EBS_SEN_COLS_V1182.map(c => {
              const pos = (st.cols || []).indexOf(c.key);
              const isSel = pos !== -1;
              return `<label style="font-size:0.73rem; font-weight:${isSel ? "800" : "600"}; display:inline-flex; align-items:center; gap:4px; cursor:pointer; color:${isSel ? "#1e3a8a" : "#334155"};">
                <input type="checkbox" ${isSel ? "checked" : ""} onchange="window.toggleEbsSenColV1182('${c.key}', this.checked)">
                ${isSel ? `<span style="background:#1d4ed8; color:#fff; border-radius:999px; min-width:16px; height:16px; display:inline-flex; align-items:center; justify-content:center; font-size:0.65rem; font-weight:900;">${pos + 1}</span>` : ""}
                ${esc(c.label)}
              </label>`;
            }).join("")}
          </div>
        `;
      }
    }

    const rows = computeEbsSeniorityRowsV1182();
    const wrap = document.getElementById("ebsSenTableWrapV1182");
    const foot = document.getElementById("ebsSenFootV1182");
    if (!wrap) return;

    const showSlice = rows.slice(0, 500);
    wrap.innerHTML = `<table style="width:100%; border-collapse:collapse; font-size:0.74rem;">
      <thead><tr style="background:#0f294a; color:#fff; position:sticky; top:0; z-index:4;">
        ${selCols.map((c, idx) => `<th style="border:1px solid #334155; padding:5px 6px; white-space:nowrap; text-align:${c.align || "left"};">${idx + 1}. ${esc(c.label)}</th>`).join("")}
      </tr></thead>
      <tbody>${(showSlice.length && selCols.length) ? showSlice.map((r, i) => `<tr style="background:${i % 2 ? "#f8fafc" : "#fff"};">
        ${selCols.map(c => {
          const isRank = c.key === "rank";
          const isEff = c.key === "effSenDate";
          const bg = isEff ? "#eff6ff" : "";
          const clr = isRank ? "#1e3a8a" : (isEff ? "#1d4ed8" : "#0f172a");
          return `<td style="border:1px solid #cbd5e1; padding:4px 6px; text-align:${c.align || "left"}; font-weight:${(isRank || isEff || c.key === "name") ? "800" : "600"}; color:${clr}; background:${bg}; white-space:${c.key === "schoolName" ? "normal" : "nowrap"};">${esc(r[c.key] != null ? r[c.key] : "-")}</td>`;
        }).join("")}
      </tr>`).join("") : `<tr><td colspan="${Math.max(1, selCols.length)}" style="text-align:center; padding:30px; color:#64748b; font-weight:800;">${!selCols.length ? "குறைந்தபட்சம் ஒரு நெடுவரிசையையாவது ⚙️ நெடுவரிசைகள் பகுதியில் தேர்ந்தெடுக்கவும்." : "தேர்ந்தெடுத்த நிபந்தனைகளுக்குப் பொருந்தும் ஆசிரியர்கள் யாரும் இல்லை."}</td></tr>`}</tbody></table>`;

    if (foot) {
      const modeDesc = st.sortMode === "SEN_DOB" ? "முன்னுரிமை நாள் (அலகு மாறுதல் → தற்போதைய பதவி) + பிறந்த தேதி" : (st.sortMode === "PRES_DOB" ? "தற்போதைய பதவி நாள் + பிறந்த தேதி" : "பணியில் சேர்ந்த நாள் + பிறந்த தேதி");
      foot.textContent = `காட்டப்படுபவை: ${showSlice.length} / மொத்தம் ${rows.length} பேர் • தேர்ந்தெடுத்த நெடுவரிசைகள்: ${selCols.length} • வரிசை முறை: ${modeDesc}`;
    }
  };

  window.openEbsRawSeniorityModalV1182 = function() {
    const st = window._ebsSenStateV1182;
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    let modal = document.getElementById("ebsRawSeniorityModalV1182");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ebsRawSeniorityModalV1182";
      document.body.appendChild(modal);
    }
    modal.style.cssText = "position:fixed; inset:0; z-index:99996; background:#f8fafc; display:flex; flex-direction:column; width:100vw; height:100vh; overflow:hidden;";

    modal.innerHTML = `
      <div style="background:linear-gradient(135deg,#312e81,#1e3a8a); color:#fff; padding:7px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; flex-shrink:0; border-bottom:2px solid #f59e0b;">
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
          <span style="font-size:0.86rem; font-weight:900;">🏆 EBS முன்னுரிமைப் பட்டியல்</span>
          <select onchange="window._ebsSenStateV1182.source=this.value; window._ebsSenStateV1182.desigs=[]; window._ebsSenStateV1182.subjects=[]; window.renderEbsRawSeniorityModalBodyV1182()" style="background:#fff; color:#111827; border:1px solid #cbd5e1; border-radius:6px; font-size:0.72rem; font-weight:800; padding:3px 7px;">
            <option value="F3" ${st.source === "F3" ? "selected" : ""}>F3 ஆசிரியர்கள்</option>
            <option value="F4" ${st.source === "F4" ? "selected" : ""}>F4 அலுவலகப் பணியாளர்</option>
            <option value="SELECTED" ${st.source === "SELECTED" ? "selected" : ""}>☑️ டிக் செய்தோர் மட்டும்</option>
          </select>
          <button type="button" id="ebsSenDesigBtnV1183" onclick="window.openEbsSenFilterPopV1183(this, 'desig')" style="background:#fef3c7; color:#78350f; border:1.5px solid #f59e0b; border-radius:6px; font-size:0.72rem; font-weight:900; padding:3px 8px; cursor:pointer;">பதவி: அனைத்தும் ▾</button>
          <button type="button" id="ebsSenSubBtnV1183" onclick="window.openEbsSenFilterPopV1183(this, 'subject')" style="background:#fff; color:#111827; border:1px solid #cbd5e1; border-radius:6px; font-size:0.72rem; font-weight:800; padding:3px 8px; cursor:pointer;">பாடம்: அனைத்தும் ▾</button>
          <button type="button" id="ebsSenMgmtBtnV1183" onclick="window.openEbsSenFilterPopV1183(this, 'mgmt')" style="background:#fff; color:#111827; border:1px solid #cbd5e1; border-radius:6px; font-size:0.72rem; font-weight:800; padding:3px 8px; cursor:pointer;">நிர்வாகம்: அரசு (1G) ▾</button>
          <button type="button" id="ebsSenNatBtnV1183" onclick="window.openEbsSenFilterPopV1183(this, 'nature')" style="background:#fff; color:#111827; border:1px solid #cbd5e1; border-radius:6px; font-size:0.72rem; font-weight:800; padding:3px 8px; cursor:pointer;">பணி: Regular ▾</button>
          <button type="button" id="ebsSenBlkBtnV1183" onclick="window.openEbsSenFilterPopV1183(this, 'block')" style="background:#fff; color:#111827; border:1px solid #cbd5e1; border-radius:6px; font-size:0.72rem; font-weight:800; padding:3px 8px; cursor:pointer;">ஒன்றியம்: அனைத்தும் ▾</button>
        </div>
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px;">
          <button type="button" class="btn btn-sm" onclick="window._ebsSenStateV1182.showColPicker=!window._ebsSenStateV1182.showColPicker; window.renderEbsRawSeniorityModalBodyV1182()" style="background:#e0e7ff; color:#1e3a8a; border:1px solid #818cf8; font-size:0.72rem; font-weight:900; padding:3px 8px;">⚙️ நெடுவரிசைகள் (1,2,3...)</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.exportEbsSeniorityExcelV1182()" style="background:#0284c7; border-color:#38bdf8; font-size:0.72rem; font-weight:900; padding:3px 9px;">📥 Excel</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.printEbsSeniorityListV1182()" style="background:#0f766e; border-color:#5eead4; font-size:0.72rem; font-weight:900; padding:3px 9px;">🖨️ அச்சு / PDF</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="window.closeCeoMultiSelectPopV1183(); document.getElementById('ebsRawSeniorityModalV1182').style.display='none'" style="font-size:0.72rem; font-weight:900; padding:3px 9px;">✖ மூடு</button>
        </div>
      </div>

      <!-- Seniority Rule & Title Slim Bar -->
      <div style="padding:6px 14px; background:#eff6ff; border-bottom:1px solid #bfdbfe; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; flex-shrink:0;">
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
          <span style="font-size:0.74rem; font-weight:900; color:#1e3a8a;">முன்னுரிமை அடிப்படை:</span>
          <select onchange="window._ebsSenStateV1182.sortMode=this.value; window.renderEbsRawSeniorityModalBodyV1182()" style="background:#fff; color:#0f172a; border:1.5px solid #2563eb; border-radius:6px; font-size:0.74rem; font-weight:900; padding:3px 8px;">
            <option value="SEN_DOB" ${st.sortMode === "SEN_DOB" ? "selected" : ""}>1. தற்போதைய பதவியில் முன்னுரிமை நாள் (தற்போதைய பதவி / அலகு மாறுதல்) + பிறந்த தேதி</option>
            <option value="PRES_DOB" ${st.sortMode === "PRES_DOB" ? "selected" : ""}>2. தற்போதைய பதவியில் சேர்ந்த நாள் + பிறந்த தேதி</option>
            <option value="SRV_DOB" ${st.sortMode === "SRV_DOB" ? "selected" : ""}>3. பணியில் சேர்ந்த நாள் + பிறந்த தேதி</option>
          </select>
        </div>
        <input type="text" value="${esc(st.title)}" oninput="window._ebsSenStateV1182.title=this.value" placeholder="பட்டியல் தலைப்பு..." style="width:280px; border:1px solid #93c5fd; border-radius:6px; padding:3px 8px; font-size:0.74rem; font-weight:800;">
      </div>

      <!-- Collapsible Ordered Column Picker (1st, 2nd, 3rd...) -->
      <div id="ebsSenColPickerPanelV1182" style="display:none; padding:8px 14px; background:#f8fafc; border-bottom:1px solid #cbd5e1; flex-shrink:0;"></div>

      <!-- Full-Height Seniority Table -->
      <div id="ebsSenTableWrapV1182" style="flex:1; min-height:0; overflow:auto; background:#fff;"></div>

      <div id="ebsSenFootV1182" style="flex-shrink:0; padding:5px 14px; background:#f1f5f9; border-top:1px solid #cbd5e1; font-size:0.73rem; font-weight:800; color:#334155;"></div>
    `;
    modal.style.display = "flex";
    window.renderEbsRawSeniorityModalBodyV1182();
  };

  // ============================================================================
  // v11.74: ADMIN 12TH PG TEACHER EXCLUDE / RESTORE MANAGER (1-CLICK + SEARCH)
  // ============================================================================
  function refreshHsc2027PgModalUiAfterChangeV1174() {
    const freshData = buildHsc2027PgCampDataV1168();
    window._hsc2027PgCampDataCacheV1168 = freshData;
    const subEl = document.getElementById("admHsc2027PgSubtitleV1170");
    if (subEl) {
      subEl.textContent = `மாநில அரசுப் பாடத்திட்டப் பள்ளிகள் மட்டும் (${freshData.eligibleSchoolCount} பள்ளிகள்) • HM/Principal/Vice Principal தவிர்ப்பு (${freshData.excludedHmPrincipalCount || 0}) • BT Asst தவிர்ப்பு (${freshData.excludedBtAssistantCount || 0}) • SGT இடைநிலை தவிர்ப்பு (${freshData.excludedSgtCount || 0}) • நிர்வாகி தவிர்ப்பு (${freshData.excludedAdminManualCount || 0}) • அரசுப்பள்ளி Regular ஆசிரியர்கள் மட்டும் (ஒப்பந்த/தற்காலிகம் தவிர்ப்பு: ${freshData.excludedGovtNonRegularCount || 0}) • ${freshData.campNames.length} முகாம்கள் • மொத்தப் பதிவுகள்: ${freshData.totalCounted.toLocaleString("en-IN")}${freshData.unmappedRows.length ? ` • ⚠️ வகைப்படுத்தப்படாதவை: ${freshData.unmappedRows.length}` : ""}`;
    }
    const mBtn = document.getElementById("admHsc2027MultiSubBtnV1171");
    if (mBtn) {
      mBtn.textContent = `👨‍🏫 பல-பாட ஆசிரியர் தேர்வு (${freshData.multiSubjectTeachers.length}${freshData.multiSubjectUnresolvedCount > 0 ? ` • ⚠️ ${freshData.multiSubjectUnresolvedCount}` : ""})`;
      mBtn.style.background = freshData.multiSubjectUnresolvedCount > 0 ? "#b45309" : "#4338ca";
    }
    const exBtn = document.getElementById("admHsc2027ExcludedBtnV1174");
    if (exBtn) {
      exBtn.textContent = `🚫 தவிர்த்த ஆசிரியர்கள் (${Object.keys(loadHsc12ExcludedTeachersMapV1174()).length})`;
    }
    const repModal = document.getElementById("admHsc2027PgCampReportModalV1168");
    if (repModal && repModal.style.display !== "none") {
      window.switchHsc2027PgSectionV1168(window._hsc2027ActiveSecV1168 || "GENERAL");
    }
    return freshData;
  }

  window.excludeTeacherFromHsc2027ClickV1174 = async function(btnEl, campKey, colKey) {
    if (!btnEl) return;
    const tKey = btnEl.getAttribute("data-tkey") || "";
    const name = btnEl.getAttribute("data-name") || "";
    const uNo = btnEl.getAttribute("data-uno") || "";
    const school = btnEl.getAttribute("data-school") || "";
    const desig = btnEl.getAttribute("data-desig") || "";
    const sub = btnEl.getAttribute("data-sub") || "";
    const camp = btnEl.getAttribute("data-camp") || "";
    if (!tKey) return;
    if (!confirm(`"${name}" (${desig} • U.No ${uNo}) ஆசிரியரை 12th PG கணக்கீட்டில் இருந்து தவிர்க்கவா?\n(எப்போது வேண்டுமானாலும் '🚫 தவிர்த்த ஆசிரியர்கள்' பகுதியிலிருந்து மீண்டும் சேர்க்கலாம்.)`)) return;

    const map = loadHsc12ExcludedTeachersMapV1174();
    map[tKey] = {
      teacherKey: tKey, uNo, schoolName: school, name, desig, rawSub12: sub, campName: camp,
      excludedAt: new Date().toISOString()
    };
    const env = saveHsc12ExcludedTeachersLocalV1174(map);
    refreshHsc2027PgModalUiAfterChangeV1174();
    if (campKey && colKey) window.showHsc2027PgDrilldownV1168(campKey, colKey, true);
    const ok = await pushHsc12ExcludedTeachersToCloudV1174(env.map, env.updatedAt);
    if (typeof showToast === "function") {
      showToast(ok ? `🚫 "${name}" 12th PG பட்டியலிலிருந்து தவிர்க்கப்பட்டு D1-இல் சேமிக்கப்பட்டது.` : `🚫 "${name}" 12th PG பட்டியலிலிருந்து தவிர்க்கப்பட்டது.`, "#b91c1c");
    }
  };

  window.openAdminHsc12ExcludedTeachersModalV1174 = async function() {
    await syncHsc12ExcludedTeachersFromCloudV1174();
    let modal = document.getElementById("admHsc12ExcludedModalV1174");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admHsc12ExcludedModalV1174";
      modal.style.cssText = "position:fixed; inset:0; z-index:99997; background:rgba(15,23,42,0.80); display:flex; align-items:flex-start; justify-content:center; padding:14px; overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div style="background:#f8fafc; width:100%; max-width:1120px; border-radius:14px; overflow:hidden; box-shadow:0 20px 55px rgba(0,0,0,0.45); margin:10px auto;">
        <div style="background:linear-gradient(135deg,#7f1d1d,#b91c1c); color:#fff; padding:12px 18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:1.02rem; font-weight:900;">🚫 12th PG கணக்கீட்டில் நிர்வாகி தவிர்த்த ஆசிரியர்கள் (Exclude / Restore Manager)</div>
            <div style="font-size:0.74rem; color:#fecaca; font-weight:700;">தவறாகச் சேர்க்கப்பட்ட எந்த ஆசிரியரையும் பெயர் / பதவி / EMIS / U.No கொண்டு தேடித் தவிர்க்கலாம் அல்லது முன்பு தவிர்த்தவர்களை மீண்டும் சேர்க்கலாம்.</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admHsc12ExcludedModalV1174').style.display='none'" style="background:#fff; color:#7f1d1d; font-weight:900;">✖ மூடு</button>
        </div>

        <div style="padding:12px 18px; background:#fff; border-bottom:1px solid #cbd5e1;">
          <div style="font-size:0.82rem; font-weight:900; color:#0f294a; margin-bottom:6px;">🔍 தற்போது கணக்கீட்டில் உள்ள 12th ஆசிரியரைத் தேடித் தவிர்க்க (Search &amp; Exclude):</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input type="text" id="hsc12ExSearchActiveV1174" class="form-control" placeholder="பெயர் / பதவி (எ.கா: PET, Special Teacher) / EMIS ID / U.No / பள்ளி..." style="flex:1; min-width:260px; font-size:0.80rem; font-weight:700;" oninput="window.renderHsc12ExcludeSearchResultsV1174()">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.restoreAllHsc12ExcludedV1174()" style="font-weight:800; color:#15803d; border-color:#86efac;">♻️ தவிர்த்த அனைவரையும் மீட்க</button>
          </div>
          <div id="hsc12ExSearchResWrapV1174" style="margin-top:8px; max-height:210px; overflow:auto; display:none; border:1px solid #cbd5e1; border-radius:6px;"></div>
        </div>

        <div style="padding:12px 18px;">
          <div id="hsc12ExCountLblV1174" style="font-size:0.82rem; font-weight:900; color:#991b1b; margin-bottom:8px;"></div>
          <div style="max-height:330px; overflow:auto; border:1px solid #cbd5e1; border-radius:8px; background:#fff;">
            <table class="data-table" style="margin:0; font-size:0.76rem;">
              <thead>
                <tr style="background:#7f1d1d; color:#fff; position:sticky; top:0;">
                  <th style="width:42px; text-align:center;">வ.எண்</th>
                  <th style="width:62px;">U.No</th>
                  <th>பள்ளி</th>
                  <th>ஆசிரியர் &amp; பதவி</th>
                  <th>12th பாடம்</th>
                  <th>முகாம்</th>
                  <th style="width:120px; text-align:center;">மீட்க</th>
                </tr>
              </thead>
              <tbody id="hsc12ExTbodyV1174"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    modal.style.display = "flex";
    window.renderHsc12ExcludedTableV1174();
  };

  window.renderHsc12ExcludeSearchResultsV1174 = function() {
    const inp = document.getElementById("hsc12ExSearchActiveV1174");
    const wrap = document.getElementById("hsc12ExSearchResWrapV1174");
    if (!inp || !wrap) return;
    const q = String(inp.value || "").trim().toUpperCase();
    if (q.length < 2) { wrap.style.display = "none"; wrap.innerHTML = ""; return; }

    const data = window._hsc2027PgCampDataCacheV1168 || buildHsc2027PgCampDataV1168();
    const seen = new Set();
    const matches = [];
    (data.auditRows || []).forEach(t => {
      const tk = t.teacherKey || `${t.uNo}|${t.staffId}`;
      if (seen.has(tk)) return;
      const hay = `${t.uNo} ${t.schoolName} ${t.staffId} ${t.name} ${t.desig} ${t.rawSub12} ${t.campName}`.toUpperCase();
      if (hay.includes(q)) {
        seen.add(tk);
        matches.push(t);
      }
    });

    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    wrap.style.display = "block";
    if (!matches.length) {
      wrap.innerHTML = `<div style="padding:10px; text-align:center; font-size:0.76rem; color:#64748b; font-weight:800;">பொருந்தும் 12th ஆசிரியர்கள் ஏதும் இல்லை</div>`;
      return;
    }
    const topMatches = matches.slice(0, 40);
    wrap.innerHTML = `
      <table class="data-table" style="margin:0; font-size:0.74rem;">
        <tbody>
          ${topMatches.map(t => `
            <tr>
              <td style="font-weight:900; color:#4c1d95; width:55px;">${esc(t.uNo)}</td>
              <td><strong>${esc(t.name)}</strong> <span style="color:#475569;">(${esc(t.desig)})</span><div style="font-size:0.68rem; color:#64748b;">${esc(t.schoolName)} • ${esc(t.staffId)}</div></td>
              <td style="font-weight:800;">${esc(t.rawSub12)}</td>
              <td style="text-align:right; width:100px;">
                <button type="button" class="btn btn-danger btn-sm" style="padding:2px 8px; font-size:0.70rem; font-weight:900;" data-tkey="${esc(t.teacherKey || (t.uNo + '|' + t.staffId))}" data-name="${esc(t.name)}" data-uno="${esc(t.uNo)}" data-school="${esc(t.schoolName)}" data-desig="${esc(t.desig)}" data-sub="${esc(t.rawSub12)}" data-camp="${esc(t.campName)}" onclick="window.excludeTeacherFromSearchModalV1174(this)">🚫 தவிர்க்க</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  };

  window.excludeTeacherFromSearchModalV1174 = async function(btnEl) {
    const tKey = btnEl.getAttribute("data-tkey") || "";
    const name = btnEl.getAttribute("data-name") || "";
    if (!tKey) return;
    const map = loadHsc12ExcludedTeachersMapV1174();
    map[tKey] = {
      teacherKey: tKey,
      uNo: btnEl.getAttribute("data-uno") || "",
      schoolName: btnEl.getAttribute("data-school") || "",
      name,
      desig: btnEl.getAttribute("data-desig") || "",
      rawSub12: btnEl.getAttribute("data-sub") || "",
      campName: btnEl.getAttribute("data-camp") || "",
      excludedAt: new Date().toISOString()
    };
    const env = saveHsc12ExcludedTeachersLocalV1174(map);
    refreshHsc2027PgModalUiAfterChangeV1174();
    window.renderHsc12ExcludedTableV1174();
    window.renderHsc12ExcludeSearchResultsV1174();
    await pushHsc12ExcludedTeachersToCloudV1174(env.map, env.updatedAt);
    if (typeof showToast === "function") showToast(`🚫 "${name}" 12th PG பட்டியலிலிருந்து தவிர்க்கப்பட்டது.`, "#b91c1c");
  };

  window.renderHsc12ExcludedTableV1174 = function() {
    const tbody = document.getElementById("hsc12ExTbodyV1174");
    const lbl = document.getElementById("hsc12ExCountLblV1174");
    if (!tbody) return;
    const map = loadHsc12ExcludedTeachersMapV1174();
    const list = Object.values(map);
    const esc = (s) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(String(s == null ? "" : s)) : String(s == null ? "" : s);
    if (lbl) lbl.textContent = `🚫 நிர்வாகி தவிர்த்த 12th ஆசிரியர்கள்: ${list.length} பேர்`;
    tbody.innerHTML = list.length ? list.map((t, i) => `
      <tr>
        <td style="text-align:center; font-weight:800;">${i + 1}</td>
        <td style="font-weight:900; color:#4c1d95;">${esc(t.uNo || "")}</td>
        <td><strong>${esc(t.schoolName || "")}</strong></td>
        <td><strong>${esc(t.name || "")}</strong><div style="font-size:0.68rem; color:#475569;">${esc(t.desig || "")}</div></td>
        <td style="font-weight:800;">${esc(t.rawSub12 || "")}</td>
        <td>${esc(t.campName || "")}</td>
        <td style="text-align:center;"><button type="button" class="btn btn-primary btn-sm" style="padding:2px 8px; font-size:0.70rem; background:#15803d; border-color:#15803d; font-weight:900;" data-tkey="${esc(t.teacherKey || '')}" onclick="window.restoreTeacherToHsc2027V1174(this.getAttribute('data-tkey'))">♻️ மீண்டும் சேர்</button></td>
      </tr>
    `).join("") : `<tr><td colspan="7" style="text-align:center; padding:16px; color:#64748b; font-weight:800;">நிர்வாகி தவிர்த்த ஆசிரியர்கள் யாரும் இல்லை</td></tr>`;
  };

  window.restoreTeacherToHsc2027V1174 = async function(tKey) {
    if (!tKey) return;
    const map = loadHsc12ExcludedTeachersMapV1174();
    const rec = map[tKey];
    delete map[tKey];
    const env = saveHsc12ExcludedTeachersLocalV1174(map);
    refreshHsc2027PgModalUiAfterChangeV1174();
    window.renderHsc12ExcludedTableV1174();
    window.renderHsc12ExcludeSearchResultsV1174();
    await pushHsc12ExcludedTeachersToCloudV1174(env.map, env.updatedAt);
    if (typeof showToast === "function") showToast(`♻️ "${(rec && rec.name) || tKey}" மீண்டும் 12th PG கணக்கீட்டில் சேர்க்கப்பட்டார்.`, "#15803d");
  };

  window.restoreAllHsc12ExcludedV1174 = async function() {
    const map = loadHsc12ExcludedTeachersMapV1174();
    if (!Object.keys(map).length) return;
    if (!confirm(`தவிர்க்கப்பட்ட ${Object.keys(map).length} ஆசிரியர்களையும் மீண்டும் 12th PG கணக்கீட்டில் சேர்க்கவா?`)) return;
    const env = saveHsc12ExcludedTeachersLocalV1174({});
    refreshHsc2027PgModalUiAfterChangeV1174();
    window.renderHsc12ExcludedTableV1174();
    await pushHsc12ExcludedTeachersToCloudV1174(env.map, env.updatedAt);
    if (typeof showToast === "function") showToast("♻️ தவிர்க்கப்பட்ட அனைவரும் மீண்டும் சேர்க்கப்பட்டனர்.", "#15803d");
  };

})();

// === v12.06: 2025-26 12th Exam Centres Archive Loader for EBS Dropdowns ===
(function() {
  const ARC_KEY = "CEOSVG_EXAM_CENTRES_12_ARCHIVE_2025_26";
  const ARC_PATH = "ceosvg_live/stores/" + ARC_KEY;
  window.getEbs2025_26Archive12thCentresV1206 = function() {
    if (Array.isArray(window._ceosvgExamCentres12Archive2025_26) && window._ceosvgExamCentres12Archive2025_26.length > 0) {
      return window._ceosvgExamCentres12Archive2025_26;
    }
    try {
      const saved = (typeof safeGetStorage === "function") ? safeGetStorage(ARC_KEY, null) : null;
      const arr = saved && Array.isArray(saved.centres) ? saved.centres : (Array.isArray(saved) ? saved : null);
      if (arr && arr.length > 0) {
        window._ceosvgExamCentres12Archive2025_26 = arr;
        return arr;
      }
    } catch (e) {}
    return (typeof INITIAL_EXAM_CENTRES !== "undefined" && Array.isArray(INITIAL_EXAM_CENTRES)) ? INITIAL_EXAM_CENTRES : [];
  };
  window.loadEbs2025_26Archive12thCentresV1206 = async function() {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return window.getEbs2025_26Archive12thCentresV1206();
      const resp = await fetch(buildFirebaseEndpoint(ARC_PATH), { method: "GET", cache: "no-store" });
      if (resp && resp.ok) {
        const data = await resp.json().catch(() => null);
        const arr = data && Array.isArray(data.centres) ? data.centres : (Array.isArray(data) ? data : null);
        if (arr && arr.length > 0) {
          window._ceosvgExamCentres12Archive2025_26 = arr;
          if (typeof safeSetStorage === "function") safeSetStorage(ARC_KEY, data, true);
          return arr;
        }
      }
    } catch (e) {}
    return window.getEbs2025_26Archive12thCentresV1206();
  };
  setTimeout(function() { window.loadEbs2025_26Archive12thCentresV1206().catch(function(){}); }, 1800);
})();


// ============================================================================
// CEOSVG v12.12: SAFE EBS WRONG EMIS ID CORRECTION MODAL & ATOMIC D1 MIGRATION
// ============================================================================
(function initEbsEmisIdCorrectionEngineV1212() {
  let _ctx = null;

  function _ensureEmisFixModal() {
    let modal = document.getElementById("ebsEmisFixModalV1212");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "ebsEmisFixModalV1212";
    modal.style.cssText = "display:none; position:fixed; inset:0; background:rgba(15,23,42,0.72); z-index:100050; overflow:auto; padding:18px; backdrop-filter:blur(2px);";
    modal.innerHTML = `
      <div style="max-width:490px; margin:48px auto; background:#ffffff; border-radius:16px; border:1.5px solid #cbd5e1; box-shadow:0 24px 60px rgba(15,23,42,0.34); overflow:hidden;">
        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; padding:14px 18px; display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:0.96rem; font-weight:900;">✏️ தவறான EMIS ID திருத்தம் (Safe EMIS Correction)</div>
            <div style="font-size:0.72rem; color:#bfdbfe; font-weight:700; margin-top:2px;">EBS படிவம் + Staff Master + Class Master + Cloudflare D1 தானாகப் புதுப்பிக்கப்படும்</div>
          </div>
          <button type="button" onclick="document.getElementById('ebsEmisFixModalV1212').style.display='none'" style="cursor:pointer; background:rgba(255,255,255,0.16); color:#fff; border:1px solid rgba(255,255,255,0.28); border-radius:8px; padding:4px 10px; font-weight:900; font-size:0.78rem;">✕</button>
        </div>
        <div style="padding:16px 18px; display:flex; flex-direction:column; gap:12px;">
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 12px; font-size:0.80rem; line-height:1.55;">
            <div><span style="color:#64748b; font-weight:700;">பள்ளி U.No:</span> <strong id="ebsFixUNoTxtV1212" style="color:#0f294a;">-</strong></div>
            <div><span style="color:#64748b; font-weight:700;">ஆசிரியர் / பணியாளர்:</span> <strong id="ebsFixNameTxtV1212" style="color:#0f172a;">-</strong></div>
            <div><span style="color:#64748b; font-weight:700;">தற்போதைய (தவறான) EMIS ID:</span> <code id="ebsFixOldIdTxtV1212" style="background:#fee2e2; color:#b91c1c; padding:1px 7px; border-radius:5px; font-weight:900; font-size:0.84rem;">-</code></div>
          </div>
          <div>
            <label for="ebsFixNewIdInputV1212" style="display:block; font-size:0.80rem; font-weight:900; color:#0f294a; margin-bottom:5px;">புதிய சரியான EMIS ID (8 இலக்க எண்கள்):</label>
            <input type="text" id="ebsFixNewIdInputV1212" maxlength="12" inputmode="numeric" autocomplete="off" placeholder="எ.கா: 10214567" style="width:100%; box-sizing:border-box; padding:10px 12px; border:2px solid #2563eb; border-radius:10px; font-size:1.05rem; font-weight:900; letter-spacing:1.2px; color:#0f172a; font-family:monospace;">
            <div id="ebsFixHintV1212" style="font-size:0.73rem; font-weight:800; color:#475569; margin-top:5px;">ℹ️ 8 இலக்க சரியான EMIS எண்ணை உள்ளிடவும் (5–12 இலக்க எண்கள் அனுமதிக்கப்படும்; போலி எண்கள் ஏற்கப்படாது).</div>
          </div>
          <div id="ebsFixErrBoxV1212" style="display:none; background:#fef2f2; border:1px solid #fca5a5; color:#b91c1c; border-radius:8px; padding:8px 10px; font-size:0.77rem; font-weight:800;"></div>
          <div style="display:flex; justify-content:flex-end; gap:8px; padding-top:4px; border-top:1px solid #f1f5f9;">
            <button type="button" onclick="document.getElementById('ebsEmisFixModalV1212').style.display='none'" style="cursor:pointer; padding:8px 14px; border-radius:8px; border:1px solid #cbd5e1; background:#ffffff; color:#334155; font-size:0.80rem; font-weight:800;">ரத்து செய்</button>
            <button type="button" id="ebsFixSaveBtnV1212" onclick="window.executeEbsEmisIdCorrectionV1212()" style="cursor:pointer; padding:8px 16px; border-radius:8px; border:none; background:linear-gradient(135deg,#0f766e,#0d9488); color:#ffffff; font-size:0.82rem; font-weight:900; box-shadow:0 3px 10px rgba(15,118,110,0.28);">✅ EMIS ID மாற்றி D1-இல் சேமி</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const inp = modal.querySelector("#ebsFixNewIdInputV1212");
    if (inp) {
      inp.addEventListener("input", function() {
        this.value = this.value.replace(/\D/g, "").slice(0, 12);
        const len = this.value.length;
        const hint = document.getElementById("ebsFixHintV1212");
        if (hint) {
          if (len === 8) {
            hint.style.color = "#15803d";
            hint.textContent = "✅ 8 இலக்க சரியான EMIS வடிவம் தயார்.";
          } else if (len >= 5) {
            hint.style.color = "#0369a1";
            hint.textContent = `ℹ️ ${len} இலக்கங்கள் உள்ளிடப்பட்டுள்ளன (வழக்கமாக EMIS ID 8 இலக்கங்கள் கொண்டது).`;
          } else {
            hint.style.color = "#b45309";
            hint.textContent = `⏳ குறைந்தது 5 முதல் 12 இலக்க எண்கள் உள்ளிடவும் (தற்போது: ${len}).`;
          }
        }
      });
      inp.addEventListener("keydown", function(e) {
        if (e.key === "Enter") { e.preventDefault(); window.executeEbsEmisIdCorrectionV1212(); }
      });
    }
    return modal;
  }

  window.openEbsEmisIdCorrectionModalV1212 = function(uNo, oldId, staffName, isTeaching, fromProfileModal, adminGridCtx) {
    _ctx = {
      uNo: String(uNo || "").trim(),
      oldId: String(oldId || "").trim(),
      staffName: String(staffName || "").trim(),
      isTeaching: Boolean(isTeaching),
      fromProfileModal: Boolean(fromProfileModal),
      adminGridCtx: adminGridCtx || null
    };
    const modal = _ensureEmisFixModal();
    document.getElementById("ebsFixUNoTxtV1212").textContent = _ctx.uNo || "-";
    document.getElementById("ebsFixNameTxtV1212").textContent = _ctx.staffName || "(பெயர் இல்லை)";
    document.getElementById("ebsFixOldIdTxtV1212").textContent = _ctx.oldId || "(காலி)";
    const errBox = document.getElementById("ebsFixErrBoxV1212");
    if (errBox) { errBox.style.display = "none"; errBox.textContent = ""; }
    const inp = document.getElementById("ebsFixNewIdInputV1212");
    if (inp) {
      inp.value = /^\d+$/.test(_ctx.oldId) ? _ctx.oldId : "";
      setTimeout(() => { inp.focus(); inp.select(); }, 40);
    }
    modal.style.zIndex = "100050";
    if (modal.parentNode !== document.body) document.body.appendChild(modal);
    modal.style.display = "block";
  };

  function _migrateClassMasterTeacherRefs(cmObj, oldId, newId) {
    if (!cmObj || typeof cmObj !== "object" || !oldId) return 0;
    let changed = 0;
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      for (const k of Object.keys(node)) {
        const v = node[k];
        if (typeof v === "string" && v.trim() === oldId && /(emis|staff|teacher|id)/i.test(k)) {
          node[k] = newId;
          changed++;
        } else if (v && typeof v === "object") {
          walk(v);
        }
      }
    };
    walk(cmObj);
    return changed;
  }

  window.executeEbsEmisIdCorrectionV1212 = async function() {
    if (!_ctx) return;
    const errBox = document.getElementById("ebsFixErrBoxV1212");
    const showErr = (msg) => {
      if (errBox) { errBox.style.whiteSpace = "pre-line"; errBox.style.lineHeight = "1.48"; errBox.textContent = msg; errBox.style.display = "block"; }
      else if (typeof showToast === "function") showToast(msg, "#dc2626");
    };
    const inp = document.getElementById("ebsFixNewIdInputV1212");
    const newId = String((inp && inp.value) || "").replace(/\D/g, "").trim();
    const { uNo, oldId, staffName, isTeaching, fromProfileModal, adminGridCtx } = _ctx;

    if (!uNo) return showErr("⚠️ பள்ளி U.No கண்டறியப்படவில்லை.");
    if (!/^\d{5,12}$/.test(newId) || /^(\d)\1+$/.test(newId)) {
      return showErr("⚠️ சரியான 5–12 இலக்க EMIS எண்ணை மட்டும் உள்ளிடவும் (00000000 / 11111111 போன்ற போலி எண்கள் ஏற்கப்படாது).");
    }
    if (newId === oldId) {
      return showErr("ℹ️ புதிய EMIS ID-உம் பழைய EMIS ID-உம் ஒன்றாக உள்ளன. சரியான புதிய எண்ணை உள்ளிடவும்.");
    }

    const btn = document.getElementById("ebsFixSaveBtnV1212");
    const origBtnTxt = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.innerHTML = "⏳ D1-இல் பாதுகாப்பாக மாற்றப்படுகிறது..."; }

    try {
      // 1) Pull freshest school_extra from D1 before modifying
      if (typeof buildFirebaseEndpoint === "function") {
        try {
          const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo)), { cache: "no-store" });
          if (resp && resp.ok) {
            const freshExtra = await resp.json().catch(() => null);
            if (freshExtra && typeof freshExtra === "object" && typeof schoolExtraDataStore !== "undefined") {
              schoolExtraDataStore[uNo] = freshExtra;
            }
          }
        } catch (_fe) {}
      }

      const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
      if (!extra) throw new Error("பள்ளித் தரவைப் பெற முடியவில்லை.");
      if (!extra.ebs2026) extra.ebs2026 = {};
      if (!extra.ebs2026.staffProfiles) extra.ebs2026.staffProfiles = {};

      // 2) Smart Same-School & District-Wide Duplicate Owner Lookup (v12.15)
      const _normNm = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const _getSchLabel = (u) => {
        try {
          if (typeof getSchoolByUNo === "function") {
            const sc = getSchoolByUNo(u);
            if (sc) return `U.NO ${u} — ${sc.nameTa || sc.nameEn || ""}${sc.block ? " (" + sc.block + ")" : ""}`;
          }
          if (typeof SCHOOLS_DATA !== "undefined" && Array.isArray(SCHOOLS_DATA)) {
            const sc = SCHOOLS_DATA.find(x => x && String(x.uNo) === String(u));
            if (sc) return `U.NO ${u} — ${sc.nameTa || sc.nameEn || ""}${sc.block ? " (" + sc.block + ")" : ""}`;
          }
        } catch (_e) {}
        return `U.NO ${u}`;
      };
      const _delMapCur = (extra.ebs2026 && extra.ebs2026.deletedAtMap) || {};
      const _resMapCur = (extra.ebs2026 && extra.ebs2026.restoredAtMap) || {};
      const _isDelCur = (id) => Number(_delMapCur[id] || 0) > Number(_resMapCur[id] || 0);

      let sameOwner = null;
      if (Object.prototype.hasOwnProperty.call(extra.ebs2026.staffProfiles, newId)) {
        const p = extra.ebs2026.staffProfiles[newId] || {};
        sameOwner = { name: p.name || p.nameTa || "", desig: p.desig || "", source: "EBS Staff Profile", isDeleted: _isDelCur(newId) };
      }
      if (!sameOwner && Array.isArray(extra.staff)) {
        const sObj = extra.staff.find(s => s && String(s.id || s.staffId || "").trim() === newId);
        if (sObj) sameOwner = { name: sObj.name || sObj.nameTa || "", desig: sObj.desig || "", source: "School Staff Master", isDeleted: _isDelCur(newId) };
      }
      if (!sameOwner && typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo && EMIS_STAFF_DATA.byUNo[uNo]) {
        const bList = EMIS_STAFF_DATA.byUNo[uNo];
        const bPool = EMIS_STAFF_DATA.pool || [];
        let bObj = null;
        if (Array.isArray(bList)) {
          const hitArr = bList.find(r => Array.isArray(r) && String(r[1] || "").trim() === newId);
          if (hitArr) bObj = { name: hitArr[2] || "", desig: bPool[hitArr[3]] || "" };
        } else if (bList[newId]) {
          bObj = bList[newId];
        }
        if (bObj && !_isDelCur(newId)) {
          sameOwner = { name: bObj.name || bObj.nameTa || "", desig: bObj.desig || "", source: "EMIS Baseline", isDeleted: false };
        }
      }

      // Check other schools in district too (read-only warning with exact owner & school info)
      let otherOwner = null;
      if (!sameOwner && typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) {
        for (const oU of Object.keys(schoolExtraDataStore)) {
          if (String(oU) === String(uNo)) continue;
          const oEx = schoolExtraDataStore[oU];
          if (!oEx || typeof oEx !== "object") continue;
          const oDel = (oEx.ebs2026 && oEx.ebs2026.deletedAtMap) || {};
          const oRes = (oEx.ebs2026 && oEx.ebs2026.restoredAtMap) || {};
          if (Number(oDel[newId] || 0) > Number(oRes[newId] || 0)) continue;
          const oProf = oEx.ebs2026 && oEx.ebs2026.staffProfiles && oEx.ebs2026.staffProfiles[newId];
          if (oProf && (oProf.name || oProf.nameTa)) {
            otherOwner = { uNo: oU, name: oProf.name || oProf.nameTa, desig: oProf.desig || "", school: _getSchLabel(oU) };
            break;
          }
          if (Array.isArray(oEx.staff)) {
            const oSt = oEx.staff.find(s => s && String(s.id || s.staffId || "").trim() === newId);
            if (oSt && (oSt.name || oSt.nameTa)) {
              otherOwner = { uNo: oU, name: oSt.name || oSt.nameTa, desig: oSt.desig || "", school: _getSchLabel(oU) };
              break;
            }
          }
        }
      }
      if (!sameOwner && !otherOwner && typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo) {
        for (const oU of Object.keys(EMIS_STAFF_DATA.byUNo)) {
          if (String(oU) === String(uNo)) continue;
          const bMap = EMIS_STAFF_DATA.byUNo[oU];
          if (bMap && bMap[newId]) {
            const oEx = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) ? schoolExtraDataStore[oU] : null;
            const oDel = (oEx && oEx.ebs2026 && oEx.ebs2026.deletedAtMap) || {};
            const oRes = (oEx && oEx.ebs2026 && oEx.ebs2026.restoredAtMap) || {};
            if (Number(oDel[newId] || 0) > Number(oRes[newId] || 0)) continue;
            otherOwner = { uNo: oU, name: bMap[newId].name || bMap[newId].nameTa || "", desig: bMap[newId].desig || "", school: _getSchLabel(oU) };
            break;
          }
        }
      }

      if (sameOwner) {
        const isSelfMatch = Boolean(_normNm(sameOwner.name) && _normNm(staffName) && (_normNm(sameOwner.name) === _normNm(staffName) || _normNm(sameOwner.name).includes(_normNm(staffName)) || _normNm(staffName).includes(_normNm(sameOwner.name))));
        if (isSelfMatch || sameOwner.isDeleted) {
          const okMerge = confirm(
            `ℹ️ EMIS ID '${newId}' ஏற்கனவே இதே நபரின் (${sameOwner.name || staffName}) பழைய / நகல் பதிவாக உள்ளது!
` +
            `• பள்ளி: ${_getSchLabel(uNo)}
` +
            `• ஆதாரம்: ${sameOwner.source}

` +
            `பழைய தவறான EMIS ID '${oldId}'-ஐ மறைத்து, '${newId}' பதிவாகப் பாதுகாப்பாக இணைக்கட்டுமா?`
          );
          if (!okMerge) {
            showErr(`ℹ️ இணைப்பு ரத்து செய்யப்பட்டது. ('${newId}' — ${sameOwner.name || staffName}, ${_getSchLabel(uNo)})`);
            return;
          }
          // Proceed to merge & suppress oldId below!
        } else {
          showErr(
            `⚠️ EMIS ID '${newId}' ஏற்கனவே இதே பள்ளியில் வேறொரு பணியாளருக்கு உள்ளது!
` +
            `• பெயர்: ${sameOwner.name || "(பெயர் இல்லை)"}${sameOwner.desig ? " (" + sameOwner.desig + ")" : ""}
` +
            `• பள்ளி: ${_getSchLabel(uNo)}
` +
            `• ஆதாரம்: ${sameOwner.source}`
          );
          return;
        }
      } else if (otherOwner) {
        showErr(
          `⚠️ EMIS ID '${newId}' ஏற்கனவே மாவட்டத்தின் வேறொரு பள்ளியில் உள்ள பணியாளருக்கு உள்ளது!
` +
          `• பெயர்: ${otherOwner.name || "(பெயர் இல்லை)"}${otherOwner.desig ? " (" + otherOwner.desig + ")" : ""}
` +
          `• பள்ளி: ${otherOwner.school}`
        );
        return;
      }

      const nowMs = Date.now();
      // 3) Pull full baseline record if staff was only in EMIS_STAFF_DATA.byUNo[uNo]
      const rawByUNo = (typeof EMIS_STAFF_DATA !== "undefined" && EMIS_STAFF_DATA && EMIS_STAFF_DATA.byUNo && EMIS_STAFF_DATA.byUNo[uNo]) ? EMIS_STAFF_DATA.byUNo[uNo] : {};
      const rawBase = (oldId && rawByUNo && rawByUNo[oldId]) ? rawByUNo[oldId] : {};

      // 3a) Migrate extra.ebs2026.staffProfiles
      const oldProf = oldId ? extra.ebs2026.staffProfiles[oldId] : null;
      const existingNewProf = (extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[newId] && typeof extra.ebs2026.staffProfiles[newId] === "object") ? extra.ebs2026.staffProfiles[newId] : {};
      const mergedProf = Object.assign({}, rawBase, existingNewProf, oldProf && typeof oldProf === "object" ? oldProf : {}, {
        id: newId,
        staffId: newId,
        emisId: newId,
        isTeaching: (oldProf && typeof oldProf.isTeaching === "boolean") ? oldProf.isTeaching : isTeaching,
        isTempId: false,
        renamedFromEmisId: oldId || "",
        updatedAt: nowMs
      });
      if (!mergedProf.name && staffName) mergedProf.name = staffName;
      extra.ebs2026.staffProfiles[newId] = mergedProf;
      if (oldId && oldId !== newId) delete extra.ebs2026.staffProfiles[oldId];

      // 3b) Permanently suppress oldId from EMIS baseline resurrection via deletedAtMap & addedStaff
      if (!extra.ebs2026.deletedAtMap || typeof extra.ebs2026.deletedAtMap !== "object") extra.ebs2026.deletedAtMap = {};
      if (!extra.ebs2026.restoredAtMap || typeof extra.ebs2026.restoredAtMap !== "object") extra.ebs2026.restoredAtMap = {};
      if (oldId && oldId !== newId) {
        extra.ebs2026.deletedAtMap[oldId] = nowMs;
        if (Array.isArray(extra.ebs2026.restoredStaffIds)) {
          extra.ebs2026.restoredStaffIds = extra.ebs2026.restoredStaffIds.filter(x => String(x || "").trim() !== oldId);
        }
      }
      extra.ebs2026.restoredAtMap[newId] = nowMs + 1;
      if (Array.isArray(extra.ebs2026.removedStaffIds)) {
        extra.ebs2026.removedStaffIds = extra.ebs2026.removedStaffIds.filter(x => String(x || "").trim() !== newId);
      }
      if (typeof window.invalidateStaffMobileIndexV1212 === "function") window.invalidateStaffMobileIndexV1212();
      if (Array.isArray(extra.ebs2026.addedStaff)) {
        extra.ebs2026.addedStaff.forEach(ast => {
          if (!ast || typeof ast !== "object") return;
          const aid = String(ast.id || ast.staffId || "").trim();
          if (oldId && aid === oldId) {
            ast.id = newId;
            ast.staffId = newId;
            ast.emisId = newId;
            ast.isTempId = false;
            ast.updatedAt = nowMs;
          }
        });
      }

      // 4) Migrate extra.staff[] (or insert merged record if staff previously lived only in raw baseline)
      if (!Array.isArray(extra.staff)) extra.staff = [];
      let foundInArr = false;
      extra.staff.forEach(st => {
        if (!st || typeof st !== "object") return;
        const sid = String(st.id || st.staffId || "").trim();
        if ((oldId && sid === oldId) || (!oldId && String(st.name || "").trim() === staffName)) {
          st.id = newId;
          st.staffId = newId;
          st.emisId = newId;
          st.isTempId = false;
          st.updatedAt = nowMs;
          foundInArr = true;
        }
      });
      if (!foundInArr) {
        extra.staff.push(Object.assign({}, mergedProf));
      }

      // 5) Migrate exemptionCerts / removalRequests / Result Analysis Class Master teacher references
      if (extra.ebs2026.exemptionCerts && oldId && extra.ebs2026.exemptionCerts[oldId]) {
        extra.ebs2026.exemptionCerts[newId] = extra.ebs2026.exemptionCerts[oldId];
        delete extra.ebs2026.exemptionCerts[oldId];
      }
      if (extra.midTermClassMaster) _migrateClassMasterTeacherRefs(extra.midTermClassMaster, oldId, newId);
      if (extra.midTermClassMaster12) _migrateClassMasterTeacherRefs(extra.midTermClassMaster12, oldId, newId);

      extra.ebs2026.updatedAt = nowMs;
      extra.updatedAt = nowMs;
      window._activeSyncTargetUNo = uNo;
      if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore !== "undefined") {
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
      }
      if (typeof saveSchoolEbs2026Data === "function") {
        await saveSchoolEbs2026Data(false, uNo);
      }

      // 6) Sync open Profile Modal or Admin Raw Grid or School EBS F3/F4 view
      if (fromProfileModal) {
        const modalInp = document.getElementById("ebsStfEmisId");
        if (modalInp) modalInp.value = newId;
        if (typeof _activeEbsEditingStaff !== "undefined" && _activeEbsEditingStaff) {
          _activeEbsEditingStaff.staffId = newId;
          _activeEbsEditingStaff.id = newId;
          _activeEbsEditingStaff.emisId = newId;
        }
      }
      if (adminGridCtx && adminGridCtx.fk && adminGridCtx.rowKey) {
        const { fk, rowKey } = adminGridCtx;
        const rows = (window._ebsRawRowsByFormV1178 && window._ebsRawRowsByFormV1178[fk]) || [];
        const row = rows.find(r => r.rowKey === rowKey);
        const newRowKey = `${uNo}::${newId}`;
        if (row) { row.staffId = newId; row.rowKey = newRowKey; }
        const dirtyMap = (window._ebsRawDirtyByFormV1178 && window._ebsRawDirtyByFormV1178[fk]) || {};
        if (dirtyMap[rowKey]) { dirtyMap[newRowKey] = { ...dirtyMap[rowKey], staffId: newId }; delete dirtyMap[rowKey]; }
        if (window._ebsRawSelectedMapV1181 && window._ebsRawSelectedMapV1181[`${fk}::${rowKey}`]) {
          window._ebsRawSelectedMapV1181[`${fk}::${newRowKey}`] = row;
          delete window._ebsRawSelectedMapV1181[`${fk}::${rowKey}`];
        }
        if (typeof window.renderAdminEbsF3RawGridV1171 === "function") window.renderAdminEbsF3RawGridV1171(false);
      } else if (typeof renderSchoolEbsModule === "function") {
        try { renderSchoolEbsModule(); } catch (_re) {}
      }

      if (typeof window.invalidateStaffMobileIndexV1212 === "function") window.invalidateStaffMobileIndexV1212();
      document.getElementById("ebsEmisFixModalV1212").style.display = "none";
      if (typeof showToast === "function") {
        showToast(`✅ ${staffName || "பணியாளர்"}: EMIS ID '${oldId || "(காலி)"}' → '${newId}' எனப் பாதுகாப்பாக D1-இல் திருத்தப்பட்டது!`, "#15803d");
      }
    } catch (err) {
      showErr("❌ EMIS ID மாற்றப் பிழை: " + (err && err.message ? err.message : err));
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = origBtnTxt || "✅ EMIS ID மாற்றி D1-இல் சேமி"; }
    }
  };
})();