// ============================================================================
// portal.ceosvg.in — data/portal-ra-core.js (v11.84)
// Phase 1 Modular Split (2/3): 10th & 12th Result Analysis Engine (Form-I/II),
//   Marks Entry, Visual Review Reports & Student Progress Report PDF Generator
// Load Order in index.html: portal-core.js -> portal-ra-core.js -> portal-ebs.js
// ============================================================================
// ============================================================================
// 📈 SECOND MID-TERM EXAM RESULT ANALYSIS ENGINE (10th STD FORM-I(1) & I(2))
// ============================================================================
const EXAM_RESULT_TERMS_META = {
  "2026_MIDTERM_1": {
    num: 1,
    key: "2026_MIDTERM_1",
    reportHeaderEn: "Jul/Aug'2026 - First Mid-Term Test - Result Analysis Report",
    reportHeaderTa: "முதல் இடைப்பருவத்தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "1. முதல் இடைப்பருவத்தேர்வு"
  },
  "2026_QUARTERLY": {
    num: 2,
    key: "2026_QUARTERLY",
    reportHeaderEn: "Sep'2026 - Quarterly Exam - Result Analysis Report",
    reportHeaderTa: "காலாண்டுத்தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "2. காலாண்டுத்தேர்வு"
  },
  "2026_MIDTERM_2": {
    num: 3,
    key: "2026_MIDTERM_2",
    reportHeaderEn: "Nov'2026 - Second Mid-Term Test - Result Analysis Report",
    reportHeaderTa: "இரண்டாம் இடைப்பருவத்தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "3. இரண்டாம் இடைப்பருவத்தேர்வு"
  },
  "2026_HALF_YEARLY": {
    num: 4,
    key: "2026_HALF_YEARLY",
    reportHeaderEn: "Dec'2026 - Half-Yearly Exam - Result Analysis Report",
    reportHeaderTa: "அரையாண்டுத்தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "4. அரையாண்டுத்தேர்வு"
  },
  "2027_REVISION_1": {
    num: 5,
    key: "2027_REVISION_1",
    reportHeaderEn: "Jan'2027 - First Revision Exam - Result Analysis Report",
    reportHeaderTa: "முதல் திருப்புதல் தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "5. முதல் திருப்புதல் தேர்வு"
  },
  "2027_REVISION_2": {
    num: 6,
    key: "2027_REVISION_2",
    reportHeaderEn: "Feb'2027 - Second Revision Exam - Result Analysis Report",
    reportHeaderTa: "இரண்டாம் திருப்புதல் தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "6. இரண்டாம் திருப்புதல் தேர்வு"
  },
  "2027_REVISION_3": {
    num: 7,
    key: "2027_REVISION_3",
    reportHeaderEn: "Feb/Mar'2027 - Third Revision Exam - Result Analysis Report",
    reportHeaderTa: "மூன்றாம் திருப்புதல் தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "7. மூன்றாம் திருப்புதல் தேர்வு"
  },
  "2027_SPECIAL_MODEL": {
    num: 8,
    key: "2027_SPECIAL_MODEL",
    reportHeaderEn: "Mar'2027 - Special Model Exam - Result Analysis Report",
    reportHeaderTa: "சிறப்பு மாதிரித்தேர்வு - தேர்ச்சிப் பகுப்பாய்வு அறிக்கை",
    shortName: "8. சிறப்பு மாதிரித்தேர்வு"
  }
};

const ORDERED_EXAM_TERM_KEYS = [
  "2026_MIDTERM_1",
  "2026_QUARTERLY",
  "2026_MIDTERM_2",
  "2026_HALF_YEARLY",
  "2027_REVISION_1",
  "2027_REVISION_2",
  "2027_REVISION_3",
  "2027_SPECIAL_MODEL"
];

const MIDTERM_CORE_SUBJECTS = [
  { key: "TAMIL", labelEn: "LANGUAGE", labelTa: "தமிழ் (Language)", code: "101", matchRe: /TAMIL|தமிழ்|LANG/i },
  { key: "ENGLISH", labelEn: "ENGLISH", labelTa: "ஆங்கிலம் (English)", code: "102", matchRe: /ENGLISH|ஆங்கிலம்/i },
  { key: "MATHS", labelEn: "MATHS", labelTa: "கணிதம் (Maths)", code: "103", matchRe: /MATH|கணிதம்/i },
  { key: "SCIENCE", labelEn: "SCIENCE", labelTa: "அறிவியல் (Science)", code: "104", matchRe: /SCI|PHY|CHEM|BIO|BOT|ZOO|அறிவியல்/i },
  { key: "SOCIAL", labelEn: "SOCIAL SCIENCE", labelTa: "சமூக அறிவியல் (Social)", code: "105", matchRe: /SOC|HIST|GEO|சமூக/i }
];

let _activeMidTermTermKey = "2026_HALF_YEARLY";
let _activeSchoolMidTermSubTab = "SEC_TEACHERS";
let _activeAdminMidTermSubView = "F1";

// v12.11 Field-Level Delta Tracker for Concurrent Multi-Teacher School Portal Entry
if (typeof window !== "undefined") {
  window._dirtyRaFieldDeltasByUNo = window._dirtyRaFieldDeltasByUNo || {};
  window.stuIdKeyRaV1211 = function(s, i) {
    if (!s || typeof s !== "object") return "IDX_" + i;
    const em = String(s.emisId || "").trim(); if (em) return "E_" + em;
    const nm = String(s.nameEn || s.nameTa || s.name || "").trim().toUpperCase();
    const rn = String(s.rollNo || "").trim();
    if (nm) return "R_" + rn + "_" + nm;
    const id = String(s.id || "").trim(); if (id) return "ID_" + id;
    return rn ? ("RN_" + rn) : ("IDX_" + i);
  };
  window.recordPortalRaFieldDeltaV1211 = function(uNo, termStoreKey, stu, idx, delta) {
    try {
      const u = String(uNo || "").trim();
      const tk = String(termStoreKey || "").trim();
      if (!u || !tk || !stu || !delta) return;
      const sec = String(stu.section || "A").trim();
      const k = window.stuIdKeyRaV1211(stu, idx);
      if (!window._dirtyRaFieldDeltasByUNo[u]) window._dirtyRaFieldDeltasByUNo[u] = {};
      if (!window._dirtyRaFieldDeltasByUNo[u][tk]) window._dirtyRaFieldDeltasByUNo[u][tk] = {};
      if (!window._dirtyRaFieldDeltasByUNo[u][tk][sec]) window._dirtyRaFieldDeltasByUNo[u][tk][sec] = {};
      const bucket = window._dirtyRaFieldDeltasByUNo[u][tk][sec][k] || { stuKey: k };
      bucket.fallbackStudent = stu;
      if (delta._fullReset === true) {
        bucket._fullReset = true;
        delete bucket.status;
        delete bucket.marks;
        delete bucket.markParts;
      } else {
        delete bucket._fullReset;
        if (delta.status !== undefined) bucket.status = delta.status;
        if (delta.marks && typeof delta.marks === "object") {
          if (!bucket.marks) bucket.marks = {};
          Object.assign(bucket.marks, delta.marks);
        }
        if (delta.markParts && typeof delta.markParts === "object") {
          if (!bucket.markParts) bucket.markParts = {};
          Object.keys(delta.markParts).forEach(sk => {
            if (!bucket.markParts[sk]) bucket.markParts[sk] = {};
            Object.assign(bucket.markParts[sk], delta.markParts[sk]);
          });
        }
      }
      window._dirtyRaFieldDeltasByUNo[u][tk][sec][k] = bucket;
    } catch (_dErr) {}
  };
}
let _examResultAnalysisStoreCache = null;


const ULAGAMPATTI_206_PRELOADED_STUDENTS = []; // v8.5: Removed hardcoded school 206 student PII


// ============================================================================
// 12TH STANDARD (HSC +2) RESULT ANALYSIS ENGINE — FORM - II (1) & FORM - II (2)
// ============================================================================
let _activeResultAnalysisStd = "12"; // Default to "12" or toggled via switchResultAnalysisStd("10" | "12")

const DGE_CODE_TO_UNO_MAP = {"208TPRS0025": "201", "208TPRS0015": "202", "208TPRS0017": "203", "208TPRS0013": "204", "208TPRS0005": "205", "208TPRS0009": "206", "208TPRS0012": "207", "208TPRS0003": "208", "208TPRS0004": "209", "208TPRS0006": "210", "208TPRS0002": "211", "208TPRS0019": "212", "208TPRS0007": "213", "208TPRS0011": "214", "208TPRS0020": "215", "208TPRS0021": "216", "208TPRS0008": "217", "208TPRS0010": "218", "208TPRS0001": "219", "208TPRS0018": "220", "208TPRS0016": "221", "208TPRS0014": "222", "208TPRS0026": "223", "208DVKI0008": "224", "208DVKI0009": "225", "208DVKI0011": "226", "208DVKI0003": "227", "208DVKI0006": "228", "208DVKI0005": "229", "208DVKI0004": "230", "208DVKI0002": "231", "208DVKI0001": "232", "208DVKI0012": "233", "208DVKI0027": "234", "208DVKI0007": "235", "208DVKI0082": "236", "208DVKI0081": "237", "208DVKI0084": "238", "208DVKI0083": "239", "208DVKI0085": "240", "208SVGI0020": "241", "208SVGI0001": "242", "208SVGI0052": "243", "208SVGI0004": "244", "208SVGI0021": "245", "208SVGI0014": "246", "208SVGI0008": "247", "208SVGI0015": "248", "208SVGI0019": "249", "208SVGI0013": "250", "208SVGI0002": "251", "208SVGI0005": "252", "208SVGI0007": "253", "208SVGI0022": "254", "208SVGI0009": "255", "208SVGI0033": "256", "208SVGI0003": "257", "208SVGI0018": "258", "208SVGI0010": "259", "208SVGI0012": "260", "208SVGI0011": "261", "208SVGI0017": "262", "208SVGI0047": "263", "208SVGI0016": "264", "208SVGI0023": "265", "208SVGI0006": "266", "208SVGI0024": "267", "208SVGI9101": "268", "208DVKI0091": "291", "208TPRS0047": "401", "208TPRS0046": "402", "208TPRS0045": "403", "208TPRS0048": "404", "208TPRS0044": "405", "208TPRS0043": "406", "208DVKI0010": "407", "208DVKI0037": "408", "208DVKI0031": "409", "208DVKI0033": "410", "208DVKI0032": "411", "208DVKI0036": "412", "208DVKI0041": "413", "208DVKI0039": "414", "208DVKI0062": "415", "208DVKI0042": "416", "208DVKI0034": "417", "208DVKI0035": "418", "208DVKI0038": "419", "208DVKI0043": "420", "208DVKI0040": "421", "208DVKI0044": "422", "208DVKI0092": "423", "208DVKI0093": "424", "208DVKI0094": "425", "208SVGI0056": "426", "208SVGI0055": "427", "208SVGI0061": "428", "208SVGI0083": "429", "208SVGI0063": "430", "208SVGI0057": "431", "208SVGI0065": "432", "208SVGI0058": "433", "208SVGI0059": "434", "208SVGI0062": "435", "208SVGI0060": "436", "208SVGI0064": "437", "208TPRS0049": "601", "208TPRS0052": "602", "208TPRS0062": "603", "208SVGI9105": "604", "208TPRS0061": "605", "208TPRS0050": "606", "208TPRS0051": "607", "208TPRS0068": "608", "208TPRS0053": "609", "208TPRS0065": "610", "208TPRS0063": "611", "208SVGI0072": "655", "208DVKI0046": "613", "208DVKI0075": "614", "208DVKI0077": "615", "208DVKI0045": "616", "208DVKI0067": "617", "208DVKI0047": "618", "208DVKI0051": "619", "208DVKI0055": "620", "208DVKI0056": "621", "208DVKI0057": "622", "208DVKI0079": "623", "208DVKI0049": "624", "208DVKI0054": "625", "208DVKI0053": "626", "208DVKI0052": "627", "208DVKI0048": "628", "208DVKI0068": "629", "208DVKI0050": "630", "208DVKI0074": "631", "208DVKI0080": "633", "208DVKI0070": "634", "208DVKI0101": "635", "208DVKI0103": "636", "208DVKI0102": "637", "208DVKI0097": "638", "208DVKI0105": "639", "208SVGI0074": "640", "208SVGI0103": "641", "208SVGI0073": "642", "208SVGI0100": "643", "208SVGI0070": "644", "208SVGI0069": "645", "208SVGI0071": "646", "208SVGI0076": "647", "208SVGI0077": "648", "208SVGI0092": "649", "208SVGI0102": "650", "208SVGI0068": "651", "208SVGI0106": "652", "208SVGI0075": "653", "208SVGI0101": "654", "208DVKI0095": "801", "208DVKI0096": "802", "208SVGI0067": "804", "208DVKI0029": "805"};
const UNO_TO_DGE_CODE_MAP = {"201": "208TPRS0025", "202": "208TPRS0015", "203": "208TPRS0017", "204": "208TPRS0013", "205": "208TPRS0005", "206": "208TPRS0009", "207": "208TPRS0012", "208": "208TPRS0003", "209": "208TPRS0004", "210": "208TPRS0006", "211": "208TPRS0002", "212": "208TPRS0019", "213": "208TPRS0007", "214": "208TPRS0011", "215": "208TPRS0020", "216": "208TPRS0021", "217": "208TPRS0008", "218": "208TPRS0010", "219": "208TPRS0001", "220": "208TPRS0018", "221": "208TPRS0016", "222": "208TPRS0014", "223": "208TPRS0026", "224": "208DVKI0008", "225": "208DVKI0009", "226": "208DVKI0011", "227": "208DVKI0003", "228": "208DVKI0006", "229": "208DVKI0005", "230": "208DVKI0004", "231": "208DVKI0002", "232": "208DVKI0001", "233": "208DVKI0012", "234": "208DVKI0027", "235": "208DVKI0007", "236": "208DVKI0082", "237": "208DVKI0081", "238": "208DVKI0084", "239": "208DVKI0083", "240": "208DVKI0085", "241": "208SVGI0020", "242": "208SVGI0001", "243": "208SVGI0052", "244": "208SVGI0004", "245": "208SVGI0021", "246": "208SVGI0014", "247": "208SVGI0008", "248": "208SVGI0015", "249": "208SVGI0019", "250": "208SVGI0013", "251": "208SVGI0002", "252": "208SVGI0005", "253": "208SVGI0007", "254": "208SVGI0022", "255": "208SVGI0009", "256": "208SVGI0033", "257": "208SVGI0003", "258": "208SVGI0018", "259": "208SVGI0010", "260": "208SVGI0012", "261": "208SVGI0011", "262": "208SVGI0017", "263": "208SVGI0047", "264": "208SVGI0016", "265": "208SVGI0023", "266": "208SVGI0006", "267": "208SVGI0024", "268": "208SVGI9101", "291": "208DVKI0091", "401": "208TPRS0047", "402": "208TPRS0046", "403": "208TPRS0045", "404": "208TPRS0048", "405": "208TPRS0044", "406": "208TPRS0043", "407": "208DVKI0010", "408": "208DVKI0037", "409": "208DVKI0031", "410": "208DVKI0033", "411": "208DVKI0032", "412": "208DVKI0036", "413": "208DVKI0041", "414": "208DVKI0039", "415": "208DVKI0062", "416": "208DVKI0042", "417": "208DVKI0034", "418": "208DVKI0035", "419": "208DVKI0038", "420": "208DVKI0043", "421": "208DVKI0040", "422": "208DVKI0044", "423": "208DVKI0092", "424": "208DVKI0093", "425": "208DVKI0094", "426": "208SVGI0056", "427": "208SVGI0055", "428": "208SVGI0061", "429": "208SVGI0083", "430": "208SVGI0063", "431": "208SVGI0057", "432": "208SVGI0065", "433": "208SVGI0058", "434": "208SVGI0059", "435": "208SVGI0062", "436": "208SVGI0060", "437": "208SVGI0064", "601": "208TPRS0049", "602": "208TPRS0052", "603": "208TPRS0062", "604": "208SVGI9105", "605": "208TPRS0061", "606": "208TPRS0050", "607": "208TPRS0051", "608": "208TPRS0068", "609": "208TPRS0053", "610": "208TPRS0065", "611": "208TPRS0063", "612": "208SVGI0072", "613": "208DVKI0046", "614": "208DVKI0075", "615": "208DVKI0077", "616": "208DVKI0045", "617": "208DVKI0067", "618": "208DVKI0047", "619": "208DVKI0051", "620": "208DVKI0055", "621": "208DVKI0056", "622": "208DVKI0057", "623": "208DVKI0079", "624": "208DVKI0049", "625": "208DVKI0054", "626": "208DVKI0053", "627": "208DVKI0052", "628": "208DVKI0048", "629": "208DVKI0068", "630": "208DVKI0050", "631": "208DVKI0074", "633": "208DVKI0080", "634": "208DVKI0070", "635": "208DVKI0101", "636": "208DVKI0103", "637": "208DVKI0102", "638": "208DVKI0097", "639": "208DVKI0105", "640": "208SVGI0074", "641": "208SVGI0103", "642": "208SVGI0073", "643": "208SVGI0100", "644": "208SVGI0070", "645": "208SVGI0069", "646": "208SVGI0071", "647": "208SVGI0076", "648": "208SVGI0077", "649": "208SVGI0092", "650": "208SVGI0102", "651": "208SVGI0068", "652": "208SVGI0106", "653": "208SVGI0075", "654": "208SVGI0101", "655": "208SVGI0072", "801": "208DVKI0095", "802": "208DVKI0096", "804": "208SVGI0067", "805": "208DVKI0029"};
const ULAGAMPATTI_206_TML_70_STUDENTS = []; // v8.5: Removed hardcoded school 206 TML student PII

// முதல் இடைப்பருவத்தேர்வு (2026_MIDTERM_1) மற்றும் இரண்டாம் இடைப்பருவத்தேர்வு (2026_MIDTERM_2) தவிர்த்து
// மற்ற 6 தேர்வுகளுக்கும் Internal Mark மற்றும் Practical Mark கலங்கள் இடம்பெறும்!
function isSplitMarkExamTerm(termKey) {
  const tk = String(termKey || _activeMidTermTermKey || "2026_HALF_YEARLY");
  return tk !== "2026_MIDTERM_1" && tk !== "2026_MIDTERM_2";
}

// 10-ஆம் வகுப்பு பாடங்களுக்கான மதிப்பெண் பிரிப்பு விதிகள் (Other than Mid-Term 1 & 2)
const SSLC10_SUBJECT_SPLIT_RULES = {
  "TAMIL":   { mode: "SINGLE_100", maxTh: 100, minTh: 35, maxPr: 0,  minPr: 0,  maxInt: 0, defPr: "",   defInt: "", badge: "Max: 100" },
  "ENGLISH": { mode: "SINGLE_100", maxTh: 100, minTh: 35, maxPr: 0,  minPr: 0,  maxInt: 0, defPr: "",   defInt: "", badge: "Max: 100" },
  "MATHS":   { mode: "SINGLE_100", maxTh: 100, minTh: 35, maxPr: 0,  minPr: 0,  maxInt: 0, defPr: "",   defInt: "", badge: "Max: 100" },
  "SCIENCE": { mode: "TH_PR_INT",  maxTh: 75,  minTh: 20, maxPr: 25, minPr: 15, maxInt: 0, defPr: "25", defInt: "", badge: "Th(75) + Pr(25)" },
  "SOCIAL":  { mode: "SINGLE_100", maxTh: 100, minTh: 35, maxPr: 0,  minPr: 0,  maxInt: 0, defPr: "",   defInt: "", badge: "Max: 100" }
};

// 12-ஆம் வகுப்பு பாடங்களுக்கான Modified_TML.xlsx மதிப்பெண் பிரிப்பு விதிகள்:
// - TH_INT:     Theory (90) + Internal (10) = 100 (Min Theory: 25, Min Total: 35)
// - TH_PR_INT:  Theory (70) + Practical (20) + Internal (10) = 100 (Min Theory: 15, Practical != AB, Min Total: 35)
// - PR_INT_VOC: Practical (75) + Internal (25) = 100 (Vocational Practical: 705, 711, 715, 753, 783, 789, 799)
const HSC12_SUBJECTS_CATALOG = [
  { key: "LANG", code: "501", shortEn: "Language",      labelEn: "Language (Tamil)",      labelTa: "தமிழ் (Language)",             stream: "COMMON",     splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB1", tmlDesc: "LANGUAGE",                      tmlTotCol: "501_Lan",  tmlFailCol: "F 501", matchRe: /tamil|தமிழ்|lang/i },
  { key: "ENG",  code: "503", shortEn: "Eng.",          labelEn: "English",               labelTa: "ஆங்கிலம் (English)",           stream: "COMMON",     splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB2", tmlDesc: "ENGLISH",                       tmlTotCol: "503_Eng",  tmlFailCol: "F 503", matchRe: /^english|ஆங்கிலம்/i },
  { key: "PHY",  code: "505", shortEn: "Phy",           labelEn: "Physics",               labelTa: "இயற்பியல் (Physics)",          stream: "SCIENCE",    splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB3", tmlDesc: "PHYSICS",                       tmlTotCol: "505_Phy",  tmlFailCol: "F 505", matchRe: /phys|இயற்பியல்/i },
  { key: "CHE",  code: "507", shortEn: "Che",           labelEn: "Chemistry",             labelTa: "வேதியியல் (Chemistry)",        stream: "SCIENCE",    splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB4", tmlDesc: "CHEMISTRY",                     tmlTotCol: "507_Che",  tmlFailCol: "F 507", matchRe: /chem|வேதியியல்/i },
  { key: "BIO",  code: "509", shortEn: "Bio",           labelEn: "Biology",               labelTa: "உயிரியல் (Biology)",           stream: "SCIENCE",    splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB3", tmlDesc: "BIOLOGY",                       tmlTotCol: "509_Bio",  tmlFailCol: "F 509", matchRe: /biol|உயிரியல்/i },
  { key: "BOT",  code: "511", shortEn: "Bot",           labelEn: "Botany",                labelTa: "தாவரவியல் (Botany)",           stream: "SCIENCE",    splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB5", tmlDesc: "BOTANY",                        tmlTotCol: "511_Bot",  tmlFailCol: "F 511", matchRe: /botan|தாவரவியல்/i },
  { key: "ZOO",  code: "513", shortEn: "Zoo",           labelEn: "Zoology",               labelTa: "விலங்கியல் (Zoology)",         stream: "SCIENCE",    splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB6", tmlDesc: "ZOOLOGY",                       tmlTotCol: "513_Zoo",  tmlFailCol: "F 513", matchRe: /zool|விலங்கியல்/i },
  { key: "CS",   code: "519", shortEn: "Com.\nSci.",    labelEn: "Computer Science",      labelTa: "கணினி அறிவியல் (Comp.Sci)",    stream: "SCIENCE",    splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB5", tmlDesc: "COMPUTER SCIENCE",              tmlTotCol: "519_CS",   tmlFailCol: "F 519", matchRe: /computer\s*science|கணினி\s*அறிவியல்|comp\.\s*sci/i },
  { key: "MAT",  code: "541", shortEn: "Mat",           labelEn: "Mathematics",           labelTa: "கணிதவியல் (Maths)",            stream: "SCIENCE",    splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB3", tmlDesc: "MATHEMATICS",                   tmlTotCol: "541_Mat",  tmlFailCol: "F 541", matchRe: /^math|கணித/i },
  { key: "HIS",  code: "545", shortEn: "Histo\nry",     labelEn: "History",               labelTa: "வரலாறு (History)",             stream: "ARTS",       splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB3", tmlDesc: "HISTORY",                       tmlTotCol: "545_His",  tmlFailCol: "F 545", matchRe: /hist|வரலாறு/i },
  { key: "ECO",  code: "549", shortEn: "Econo\nmics",   labelEn: "Economics",             labelTa: "பொருளியல் (Economics)",        stream: "ARTS",       splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB3", tmlDesc: "ECONOMICS",                     tmlTotCol: "549_Eco",  tmlFailCol: "F 549", matchRe: /econ|பொருளியல்/i },
  { key: "COM",  code: "555", shortEn: "Comm\nerce",    labelEn: "Commerce",              labelTa: "வணிகவியல் (Commerce)",         stream: "ARTS",       splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB3", tmlDesc: "COMMERCE",                      tmlTotCol: "555_Com",  tmlFailCol: "F 555", matchRe: /comm|வணிகவியல்/i },
  { key: "ACC",  code: "557", shortEn: "Accou\nntancy", labelEn: "Accountancy",           labelTa: "கணக்குப்பதிவியல் (Accountancy)",stream: "ARTS",       splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB4", tmlDesc: "ACCOUNTANCY",                   tmlTotCol: "557_Acc",  tmlFailCol: "F 557", matchRe: /account|கணக்குப்பதிவியல்/i },
  { key: "AT",   code: "569", shortEn: "Adv.\nTamil",   labelEn: "Advanced Tamil",        labelTa: "சிறப்புத்தமிழ் (Adv.Tamil)",    stream: "ARTS",       splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB6", tmlDesc: "ADVANCED LANGUAGE",             tmlTotCol: "569_AT",   tmlFailCol: "F 569", matchRe: /adv.*tamil|சிறப்புத்தமிழ்/i },
  { key: "BM",   code: "577", shortEn: "Bus.\nMaths",   labelEn: "Business Maths",        labelTa: "வணிகக்கணிதம் (Bus.Maths)",     stream: "ARTS",       splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB6", tmlDesc: "BUSINESS MATHEMATICS ",         tmlTotCol: "577_BuMat",tmlFailCol: "F 577", matchRe: /business\s*math|வணிகக்கணிதம்/i },
  { key: "CA",   code: "579", shortEn: "Com.\nApp.",    labelEn: "Computer Applications", labelTa: "கணினி பயன்பாடுகள் (Comp.App)", stream: "ARTS",       splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB6", tmlDesc: "COMPUTER APPLICATIONS",         tmlTotCol: "579_CA",   tmlFailCol: "F 579", matchRe: /computer\s*app|கணினி\s*பயன்பாடுகள்|comp\.\s*app/i },
  { key: "BME",  code: "701", shortEn: "BME",           labelEn: "Basic Mech. Engg (BME)",labelTa: "அடிப்படை இயந்திரவியல் (BME)",   stream: "VOCATIONAL", splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB4", tmlDesc: "BASIC MECHANICAL ",             tmlTotCol: "701_BME",  tmlFailCol: "F 701", matchRe: /\bbme\b|இயந்திரவியல்|mech/i },
  { key: "ES",   code: "775", shortEn: "Emp.\nSkills",  labelEn: "Employability Skills",  labelTa: "வேலைவாய்ப்புத் திறன்கள்",        stream: "VOCATIONAL", splitMode: "TH_PR_INT",  maxTh: 70, minTh: 15, maxPr: 20, minPr: 0,  maxInt: 10, tmlSlot: "SUB5", tmlDesc: "EMPLOYABILITY SKILLS",          tmlTotCol: "775_ES",   tmlFailCol: "F 775", matchRe: /employ|வேலைவாய்ப்பு/i },
  { key: "AGRI",    code: "781", shortEn: "Agri.\nTheory", labelEn: "Agri (Th)",   labelTa: "வேளாண் அறிவியல் (கருத்தியல்)",    stream: "VOCATIONAL", splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB4", tmlDesc: "AGRICULTURAL SCIENCE- THEORY",    tmlTotCol: "781_Agri",  tmlFailCol: "F 781", matchRe: /agri.*th|^agri$|வேளாண்/i },
  { key: "AGRI_PR", code: "782", shortEn: "Agri.\nPract.", labelEn: "Agri (Pr)",labelTa: "வேளாண் அறிவியல் (செய்முறை)",      stream: "VOCATIONAL", splitMode: "PR_INT_VOC", maxTh: 0,  minTh: 0,  maxPr: 75, minPr: 20, maxInt: 25, tmlSlot: "SUB6", tmlDesc: "AGRICULTURAL SCIENCE PRACTICAL",  tmlTotCol: "782_AgPr",  tmlFailCol: "F 782", matchRe: /agri.*pr/i },
  { key: "ELEC_TH", code: "702", shortEn: "Elec.\nTheory", labelEn: "Elec. (Th)",  labelTa: "அடிப்படை மின்னியல் (கருத்தியல்)",  stream: "VOCATIONAL", splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB4", tmlDesc: "BASIC ELECTRICAL ENGG THEORY",    tmlTotCol: "702_ElTh",  tmlFailCol: "F 702", matchRe: /electrical.*th|elec.*th|மின்னியல்.*கரு/i },
  { key: "ELEC_PR", code: "703", shortEn: "Elec.\nPract.", labelEn: "Elec. (Pr)",labelTa: "அடிப்படை மின்னியல் (செய்முறை)",   stream: "VOCATIONAL", splitMode: "PR_INT_VOC", maxTh: 0,  minTh: 0,  maxPr: 75, minPr: 20, maxInt: 25, tmlSlot: "SUB5", tmlDesc: "BASIC ELECTRICAL ENGG PRACTICAL", tmlTotCol: "703_ElPr",  tmlFailCol: "F 703", matchRe: /electrical.*pr|elec.*pr|மின்னியல்.*செய்/i },
  { key: "ELX_TH",  code: "704", shortEn: "Elx.\nTheory",  labelEn: "Elx. (Th)", labelTa: "அடிப்படை மின்னணுவியல் (கருத்தியல்)",stream: "VOCATIONAL", splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB4", tmlDesc: "BASIC ELECTRONICS ENGG THEORY",   tmlTotCol: "704_ExTh",  tmlFailCol: "F 704", matchRe: /electronics.*th|elx.*th|மின்னணுவியல்.*கரு/i },
  { key: "ELX_PR",  code: "705", shortEn: "Elx.\nPract.",  labelEn: "Elx. (Pr)",labelTa: "அடிப்படை மின்னணுவியல் (செய்முறை)",stream: "VOCATIONAL", splitMode: "PR_INT_VOC", maxTh: 0,  minTh: 0,  maxPr: 75, minPr: 20, maxInt: 25, tmlSlot: "SUB5", tmlDesc: "BASIC ELECTRONICS ENGG PRACTICAL",tmlTotCol: "705_ExPr",  tmlFailCol: "F 705", matchRe: /electronics.*pr|elx.*pr|மின்னணுவியல்.*செய்/i },
  { key: "OTH1", code: "787", shortEn: "Others\n1",     labelEn: "Others 1 (Voc Theory/MB)",labelTa: "பிற பாடம் 1 (Voc.Theory/MB)", stream: "VOCATIONAL", splitMode: "TH_INT",     maxTh: 90, minTh: 25, maxPr: 0,  minPr: 0,  maxInt: 10, tmlSlot: "SUB5", tmlDesc: "OFFICE MANAGEMENT ",            tmlTotCol: "787_OM",   tmlFailCol: "F 787", matchRe: /nursing|microbio|office\s*man|others\s*1/i },
  { key: "OTH2", code: "799", shortEn: "Others\n2",     labelEn: "Others 2 (Voc Practical)",labelTa: "தொழிற்கல்வி செய்முறை (75+25)",stream: "VOCATIONAL", splitMode: "PR_INT_VOC", maxTh: 0,  minTh: 0,  maxPr: 75, minPr: 20, maxInt: 25, tmlSlot: "SUB6", tmlDesc: "VOCATIONAL PRACTICAL",          tmlTotCol: "MARK06",   tmlFailCol: "R31",   matchRe: /type|audit|practical|others\s*2/i }
];

const HSC12_SUBJECT_MAP = {};
HSC12_SUBJECTS_CATALOG.forEach(s => { HSC12_SUBJECT_MAP[s.key] = s; });

// All 16 Official HSC Group Presets from Modified_TML.xlsx
const HSC12_GROUP_PRESETS = [
  { dgeGroup: "2502", code: "PHYSICS/CHEMISTRY/COMP.SCIENCE/MATHEMATICS", label: "Group 2502 (PCMC): Phy, Che, Comp.Sci, Maths",          stream: "SCIENCE", subs: ["PHY", "CHE", "CS", "MAT"] },
  { dgeGroup: "2503", code: "PHYSICS/CHEMISTRY/BIOLOGY/MATHEMATICS",      label: "Group 2503 (PCMB): Phy, Che, Biology, Maths",           stream: "SCIENCE", subs: ["PHY", "CHE", "BIO", "MAT"] },
  { dgeGroup: "2601", code: "PHYSICS/CHEMISTRY/BIOLOGY/COMP.SCIENCE",     label: "Group 2601 (PCBC): Phy, Che, Biology, Comp.Sci",         stream: "SCIENCE", subs: ["PHY", "CHE", "BIO", "CS"] },
  { dgeGroup: "2608", code: "PHYSICS/CHEMISTRY/BOTANY/ZOOLOGY",           label: "Group 2608 (Pure Sci): Phy, Che, Botany, Zoology",       stream: "SCIENCE", subs: ["PHY", "CHE", "BOT", "ZOO"] },
  { dgeGroup: "2602", code: "PHYSICS/CHEMISTRY/BIOLOGY/MICRO-BIOLOGY",    label: "Group 2602 (Micro-Bio): Phy, Che, Biology, Micro-Bio",   stream: "SCIENCE", subs: ["PHY", "CHE", "BIO", "OTH1"] },
  { dgeGroup: "2702", code: "ECONOMICS/COMMERCE/ACCOUNTANCY/COMP.APP",    label: "Group 2702 (ECACA): Eco, Com, Acc, Comp.App",            stream: "ARTS",    subs: ["ECO", "COM", "ACC", "CA"] },
  { dgeGroup: "2704", code: "HISTORY/ECONOMICS/COMMERCE/ACCOUNTANCY",     label: "Group 2704 (HECA): His, Eco, Com, Accountancy",          stream: "ARTS",    subs: ["HIS", "ECO", "COM", "ACC"] },
  { dgeGroup: "2708", code: "ECONOMICS/COMMERCE/ACCOUNTANCY/BUS.MATHS",   label: "Group 2708 (ECABM): Eco, Com, Acc, Bus.Maths",           stream: "ARTS",    subs: ["ECO", "COM", "ACC", "BM"] },
  { dgeGroup: "2707", code: "ECONOMICS/COMMERCE/ACCOUNTANCY/ADV.TAMIL",   label: "Group 2707 (ECAT): Eco, Com, Acc, Adv.Tamil",            stream: "ARTS",    subs: ["ECO", "COM", "ACC", "AT"] },
  { dgeGroup: "2980", code: "VOCATIONAL/AGRI/EMP.SKILLS", label: "2980 - AGRI (VOCATIONAL): Bio, Agri.Th, Agri.Pr, Emp.Skills", stream: "VOCATIONAL", subs: ["BIO", "AGRI", "AGRI_PR", "ES"] },
  { dgeGroup: "2981", code: "VOCATIONAL/OFFICE.MGMT/TYPOGRAPHY",          label: "Group 2981 (Voc OM): Com, Acc, Office Mgmt, Typography", stream: "ARTS",    subs: ["COM", "ACC", "OTH1", "OTH2"] },
  { dgeGroup: "2982", code: "VOCATIONAL/ACCOUNTANCY/AUDITING",            label: "Group 2982 (Voc Audit): Com, Acc, Emp.Skills, Auditing", stream: "ARTS",    subs: ["COM", "ACC", "ES", "OTH2"] },
  { dgeGroup: "2977", code: "VOCATIONAL/NURSING/EMP.SKILLS",              label: "Group 2977 (Voc Nursing): Bio, Nursing.Th, Nursing.Pr, ES",stream:"ARTS",   subs: ["BIO", "OTH1", "OTH2", "ES"] },
  { dgeGroup: "2971", code: "VOCATIONAL/BME/EMP.SKILLS",                  label: "Group 2971 (Voc BME): Mat, BME.Th, BME.Pr, Emp.Skills",  stream: "ARTS",    subs: ["MAT", "BME", "OTH2", "ES"] },
  { dgeGroup: "2972", code: "VOCATIONAL/ELECTRICAL/EMP.SKILLS", label: "2972 - ELECTRICAL (VOCATIONAL): Mat, Elec.Th, Elec.Pr, Emp.Skills", stream: "VOCATIONAL", subs: ["MAT", "ELEC_TH", "ELEC_PR", "ES"] },
  { dgeGroup: "2973", code: "VOCATIONAL/ELECTRONICS/EMP.SKILLS", label: "2973 - ELECTRONICS (VOCATIONAL): Mat, Elx.Th, Elx.Pr, Emp.Skills", stream: "VOCATIONAL", subs: ["MAT", "ELX_TH", "ELX_PR", "ES"] }
];
const ULAGAMPATTI_206_PRELOADED_12TH_STUDENTS = []; // v8.5: Removed hardcoded school 206 12th student PII

const ULAGAMPATTI_206_PRELOADED_12TH_TEACHERS = {}; // v8.5: Removed hardcoded school 206 teacher PII


// Get split rule for a subject in 12th or 10th Standard

function formatRaPassPct(passCount, appearCount, emptyFallback) {
  const fb = (emptyFallback !== undefined) ? emptyFallback : "0%";
  const a = Number(appearCount || 0);
  const p = Number(passCount || 0);
  if (a <= 0 || p < 0) return fb;
  const pct = (p / a) * 100;
  if (Math.abs(pct - 100) < 0.005) return "100%";
  if (Math.abs(pct) < 0.005) return "0%";
  return pct.toFixed(2) + "%";
}

function formatShortCommunityCode(rawComm) {
  const s = String(rawComm || "").trim();
  if (!s) return "";
  const u = s.toUpperCase();
  if (u === "BC" || u === "MBC" || u === "DNC" || u === "SC" || u === "SCA" || u === "ST" || u === "OC" || u === "BCM") return u;
  if (u.includes("DNC") || u.includes("DENOTIFIED")) return "DNC";
  if (u.includes("MBC")) return "MBC";
  if (u.includes("BC") && u.includes("MUSLIM")) return "BCM";
  if (u.includes("BC")) return "BC";
  if (u.includes("SCA") || (u.includes("SC") && u.includes("ARUNTHATHIYAR"))) return "SCA";
  if (u.includes("SC")) return "SC";
  if (u.includes("ST")) return "ST";
  if (u.includes("OC") || u.includes("FC") || u.includes("OTHERS")) return "OC";
  return s.length > 8 ? s.slice(0, 8) : s;
}

function normalizeStudentNamesTaEn(st) {
  if (!st || typeof st !== "object") return { nameTa: "", nameEn: "", name: "" };
  let ta = String(st.nameTa !== undefined ? st.nameTa : "").trim();
  let en = String(st.nameEn !== undefined ? st.nameEn : "").trim();
  const rawName = String(st.name !== undefined ? st.name : "").trim();

  if ((!ta || !en) && rawName) {
    const m = rawName.match(/^(.+?)\s*\(([A-Za-z0-9\s.\-]+)\)$/);
    if (m) {
      if (!ta) ta = m[1].trim();
      if (!en) en = m[2].trim();
    } else if (/[\u0B80-\u0BFF]/.test(rawName)) {
      if (!ta) ta = rawName;
    } else {
      if (!en) en = rawName;
    }
  }
  st.nameTa = ta;
  st.nameEn = en;
  st.name = (ta && en) ? `${ta} (${en})` : (ta || en || "");
  return st;
}

function getSubjectSplitRule(std, subKey, stuMarkParts) {
  if (String(std) === "12") {
    const meta = HSC12_SUBJECT_MAP[subKey] || { splitMode: "TH_INT", maxTh: 90, minTh: 25, maxPr: 0, minPr: 0, maxInt: 10 };
    // Check if OTH1 is actually 531 Micro-Biology (which is TH_PR_INT: 70 + 20 + 10)
    if (subKey === "OTH1" && stuMarkParts && stuMarkParts.OTH1 && String(stuMarkParts.OTH1.code) === "531") {
      return { mode: "TH_PR_INT", maxTh: 70, minTh: 15, maxPr: 20, minPr: 0, maxInt: 10, badge: "Th(70)+Pr(20)+Int(10)" };
    }
    if (meta.splitMode === "TH_PR_INT") {
      return { mode: "TH_PR_INT", maxTh: 70, minTh: 15, maxPr: 20, minPr: 0, maxInt: 10, badge: "Th(70)+Pr(20)+Int(10)" };
    }
    if (meta.splitMode === "PR_INT_VOC") {
      return { mode: "PR_INT_VOC", maxTh: 0, minTh: 0, maxPr: 75, minPr: 20, maxInt: 25, badge: "Pr(75)+Int(25)" };
    }
    return { mode: "TH_INT", maxTh: 90, minTh: 25, maxPr: 0, minPr: 0, maxInt: 10, badge: "Th(90)+Int(10)" };
  } else {
    return SSLC10_SUBJECT_SPLIT_RULES[subKey] || SSLC10_SUBJECT_SPLIT_RULES.TAMIL;
  }
}

// Ensure stu.markParts[subKey] and stu.marks[subKey] are synchronized
function ensureStudentSubjectMarkParts(stu, subKey, std, isSplitExam) {
  if (!stu) return { th: "", pr: "", in: "", totalStr: "", isFail: false, failReason: "" };
  if (!stu.marks) stu.marks = {};
  if (!stu.markParts) stu.markParts = {};
  const rule = getSubjectSplitRule(std, subKey, stu.markParts);
  const rawTot = String(stu.marks[subKey] !== undefined ? stu.marks[subKey] : "").trim().toUpperCase();

  if (!stu.markParts[subKey] || typeof stu.markParts[subKey] !== "object") {
    stu.markParts[subKey] = { th: "", pr: "", in: "" };
  }
  const mp = stu.markParts[subKey];

  // If in Split-Exam mode and stu.marks[subKey] has a value while markParts are empty, decompose it automatically!
  const hasAnyPart = String(mp.th || "").trim() !== "" || String(mp.pr || "").trim() !== "" || String(mp.in || "").trim() !== "";
  if (isSplitExam && !hasAnyPart && rawTot !== "") {
    if (rawTot === "AB" || rawTot === "EX") {
      if (rule.mode === "PR_INT_VOC") mp.pr = rawTot;
      else mp.th = rawTot;
    } else {
      const n = Number(rawTot);
      if (!isNaN(n) && n >= 0) {
        const tot = Math.min(100, Math.round(n));
        if (String(std) === "12") {
          if (rule.mode === "TH_PR_INT") {
            if (tot >= 30) { mp.pr = "20"; mp.in = "10"; mp.th = String(tot - 30); }
            else { mp.in = String(Math.min(10, tot)); mp.pr = String(Math.max(0, tot - 10)); mp.th = "0"; }
          } else if (rule.mode === "PR_INT_VOC") {
            if (tot >= 25) { mp.in = "25"; mp.pr = String(tot - 25); mp.th = ""; }
            else { mp.in = String(tot); mp.pr = "0"; mp.th = ""; }
          } else {
            if (tot >= 10) { mp.in = "10"; mp.th = String(tot - 10); mp.pr = ""; }
            else { mp.in = String(tot); mp.th = "0"; mp.pr = ""; }
          }
        } else {
          if (subKey === "SCIENCE") {
            if (tot >= 25) { mp.pr = "25"; mp.th = String(tot - 25); mp.in = ""; }
            else { mp.pr = String(tot); mp.th = "0"; mp.in = ""; }
          } else {
            mp.th = String(tot); mp.pr = ""; mp.in = "";
          }
        }
      }
    }
  }

  // In 10th Standard, ONLY SCIENCE has Practical (75+25); Tamil, English, Maths, Social have NO Internal mark (direct 100 marks)
  const effectiveSplit = isSplitExam && !(String(std) === "10" && subKey !== "SCIENCE");

  // Evaluate pass/fail & total
  if (!effectiveSplit) {
    if (rawTot === "EX" || rawTot === "EXEMPT" || rawTot === "EXEMPTED") {
      return { th: mp.th, pr: mp.pr, in: mp.in, totalStr: "EX", isFail: false, failReason: "" };
    }
    // v11.15 Fix: Normalize "A", "ABS", "ABSENT" to "AB", and never coerce non-numeric tokens ("-", "NA", etc.) to 0!
    if (rawTot === "" || rawTot === "AB" || rawTot === "A" || rawTot === "ABS" || rawTot === "ABSENT") {
      const normAb = rawTot === "" ? "" : "AB";
      return { th: mp.th, pr: mp.pr, in: mp.in, totalStr: normAb, isFail: true, failReason: "AB" };
    }
    const parsedNum = Number(rawTot);
    if (isNaN(parsedNum)) {
      return { th: mp.th, pr: mp.pr, in: mp.in, totalStr: "AB", isFail: true, failReason: "AB" };
    }
    const n = Math.max(0, Math.min(100, Math.round(parsedNum)));
    return { th: mp.th, pr: mp.pr, in: mp.in, totalStr: String(n), isFail: n < 35, failReason: n < 35 ? "Total < 35" : "" };
  }

  const _normPartTok = (v) => {
    const s = String(v !== undefined && v !== null ? v : "").trim().toUpperCase();
    return (s === "A" || s === "ABS" || s === "ABSENT") ? "AB" : s;
  };
  const thStr = _normPartTok(mp.th);
  const prStr = _normPartTok(mp.pr);
  const inStr = _normPartTok(mp.in);

  if (thStr === "EX" || prStr === "EX" || inStr === "EX" || rawTot === "EX") {
    stu.marks[subKey] = "EX";
    return { th: thStr, pr: prStr, in: inStr, totalStr: "EX", isFail: false, failReason: "" };
  }

  if (thStr === "" && prStr === "" && inStr === "") {
    if (rawTot === "AB") return { th: "AB", pr: "", in: "", totalStr: "AB", isFail: true, failReason: "AB" };
    return { th: "", pr: "", in: "", totalStr: "", isFail: true, failReason: "Empty" };
  }

  // If Theory (or Vocational Practical) is AB, and no numeric marks entered -> AB
  if ((rule.mode !== "PR_INT_VOC" && thStr === "AB" && prStr === "" && inStr === "") ||
      (rule.mode === "PR_INT_VOC" && prStr === "AB" && inStr === "")) {
    stu.marks[subKey] = "AB";
    return { th: thStr, pr: prStr, in: inStr, totalStr: "AB", isFail: true, failReason: "AB" };
  }

  const thNum = (thStr !== "" && thStr !== "AB" && !isNaN(Number(thStr))) ? Math.max(0, Math.round(Number(thStr))) : 0;
  const prNum = (prStr !== "" && prStr !== "AB" && !isNaN(Number(prStr))) ? Math.max(0, Math.round(Number(prStr))) : 0;
  const inNum = (inStr !== "" && inStr !== "AB" && !isNaN(Number(inStr))) ? Math.max(0, Math.round(Number(inStr))) : 0;

  const computedTotal = Math.min(100, thNum + prNum + inNum);
  stu.marks[subKey] = String(computedTotal);

  let isFail = false;
  let failReason = "";

  if (rule.mode === "TH_PR_INT") {
    if (String(std) === "10" && subKey === "SCIENCE") {
      // 10th Science strict pass rule: Theory >= 20 (out of 75) AND Practical >= 15 (out of 25) AND Total >= 35
      const thFail = (thStr === "" || thStr === "AB" || thNum < 20);
      const prFail = (prStr === "" || prStr === "AB" || prNum < 15);
      if (thStr === "AB" || prStr === "AB") {
        isFail = true;
        failReason = (thStr === "AB" && prStr === "AB") ? "AB" : (thStr === "AB" ? "Th AB" : "Pr AB");
      } else if (thFail && prFail) {
        isFail = true;
        failReason = "Th<20 & Pr<15";
      } else if (thFail) {
        isFail = true;
        failReason = "Th < 20";
      } else if (prFail) {
        isFail = true;
        failReason = "Pr < 15";
      } else if (computedTotal < 35) {
        isFail = true;
        failReason = "Tot < 35";
      }
    } else {
      // 12th Practical Subjects: Theory >= 15 (out of 70), Practical != AB, Total >= 35
      if (thStr === "AB" || prStr === "AB") {
        isFail = true;
        failReason = thStr === "AB" ? "Th AB" : "Pr AB";
      } else if (thStr !== "" && thNum < rule.minTh) {
        isFail = true;
        failReason = `Th < ${rule.minTh}`;
      } else if (computedTotal < 35) {
        isFail = true;
        failReason = "Tot < 35";
      }
    }
  } else if (rule.mode === "PR_INT_VOC") {
    if (prStr === "AB") {
      isFail = true;
      failReason = "Pr AB";
    } else if (prStr !== "" && prNum < rule.minPr) {
      isFail = true;
      failReason = `Pr < ${rule.minPr}`;
    } else if (computedTotal < 35) {
      isFail = true;
      failReason = "Tot < 35";
    }
  } else {
    // TH_INT (90 + 10)
    if (thStr === "AB") {
      isFail = true;
      failReason = "Th AB";
    } else if (inStr !== "" && thStr !== "" && thNum < rule.minTh) {
      isFail = true;
      failReason = `Th < ${rule.minTh}`;
    } else if (computedTotal < 35) {
      isFail = true;
      failReason = "Tot < 35";
    }
  }

  return {
    th: thStr,
    pr: prStr,
    in: inStr,
    totalStr: String(computedTotal),
    totalNum: computedTotal,
    isFail,
    failReason
  };
}

function parse12thGroupCodeToSubjects(groupCodeStr) {
  const raw = String(groupCodeStr || "").trim().toUpperCase();
  const preset = HSC12_GROUP_PRESETS.find(p => p.code.toUpperCase() === raw || String(p.dgeGroup) === raw);
  if (preset) return { subs: preset.subs.slice(), stream: preset.stream, groupCode: preset.code };

  const parts = raw.split(/[\/,+|]+/).map(s => s.trim()).filter(Boolean);
  const matched = [];
  parts.forEach(p => {
    if (/COMP.*SCI|CS/i.test(p)) matched.push("CS");
    else if (/COMP.*APP|CA/i.test(p)) matched.push("CA");
    else if (/BUS.*MAT|BM/i.test(p)) matched.push("BM");
    else if (/ADV.*TAM|AT/i.test(p)) matched.push("AT");
    else if (/EMP.*SKILL|ES/i.test(p)) matched.push("ES");
    else if (/AGRI/i.test(p)) matched.push("AGRI");
    else if (/BME|MECH/i.test(p)) matched.push("BME");
    else if (/PHY/i.test(p)) matched.push("PHY");
    else if (/CHE/i.test(p)) matched.push("CHE");
    else if (/BIO/i.test(p)) matched.push("BIO");
    else if (/BOT/i.test(p)) matched.push("BOT");
    else if (/ZOO/i.test(p)) matched.push("ZOO");
    else if (/MAT/i.test(p)) matched.push("MAT");
    else if (/HIS/i.test(p)) matched.push("HIS");
    else if (/ECO/i.test(p)) matched.push("ECO");
    else if (/COM/i.test(p)) matched.push("COM");
    else if (/ACC/i.test(p)) matched.push("ACC");
    else if (!matched.includes("OTH1")) matched.push("OTH1");
    else matched.push("OTH2");
  });
  const uniqueSubs = Array.from(new Set(matched)).slice(0, 4);
  while (uniqueSubs.length < 4) {
    const fallbacks = ["PHY", "CHE", "BIO", "MAT", "ECO", "COM", "ACC", "CA"];
    const nxt = fallbacks.find(k => !uniqueSubs.includes(k));
    if (nxt) uniqueSubs.push(nxt); else break;
  }
  const isSci = uniqueSubs.includes("PHY") || uniqueSubs.includes("CHE") || uniqueSubs.includes("BIO") || uniqueSubs.includes("BOT");
  return {
    subs: uniqueSubs,
    stream: isSci ? "SCIENCE" : "ARTS",
    groupCode: raw || uniqueSubs.join("/")
  };
}

// isHigherSecondarySchool unified globally to accept school object or uNo

function getHssSchoolsListFor12th() {
  return (masterSchools || []).filter(s => s && s.uNo && String(s.uNo) !== "999" && Number(s.uNo) < 900 && isHigherSecondarySchool(s.uNo));
}

function getSchoolTwelveStdEmisStrength(uNo) {
  uNo = String(uNo || "").trim();
  const extra = getSchoolExtra(uNo);
  const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments)
    ? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
    : null;
  let c12 = (extra && extra.students && extra.students["12"]) ? extra.students["12"] : ((emisSch && emisSch.classes && emisSch.classes["12"]) ? emisSch.classes["12"] : {});
  if (emisSch && emisSch.classes && emisSch.classes["12"] && (Number(c12.boys || 0) + Number(c12.girls || 0) === 0)) {
    c12 = emisSch.classes["12"];
  }
  const boys = Math.max(0, Number(c12.boys || 0));
  const girls = Math.max(0, Number(c12.girls || 0));
  const tm = Math.max(0, Number(c12.tm || 0));
  const em = Math.max(0, Number(c12.em || 0));
  return { boys, girls, total: boys + girls, tm, em };
}

function autoBuildDefault12thSectionsForSchool(uNo) {
  uNo = String(uNo || "").trim();
  const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);

  const buildTeacherMapFor6Subs = (subKeys) => {
    const tMap = {};
    subKeys.forEach(sk => {
      if (uNo === "206" && ULAGAMPATTI_206_PRELOADED_12TH_TEACHERS[sk]) {
        tMap[sk] = JSON.parse(JSON.stringify(ULAGAMPATTI_206_PRELOADED_12TH_TEACHERS[sk]));
        return;
      }
      const meta = HSC12_SUBJECT_MAP[sk] || { labelEn: sk, matchRe: new RegExp(sk, "i") };
      // Prefer PG Assistant / Computer Instructor / Vocational Instructor matching subject
      let match = teachers.find(t => /PG|முதுகலை|COMP|VOC/i.test(String(t.desig || "")) && meta.matchRe.test(String(t.subject || "")));
      if (!match) match = teachers.find(t => meta.matchRe.test(String(t.subject || "")));
      tMap[sk] = {
        staffId: match ? String(match.staffId || match.id || "") : "",
        nameEn: match ? String(match.name || "") : "",
        nameTa: match ? String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")) : "",
        gender: match ? String(match.gender || "Male") : "Male",
        desig: match ? String(match.desig || "PG ASSISTANT") : "PG ASSISTANT",
        nature: match ? String(match.nature || "Regular (Govt.Salaried)") : "Regular (Govt.Salaried)",
        mobile: match ? String(match.mobile || "") : "",
        appointedSub: match ? String(match.subject || meta.labelEn) : meta.labelEn,
        pubAppear: "",
        pubPass: "",
        pubAvg: "",
        pubCentum: ""
      };
    });
    return tMap;
  };

  if (uNo === "206") {
    return [
      {
        secId: "A",
        secName: "Section A",
        medium: "TM",
        stream: "SCIENCE",
        groupCode: "PHYSICS/CHEMISTRY/COMP.SCIENCE/MATHEMATICS",
        groupSubjects: ["PHY", "CHE", "CS", "MAT"],
        teachers: buildTeacherMapFor6Subs(["LANG", "ENG", "PHY", "CHE", "CS", "MAT"])
      },
      {
        secId: "B",
        secName: "Section B",
        medium: "TM",
        stream: "SCIENCE",
        groupCode: "PHYSICS/CHEMISTRY/BIOLOGY/MATHEMATICS",
        groupSubjects: ["PHY", "CHE", "BIO", "MAT"],
        teachers: buildTeacherMapFor6Subs(["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"])
      },
      {
        secId: "C",
        secName: "Section C",
        medium: "TM",
        stream: "ARTS",
        groupCode: "ECONOMICS/COMMERCE/ACCOUNTANCY/COMP.APP",
        groupSubjects: ["ECO", "COM", "ACC", "CA"],
        teachers: buildTeacherMapFor6Subs(["LANG", "ENG", "ECO", "COM", "ACC", "CA"])
      },
      {
        secId: "D",
        secName: "Section D",
        medium: "TM",
        stream: "ARTS",
        groupCode: "HISTORY/ECONOMICS/COMMERCE/ACCOUNTANCY",
        groupSubjects: ["HIS", "ECO", "COM", "ACC"],
        teachers: buildTeacherMapFor6Subs(["LANG", "ENG", "HIS", "ECO", "COM", "ACC"])
      }
    ];
  }

  return [
    {
      secId: "A",
      secName: "Section A",
      medium: "TM",
      stream: "SCIENCE",
      groupCode: "PHYSICS/CHEMISTRY/BIOLOGY/MATHEMATICS",
      groupSubjects: ["PHY", "CHE", "BIO", "MAT"],
      teachers: buildTeacherMapFor6Subs(["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"])
    },
    {
      secId: "B",
      secName: "Section B",
      medium: "TM",
      stream: "ARTS",
      groupCode: "HISTORY/ECONOMICS/COMMERCE/ACCOUNTANCY",
      groupSubjects: ["HIS", "ECO", "COM", "ACC"],
      teachers: buildTeacherMapFor6Subs(["LANG", "ENG", "HIS", "ECO", "COM", "ACC"])
    }
  ];
}

function getSchool12thClassMasterStore(uNo) {
  uNo = String(uNo || "").trim();
  const store = getExamResultAnalysisStore();
  if (!store._classMaster12ByUNo) store._classMaster12ByUNo = {};
  if (!store._classMaster12ByUNo[uNo]) {
    const initSecs = autoBuildDefault12thSectionsForSchool(uNo);
    const initRoster = (uNo === "206")
      ? JSON.parse(JSON.stringify(ULAGAMPATTI_206_PRELOADED_12TH_STUDENTS)).map(st => {
          const copy = Object.assign({}, st);
          delete copy.marks;
          delete copy.status;
          return copy;
        })
      : [];
    store._classMaster12ByUNo[uNo] = {
      uNo: uNo,
      std: "12",
      sections: initSecs,
      roster: initRoster
    };
  }
  const cm12Obj = store._classMaster12ByUNo[uNo];
  if (!Array.isArray(cm12Obj.sections) || cm12Obj.sections.length === 0) {
    cm12Obj.sections = autoBuildDefault12thSectionsForSchool(uNo);
  }
  if (!Array.isArray(cm12Obj.roster)) {
    cm12Obj.roster = (cm12Obj.roster && typeof cm12Obj.roster === "object") ? Object.values(cm12Obj.roster).filter(Boolean) : [];
  }
  return cm12Obj;
}

function get12thTermStoreKey(termKey) {
  return (termKey || _activeMidTermTermKey || "2026_MIDTERM_2") + "__STD12";
}

function reconcileExamStudentsWithMasterV1062(store, uNo, std, termStoreKey, rec, cm) {
  if (!rec || !cm) return;
  if (!Array.isArray(rec.students)) rec.students = [];
  if (!Array.isArray(cm.roster)) cm.roster = [];
  const is12 = (String(std) === "12");
  const normNm = (s) => String((s && (s.nameEn || s.nameTa || s.name)) || "").trim().toUpperCase().replace(/\s+/g, " ");
  const normSec = (s) => String((s && s.section) || "A").trim().toUpperCase();
  const normEmis = (s) => String((s && s.emisId) || "").trim();
  const getKey = (s, i) => (typeof _studentMergeKeyV948 === "function") ? _studentMergeKeyV948(s, i) : (normEmis(s) ? ("E_" + normEmis(s)) : ("N_" + normSec(s) + "_" + normNm(s)));

  const cmDelSet = new Set(Array.isArray(cm.deletedStudentKeys) ? cm.deletedStudentKeys : []);
  const recDelSet = new Set(Array.isArray(rec.deletedStudentKeys) ? rec.deletedStudentKeys : []);
  const isDeleted = (s, i, delSet) => {
    const k = getKey(s, i);
    const em = normEmis(s);
    return (k && delSet.has(k)) || (em && delSet.has("E_" + em));
  };

  // 1) Heal Class Master roster from cm.roster + all sibling exam terms of the same standard (respecting cm.deletedStudentKeys)
  const masterList = [];
  const mKeySet = new Set();
  const mEmisSet = new Set();
  const mSecNmSet = new Set();
  const addToMaster = (s, i, pushToCm) => {
    if (!s || typeof s !== "object") return;
    const nm = normNm(s);
    const em = normEmis(s);
    if (!nm && !em) return;
    if (isDeleted(s, i, cmDelSet)) return;
    const k = getKey(s, i);
    const secNm = normSec(s) + "|" + nm;
    if ((k && mKeySet.has(k)) || (em && mEmisSet.has(em)) || (nm && mSecNmSet.has(secNm))) return;
    const clean = {
      id: s.id || "",
      rollNo: s.rollNo || "",
      grNo: s.grNo || "",
      emisId: em,
      name: s.name || "",
      nameEn: s.nameEn || "",
      nameTa: s.nameTa || "",
      gender: s.gender || "Male",
      section: s.section || "A",
      medium: s.medium || "TM",
      dob: s.dob || "",
      admNo: s.admNo || "",
      community: s.community || "",
      disability: s.disability || "None",
      groupCode: s.groupCode || ""
    };
    masterList.push(clean);
    if (k) mKeySet.add(k);
    if (em) mEmisSet.add(em);
    if (nm) mSecNmSet.add(secNm);
    if (pushToCm) cm.roster.push(Object.assign({}, clean));
  };

  cm.roster.forEach((r, i) => addToMaster(r, i, false));
  if (store && typeof store === "object") {
    Object.keys(store).forEach(tk => {
      if (tk.startsWith("_") || tk === termStoreKey) return;
      const isTk12 = tk.endsWith("__STD12");
      if ((is12 && !isTk12) || (!is12 && isTk12)) return;
      const sib = store[tk] && store[tk][uNo];
      if (sib && Array.isArray(sib.students)) {
        sib.students.forEach((s, i) => addToMaster(s, i, true));
      }
    });
  }

  // 2) Index existing students in rec.students
  const recByKey = new Map();
  const recByEmis = new Map();
  const recBySecNm = new Map();
  rec.students.forEach((st, i) => {
    if (!st || typeof st !== "object") return;
    const k = getKey(st, i);
    const em = normEmis(st);
    const nm = normNm(st);
    const secNm = normSec(st) + "|" + nm;
    if (k && !recByKey.has(k)) recByKey.set(k, st);
    if (em && !recByEmis.has(em)) recByEmis.set(em, st);
    if (nm && !recBySecNm.has(secNm)) recBySecNm.set(secNm, st);
  });

  // 3) Reconcile: sync missing demographics on existing students & append missing students from masterList (skipping deletedStudentKeys)
  masterList.forEach((r, i) => {
    if (isDeleted(r, i, recDelSet) || isDeleted(r, i, cmDelSet)) return;
    const k = getKey(r, i);
    const em = normEmis(r);
    const nm = normNm(r);
    const secNm = normSec(r) + "|" + nm;
    const existing = (k && recByKey.get(k)) || (em && recByEmis.get(em)) || (nm && recBySecNm.get(secNm)) || null;
    if (existing) {
      if (r.rollNo && !existing.rollNo) existing.rollNo = r.rollNo;
      if (r.grNo && !existing.grNo) existing.grNo = r.grNo;
      if (r.emisId && !existing.emisId) existing.emisId = r.emisId;
      if (r.name && !existing.name) existing.name = r.name;
      if (r.nameEn && !existing.nameEn) existing.nameEn = r.nameEn;
      if (r.nameTa && !existing.nameTa) existing.nameTa = r.nameTa;
      if (r.gender && !existing.gender) existing.gender = r.gender;
      if (r.medium && !existing.medium) existing.medium = r.medium;
      if (r.dob && !existing.dob) existing.dob = r.dob;
      if (r.admNo && !existing.admNo) existing.admNo = r.admNo;
      if (r.community && !existing.community) existing.community = r.community;
      if (r.disability && (!existing.disability || existing.disability === "None")) existing.disability = r.disability;
      if (r.groupCode && !existing.groupCode) existing.groupCode = r.groupCode;
    } else {
      const added = Object.assign({}, r, {
        status: "PRESENT",
        marks: is12 ? {} : { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" },
        markParts: {}
      });
      rec.students.push(added);
      if (k) recByKey.set(k, added);
      if (em) recByEmis.set(em, added);
      if (nm) recBySecNm.set(secNm, added);
    }
  });
}

function getSchool12thExamRecord(uNo, termKey) {
  uNo = String(uNo || "").trim();
  const tk12 = get12thTermStoreKey(termKey);
  const store = getExamResultAnalysisStore();
  const cm12 = getSchool12thClassMasterStore(uNo);
  if (!store[tk12]) store[tk12] = {};
  if (!store[tk12][uNo]) {
    store[tk12][uNo] = {
      uNo: uNo,
      std: "12",
      examTerm: termKey || _activeMidTermTermKey || "2026_MIDTERM_2",
      markScale: "100",
      sections: cm12.sections,
      students: cm12.roster.map(r => Object.assign({}, r, {
        status: "PRESENT",
        marks: {}
      })),
      isSubmitted: false,
      submittedAt: "",
      updatedAt: ""
    };
  }
  const rec = store[tk12][uNo];
  // v9.60: Ensure School 426 (UDISE 33230505413 - Ilayangudi HSS) C1 & C2 map to Group 2707 (ECAT: Eco, Com, Acc, Adv.Tamil)
  if (uNo === "426" && Array.isArray(cm12.sections)) {
    const p2707 = HSC12_GROUP_PRESETS.find(p => p.dgeGroup === "2707");
    if (p2707) {
      cm12.sections.forEach(s => {
        const sidUp = String(s && s.secId || "").trim().toUpperCase();
        if ((sidUp === "C1" || sidUp === "C2") && !s.groupUserEdited && s.groupCode !== p2707.code) {
          s.groupCode = p2707.code;
          s.dgeGroup = "2707";
          s.stream = p2707.stream;
          s.groupSubjects = p2707.subs.slice();
        }
      });
    }
  }
  rec.sections = cm12.sections;
  // v11.15 Auto-Reconcile: Always merge missing students from Class Master & sibling 12th terms (even when rec.students is partially populated), preserving existing marks & deletedStudentKeys!
  reconcileExamStudentsWithMasterV1062(store, uNo, "12", tk12, rec, cm12);
  if (false && uNo === "206" && !rec.marksResetByUser && Array.isArray(rec.students) && rec.students.length > 0) { // v8.6: Disabled Ulagampatti 206 preloaded marks
    const anyMarked12 = rec.students.some(st => st.marks && Object.values(st.marks).some(v => String(v || "").trim() !== ""));
    if (!anyMarked12) {
      const secMap12 = {};
      (rec.sections || []).forEach(s => { secMap12[s.secId] = s; });
      const isSp12 = isSplitMarkExamTerm(termKey);
      rec.students.forEach((st, idx) => {
        const i = idx + 1;
        const secObj = secMap12[st.section] || rec.sections[0] || { groupSubjects: ["PHY", "CHE", "BIO", "MAT"] };
        const stu6Subs = get12thSection6Subjects(secObj);
        const seed = (206 * 19 + i * 29) % 100;
        st.marks = {};
        st.markParts = {};
        stu6Subs.forEach((sk, sIdx) => {
          const rule = getSubjectSplitRule("12", sk);
          let tot = Math.min(99, 50 + ((seed * (sIdx + 2)) % 47));
          if (i === 1 && sIdx >= 2) tot = 100;
          st.marks[sk] = String(tot);
          if (isSp12) {
            if (rule.mode === "TH_PR_INT") {
              st.markParts[sk] = { th: String(Math.max(15, tot - 30)), pr: "20", in: "10" };
            } else {
              st.markParts[sk] = { th: String(Math.max(25, tot - 10)), pr: "", in: "10" };
            }
          }
        });
      });
    }
  }
  return rec;
}

function syncSchool12thClassMasterFromRecord(uNo, rec) {
  uNo = String(uNo || "").trim();
  if (!uNo || !rec) return;
  const cm12 = getSchool12thClassMasterStore(uNo);
  if (Array.isArray(rec.sections) && rec.sections.length > 0) {
    cm12.sections = rec.sections;
  }
  if (Array.isArray(rec.students)) {
    cm12.roster = rec.students.map(st => ({
      id: st.id,
      rollNo: st.rollNo,
      grNo: st.grNo || "",
      emisId: st.emisId || "",
      name: st.name || "",
      nameEn: st.nameEn || "",
      nameTa: st.nameTa || "",
      gender: st.gender || "Male",
      section: st.section || "A",
      medium: st.medium || "TM",
      dob: st.dob || "",
      admNo: st.admNo || "",
      community: st.community || "",
      disability: st.disability || "None",
      groupCode: st.groupCode || ""
    }));
  }
}

function get12thSection6Subjects(sec) {
  const gSubs = (sec && Array.isArray(sec.groupSubjects) && sec.groupSubjects.length === 4)
    ? sec.groupSubjects
    : ["PHY", "CHE", "BIO", "MAT"];
  return ["LANG", "ENG", gSubs[0], gSubs[1], gSubs[2], gSubs[3]];
}

function computeSchool12thResultAnalysis(uNo, termKey) {
  uNo = String(uNo || "").trim();
  termKey = termKey || _activeMidTermTermKey || "2026_MIDTERM_2";
  const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || { uNo, nameTa: "பள்ளி " + uNo, nameEn: "School " + uNo, block: "-", mgmt1: "1G", udiseNo: "-", hmName: "", hmTa: "", mobile: "" };
  const rec = getSchool12thExamRecord(uNo, termKey);
  const st12Emis = getSchoolTwelveStdEmisStrength(uNo);
  const students = Array.isArray(rec.students) ? rec.students : [];
  const hasStudentEntries = students.length > 0;

  let laM = 0, laF = 0;
  let abM = 0, abF = 0;
  let appM = 0, appF = 0;
  let passM = 0, passF = 0;
  let failM = 0, failF = 0;

  let count1S = 0, count2S = 0, count3S = 0, count4S = 0, count5S = 0, count6S = 0;
  let firstMarkScience = 0;
  let firstMarkArts = 0;
  let allAppearedTotal600Sum = 0;

  // In 12th Std (01_School Performance): Q4 (<=360), Q5 (361-480), Q6 (481-600) sum to Appeared (T9)!
  let rangeBelow60 = 0; // <= 360 Marks
  let range60To80 = 0;  // 361 - 480 Marks
  let rangeAbove80 = 0; // 481 - 600 Marks

  const subStats = {};
  HSC12_SUBJECTS_CATALOG.forEach(s => {
    subStats[s.key] = {
      key: s.key,
      code: s.code,
      shortEn: s.shortEn,
      labelEn: s.labelEn,
      labelTa: s.labelTa,
      stuCount: 0,
      exemption: 0,
      failed: 0,
      passed: 0,
      appeared: 0,
      markSum: 0,
      scoredCount: 0,
      avgMark: 0,
      highestMark: 0,
      lowestMark: null,
      r35_60: 0,
      r61_80: 0,
      r81_99: 0,
      centum: 0,
      singleSubFailed: 0,
      statusOk: true
    };
  });

  // Build map of sections
  const secMap = {};
  (rec.sections || []).forEach(sec => {
    secMap[sec.secId] = sec;
  });

  // Teacher-Subject aggregation map for FORM - II ( 2 ) (v9.0 Enhanced: smart multi-section consolidation by staffId / mobile / normalized name)
  const teacherSubMap = new Map();
  const normTeacherNameV90 = (s) => String(s || "")
    .replace(/^(?:திருமதி\.?|திரு\.?|செல்வி\.?|முனைவர்\.?|அருட்சகோதரி\.?|அருட்தந்தை\.?|Dr\.?|Mr\.?|Mrs\.?|Ms\.?|Miss\.?|Prof\.?)\s*/i, "")
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

  const findExisting12thTeacherBucketKey = (subKey, t) => {
    const sid = String(t.staffId || "").trim().toUpperCase();
    const mob = String(t.mobile || "").replace(/\D/g, "").slice(-10);
    const nEn = normTeacherNameV90(t.nameEn);
    const nTa = normTeacherNameV90(t.nameTa);
    for (const [k, b] of teacherSubMap.entries()) {
      if (b.subKey !== subKey) continue;
      const bt = b.teacher || {};
      const bSid = String(bt.staffId || "").trim().toUpperCase();
      const bMob = String(bt.mobile || "").replace(/\D/g, "").slice(-10);
      const bEn = normTeacherNameV90(bt.nameEn);
      const bTa = normTeacherNameV90(bt.nameTa);
      if (sid && bSid && sid === bSid) return k;
      if (mob.length === 10 && bMob.length === 10 && mob === bMob) return k;
      if (nEn && bEn && nEn === bEn) return k;
      if (nTa && bTa && nTa === bTa) return k;
    }
    return null;
  };

  const getTeacherSubBucket = (sec, subKey) => {
    const meta = HSC12_SUBJECT_MAP[subKey] || { key: subKey, code: "", labelEn: subKey, labelTa: subKey };
    const t = (sec.teachers && sec.teachers[subKey]) ? sec.teachers[subKey] : {};
    const med = sec.medium || "TM";
    const matchedKey = findExisting12thTeacherBucketKey(subKey, t);
    const coT = (subKey === "BIO" && t && t.coTeacher && typeof t.coTeacher === "object") ? t.coTeacher : null;
    const coKeyPart = (coT && (coT.staffId || coT.nameEn || coT.nameTa)) ? ("__CO_" + String(coT.staffId || normTeacherNameV90(coT.nameEn) || normTeacherNameV90(coT.nameTa)).trim()) : "";
    const tKeyId = ((String(t.staffId || "").trim() || normTeacherNameV90(t.nameEn) || normTeacherNameV90(t.nameTa) || ("SEC_" + sec.secId)) + coKeyPart).toUpperCase();
    const mapKey = matchedKey || `${subKey}__${tKeyId}`;
    if (!teacherSubMap.has(mapKey)) {
      teacherSubMap.set(mapKey, {
        mapKey,
        secIds: [sec.secId],
        mediums: [med],
        medium: med,
        subKey: subKey,
        subLabelEn: (subKey === "OTH1" || subKey === "OTH2") ? (() => {
          const gc = String(sec && sec.groupCode || "").toUpperCase();
          const dg = String(sec && sec.dgeGroup || "").trim();
          if (dg === "2981" || gc.includes("OFFICE") || gc.includes("TYPO")) return subKey === "OTH1" ? "Office Management" : "Typography";
          if (dg === "2982" || gc.includes("AUDIT")) return subKey === "OTH1" ? "Auditing (Theory)" : "Auditing (Practical)";
          if (dg === "2980" || gc.includes("AGRI")) return subKey === "OTH1" ? "Agri. Theory" : "Agri. Practical";
          if (dg === "2977" || gc.includes("NURSING")) return subKey === "OTH1" ? "Nursing (Theory)" : "Nursing (Practical)";
          if (dg === "2971" || gc.includes("BME") || gc.includes("MECH")) return subKey === "OTH1" ? "BME Theory" : "BME Practical";
          if (dg === "2972" || gc.includes("ELECTRICAL")) return subKey === "OTH1" ? "Electrical Theory" : "Electrical Practical";
          if (dg === "2973" || gc.includes("ELECTRONICS")) return subKey === "OTH1" ? "Electronics Theory" : "Electronics Practical";
          if (dg === "2602" || gc.includes("MICRO")) return "Micro-Biology";
          const appSub = String(t && t.appointedSub || "").trim();
          if (appSub && !/^(OTH1|OTH2|OTHERS|VOCATIONAL|-)$/i.test(appSub)) return appSub;
          return subKey === "OTH1" ? "Vocational Theory" : "Vocational Practical";
        })() : meta.labelEn,
        subLabelTa: meta.labelTa,
        subCode: meta.code,
        teacher: Object.assign({}, t),
        stuCount: 0,
        la: 0,
        ab: 0,
        ex: 0,
        appear: 0,
        pass: 0,
        fail: 0,
        passPct: "0%",
        markSum: 0,
        scoredCount: 0,
        avgMark: 0,
        maxMark: 0,
        minMark: null,
        r35_60: 0,
        r61_80: 0,
        r81_99: 0,
        centum: 0,
        failThisSubOnly: 0
      });
    } else {
      const b = teacherSubMap.get(mapKey);
      if (!b.secIds.includes(sec.secId)) b.secIds.push(sec.secId);
      if (b.mediums && !b.mediums.includes(med)) b.mediums.push(med);
      b.medium = b.mediums ? b.mediums.join("/") : med;
      // Preserve richest non-empty teacher metadata & Public Exam stats across merged sections
      const bt = b.teacher || {};
      ["staffId", "nameEn", "nameTa", "mobile", "desig", "pubAppear", "pubPass", "pubAvg", "pubCentum"].forEach(f => {
        if (!String(bt[f] || "").trim() && String(t[f] || "").trim()) bt[f] = t[f];
      });
      b.teacher = bt;
    }
    return teacherSubMap.get(mapKey);
  };

  // Ensure all active section subjects initialize their teacher buckets in order
  (rec.sections || []).forEach(sec => {
    get12thSection6Subjects(sec).forEach(sk => {
      getTeacherSubBucket(sec, sk);
    });
  });

  const evaluatedStudents = [];
  const singleSubFailedStudents = [];
  const slowLearnerStudents = [];
  const centumStudents = [];

  students.forEach((stu, idx) => {
    normalizeStudentNamesTaEn(stu);
    const isFem = stu.gender === "Female" || stu.gender === "F";
    const secId = (stu.section && secMap[stu.section]) ? stu.section : ((rec.sections[0] && rec.sections[0].secId) || "A");
    const secObj = secMap[secId] || rec.sections[0] || { secId: "A", medium: "TM", stream: "SCIENCE", groupSubjects: ["PHY", "CHE", "BIO", "MAT"], teachers: {} };
    const stu6Subs = get12thSection6Subjects(secObj);
    const isSciStream = secObj.stream === "SCIENCE" || stu6Subs.includes("PHY") || stu6Subs.includes("CHE");
    const attStatus = String(stu.status || "PRESENT").toUpperCase();

    stu6Subs.forEach(sk => {
      const b = getTeacherSubBucket(secObj, sk);
      b.stuCount++;
    });

    if (attStatus === "LA") {
      if (isFem) laF++; else laM++;
      stu6Subs.forEach(sk => { getTeacherSubBucket(secObj, sk).la++; });
      evaluatedStudents.push(Object.assign({}, stu, { stu6Subs, total600: "-", avgPct: "-", resultType: "LA", resultBadge: "⚪ Long Absent (LA)", failedSubs: [] }));
      return;
    }

    const marksObj = stu.marks || {};
    const allSixAb = attStatus === "AB" || stu6Subs.every(sk => {
      const raw = String(marksObj[sk] !== undefined ? marksObj[sk] : "").trim().toUpperCase();
      return raw === "AB";
    });
    if (allSixAb) {
      if (isFem) abF++; else abM++;
      stu6Subs.forEach(sk => { getTeacherSubBucket(secObj, sk).ab++; });
      evaluatedStudents.push(Object.assign({}, stu, { stu6Subs, total600: "-", avgPct: "-", resultType: "AB", resultBadge: "⚪ 6-Sub Absent (AB)", failedSubs: [] }));
      return;
    }

    // Check if student has at least one mark entered in this exam
    const hasAnyMark = stu6Subs.some(sk => String(marksObj[sk] !== undefined ? marksObj[sk] : "").trim() !== "");
    if (!hasAnyMark) {
      evaluatedStudents.push(Object.assign({}, stu, {
        stu6Subs,
        total500: "-",
        total600: "-",
        avgPct: "-",
        resultType: "PENDING",
        resultBadge: "⏳ மதிப்பெண் பதிவு நிலுவை",
        failedSubs: []
      }));
      return;
    }

    // Student Appeared!
    if (isFem) appF++; else appM++;

    let stuTotal600 = 0;
    const failedSubs = [];
    const centumSubs = [];

    const isSplit12 = isSplitMarkExamTerm(termKey);
    stu6Subs.forEach(sk => {
      const meta = HSC12_SUBJECT_MAP[sk] || { key: sk, labelEn: sk, labelTa: sk };
      const evalPart = ensureStudentSubjectMarkParts(stu, sk, "12", isSplit12);
      const rawVal = evalPart.totalStr;
      const gStat = subStats[sk];
      const cStat = getTeacherSubBucket(secObj, sk);

      gStat.stuCount++;

      if (rawVal === "EX") {
        gStat.exemption++;
        gStat.appeared++;
        cStat.ex++;
        return;
      }

      if (rawVal === "AB" || rawVal === "") {
        gStat.failed++;
        gStat.appeared++;
        // v9.60: Count partial absence (AB or blank subject mark) as AB in Subject Performance so teacher Pass % uses actual appeared!
        cStat.ab++;
        failedSubs.push({ key: sk, labelTa: meta.labelTa, labelEn: meta.labelEn, mark: "AB" });
        return;
      }

      // v11.15 Fix: Ignore non-numeric tokens ("-", "A", etc.) instead of coercing them to 0 in Min. Mark / Avg. Mark
      if (isNaN(Number(rawVal))) {
        gStat.failed++;
        gStat.appeared++;
        if (cStat) cStat.ab++;
        failedSubs.push({ key: sk, labelTa: (meta && meta.labelTa) || sk, labelEn: (meta && meta.labelEn) || sk, mark: "AB" });
        return;
      }
      let numMark = Math.max(0, Math.min(100, Math.round(Number(rawVal))));

      stuTotal600 += numMark;
      gStat.appeared++;
      gStat.markSum += numMark;
      gStat.scoredCount++;
      if (numMark > gStat.highestMark) gStat.highestMark = numMark;
      if (gStat.lowestMark === null || numMark < gStat.lowestMark) gStat.lowestMark = numMark;

      cStat.appear++;
      cStat.markSum += numMark;
      cStat.scoredCount++;
      if (numMark > cStat.maxMark) cStat.maxMark = numMark;
      if (cStat.minMark === null || numMark < cStat.minMark) cStat.minMark = numMark;

      if (!evalPart.isFail && numMark >= 35) {
        gStat.passed++;
        cStat.pass++;
        if (numMark <= 60) { gStat.r35_60++; cStat.r35_60++; }
        else if (numMark <= 80) { gStat.r61_80++; cStat.r61_80++; }
        else if (numMark <= 99) { gStat.r81_99++; cStat.r81_99++; }
        else if (numMark === 100) {
          gStat.centum++;
          cStat.centum++;
          centumSubs.push(meta.labelTa);
        }
      } else {
        gStat.failed++;
        cStat.fail++;
        const dispFailMark = evalPart.failReason && evalPart.failReason.startsWith("Th <")
          ? `${numMark} (${evalPart.failReason})`
          : numMark;
        failedSubs.push({ key: sk, labelTa: meta.labelTa, labelEn: meta.labelEn, mark: dispFailMark });
      }
    });

    allAppearedTotal600Sum += stuTotal600;
    if (isSciStream) {
      if (stuTotal600 > firstMarkScience) firstMarkScience = stuTotal600;
    } else {
      if (stuTotal600 > firstMarkArts) firstMarkArts = stuTotal600;
    }

    // Categorize Appeared student into Total Mark Range (<=360, 361-480, 481-600) matching 01_School Performance rm2
    if (stuTotal600 <= 360) rangeBelow60++;
    else if (stuTotal600 <= 480) range60To80++;
    else rangeAbove80++;

    if (centumSubs.length > 0) {
      centumStudents.push({
        rollNo: stu.rollNo || String(idx + 1),
        name: stu.name || "-",
        gender: isFem ? "Female" : "Male",
        section: secId,
        total500: stuTotal600,
        total600: stuTotal600,
        centumSubs: centumSubs
      });
    }

    const fCount = failedSubs.length;
    if (fCount === 0) {
      if (isFem) passF++; else passM++;
      evaluatedStudents.push(Object.assign({}, stu, {
        stu6Subs,
        total500: stuTotal600,
        total600: stuTotal600,
        avgPct: (stuTotal600 / 6).toFixed(1),
        resultType: "PASS",
        resultBadge: `🟢 தேர்ச்சி (${stuTotal600}/600)`,
        failedSubs: []
      }));
    } else {
      if (isFem) failF++; else failM++;
      if (fCount === 1) {
        count1S++;
        const onlySub = failedSubs[0].key;
        if (subStats[onlySub]) subStats[onlySub].singleSubFailed++;
        getTeacherSubBucket(secObj, onlySub).failThisSubOnly++;
        singleSubFailedStudents.push({
          rollNo: stu.rollNo || String(idx + 1),
          name: stu.name || "-",
          gender: isFem ? "Female" : "Male",
          section: secId,
          failedSubKey: onlySub,
          failedSubLabel: failedSubs[0].labelTa,
          failedMark: failedSubs[0].mark,
          total500: stuTotal600,
          total600: stuTotal600
        });
      } else if (fCount === 2) count2S++;
      else if (fCount === 3) count3S++;
      else if (fCount === 4) count4S++;
      else if (fCount === 5) count5S++;
      else count6S++;

      slowLearnerStudents.push({
        rollNo: stu.rollNo || String(idx + 1),
        name: stu.name || "-",
        gender: isFem ? "Female" : "Male",
        section: secId,
        failedCount: fCount,
        failedSummary: failedSubs.map(x => `${x.labelEn}(${x.mark})`).join(", "),
        total500: stuTotal600,
        total600: stuTotal600
      });

      evaluatedStudents.push(Object.assign({}, stu, {
        stu6Subs,
        total500: stuTotal600,
        total600: stuTotal600,
        avgPct: (stuTotal600 / 6).toFixed(1),
        resultType: fCount === 1 ? "FAIL_1S" : "FAIL",
        resultBadge: fCount === 1
          ? `🟠 1-பாடம் தேர்ச்சி பெறாதவர்கள்: ${failedSubs[0].labelEn} (${failedSubs[0].mark})`
          : `🔴 தோல்வி (${fCount} பாடங்கள்)`,
        failedSubs: failedSubs
      }));
    }
  });

  // Finalize 21 subject averages & R5 status
  HSC12_SUBJECTS_CATALOG.forEach(s => {
    const g = subStats[s.key];
    g.avgMark = g.scoredCount > 0 ? Math.round(g.markSum / g.scoredCount) : 0;
    const passedBucketsSum = g.r35_60 + g.r61_80 + g.r81_99 + g.centum;
    const centumRuleOk = (g.highestMark === 100 && g.centum > 0) || (g.highestMark < 100 && g.centum === 0);
    g.statusOk = ((passedBucketsSum + g.failed + g.exemption) === g.appeared) && centumRuleOk;
  });

  // Finalize F2_2 rows (only subjects with students > 0)
  const f2Rows = [];
  let f2Sno = 1;
  teacherSubMap.forEach(c => {
    if (c.stuCount === 0 && (rec.sections || []).length > 2) return;
    c.sno = f2Sno++;
    c.secId = c.secIds.join(",");
    c.avgMark = c.scoredCount > 0 ? Math.round(c.markSum / c.scoredCount) : 0;
    c.passPct = formatRaPassPct(c.pass, c.appear, "0%");
    if (c.minMark === null) c.minMark = "-";
    const t = c.teacher || {};
    const pubApp = Number(t.pubAppear || 0);
    const pubPass = Number(t.pubPass || 0);
    c.pubPassPct = (pubApp > 0 && pubPass >= 0) ? formatRaPassPct(pubPass, pubApp, "") : "";
    f2Rows.push(c);
  });

  const rosterM = students.filter(s => s.gender !== "Female" && s.gender !== "F").length;
  const rosterF = students.filter(s => s.gender === "Female" || s.gender === "F").length;
  const emisM = hasStudentEntries ? rosterM : st12Emis.boys;
  const emisF = hasStudentEntries ? rosterF : st12Emis.girls;
  const emisT = emisM + emisF;

  const laT = laM + laF;
  const abT = abM + abF;
  const appT = appM + appF;
  const passT = passM + passF;
  const failT = failM + failF;
  const passPctNum = appT > 0 ? ((passT / appT) * 100) : 0;
  const passPctStr = appT > 0 ? formatRaPassPct(passT, appT, "0%") : "0%";

  const schoolFirstMark = Math.max(firstMarkScience, firstMarkArts);
  const schoolAvgMark100 = appT > 0 ? Math.round(allAppearedTotal600Sum / (appT * 6)) : 0;
  const schoolAvgMark600 = appT > 0 ? Math.round(allAppearedTotal600Sum / appT) : 0;
  const rangeTotal = rangeBelow60 + range60To80 + rangeAbove80;

  // 5 Tally Verifications matching 01_School Performance (R1, R2, R3, R4, R5)
  const sumFailedBuckets = count1S + count2S + count3S + count4S + count5S + count6S;
  const r1Tallied = (sumFailedBuckets === failT);
  const r2Tallied = (rangeTotal === appT);
  const totalSubFailuresCount = HSC12_SUBJECTS_CATALOG.reduce((acc, s) => acc + subStats[s.key].failed, 0);
  const weightedSubFailures = (1 * count1S) + (2 * count2S) + (3 * count3S) + (4 * count4S) + (5 * count5S) + (6 * count6S);
  const r3Tallied = (totalSubFailuresCount === weightedSubFailures);
  const sumSingleSubBySub = HSC12_SUBJECTS_CATALOG.reduce((acc, s) => acc + subStats[s.key].singleSubFailed, 0);
  const r4Tallied = (sumSingleSubBySub === count1S);
  const allSubStatusOk = HSC12_SUBJECTS_CATALOG.every(s => subStats[s.key].statusOk);

  return {
    std: "12",
    uNo,
    sch,
    rec,
    termMeta: EXAM_RESULT_TERMS_META[termKey] || EXAM_RESULT_TERMS_META["2026_MIDTERM_2"],
    hasStudentEntries,
    emis: { m: emisM, f: emisF, t: emisT, origBoys: st12Emis.boys, origGirls: st12Emis.girls, origTotal: st12Emis.total },
    la: { m: laM, f: laF, t: laT },
    ab: { m: abM, f: abF, t: abT },
    hb: { m: 0, f: 0, t: 0 },
    appeared: { m: appM, f: appF, t: appT },
    passed: { m: passM, f: passF, t: passT },
    failed: { m: failM, f: failF, t: failT },
    passPctNum,
    passPctStr,
    failedSubCounts: { s1: count1S, s2: count2S, s3: count3S, s4: count4S, s5: count5S, s6: count6S, total: sumFailedBuckets },
    firstMarkScience,
    firstMarkArts,
    schoolFirstMark,
    schoolAvgMark100,
    schoolAvgMark600,
    totalMarkRanges: { below60: rangeBelow60, r60_80: range60To80, above80: rangeAbove80, total: rangeTotal },
    subStats,
    totalSubFailuresCount,
    weightedSubFailures,
    sumSingleSubBySub,
    tallies: {
      r1: r1Tallied,
      r2: r2Tallied,
      r3: r3Tallied,
      r4: r4Tallied,
      subOk: allSubStatusOk,
      allTallied: Boolean(hasStudentEntries && r1Tallied && r2Tallied && r3Tallied && r4Tallied && allSubStatusOk)
    },
    f2Rows,
    evaluatedStudents,
    singleSubFailedStudents,
    slowLearnerStudents,
    centumStudents
  };
}

async function refreshAdminResultAnalysisFromD1V1022() {
  const btn = document.getElementById("admRaForceD1RefreshBtn");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ D1 ஏற்றுகிறது..."; }
  try {
    if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear();
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
      await window.refreshWorkerSessionTokenV88(role, "ALL", true);
    }
    if (window.CEOSVG_API_CLIENT && typeof window.CEOSVG_API_CLIENT.loadSlice === "function") {
      await window.CEOSVG_API_CLIENT.loadSlice("resultAnalysis", true);
    }
    if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
    if (typeof showToast === "function") showToast("✅ Cloudflare D1 தேர்ச்சிப் பகுப்பாய்வுத் தரவு புதிதாக ஏற்றப்பட்டது!", "#16a34a");
  } catch (e) {
    if (typeof showToast === "function") showToast("⚠️ D1 தரவு புதுப்பிப்பதில் பிழை: " + (e && e.message ? e.message : e), "#dc2626");
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "🔄 Refresh D1"; }
  }
}

async function inspectSingleSchoolRaInD1V1023(prefillUNo) {
  const rawUNo = (prefillUNo !== undefined && prefillUNo !== null)
    ? String(prefillUNo)
    : prompt("ஆய்வு செய்ய வேண்டிய பள்ளியின் U.No எண்ணை உள்ளிடவும் (எ.கா. 434):", "434");
  const uNo = String(rawUNo || "").trim();
  if (!uNo) return;
  try {
    if (typeof showToast === "function") showToast(`🔍 U.No ${uNo} D1 தரவு ஆய்வு செய்யப்படுகிறது...`, "#0284c7");
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
      await window.refreshWorkerSessionTokenV88(role, "ALL", true);
    }
    const uEnc = encodeURIComponent(uNo);
    const workerBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const tokNow = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const fbHdrs = tokNow ? { "Authorization": "Bearer " + tokNow, "X-CEOSVG-Token": tokNow } : {};
    const [rNode, rSnap, rLegacy, rFbWrap] = await Promise.all([
      fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno/" + uEnc)).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/backup_prev/ra/" + uEnc)).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1")).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null),
      fetch(`${workerBase}/__fb/inspect_ra?uNo=${uEnc}`, { method: "GET", headers: fbHdrs }).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null)
    ]);
    const countPktStats = (pkt) => {
      if (!pkt || typeof pkt !== "object") return { totalStu: 0, totalMarked: 0, termLines: [] };
      const terms = (pkt.terms && typeof pkt.terms === "object") ? pkt.terms : {};
      let totalStu = 0, totalMarked = 0;
      const termLines = [];
      Object.keys(terms).forEach(tk => {
        const rec = terms[tk] || {};
        const stus = Array.isArray(rec.students) ? rec.students : Object.values(rec.students || {}).filter(Boolean);
        const marked = stus.filter(s => s && s.marks && Object.values(s.marks).some(v => String(v || "").trim() !== "")).length;
        totalStu += stus.length;
        totalMarked += marked;
        termLines.push(`   - ${tk}: மாணவர்கள்=${stus.length}, மதிப்பெண்=${marked}, Submitted=${Boolean(rec.isSubmitted)}`);
      });
      return { totalStu, totalMarked, termLines };
    };
    const d1Stats = countPktStats(rNode);
    const snapPkt = (rSnap && typeof rSnap === "object") ? rSnap : null;
    const snapStats = countPktStats(snapPkt);
    const fbPkt = (rFbWrap && rFbWrap.ok && rFbWrap.found && rFbWrap.data && typeof rFbWrap.data === "object") ? rFbWrap.data : null;
    const fbStats = countPktStats(fbPkt);

    const lines = [];
    lines.push(`🏫 பள்ளி U.No: ${uNo} — Cloudflare D1 & Firebase Backup ஆய்வு`);
    lines.push("------------------------------------------------");
    if (!rNode || typeof rNode !== "object") {
      lines.push("❌ D1 முதன்மைக் கோப்பு: தரவு இல்லை (null)");
    } else {
      const cm10 = rNode.cm10 || rNode.classMaster || null;
      const cm12 = rNode.cm12 || rNode.classMaster12 || null;
      const cm10Secs = cm10 && Array.isArray(cm10.sections) ? cm10.sections.length : 0;
      const cm10Ros = cm10 && Array.isArray(cm10.roster) ? cm10.roster.length : 0;
      const cm12Secs = cm12 && Array.isArray(cm12.sections) ? cm12.sections.length : 0;
      const cm12Ros = cm12 && Array.isArray(cm12.roster) ? cm12.roster.length : 0;
      lines.push(`✅ D1 கோப்பு | கடைசி மாற்றம்: ${rNode.updatedAt || "தெரியவில்லை"}`);
      lines.push(`• 10th CM: ${cm10Secs} பிரிவுகள், ${cm10Ros} மாணவர்கள் | 12th CM: ${cm12Secs} பிரிவுகள், ${cm12Ros} மாணவர்கள்`);
      if (d1Stats.termLines.length === 0) lines.push("• D1 தேர்வுப் பதிவுகள்: 0 (காலியாக உள்ளது)");
      else { lines.push(`• D1 தேர்வுப் பதிவுகள் (${d1Stats.termLines.length}):`); d1Stats.termLines.forEach(l => lines.push(l)); }
    }
    lines.push("------------------------------------------------");
    if (snapPkt) {
      lines.push(`🛡️ D1 Auto-Snapshot (backup_prev): உள்ளது! (நேரம்=${snapPkt.updatedAt || "-"}, மாணவர்கள்=${snapStats.totalStu}, மதிப்பெண்=${snapStats.totalMarked})`);
    } else {
      lines.push("🛡️ D1 Auto-Snapshot (backup_prev): அடுத்த சேமிப்பின்போது தானாக உருவாகும்.");
    }
    if (fbPkt) {
      lines.push(`☁️ Firebase RTDB Backup: கிடைத்தது! (மொத்த மாணவர் பதிவுகள்=${fbStats.totalStu}, மதிப்பெண்=${fbStats.totalMarked})`);
      fbStats.termLines.forEach(l => lines.push(l));
    } else if (rFbWrap && rFbWrap.error) {
      lines.push(`ℹ️ Firebase Backup நிலை: ${rFbWrap.error} (Worker v11.15 புதுப்பித்த பின் இயங்கும்)`);
    } else {
      lines.push("ℹ️ Firebase Backup: கூடுதல் தரவு இல்லை அல்லது Worker v11.15 இன்னும் deploy செய்யப்படவில்லை.");
    }
    // Check legacy store in D1 for any recoverable copy
    let legacyPktTerms = {};
    let legacyFoundTerms = [];
    if (rLegacy && typeof rLegacy === "object") {
      Object.keys(rLegacy).forEach(tk => {
        if (tk.startsWith("_")) return;
        const rec = rLegacy[tk] && rLegacy[tk][uNo];
        if (rec && typeof rec === "object") {
          const stus = Array.isArray(rec.students) ? rec.students : Object.values(rec.students || {}).filter(Boolean);
          if (stus.length > 0) {
            legacyFoundTerms.push(`${tk} (${stus.length})`);
            legacyPktTerms[tk] = rec;
          }
        }
      });
    }
    if (legacyFoundTerms.length > 0) {
      lines.push(`♻️ Legacy D1 Store: ${legacyFoundTerms.join(", ")}`);
    }

    const canRestoreFromSnap = Boolean(snapPkt && (snapStats.totalMarked > d1Stats.totalMarked || snapStats.totalStu > d1Stats.totalStu));
    const canRestoreFromFb = Boolean(fbPkt && (fbStats.totalMarked > d1Stats.totalMarked || fbStats.totalStu > d1Stats.totalStu));
    const canRestoreFromLegacy = Boolean(legacyFoundTerms.length > 0 && d1Stats.totalStu === 0);
    if (canRestoreFromSnap || canRestoreFromFb || canRestoreFromLegacy) {
      lines.push("------------------------------------------------");
      lines.push("♻️ Auto-Snapshot / காப்பு நகலில் கூடுதல் தரவு உள்ளது! இப்போதே Cloudflare D1-க்கு பாதுகாப்பாக மீட்டெடுக்கவா?");
      if (confirm(lines.join("\n"))) {
        const curStore = getExamResultAnalysisStore();
        let mergedStore = curStore;
        if (canRestoreFromSnap && typeof deepMergeExamResultAnalysisStore === "function") {
          mergedStore = deepMergeExamResultAnalysisStore(mergedStore, null, { [uNo]: snapPkt });
        }
        if (canRestoreFromFb && typeof deepMergeExamResultAnalysisStore === "function") {
          mergedStore = deepMergeExamResultAnalysisStore(mergedStore, null, { [uNo]: fbPkt });
        }
        if (canRestoreFromLegacy && typeof deepMergeExamResultAnalysisStore === "function") {
          mergedStore = deepMergeExamResultAnalysisStore(mergedStore, null, { [uNo]: { uNo, terms: legacyPktTerms } });
        }
        _examResultAnalysisStoreCache = mergedStore;
        safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", mergedStore, true);
        const restoredTerms = {};
        Object.keys(mergedStore).forEach(tk => {
          if (!tk.startsWith("_") && mergedStore[tk] && mergedStore[tk][uNo]) restoredTerms[tk] = mergedStore[tk][uNo];
        });
        const restoredPkt = {
          uNo,
          updatedAt: new Date().toISOString(),
          cm10: (mergedStore._classMasterByUNo && mergedStore._classMasterByUNo[uNo]) || (rNode && rNode.cm10) || null,
          cm12: (mergedStore._classMaster12ByUNo && mergedStore._classMaster12ByUNo[uNo]) || (rNode && rNode.cm12) || null,
          terms: restoredTerms
        };
        await fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno/" + uEnc), {
          method: "PUT",
          headers: Object.assign({ "Content-Type": "application/json" }, fbHdrs),
          body: JSON.stringify(restoredPkt)
        });
        if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.delete("ceosvg_live/exam_result_analysis_by_uno");
        if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
        if (typeof showToast === "function") showToast(`✅ U.No ${uNo} தரவு காப்பு நகலிலிருந்து D1-க்கு பாதுகாப்பாக மீட்டெடுக்கப்பட்டது!`, "#16a34a", true);
      }
    } else {
      alert(lines.join("\n"));
    }
  } catch (e) {
    alert("⚠️ D1 ஆய்வுப் பிழை: " + (e && e.message ? e.message : e));
  }
}


let _pendingRestoreUNoV1025 = "434";
function triggerStreamingJsonBackupRestoreV1025() {
  const raw = prompt("Firebase JSON Backup கோப்பிலிருந்து மீட்டெடுக்க வேண்டிய பள்ளியின் U.No எண்ணை உள்ளிடவும் (எ.கா. 434):", _pendingRestoreUNoV1025 || "434");
  const uNo = String(raw || "").trim();
  if (!uNo) return;
  _pendingRestoreUNoV1025 = uNo;
  const inp = document.getElementById("admRaStreamingJsonInputV1025");
  if (inp) { inp.value = ""; inp.click(); }
}

// v11.15 Ultra-Low-RAM Streaming JSON Extractor (handles 349 MB+ Firebase RTDB exports without crashing browser!)
async function extractSchoolRaFromLargeJsonFileV1025(file, targetUNo, onProgress) {
  const cleanU = String(targetUNo || "").trim();
  const CHUNK_BYTES = 4 * 1024 * 1024; // 4 MB chunks
  const totalSize = file.size || 0;
  const decoder = new TextDecoder("utf-8");

  // Fast path for small files (< 20 MB)
  if (totalSize > 0 && totalSize < 20 * 1024 * 1024) {
    if (onProgress) onProgress(50, "சிறிய JSON கோப்பு படிக்கப்படுகிறது...");
    const txt = await file.text();
    const obj = JSON.parse(txt);
    if (obj && typeof obj === "object") {
      if (String(obj.uNo || "") === cleanU && (obj.terms || obj.cm10 || obj.cm12)) return obj;
      const rootLive = obj.ceosvg_live || obj;
      const byUno = rootLive && rootLive.exam_result_analysis_by_uno;
      if (byUno && typeof byUno === "object") {
        if (byUno[cleanU] && typeof byUno[cleanU] === "object") return byUno[cleanU];
        if (Array.isArray(byUno)) {
          const hit = byUno.find(x => x && String(x.uNo || "") === cleanU);
          if (hit) return hit;
        }
      }
    }
    return null;
  }

  // Streaming path for huge files (20 MB .. 1 GB+): locate "exam_result_analysis_by_uno" and scan children one by one
  let offset = 0;
  let state = "FIND_SECTION"; // FIND_SECTION -> FIND_CONTAINER -> SCAN_CHILDREN -> DONE
  let containerType = ""; // "{" or "["
  let tailBuf = "";
  let inStr = false;
  let esc = false;
  let depth = 0; // depth inside exam_result_analysis_by_uno container (0 = top of container, 1 = inside a school object)
  let currentKey = "";
  let capturingKey = false;
  let keyBuf = "";
  let expectKeyColon = false;
  let childCapture = false;
  let childParts = [];
  let foundObj = null;

  const anchor = '"exam_result_analysis_by_uno"';
  const uNoMarker1 = `"uNo":"${cleanU}"`;
  const uNoMarker2 = `"uNo": "${cleanU}"`;
  const uNoMarker3 = `"uNo":${cleanU}`;

  while (offset < totalSize && !foundObj) {
    const end = Math.min(offset + CHUNK_BYTES, totalSize);
    const ab = await file.slice(offset, end).arrayBuffer();
    const chunkStr = decoder.decode(ab, { stream: end < totalSize });
    offset = end;

    if (onProgress) {
      const pct = Math.min(99, Math.round((offset / totalSize) * 100));
      onProgress(pct, `${pct}% (${(offset / 1048576).toFixed(0)} / ${(totalSize / 1048576).toFixed(0)} MB)`);
      await new Promise(r => setTimeout(r, 0)); // keep UI responsive
    }

    let str = chunkStr;
    let i = 0;

    if (state === "FIND_SECTION") {
      const combined = tailBuf + chunkStr;
      const idx = combined.indexOf(anchor);
      if (idx === -1) {
        tailBuf = combined.slice(-anchor.length - 8);
        continue;
      }
      str = combined.slice(idx + anchor.length);
      tailBuf = "";
      state = "FIND_CONTAINER";
      i = 0;
    }

    if (state === "FIND_CONTAINER") {
      while (i < str.length) {
        const ch = str[i++];
        if (ch === "{" || ch === "[") {
          containerType = ch;
          state = "SCAN_CHILDREN";
          depth = 0;
          inStr = false;
          esc = false;
          break;
        }
      }
      if (state !== "SCAN_CHILDREN") continue;
    }

    if (state === "SCAN_CHILDREN") {
      let capStart = childCapture ? i : -1;
      for (; i < str.length; i++) {
        const ch = str[i];
        if (inStr) {
          if (esc) { esc = false; }
          else if (ch === "\\") { esc = true; }
          else if (ch === '"') {
            inStr = false;
            if (capturingKey) {
              currentKey = keyBuf;
              capturingKey = false;
              expectKeyColon = true;
            }
          } else if (capturingKey && keyBuf.length < 40) {
            keyBuf += ch;
          }
          continue;
        }

        if (ch === '"') {
          inStr = true;
          if (depth === 0 && containerType === "{" && !expectKeyColon) {
            capturingKey = true;
            keyBuf = "";
          }
          continue;
        }

        if (depth === 0) {
          if (ch === ":") {
            // Key followed by value
            continue;
          }
          if (ch === ",") {
            currentKey = "";
            expectKeyColon = false;
            continue;
          }
          if (ch === "{" ) {
            depth = 1;
            // Capture if object key matches targetUNo OR if container is an Array (Firebase numeric array export!)
            if (containerType === "[" || currentKey === cleanU) {
              childCapture = true;
              childParts = [];
              capStart = i;
            } else {
              childCapture = false;
            }
            continue;
          }
          if ((containerType === "{" && ch === "}") || (containerType === "[" && ch === "]")) {
            state = "DONE";
            break;
          }
        } else {
          if (ch === "{") {
            depth++;
          } else if (ch === "}") {
            depth--;
            if (depth === 0) {
              if (childCapture) {
                childParts.push(str.slice(capStart, i + 1));
                const fullChild = childParts.join("");
                childParts = [];
                childCapture = false;
                capStart = -1;
                if (currentKey === cleanU || fullChild.includes(uNoMarker1) || fullChild.includes(uNoMarker2) || fullChild.includes(uNoMarker3)) {
                  try {
                    const parsed = JSON.parse(fullChild);
                    if (parsed && typeof parsed === "object" && (currentKey === cleanU || String(parsed.uNo || "") === cleanU)) {
                      foundObj = parsed;
                      break;
                    }
                  } catch (pe) {}
                }
              }
              currentKey = "";
              expectKeyColon = false;
            }
          }
        }
      }
      if (childCapture && capStart >= 0 && capStart < str.length) {
        childParts.push(str.slice(capStart));
      }
      if (state === "DONE") break;
    }
  }
  return foundObj;
}

async function handleStreamingJsonBackupFileV1025(inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const uNo = String(_pendingRestoreUNoV1025 || "434").trim();
  const btn = document.getElementById("admRaRestoreJsonBtn");
  const origTxt = btn ? btn.textContent : "📂 JSON Backup மீட்பு";
  if (btn) { btn.disabled = true; btn.textContent = "⏳ 0% ஆய்வு..."; }
  try {
    const pkt = await extractSchoolRaFromLargeJsonFileV1025(file, uNo, (pct, msg) => {
      if (btn) btn.textContent = `⏳ ${pct}% ஆய்வு...`;
    });
    if (!pkt || typeof pkt !== "object") {
      alert(`❌ "${file.name}" கோப்பில் U.No ${uNo} பள்ளியின் exam_result_analysis_by_uno தரவு கிடைக்கவில்லை.`);
      return;
    }
    if (!pkt.cm10 && pkt.classMaster) pkt.cm10 = pkt.classMaster;
    if (!pkt.cm12 && pkt.classMaster12) pkt.cm12 = pkt.classMaster12;
    const cm10Secs = pkt.cm10 && Array.isArray(pkt.cm10.sections) ? pkt.cm10.sections.length : 0;
    const cm10Ros = pkt.cm10 && Array.isArray(pkt.cm10.roster) ? pkt.cm10.roster.length : 0;
    const cm12Secs = pkt.cm12 && Array.isArray(pkt.cm12.sections) ? pkt.cm12.sections.length : 0;
    const cm12Ros = pkt.cm12 && Array.isArray(pkt.cm12.roster) ? pkt.cm12.roster.length : 0;
    const terms = (pkt.terms && typeof pkt.terms === "object") ? pkt.terms : {};
    const termLines = [];
    let totalStu = 0, totalMarked = 0;
    Object.keys(terms).forEach(tk => {
      const rec = terms[tk] || {};
      const stus = Array.isArray(rec.students) ? rec.students : Object.values(rec.students || {}).filter(Boolean);
      const marked = stus.filter(s => s && s.marks && Object.values(s.marks).some(v => String(v || "").trim() !== "")).length;
      totalStu += stus.length;
      totalMarked += marked;
      termLines.push(`   - ${tk}: மாணவர்கள்=${stus.length}, மதிப்பெண்=${marked}, Submitted=${Boolean(rec.isSubmitted)}`);
    });
    const summary = [
      `✅ Firebase JSON Backup-இல் U.No ${uNo} தரவு வெற்றிகரமாகக் கிடைத்தது!`,
      `கோப்பு: ${file.name} (${(file.size / 1048576).toFixed(1)} MB)`,
      `கடைசி மாற்றம் (Backup updatedAt): ${pkt.updatedAt || "-"}`,
      `------------------------------------------------`,
      `• 10th Class Master: ${cm10Secs} பிரிவுகள், ${cm10Ros} மாணவர்கள்`,
      `• 12th Class Master: ${cm12Secs} பிரிவுகள், ${cm12Ros} மாணவர்கள்`,
      `• தேர்வுப் பதிவுகள் (${termLines.length}) — மொத்த மாணவர் பதிவுகள்: ${totalStu}, மதிப்பெண்: ${totalMarked}:`,
      ...termLines,
      `------------------------------------------------`,
      `♻️ மற்ற 281 பள்ளிகளைத் தொடாமல், U.No ${uNo} தரவை மட்டும் இப்போது Cloudflare D1-க்குப் பாதுகாப்பாக மீட்டெடுக்கவா?`
    ].join("\n");
    if (!confirm(summary)) return;

    if (btn) btn.textContent = "⏳ D1-இல் சேமிக்கிறது...";
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
      await window.refreshWorkerSessionTokenV88(role, "ALL", true);
    }
    const tokNow = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const hdrs = { "Content-Type": "application/json" };
    if (tokNow) { hdrs["Authorization"] = "Bearer " + tokNow; hdrs["X-CEOSVG-Token"] = tokNow; }

    pkt.uNo = uNo;
    pkt.updatedAt = new Date().toISOString();
    pkt.restoredFromBackupAt = pkt.updatedAt;
    const uEnc = encodeURIComponent(uNo);
    const putResp = await fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno/" + uEnc), {
      method: "PUT",
      headers: hdrs,
      body: JSON.stringify(pkt)
    });
    if (!putResp || !putResp.ok) {
      throw new Error("Cloudflare D1 PUT தோல்வி (HTTP " + (putResp ? putResp.status : "0") + ")");
    }
    // Update local memory + clear collection cache + re-render Admin dashboard
    if (typeof deepMergeExamResultAnalysisStore === "function") {
      const curStore = getExamResultAnalysisStore();
      _examResultAnalysisStoreCache = deepMergeExamResultAnalysisStore(curStore, null, { [uNo]: pkt });
      safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", _examResultAnalysisStoreCache, true);
    }
    if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear();
    if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
    if (typeof showToast === "function") showToast(`✅ U.No ${uNo} (${totalMarked} மதிப்பெண் பதிவுகள்) Cloudflare D1-க்கு வெற்றிகரமாக மீட்டெடுக்கப்பட்டது!`, "#16a34a", true);
    alert(`✅ மீட்பு நிறைவடைந்தது!\n\nU.No ${uNo} தரவு (${termLines.length} தேர்வுகள், ${totalMarked} மாணவர் மதிப்பெண் பதிவுகள்) Cloudflare D1-இல் வெற்றிகரமாகப் பதிவேற்றப்பட்டுவிட்டது.`);
  } catch (e) {
    alert("⚠️ JSON Backup மீட்புப் பிழை: " + (e && e.message ? e.message : e));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = origTxt; }
    if (inputEl) inputEl.value = "";
  }
}


let _pendingEbsRestoreUNoV1027 = "802";
function triggerStreamingEbsJsonRestoreV1027() {
  const raw = prompt("விடுபட்ட EBS பதிவுகளை மட்டும் மீட்டெடுக்க வேண்டிய பள்ளியின் U.No எண்ணை உள்ளிடவும்\n(எ.கா. 802 = சாம்பவிகா மேல்நிலைப்பள்ளி இராகினிப்பட்டி):", _pendingEbsRestoreUNoV1027 || "802");
  const uNo = String(raw || "").trim();
  if (!uNo) return;
  _pendingEbsRestoreUNoV1027 = uNo;
  const inp = document.getElementById("admEbsStreamingJsonInputV1027");
  if (inp) { inp.value = ""; inp.click(); }
}

// v11.15 Generic 4 MB Streaming Section Extractor (reuses low-RAM streaming for ebs_2026_27 & school_extra on 349 MB+ JSON)
async function extractSchoolSectionFromLargeJsonV1027(file, sectionName, targetUNo, onProgress) {
  const cleanU = String(targetUNo || "").trim();
  const CHUNK_BYTES = 4 * 1024 * 1024;
  const totalSize = file.size || 0;
  const decoder = new TextDecoder("utf-8");

  if (totalSize > 0 && totalSize < 20 * 1024 * 1024) {
    const txt = await file.text();
    const obj = JSON.parse(txt);
    const rootLive = (obj && obj.ceosvg_live) ? obj.ceosvg_live : obj;
    const sec = rootLive && rootLive[sectionName];
    if (sec && typeof sec === "object") {
      if (sec[cleanU] && typeof sec[cleanU] === "object") return sec[cleanU];
      if (Array.isArray(sec)) {
        const hit = sec.find(x => x && String(x.uNo || "") === cleanU);
        if (hit) return hit;
      }
    }
    return null;
  }

  let offset = 0;
  let state = "FIND_SECTION";
  let containerType = "";
  let tailBuf = "";
  let inStr = false;
  let esc = false;
  let depth = 0;
  let currentKey = "";
  let capturingKey = false;
  let keyBuf = "";
  let expectKeyColon = false;
  let childCapture = false;
  let childParts = [];
  let foundObj = null;

  const anchor = `"${sectionName}"`;
  const uNoMarker1 = `"uNo":"${cleanU}"`;
  const uNoMarker2 = `"uNo": "${cleanU}"`;
  const uNoMarker3 = `"uNo":${cleanU}`;

  while (offset < totalSize && !foundObj) {
    const end = Math.min(offset + CHUNK_BYTES, totalSize);
    const ab = await file.slice(offset, end).arrayBuffer();
    const chunkStr = decoder.decode(ab, { stream: end < totalSize });
    offset = end;

    if (onProgress) {
      const pct = Math.min(99, Math.round((offset / totalSize) * 100));
      onProgress(pct);
      await new Promise(r => setTimeout(r, 0));
    }

    let str = chunkStr;
    let i = 0;
    if (state === "FIND_SECTION") {
      const combined = tailBuf + chunkStr;
      const idx = combined.indexOf(anchor);
      if (idx === -1) { tailBuf = combined.slice(-anchor.length - 8); continue; }
      str = combined.slice(idx + anchor.length);
      tailBuf = "";
      state = "FIND_CONTAINER";
      i = 0;
    }
    if (state === "FIND_CONTAINER") {
      while (i < str.length) {
        const ch = str[i++];
        if (ch === "{" || ch === "[") {
          containerType = ch;
          state = "SCAN_CHILDREN";
          depth = 0; inStr = false; esc = false;
          break;
        }
      }
      if (state !== "SCAN_CHILDREN") continue;
    }
    if (state === "SCAN_CHILDREN") {
      let capStart = childCapture ? i : -1;
      for (; i < str.length; i++) {
        const ch = str[i];
        if (inStr) {
          if (esc) esc = false;
          else if (ch === "\\") esc = true;
          else if (ch === '"') {
            inStr = false;
            if (capturingKey) { currentKey = keyBuf; capturingKey = false; expectKeyColon = true; }
          } else if (capturingKey && keyBuf.length < 40) keyBuf += ch;
          continue;
        }
        if (ch === '"') {
          inStr = true;
          if (depth === 0 && containerType === "{" && !expectKeyColon) { capturingKey = true; keyBuf = ""; }
          continue;
        }
        if (depth === 0) {
          if (ch === ":") continue;
          if (ch === ",") { currentKey = ""; expectKeyColon = false; continue; }
          if (ch === "{") {
            depth = 1;
            if (containerType === "[" || currentKey === cleanU) { childCapture = true; childParts = []; capStart = i; }
            else childCapture = false;
            continue;
          }
          if ((containerType === "{" && ch === "}") || (containerType === "[" && ch === "]")) { state = "DONE"; break; }
        } else {
          if (ch === "{") depth++;
          else if (ch === "}") {
            depth--;
            if (depth === 0) {
              if (childCapture) {
                childParts.push(str.slice(capStart, i + 1));
                const fullChild = childParts.join("");
                childParts = []; childCapture = false; capStart = -1;
                if (currentKey === cleanU || fullChild.includes(uNoMarker1) || fullChild.includes(uNoMarker2) || fullChild.includes(uNoMarker3)) {
                  try {
                    const parsed = JSON.parse(fullChild);
                    if (parsed && typeof parsed === "object" && (currentKey === cleanU || String(parsed.uNo || "") === cleanU)) {
                      foundObj = parsed;
                      break;
                    }
                  } catch (pe) {}
                }
              }
              currentKey = ""; expectKeyColon = false;
            }
          }
        }
      }
      if (childCapture && capStart >= 0 && capStart < str.length) childParts.push(str.slice(capStart));
      if (state === "DONE") break;
    }
  }
  return foundObj;
}

// Non-destructive missing-only merger: NEVER overwrites any non-empty field in current live D1 EBS data!
function mergeMissingOnlyEbsV1027(liveEbsObj, backupEbsObj) {
  const merged = JSON.parse(JSON.stringify(liveEbsObj && typeof liveEbsObj === "object" ? liveEbsObj : {}));
  const stats = { addedProfiles: 0, filledProfileFields: 0, filledF1Fields: 0, addedCustomStaff: 0 };
  if (!backupEbsObj || typeof backupEbsObj !== "object") return { merged, stats };

  // 1) F1 school info: fill only missing/empty fields
  if (backupEbsObj.f1 && typeof backupEbsObj.f1 === "object") {
    if (!merged.f1 || typeof merged.f1 !== "object") merged.f1 = {};
    Object.keys(backupEbsObj.f1).forEach(fk => {
      const bv = backupEbsObj.f1[fk];
      const lv = merged.f1[fk];
      const isEmptyLive = (lv === undefined || lv === null || String(lv).trim() === "" || lv === 0);
      const hasBackupVal = (bv !== undefined && bv !== null && String(bv).trim() !== "" && bv !== 0);
      if (isEmptyLive && hasBackupVal) {
        merged.f1[fk] = bv;
        stats.filledF1Fields++;
      }
    });
  }

  // 2) staffProfiles: add missing staff IDs + fill only empty fields in existing profiles (respecting removedStaffIds)
  const remSet = new Set(Array.isArray(merged.removedStaffIds) ? merged.removedStaffIds.map(x => String(x).trim()) : []);
  if (backupEbsObj.staffProfiles && typeof backupEbsObj.staffProfiles === "object") {
    if (!merged.staffProfiles || typeof merged.staffProfiles !== "object") merged.staffProfiles = {};
    Object.keys(backupEbsObj.staffProfiles).forEach(sid => {
      const cleanSid = String(sid || "").trim();
      if (!cleanSid || remSet.has(cleanSid)) return;
      const bProf = backupEbsObj.staffProfiles[sid];
      if (!bProf || typeof bProf !== "object") return;
      if (!merged.staffProfiles[sid]) {
        merged.staffProfiles[sid] = JSON.parse(JSON.stringify(bProf));
        stats.addedProfiles++;
      } else {
        const lProf = merged.staffProfiles[sid];
        Object.keys(bProf).forEach(pk => {
          const bv = bProf[pk];
          const lv = lProf[pk];
          const isEmptyLive = (lv === undefined || lv === null || String(lv).trim() === "");
          const hasBackupVal = (bv !== undefined && bv !== null && String(bv).trim() !== "");
          if (isEmptyLive && hasBackupVal) {
            lProf[pk] = bv;
            stats.filledProfileFields++;
          }
        });
      }
    });
  }

  // 3) customStaff / addedStaff arrays: append only missing staffIds
  ["customStaff", "addedStaff"].forEach(arrKey => {
    if (Array.isArray(backupEbsObj[arrKey]) && backupEbsObj[arrKey].length > 0) {
      if (!Array.isArray(merged[arrKey])) merged[arrKey] = [];
      const existingIds = new Set(merged[arrKey].map(x => String((x && (x.staffId || x.id || x.emisId)) || "").trim()).filter(Boolean));
      backupEbsObj[arrKey].forEach(st => {
        const sid = String((st && (st.staffId || st.id || st.emisId)) || "").trim();
        if (sid && !existingIds.has(sid) && !remSet.has(sid)) {
          merged[arrKey].push(JSON.parse(JSON.stringify(st)));
          existingIds.add(sid);
          stats.addedCustomStaff++;
        }
      });
    }
  });

  // 4) Other sub-objects (f2, f4, supplementary, etc.): preserve live, copy only if completely missing in live
  Object.keys(backupEbsObj).forEach(k => {
    if (["f1", "staffProfiles", "customStaff", "addedStaff", "finalLock", "hmFinalLock", "removedStaffIds", "updatedAt"].includes(k)) return;
    if (merged[k] === undefined || merged[k] === null) {
      merged[k] = JSON.parse(JSON.stringify(backupEbsObj[k]));
    }
  });

  merged.updatedAt = Date.now();
  return { merged, stats };
}

async function handleStreamingEbsJsonFileV1027(inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const uNo = String(_pendingEbsRestoreUNoV1027 || "802").trim();
  const btn = document.getElementById("admEbsRestoreJsonBtnV1027");
  const origTxt = btn ? btn.textContent : "📂 EBS JSON மீட்பு (விடுபட்டவை மட்டும்)";
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Backup ஆய்வு: 0%..."; }
  try {
    const bEbsPkt = await extractSchoolSectionFromLargeJsonV1027(file, "ebs_2026_27", uNo, (pct) => {
      if (btn) btn.textContent = `⏳ EBS ஆய்வு: ${pct}%...`;
    });
    const bExtPkt = await extractSchoolSectionFromLargeJsonV1027(file, "school_extra", uNo, (pct) => {
      if (btn) btn.textContent = `⏳ School Extra ஆய்வு: ${pct}%...`;
    });

    const bEbsObj = (bEbsPkt && bEbsPkt.ebs2026) ? bEbsPkt.ebs2026 : ((bExtPkt && bExtPkt.ebs2026) ? bExtPkt.ebs2026 : null);
    if (!bEbsObj || typeof bEbsObj !== "object") {
      alert(`❌ "${file.name}" கோப்பில் U.No ${uNo} பள்ளியின் EBS 2026-27 தரவு கிடைக்கவில்லை.`);
      return;
    }

    if (btn) btn.textContent = "⏳ தற்போதைய D1 தரவு சரிபார்ப்பு...";
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
      await window.refreshWorkerSessionTokenV88(role, "ALL", true);
    }
    const tokNow = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const hdrs = { "Content-Type": "application/json" };
    if (tokNow) { hdrs["Authorization"] = "Bearer " + tokNow; hdrs["X-CEOSVG-Token"] = tokNow; }

    const uEnc = encodeURIComponent(uNo);
    const [liveEbsPkt, liveExtPkt] = await Promise.all([
      fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27/" + uEnc)).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null),
      fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + uEnc)).then(r => r.ok ? r.json().catch(() => null) : null).catch(() => null)
    ]);

    const liveEbsObj = (liveEbsPkt && liveEbsPkt.ebs2026) ? liveEbsPkt.ebs2026 : ((liveExtPkt && liveExtPkt.ebs2026) ? liveExtPkt.ebs2026 : {});
    const liveCnt = liveEbsObj && liveEbsObj.staffProfiles ? Object.keys(liveEbsObj.staffProfiles).length : 0;
    const backupCnt = bEbsObj && bEbsObj.staffProfiles ? Object.keys(bEbsObj.staffProfiles).length : 0;

    const { merged, stats } = mergeMissingOnlyEbsV1027(liveEbsObj, bEbsObj);
    const totalNewItems = stats.addedProfiles + stats.filledProfileFields + stats.filledF1Fields + stats.addedCustomStaff;

    const sch = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools.find(s => String(s.uNo) === uNo) : null;
    const schName = sch ? `${sch.nameTa || sch.nameEn} (U.No ${uNo})` : `U.No ${uNo}`;

    if (totalNewItems === 0) {
      alert(`ℹ️ ${schName}\n\nதற்போதைய D1-இல் உள்ள EBS பணியாளர் பதிவுகள்: ${liveCnt}\nBackup கோப்பில் உள்ளவை: ${backupCnt}\n\nBackup கோப்பில் கூடுதலாக விடுபட்ட புதிய பதிவுகள் எதுவும் இல்லை (தற்போதைய D1 தரவு ஏற்கனவே முழுமையாக உள்ளது).`);
      return;
    }

    const msg = [
      `✅ ${schName} — விடுபட்ட EBS பதிவுகள் கண்டறியப்பட்டன!`,
      `------------------------------------------------`,
      `• தற்போதைய D1-இல் உள்ள பணியாளர் பதிவுகள்: ${liveCnt} (100% பாதுகாக்கப்படும்)`,
      `• Backup கோப்பில் உள்ள பணியாளர் பதிவுகள்: ${backupCnt}`,
      `• புதிதாக இணையவுள்ள விடுபட்ட பணியாளர்கள்: +${stats.addedProfiles}`,
      `• காலியான புலங்களில் நிரப்பப்படும் விவரங்கள்: +${stats.filledProfileFields} (பணியாளர்) / +${stats.filledF1Fields} (F1)`,
      `• விடுபட்ட கூடுதல் பணியாளர்கள் (Custom Staff): +${stats.addedCustomStaff}`,
      `------------------------------------------------`,
      `🛡️ தற்போதைய பதிவுகள் எதுவும் மேலெழுதப்படாமல், விடுபட்டவை மட்டும் Cloudflare D1-இல் சேர்க்கப்படும். தொடரவா?`
    ].join("\n");
    if (!confirm(msg)) return;

    if (btn) btn.textContent = "⏳ D1-இல் இணைக்கிறது...";
    const newEbsPkt = Object.assign({}, liveEbsPkt || {}, {
      uNo,
      ebs2026: merged,
      updatedAt: new Date().toISOString(),
      mergedMissingFromBackupAt: new Date().toISOString()
    });
    const newExtPkt = Object.assign({}, liveExtPkt || {}, {
      ebs2026: merged,
      updatedAt: Date.now()
    });

    const [p1, p2] = await Promise.all([
      fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27/" + uEnc), { method: "PUT", headers: hdrs, body: JSON.stringify(newEbsPkt) }),
      fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + uEnc), { method: "PUT", headers: hdrs, body: JSON.stringify(newExtPkt) })
    ]);
    if (!p1 || !p1.ok) throw new Error("ebs_2026_27 PUT தோல்வி (HTTP " + (p1 ? p1.status : "0") + ")");

    if (typeof schoolExtraDataStore !== "undefined") {
      schoolExtraDataStore[uNo] = newExtPkt;
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
    if (window.__ceosvgD1CollCacheV982) {
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/ebs_2026_27");
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_extra");
    }
    if (typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();
    if (typeof showToast === "function") showToast(`✅ ${schName}: +${stats.addedProfiles} விடுபட்ட EBS பதிவுகள் பாதுகாப்பாக மீட்கப்பட்டன!`, "#16a34a", true);
    alert(`✅ மீட்பு நிறைவடைந்தது!\n\n${schName} பள்ளியின் தற்போதைய பதிவுகளுக்கு எந்தப் பாதிப்பும் இன்றி, விடுபட்ட +${stats.addedProfiles} பணியாளர் பதிவுகள் (+${stats.filledProfileFields} விடுபட்ட புலங்கள்) Cloudflare D1-இல் இணைக்கப்பட்டுவிட்டன.`);
  } catch (e) {
    alert("⚠️ EBS JSON மீட்புப் பிழை: " + (e && e.message ? e.message : e));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = origTxt; }
    if (inputEl) inputEl.value = "";
  }
}

async function runAdminRaPerTermSplitMigrationV1029() {
  const btn = document.getElementById("admRaMigrateSplitBtnV1029");
  const origTxt = btn ? btn.textContent : "⚡ தேர்வு வாரியான பிரிப்பு (D1 Split)";
  if (!confirm("⚡ அனைத்துப் பள்ளிகளின் Result Analysis தரவையும் தேர்வு வாரியான சிறு D1 கோப்புகளாக (cm10, cm12, ஒவ்வொரு தேர்வும் தனித்தனியாக) மாற்றவா?\n\nஇதனால் எந்தத் தரவும் அழியாது; பெரிய பள்ளிகளின் (Chunking) சிக்கல் நீங்கி D1 வேகம் 5–10 மடங்கு உயரும்.")) return;
  if (btn) { btn.disabled = true; btn.textContent = "⏳ பிரிக்கிறது..."; }
  try {
    if (typeof window.refreshWorkerSessionTokenV88 === "function") {
      const role = (typeof window.isCurrentActorSuperAdmin === "function" && window.isCurrentActorSuperAdmin()) ? "superadmin" : "officer";
      await window.refreshWorkerSessionTokenV88(role, "ALL", true);
    }
    const workerBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    const tokNow = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    const hdrs = { "Content-Type": "application/json" };
    if (tokNow) { hdrs["Authorization"] = "Bearer " + tokNow; hdrs["X-CEOSVG-Token"] = tokNow; }
    let totalMigrated = 0;
    for (let wave = 0; wave < 20; wave++) {
      const resp = await fetch(`${workerBase}/__d1/migrate_ra_split`, { method: "POST", headers: hdrs });
      if (!resp || !resp.ok) throw new Error("Worker v11.15 Deploy செய்யப்படவில்லை அல்லது HTTP " + (resp ? resp.status : "0"));
      const j = await resp.json();
      totalMigrated += Number(j.migrated || 0);
      if (btn) btn.textContent = `⏳ ${totalMigrated} பள்ளிகள் (மீதம் ${j.remaining || 0})...`;
      if (!j.remaining || j.remaining <= 0 || j.migrated === 0) break;
    }
    if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear();
    if (typeof showToast === "function") showToast(`✅ ${totalMigrated} பள்ளிகள் தேர்வு வாரியான சிறு D1 கோப்புகளாகப் பிரிக்கப்பட்டன!`, "#16a34a", true);
    alert(`✅ தேர்வு வாரியான பிரிப்பு நிறைவடைந்தது!\n\nமொத்தம் ${totalMigrated} பள்ளிகள் தனித்தனிச் சிறு தேர்வுக் கோப்புகளாக மாற்றப்பட்டுள்ளன.`);
  } catch (e) {
    alert("⚠️ D1 Split பிழை: " + (e && e.message ? e.message : e));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = origTxt; }
  }
}

function switchResultAnalysisStd(stdVal) {
  _raStepStdChosen = true;
  _activeResultAnalysisStd = (String(stdVal) === "12") ? "12" : "10";
  const is12 = (_activeResultAnalysisStd === "12");
  const ab10 = document.getElementById("admRaStdBtn10");
  const ab12 = document.getElementById("admRaStdBtn12");
  if (ab10) {
    ab10.style.background = !is12 ? "#0f766e" : "transparent";
    ab10.style.color = !is12 ? "#ffffff" : "#0f294a";
  }
  if (ab12) {
    ab12.style.background = is12 ? "#5b21b6" : "transparent";
    ab12.style.color = is12 ? "#ffffff" : "#0f294a";
  }

  if (activeSchoolSession) {
    renderSchoolMidTermModule();
  }
  if (typeof renderAdminMidTermDashboard === "function") {
    renderAdminMidTermDashboard();
  }
}

// ============================================================================
// 12TH STANDARD UI RENDERING: 1A. SECTIONS, GROUPS & PG TEACHERS
// ============================================================================
function renderSchool12thSecTeachersPane(calc) {
  const pane = document.getElementById("mtSubPaneSecTeachers");
  if (!pane) return;
  const uNo = calc.uNo;
  const rec = calc.rec;
  const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
  const groupOnlySubjects = HSC12_SUBJECTS_CATALOG.filter(s => s.key !== "LANG" && s.key !== "ENG");
  const activeSecId = _raSelectedSecId || (rec.sections[0] && rec.sections[0].secId) || "A";
  const targetSecs = (rec.sections || []).filter(s => s.secId === activeSecId);
  const secsToRender = targetSecs.length > 0 ? targetSecs : (rec.sections || []).slice(0, 1);

  const secCardsHtml = secsToRender.map((sec) => {
    const gSubs = (Array.isArray(sec.groupSubjects) && sec.groupSubjects.length === 4) ? sec.groupSubjects : ["PHY", "CHE", "BIO", "MAT"];
    const sec6Subs = ["LANG", "ENG", gSubs[0], gSubs[1], gSubs[2], gSubs[3]];
    const activePresetsV1000 = (typeof window.getSyncedHsc12GroupPresetsV1000 === "function")
      ? window.getSyncedHsc12GroupPresetsV1000()
      : HSC12_GROUP_PRESETS;
    const presetOptsHtml = `<option value="">-- பாடத்தொகுதி (Group) தேர்ந்தெடு (HSS Group Master) --</option>` +
      activePresetsV1000.map(p => `<option value="${escapeHtmlAttr(p.code)}" ${(sec.groupCode === p.code || String(sec.dgeGroup || "") === String(p.dgeGroup || "")) ? "selected" : ""}>${escapeHtmlAttr(p.label)}</option>`).join("");

    const subSlotsSelectHtml = [0, 1, 2, 3].map(slotIdx => {
      const curKey = gSubs[slotIdx];
      const opts = groupOnlySubjects.map(s => `<option value="${s.key}" ${s.key === curKey ? "selected" : ""}>${s.code} - ${escapeHtmlAttr(s.labelTa)}</option>`).join("");
      return `
        <div style="display:flex; align-items:center; gap:4px;">
          <span style="font-size:0.74rem; font-weight:900; color:#4c1d95;">பாடம் ${slotIdx + 3}:</span>
          <select class="form-control" style="width:auto; padding:3px 7px; font-size:0.76rem; font-weight:900; border-color:#a78bfa;" onchange="on12thSectionGroupSubjectSlotChange('${escapeHtmlAttr(sec.secId)}', ${slotIdx}, this.value)">
            ${opts}
          </select>
        </div>
      `;
    }).join("");

    const rowsHtml = sec6Subs.map((subKey, sIdx) => {
      const subMeta = HSC12_SUBJECT_MAP[subKey] || { key: subKey, code: "-", labelTa: subKey, labelEn: subKey };
      const tCur = (sec.teachers && sec.teachers[subKey]) ? sec.teachers[subKey] : {};
      const optsHtml = `<option value="">-- முதுகலைப் பாட ஆசிரியரைத் தேர்ந்தெடுக்கவும் --</option>` +
        teachers.map(st => {
          const sid = String(st.staffId || st.id || "");
          const sel = (sid && sid === String(tCur.staffId || "")) ? "selected" : "";
          const nameDisp = `${st.prefix ? st.prefix + " " : ""}${st.nameTa || st.name} (${st.name}) — ${st.desig} (EMIS: ${sid})`;
          return `<option value="${escapeHtmlAttr(sid)}" ${sel}>${escapeHtmlAttr(nameDisp)}</option>`;
        }).join("");

      return `
        <tr>
          <td style="font-weight:900; color:#0f294a; background:#f8fafc; width:165px;">
            <div>${sIdx + 1}. ${escapeHtmlAttr(subMeta.labelTa)} (${subMeta.code})</div>
          </td>
          <td style="min-width:265px;">
            ${subKey === "BIO" ? (() => {
              const coCur = (tCur && tCur.coTeacher && typeof tCur.coTeacher === "object") ? tCur.coTeacher : {};
              const coOptsHtml = `<option value="">-- இரண்டாவது ஆசிரியர் இல்லை (ஒருவர் மட்டும்) --</option>` +
                teachers.map(st => {
                  const sid = String(st.staffId || st.id || "");
                  const sel = (sid && sid === String(coCur.staffId || "")) ? "selected" : "";
                  const nameDisp = `${st.prefix ? st.prefix + " " : ""}${st.nameTa || st.name} (${st.name}) — ${st.desig} (EMIS: ${sid})`;
                  return `<option value="${escapeHtmlAttr(sid)}" ${sel}>${escapeHtmlAttr(nameDisp)}</option>`;
                }).join("");
              return `
                <div style="display:flex; flex-direction:column; gap:5px;">
                  <div>
                    <div style="font-size:0.69rem; font-weight:900; color:#15803d; margin-bottom:2px;">🌿 ஆசிரியர் 1 — BIO-BOTANY (தாவரவியல் / முதன்மை ஆசிரியர்):</div>
                    <select class="form-control" style="font-weight:800; font-size:0.79rem; padding:4px 8px; border-color:#86efac; background:#f0fdf4;" onchange="on12thSectionTeacherSelect('${escapeHtmlAttr(sec.secId)}', 'BIO', this.value)">
                      ${optsHtml}
                    </select>
                  </div>
                  <div>
                    <div style="font-size:0.69rem; font-weight:900; color:#0369a1; margin-bottom:2px;">🦋 ஆசிரியர் 2 — BIO-ZOOLOGY (விலங்கியல் — இரு ஆசிரியர் இருப்பின்):</div>
                    <select class="form-control" style="font-weight:800; font-size:0.79rem; padding:4px 8px; border-color:#7dd3fc; background:#f0f9ff;" onchange="on12thSectionBioCoTeacherSelect('${escapeHtmlAttr(sec.secId)}', this.value)">
                      ${coOptsHtml}
                    </select>
                  </div>
                </div>
              `;
            })() : `
            <select class="form-control" style="font-weight:800; font-size:0.80rem; padding:5px 8px; border-color:#c4b5fd;" onchange="on12thSectionTeacherSelect('${escapeHtmlAttr(sec.secId)}', '${subKey}', this.value)">
              ${optsHtml}
            </select>
            `}
          </td>
          <td style="width:92px; padding:5px 6px;"><input type="number" min="0" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="Appear" value="${escapeHtmlAttr(tCur.pubAppear || "")}" oninput="on12thSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${subKey}', 'pubAppear', this.value)"></td>
          <td style="width:92px; padding:5px 6px;"><input type="number" min="0" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="Pass" value="${escapeHtmlAttr(tCur.pubPass || "")}" oninput="on12thSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${subKey}', 'pubPass', this.value)"></td>
          <td style="width:92px; padding:5px 6px;"><input type="number" min="0" max="100" step="0.1" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="Avg" value="${escapeHtmlAttr(tCur.pubAvg || "")}" oninput="on12thSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${subKey}', 'pubAvg', this.value)"></td>
          <td style="width:86px; padding:5px 6px;"><input type="number" min="0" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="100s" value="${escapeHtmlAttr(tCur.pubCentum || "")}" oninput="on12thSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${subKey}', 'pubCentum', this.value)"></td>
        </tr>
      `;
    }).join("");

    return `
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:5px solid #5b21b6; border-radius:10px; padding:10px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="background:#5b21b6; color:#fff; font-weight:900; font-size:0.85rem; padding:4px 12px; border-radius:8px;">👨‍🏫 12-ஆம் வகுப்பு — பிரிவு ${escapeHtmlAttr(sec.secId)} : பாட ஆசிரியர்கள் தேர்வு</span>
            <select class="form-control" style="width:auto; padding:3px 8px; font-size:0.79rem; font-weight:900;" onchange="on12thSectionMediumChange('${escapeHtmlAttr(sec.secId)}', this.value)">
              <option value="TM" ${sec.medium === "TM" ? "selected" : ""}>தமிழ் வழி (TM)</option>
              <option value="EM" ${sec.medium === "EM" ? "selected" : ""}>ஆங்கில வழி (EM)</option>
            </select>
            <select class="form-control" style="width:auto; padding:3px 8px; font-size:0.78rem; font-weight:900; background:#f5f3ff; color:#5b21b6; border-color:#c4b5fd;" onchange="on12thSectionGroupPresetChange('${escapeHtmlAttr(sec.secId)}', this.value)">
              ${presetOptsHtml}
            </select>
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="onRaOpenSectionMarkEntry('${escapeHtmlAttr(sec.secId)}')" style="background:linear-gradient(135deg,#1d4ed8,#1e40af); color:#ffffff; border:none; font-weight:900; font-size:0.76rem; padding:5px 12px; border-radius:7px; box-shadow:0 2px 6px rgba(29,78,216,0.25);">
              📝 மதிப்பெண் பதிவு செய் (பிரிவு ${escapeHtmlAttr(sec.secId)}) ➔
            </button>
            ${rec.sections.length > 1 ? `<button type="button" class="btn btn-outline btn-sm" onclick="remove12thSection('${escapeHtmlAttr(sec.secId)}')" style="color:#dc2626; border-color:#fca5a5; font-size:0.74rem; font-weight:800;">🗑️ Delete Section (பிரிவு நீக்கு)</button>` : ""}
          </div>
        </div>
        ${typeof window.renderClassTeacherAssignmentBarHtml === "function" ? window.renderClassTeacherAssignmentBarHtml("12", sec, teachers) : ""}
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; background:#f5f3ff; border:1px solid #ddd6fe; border-radius:8px; padding:6px 10px; margin-bottom:8px;">
          <span style="font-size:0.75rem; font-weight:900; color:#5b21b6;">📚 4 முதன்மைப் பாடங்கள்:</span>
          ${subSlotsSelectHtml}
        </div>
        <div class="table-responsive">
          <table class="data-table" style="margin:0; font-size:0.80rem;">
            <thead>
              <tr style="background:#0f294a; color:#fff;">
                <th rowspan="2" style="vertical-align:middle; font-size:0.86rem;">பாடம் (6 Subjects)</th>
                <th rowspan="2" style="vertical-align:middle; font-size:0.86rem;">முதுகலைப் பாட ஆசிரியர் தேர்வு</th>
                <th colspan="4" style="text-align:center; background:#4c1d95; color:#fef08a; font-size:0.88rem; font-weight:900; padding:6px 8px; border-bottom:1.5px solid rgba(255,255,255,0.28); border-left:2px solid rgba(255,255,255,0.25);">Last Year ( 2025-26)</th>
              </tr>
              <tr style="background:#3b0764; color:#ffffff;">
                <th style="text-align:center; width:92px; font-size:0.80rem; padding:5px 4px; border-left:2px solid rgba(255,255,255,0.25);">Pub Appear</th>
                <th style="text-align:center; width:92px; font-size:0.80rem; padding:5px 4px;">Pub Pass</th>
                <th style="text-align:center; width:92px; font-size:0.80rem; padding:5px 4px;">Pub Avg</th>
                <th style="text-align:center; width:86px; font-size:0.80rem; padding:5px 4px;">Centum</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }).join("");

  pane.innerHTML = secCardsHtml;
}

function on12thSectionMediumChange(secId, medVal) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (sec) {
    const cleanMed = medVal || "TM";
    const nowIso = new Date().toISOString();
    sec.medium = cleanMed;
    sec.mediumUpdatedAt = nowIso;
    (rec.students || []).forEach(st => { if (st && String(st.section || "") === String(secId)) st.medium = cleanMed; });
    rec.updatedAt = nowIso;
    const cm12 = getSchool12thClassMasterStore(uNo);
    if (cm12) cm12.updatedAt = nowIso;
    if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
    if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 12th Sec ${secId} Medium -> ${cleanMed}`, uNo);
    }
    renderSchoolMidTermModule();
    if (typeof showToast === "function") showToast(`✅ 12th பிரிவு ${secId} பயிற்றுமொழி (${cleanMed}) D1-இல் சேமிக்கப்பட்டது!`, "#15803d", true);
  }
}

function on12thSectionStreamChange(secId, streamVal) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (sec) {
    const nowIso = new Date().toISOString();
    sec.stream = streamVal === "SCIENCE" ? "SCIENCE" : "ARTS";
    rec.updatedAt = nowIso;
    const cm12 = getSchool12thClassMasterStore(uNo);
    if (cm12) cm12.updatedAt = nowIso;
    if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
    if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 12th Sec ${secId} Stream -> ${sec.stream}`, uNo);
    }
    renderSchoolMidTermModule();
  }
}

function on12thSectionGroupPresetChange(secId, presetCode) {
  if (!activeSchoolSession || !presetCode) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  const preset = ((typeof window.getSyncedHsc12GroupPresetsV1000 === "function") ? window.getSyncedHsc12GroupPresetsV1000() : HSC12_GROUP_PRESETS).find(p => p.code === presetCode || String(p.dgeGroup) === String(presetCode));
  if (sec && preset) {
    const nowIso = new Date().toISOString();
    sec.groupCode = preset.code;
    sec.dgeGroup = preset.dgeGroup || "";
    sec.stream = preset.stream;
    sec.groupSubjects = preset.subs.slice();
    sec.groupUserEdited = true;
    sec.groupUpdatedAt = nowIso;
    // Update groupCode on all students belonging to this section
    (rec.students || []).forEach(st => {
      if (st && String(st.section || "").toUpperCase() === String(secId).toUpperCase()) {
        st.groupCode = preset.code;
      }
    });
    rec.updatedAt = nowIso;
    syncSchool12thClassMasterFromRecord(uNo, rec);
    // v11.15: Propagate changed 12th Group & groupSubjects across all sibling 12th exam terms
    try {
      const _st12 = getExamResultAnalysisStore();
      Object.keys(_st12 || {}).forEach(tk => {
        if (!tk.startsWith("12_")) return;
        const tRec = _st12[tk] && _st12[tk][uNo];
        if (!tRec || tRec === rec) return;
        const tSec = Array.isArray(tRec.sections) ? tRec.sections.find(x => String(x.secId) === String(secId)) : null;
        if (tSec) {
          tSec.groupCode = preset.code;
          tSec.dgeGroup = preset.dgeGroup || "";
          tSec.stream = preset.stream;
          tSec.groupSubjects = preset.subs.slice();
          tSec.groupUserEdited = true;
          tSec.groupUpdatedAt = nowIso;
          tRec.updatedAt = nowIso;
        }
      });
    } catch (_g12Err) {}
    const cm12 = getSchool12thClassMasterStore(uNo);
    if (cm12) cm12.updatedAt = nowIso;
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 12th Sec ${secId} Group -> ${preset.label}`, uNo);
    }
    renderSchoolMidTermModule();
    if (typeof showToast === "function") {
      showToast(`✅ பிரிவு ${secId} பாடத்தொகுதி "${preset.label}" என மாற்றப்பட்டு Cloud-இல் சேமிக்கப்பட்டது!`, "#16a34a");
    }
  }
}

function on12thSectionGroupSubjectSlotChange(secId, slotIdx, newSubKey) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (sec) {
    const nowIso = new Date().toISOString();
    if (!Array.isArray(sec.groupSubjects) || sec.groupSubjects.length < 4) {
      sec.groupSubjects = ["PHY", "CHE", "BIO", "MAT"];
    }
    sec.groupSubjects[slotIdx] = newSubKey;
    sec.groupCode = sec.groupSubjects.map(k => (HSC12_SUBJECT_MAP[k] ? HSC12_SUBJECT_MAP[k].labelEn.toUpperCase() : k)).join("/");
    sec.groupUserEdited = true;
    sec.groupUpdatedAt = nowIso;
    (rec.students || []).forEach(st => {
      if (st && String(st.section || "").toUpperCase() === String(secId).toUpperCase()) {
        st.groupCode = sec.groupCode;
      }
    });
    rec.updatedAt = nowIso;
    syncSchool12thClassMasterFromRecord(uNo, rec);
    const cm12 = getSchool12thClassMasterStore(uNo);
    if (cm12) cm12.updatedAt = nowIso;
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 12th Sec ${secId} Subject Slot`, uNo);
    }
    renderSchoolMidTermModule();
  }
}

function on12thSectionTeacherSelect(secId, subKey, staffId) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  const nowIso = new Date().toISOString();
  const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
  const match = teachers.find(t => String(t.staffId || t.id || "") === String(staffId));
  const cur = sec.teachers[subKey] || {};
  if (match) {
    sec.teachers[subKey] = Object.assign({}, cur, {
      staffId: String(match.staffId || match.id || ""),
      nameEn: String(match.name || ""),
      nameTa: String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")),
      gender: String(match.gender || "Male"),
      desig: String(match.desig || "PG ASSISTANT"),
      nature: String(match.nature || "Regular (Govt.Salaried)"),
      mobile: String(match.mobile || ""),
      appointedSub: String(match.subject || subKey),
      teacherUpdatedAt: nowIso
    });
  } else {
    sec.teachers[subKey] = Object.assign({}, cur, {
      staffId: "",
      nameEn: "",
      nameTa: "",
      desig: "",
      teacherUpdatedAt: nowIso
    });
  }
  rec.updatedAt = nowIso;
  syncSchool12thClassMasterFromRecord(uNo, rec);
  const cm12 = getSchool12thClassMasterStore(uNo);
  if (cm12) cm12.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] mapped 12th Sec ${secId} ${subKey} teacher`, uNo);
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(`✅ 12-ஆம் வகுப்பு பிரிவு ${secId} (${subKey}) ஆசிரியர் மேப்பிங் Cloud-இல் சேமிக்கப்பட்டது!`, "#16a34a");
  }
}

function on12thSectionBioCoTeacherSelect(secId, staffId) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  if (!sec.teachers.BIO) sec.teachers.BIO = {};
  const nowIso = new Date().toISOString();
  const cleanId = String(staffId || "").trim();
  if (!cleanId) {
    delete sec.teachers.BIO.coTeacher;
    delete sec.teachers.BIO.bioBranch;
    sec.teachers.BIO.teacherUpdatedAt = nowIso;
  } else {
    const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
    const match = teachers.find(t => String(t.staffId || t.id || "") === cleanId);
    if (match) {
      sec.teachers.BIO.bioBranch = "BIO-BOTANY";
      sec.teachers.BIO.teacherUpdatedAt = nowIso;
      sec.teachers.BIO.coTeacher = {
        staffId: String(match.staffId || match.id || ""),
        nameEn: String(match.name || ""),
        nameTa: String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")),
        gender: String(match.gender || "Male"),
        desig: String(match.desig || "PG ASSISTANT"),
        nature: String(match.nature || "Regular (Govt.Salaried)"),
        mobile: String(match.mobile || ""),
        appointedSub: String(match.subject || "ZOOLOGY"),
        bioBranch: "BIO-ZOOLOGY",
        teacherUpdatedAt: nowIso
      };
    }
  }
  rec.updatedAt = nowIso;
  syncSchool12thClassMasterFromRecord(uNo, rec);
  const cm12 = getSchool12thClassMasterStore(uNo);
  if (cm12) cm12.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] mapped 12th Sec ${secId} BIO Bio-Zoology teacher`, uNo);
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(`✅ 12-ஆம் வகுப்பு பிரிவு ${secId} BIO-ZOOLOGY ஆசிரியர் மேப்பிங் Cloud-இல் சேமிக்கப்பட்டது!`, "#16a34a");
  }
}

function on12thSectionTeacherFieldInput(secId, subKey, field, val) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  if (!sec.teachers[subKey]) sec.teachers[subKey] = {};
  const nowIso = new Date().toISOString();
  sec.teachers[subKey][field] = val;
  sec.teachers[subKey].teacherUpdatedAt = nowIso;
  rec.updatedAt = nowIso;
  syncSchool12thClassMasterFromRecord(uNo, rec);
  const cm12 = getSchool12thClassMasterStore(uNo);
  if (cm12) cm12.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof scheduleDebouncedPartialEntryCloudSync === "function") {
    scheduleDebouncedPartialEntryCloudSync("examResultAnalysis2026", uNo, 700);
  } else if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 12th ${subKey} ${field}`, uNo);
  }
}

function addNew12thSection() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const letters = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const used = new Set((rec.sections || []).map(s => s.secId));
  const nextId = letters.find(l => !used.has(l)) || ("S" + (rec.sections.length + 1));
  const defSecs = autoBuildDefault12thSectionsForSchool(uNo);
  const tmpl = defSecs[0] || { medium: "TM", stream: "SCIENCE", groupCode: "PHYSICS/CHEMISTRY/BIOLOGY/MATHEMATICS", groupSubjects: ["PHY", "CHE", "BIO", "MAT"], teachers: {} };
  rec.sections.push({
    secId: nextId,
    secName: "Section " + nextId,
    medium: "TM",
    stream: tmpl.stream || "SCIENCE",
    groupCode: tmpl.groupCode,
    groupSubjects: (tmpl.groupSubjects || ["PHY", "CHE", "BIO", "MAT"]).slice(),
    teachers: JSON.parse(JSON.stringify(tmpl.teachers || {}))
  });
  syncSchool12thClassMasterFromRecord(uNo, rec);
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast(`➕ 12-ஆம் வகுப்பிற்குப் புதிய பிரிவு (Section ${nextId}) சேர்க்கப்பட்டது!`, "#5b21b6", true);
}

function remove12thSection(secId) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  if (!Array.isArray(rec.sections) || rec.sections.length <= 1) return;
  rec.sections = rec.sections.filter(s => s.secId !== secId);
  syncSchool12thClassMasterFromRecord(uNo, rec);
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast(`🗑️ பிரிவு ${secId} நீக்கப்பட்டது.`, "#d97706", true);
}

// ============================================================================
// 12TH STANDARD UI RENDERING: 2A. 6-SUBJECT MARK ENTRY GRID
// ============================================================================
function renderSchool12thStuMarksPane(calc) {
  const pane = document.getElementById("mtSubPaneStuMarks");
  if (!pane) return;
  const rec = calc.rec;
  const isSplit = isSplitMarkExamTerm(_activeMidTermTermKey);
  const secMap = {};
  (rec.sections || []).forEach(s => { secMap[s.secId] = s; });

  // Ensure valid section filter (default to first section so 12th header always displays exact section subjects!)
  const validSecIds = (rec.sections || []).map(s => s.secId);
  if ((!_mtStuFilterSec || _mtStuFilterSec === "ALL" || !validSecIds.includes(_mtStuFilterSec)) && validSecIds.length > 0 && _mtStuFilterSec !== "ALL_EXPLICIT") {
    if (_mtStuFilterSec !== "ALL") _mtStuFilterSec = validSecIds[0];
  }
  const activeSecFilter = (_mtStuFilterSec === "ALL_EXPLICIT" || _mtStuFilterSec === "ALL") ? "ALL" : _mtStuFilterSec;

  // Determine the active section's 6 subjects for the Table Header (<thead>)
  const headerSecObj = (activeSecFilter !== "ALL" && secMap[activeSecFilter])
    ? secMap[activeSecFilter]
    : (rec.sections && rec.sections[0]) || { secId: "A", groupSubjects: ["PHY", "CHE", "BIO", "MAT"] };
  const header6Subs = get12thSection6Subjects(headerSecObj);

  const filteredList = calc.evaluatedStudents.map((st, idx) => ({ st, origIdx: idx })).filter(item => {
    if (activeSecFilter !== "ALL" && item.st.section !== activeSecFilter) return false;
    if (_mtStuFilterRes === "PASS" && item.st.resultType !== "PASS") return false;
    if (_mtStuFilterRes === "FAIL_ALL" && !["FAIL", "FAIL_1S"].includes(item.st.resultType)) return false;
    if (_mtStuFilterRes === "FAIL_1S" && item.st.resultType !== "FAIL_1S") return false;
    return true;
  });

  const markInputFont = "font-family:'Segoe UI',Arial,sans-serif; font-size:1.04rem; font-weight:900; text-align:center; height:36px; border-radius:6px;";

  const rowsHtml = filteredList.length === 0
    ? `<tr><td colspan="12" style="text-align:center; padding:26px; color:#64748b; font-weight:800; font-size:0.92rem;">
        📋 12-ஆம் வகுப்பு மாணவர்கள் பட்டியல் காலியாக உள்ளது. மேலுள்ள <strong>"🏫 Class Master ➔ 📤 EMIS Student List (.xlsx)"</strong> அல்லது <strong>"📤 TML (.xlsx) பதிவேற்று"</strong> பொத்தானை அழுத்தித் தொடங்கலாம்!
       </td></tr>`
    : filteredList.map(({ st, origIdx }, dispIdx) => {
        const rawStu = rec.students[origIdx] || st;
        normalizeStudentNamesTaEn(rawStu);
        const secObj = secMap[rawStu.section] || headerSecObj;
        const stu6Subs = get12thSection6Subjects(secObj);
        const m = rawStu.marks || {};
        const isRowDisabled = (rawStu.status === "LA" || rawStu.status === "AB" || rawStu.status === "HB");
        const disAttr = isRowDisabled ? "disabled" : "";
        const disStyle = isRowDisabled
          ? "background:#e2e8f0 !important; color:#94a3b8 !important; border-color:#cbd5e1 !important; cursor:not-allowed !important; opacity:0.68;"
          : "";

        const singleCellStyle = (val) => {
          if (isRowDisabled) return disStyle;
          const v = String(val !== undefined ? val : "").trim().toUpperCase();
          if (v === "AB") return "background:#fef2f2; color:#dc2626; border:1.5px solid #fca5a5;";
          if (v === "EX") return "background:#eff6ff; color:#1d4ed8; border:1.5px solid #93c5fd;";
          const n = Number(v);
          if (v !== "" && !isNaN(n)) {
            if (n < 35) return "background:#fee2e2; color:#991b1b; border:1.5px solid #f87171;";
            if (n === 100) return "background:#dcfce7; color:#166534; border:1.5px solid #4ade80;";
          }
          return "background:#ffffff; color:#0f294a; border:1.5px solid #94a3b8;";
        };

        const sixInputsHtml = stu6Subs.map((sk, subPosIdx) => {
          const meta = HSC12_SUBJECT_MAP[sk] || { code: "", shortEn: sk, labelTa: sk };
          const showDiffSubBadge = (activeSecFilter === "ALL" && header6Subs[subPosIdx] !== sk);
          const diffSubTag = showDiffSubBadge
            ? `<div style="font-size:0.65rem; font-weight:900; color:#5b21b6; margin-bottom:2px; text-align:center;">${escapeHtmlAttr(meta.code + " " + meta.labelTa)}</div>`
            : "";

          if (!isSplit) {
            return `
              <td style="width:74px; padding:3px 3px; text-align:center; vertical-align:middle; border-left:1px solid #cbd5e1;">
                ${diffSubTag}
                <input type="text" maxlength="3" ${disAttr} class="form-control" style="padding:4px; ${markInputFont} ${singleCellStyle(m[sk])}" value="${escapeHtmlAttr(isRowDisabled ? "" : (m[sk] !== undefined ? m[sk] : ""))}" placeholder="${isRowDisabled ? rawStu.status : '0-100'}" oninput="on12thStudentMarkInput(${origIdx}, '${sk}', this)">
              </td>
            `;
          }

          // SPLIT MARK MODE: Theory + Practical + Internal = Total (100) (Labels are in <thead>!)
          const evalPart = ensureStudentSubjectMarkParts(rawStu, sk, "12", true);
          const rule = getSubjectSplitRule("12", sk, rawStu.markParts);
          const totBadgeBg = isRowDisabled
            ? "background:#e2e8f0; color:#64748b; border:1.5px solid #cbd5e1;"
            : (evalPart.totalStr === "EX"
              ? "background:#dbeafe; color:#1d4ed8; border:1.5px solid #93c5fd;"
              : (evalPart.totalStr === ""
                  ? "background:#f1f5f9; color:#64748b; border:1.5px solid #cbd5e1;"
                  : (evalPart.isFail
                      ? "background:#fee2e2; color:#991b1b; border:1.5px solid #f87171;"
                      : (evalPart.totalStr === "100"
                          ? "background:#dcfce7; color:#166534; border:1.5px solid #4ade80;"
                          : "background:#f0fdf4; color:#0f766e; border:1.5px solid #86efac;"))));

          const totDisp = isRowDisabled
            ? rawStu.status
            : (evalPart.totalStr === "" ? "-" : (evalPart.failReason && evalPart.failReason.startsWith("Th <") ? `${evalPart.totalStr}!` : evalPart.totalStr));

          if (rule.mode === "TH_PR_INT") {
            return `
              <td style="min-width:144px; padding:3px 3px; background:${isRowDisabled ? '#f8fafc' : '#faf5ff'}; border-left:2px solid #d8b4fe; vertical-align:middle;">
                ${diffSubTag}
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr 36px; gap:2px; align-items:center;">
                  <input type="text" maxlength="3" ${disAttr} class="form-control" title="Theory Mark (Max 70, Min Pass 15)" style="padding:3px 2px; ${markInputFont} border:1.5px solid #c4b5fd; color:#0f294a; background:#ffffff; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.th)}" placeholder="${isRowDisabled ? '-' : '/70'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'th', this)">
                  <input type="text" maxlength="3" ${disAttr} class="form-control" title="Practical Mark (Max 20)" style="padding:3px 2px; ${markInputFont} background:#f0f9ff; border:1.5px solid #7dd3fc; color:#0369a1; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.pr)}" placeholder="${isRowDisabled ? '-' : '/20'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'pr', this)">
                  <input type="text" maxlength="2" ${disAttr} class="form-control" title="Internal Mark (Max 10)" style="padding:3px 2px; ${markInputFont} background:#f0fdfa; border:1.5px solid #5eead4; color:#0f766e; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.in)}" placeholder="${isRowDisabled ? '-' : '/10'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'in', this)">
                  <div id="mt12SubTot_${origIdx}_${sk}" title="${escapeHtmlAttr(evalPart.failReason || 'Total out of 100')}" style="height:36px; display:flex; align-items:center; justify-content:center; border-radius:6px; font-family:'Segoe UI',Arial,sans-serif; font-size:1.02rem; font-weight:900; ${totBadgeBg}">${escapeHtmlAttr(totDisp)}</div>
                </div>
              </td>
            `;
          }

          if (rule.mode === "PR_INT_VOC") {
            return `
              <td style="min-width:124px; padding:3px 3px; background:${isRowDisabled ? '#f8fafc' : '#fffbeb'}; border-left:2px solid #fde68a; vertical-align:middle;">
                ${diffSubTag}
                <div style="display:grid; grid-template-columns:1fr 1fr 36px; gap:2px; align-items:center;">
                  <input type="text" maxlength="3" ${disAttr} class="form-control" title="Vocational Practical Mark (Max 75)" style="padding:3px 2px; ${markInputFont} background:#f0f9ff; border:1.5px solid #7dd3fc; color:#0369a1; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.pr)}" placeholder="${isRowDisabled ? '-' : '/75'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'pr', this)">
                  <input type="text" maxlength="2" ${disAttr} class="form-control" title="Vocational Internal Mark (Max 25)" style="padding:3px 2px; ${markInputFont} background:#f0fdfa; border:1.5px solid #5eead4; color:#0f766e; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.in)}" placeholder="${isRowDisabled ? '-' : '/25'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'in', this)">
                  <div id="mt12SubTot_${origIdx}_${sk}" style="height:36px; display:flex; align-items:center; justify-content:center; border-radius:6px; font-family:'Segoe UI',Arial,sans-serif; font-size:1.02rem; font-weight:900; ${totBadgeBg}">${escapeHtmlAttr(totDisp)}</div>
                </div>
              </td>
            `;
          }

          // Default TH_INT (Theory 90 + Internal 10 = 100)
          return `
            <td style="min-width:124px; padding:3px 3px; background:#f8fafc; border-left:1.5px solid #cbd5e1; vertical-align:middle;">
              ${diffSubTag}
              <div style="display:grid; grid-template-columns:1fr 1fr 36px; gap:2px; align-items:center;">
                <input type="text" maxlength="3" ${disAttr} class="form-control" title="Theory Mark (Max 90, Min Pass 25)" style="padding:3px 2px; ${markInputFont} border:1.5px solid #93c5fd; color:#0f294a; background:#ffffff; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.th)}" placeholder="${isRowDisabled ? '-' : '/90'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'th', this)">
                <input type="text" maxlength="2" ${disAttr} class="form-control" title="Internal Mark (Max 10)" style="padding:3px 2px; ${markInputFont} background:#f0fdfa; border:1.5px solid #5eead4; color:#0f766e; ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.in)}" placeholder="${isRowDisabled ? '-' : '/10'}" oninput="on12thStudentSplitMarkInput(${origIdx}, '${sk}', 'in', this)">
                <div id="mt12SubTot_${origIdx}_${sk}" title="${escapeHtmlAttr(evalPart.failReason || 'Total out of 100')}" style="height:36px; display:flex; align-items:center; justify-content:center; border-radius:6px; font-family:'Segoe UI',Arial,sans-serif; font-size:1.02rem; font-weight:900; ${totBadgeBg}">${escapeHtmlAttr(totDisp)}</div>
              </div>
            </td>
          `;
        }).join("");

        const dobStr = rawStu.dob ? formatDateDisplayDMY(rawStu.dob) : "";
        const commShort = formatShortCommunityCode(rawStu.community);
        const secOpts12 = (rec.sections && rec.sections.length > 0 ? rec.sections.map(s => s.secId) : ["A", "B", "C", "D"]);
        if (rawStu.section && !secOpts12.includes(rawStu.section)) secOpts12.push(rawStu.section);
        const secSelectOpts12Html = secOpts12.map(sid => `<option value="${escapeHtmlAttr(sid)}" ${rawStu.section === sid ? "selected" : ""}>${escapeHtmlAttr(sid)}</option>`).join("");

        return `
          <tr id="mtStuRow_${origIdx}" data-stu-key="${escapeHtmlAttr(_studentMergeKeyV948(rawStu, origIdx))}" style="${isRowDisabled ? 'background:#f8fafc;' : ''}">
            <td style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:0.92rem; color:#334155; width:34px; min-width:34px; max-width:38px; padding:4px 2px;">${dispIdx + 1}</td>
            <td style="width:104px; min-width:96px; max-width:118px; padding:4px 4px;">
              <input type="text" class="form-control" style="padding:4px 4px; height:34px; font-size:0.92rem; font-weight:900; font-family:'Segoe UI',Arial,sans-serif; text-align:center; color:#0f294a; border:1.5px solid #cbd5e1;" value="${escapeHtmlAttr(rawStu.rollNo || "")}" placeholder="Roll/Reg.No" title="Roll / Register Number (திருத்தலாம் / Editable)" oninput="onMidTermStudentCellInput(${origIdx}, 'rollNo', this.value)">
            </td>
            <td style="width:102px; min-width:96px; text-align:center; padding:4px 4px; font-family:'Segoe UI',Arial,sans-serif; font-size:0.78rem; font-weight:800;">
              ${/^\d{10,18}$/.test(String(rawStu.emisId || "").trim())
                ? `<button type="button" onclick="window.editSingleStudentEmisV1069(${origIdx})" title="EMIS எண்ணைத் திருத்த கிளிக் செய்க" style="cursor:pointer; display:inline-block; background:#f0fdfa; color:#0f766e; border:1px solid #99f6e4; border-radius:5px; padding:2px 5px; letter-spacing:0.3px; font-family:inherit; font-size:0.76rem; font-weight:800;">${escapeHtmlAttr(String(rawStu.emisId).trim())}</button>`
                : `<button type="button" onclick="window.editSingleStudentEmisV1069(${origIdx})" title="விடுபட்ட EMIS எண்ணை உள்ளிட கிளிக் செய்க" style="cursor:pointer; display:inline-block; background:#fef2f2; color:#dc2626; border:1.5px dashed #ef4444; border-radius:5px; padding:2px 6px; font-size:0.72rem; font-weight:900; font-family:inherit;">✏️ Add EMIS</button>`}
            </td>
            <td style="min-width:215px; max-width:255px; padding:4px 7px;">
              <!-- Line 1: Tamil Name + Gender (பாலினம்) -->
              <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; margin-bottom:2px;">
                <input type="text" class="form-control" style="padding:1px 5px; height:23px; font-size:0.88rem; font-weight:900; color:#0f294a; border:1px solid transparent; background:transparent; flex:1; min-width:0;" value="${escapeHtmlAttr(rawStu.nameTa || "")}" placeholder="பெயர் (தமிழில்)" onfocus="this.style.borderColor='#c4b5fd';this.style.background='#fff';" onblur="this.style.borderColor='transparent';this.style.background='transparent';" oninput="onMidTermStudentCellInput(${origIdx}, 'nameTa', this.value)">
                <select class="form-control" title="பாலினம் (Gender: ஆண் / பெண்)" style="width:68px; min-width:68px; height:22px; padding:0px 3px; font-size:0.72rem; font-weight:900; text-align:center; color:${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? '#be185d' : '#1d4ed8'}; background:${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? '#fdf2f8' : '#eff6ff'}; border:1px solid ${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? '#f9a8d4' : '#93c5fd'}; border-radius:5px;" onchange="onMidTermStudentCellInput(${origIdx}, 'gender', this.value, true)">
                  <option value="Male" ${(!rawStu.gender || rawStu.gender === 'Male' || rawStu.gender === 'M') ? 'selected' : ''}>ஆண் (M)</option>
                  <option value="Female" ${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? 'selected' : ''}>பெண் (F)</option>
                </select>
              </div>
              <!-- Line 2: English Name + Short DOB (பிறந்த தேதி) -->
              <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
                <input type="text" class="form-control" style="padding:1px 5px; height:21px; font-size:0.77rem; font-weight:800; color:#1d4ed8; text-transform:uppercase; border:1px solid transparent; background:transparent; flex:1; min-width:0;" value="${escapeHtmlAttr(rawStu.nameEn || "")}" placeholder="NAME (ENGLISH)" onfocus="this.style.borderColor='#c4b5fd';this.style.background='#fff';" onblur="this.style.borderColor='transparent';this.style.background='transparent';" oninput="onMidTermStudentCellInput(${origIdx}, 'nameEn', this.value)">
                <input type="text" class="form-control" title="பிறந்த தேதி (DOB: DD-MM-YYYY)" style="width:76px; min-width:76px; height:20px; padding:1px 3px; font-family:'Segoe UI',Arial,sans-serif; font-size:0.71rem; font-weight:800; text-align:center; color:#334155; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px;" value="${escapeHtmlAttr(dobStr)}" placeholder="DD-MM-YYYY" oninput="onMidTermStudentCellInput(${origIdx}, 'dob', this.value)">
                <select class="form-control" title="மாணவர் பயிற்றுமொழி (Medium: TM / EM)" style="width:48px; min-width:46px; height:20px; padding:0px 2px; font-size:0.69rem; font-weight:900; color:${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? '#1d4ed8' : '#15803d'}; background:${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? '#eff6ff' : '#f0fdf4'}; border:1px solid ${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? '#93c5fd' : '#86efac'}; border-radius:4px; cursor:pointer;" onchange="onMidTermStudentCellInput(${origIdx}, 'medium', this.value, true)">
                  <option value="TM" ${String(rawStu.medium || 'TM').toUpperCase() !== 'EM' ? 'selected' : ''}>TM</option>
                  <option value="EM" ${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? 'selected' : ''}>EM</option>
                </select>
              </div>
            </td>
            <td style="width:58px; min-width:54px; max-width:62px; padding:4px 4px; text-align:center; vertical-align:middle;">
              <select class="form-control" style="padding:3px 2px; height:34px; font-size:0.84rem; font-weight:900; text-align:center; color:#4c1d95; background:#f5f3ff; border:1.5px solid #c4b5fd; border-radius:6px;" title="பிரிவை மாற்ற (உதா: A ➔ B) இங்கே தேர்வு செய்க" onchange="window.moveMidTermStudentToSection(${origIdx}, this.value)">
                ${secSelectOpts12Html}
              </select>
            </td>
            <td style="width:112px; min-width:106px; padding:4px 5px; vertical-align:middle;">
              <select class="form-control" style="padding:3px 3px; height:30px; font-size:0.75rem; font-weight:900; border-color:${isRowDisabled ? '#f87171' : '#cbd5e1'}; background:${isRowDisabled ? '#fef2f2' : '#ffffff'}; color:${isRowDisabled ? '#b91c1c' : '#0f294a'};" onchange="onMidTermStudentCellInput(${origIdx}, 'status', this.value, true)">
                <option value="PRESENT" ${(!rawStu.status || rawStu.status === "PRESENT") ? "selected" : ""}>✅ Present</option>
                <option value="LA" ${rawStu.status === "LA" ? "selected" : ""}>🚫 Long Absent (LA)</option>
                <option value="AB" ${rawStu.status === "AB" ? "selected" : ""}>❌ 6-Sub Absent</option>
                <option value="HB" ${rawStu.status === "HB" ? "selected" : ""}>🏠 Home Based (HB)</option>
              </select>

            </td>
            ${sixInputsHtml}
            <td style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:1.10rem; color:#4c1d95; width:64px; vertical-align:middle;" id="mtStuTot_${origIdx}">${st.total600}</td>
            <td style="font-size:0.79rem; font-weight:900; min-width:135px; vertical-align:middle;" id="mtStuRes_${origIdx}">${st.resultBadge}</td>
            <td style="text-align:center; width:34px; vertical-align:middle;">
              <button type="button" onclick="deleteMidTermStudentRow(${origIdx})" title="மாணவர் வரிசையை நீக்கு" style="border:none; background:transparent; color:#dc2626; cursor:pointer; font-size:0.90rem;">🗑️</button>
            </td>
          </tr>
        `;
      }).join("");

  const secOptsMenu12Html = (rec.sections || []).map(s => {
      const cnt = (rec.students || []).filter(st => st.section === s.secId).length;
      const grpTxt = Array.isArray(s.groupSubjects) ? ` • ${s.groupSubjects.join("/")}` : "";
      return `<option value="${escapeHtmlAttr(s.secId)}" ${activeSecFilter === s.secId ? "selected" : ""}>பிரிவு ${escapeHtmlAttr(s.secId)} (${cnt}${escapeHtmlAttr(grpTxt)})</option>`;
    }).join("") +
    `<option value="ALL_EXPLICIT" ${activeSecFilter === 'ALL' ? "selected" : ""}>அனைத்துப் பிரிவுகளும் (${calc.evaluatedStudents.length})</option>`;

  // v11.15: Compact, sticky 6-Subject Header Columns with slimmer widths
  const subHeader12Html = header6Subs.map((sk, idx) => {
    const meta = HSC12_SUBJECT_MAP[sk] || { code: "", shortEn: sk, labelTa: sk, labelEn: sk };
    const rule = getSubjectSplitRule("12", sk);
    const titleStr = `${meta.code ? meta.code + " " : ""}${meta.labelTa}`;
    const bg = idx < 2 ? "#4c1d95" : (rule.mode === "TH_PR_INT" ? "#5b21b6" : "#1e3a8a");

    if (!isSplit) {
      return `<th style="text-align:center; background:${bg}; width:74px; min-width:68px; border-left:1px solid rgba(255,255,255,0.22);">
        <div style="font-size:0.74rem; font-weight:900; color:#ffffff; white-space:nowrap;">${escapeHtmlAttr(titleStr)}</div>
        <div style="font-size:0.62rem; color:#fde047; font-weight:800;">(100)</div>
      </th>`;
    }

    if (rule.mode === "TH_PR_INT") {
      return `<th style="text-align:center; background:${bg}; min-width:144px; border-left:1.5px solid rgba(255,255,255,0.25);">
        <div style="font-size:0.73rem; font-weight:900; color:#ffffff; margin-bottom:2px; white-space:nowrap;">${escapeHtmlAttr(titleStr)}</div>
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr 36px; gap:2px; background:rgba(0,0,0,0.28); padding:1px 2px; border-radius:4px; font-size:0.62rem; font-weight:900; color:#fde047;">
          <span>Th70</span>
          <span style="color:#7dd3fc;">Pr20</span>
          <span style="color:#5eead4;">In10</span>
          <span style="color:#86efac;">Tot</span>
        </div>
      </th>`;
    }

    if (rule.mode === "PR_INT_VOC") {
      return `<th style="text-align:center; background:#78350f; min-width:124px; border-left:1.5px solid rgba(255,255,255,0.25);">
        <div style="font-size:0.73rem; font-weight:900; color:#ffffff; margin-bottom:2px; white-space:nowrap;">${escapeHtmlAttr(titleStr)}</div>
        <div style="display:grid; grid-template-columns:1fr 1fr 36px; gap:2px; background:rgba(0,0,0,0.28); padding:1px 2px; border-radius:4px; font-size:0.62rem; font-weight:900; color:#fde047;">
          <span style="color:#7dd3fc;">Pr75</span>
          <span style="color:#5eead4;">In25</span>
          <span style="color:#86efac;">Tot</span>
        </div>
      </th>`;
    }

    return `<th style="text-align:center; background:${bg}; min-width:124px; border-left:1.5px solid rgba(255,255,255,0.25);">
      <div style="font-size:0.73rem; font-weight:900; color:#ffffff; margin-bottom:2px; white-space:nowrap;">${escapeHtmlAttr(titleStr)}</div>
      <div style="display:grid; grid-template-columns:1fr 1fr 36px; gap:2px; background:rgba(0,0,0,0.28); padding:1px 2px; border-radius:4px; font-size:0.62rem; font-weight:900; color:#fde047;">
        <span>Th90</span>
        <span style="color:#5eead4;">In10</span>
        <span style="color:#86efac;">Tot</span>
      </div>
    </th>`;
  }).join("");

  pane.innerHTML = `
    <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 10px;">
      <div class="mt-subbar-v1009">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:nowrap;">
          <span style="font-size:0.78rem; font-weight:900; color:#4c1d95; white-space:nowrap;">🏫 பிரிவு:</span>
          <select class="form-control mt-sec-select-v1009" style="border:1.5px solid #5b21b6; background:#f5f3ff; color:#3b0764;" onchange="_mtStuFilterSec=this.value; renderSchoolMidTermModule();">
            ${secOptsMenu12Html}
          </select>
          <span style="font-size:0.72rem; font-weight:800; color:#475569; background:#f1f5f9; border:1px solid #cbd5e1; padding:3px 8px; border-radius:999px; white-space:nowrap;">${filteredList.length} மாணவர்கள்</span>
        </div>
        <div style="display:flex; gap:5px; align-items:center; flex-wrap:nowrap;">
          ${isSplit ? `<button type="button" class="btn btn-primary btn-sm" onclick="autoFillFullInternalPracticalMarksForSchool()" style="background:#0f766e; border-color:#0f766e; font-weight:900; font-size:0.74rem; padding:4px 9px; white-space:nowrap;" title="அனைத்து மாணவர்களுக்கும் முழு Internal (10) & Practical (20) மதிப்பெண் நிரப்பு">⚡ Int/Pr நிரப்பு</button>` : ""}
          <div class="mt-dd-wrap-v1009">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleMtDropdownMenuV1009(this, event)" style="background:#ecfdf5; color:#047857; border:1.5px solid #10b981; font-weight:900; font-size:0.74rem; padding:4px 9px; white-space:nowrap;">
              📥 Excel Tools ▾
            </button>
            <div class="mt-dd-menu-v1009" onclick="window.closeAllMtDropdownMenusV1009()">
              <button type="button" class="btn btn-outline btn-sm" onclick="window.downloadMarkEntryExcelTemplateV988()" style="background:#ecfdf5; color:#047857; border-color:#10b981; font-weight:900;">
                📥 Mark Excel Template
              </button>
              <button type="button" class="btn btn-primary btn-sm" onclick="window.triggerMarkEntryExcelUploadV988()" style="background:#0f766e; border-color:#0f766e; font-weight:900;">
                📤 Mark Excel பதிவேற்று
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="openMidTermBulkPasteModal()" style="background:#eff6ff; color:#1d4ed8; border-color:#93c5fd; font-weight:900;">
                📋 Excel Copy-Paste
              </button>
            </div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="addMidTermStudentRows(1)" style="font-weight:800; font-size:0.74rem; padding:4px 8px; white-space:nowrap;">
            ➕ Add Student
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="openMarkResetConfirmModal()" style="background:#fef2f2; color:#dc2626; border:1.5px solid #fca5a5; font-weight:900; font-size:0.74rem; padding:4px 8px; white-space:nowrap;">
            🔄 Reset
          </button>
          <button type="button" class="btn btn-success btn-sm" onclick="saveSchoolMidTermData(true, false)" style="background:#16a34a; border-color:#15803d; color:#fff; font-weight:900; font-size:0.75rem; padding:4px 10px; white-space:nowrap;">
            💾 Save
          </button>
          ${!window.activeClassTeacherSession ? `
          <button type="button" class="btn btn-primary btn-sm" onclick="confirmAndFinalSubmitSchoolResultAnalysis()" style="background:${rec.isSubmitted ? 'linear-gradient(135deg,#15803d,#0f766e)' : 'linear-gradient(135deg,#0f766e,#1d4ed8)'}; border:none; color:#ffffff; font-weight:900; font-size:0.75rem; padding:4px 10px; white-space:nowrap;">
            ${rec.isSubmitted ? '✅ Final Submitted' : '✅ Final Submit'}
          </button>` : ""}
          ${(!window.activeClassTeacherSession && rec.isSubmitted) ? `
          <button type="button" class="btn btn-sm" onclick="if(typeof window.requestSchoolMidTermUnlockV986==='function') window.requestSchoolMidTermUnlockV986();" style="background:${rec.unlockRequested ? '#fef3c7' : '#fff7ed'}; color:${rec.unlockRequested ? '#92400e' : '#c2410c'}; border:1.5px solid ${rec.unlockRequested ? '#f59e0b' : '#ea580c'}; font-weight:900; font-size:0.72rem; padding:4px 8px; border-radius:7px; white-space:nowrap;">
            ${rec.unlockRequested ? '⏳ Unlock கோரிக்கை' : '🔓 Unlock'}
          </button>` : ""}
        </div>
      </div>
      <div class="table-responsive mt-mark-scroll-v1009">
        <table class="data-table mt-mark-grid-table">
          <thead>
            <tr style="background:#3b0764; color:#fff;">
              <th style="text-align:center; background:#3b0764; width:30px; min-width:30px;">வ.எண்</th>
              <th style="text-align:center; background:#3b0764; width:74px; min-width:68px;">Roll No</th>
              <th style="text-align:center; background:#3b0764; width:96px; min-width:92px;">EMIS ID</th>
              <th style="background:#115e59; min-width:190px; max-width:225px; text-align:left;">மாணவர் பெயர் • பாலினம்</th>
              <th style="text-align:center; background:#0f766e; width:46px; min-width:44px;">பிரிவு</th>
              <th style="text-align:center; background:#3b0764; width:86px; min-width:82px;">வருகை</th>
              ${subHeader12Html}
              <th style="text-align:center; background:#0f766e; width:52px; min-width:48px;">மொத்தம்</th>
              <th style="background:#0f766e; min-width:96px;">முடிவு</th>
              <th style="text-align:center; background:#3b0764; width:28px; min-width:26px;">🗑</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;
}

function on12thStudentMarkInput(idx, subKey, inpEl) {
  if (!activeSchoolSession || !inpEl) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const liveIdx = resolveStudentIndexByInputV1043(rec.students, idx, inpEl);
  if (liveIdx < 0 || !rec.students[liveIdx]) return;
  if (!rec.students[liveIdx].marks) rec.students[liveIdx].marks = {};
  const val = String(inpEl.value || "").trim().toUpperCase();
  rec.students[liveIdx].marks[subKey] = val;
  if (typeof window.recordPortalRaFieldDeltaV1211 === "function") {
    window.recordPortalRaFieldDeltaV1211(uNo, get12thTermStoreKey(_activeMidTermTermKey), rec.students[liveIdx], liveIdx, { marks: { [subKey]: val } });
  }
  saveExamResultAnalysisStore(true);

  const calc = computeSchool12thResultAnalysis(uNo, _activeMidTermTermKey);
  renderSchoolMidTermLiveKpiStrip(calc);
  const evStu = calc.evaluatedStudents[liveIdx];
  if (evStu) {
    const totEl = document.getElementById("mtStuTot_" + idx);
    const resEl = document.getElementById("mtStuRes_" + idx);
    if (totEl) totEl.textContent = evStu.total600;
    if (resEl) resEl.innerHTML = evStu.resultBadge;
  }
  const num = Number(val);
  if (val === "AB") {
    inpEl.style.background = "#fef2f2"; inpEl.style.color = "#dc2626";
  } else if (val === "EX") {
    inpEl.style.background = "#eff6ff"; inpEl.style.color = "#1d4ed8";
  } else if (val !== "" && !isNaN(num) && num < 35) {
    inpEl.style.background = "#fee2e2"; inpEl.style.color = "#991b1b"; inpEl.style.fontWeight = "900";
  } else if (val !== "" && !isNaN(num) && num === 100) {
    inpEl.style.background = "#dcfce7"; inpEl.style.color = "#166534"; inpEl.style.fontWeight = "900";
  } else {
    inpEl.style.background = "#fff"; inpEl.style.color = "#0f294a";
  }
}


function on12thStudentSplitMarkInput(idx, subKey, partKey, inpEl) {
  if (!activeSchoolSession || !inpEl) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
  const liveIdx = resolveStudentIndexByInputV1043(rec.students, idx, inpEl);
  const stu = liveIdx >= 0 ? rec.students[liveIdx] : null;
  if (!stu) return;
  if (!stu.markParts) stu.markParts = {};
  if (!stu.markParts[subKey]) stu.markParts[subKey] = { th: "", pr: "", in: "" };

  const rule = getSubjectSplitRule("12", subKey, stu.markParts);
  let val = String(inpEl.value || "").trim().toUpperCase();
  if (val !== "" && val !== "AB" && val !== "A" && val !== "EX" && val !== "E") {
    let n = Number(val);
    if (!isNaN(n)) {
      const maxAllowed = partKey === "th" ? rule.maxTh : (partKey === "pr" ? rule.maxPr : rule.maxInt);
      n = Math.max(0, Math.min(maxAllowed, Math.round(n)));
      val = String(n);
      if (inpEl.value !== val) inpEl.value = val;
    }
  }
  stu.markParts[subKey][partKey] = val;

  const evalPart = ensureStudentSubjectMarkParts(stu, subKey, "12", true);
  if (typeof window.recordPortalRaFieldDeltaV1211 === "function") {
    const _tot12 = (stu.marks && stu.marks[subKey] != null) ? String(stu.marks[subKey]) : "";
    window.recordPortalRaFieldDeltaV1211(uNo, get12thTermStoreKey(_activeMidTermTermKey), stu, liveIdx, {
      markParts: { [subKey]: { [partKey]: val } },
      marks: { [subKey]: _tot12 }
    });
  }
  saveExamResultAnalysisStore(true);

  const subTotEl = document.getElementById(`mt12SubTot_${idx}_${subKey}`);
  if (subTotEl) {
    const totDisp = evalPart.totalStr === "" ? "-" : (evalPart.failReason && evalPart.failReason.startsWith("Th <") ? `${evalPart.totalStr}!` : evalPart.totalStr);
    subTotEl.textContent = totDisp;
    if (evalPart.totalStr === "EX") {
      subTotEl.style.background = "#dbeafe"; subTotEl.style.color = "#1d4ed8"; subTotEl.style.borderColor = "#93c5fd";
    } else if (evalPart.totalStr === "") {
      subTotEl.style.background = "#f1f5f9"; subTotEl.style.color = "#64748b"; subTotEl.style.borderColor = "#cbd5e1";
    } else if (evalPart.isFail) {
      subTotEl.style.background = "#fee2e2"; subTotEl.style.color = "#991b1b"; subTotEl.style.borderColor = "#f87171";
    } else if (evalPart.totalStr === "100") {
      subTotEl.style.background = "#dcfce7"; subTotEl.style.color = "#166534"; subTotEl.style.borderColor = "#4ade80";
    } else {
      subTotEl.style.background = "#f0fdf4"; subTotEl.style.color = "#0f766e"; subTotEl.style.borderColor = "#86efac";
    }
  }

  const calc = computeSchool12thResultAnalysis(uNo, _activeMidTermTermKey);
  renderSchoolMidTermLiveKpiStrip(calc);
  const evStu = calc.evaluatedStudents[idx];
  if (evStu) {
    const totEl = document.getElementById("mtStuTot_" + idx);
    const resEl = document.getElementById("mtStuRes_" + idx);
    if (totEl) totEl.textContent = evStu.total600;
    if (resEl) resEl.innerHTML = evStu.resultBadge;
  }
}

// ============================================================================
// 12TH STANDARD OFFICIAL FORM - II ( 1 ) & FORM - II ( 2 ) HTML BUILDERS
// (Single-Page School Performance + Paginated Subject Performance with Repeated Header)
// ============================================================================
function build12thForm2_1ExactHtml(calc, forPrint) {
  const s = calc.sch;
  const sub = calc.subStats;
  const bdr = "border:1.5px solid #0f294a; padding:3.5px 3px; text-align:center; vertical-align:middle;";
  const hdrCell = `${bdr} background:#e2e8f0; color:#0f294a; font-weight:900;`;
  const subHdrCell = `${bdr} background:#f1f5f9; color:#0f294a; font-weight:900; font-size:0.74rem;`;
  const numCell = `class="ra-num" style="${bdr} background:#ffffff; color:#000000;"`;
  const numLgCell = `class="ra-num-lg" style="${bdr} background:#ffffff; color:#000000;"`;

  const remedialHtml = (!forPrint && calc.singleSubFailedStudents.length > 0) ? `
    <div style="margin-top:14px; background:#fff7ed; border:1.5px solid #fdba74; border-left:5px solid #ea580c; border-radius:10px; padding:10px 14px;">
      <div style="font-size:0.90rem; font-weight:900; color:#9a3412; margin-bottom:6px;">
        🎯 ஒரு பாடத்தில் மட்டும் தோல்வியடைந்த 12-ஆம் வகுப்பு மாணவர்கள் (Single Subject Failed Students: <span class="ra-num">${calc.singleSubFailedStudents.length}</span> மாணவர்கள்)
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${calc.singleSubFailedStudents.map((st, i) => `
          <span style="background:#fff; border:1px solid #fb923c; border-radius:6px; padding:4px 10px; font-size:0.78rem; font-weight:800; color:#7c2d12;">
            <strong>${i + 1}.</strong> <strong>${escapeHtmlAttr(st.name)}</strong> (Roll: <strong>${escapeHtmlAttr(st.rollNo)}</strong>, Sec: <strong>${escapeHtmlAttr(st.section)}</strong>) — <span style="color:#dc2626;">${escapeHtmlAttr(st.failedSubLabel)}: <strong>${escapeHtmlAttr(st.failedMark)}</strong></span> (மொத்தம்: <strong>${st.total600}/600</strong>)
          </span>
        `).join("")}
      </div>
    </div>
  ` : "";

  // v9.60 Dynamic Subject Columns: Show ONLY subjects actually present in this school & expand widths cleanly!
  const secMappedSubSet = new Set(["LANG", "ENG"]);
  ((calc.rec && calc.rec.sections) || []).forEach(sec => {
    (sec && Array.isArray(sec.groupSubjects) ? sec.groupSubjects : []).forEach(sk => { if (sk) secMappedSubSet.add(sk); });
  });
  const activeSubCatalog = HSC12_SUBJECTS_CATALOG.filter(sc => {
    const g = sub[sc.key];
    return (g && Number(g.stuCount || 0) > 0) || secMappedSubSet.has(sc.key);
  });
  const finalSubCatalog = activeSubCatalog.length > 0 ? activeSubCatalog : HSC12_SUBJECTS_CATALOG.slice(0, 6);
  const dynSubColWidthPct = (80 / finalSubCatalog.length).toFixed(2);
  const dynHdrFont = finalSubCatalog.length <= 10 ? "0.78rem" : (finalSubCatalog.length <= 14 ? "0.73rem" : "0.68rem");

  const resolveReal12thFormSubjectShort = (sc) => {
    if (!sc) return "";
    if (sc.key !== "OTH1" && sc.key !== "OTH2") return sc.shortEn || sc.labelEn || sc.key;
    const secs = Array.isArray(calc.rec && calc.rec.sections) ? calc.rec.sections : [];
    for (const sec of secs) {
      const gSubs = Array.isArray(sec && sec.groupSubjects) ? sec.groupSubjects : [];
      if (gSubs.length > 0 && !gSubs.includes(sc.key)) continue;
      const gc = String(sec && sec.groupCode || "").toUpperCase();
      const dg = String(sec && sec.dgeGroup || "").trim();
      if (dg === "2981" || gc.includes("OFFICE") || gc.includes("TYPO")) return sc.key === "OTH1" ? "Office\nMgmt" : "Typo\ngraphy";
      if (dg === "2982" || gc.includes("AUDIT")) return sc.key === "OTH1" ? "Auditing\n(Th)" : "Auditing\n(Pr)";
      if (dg === "2980" || gc.includes("AGRI")) return sc.key === "OTH1" ? "Agri.\nTheory" : "Agri.\nPract.";
      if (dg === "2977" || gc.includes("NURSING")) return sc.key === "OTH1" ? "Nursing\n(Th)" : "Nursing\n(Pr)";
      if (dg === "2971" || gc.includes("BME") || gc.includes("MECH")) return sc.key === "OTH1" ? "BME\nTheory" : "BME\nPract.";
      if (dg === "2972" || gc.includes("ELECTRICAL")) return sc.key === "OTH1" ? "Elec.\nTheory" : "Elec.\nPract.";
      if (dg === "2973" || gc.includes("ELECTRONICS")) return sc.key === "OTH1" ? "Elx.\nTheory" : "Elx.\nPract.";
      if (dg === "2602" || gc.includes("MICRO")) return sc.key === "OTH1" ? "Micro\nBio" : "Micro\nPr.";
      if (dg === "2501" || gc.includes("STAT")) return "Statis\ntics";
      if (gc.includes("AUTO")) return sc.key === "OTH1" ? "Auto\nTheory" : "Auto\nPract.";
      if (gc.includes("TEXTILE")) return sc.key === "OTH1" ? "Textile\nTech" : "Textile\nPract.";
      if (gc.includes("HOME")) return "Home\nScience";
      if (gc.includes("NUTRI")) return "Nutri\ntion";
      if (gc.includes("GEO")) return "Geog\nraphy";
      if (gc.includes("POL")) return "Pol.\nScience";
      // Check teacher's appointedSub if specific
      const tObj = sec && sec.teachers && sec.teachers[sc.key];
      const appSub = String(tObj && tObj.appointedSub || "").trim();
      if (appSub && !/^(OTH1|OTH2|OTHERS|VOCATIONAL|-)$/i.test(appSub)) {
        return appSub.length > 14 ? appSub.slice(0, 14) : appSub;
      }
    }
    return sc.key === "OTH1" ? "Voc.\nTheory" : "Voc.\nPract.";
  };

  const subHeadersHtml = finalSubCatalog.map(sc =>
    `<th style="${hdrCell} font-size:${dynHdrFont}; line-height:1.2; padding:4px 3px; width:${dynSubColWidthPct}%; word-break:keep-all; overflow-wrap:break-word;">${escapeHtmlAttr(resolveReal12thFormSubjectShort(sc)).replace(/\n/g, "<br>")}</th>`
  ).join("");

  const build21Row = (prop, bgHex, colorHex) => finalSubCatalog.map(sc => {
    const g = sub[sc.key] || { stuCount: 0 };
    const val = g.stuCount > 0 ? g[prop] : "";
    return `<td class="ra-f2-num-lg" style="${bdr} background:${bgHex}; color:${colorHex}; padding:3px 2px; width:${dynSubColWidthPct}%;">${val !== "" && val !== null && val !== undefined ? val : ""}</td>`;
  }).join("");

  return `
    <div class="ra-report-sheet" style="background:#ffffff; color:#000; padding:${forPrint ? '0' : '12px'}; border:${forPrint ? 'none' : '2px solid #0f294a; border-radius:10px;'};">
      <!-- Official FORM - II ( 1 ) Header Banner -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <tr>
          <td style="${bdr} width:18%; background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">SIVAGANGAI DISTRICT</td>
          <td style="${bdr} width:64%; background:#f5f3ff; font-weight:900; font-size:0.98rem; color:#4c1d95; line-height:1.22;">
            ${escapeHtmlAttr(calc.termMeta.reportHeaderEn)}<br>
            <span style="font-size:0.84rem; color:#0f294a;">SCHOOL PERFORMANCE (${escapeHtmlAttr(calc.termMeta.reportHeaderTa)})</span>
          </td>
          <td style="${bdr} width:18%; background:#fef3c7; font-weight:900; font-size:0.92rem; color:#92400e; line-height:1.2;">
            FORM - II ( 1 )<br>
            <span style="font-size:0.82rem; color:#0f294a;">UNIQUE NO : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.98rem; color:#000;">${escapeHtmlAttr(s.uNo)}</strong></span>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="${bdr} background:#ffffff; font-weight:900; text-align:left; font-size:0.86rem; padding:4px 8px; color:#0f294a;">
            NAME OF THE SCHOOL : <span style="color:#4c1d95; font-weight:900;">[${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameEn)} (${escapeHtmlAttr(s.nameTa)})</span> &nbsp;|&nbsp; UDISE : <span style="font-family:'Segoe UI',Arial,sans-serif; font-weight:900; color:#000;">${escapeHtmlAttr(s.udiseNo || "-")}</span>
          </td>
          <td style="${bdr} background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">
            STD : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:1.0rem; color:#5b21b6;">12th</strong>
          </td>
        </tr>
      </table>

      <!-- PART 1: ATTENDANCE & OVERALL PASS/FAIL -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <thead>
          <tr>
            <th colspan="3" style="${hdrCell} font-size:0.78rem;">No.of Students as per NR</th>
            <th colspan="3" style="${hdrCell} font-size:0.78rem;">Long Absent</th>
            <th colspan="3" style="${hdrCell} font-size:0.76rem; line-height:1.12;">Absent<br><span style="font-size:0.63rem; font-weight:800;">(6 பாடத் தேர்வுகளுக்கும் வருகைதராதவர்கள்)</span></th>
            <th colspan="3" style="${bdr} background:#dbeafe; color:#0f294a; font-weight:900; font-size:0.78rem;">No.of Students Appeared</th>
            <th colspan="3" style="${bdr} background:#dcfce7; color:#0f294a; font-weight:900; font-size:0.78rem;">No.of Students Passed</th>
            <th rowspan="2" style="${bdr} background:#fef3c7; color:#78350f; font-weight:900; width:7.5%; font-size:0.82rem;">Pass<br>%</th>
            <th colspan="3" style="${bdr} background:#fee2e2; color:#0f294a; font-weight:900; font-size:0.78rem;">No.of Failed Student</th>
          </tr>
          <tr>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell} background:#eff6ff;">Male</th><th style="${subHdrCell} background:#eff6ff;">Female</th><th style="${subHdrCell} background:#dbeafe;">Total</th>
            <th style="${subHdrCell} background:#f0fdf4;">Male</th><th style="${subHdrCell} background:#f0fdf4;">Female</th><th style="${subHdrCell} background:#dcfce7;">Total</th>
            <th style="${subHdrCell} background:#fef2f2;">Male</th><th style="${subHdrCell} background:#fef2f2;">Female</th><th style="${subHdrCell} background:#fee2e2;">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr style="height:28px;">
            <td ${numCell}>${calc.emis.m}</td><td ${numCell}>${calc.emis.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.emis.t}</td>
            <td ${numCell}>${calc.la.m}</td><td ${numCell}>${calc.la.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.la.t}</td>
            <td ${numCell}>${calc.ab.m}</td><td ${numCell}>${calc.ab.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.ab.t}</td>
            <td ${numCell} style="${bdr} background:#eff6ff; color:#0f172a;">${calc.appeared.m}</td><td ${numCell} style="${bdr} background:#eff6ff; color:#0f172a;">${calc.appeared.f}</td><td ${numLgCell} style="${bdr} background:#dbeafe; color:#1e3a8a;">${calc.appeared.t}</td>
            <td ${numCell} style="${bdr} background:#f0fdf4; color:#0f172a;">${calc.passed.m}</td><td ${numCell} style="${bdr} background:#f0fdf4; color:#0f172a;">${calc.passed.f}</td><td ${numLgCell} style="${bdr} background:#dcfce7; color:#14532d;">${calc.passed.t}</td>
            <td class="ra-num-lg" style="${bdr} background:#fef3c7; color:#78350f;">${calc.passPctStr}</td>
            <td ${numCell} style="${bdr} background:#fef2f2; color:#7f1d1d;">${calc.failed.m}</td><td ${numCell} style="${bdr} background:#fef2f2; color:#7f1d1d;">${calc.failed.f}</td><td ${numLgCell} style="${bdr} background:#fee2e2; color:#991b1b;">${calc.failed.t}</td>
          </tr>
        </tbody>
      </table>

      <!-- PART 2: COUNT OF FAILED SUBJECTS (1-6), SCIENCE/ARTS FIRST MARK (OUT OF 600), SCHOOL AVG MARK (OUT OF 100) & MARK RANGE -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <thead>
          <tr>
            <th colspan="6" style="${hdrCell} font-size:0.78rem;">Count of Failed Subjects</th>
            <th colspan="2" style="${bdr} background:#ede9fe; color:#4c1d95; font-weight:900; font-size:0.78rem;">School First Mark (Out of 600)</th>
            <th rowspan="2" style="${bdr} background:#f5f3ff; color:#4c1d95; font-weight:900; width:11%; font-size:0.76rem; line-height:1.15;">School Average Mark<br><span style="font-size:0.68rem; color:#0f294a;">(Out of 100)</span></th>
            <th colspan="4" style="${bdr} background:#ecfeff; color:#0f294a; font-weight:900; font-size:0.78rem;">No.of Students - MARK RANGE ( Total Marks )</th>
          </tr>
          <tr>
            <th style="${subHdrCell} line-height:1.1;">Single<br>Subject</th>
            <th style="${subHdrCell} line-height:1.1;">Two<br>Subjects</th>
            <th style="${subHdrCell} line-height:1.1;">Three<br>Subjects</th>
            <th style="${subHdrCell} line-height:1.1;">Four<br>Subjects</th>
            <th style="${subHdrCell} line-height:1.1;">Five<br>Subjects</th>
            <th style="${subHdrCell} line-height:1.1;">All<br>Subjects</th>
            <th style="${subHdrCell} background:#ede9fe; color:#4c1d95; line-height:1.1;">Science<br>Stream</th>
            <th style="${subHdrCell} background:#fae8ff; color:#701a75; line-height:1.1;">Arts<br>Stream</th>
            <th style="${subHdrCell} line-height:1.1;">Below 60%<br>(&lt;=360 Marks)</th>
            <th style="${subHdrCell} line-height:1.1;">60% to 80%<br>(361-480 Marks)</th>
            <th style="${subHdrCell} line-height:1.1;">Above 80%<br>(481-600 Marks)</th>
            <th style="${subHdrCell} background:#cffafe; color:#0e7490;">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr style="height:28px;">
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${calc.failedSubCounts.s1}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s2}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s3}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s4}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s5}</td>
            <td ${numLgCell} style="${bdr} background:#ffffff; color:#991b1b;">${calc.failedSubCounts.s6}</td>
            <td class="ra-num-lg" style="${bdr} background:#ede9fe; color:#4c1d95;">${calc.firstMarkScience || "-"}</td>
            <td class="ra-num-lg" style="${bdr} background:#fae8ff; color:#701a75;">${calc.firstMarkArts || "-"}</td>
            <td class="ra-num-xl" style="${bdr} background:#f5f3ff; color:#4c1d95;">${calc.schoolAvgMark100}</td>
            <td ${numLgCell}>${calc.totalMarkRanges.below60}</td>
            <td ${numLgCell}>${calc.totalMarkRanges.r60_80}</td>
            <td ${numLgCell}>${calc.totalMarkRanges.above80}</td>
            <td class="ra-num-lg" style="${bdr} background:#cffafe; color:#0e7490;">${calc.totalMarkRanges.total}</td>
          </tr>
        </tbody>
      </table>

      <!-- PART 3: 21-SUBJECT PERFORMANCE MATRIX -->
      <table style="width:100%; border-collapse:collapse; font-size:0.74rem; table-layout:fixed;">
        <thead>
          <tr>
            <th colspan="2" style="${hdrCell} text-align:left; font-size:0.78rem; padding-left:6px; width:20%;">SUBJECTS &rArr;</th>
            ${subHeadersHtml}
          </tr>
        </thead>
        <tbody>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#f8fafc; text-align:left; font-weight:900; padding-left:6px;">No.of Students</td>
            ${build21Row("stuCount", "#f8fafc", "#0f172a")}
          </tr>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:6px;">Exemption</td>
            ${build21Row("exemption", "#ffffff", "#334155")}
          </tr>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#fef2f2; text-align:left; font-weight:900; color:#991b1b; padding-left:6px;">Failed</td>
            ${build21Row("failed", "#fef2f2", "#dc2626")}
          </tr>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#eff6ff; text-align:left; font-weight:900; color:#1e3a8a; padding-left:6px;">SUBJECT AVERAGE MARK</td>
            ${build21Row("avgMark", "#eff6ff", "#1e3a8a")}
          </tr>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:6px;">HIGHEST MARK</td>
            ${build21Row("highestMark", "#ffffff", "#000000")}
          </tr>
          <tr style="height:22px;">
            <td rowspan="4" style="${bdr} background:#f8fafc; font-weight:900; width:10%; font-size:0.70rem; line-height:1.15;">MARK RANGE<br>(SUBJECT WISE)</td>
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:5px; width:10%;">35 - 60 Marks</td>
            ${build21Row("r35_60", "#ffffff", "#000000")}
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:5px;">61 - 80 Marks</td>
            ${build21Row("r61_80", "#ffffff", "#000000")}
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:5px;">81 - 99 Marks</td>
            ${build21Row("r81_99", "#ffffff", "#000000")}
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#f0fdf4; text-align:left; font-weight:900; color:#14532d; padding-left:5px;">No.of Centum</td>
            ${build21Row("centum", "#f0fdf4", "#15803d")}
          </tr>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#fffbeb; text-align:left; font-weight:900; color:#92400e; padding-left:6px;">Single Subject Failed (Sub.Wise)</td>
            ${build21Row("singleSubFailed", "#fffbeb", "#b45309")}
          </tr>
        </tbody>
      </table>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding:2px 10px 0 10px; font-size:0.84rem; font-weight:900; color:#000;">
        <div>நாள் (Date): <span style="font-family:'Segoe UI',Arial,sans-serif; font-weight:900;">${formatDateDisplayDMY(new Date().toISOString().slice(0, 10))}</span></div>
        <div>தலைமையாசிரியர் கையொப்பம் (Signature of the Headmaster)</div>
      </div>
    </div>
    ${remedialHtml}
  `;
}

function build12thForm2_2SinglePageTableHtml(calc, pageRows, pageIdx, totalPages, forPrint) {
  const s = calc.sch;
  const bdr = "border:1.5px solid #0f294a; padding:3.5px 2.5px; text-align:center; vertical-align:middle;";
  const hdrCell = `${bdr} background:#e2e8f0; color:#0f294a; font-weight:900; font-size:0.73rem; line-height:1.12;`;
  const subHdrCell = `${bdr} background:#f1f5f9; color:#0f294a; font-weight:900; font-size:0.69rem; line-height:1.1;`;
  const f2Num = `class="ra-f2-num" style="${bdr} background:#ffffff; color:#000000;"`;
  const f2NumLg = `class="ra-f2-num-lg" style="${bdr} background:#ffffff; color:#000000;"`;

  const tbodyHtml = pageRows.map(r => {
    if (r.isBlank) {
      return `<tr style="height:25px;">
        <td ${f2Num}>${r.sno}</td>
        <td style="${bdr} background:#fff;"></td><td style="${bdr} background:#fff;"></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}>0</td><td ${f2Num}></td><td ${f2Num}>0</td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
      </tr>`;
    }
    const t = r.teacher || {};
    const tNameDisp = t.nameTa || t.nameEn || "(பிரிவு 1A-ல் முதுகலை ஆசிரியரைத் தேர்ந்தெடுக்கவும்)";
    const coT = (r.subKey === "BIO" && t.coTeacher && (t.coTeacher.nameTa || t.coTeacher.nameEn)) ? t.coTeacher : null;
    const coNameDisp = coT ? (coT.nameTa || coT.nameEn) : "";
    const teacherCellInner = coT
      ? `
          <div style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:700; color:#0f294a; font-size:0.74rem; line-height:1.34; letter-spacing:0; word-break:break-word;">
            ${escapeHtmlAttr(tNameDisp)} <span style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.62rem; color:#15803d; font-weight:800;">(Bio-Botany)</span>
          </div>
          ${t.desig ? `<div style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.61rem; color:#475569; font-weight:700; line-height:1.2;">${escapeHtmlAttr(t.desig)}</div>` : ""}
          <div style="border-top:1px dashed #cbd5e1; margin:3px 0; padding-top:3px;">
            <div style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:700; color:#0f294a; font-size:0.74rem; line-height:1.34; letter-spacing:0; word-break:break-word;">
              ${escapeHtmlAttr(coNameDisp)} <span style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.62rem; color:#0369a1; font-weight:800;">(Bio-Zoology)</span>
            </div>
            ${coT.desig ? `<div style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.61rem; color:#475569; font-weight:700; line-height:1.2;">${escapeHtmlAttr(coT.desig)}</div>` : ""}
          </div>
        `
      : `
          <div style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:700; color:#0f294a; font-size:0.76rem; line-height:1.38; letter-spacing:0; word-break:break-word;">${escapeHtmlAttr(tNameDisp)}</div>
          ${t.desig ? `<div style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.64rem; color:#475569; font-weight:700; line-height:1.25; margin-top:2px; letter-spacing:0.2px;">${escapeHtmlAttr(t.desig)}</div>` : ""}
        `;
    return `
      <tr style="min-height:32px;">
        <td ${f2NumLg}>${r.sno}</td>
        <td style="${bdr} background:#ffffff; text-align:left; vertical-align:middle; padding:5px 7px;">
          ${teacherCellInner}
        </td>
        <td style="${bdr} background:#ffffff; font-weight:900; color:#4c1d95; font-size:0.74rem; line-height:1.12;">
          ${escapeHtmlAttr(r.subLabelEn)}<br><span style="font-size:0.65rem; color:#0f766e; font-weight:900;">(Sec ${escapeHtmlAttr(r.secId)})</span>
        </td>
        <td ${f2NumLg}>${r.stuCount}</td>
        <td ${f2Num}>${r.la}</td>
        <td ${f2Num}>${r.ab}</td>
        <td ${f2Num}>${r.ex}</td>
        <td ${f2NumLg} style="${bdr} background:#eff6ff; color:#1e3a8a;">${r.appear}</td>
        <td ${f2NumLg} style="${bdr} background:#f0fdf4; color:#14532d;">${r.pass}</td>
        <td ${f2NumLg} style="${bdr} background:#fef2f2; color:#991b1b;">${r.fail}</td>
        <td ${f2NumLg} style="${bdr} background:#fef3c7; color:#78350f; font-size:0.86rem !important;">${r.passPct}</td>
        <td ${f2NumLg} style="${bdr} background:#ffffff; color:#1e3a8a;">${r.avgMark}</td>
        <td ${f2Num}>${r.maxMark}</td>
        <td ${f2Num} data-keep-zero="1">${r.minMark === null || r.minMark === undefined ? "-" : r.minMark}</td>
        <td ${f2Num}>${r.r35_60}</td>
        <td ${f2Num}>${r.r61_80}</td>
        <td ${f2Num}>${r.r81_99}</td>
        <td ${f2NumLg} style="${bdr} background:#f0fdf4; color:#15803d;">${r.centum}</td>
        <td ${f2NumLg} style="${bdr} background:#fffbeb; color:#b45309;">${r.failThisSubOnly}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubAppear || "-")}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubPass || "-")}</td>
        <td ${f2Num} style="${bdr} background:#ffffff; color:#000; font-size:0.82rem !important;">${escapeHtmlAttr(r.pubPassPct || "-")}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubAvg || "-")}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubCentum || "-")}</td>
      </tr>
    `;
  }).join("");

  const pageBadge = totalPages > 1 ? ` <span style="font-size:0.76rem; color:#4c1d95;">(Page ${pageIdx + 1} of ${totalPages})</span>` : "";

  return `
    <div class="ra-report-sheet" style="background:#ffffff; color:#000; padding:${forPrint ? '0' : '12px'}; border:${forPrint ? 'none' : '2px solid #0f294a; border-radius:10px;'};">
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <tr>
          <td style="${bdr} width:18%; background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">SIVAGANGAI DISTRICT</td>
          <td style="${bdr} width:64%; background:#f5f3ff; font-weight:900; font-size:0.98rem; color:#4c1d95; line-height:1.22;">
            ${escapeHtmlAttr(calc.termMeta.reportHeaderEn)}<br>
            <span style="font-size:0.84rem; color:#0f294a;">SUBJECT PERFORMANCE (${escapeHtmlAttr(calc.termMeta.reportHeaderTa)})${pageBadge}</span>
          </td>
          <td style="${bdr} width:18%; background:#fef3c7; font-weight:900; font-size:0.92rem; color:#92400e; line-height:1.2;">
            FORM - II ( 2 )<br>
            <span style="font-size:0.82rem; color:#0f294a;">UNIQUE NO : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.98rem; color:#000;">${escapeHtmlAttr(s.uNo)}</strong></span>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="${bdr} background:#ffffff; font-weight:900; text-align:left; font-size:0.86rem; padding:4px 8px; color:#0f294a;">
            NAME OF THE SCHOOL : <span style="color:#4c1d95; font-weight:900;">[${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameEn)} (${escapeHtmlAttr(s.nameTa)})</span>
          </td>
          <td style="${bdr} background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">
            STD : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:1.0rem; color:#5b21b6;">12th</strong>
          </td>
        </tr>
      </table>

      <table style="width:100%; border-collapse:collapse; table-layout:fixed;">
        <colgroup>
          <col style="width:2.9%;">
          <col style="width:17.2%;">
          <col style="width:8.5%;">
          <col style="width:3.4%;">
          <col style="width:2.4%;">
          <col style="width:2.4%;">
          <col style="width:2.4%;">
          <col style="width:3.8%;">
          <col style="width:3.4%;">
          <col style="width:3.0%;">
          <col style="width:5.6%;">
          <col style="width:3.7%;">
          <col style="width:3.2%;">
          <col style="width:3.2%;">
          <col style="width:3.2%;">
          <col style="width:3.2%;">
          <col style="width:3.2%;">
          <col style="width:3.3%;">
          <col style="width:3.3%;">
          <col style="width:3.5%;">
          <col style="width:3.2%;">
          <col style="width:5.2%;">
          <col style="width:3.5%;">
          <col style="width:2.9%;">
        </colgroup>
        <thead>
          <tr>
            <th rowspan="2" style="${hdrCell}">S.<br>No</th>
            <th rowspan="2" style="${hdrCell}">Name of the Teacher</th>
            <th rowspan="2" style="${hdrCell}">Subject</th>
            <th rowspan="2" style="${hdrCell}">No.of<br>Stu.</th>
            <th rowspan="2" style="${hdrCell}">LA</th>
            <th rowspan="2" style="${hdrCell}">AB</th>
            <th rowspan="2" style="${hdrCell}">Ex.</th>
            <th rowspan="2" style="${hdrCell} background:#dbeafe; font-size:0.64rem; white-space:nowrap;">Appear</th>
            <th rowspan="2" style="${hdrCell} background:#dcfce7;">Pass</th>
            <th rowspan="2" style="${hdrCell} background:#fee2e2;">Fail</th>
            <th rowspan="2" style="${hdrCell} background:#fef3c7;">Pass<br>%</th>
            <th rowspan="2" style="${hdrCell}">Avg.<br>Mark</th>
            <th rowspan="2" style="${hdrCell}">Max.<br>Mark</th>
            <th rowspan="2" style="${hdrCell}">Min.<br>Mark</th>
            <th colspan="4" style="${hdrCell} background:#ecfeff;">Mark Range (Passed Stu.)</th>
            <th rowspan="2" style="${hdrCell} background:#fffbeb;">Fail<br>Sub.<br>only</th>
            <th colspan="5" style="${hdrCell} background:#f5f3ff;">Mar/Apr' 2026 PUBLIC EXAM</th>
          </tr>
          <tr>
            <th style="${subHdrCell}">35-60</th>
            <th style="${subHdrCell}">61-80</th>
            <th style="${subHdrCell}">81-99</th>
            <th style="${subHdrCell}">100</th>
            <th style="${subHdrCell} font-size:0.62rem; white-space:nowrap;">Appear</th>
            <th style="${subHdrCell}">Pass</th>
            <th style="${subHdrCell}">Pass %</th>
            <th style="${subHdrCell}">Avg</th>
            <th style="${subHdrCell}">100</th>
          </tr>
        </thead>
        <tbody>${tbodyHtml}</tbody>
      </table>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding:2px 10px 0 10px; font-size:0.84rem; font-weight:900; color:#000;">
        <div>நாள் (Date): <span style="font-family:'Segoe UI',Arial,sans-serif; font-weight:900;">${formatDateDisplayDMY(new Date().toISOString().slice(0, 10))}</span></div>
        <div>தலைமையாசிரியர் கையொப்பம் (Signature of the Headmaster)</div>
      </div>
    </div>
  `;
}

function build12thForm2_2ExactHtml(calc, forPrint) {
  const rowsList = calc.f2Rows.slice();
  // v6.5: Show only rows with actual teacher/subject details (no trailing empty rows)
  if (!forPrint || rowsList.length <= 12) {
    return build12thForm2_2SinglePageTableHtml(calc, rowsList, 0, 1, forPrint);
  }
  // If more than 12 rows in Print/PDF mode, paginate into chunks of 10 rows per page and repeat the full table header on each page!
  const chunkSize = 10;
  const pages = [];
  for (let i = 0; i < rowsList.length; i += chunkSize) {
    pages.push(rowsList.slice(i, i + chunkSize));
  }
  return pages.map((chunk, idx) =>
    `<div class="${idx < pages.length - 1 ? 'ra-pdf-subpage-break' : ''}" style="${idx > 0 ? 'page-break-before:always; break-before:page; margin-top:4mm;' : ''}">${build12thForm2_2SinglePageTableHtml(calc, chunk, idx, pages.length, true)}</div>`
  ).join("");
}



function openMarkResetConfirmModal() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const is12 = (_activeResultAnalysisStd === "12");
  const rec = is12
    ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
    : getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");
  const termMeta = EXAM_RESULT_TERMS_META[_activeMidTermTermKey] || { shortName: _activeMidTermTermKey };
  const detailEl = document.getElementById("raMarkResetModalDetailText");
  if (detailEl) {
    detailEl.innerHTML = `<strong>வகுப்பு:</strong> ${is12 ? "12-ஆம் வகுப்பு (HSC +2)" : "10-ஆம் வகுப்பு (SSLC)"} &nbsp;|&nbsp; <strong>தேர்வு:</strong> ${escapeHtmlAttr(termMeta.shortName)}<br><span style="color:#7f1d1d;">கீழே தேர்ந்தெடுக்கும் பிரிவின் மதிப்பெண்கள் மட்டுமே அழிக்கப்படும் (பிற தேர்வுகள் மற்றும் மாணவர் பெயர்/பிரிவு விவரங்கள் மாறாது).</span>`;
  }
  const secSel = document.getElementById("raMarkResetSectionSelect");
  if (secSel) {
    const stuArr = Array.isArray(rec && rec.students) ? rec.students : [];
    const secCounts = new Map();
    (Array.isArray(rec && rec.sections) ? rec.sections : []).forEach(s => {
      const sid = String(s && s.secId || "").trim().toUpperCase();
      if (sid) secCounts.set(sid, 0);
    });
    stuArr.forEach(st => {
      const sid = String(st && st.section || "A").trim().toUpperCase();
      secCounts.set(sid, (secCounts.get(sid) || 0) + 1);
    });
    const secKeys = Array.from(secCounts.keys());
    const activeSec = (typeof _mtStuFilterSec === "string" && _mtStuFilterSec && _mtStuFilterSec !== "ALL" && _mtStuFilterSec !== "ALL_EXPLICIT")
      ? String(_mtStuFilterSec).trim().toUpperCase()
      : (secKeys.length === 1 ? secKeys[0] : "ALL");
    let opts = secKeys.map(sid => `<option value="${escapeHtmlAttr(sid)}" ${sid === activeSec ? "selected" : ""}>பிரிவு ${escapeHtmlAttr(sid)} மட்டும் (Section ${escapeHtmlAttr(sid)} Only — ${secCounts.get(sid)} மாணவர்கள்)</option>`).join("");
    if (secKeys.length > 1) {
      opts += `<option value="ALL" ${activeSec === "ALL" ? "selected" : ""}>⚠️ அனைத்துப் பிரிவுகளும் (All Sections — ${stuArr.length} மாணவர்கள்)</option>`;
    }
    secSel.innerHTML = opts || `<option value="ALL">அனைத்துப் பிரிவுகளும் (${stuArr.length} மாணவர்கள்)</option>`;
  }
  const modal = document.getElementById("raMarkResetConfirmModal");
  if (modal) modal.style.display = "flex";
}

function closeMarkResetConfirmModal() {
  const modal = document.getElementById("raMarkResetConfirmModal");
  if (modal) modal.style.display = "none";
}

function confirmAndExecuteMarkReset() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const is12 = (_activeResultAnalysisStd === "12");
  const rec = is12
    ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
    : getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");

  rec.marksResetByUser = true;
  rec.isSubmitted = false;
  rec.submittedAt = "";
  rec.updatedAt = new Date().toISOString();

  const secSel = document.getElementById("raMarkResetSectionSelect");
  const targetSec = secSel ? String(secSel.value || "ALL").trim().toUpperCase() : "ALL";
  let resetCount = 0;

  const _tkResetStore = is12 ? get12thTermStoreKey(_activeMidTermTermKey) : _activeMidTermTermKey;
  (rec.students || []).forEach((st, stIdx) => {
    if (!st) return;
    const stSec = String(st.section || "A").trim().toUpperCase();
    if (targetSec !== "ALL" && stSec !== targetSec) return;
    st.status = "PRESENT";
    st.marks = is12 ? {} : { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" };
    st.markParts = {};
    if (typeof window.recordPortalRaFieldDeltaV1211 === "function") {
      window.recordPortalRaFieldDeltaV1211(uNo, _tkResetStore, st, stIdx, { _fullReset: true });
    }
    resetCount++;
  });

  if (targetSec !== "ALL") {
    const tkStore = is12 ? `${_activeMidTermTermKey}__STD12` : _activeMidTermTermKey;
    if (typeof _dirtyRaTermKeysByUNo === "object") {
      if (!_dirtyRaTermKeysByUNo[uNo]) _dirtyRaTermKeysByUNo[uNo] = new Set();
      _dirtyRaTermKeysByUNo[uNo].add(tkStore);
    }
    if (typeof window._dirtyRaSectionsByUNo === "object") {
      if (!window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo] = new Set();
      window._dirtyRaSectionsByUNo[uNo].add(targetSec);
    }
  }

  saveExamResultAnalysisStore();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] reset marks for ${_activeResultAnalysisStd}th ${_activeMidTermTermKey} (Sec: ${targetSec})`, uNo);
  }
  closeMarkResetConfirmModal();
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(
      targetSec !== "ALL"
        ? `🔄 பிரிவு ${targetSec} மாணவர்களின் (${resetCount} பேர்) மதிப்பெண்கள் மட்டும் வெற்றிகரமாக அழிக்கப்பட்டன!`
        : `🔄 இத்தேர்விற்குரிய அனைத்துப் பிரிவு மாணவர்களின் (${resetCount} பேர்) மதிப்பெண்களும் அழிக்கப்பட்டன!`,
      "#dc2626",
      true
    );
  }
}

if (typeof window !== "undefined") {
  window.openMarkResetConfirmModal = openMarkResetConfirmModal;
  window.closeMarkResetConfirmModal = closeMarkResetConfirmModal;
  window.confirmAndExecuteMarkReset = confirmAndExecuteMarkReset;
}

function autoFillFullInternalPracticalMarksForSchool() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const is12 = (_activeResultAnalysisStd === "12");
  if (!isSplitMarkExamTerm(_activeMidTermTermKey)) {
    showToast("ℹ️ முதல் மற்றும் இரண்டாம் இடைப்பருவத்தேர்வுகளுக்கு Internal / Practical கலங்கள் கிடையாது.", "#0284c7");
    return;
  }
  if (is12) {
    const rec12 = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
    const secMap = {};
    (rec12.sections || []).forEach(s => { secMap[s.secId] = s; });
    const _tk12Auto = get12thTermStoreKey(_activeMidTermTermKey);
    (rec12.students || []).forEach((stu, stuIdx) => {
      if (stu.status === "LA" || stu.status === "AB" || stu.status === "HB") return;
      if (!stu.markParts) stu.markParts = {};
      const secObj = secMap[stu.section] || rec12.sections[0] || { groupSubjects: ["PHY", "CHE", "BIO", "MAT"] };
      const stu6Subs = get12thSection6Subjects(secObj);
      const _cParts = {}, _cMarks = {};
      stu6Subs.forEach(sk => {
        const rule = getSubjectSplitRule("12", sk, stu.markParts);
        if (!stu.markParts[sk]) stu.markParts[sk] = { th: "", pr: "", in: "" };
        let chg = false;
        if (rule.mode === "TH_PR_INT") {
          if (!stu.markParts[sk].pr) { stu.markParts[sk].pr = "20"; _cParts[sk] = Object.assign(_cParts[sk] || {}, { pr: "20" }); chg = true; }
          if (!stu.markParts[sk].in) { stu.markParts[sk].in = "10"; _cParts[sk] = Object.assign(_cParts[sk] || {}, { in: "10" }); chg = true; }
        } else if (rule.mode === "PR_INT_VOC") {
          if (!stu.markParts[sk].pr) { stu.markParts[sk].pr = "75"; _cParts[sk] = Object.assign(_cParts[sk] || {}, { pr: "75" }); chg = true; }
          if (!stu.markParts[sk].in) { stu.markParts[sk].in = "25"; _cParts[sk] = Object.assign(_cParts[sk] || {}, { in: "25" }); chg = true; }
        } else {
          if (!stu.markParts[sk].in) { stu.markParts[sk].in = "10"; _cParts[sk] = Object.assign(_cParts[sk] || {}, { in: "10" }); chg = true; }
        }
        ensureStudentSubjectMarkParts(stu, sk, "12", true);
        if (chg && stu.marks && stu.marks[sk] != null) _cMarks[sk] = String(stu.marks[sk]);
      });
      if (Object.keys(_cParts).length > 0 && typeof window.recordPortalRaFieldDeltaV1211 === "function") {
        window.recordPortalRaFieldDeltaV1211(uNo, _tk12Auto, stu, stuIdx, { markParts: _cParts, marks: _cMarks });
      }
    });
    saveExamResultAnalysisStore();
    renderSchoolMidTermModule();
    showToast("⚡ அனைத்து 12-ஆம் வகுப்பு மாணவர்களுக்கும் முழு Internal (10) & Practical (20) மதிப்பெண்கள் நிரப்பப்பட்டன!", "#0f766e", true);
  } else {
    const rec10 = getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");
    (rec10.students || []).forEach((stu, stuIdx) => {
      if (stu.status === "LA" || stu.status === "AB" || stu.status === "HB") return;
      if (!stu.markParts) stu.markParts = {};
      if (!stu.markParts.SCIENCE) stu.markParts.SCIENCE = { th: "", pr: "", in: "" };
      const wasEmpty = !stu.markParts.SCIENCE.pr;
      if (wasEmpty) stu.markParts.SCIENCE.pr = "25";
      ensureStudentSubjectMarkParts(stu, "SCIENCE", "10", true);
      if (wasEmpty && typeof window.recordPortalRaFieldDeltaV1211 === "function") {
        const _sciTot = (stu.marks && stu.marks.SCIENCE != null) ? String(stu.marks.SCIENCE) : "";
        window.recordPortalRaFieldDeltaV1211(uNo, _activeMidTermTermKey, stu, stuIdx, {
          markParts: { SCIENCE: { pr: "25" } },
          marks: { SCIENCE: _sciTot }
        });
      }
    });
    saveExamResultAnalysisStore();
    renderSchoolMidTermModule();
    showToast("⚡ அனைத்து 10-ஆம் வகுப்பு மாணவர்களுக்கும் அறிவியல் செய்முறை (Science Practical: 25) மதிப்பெண் நிரப்பப்பட்டது!", "#0f766e", true);
  }
}

function loadUlagampatti206RealTml70Students() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  if (uNo !== "206") return;
  _activeResultAnalysisStd = "12";
  if (!isSplitMarkExamTerm(_activeMidTermTermKey)) {
    _activeMidTermTermKey = "2027_SPECIAL_MODEL";
  }
  const rec12 = getSchool12thExamRecord("206", _activeMidTermTermKey);
  rec12.sections = autoBuildDefault12thSectionsForSchool("206");
  showToast("ℹ️ உலகம்பட்டி (206) முன்-பதிவேற்ற மாணவர் பட்டியல் v8.6-இல் நீக்கப்பட்டுள்ளது. EMIS Excel பதிவேற்றத்தைப் பயன்படுத்தவும்.", "#0369a1", true);
  return;
  syncSchool12thClassMasterFromRecord("206", rec12);
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast("📊 உலகம்பட்டி அரசு மேல்நிலைப்பள்ளியின் 70 மாணவர்களின் Modified_TML.xlsx (Theory + Practical + Internal) மதிப்பெண்கள் ஏற்றப்பட்டன!", "#be185d", true);
}

function triggerModifiedTmlExcelUpload(isDistrictMode) {
  const inp = document.getElementById(isDistrictMode ? "admModifiedTmlExcelInput" : "schModifiedTmlExcelInput");
  if (inp) {
    inp.value = "";
    inp.click();
  }
}

function handleModifiedTmlExcelUpload(fileInput, isDistrictMode) {
  if (!fileInput || !fileInput.files || fileInput.files.length === 0) return;
  const file = fileInput.files[0];
  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const bytes = new Uint8Array(e.target.result);
      let rowsAoA = [];
      if (typeof XLSX !== "undefined") {
        const wb = XLSX.read(bytes, { type: "array", codepage: 65001 });
        const sheetName = wb.SheetNames.find(n => /tml/i.test(n)) || wb.SheetNames[0];
        rowsAoA = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "" });
      } else {
        showToast("⚠️ Excel (.xlsx) நூலகம் தயாராக இல்லை.", "#ef4444");
        return;
      }

      if (!Array.isArray(rowsAoA) || rowsAoA.length < 2) {
        showToast("⚠️ பதிவேற்றிய TML கோப்பில் தரவுகள் காணப்படவில்லை.", "#ef4444");
        return;
      }

      const headers = (rowsAoA[0] || []).map(h => String(h || "").trim());
      const colSchl = headers.findIndex(h => /^schl$/i.test(h));
      const colUn = headers.findIndex(h => /^un$/i.test(h));
      const colRoll = headers.findIndex(h => /^rollno$/i.test(h));
      const colName = headers.findIndex(h => /^name$/i.test(h));
      const colCom = headers.findIndex(h => /^com$/i.test(h));
      const colSex = headers.findIndex(h => /^sex$/i.test(h));
      const colDob = headers.findIndex(h => /^dob$/i.test(h));
      const colUid = headers.findIndex(h => /^unique_id$/i.test(h));
      const colGrp = headers.findIndex(h => /^group$/i.test(h));

      // Discover all SUB1..SUB6 blocks in the uploaded TML header
      const blocks = [];
      headers.forEach((h, idx) => {
        if (["SUB1", "SUB2", "SUB3", "SUB4", "SUB5", "SUB6"].includes(h)) {
          const len = (h === "SUB1" || h === "SUB2") ? 6 : 7;
          blocks.push({ slot: h, startIdx: idx, len });
        }
      });

      if (blocks.length === 0) {
        showToast("⚠️ இக்கோப்பு Modified_TML.xlsx வடிவத்தில் இல்லை (SUB1..SUB6 நெடுவரிசைகள் காணப்படவில்லை).", "#ef4444");
        return;
      }

      const codeToKey = {
        "501": "LANG", "503": "ENG", "505": "PHY", "507": "CHE", "509": "BIO",
        "511": "BOT", "513": "ZOO", "519": "CS", "531": "OTH1", "541": "MAT",
        "545": "HIS", "549": "ECO", "555": "COM", "557": "ACC", "569": "AT",
        "577": "BM", "579": "CA", "701": "BME", "705": "OTH2", "707": "OTH1",
        "711": "OTH2", "713": "OTH1", "715": "OTH2", "751": "OTH1", "753": "OTH2",
        "775": "ES", "781": "AGRI", "783": "OTH2", "787": "OTH1", "789": "OTH2", "799": "OTH2"
      };
      const vocPracSet = new Set(["705", "711", "715", "753", "783", "789", "799"]);

      _activeResultAnalysisStd = "12";
      if (!isSplitMarkExamTerm(_activeMidTermTermKey)) {
        _activeMidTermTermKey = "2026_HALF_YEARLY";
      }

      const targetUNo = (!isDistrictMode && activeSchoolSession) ? String(activeSchoolSession.uNo) : null;
      const targetDge = targetUNo ? UNO_TO_DGE_CODE_MAP[targetUNo] : null;

      const bySchool = {};
      let totalLoaded = 0;

      for (let rIdx = 1; rIdx < rowsAoA.length; rIdx++) {
        const r = rowsAoA[rIdx];
        if (!r || r.length === 0) continue;
        const dgeStr = colSchl !== -1 ? String(r[colSchl] || "").trim() : "";
        const unVal = colUn !== -1 ? String(r[colUn] || "").trim() : "";
        let uNo = DGE_CODE_TO_UNO_MAP[dgeStr] || (unVal && !unVal.startsWith("=") ? String(parseInt(unVal, 10)) : "");
        if (!uNo && targetUNo && rowsAoA.length < 500) uNo = targetUNo;
        if (!uNo) continue;
        if (targetUNo && uNo !== targetUNo) continue;

        if (!bySchool[uNo]) bySchool[uNo] = [];
        const rollNo = colRoll !== -1 ? String(r[colRoll] || "").trim() : String(1200 + bySchool[uNo].length + 1);
        const nameEn = colName !== -1 ? String(r[colName] || "").trim() : "";
        if (!nameEn && !rollNo) continue;

        const grpStr = colGrp !== -1 ? String(r[colGrp] || "").trim() : "2503";
        const sexStr = colSex !== -1 && String(r[colSex] || "").trim().toUpperCase() === "F" ? "Female" : "Male";
        const dobStr = colDob !== -1 ? String(r[colDob] || "").trim().slice(0, 10) : "";
        const uidStr = colUid !== -1 ? String(r[colUid] || "").trim() : "";
        const comStr = colCom !== -1 ? String(r[colCom] || "").trim() : "";

        const marks = {};
        const markParts = {};
        blocks.forEach(b => {
          const rawCode = r[b.startIdx];
          if (rawCode === undefined || rawCode === null || String(rawCode).trim() === "") return;
          const codeStr = String(rawCode).replace(/\.0$/, "").trim();
          const pk = codeToKey[codeStr];
          if (!pk) return;
          if (b.len === 6) {
            const a = String(r[b.startIdx + 2] ?? "").trim();
            const bm = String(r[b.startIdx + 3] ?? "").trim();
            const tot = String(r[b.startIdx + 4] ?? "").trim();
            const thS = a.toUpperCase() === "XXX" ? "EX" : (a.toUpperCase() === "AAA" ? "AB" : a);
            const inS = (bm.toUpperCase() === "XXX" || bm.toUpperCase() === "AAA") ? "" : bm;
            const totS = tot.toUpperCase() === "XXX" ? "EX" : (tot.toUpperCase() === "AAA" ? "AB" : tot);
            marks[pk] = totS;
            markParts[pk] = { th: thS, pr: "", in: inS, code: codeStr };
          } else {
            const a = String(r[b.startIdx + 2] ?? "").trim();
            const bm = String(r[b.startIdx + 3] ?? "").trim();
            const cm = String(r[b.startIdx + 4] ?? "").trim();
            const tot = String(r[b.startIdx + 5] ?? "").trim();
            if (vocPracSet.has(codeStr)) {
              const prS = a.toUpperCase() === "AAA" ? "AB" : a;
              const inS = cm.toUpperCase() === "AAA" ? "" : cm;
              const totS = tot.toUpperCase() === "AAA" ? "AB" : tot;
              marks[pk] = totS;
              markParts[pk] = { th: "", pr: prS, in: inS, code: codeStr };
            } else {
              const thS = a.toUpperCase() === "AAA" ? "AB" : a;
              const prS = bm.toUpperCase() === "AAA" ? "AB" : bm;
              const inS = cm.toUpperCase() === "AAA" ? "AB" : cm;
              const totS = tot.toUpperCase() === "AAA" ? "AB" : tot;
              marks[pk] = totS;
              markParts[pk] = { th: thS, pr: prS, in: inS, code: codeStr };
            }
          }
        });

        bySchool[uNo].push({
          id: `TML12_${uNo}_${rollNo}`,
          rollNo,
          emisId: uidStr,
          name: nameEn,
          nameEn,
          nameTa: "",
          gender: sexStr,
          section: "A",
          medium: "TM",
          dob: dobStr,
          admNo: "",
          community: comStr,
          disability: "None",
          groupCode: grpStr,
          status: "PRESENT",
          marks,
          markParts
        });
        totalLoaded++;
      }

      const schoolUNos = Object.keys(bySchool);
      if (schoolUNos.length === 0) {
        showToast("⚠️ பதிவேற்றிய TML கோப்பில் பொருத்தமான பள்ளி மாணவர்கள் காணப்படவில்லை.", "#f59e0b");
        return;
      }

      const letters = ["A", "B", "C", "D", "E", "F", "G", "H"];
      schoolUNos.forEach(uNo => {
        const stuList = bySchool[uNo];
        const grpOrder = [];
        stuList.forEach(st => {
          if (!grpOrder.includes(st.groupCode)) grpOrder.push(st.groupCode);
        });
        const rec12 = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
        const defSecs = autoBuildDefault12thSectionsForSchool(uNo);
        const fallbackTeach = (defSecs[0] && defSecs[0].teachers) ? defSecs[0].teachers : {};

        rec12.sections = grpOrder.map((gCode, gIdx) => {
          const secId = letters[gIdx] || ("S" + (gIdx + 1));
          const parsed = parse12thGroupCodeToSubjects(gCode);
          const existingSec = (rec12.sections || []).find(s => s.secId === secId);
          return {
            secId,
            secName: "Section " + secId,
            medium: "TM",
            stream: parsed.stream,
            groupCode: parsed.groupCode,
            groupSubjects: parsed.subs,
            teachers: existingSec && existingSec.teachers ? existingSec.teachers : JSON.parse(JSON.stringify(fallbackTeach))
          };
        });

        const grpToSecId = {};
        grpOrder.forEach((gCode, gIdx) => { grpToSecId[gCode] = letters[gIdx] || ("S" + (gIdx + 1)); });
        stuList.forEach(st => { st.section = grpToSecId[st.groupCode] || "A"; });

        rec12.students = stuList;
        syncSchool12thClassMasterFromRecord(uNo, rec12);
      });

      saveExamResultAnalysisStore();
      if (activeSchoolSession) renderSchoolMidTermModule();
      if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
      showToast(`✅ Modified TML கோப்பிலிருந்து ${schoolUNos.length} பள்ளிகளின் ${totalLoaded} மாணவர்கள் (Theory + Practical + Internal மதிப்பெண்களுடன்) பதிவேற்றப்பட்டனர்!`, "#16a34a", true);
    } catch (err) {
      console.error("Modified TML Upload Error:", err);
      showToast("⚠️ Modified TML கோப்பினைப் படிப்பதில் பிழை: " + (err.message || err), "#ef4444");
    }
  };
  reader.readAsArrayBuffer(file);
}

function exportModifiedTmlCsv(isDistrictMode) {
  const is12 = (_activeResultAnalysisStd === "12");
  if (!is12) {
    showToast("ℹ️ Modified TML வடிவம் 12-ஆம் வகுப்பிற்குரியது. 12th Std-க்கு மாற்றிப் பதிவிறக்கவும்.", "#0284c7");
    return;
  }
  const uNoList = isDistrictMode
    ? getHssSchoolsListFor12th().map(s => String(s.uNo))
    : (activeSchoolSession ? [String(activeSchoolSession.uNo)] : ["206"]);

  const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const headers = [
    "REVDT", "REVNAME", "DIST", "DISTNAME", "SCHL", "UN", "SCH_NAME", "ROLLNO", "NAME", "COM", "SEX", "DOB", "UNIQUE_ID", "GROUP",
    "SUB1", "S1_DESC", "M01A", "M01B", "501_Lan", "F 501",
    "SUB2", "S2_DESC", "M02A", "M02B", "503_Eng", "F 503",
    "SUB3", "S3_Desc", "M03A", "M03B", "M03C", "MARK03", "F_SUB3",
    "SUB4", "S4_Desc", "M04A", "M04B", "M04C", "MARK04", "F_SUB4",
    "SUB5", "S5_Desc", "M05A", "M05B", "M05C", "MARK05", "F_SUB5",
    "SUB6", "S6_Desc", "M06A", "M06B", "M06C", "MARK06", "F_SUB6",
    "TOTAL", "PASS", "Fail Count"
  ];
  const rows = [headers.map(esc).join(",")];
  let rowCount = 0;

  uNoList.forEach(uNo => {
    const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || { uNo, nameEn: "SCHOOL " + uNo };
    const dgeCode = UNO_TO_DGE_CODE_MAP[uNo] || ("208TPRS0" + uNo);
    const rec12 = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
    const secMap = {};
    (rec12.sections || []).forEach(s => { secMap[s.secId] = s; });

    (rec12.students || []).forEach(stu => {
      const secObj = secMap[stu.section] || rec12.sections[0] || { groupSubjects: ["PHY", "CHE", "BIO", "MAT"] };
      const stu6Subs = get12thSection6Subjects(secObj);
      let tot600 = 0;
      let failCnt = 0;

      const s1 = ensureStudentSubjectMarkParts(stu, "LANG", "12", true);
      const s2 = ensureStudentSubjectMarkParts(stu, "ENG", "12", true);
      if (s1.totalNum) tot600 += s1.totalNum;
      if (s2.totalNum) tot600 += s2.totalNum;
      if (s1.isFail) failCnt++;
      if (s2.isFail) failCnt++;

      const grpCols = [];
      for (let i = 2; i < 6; i++) {
        const sk = stu6Subs[i];
        const meta = HSC12_SUBJECT_MAP[sk] || { code: "500", tmlDesc: sk, splitMode: "TH_INT" };
        const ev = ensureStudentSubjectMarkParts(stu, sk, "12", true);
        if (ev.totalNum) tot600 += ev.totalNum;
        if (ev.isFail) failCnt++;
        const m0A = meta.splitMode === "PR_INT_VOC" ? ev.pr : ev.th;
        const m0B = meta.splitMode === "TH_PR_INT" ? ev.pr : "";
        const m0C = ev.in;
        grpCols.push(meta.code, meta.tmlDesc || meta.labelEn, m0A, m0B, m0C, ev.totalStr, ev.isFail ? 1 : 0);
      }

      const row = [
        "05A", "SIVAGANGAI", "208", "SIVAGANGAI", dgeCode, uNo, sch.nameEn,
        stu.rollNo || "", stu.nameEn || stu.name || "", stu.community || "",
        stu.gender === "Female" ? "F" : "M", stu.dob || "", stu.emisId || "",
        stu.groupCode || secObj.groupCode || "",
        "501", "LANGUAGE", s1.th, s1.in, s1.totalStr, s1.isFail ? 1 : 0,
        "503", "ENGLISH",  s2.th, s2.in, s2.totalStr, s2.isFail ? 1 : 0,
        ...grpCols,
        tot600, failCnt === 0 ? "P" : "F", failCnt
      ];
      rows.push(row.map(esc).join(","));
      rowCount++;
    });
  });

  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = isDistrictMode
    ? `Sivagangai_District_12th_${_activeMidTermTermKey}_Modified_TML.csv`
    : `[${uNoList[0]}]_12th_${_activeMidTermTermKey}_Modified_TML.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`📥 Modified TML (${rowCount} மாணவர்கள் - Theory, Practical, Internal மதிப்பெண்களுடன்) CSV பதிவிறக்கப்பட்டது!`, "#5b21b6", true);
}

function ensureUlagampatti206PreloadedInMidTermStore(store) {
  if (!store || typeof store !== "object") return;
  // v8.6: Removed Ulagampatti GHS (U.NO 206) pre-seeded Result Analysis student & marks records
}

function triggerMidTermEmisStudentExcelUpload(skipGuideModal) {
  if (!skipGuideModal) {
    const modal = document.getElementById("emisStudentListUploadGuideModal");
    const badge = document.getElementById("emisGuideClassBadge");
    if (badge) {
      badge.textContent = (_activeResultAnalysisStd === "12") ? "XII (12-ஆம் வகுப்பு)  ▾" : "X (10-ஆம் வகுப்பு)  ▾";
    }
    if (modal) {
      modal.style.display = "flex";
      return;
    }
  }
  const inp = document.getElementById("schMidTermEmisExcelInput");
  if (inp) {
    inp.value = "";
    inp.click();
  }
}

function closeEmisStudentListUploadGuideModal() {
  const modal = document.getElementById("emisStudentListUploadGuideModal");
  if (modal) modal.style.display = "none";
}

function proceedToEmisStudentExcelFileInput() {
  closeEmisStudentListUploadGuideModal();
  const inp = document.getElementById("schMidTermEmisExcelInput");
  if (inp) {
    inp.value = "";
    inp.click();
  }
}

function handleMidTermEmisStudentExcelUpload(fileInput) {
  if (!fileInput || !fileInput.files || fileInput.files.length === 0) return;
  if (!activeSchoolSession) {
    showToast("⚠️ முதலில் பள்ளியைத் தேர்ந்தெடுக்கவும்.", "#f59e0b");
    return;
  }
  const file = fileInput.files[0];
  const uNo = String(activeSchoolSession.uNo);
  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const bytes = new Uint8Array(e.target.result);
      let rowsAoA = [];
      if (typeof XLSX !== "undefined") {
        const wb = XLSX.read(bytes, { type: "array", codepage: 65001 });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        rowsAoA = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" });
      } else {
        const text = new TextDecoder("utf-8").decode(bytes);
        rowsAoA = text.split(/\r?\n/).map(line => line.split(","));
      }

      if (!Array.isArray(rowsAoA) || rowsAoA.length < 2) {
        showToast("⚠️ பதிவேற்றிய கோப்பில் மாணவர் வரிசைகள் காணப்படவில்லை.", "#ef4444");
        return;
      }

      // Locate header row (looks for 'EMIS Id', 'Name', 'Section', 'Gender', etc.)
      let hdrRowIdx = 0;
      for (let r = 0; r < Math.min(10, rowsAoA.length); r++) {
        const joined = (rowsAoA[r] || []).map(x => String(x || "").trim().toLowerCase()).join(" | ");
        if (joined.includes("emis") || (joined.includes("name") && (joined.includes("section") || joined.includes("gender") || joined.includes("tamil")))) {
          hdrRowIdx = r;
          break;
        }
      }

      const headers = (rowsAoA[hdrRowIdx] || []).map(h => String(h || "").trim());
      const findCol = (regexList) => {
        for (const rx of regexList) {
          const idx = headers.findIndex(h => rx.test(h));
          if (idx !== -1) return idx;
        }
        return -1;
      };

      const colEmis = findCol([/^emis\s*id$/i, /emis\s*no/i, /student\s*id/i, /^emis/i]);
      const colNameEn = findCol([/^name$/i, /^student\s*name$/i, /name\s*in\s*english/i, /^பெயர்$/i]);
      const colNameTa = findCol([/name\s*in\s*tamil/i, /tamil\s*name/i, /தமிழில்\s*பெயர்/i]);
      const colClass = findCol([/^class$/i, /^std$/i, /^standard$/i, /வகுப்பு/i]);
      const colSec = findCol([/^section$/i, /^sec$/i, /பிரிவு/i]);
      const colGender = findCol([/^gender$/i, /^sex$/i, /பாலினம்/i]);
      const colDob = findCol([/data\s*of\s*birth/i, /date\s*of\s*birth/i, /^dob$/i, /பிறந்த/i]);
      const colMed = findCol([/medium\s*of\s*instruction/i, /^medium$/i, /பயிற்று\s*மொழி/i]);
      const colAdm = findCol([/admission\s*number/i, /admission\s*no/i, /^adm/i]);
      const colComm = findCol([/^community$/i, /சமூகம்/i]);
      const colDisab = findCol([/disability/i, /மாற்றுத்திறன்/i]);
      const colRoll = findCol([/^roll\s*no/i, /^roll$/i, /வ\.எண்/i]);

      // Optional Subject Mark columns (if school uploads a Mark Sheet Excel/CSV!)
      const colMarkTam = findCol([/^tamil$/i, /^language$/i, /^தமிழ்$/i]);
      const colMarkEng = findCol([/^english$/i, /^ஆங்கிலம்$/i]);
      const colMarkMat = findCol([/^maths$/i, /^mathematics$/i, /^கணிதம்$/i]);
      const colMarkSci = findCol([/^science$/i, /^அறிவியல்$/i]);
      const colMarkSoc = findCol([/^social/i, /^சமூக/i]);

      const colGroupCode = findCol([/group\s*code/i, /^group$/i, /பாடத்தொகுதி/i]);
      const dataRows = rowsAoA.slice(hdrRowIdx + 1);
      const hasTwelveClassRows = colClass !== -1 && dataRows.some(row => {
        const cv = String(row[colClass] || "").trim().toUpperCase();
        return cv === "XII" || cv === "12" || cv === "12TH" || cv === "XII-STD" || cv === "HSC" || cv === "12-ஆம் வகுப்பு";
      });
      const hasTenClassRows = colClass !== -1 && dataRows.some(row => {
        const cv = String(row[colClass] || "").trim().toUpperCase();
        return cv === "X" || cv === "10" || cv === "10TH" || cv === "X-STD" || cv === "SSLC" || cv === "10-ஆம் வகுப்பு";
      });

      if (hasTwelveClassRows && !hasTenClassRows && _activeResultAnalysisStd !== "12") {
        _activeResultAnalysisStd = "12";
      } else if (hasTenClassRows && !hasTwelveClassRows && _activeResultAnalysisStd !== "10") {
        _activeResultAnalysisStd = "10";
      }
      const is12Upload = (_activeResultAnalysisStd === "12");

      const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
      // Map of existing student marks by emisId or rollNo or name so re-uploading doesn't wipe already-typed marks unless new marks are in the file
      const existingMarksMap = {};
      const existingFullMetaMapV1057 = {};
      (rec.students || []).forEach(st => {
        if (!st) return;
        const metaSnap = {
          marks: st.marks ? JSON.parse(JSON.stringify(st.marks)) : {},
          markParts: st.markParts ? JSON.parse(JSON.stringify(st.markParts)) : {},
          status: st.status || "PRESENT",
          rollNo: st.rollNo || ""
        };
        if (st.emisId) {
          existingMarksMap["EMIS_" + String(st.emisId).trim()] = st.marks;
          existingFullMetaMapV1057["EMIS_" + String(st.emisId).trim()] = metaSnap;
        }
        if (st.nameEn) {
          existingMarksMap["NAME_" + String(st.nameEn).trim().toUpperCase()] = st.marks;
          existingFullMetaMapV1057["NAME_" + String(st.nameEn).trim().toUpperCase()] = metaSnap;
        }
      });

      const extracted = [];
      const discoveredSecs = new Map(); // secId -> medium ("TM" | "EM")

      dataRows.forEach(row => {
        if (!Array.isArray(row) || row.length === 0) return;
        if (is12Upload && hasTwelveClassRows && colClass !== -1) {
          const cv = String(row[colClass] || "").trim().toUpperCase();
          if (!(cv === "XII" || cv === "12" || cv === "12TH" || cv === "XII-STD" || cv === "HSC" || cv === "12-ஆம் வகுப்பு")) {
            return;
          }
        } else if (!is12Upload && hasTenClassRows && colClass !== -1) {
          const cv = String(row[colClass] || "").trim().toUpperCase();
          if (!(cv === "X" || cv === "10" || cv === "10TH" || cv === "X-STD" || cv === "SSLC" || cv === "10-ஆம் வகுப்பு")) {
            return;
          }
        }
        const emisId = colEmis !== -1 ? String(row[colEmis] || "").trim() : "";
        const nameEn = colNameEn !== -1 ? String(row[colNameEn] || "").trim() : "";
        const nameTa = colNameTa !== -1 ? String(row[colNameTa] || "").trim() : "";
        if (!emisId && !nameEn && !nameTa) return;

        let secId = colSec !== -1 ? String(row[colSec] || "A").trim().toUpperCase() : "A";
        secId = secId.replace(/^SECTION\s*/i, "").replace(/[^A-Z0-9]/g, "") || "A";

        const rawGen = colGender !== -1 ? String(row[colGender] || "Male").trim() : "Male";
        const gender = /^(f|female|பெண்|girl|g)/i.test(rawGen) ? "Female" : "Male";

        const rawMed = colMed !== -1 ? String(row[colMed] || "Tamil").trim() : "Tamil";
        const med = /eng|em|ஆங்கிலம்/i.test(rawMed) ? "EM" : "TM";

        const grpStr = colGroupCode !== -1 ? String(row[colGroupCode] || "").trim() : "";
        if (!discoveredSecs.has(secId)) {
          discoveredSecs.set(secId, { med, groupCode: grpStr });
        } else if (grpStr && !discoveredSecs.get(secId).groupCode) {
          discoveredSecs.get(secId).groupCode = grpStr;
        }

        const dob = colDob !== -1 ? formatDateDisplayDMY(String(row[colDob] || "").trim()) : "";
        const admNo = colAdm !== -1 ? String(row[colAdm] || "").trim() : "";
        const comm = colComm !== -1 ? String(row[colComm] || "").trim() : "";
        const disab = colDisab !== -1 ? String(row[colDisab] || "None").trim() : "None";
        const explicitRoll = colRoll !== -1 ? String(row[colRoll] || "").trim() : "";

        const prevMarks = (emisId && existingMarksMap["EMIS_" + emisId]) || (nameEn && existingMarksMap["NAME_" + nameEn.toUpperCase()]) || {};
        const marks = {
          TAMIL: colMarkTam !== -1 && String(row[colMarkTam] || "").trim() !== "" ? String(row[colMarkTam]).trim() : (prevMarks.TAMIL || ""),
          ENGLISH: colMarkEng !== -1 && String(row[colMarkEng] || "").trim() !== "" ? String(row[colMarkEng]).trim() : (prevMarks.ENGLISH || ""),
          MATHS: colMarkMat !== -1 && String(row[colMarkMat] || "").trim() !== "" ? String(row[colMarkMat]).trim() : (prevMarks.MATHS || ""),
          SCIENCE: colMarkSci !== -1 && String(row[colMarkSci] || "").trim() !== "" ? String(row[colMarkSci]).trim() : (prevMarks.SCIENCE || ""),
          SOCIAL: colMarkSoc !== -1 && String(row[colMarkSoc] || "").trim() !== "" ? String(row[colMarkSoc]).trim() : (prevMarks.SOCIAL || "")
        };

        extracted.push({
          emisId,
          nameEn,
          nameTa,
          gender,
          section: secId,
          medium: med,
          dob,
          admNo,
          community: comm,
          disability: disab,
          explicitRoll,
          marks
        });
      });

      if (extracted.length === 0) {
        showToast("⚠️ இக்கோப்பில் 10-ஆம் வகுப்பு (Class X) மாணவர்கள் எவரும் காணப்படவில்லை.", "#f59e0b", true);
        return;
      }

      // Sort by Section (A, B...), then Gender (Male first, Female second), then Name
      extracted.sort((a, b) => {
        if (a.section !== b.section) return a.section.localeCompare(b.section);
        const gA = a.gender === "Male" ? 0 : 1;
        const gB = b.gender === "Male" ? 0 : 1;
        if (gA !== gB) return gA - gB;
        return (a.nameEn || a.nameTa).localeCompare(b.nameEn || b.nameTa);
      });

      // Reconcile Sections on the school record
      const existingSecMap = {};
      (rec.sections || []).forEach(s => { existingSecMap[s.secId] = s; });
      const defaultSecs = autoBuildDefaultSectionsForSchool(uNo);
      const fallbackTeachers = (defaultSecs[0] && defaultSecs[0].teachers) ? defaultSecs[0].teachers : {};

      const sortedSecIds = Array.from(discoveredSecs.keys()).sort();
      rec.sections = sortedSecIds.map(sId => {
        const info = discoveredSecs.get(sId) || { med: "TM", groupCode: "" };
        if (is12Upload) {
          const parsedGrp = parse12thGroupCodeToSubjects(info.groupCode);
          if (existingSecMap[sId]) {
            existingSecMap[sId].medium = info.med || existingSecMap[sId].medium || "TM";
            if (info.groupCode) {
              existingSecMap[sId].groupCode = parsedGrp.groupCode;
              existingSecMap[sId].groupSubjects = parsedGrp.subs;
              existingSecMap[sId].stream = parsedGrp.stream;
            }
            return existingSecMap[sId];
          }
          return {
            secId: sId,
            secName: "Section " + sId,
            medium: info.med || "TM",
            stream: parsedGrp.stream,
            groupCode: parsedGrp.groupCode,
            groupSubjects: parsedGrp.subs,
            teachers: JSON.parse(JSON.stringify(fallbackTeachers))
          };
        }
        if (existingSecMap[sId]) {
          existingSecMap[sId].medium = info.med || existingSecMap[sId].medium || "TM";
          return existingSecMap[sId];
        }
        return {
          secId: sId,
          secName: "Section " + sId,
          medium: info.med || "TM",
          teachers: JSON.parse(JSON.stringify(fallbackTeachers))
        };
      });

      // Build final students list
      let boysCount = 0, girlsCount = 0, tmCount = 0, emCount = 0;
      rec.students = extracted.map((item, idx) => {
        if (item.gender === "Female") girlsCount++; else boysCount++;
        if (item.medium === "EM") emCount++; else tmCount++;
        const dispName = (item.nameTa && item.nameEn)
          ? `${item.nameTa} (${item.nameEn})`
          : (item.nameTa || item.nameEn || `மாணவர் ${idx + 1}`);
        const prevSnap = (item.emisId && existingFullMetaMapV1057["EMIS_" + String(item.emisId).trim()])
          || (item.nameEn && existingFullMetaMapV1057["NAME_" + String(item.nameEn).trim().toUpperCase()])
          || null;
        return {
          id: "STU_" + uNo + "_" + (item.emisId || (idx + 1)),
          rollNo: item.explicitRoll || (prevSnap && prevSnap.rollNo ? prevSnap.rollNo : String(1000 + idx + 1)),
          emisId: item.emisId,
          name: dispName,
          nameEn: item.nameEn,
          nameTa: item.nameTa,
          gender: item.gender,
          section: item.section,
          medium: item.medium,
          dob: item.dob,
          admNo: item.admNo,
          community: item.community,
          disability: item.disability,
          status: (prevSnap && prevSnap.status) ? prevSnap.status : "PRESENT",
          marks: item.marks,
          markParts: (prevSnap && prevSnap.markParts) ? prevSnap.markParts : {}
        };
      });

      // Also sync 10th Std student strength in extra.students["10"] so School Dashboard & Form-I(1) EMIS count match 100%
      const extra = getSchoolExtra(uNo);
      if (extra) {
        if (!extra.students) extra.students = {};
        extra.students[is12Upload ? "12" : "10"] = {
          boys: boysCount,
          girls: girlsCount,
          tm: tmCount,
          em: emCount
        };
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
      }

      saveExamResultAnalysisStore();
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] uploaded EMIS 10th Student List (${rec.students.length} students)`);
      }
      switchSchoolMidTermSubTab("STU_MARKS");
      showToast(
        `✅ EMIS கோப்பிலிருந்து ${rec.students.length} மாணவர்கள் (ஆண்: ${boysCount}, பெண்: ${girlsCount} | பிரிவுகள்: ${sortedSecIds.join(", ")}) வெற்றிகரமாகப் பதிவேற்றப்பட்டனர்!`,
        "#16a34a",
        true
      );
    } catch (err) {
      console.error("EMIS Student Excel Upload Error:", err);
      showToast("❌ Excel கோப்பினை வாசிப்பதில் பிழை: " + (err.message || err), "#ef4444");
    }
  };
  reader.readAsArrayBuffer(file);
}

function downloadMidTermStudentMarkTemplateCsv() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  if (_activeResultAnalysisStd === "12") {
    const rec12 = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
    const students = rec12.students || [];
    if (students.length === 0) {
      showToast("⚠️ முதலில் 12-ஆம் வகுப்பு EMIS Student List கோப்பினைப் பதிவேற்றவும்.", "#f59e0b");
      return;
    }
    const secMap = {};
    (rec12.sections || []).forEach(s => { secMap[s.secId] = s; });
    const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
    const isSplit = isSplitMarkExamTerm(_activeMidTermTermKey);
    const rows = [
      isSplit
        ? ["Roll No", "EMIS Id", "Name", "Name in Tamil", "Class", "Section", "GroupCode", "Gender", "Medium of Instruction", "Admission Number", "Data of Birth",
           "Lang_Th(90)", "Lang_Int(10)", "Lang_Tot(100)", "Eng_Th(90)", "Eng_Int(10)", "Eng_Tot(100)",
           "Sub3_Th", "Sub3_Pr", "Sub3_Int", "Sub3_Tot", "Sub4_Th", "Sub4_Pr", "Sub4_Int", "Sub4_Tot",
           "Sub5_Th", "Sub5_Pr", "Sub5_Int", "Sub5_Tot", "Sub6_Th", "Sub6_Pr", "Sub6_Int", "Sub6_Tot"]
        : ["Roll No", "EMIS Id", "Name", "Name in Tamil", "Class", "Section", "GroupCode", "Gender", "Medium of Instruction", "Admission Number", "Data of Birth", "Language", "English", "Sub 3", "Sub 4", "Sub 5", "Sub 6"]
    ];
    students.forEach(st => {
      const secObj = secMap[st.section] || rec12.sections[0] || { groupSubjects: ["PHY", "CHE", "BIO", "MAT"] };
      const stu6Subs = get12thSection6Subjects(secObj);
      const m = st.marks || {};
      const baseCols = [
        st.rollNo || "",
        st.emisId || "",
        st.nameEn || "",
        st.nameTa || "",
        "XII",
        st.section || "A",
        st.groupCode || secObj.groupCode || stu6Subs.slice(2).join("/"),
        st.gender || "Male",
        st.medium === "EM" ? "English" : "Tamil",
        st.admNo || "",
        st.dob || ""
      ];
      if (!isSplit) {
        rows.push([...baseCols, m[stu6Subs[0]] || "", m[stu6Subs[1]] || "", m[stu6Subs[2]] || "", m[stu6Subs[3]] || "", m[stu6Subs[4]] || "", m[stu6Subs[5]] || ""]);
      } else {
        const s1 = ensureStudentSubjectMarkParts(st, stu6Subs[0], "12", true);
        const s2 = ensureStudentSubjectMarkParts(st, stu6Subs[1], "12", true);
        const s3 = ensureStudentSubjectMarkParts(st, stu6Subs[2], "12", true);
        const s4 = ensureStudentSubjectMarkParts(st, stu6Subs[3], "12", true);
        const s5 = ensureStudentSubjectMarkParts(st, stu6Subs[4], "12", true);
        const s6 = ensureStudentSubjectMarkParts(st, stu6Subs[5], "12", true);
        rows.push([
          ...baseCols,
          s1.th, s1.in, s1.totalStr,
          s2.th, s2.in, s2.totalStr,
          s3.th, s3.pr, s3.in, s3.totalStr,
          s4.th, s4.pr, s4.in, s4.totalStr,
          s5.th, s5.pr, s5.in, s5.totalStr,
          s6.th, s6.pr, s6.in, s6.totalStr
        ]);
      }
    });
    const blob = new Blob(["\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `[${uNo}]_12th_Students_Mark_Entry_Sheet.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`📥 12-ஆம் வகுப்பு ${students.length} மாணவர்களின் பெயர்களுடன் Mark Sheet Template (CSV) பதிவிறக்கப்பட்டது!`, "#5b21b6", true);
    return;
  }
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const students = rec.students || [];
  if (students.length === 0) {
    showToast("⚠️ முதலில் EMIS Student List கோப்பினைப் பதிவேற்றவும் அல்லது மாணவர் வரிசைகளை உருவாக்கவும்.", "#f59e0b");
    return;
  }
  const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const rows = [
    ["Roll No", "EMIS Id", "Name", "Name in Tamil", "Class", "Section", "Gender", "Medium of Instruction", "Admission Number", "Data of Birth", "Tamil", "English", "Maths", "Science", "Social Science"]
  ];
  students.forEach(st => {
    const m = st.marks || {};
    rows.push([
      st.rollNo || "",
      st.emisId || "",
      st.nameEn || st.name || "",
      st.nameTa || "",
      "X",
      st.section || "A",
      st.gender || "Male",
      st.medium === "EM" ? "English" : "Tamil",
      st.admNo || "",
      st.dob || "",
      m.TAMIL !== undefined ? m.TAMIL : "",
      m.ENGLISH !== undefined ? m.ENGLISH : "",
      m.MATHS !== undefined ? m.MATHS : "",
      m.SCIENCE !== undefined ? m.SCIENCE : "",
      m.SOCIAL !== undefined ? m.SOCIAL : ""
    ]);
  });
  const blob = new Blob(["\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `[${uNo}]_10th_Students_Mark_Entry_Sheet.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`📥 ${students.length} மாணவர்களின் பெயர்களுடன் மதிப்பெண் உள்ளீட்டு Excel (CSV) கோப்பு பதிவிறக்கப்பட்டது!`, "#0284c7", true);
}

function normalizeFirebaseNumericMapToObj(maybeArrOrObj) {
  if (!maybeArrOrObj || typeof maybeArrOrObj !== "object") return {};
  if (!Array.isArray(maybeArrOrObj)) return maybeArrOrObj;
  const out = {};
  maybeArrOrObj.forEach((val, idx) => {
    if (val && typeof val === "object") {
      const k = String(val.uNo || idx);
      out[k] = val;
    }
  });
  return out;
}

function sanitizeExamResultAnalysisStoreInPlace(store) {
  if (!store || typeof store !== "object") return {};
  if (store._classMasterByUNo) {
    store._classMasterByUNo = normalizeFirebaseNumericMapToObj(store._classMasterByUNo);
    Object.keys(store._classMasterByUNo).forEach(uKey => {
      const cm = store._classMasterByUNo[uKey];
      if (!cm || typeof cm !== "object") {
        delete store._classMasterByUNo[uKey];
        return;
      }
      if (!Array.isArray(cm.sections)) {
        cm.sections = (cm.sections && typeof cm.sections === "object") ? Object.values(cm.sections).filter(Boolean) : [];
      }
      if (!Array.isArray(cm.roster)) {
        cm.roster = (cm.roster && typeof cm.roster === "object") ? Object.values(cm.roster).filter(Boolean) : [];
      }
    });
  }
  if (store._classMaster12ByUNo) {
    store._classMaster12ByUNo = normalizeFirebaseNumericMapToObj(store._classMaster12ByUNo);
    Object.keys(store._classMaster12ByUNo).forEach(uKey => {
      const cm12 = store._classMaster12ByUNo[uKey];
      if (!cm12 || typeof cm12 !== "object") {
        delete store._classMaster12ByUNo[uKey];
        return;
      }
      if (!Array.isArray(cm12.sections)) {
        cm12.sections = (cm12.sections && typeof cm12.sections === "object") ? Object.values(cm12.sections).filter(Boolean) : [];
      }
      if (!Array.isArray(cm12.roster)) {
        cm12.roster = (cm12.roster && typeof cm12.roster === "object") ? Object.values(cm12.roster).filter(Boolean) : [];
      }
    });
  }
  Object.keys(store).forEach(tk => {
    if (tk.startsWith("_")) return;
    store[tk] = normalizeFirebaseNumericMapToObj(store[tk]);
    if (store[tk] && typeof store[tk] === "object") {
      Object.keys(store[tk]).forEach(uKey => {
        const rec = store[tk][uKey];
        if (!rec || typeof rec !== "object") {
          delete store[tk][uKey];
          return;
        }
        if (!Array.isArray(rec.sections)) {
          rec.sections = (rec.sections && typeof rec.sections === "object") ? Object.values(rec.sections).filter(Boolean) : [];
        }
        if (!Array.isArray(rec.students)) {
          rec.students = (rec.students && typeof rec.students === "object") ? Object.values(rec.students).filter(Boolean) : [];
        }
      });
    }
  });
  return store;
}

function _countNonEmptyMarksInRec(rec) {
  if (!rec || !Array.isArray(rec.students)) return 0;
  let cnt = 0;
  rec.students.forEach(st => {
    if (st && st.marks && typeof st.marks === "object") {
      Object.values(st.marks).forEach(v => {
        if (String(v || "").trim() !== "") cnt++;
      });
    }
  });
  return cnt;
}

function _mergeSectionTeachersByTimestampV952(olderTeachers, newerTeachers) {
  const o = (olderTeachers && typeof olderTeachers === "object") ? olderTeachers : {};
  const n = (newerTeachers && typeof newerTeachers === "object") ? newerTeachers : {};
  const out = {};
  const keys = new Set([...Object.keys(o), ...Object.keys(n)]);
  keys.forEach(sk => {
    const ot = o[sk];
    const nt = n[sk];
    if (!ot) { out[sk] = nt; return; }
    if (!nt) { out[sk] = ot; return; }
    const oTs = ot.teacherUpdatedAt ? Date.parse(ot.teacherUpdatedAt) || 0 : 0;
    const nTs = nt.teacherUpdatedAt ? Date.parse(nt.teacherUpdatedAt) || 0 : 0;
    if (oTs > nTs) out[sk] = ot;
    else out[sk] = nt;
  });
  return out;
}

function _pickRicherClassMaster(curCm, incCm) {
  if (!curCm) return incCm;
  if (!incCm) return curCm;
  const curLen = Array.isArray(curCm.roster) ? curCm.roster.length : 0;
  const incLen = Array.isArray(incCm.roster) ? incCm.roster.length : 0;
  if (incLen > 0 && curLen === 0) return incCm;
  if (curLen > 0 && incLen === 0) return curCm;
  const curTs = curCm.updatedAt ? Date.parse(curCm.updatedAt) || 0 : 0;
  const incTs = incCm.updatedAt ? Date.parse(incCm.updatedAt) || 0 : 0;
  const winner = (curTs > incTs) ? curCm : incCm;
  const loser = (curTs > incTs) ? incCm : curCm;
  // Preserve explicit user-edited 12th Group Codes & deletedStudentKeys tombstones
  const out = Object.assign({}, winner);
  const restoredCmUnion = Array.from(new Set([
    ...(Array.isArray(curCm.restoredStudentKeys) ? curCm.restoredStudentKeys : []),
    ...(Array.isArray(incCm.restoredStudentKeys) ? incCm.restoredStudentKeys : [])
  ]));
  const restoredCmSet = new Set(restoredCmUnion);
  if (restoredCmUnion.length > 0) out.restoredStudentKeys = restoredCmUnion;
  const delUnion = Array.from(new Set([
    ...(Array.isArray(curCm.deletedStudentKeys) ? curCm.deletedStudentKeys : []),
    ...(Array.isArray(incCm.deletedStudentKeys) ? incCm.deletedStudentKeys : [])
  ])).filter(k => !restoredCmSet.has(k));
  if (delUnion.length > 0) {
    out.deletedStudentKeys = delUnion;
    const delSet = new Set(delUnion);
    if (Array.isArray(out.roster)) {
      out.roster = out.roster.filter((st, idx) => !delSet.has(_studentMergeKeyV948(st, idx)));
    }
  }
  if (Array.isArray(curCm.sections) && Array.isArray(incCm.sections)) {
    const secMap = new Map();
    loser.sections.forEach(s => { if (s) secMap.set(String(s.secId || s.id || ""), Object.assign({}, s)); });
    winner.sections.forEach(s => {
      if (!s) return;
      const k = String(s.secId || s.id || "");
      const prev = secMap.get(k);
      if (prev && prev.groupUserEdited && !s.groupUserEdited) {
        const mergedS = Object.assign({}, s, {
          groupCode: prev.groupCode,
          dgeGroup: prev.dgeGroup || s.dgeGroup || "",
          stream: prev.stream,
          groupSubjects: Array.isArray(prev.groupSubjects) ? prev.groupSubjects.slice() : s.groupSubjects,
          groupUserEdited: true,
          groupUpdatedAt: prev.groupUpdatedAt || ""
        });
        secMap.set(k, mergedS);
      } else {
        const mergedS2 = Object.assign({}, prev || {}, s);
        if ((prev && prev.teachers) || s.teachers) {
          mergedS2.teachers = _mergeSectionTeachersByTimestampV952(prev && prev.teachers, s.teachers);
        }
        secMap.set(k, mergedS2);
      }
    });
    out.sections = Array.from(secMap.values());
  }
  return out;
}

function _mergeSingleStudentMarksNonDestructive(primaryStu, secondaryStu, preferPrimaryOnConflict) {
  const p = primaryStu || {};
  const s = secondaryStu || {};
  const out = Object.assign({}, s, p);
  const pMarks = (p.marks && typeof p.marks === "object") ? p.marks : {};
  const sMarks = (s.marks && typeof s.marks === "object") ? s.marks : {};
  const mergedMarks = {};
  const allSubKeys = new Set([...Object.keys(sMarks), ...Object.keys(pMarks)]);
  allSubKeys.forEach(sk => {
    const pv = String(pMarks[sk] == null ? "" : pMarks[sk]).trim();
    const sv = String(sMarks[sk] == null ? "" : sMarks[sk]).trim();
    if (pv !== "" && sv !== "") {
      mergedMarks[sk] = preferPrimaryOnConflict ? pv : sv;
    } else if (pv !== "") {
      mergedMarks[sk] = pv;
    } else if (sv !== "") {
      mergedMarks[sk] = sv;
    } else {
      mergedMarks[sk] = "";
    }
  });
  out.marks = mergedMarks;

  const pParts = (p.markParts && typeof p.markParts === "object") ? p.markParts : {};
  const sParts = (s.markParts && typeof s.markParts === "object") ? s.markParts : {};
  const mergedParts = {};
  const allPartSubs = new Set([...Object.keys(sParts), ...Object.keys(pParts)]);
  allPartSubs.forEach(sk => {
    const pp = (pParts[sk] && typeof pParts[sk] === "object") ? pParts[sk] : {};
    const sp = (sParts[sk] && typeof sParts[sk] === "object") ? sParts[sk] : {};
    const mp = {};
    const pkSet = new Set([...Object.keys(sp), ...Object.keys(pp)]);
    pkSet.forEach(pk => {
      const pv = String(pp[pk] == null ? "" : pp[pk]).trim();
      const sv = String(sp[pk] == null ? "" : sp[pk]).trim();
      if (pv !== "" && sv !== "") mp[pk] = preferPrimaryOnConflict ? pv : sv;
      else if (pv !== "") mp[pk] = pv;
      else if (sv !== "") mp[pk] = sv;
      else mp[pk] = "";
    });
    if (Object.keys(mp).length > 0) mergedParts[sk] = mp;
  });
  if (Object.keys(mergedParts).length > 0) out.markParts = mergedParts;
  return out;
}

function _studentMergeKeyV948(st, idx) {
  if (!st || typeof st !== "object") return "IDX_" + idx;
  const em = String(st.emisId || "").trim();
  if (em) return "E_" + em;
  const nm = String(st.nameEn || st.nameTa || st.name || "").trim().toUpperCase();
  const rn = String(st.rollNo || "").trim();
  if (nm) return "R_" + rn + "_" + nm;
  const stId = String(st.id || "").trim();
  if (stId) return "ID_" + stId;
  if (rn) return "RN_" + rn;
  return "IDX_" + idx;
}

function resolveStudentIndexByInputV1043(studentsArr, fallbackIdx, inpEl) {
  if (!Array.isArray(studentsArr) || studentsArr.length === 0) return -1;
  try {
    const tr = inpEl && inpEl.closest ? inpEl.closest("tr") : null;
    const wantKey = tr ? String(tr.getAttribute("data-stu-key") || "").trim() : "";
    if (wantKey) {
      if (fallbackIdx >= 0 && fallbackIdx < studentsArr.length && _studentMergeKeyV948(studentsArr[fallbackIdx], fallbackIdx) === wantKey) {
        return fallbackIdx;
      }
      const found = studentsArr.findIndex((s, i) => _studentMergeKeyV948(s, i) === wantKey);
      if (found >= 0) return found;
      return -1; // Never silently write into a different student if row key no longer exists!
    }
  } catch (e) {}
  return (fallbackIdx >= 0 && fallbackIdx < studentsArr.length) ? fallbackIdx : -1;
}

function _pickRicherTermRecord(curRec, incRec) {
  if (!curRec) return incRec;
  if (!incRec) return curRec;
  const curStuArr = Array.isArray(curRec.students) ? curRec.students : [];
  const incStuArr = Array.isArray(incRec.students) ? incRec.students : [];
  if (incStuArr.length > 0 && curStuArr.length === 0) return incRec;
  if (curStuArr.length > 0 && incStuArr.length === 0) return curRec;

  const curTs = curRec.updatedAt ? Date.parse(curRec.updatedAt) || 0 : 0;
  const incTs = incRec.updatedAt ? Date.parse(incRec.updatedAt) || 0 : 0;
  const curIsNewer = curTs >= incTs;
  const primaryRec = curIsNewer ? curRec : incRec;
  const secondaryRec = curIsNewer ? incRec : curRec;

  // v9.60 Fix: Student-by-student, subject-by-subject non-destructive merge so concurrent
  // section/teacher saves NEVER wipe each other's marks!
  const mergedRec = Object.assign({}, secondaryRec, primaryRec);
  // v11.30 Fix: Parse both ISO (submittedAtIso / unlockedByAdminAt) AND DD-MM-YYYY / DD/MM/YYYY strings accurately!
  function _parseTermTsV1130(isoVal, dispVal) {
    if (isoVal) {
      const pIso = Date.parse(String(isoVal).trim());
      if (Number.isFinite(pIso) && pIso > 0) return pIso;
    }
    if (dispVal) {
      const s = String(dispVal).trim();
      const dmy = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})(?:[\s,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
      if (dmy) {
        const dd = Number(dmy[1]), mm = Number(dmy[2]) - 1, yy = Number(dmy[3]);
        let hh = dmy[4] != null ? Number(dmy[4]) : 23;
        const mi = dmy[5] != null ? Number(dmy[5]) : 59;
        const ss = dmy[6] != null ? Number(dmy[6]) : 59;
        const ap = (dmy[7] || "").toLowerCase();
        if (ap === "pm" && hh < 12) hh += 12;
        if (ap === "am" && hh === 12) hh = 0;
        const dt = new Date(yy, mm, dd, hh, mi, ss).getTime();
        if (Number.isFinite(dt) && dt > 0) return dt;
      }
      const pDisp = Date.parse(s);
      if (Number.isFinite(pDisp) && pDisp > 0) return pDisp;
    }
    return 0;
  }
  const _uAtCur = _parseTermTsV1130(curRec.unlockedByAdminAt, null);
  const _uAtInc = _parseTermTsV1130(incRec.unlockedByAdminAt, null);
  const _maxUnlockTs = Math.max(_uAtCur, _uAtInc);
  const _sAtCur = curRec.isSubmitted ? _parseTermTsV1130(curRec.submittedAtIso, curRec.submittedAt) : 0;
  const _sAtInc = incRec.isSubmitted ? _parseTermTsV1130(incRec.submittedAtIso, incRec.submittedAt) : 0;
  const _maxSubTs = Math.max(_sAtCur, _sAtInc);
  if (_maxUnlockTs > 0 && _maxUnlockTs > _maxSubTs) {
    mergedRec.isSubmitted = false;
    mergedRec.submittedAt = "";
    mergedRec.submittedAtIso = "";
    mergedRec.unlockedByAdminAt = _uAtCur >= _uAtInc ? curRec.unlockedByAdminAt : incRec.unlockedByAdminAt;
  } else {
    mergedRec.isSubmitted = Boolean(curRec.isSubmitted || incRec.isSubmitted);
    if (mergedRec.isSubmitted) {
      const subWinner = (_sAtCur >= _sAtInc && curRec.isSubmitted) ? curRec : (incRec.isSubmitted ? incRec : curRec);
      mergedRec.submittedAt = subWinner.submittedAt || curRec.submittedAt || incRec.submittedAt || "";
      mergedRec.submittedAtIso = subWinner.submittedAtIso || curRec.submittedAtIso || incRec.submittedAtIso || "";
      delete mergedRec.unlockedByAdminAt;
    }
  }
  mergedRec.updatedAt = curIsNewer ? (curRec.updatedAt || incRec.updatedAt) : (incRec.updatedAt || curRec.updatedAt);

  // Merge sections union (using sec.secId || sec.id & preserving groupUserEdited!)
  const secMap = new Map();
  (Array.isArray(secondaryRec.sections) ? secondaryRec.sections : []).forEach(sec => {
    const sk = sec ? String(sec.secId || sec.id || "") : "";
    if (sk) secMap.set(sk, Object.assign({}, sec));
  });
  (Array.isArray(primaryRec.sections) ? primaryRec.sections : []).forEach(sec => {
    const sk = sec ? String(sec.secId || sec.id || "") : "";
    if (sk) {
      const prev = secMap.get(sk) || {};
      const mergedSec = Object.assign({}, prev, sec);
      if (prev.groupUserEdited && !sec.groupUserEdited) {
        mergedSec.groupCode = prev.groupCode;
        mergedSec.dgeGroup = prev.dgeGroup || sec.dgeGroup || "";
        mergedSec.stream = prev.stream;
        mergedSec.groupSubjects = Array.isArray(prev.groupSubjects) ? prev.groupSubjects.slice() : sec.groupSubjects;
        mergedSec.groupUserEdited = true;
        mergedSec.groupUpdatedAt = prev.groupUpdatedAt || "";
      }
      if (prev.teachers || sec.teachers) {
        mergedSec.teachers = _mergeSectionTeachersByTimestampV952(prev.teachers, sec.teachers);
      }
      if (prev.classTeacher || sec.classTeacher) {
        const pCtTs = (prev.classTeacher && prev.classTeacher.updatedAt) ? (Date.parse(prev.classTeacher.updatedAt) || 0) : 0;
        const sCtTs = (sec.classTeacher && sec.classTeacher.updatedAt) ? (Date.parse(sec.classTeacher.updatedAt) || 0) : 0;
        if (prev.classTeacher && (!sec.classTeacher || pCtTs > sCtTs)) {
          mergedSec.classTeacher = Object.assign({}, prev.classTeacher);
        } else if (sec.classTeacher) {
          mergedSec.classTeacher = Object.assign({}, sec.classTeacher);
        }
      }
      secMap.set(sk, mergedSec);
    }
  });
  if (secMap.size > 0) mergedRec.sections = Array.from(secMap.values());

  // Union deletedStudentKeys tombstones, while honoring explicit restoredStudentKeys (v11.15)
  const restoredRecUnion = Array.from(new Set([
    ...(Array.isArray(curRec.restoredStudentKeys) ? curRec.restoredStudentKeys : []),
    ...(Array.isArray(incRec.restoredStudentKeys) ? incRec.restoredStudentKeys : [])
  ]));
  const restoredRecSet = new Set(restoredRecUnion);
  if (restoredRecUnion.length > 0) mergedRec.restoredStudentKeys = restoredRecUnion;
  const delUnion = Array.from(new Set([
    ...(Array.isArray(curRec.deletedStudentKeys) ? curRec.deletedStudentKeys : []),
    ...(Array.isArray(incRec.deletedStudentKeys) ? incRec.deletedStudentKeys : [])
  ])).filter(k => !restoredRecSet.has(k));
  const delSet = new Set(delUnion);
  if (delUnion.length > 0) mergedRec.deletedStudentKeys = delUnion;
  else delete mergedRec.deletedStudentKeys;

  // Merge students & individual subject marks (skipping tombstoned keys)
  const secByKey = new Map();
  (Array.isArray(secondaryRec.students) ? secondaryRec.students : []).forEach((st, idx) => {
    const k = _studentMergeKeyV948(st, idx);
    if (!delSet.has(k)) secByKey.set(k, st);
  });
  const seenKeys = new Set();
  const mergedStudents = [];
  (Array.isArray(primaryRec.students) ? primaryRec.students : []).forEach((st, idx) => {
    const k = _studentMergeKeyV948(st, idx);
    if (delSet.has(k) || seenKeys.has(k)) return;
    seenKeys.add(k);
    const other = secByKey.get(k);
    mergedStudents.push(other ? _mergeSingleStudentMarksNonDestructive(st, other, true) : st);
  });
  (Array.isArray(secondaryRec.students) ? secondaryRec.students : []).forEach((st, idx) => {
    if (!st || typeof st !== "object") return;
    const k = _studentMergeKeyV948(st, idx);
    if (delSet.has(k) || seenKeys.has(k)) return;
    // v9.60 Fix: Never re-append empty/unnamed ghost rows from older cloud snapshots
    const hasIdentity = Boolean(String(st.emisId || "").trim() || String(st.nameEn || st.nameTa || st.name || "").trim());
    const hasAnyMark = Boolean(st.marks && typeof st.marks === "object" && Object.values(st.marks).some(v => String(v == null ? "" : v).trim() !== ""));
    if (!hasIdentity && !hasAnyMark) return;
    seenKeys.add(k);
    mergedStudents.push(st);
  });
  mergedRec.students = mergedStudents;
  return mergedRec;
}

function deepMergeExamResultAnalysisStore(baseStore, incomingStore, byUNoPackets) {
  const base = sanitizeExamResultAnalysisStoreInPlace(baseStore || {});
  const inc = sanitizeExamResultAnalysisStoreInPlace(incomingStore || {});
  if (!base._classMasterByUNo) base._classMasterByUNo = {};
  if (!base._classMaster12ByUNo) base._classMaster12ByUNo = {};

  if (inc._classMasterByUNo) {
    Object.keys(inc._classMasterByUNo).forEach(uKey => {
      base._classMasterByUNo[uKey] = _pickRicherClassMaster(base._classMasterByUNo[uKey], inc._classMasterByUNo[uKey]);
    });
  }
  if (inc._classMaster12ByUNo) {
    Object.keys(inc._classMaster12ByUNo).forEach(uKey => {
      base._classMaster12ByUNo[uKey] = _pickRicherClassMaster(base._classMaster12ByUNo[uKey], inc._classMaster12ByUNo[uKey]);
    });
  }
  Object.keys(inc).forEach(tk => {
    if (tk.startsWith("_")) return;
    if (!base[tk]) base[tk] = {};
    Object.keys(inc[tk] || {}).forEach(uKey => {
      base[tk][uKey] = _pickRicherTermRecord(base[tk][uKey], inc[tk][uKey]);
    });
  });

  if (byUNoPackets && typeof byUNoPackets === "object") {
    const normByUNo = normalizeFirebaseNumericMapToObj(byUNoPackets);
    Object.keys(normByUNo).forEach(uKey => {
      const pkt = normByUNo[uKey];
      if (!pkt || typeof pkt !== "object") return;
      if (pkt.cm10) {
        if (!Array.isArray(pkt.cm10.sections)) pkt.cm10.sections = Object.values(pkt.cm10.sections || {}).filter(Boolean);
        if (!Array.isArray(pkt.cm10.roster)) pkt.cm10.roster = Object.values(pkt.cm10.roster || {}).filter(Boolean);
        base._classMasterByUNo[uKey] = _pickRicherClassMaster(base._classMasterByUNo[uKey], pkt.cm10);
      }
      if (pkt.cm12) {
        if (!Array.isArray(pkt.cm12.sections)) pkt.cm12.sections = Object.values(pkt.cm12.sections || {}).filter(Boolean);
        if (!Array.isArray(pkt.cm12.roster)) pkt.cm12.roster = Object.values(pkt.cm12.roster || {}).filter(Boolean);
        base._classMaster12ByUNo[uKey] = _pickRicherClassMaster(base._classMaster12ByUNo[uKey], pkt.cm12);
      }
      if (pkt.terms && typeof pkt.terms === "object") {
        Object.keys(pkt.terms).forEach(tk => {
          const r = pkt.terms[tk];
          if (!r || typeof r !== "object") return;
          if (!Array.isArray(r.sections)) r.sections = Object.values(r.sections || {}).filter(Boolean);
          if (!Array.isArray(r.students)) r.students = Object.values(r.students || {}).filter(Boolean);
          if (!base[tk]) base[tk] = {};
          base[tk][uKey] = _pickRicherTermRecord(base[tk][uKey], r);
        });
      }
    });
  }
  return sanitizeExamResultAnalysisStoreInPlace(base);
}

function getExamResultAnalysisStore() {
  if (_examResultAnalysisStoreCache && typeof _examResultAnalysisStoreCache === "object") {
    return _examResultAnalysisStoreCache;
  }
  const saved = safeGetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", null);
  _examResultAnalysisStoreCache = (saved && typeof saved === "object" && !Array.isArray(saved)) ? saved : {};
  sanitizeExamResultAnalysisStoreInPlace(_examResultAnalysisStoreCache);
  ensureUlagampatti206PreloadedInMidTermStore(_examResultAnalysisStoreCache);
  return _examResultAnalysisStoreCache;
}

const _dirtyRaTermKeysByUNo = {};
function markRaTermDirtyForUNo(uNo, termKey) {
  const u = String(uNo || "").trim();
  if (!u || !termKey) return;
  if (!_dirtyRaTermKeysByUNo[u]) _dirtyRaTermKeysByUNo[u] = new Set();
  _dirtyRaTermKeysByUNo[u].add(String(termKey));
}

function propagateRosterNonDestructiveV1064(store, uNo, stdStr, activeTermStoreKey, curRec, cm) {
  if (!store || !uNo || !curRec || !cm) return;
  const is12 = (String(stdStr) === "12");
  if (Array.isArray(curRec.sections) && curRec.sections.length > 0) {
    cm.sections = curRec.sections;
  }
  if (!Array.isArray(cm.roster)) cm.roster = [];
  const curStudents = Array.isArray(curRec.students) ? curRec.students : [];
  const normNm = (s) => String((s && (s.nameEn || s.nameTa || s.name)) || "").trim().toUpperCase().replace(/\s+/g, " ");
  const normSec = (s) => String((s && s.section) || "A").trim().toUpperCase();
  const normEmis = (s) => String((s && s.emisId) || "").trim();
  const getKey = (s, i) => (typeof _studentMergeKeyV948 === "function") ? _studentMergeKeyV948(s, i) : (normEmis(s) ? ("E_" + normEmis(s)) : ("N_" + normSec(s) + "_" + normNm(s)));
  const cmDelSet = new Set(Array.isArray(cm.deletedStudentKeys) ? cm.deletedStudentKeys : []);
  const isDel = (s, i, delSet) => {
    const k = getKey(s, i);
    const em = normEmis(s);
    return (k && delSet.has(k)) || (em && delSet.has("E_" + em));
  };
  const copyDemo = (s) => ({
    id: s.id || "",
    rollNo: s.rollNo || "",
    grNo: s.grNo || "",
    emisId: normEmis(s),
    name: s.name || "",
    nameEn: s.nameEn || "",
    nameTa: s.nameTa || "",
    gender: s.gender || "Male",
    section: s.section || "A",
    medium: s.medium || "TM",
    dob: s.dob || "",
    admNo: s.admNo || "",
    community: s.community || "",
    disability: s.disability || "None",
    groupCode: s.groupCode || ""
  });
  const mergeListNonDestructive = (targetArr, sourceArr, delSet, initMarks) => {
    const byKey = new Map();
    const byEmis = new Map();
    const bySecNm = new Map();
    targetArr.forEach((st, i) => {
      if (!st || typeof st !== "object") return;
      const k = getKey(st, i); if (k && !byKey.has(k)) byKey.set(k, st);
      const em = normEmis(st); if (em && !byEmis.has(em)) byEmis.set(em, st);
      const nm = normNm(st); if (nm && !bySecNm.has(normSec(st) + "|" + nm)) bySecNm.set(normSec(st) + "|" + nm, st);
    });
    sourceArr.forEach((srcStu, i) => {
      if (!srcStu || typeof srcStu !== "object") return;
      const em = normEmis(srcStu);
      const nm = normNm(srcStu);
      if (!em && !nm) return;
      if (isDel(srcStu, i, delSet)) return;
      const k = getKey(srcStu, i);
      const secNm = normSec(srcStu) + "|" + nm;
      const match = (em && byEmis.get(em)) || (k && byKey.get(k)) || (nm && bySecNm.get(secNm)) || null;
      if (match) {
        // Update demographics only; NEVER touch match.marks, match.markParts, or match.status!
        if (srcStu.rollNo) match.rollNo = srcStu.rollNo;
        if (srcStu.grNo) match.grNo = srcStu.grNo;
        if (em) match.emisId = em;
        if (srcStu.name) match.name = srcStu.name;
        if (srcStu.nameEn) match.nameEn = srcStu.nameEn;
        if (srcStu.nameTa) match.nameTa = srcStu.nameTa;
        if (srcStu.gender) match.gender = srcStu.gender;
        if (srcStu.section) match.section = srcStu.section;
        if (srcStu.medium) match.medium = srcStu.medium;
        if (srcStu.dob) match.dob = srcStu.dob;
        if (srcStu.admNo) match.admNo = srcStu.admNo;
        if (srcStu.community) match.community = srcStu.community;
        if (srcStu.disability) match.disability = srcStu.disability;
        if (srcStu.groupCode) match.groupCode = srcStu.groupCode;
      } else {
        const added = copyDemo(srcStu);
        if (initMarks) {
          added.status = "PRESENT";
          added.marks = is12 ? {} : { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" };
          added.markParts = {};
        }
        targetArr.push(added);
        if (k) byKey.set(k, added);
        if (em) byEmis.set(em, added);
        if (nm) bySecNm.set(secNm, added);
      }
    });
  };

  // 1) Non-destructively merge curRec.students into cm.roster
  mergeListNonDestructive(cm.roster, curStudents, cmDelSet, false);

  // 2) Non-destructively propagate to sibling exam terms of the SAME standard
  (ORDERED_EXAM_TERM_KEYS || []).forEach(tk => {
    const otherKey = is12 ? get12thTermStoreKey(tk) : tk;
    if (otherKey === activeTermStoreKey) return;
    const otherRec = store[otherKey] && store[otherKey][uNo];
    if (!otherRec) return;
    otherRec.sections = cm.sections;
    if (!Array.isArray(otherRec.students)) otherRec.students = [];
    const otherDelSet = new Set([
      ...cmDelSet,
      ...(Array.isArray(otherRec.deletedStudentKeys) ? otherRec.deletedStudentKeys : [])
    ]);
    mergeListNonDestructive(otherRec.students, curStudents, otherDelSet, true);
  });
}

function saveExamResultAnalysisStore(skipRosterPropagation) {
  const store = getExamResultAnalysisStore();
  if (activeSchoolSession && activeSchoolSession.uNo) {
    const uNo = String(activeSchoolSession.uNo);
    const activeTermStoreKey = (_activeResultAnalysisStd === "12")
      ? get12thTermStoreKey(_activeMidTermTermKey)
      : (_activeMidTermTermKey || "2026_MIDTERM_2");
    markRaTermDirtyForUNo(uNo, activeTermStoreKey);
    // v11.15 Fix: Non-destructive roster propagation — strictly scoped to active standard (10th OR 12th), NEVER overwrites/deletes existing students or marks in Class Master or sibling exams!
    if (!skipRosterPropagation) {
      const _activeStdStr = String(_activeResultAnalysisStd || "10");
      const _is12Std = (_activeStdStr === "12");
      const _curRec = store[activeTermStoreKey] && store[activeTermStoreKey][uNo];
      if (_curRec) {
        const _cm = _is12Std ? getSchool12thClassMasterStore(uNo) : getSchoolClassMasterStore(uNo);
        propagateRosterNonDestructiveV1064(store, uNo, _activeStdStr, activeTermStoreKey, _curRec, _cm);
      }
    }
  }
  // 1) Instant local persistence (0ms) so even a single partial mark/teacher edit is never lost
  safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", store, true);
  if (typeof updateAdminMidTermChooserBadge === "function") {
    updateAdminMidTermChooserBadge();
  }
  // 2) v11.15 Hybrid Local Draft + Explicit Cloud Save:
  // LocalStorage draft is saved immediately above (0ms). Cloud D1 push happens cleanly ONLY on explicit 💾 சேமி / Save actions!
  if (typeof window.markRaUnsavedCloudV1082 === "function") {
    window.markRaUnsavedCloudV1082(true);
  }
}

function getSchoolTenStdEmisStrength(uNo) {
  uNo = String(uNo || "").trim();
  const extra = getSchoolExtra(uNo);
  const emisSch = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments)
    ? EMIS_STUDENT_DATA.schoolEnrollments[uNo]
    : null;
  let c10 = (extra && extra.students && extra.students["10"]) ? extra.students["10"] : ((emisSch && emisSch.classes && emisSch.classes["10"]) ? emisSch.classes["10"] : {});
  if (emisSch && emisSch.classes && emisSch.classes["10"] && (Number(c10.boys || 0) + Number(c10.girls || 0) === 0)) {
    c10 = emisSch.classes["10"];
  }
  const boys = Math.max(0, Number(c10.boys || 0));
  const girls = Math.max(0, Number(c10.girls || 0));
  const tm = Math.max(0, Number(c10.tm || 0));
  const em = Math.max(0, Number(c10.em || 0));
  return { boys, girls, total: boys + girls, tm, em };
}

function getSchoolTeachingStaffCandidatesFor10th(uNo) {
  uNo = String(uNo || "").trim();
  if (!uNo) return [];
  const all = (typeof getSchoolFixedPortalStaffList === "function") ? getSchoolFixedPortalStaffList(uNo) : [];
  const teachList = all.filter(st => st && st.isTeaching !== false);
  if (teachList.length > 0) return teachList;
  const distAll = (typeof getDistrictAllStaffList === "function") ? getDistrictAllStaffList() : [];
  return distAll.filter(st => st && String(st.uNo) === uNo && st.isTeaching !== false);
}

function autoBuildDefaultSectionsForSchool(uNo) {
  uNo = String(uNo || "").trim();
  const st10 = getSchoolTenStdEmisStrength(uNo);
  const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
  const sections = [];

  const createSecObj = (secId, med) => {
    const tMap = {};
    MIDTERM_CORE_SUBJECTS.forEach(sub => {
      // Find best matching teacher in school who handles 10th or matches subject
      let match = teachers.find(t => {
        const ch10 = t.classesHandling && t.classesHandling["10"];
        return ch10 && ch10.sub && sub.matchRe.test(ch10.sub) && (!ch10.med || ch10.med === "Both" || ch10.med === med);
      });
      if (!match) {
        match = teachers.find(t => sub.matchRe.test(String(t.subject || "")));
      }
      tMap[sub.key] = {
        staffId: match ? String(match.staffId || match.id || "") : "",
        nameEn: match ? String(match.name || "") : "",
        nameTa: match ? String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")) : "",
        gender: match ? String(match.gender || "Male") : "",
        desig: match ? String(match.desig || "BT ASSISTANT") : "",
        nature: match ? String(match.nature || "Regular") : "Regular",
        mobile: match ? String(match.mobile || "") : "",
        appointedSub: match ? String(match.subject || sub.labelEn) : sub.labelEn,
        pubAppear: "",
        pubPass: "",
        pubAvg: "",
        pubCentum: "",
        pubMax: "",
        pubMin: ""
      };
    });
    return {
      secId: secId,
      secName: "Section " + secId,
      medium: med,
      teachers: tMap
    };
  };

  if (st10.tm > 0 && st10.em > 0) {
    sections.push(createSecObj("A", "TM"));
    sections.push(createSecObj("B", "EM"));
  } else if (st10.em > 0 && st10.tm === 0) {
    sections.push(createSecObj("A", "EM"));
  } else {
    sections.push(createSecObj("A", "TM"));
  }
  return sections;
}

function getSchoolClassMasterStore(uNo) {
  uNo = String(uNo || "").trim();
  const store = getExamResultAnalysisStore();
  if (!store._classMasterByUNo) store._classMasterByUNo = {};
  if (!store._classMasterByUNo[uNo]) {
    // Check if 2026_MIDTERM_2 already has sections/students to migrate into shared Class Master
    const existingMt2 = (store["2026_MIDTERM_2"] && store["2026_MIDTERM_2"][uNo]) ? store["2026_MIDTERM_2"][uNo] : null;
    const initSecs = (existingMt2 && Array.isArray(existingMt2.sections) && existingMt2.sections.length > 0)
      ? existingMt2.sections
      : autoBuildDefaultSectionsForSchool(uNo);
    const initRoster = (existingMt2 && Array.isArray(existingMt2.students) && existingMt2.students.length > 0)
      ? existingMt2.students.map(st => ({
          id: st.id,
          rollNo: st.rollNo,
          emisId: st.emisId || "",
          name: st.name || "",
          nameEn: st.nameEn || "",
          nameTa: st.nameTa || "",
          gender: st.gender || "Male",
          section: st.section || "A",
          medium: st.medium || "TM",
          dob: st.dob || "",
          admNo: st.admNo || "",
          community: st.community || "",
          disability: st.disability || "None"
        }))
      : (uNo === "206" ? JSON.parse(JSON.stringify(ULAGAMPATTI_206_PRELOADED_STUDENTS)).map(st => {
          const copy = Object.assign({}, st);
          delete copy.marks;
          delete copy.status;
          return copy;
        }) : []);
    store._classMasterByUNo[uNo] = {
      uNo: uNo,
      std: "10",
      sections: initSecs,
      roster: initRoster
    };
  }
  const cmObj = store._classMasterByUNo[uNo];
  if (!Array.isArray(cmObj.sections) || cmObj.sections.length === 0) {
    cmObj.sections = autoBuildDefaultSectionsForSchool(uNo);
  }
  if (!Array.isArray(cmObj.roster)) {
    cmObj.roster = (cmObj.roster && typeof cmObj.roster === "object") ? Object.values(cmObj.roster).filter(Boolean) : [];
  }
  return cmObj;
}

function syncSchoolClassMasterFromRecord(uNo, rec) {
  uNo = String(uNo || "").trim();
  if (!uNo || !rec) return;
  const cm = getSchoolClassMasterStore(uNo);
  if (Array.isArray(rec.sections) && rec.sections.length > 0) {
    cm.sections = rec.sections;
  }
  if (Array.isArray(rec.students)) {
    cm.roster = rec.students.map(st => ({
      id: st.id,
      rollNo: st.rollNo,
      grNo: st.grNo || "",
      emisId: st.emisId || "",
      name: st.name || "",
      nameEn: st.nameEn || "",
      nameTa: st.nameTa || "",
      gender: st.gender || "Male",
      section: st.section || "A",
      medium: st.medium || "TM",
      dob: st.dob || "",
      admNo: st.admNo || "",
      community: st.community || "",
      disability: st.disability || "None"
    }));
  }
}

function getSchoolMidTermRecord(uNo, termKey, explicitStd) {
  const stdToUse = String(explicitStd || _activeResultAnalysisStd || "10");
  if (stdToUse === "12") {
    return getSchool12thExamRecord(uNo, termKey);
  }
  uNo = String(uNo || "").trim();
  termKey = termKey || _activeMidTermTermKey || "2026_MIDTERM_2";
  const store = getExamResultAnalysisStore();
  const cm = getSchoolClassMasterStore(uNo);
  if (!store[termKey]) store[termKey] = {};
  if (!store[termKey][uNo]) {
    store[termKey][uNo] = {
      uNo: uNo,
      examTerm: termKey,
      markScale: "100",
      sections: cm.sections,
      students: cm.roster.map(r => Object.assign({}, r, {
        status: "PRESENT",
        marks: { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" }
      })),
      optLangExemption: 0,
      optLangFailed: 0,
      optLangAvg: "",
      optLangHighest: "",
      optLang35_45: 0,
      optLang46_60: 0,
      optLang61_80: 0,
      optLang81_99: 0,
      optLangCentum: 0,
      isSubmitted: false,
      submittedAt: "",
      updatedAt: ""
    };
  }
  const rec = store[termKey][uNo];
  // Always keep sections shared with Class Master
  rec.sections = cm.sections;

  // Reconcile rec.students with Class Master roster so adding/uploading students in Class Master reflects in every exam!
  // v11.15 Auto-Reconcile: Always merge missing students from Class Master & sibling 10th terms (even when rec.students is partially populated), preserving existing marks & deletedStudentKeys!
  reconcileExamStudentsWithMasterV1062(store, uNo, "10", termKey, rec, cm);
  if (false && uNo === "206" && !rec.marksResetByUser && Array.isArray(rec.students) && rec.students.length > 0) { // v8.6: Disabled Ulagampatti 206 preloaded marks
    const anyMarked = rec.students.some(st => st.marks && String(st.marks.TAMIL || "").trim() !== "" && String(st.marks.ENGLISH || "").trim() !== "");
    if (!anyMarked) {
      const isSp = isSplitMarkExamTerm(termKey);
      rec.students.forEach((st, idx) => {
        const i = idx + 1;
        const seed = (206 * 17 + i * 31) % 100;
        const mT = Math.min(98, 52 + (seed % 45));
        const mE = Math.min(96, 48 + ((seed * 3) % 47));
        const mM = (i === 1) ? 100 : Math.min(99, 45 + ((seed * 7) % 52));
        const mS = (i === 1) ? 100 : Math.min(99, 50 + ((seed * 5) % 48));
        const mSS = Math.min(99, 54 + ((seed * 11) % 44));
        st.marks = { TAMIL: String(mT), ENGLISH: String(mE), MATHS: String(mM), SCIENCE: String(mS), SOCIAL: String(mSS) };
        if (isSp) {
          st.markParts = {
            SCIENCE: { th: String(mS - 25), pr: "25", in: "" }
          };
        }
      });
    }
  }
  return rec;
}

// ============================================================================
// CORE MATHEMATICAL ENGINE: STUDENT MARKS -> FORM-I(1) & FORM-I(2)
// ============================================================================
function computeSchoolExamResultAnalysis(uNo, termKey, explicitStd) {
  const stdToUse = String(explicitStd || _activeResultAnalysisStd || "10");
  if (stdToUse === "12") {
    return computeSchool12thResultAnalysis(uNo, termKey);
  }
  uNo = String(uNo || "").trim();
  termKey = termKey || _activeMidTermTermKey || "2026_MIDTERM_2";
  const sch = (masterSchools || []).find(s => String(s.uNo) === uNo) || { uNo, nameTa: "பள்ளி " + uNo, nameEn: "School " + uNo, block: "-", mgmt1: "1G", udiseNo: "-", hmName: "", hmTa: "", mobile: "" };
  const rec = getSchoolMidTermRecord(uNo, termKey, stdToUse);
  const st10Emis = getSchoolTenStdEmisStrength(uNo);
  const students = Array.isArray(rec.students) ? rec.students : [];
  const hasStudentEntries = students.length > 0;

  let laM = 0, laF = 0;
  let abM = 0, abF = 0;
  let hbM = 0, hbF = 0;
  let appM = 0, appF = 0;
  let passM = 0, passF = 0;
  let failM = 0, failF = 0;

  let count1S = 0, count2S = 0, count3S = 0, count4S = 0, count5S = 0;
  let schoolFirstMark = 0;
  let allAppearedTotal500Sum = 0;
  let rangeBelow60 = 0; // <= 300
  let range60To80 = 0;  // 301 - 400
  let rangeAbove80 = 0; // 401 - 500

  const subStats = {};
  MIDTERM_CORE_SUBJECTS.forEach(s => {
    subStats[s.key] = {
      key: s.key,
      labelEn: s.labelEn,
      labelTa: s.labelTa,
      exemption: 0,
      failed: 0,
      passed: 0,
      appeared: 0,
      markSum: 0,
      scoredCount: 0,
      avgMark: 0,
      highestMark: 0,
      lowestMark: null,
      r35_45: 0,
      r46_60: 0,
      r61_80: 0,
      r81_99: 0,
      centum: 0,
      singleSubFailed: 0,
      statusOk: true
    };
  });

  // Per-section per-subject stats for FORM-I(2)
  const secSubStats = {};
  (rec.sections || []).forEach(sec => {
    secSubStats[sec.secId] = {};
    MIDTERM_CORE_SUBJECTS.forEach(s => {
      secSubStats[sec.secId][s.key] = {
        secId: sec.secId,
        medium: sec.medium || "TM",
        subKey: s.key,
        subLabelEn: s.labelEn,
        subLabelTa: s.labelTa,
        subCode: s.code,
        teacher: (sec.teachers && sec.teachers[s.key]) ? sec.teachers[s.key] : {},
        stuCount: 0,
        la: 0,
        ab: 0,
        hb: 0,
        ex: 0,
        appear: 0,
        pass: 0,
        fail: 0,
        passPct: "0%",
        markSum: 0,
        scoredCount: 0,
        avgMark: 0,
        maxMark: 0,
        minMark: null,
        r35_45: 0,
        r46_60: 0,
        r61_80: 0,
        r81_99: 0,
        centum: 0,
        failThisSubOnly: 0
      };
    });
  });

  const evaluatedStudents = [];
  const singleSubFailedStudents = [];
  const slowLearnerStudents = [];
  const centumStudents = [];

  students.forEach((stu, idx) => {
    const isFem = stu.gender === "Female" || stu.gender === "F";
    const secId = (stu.section && secSubStats[stu.section]) ? stu.section : ((rec.sections[0] && rec.sections[0].secId) || "A");
    const attStatus = String(stu.status || "PRESENT").toUpperCase();

    // Increment total enrolled in each subject of this section
    if (secSubStats[secId]) {
      MIDTERM_CORE_SUBJECTS.forEach(s => {
        secSubStats[secId][s.key].stuCount++;
      });
    }

    if (attStatus === "LA") {
      if (isFem) laF++; else laM++;
      if (secSubStats[secId]) MIDTERM_CORE_SUBJECTS.forEach(s => { secSubStats[secId][s.key].la++; });
      evaluatedStudents.push(Object.assign({}, stu, { total500: "-", avgPct: "-", resultType: "LA", resultBadge: "⚪ Long Absent (LA)", failedSubs: [] }));
      return;
    }
    if (attStatus === "HB") {
      if (isFem) hbF++; else hbM++;
      if (secSubStats[secId]) MIDTERM_CORE_SUBJECTS.forEach(s => { secSubStats[secId][s.key].hb++; });
      evaluatedStudents.push(Object.assign({}, stu, { total500: "-", avgPct: "-", resultType: "HB", resultBadge: "🏠 Home Based (HB)", failedSubs: [] }));
      return;
    }

    // Check if absent in all 5 subjects
    const marksObj = stu.marks || {};
    const allFiveAb = attStatus === "AB" || MIDTERM_CORE_SUBJECTS.every(s => {
      const raw = String(marksObj[s.key] !== undefined ? marksObj[s.key] : "").trim().toUpperCase();
      return raw === "AB";
    });
    if (allFiveAb) {
      if (isFem) abF++; else abM++;
      if (secSubStats[secId]) MIDTERM_CORE_SUBJECTS.forEach(s => { secSubStats[secId][s.key].ab++; });
      evaluatedStudents.push(Object.assign({}, stu, { total500: "-", avgPct: "-", resultType: "AB", resultBadge: "⚪ 5-Sub Absent (AB)", failedSubs: [] }));
      return;
    }

    const isSplit10 = isSplitMarkExamTerm(termKey);
    MIDTERM_CORE_SUBJECTS.forEach(s => {
      ensureStudentSubjectMarkParts(stu, s.key, "10", isSplit10);
    });
    const hasAny10thMark = MIDTERM_CORE_SUBJECTS.some(s => String(stu.marks[s.key] !== undefined ? stu.marks[s.key] : "").trim() !== "");
    if (!hasAny10thMark) {
      evaluatedStudents.push(Object.assign({}, stu, { total500: "-", avgPct: "-", resultType: "PENDING", resultBadge: "⏳ மதிப்பெண் பதிவு நிலுவை", failedSubs: [] }));
      return;
    }

    // Student Appeared!
    if (isFem) appF++; else appM++;

    let stuTotal500 = 0;
    const failedSubs = [];
    const centumSubs = [];
    MIDTERM_CORE_SUBJECTS.forEach(s => {
      const sk = s.key;
      const evalPart = ensureStudentSubjectMarkParts(stu, sk, "10", isSplit10);
      const rawVal = evalPart.totalStr;
      const gStat = subStats[sk];
      const cStat = secSubStats[secId] ? secSubStats[secId][sk] : null;

      if (rawVal === "EX") {
        gStat.exemption++;
        if (cStat) cStat.ex++;
        return;
      }

      if (rawVal === "AB" || rawVal === "") {
        gStat.failed++;
        gStat.appeared++;
        if (cStat) {
          // v9.60: Count partial absence (AB or blank subject mark) as AB in Subject Performance so teacher Pass % uses actual appeared!
          cStat.ab++;
        }
        failedSubs.push({ key: sk, labelTa: s.labelTa, labelEn: s.labelEn, mark: "AB" });
        return;
      }

      // v11.15 Fix: Ignore non-numeric tokens ("-", "A", etc.) instead of coercing them to 0 in Min. Mark / Avg. Mark
      if (isNaN(Number(rawVal))) {
        gStat.failed++;
        gStat.appeared++;
        if (cStat) cStat.ab++;
        return;
      }
      let numMark = Math.max(0, Math.min(100, Math.round(Number(rawVal))));

      stuTotal500 += numMark;
      gStat.appeared++;
      gStat.markSum += numMark;
      gStat.scoredCount++;
      if (numMark > gStat.highestMark) gStat.highestMark = numMark;
      if (gStat.lowestMark === null || numMark < gStat.lowestMark) gStat.lowestMark = numMark;

      if (cStat) {
        cStat.appear++;
        cStat.markSum += numMark;
        cStat.scoredCount++;
        if (numMark > cStat.maxMark) cStat.maxMark = numMark;
        if (cStat.minMark === null || numMark < cStat.minMark) cStat.minMark = numMark;
      }

      if (!evalPart.isFail && numMark >= 35) {
        gStat.passed++;
        if (cStat) cStat.pass++;
        if (numMark <= 45) { gStat.r35_45++; if (cStat) cStat.r35_45++; }
        else if (numMark <= 60) { gStat.r46_60++; if (cStat) cStat.r46_60++; }
        else if (numMark <= 80) { gStat.r61_80++; if (cStat) cStat.r61_80++; }
        else if (numMark <= 99) { gStat.r81_99++; if (cStat) cStat.r81_99++; }
        else if (numMark === 100) {
          gStat.centum++;
          if (cStat) cStat.centum++;
          centumSubs.push(s.labelTa);
        }
      } else {
        gStat.failed++;
        if (cStat) cStat.fail++;
        const dispFailMark = evalPart.failReason && (evalPart.failReason.startsWith("Th <") || evalPart.failReason.startsWith("Pr <"))
          ? `${numMark} (${evalPart.failReason})`
          : numMark;
        failedSubs.push({ key: sk, labelTa: s.labelTa, labelEn: s.labelEn, mark: dispFailMark });
      }
    });

    allAppearedTotal500Sum += stuTotal500;
    if (stuTotal500 > schoolFirstMark) {
      schoolFirstMark = stuTotal500;
    }

    if (centumSubs.length > 0) {
      centumStudents.push({
        rollNo: stu.rollNo || String(idx + 1),
        name: stu.name || "-",
        gender: isFem ? "Female" : "Male",
        section: secId,
        total500: stuTotal500,
        centumSubs: centumSubs
      });
    }

    const fCount = failedSubs.length;
    if (fCount === 0) {
      if (isFem) passF++; else passM++;
      if (stuTotal500 <= 300) rangeBelow60++;
      else if (stuTotal500 <= 400) range60To80++;
      else rangeAbove80++;
      evaluatedStudents.push(Object.assign({}, stu, {
        total500: stuTotal500,
        avgPct: (stuTotal500 / 5).toFixed(1),
        resultType: "PASS",
        resultBadge: `🟢 தேர்ச்சி (${stuTotal500}/500)`,
        failedSubs: []
      }));
    } else {
      if (isFem) failF++; else failM++;
      if (fCount === 1) {
        count1S++;
        const onlySub = failedSubs[0].key;
        if (subStats[onlySub]) subStats[onlySub].singleSubFailed++;
        if (secSubStats[secId] && secSubStats[secId][onlySub]) {
          secSubStats[secId][onlySub].failThisSubOnly++;
        }
        singleSubFailedStudents.push({
          rollNo: stu.rollNo || String(idx + 1),
          name: stu.name || "-",
          gender: isFem ? "Female" : "Male",
          section: secId,
          failedSubKey: onlySub,
          failedSubLabel: failedSubs[0].labelTa,
          failedMark: failedSubs[0].mark,
          total500: stuTotal500
        });
      } else if (fCount === 2) count2S++;
      else if (fCount === 3) count3S++;
      else if (fCount === 4) count4S++;
      else count5S++;

      slowLearnerStudents.push({
        rollNo: stu.rollNo || String(idx + 1),
        name: stu.name || "-",
        gender: isFem ? "Female" : "Male",
        section: secId,
        failedCount: fCount,
        failedSummary: failedSubs.map(x => `${x.labelEn}(${x.mark})`).join(", "),
        total500: stuTotal500
      });

      evaluatedStudents.push(Object.assign({}, stu, {
        total500: stuTotal500,
        avgPct: (stuTotal500 / 5).toFixed(1),
        resultType: fCount === 1 ? "FAIL_1S" : "FAIL",
        resultBadge: fCount === 1
          ? `🟠 1-பாடம் தேர்ச்சி பெறாதவர்கள்: ${failedSubs[0].labelEn} (${failedSubs[0].mark})`
          : `🔴 தோல்வி (${fCount} பாடங்கள்)`,
        failedSubs: failedSubs
      }));
    }
  });

  // Finalize subject averages
  MIDTERM_CORE_SUBJECTS.forEach(s => {
    const g = subStats[s.key];
    g.avgMark = g.scoredCount > 0 ? Math.round(g.markSum / g.scoredCount) : 0;
    const passedBucketsSum = g.r35_45 + g.r46_60 + g.r61_80 + g.r81_99 + g.centum;
    g.statusOk = (passedBucketsSum + g.failed + g.exemption) === (appM + appF);
  });

  // Finalize F1_2 rows (v9.0: aggregate by Subject + Teacher across all sections & mediums; split ONLY when subject or teacher changes)
  const teacherSub10Map = new Map();
  (rec.sections || []).forEach(sec => {
    MIDTERM_CORE_SUBJECTS.forEach(s => {
      const src = secSubStats[sec.secId] && secSubStats[sec.secId][s.key];
      if (!src) return;
      const t = src.teacher || {};
      const med = src.medium || sec.medium || "TM";
      const coT = ((s.key === "SCIENCE" || s.key === "SOCIAL") && t && t.coTeacher && typeof t.coTeacher === "object") ? t.coTeacher : null;
      const coKeyPart = (coT && (coT.staffId || coT.nameEn || coT.nameTa)) ? ("__CO_" + String(coT.staffId || coT.nameEn || coT.nameTa).trim()) : "";
      const tKeyId = ((t.staffId || t.nameEn || t.nameTa || ("SEC_" + sec.secId)).trim() + coKeyPart).toUpperCase();
      const mapKey = `${s.key}__${tKeyId}`;
      if (!teacherSub10Map.has(mapKey)) {
        teacherSub10Map.set(mapKey, Object.assign({}, src, {
          secIds: [sec.secId],
          mediums: [med],
          medium: med
        }));
      } else {
        const agg = teacherSub10Map.get(mapKey);
        if (!agg.secIds.includes(sec.secId)) agg.secIds.push(sec.secId);
        if (!agg.mediums.includes(med)) agg.mediums.push(med);
        agg.medium = agg.mediums.join("/");
        agg.stuCount += src.stuCount;
        agg.la += src.la;
        agg.ab += src.ab;
        agg.hb += src.hb;
        agg.ex += src.ex;
        agg.appear += src.appear;
        agg.pass += src.pass;
        agg.fail += src.fail;
        agg.markSum += src.markSum;
        agg.scoredCount += src.scoredCount;
        if (src.maxMark > agg.maxMark) agg.maxMark = src.maxMark;
        if (src.minMark !== null && (agg.minMark === null || src.minMark < agg.minMark)) agg.minMark = src.minMark;
        agg.r35_45 += src.r35_45;
        agg.r46_60 += src.r46_60;
        agg.r61_80 += src.r61_80;
        agg.r81_99 += src.r81_99;
        agg.centum += src.centum;
        agg.failThisSubOnly += src.failThisSubOnly;
      }
    });
  });

  const f2Rows = [];
  let f2Sno = 1;
  teacherSub10Map.forEach(c => {
    c.sno = f2Sno++;
    c.secId = c.secIds.join(",");
    c.avgMark = c.scoredCount > 0 ? Math.round(c.markSum / c.scoredCount) : 0;
    c.passPct = formatRaPassPct(c.pass, c.appear, "0%");
    if (c.minMark === null) c.minMark = "-";
    const t = c.teacher || {};
    const pubApp = Number(t.pubAppear || 0);
    const pubPass = Number(t.pubPass || 0);
    c.pubPassPct = (pubApp > 0 && pubPass >= 0) ? formatRaPassPct(pubPass, pubApp, "") : "";
    f2Rows.push(c);
  });

  const roster10M = students.filter(s => s.gender !== "Female" && s.gender !== "F").length;
  const roster10F = students.filter(s => s.gender === "Female" || s.gender === "F").length;
  const emisM = hasStudentEntries ? roster10M : st10Emis.boys;
  const emisF = hasStudentEntries ? roster10F : st10Emis.girls;
  const emisT = emisM + emisF;

  const laT = laM + laF;
  const abT = abM + abF;
  const hbT = hbM + hbF;
  const appT = appM + appF;
  const passT = passM + passF;
  const failT = failM + failF;
  const passPctNum = appT > 0 ? ((passT / appT) * 100) : 0;
  const passPctStr = appT > 0 ? formatRaPassPct(passT, appT, "0%") : "0%";

  // School average mark (out of 100 across all 5 subjects, matching column AM in F1_School Performance)
  const schoolAvgMark100 = appT > 0 ? Math.round((allAppearedTotal500Sum / (appT * 5))) : 0;
  const rangeTotal = rangeBelow60 + range60To80 + rangeAbove80;

  // 5 Tally Verifications
  const sumFailedBuckets = count1S + count2S + count3S + count4S + count5S;
  const r1Tallied = (sumFailedBuckets === failT);

  const totalSubFailuresCount = MIDTERM_CORE_SUBJECTS.reduce((acc, s) => acc + subStats[s.key].failed, 0);
  const weightedSubFailures = (1 * count1S) + (2 * count2S) + (3 * count3S) + (4 * count4S) + (5 * count5S);
  const r2Tallied = (totalSubFailuresCount === weightedSubFailures);

  const r3Tallied = (rangeTotal === passT);

  const sumSingleSubBySub = MIDTERM_CORE_SUBJECTS.reduce((acc, s) => acc + subStats[s.key].singleSubFailed, 0);
  const r4Tallied = (sumSingleSubBySub === count1S);

  const allSubStatusOk = MIDTERM_CORE_SUBJECTS.every(s => subStats[s.key].statusOk);

  return {
    uNo,
    sch,
    rec,
    termMeta: EXAM_RESULT_TERMS_META[termKey] || EXAM_RESULT_TERMS_META["2026_MIDTERM_2"],
    hasStudentEntries,
    emis: { m: emisM, f: emisF, t: emisT, origBoys: st10Emis.boys, origGirls: st10Emis.girls, origTotal: st10Emis.total },
    la: { m: laM, f: laF, t: laT },
    ab: { m: abM, f: abF, t: abT },
    hb: { m: hbM, f: hbF, t: hbT },
    appeared: { m: appM, f: appF, t: appT },
    passed: { m: passM, f: passF, t: passT },
    failed: { m: failM, f: failF, t: failT },
    passPctNum,
    passPctStr,
    failedSubCounts: { s1: count1S, s2: count2S, s3: count3S, s4: count4S, s5: count5S, total: sumFailedBuckets },
    schoolFirstMark,
    schoolAvgMark100,
    totalMarkRanges: { below60: rangeBelow60, r60_80: range60To80, above80: rangeAbove80, total: rangeTotal },
    subStats,
    totalSubFailuresCount,
    weightedSubFailures,
    sumSingleSubBySub,
    tallies: {
      r1: r1Tallied,
      r2: r2Tallied,
      r3: r3Tallied,
      r4: r4Tallied,
      subOk: allSubStatusOk,
      allTallied: Boolean(hasStudentEntries && r1Tallied && r2Tallied && r3Tallied && r4Tallied && allSubStatusOk)
    },
    f2Rows,
    evaluatedStudents,
    singleSubFailedStudents,
    slowLearnerStudents,
    centumStudents
  };
}

// ============================================================================
// SCHOOL PORTAL UI RENDERING FOR SECOND MID-TERM RESULT ANALYSIS
// ============================================================================
let _raStepStdChosen = false;                   // Step 1: Has user clicked 10th or 12th button yet?
let _activeMidTermMainSection = "";             // Step 2: "" | "CLASS_MASTER" | "MARK_ENTRY"
let _raSelectedSecId = "";                      // Step 3: "" | "A" | "B" | "C" | "D"
let _activeClassMasterSubView = "TEACHERS";
let _activeMarkEntrySubView = "STU_MARKS";      // "STU_MARKS" | "FORM1_1" | "FORM1_2"

function resetRaStepFlowOnMenuClick() {
  // v11.15: Skip intermediate 10th/12th chooser page — open Data Entry workspace directly!
  _raStepStdChosen = true;
  const isHss = activeSchoolSession ? isHigherSecondarySchool(activeSchoolSession) : true;
  if (!_activeResultAnalysisStd || (!isHss && _activeResultAnalysisStd === "12")) {
    _activeResultAnalysisStd = "10";
  }
  _activeMidTermMainSection = "MARK_ENTRY";
  _activeMarkEntrySubView = "STU_MARKS";
  _mtStuFilterSec = "ALL";
}

function exitRaStandaloneToSchoolHome() {
  _raStepStdChosen = false;
  _activeMidTermMainSection = "";
  _raSelectedSecId = "";
  if (document.body) {
    document.body.classList.remove("ebs-standalone-mode");
  }
  switchSchoolTab("staffStrength");
}

function onRaOpenSectionMarkEntry(secId) {
  _raStepStdChosen = true;
  _activeMidTermMainSection = "MARK_ENTRY";
  _activeMarkEntrySubView = "STU_MARKS";
  _mtStuFilterSec = String(secId || "ALL");
  renderSchoolMidTermModule();
}

function onRaSelectStandard(stdVal, keepModeIfOpen) {
  _raStepStdChosen = true;
  _activeResultAnalysisStd = (String(stdVal) === "12") ? "12" : "10";
  if (!keepModeIfOpen) {
    _activeMidTermMainSection = "";
    _raSelectedSecId = "";
  } else if (_activeMidTermMainSection === "CLASS_MASTER" && !_raSelectedSecId) {
    _raSelectedSecId = "A";
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(_activeResultAnalysisStd === "12"
      ? "📙 12-ஆம் வகுப்பு தேர்ச்சிப் பகுப்பாய்வு முகப்பு திறக்கப்பட்டது!"
      : "📘 10-ஆம் வகுப்பு தேர்ச்சிப் பகுப்பாய்வு முகப்பு திறக்கப்பட்டது!",
      _activeResultAnalysisStd === "12" ? "#5b21b6" : "#0f766e");
  }
}


if (typeof window !== "undefined") {
  window.onRaSelectStandard = onRaSelectStandard;
  window.onRaSelectMainMode = onRaSelectMainMode;
  window.onRaSelectClassMasterSection = onRaSelectClassMasterSection;
  window.onRaOpenSectionMarkEntry = onRaOpenSectionMarkEntry;
  window.exitRaStandaloneToSchoolHome = exitRaStandaloneToSchoolHome;
  window.resetRaStepFlowOnMenuClick = resetRaStepFlowOnMenuClick;
  window.switchResultAnalysisStd = switchResultAnalysisStd;
}

function onRaSelectMainMode(modeKey) {
  _raStepStdChosen = true;
  if (modeKey === "PROGRESS_REPORT") {
    // Progress Report is now consolidated inside the Reports area!
    _activeMidTermMainSection = "REPORTS";
    _activeMarkEntrySubView = "PROGRESS_REPORT";
  } else if (modeKey === "REPORTS") {
    _activeMidTermMainSection = "REPORTS";
    if (window.activeClassTeacherSession) {
      if (_activeMarkEntrySubView !== "CLASS_MARK_REG" && _activeMarkEntrySubView !== "PROGRESS_REPORT") {
        _activeMarkEntrySubView = "CLASS_MARK_REG";
      }
    } else if (_activeMarkEntrySubView !== "CLASS_MARK_REG" && _activeMarkEntrySubView !== "FORM1_1" && _activeMarkEntrySubView !== "FORM1_2" && _activeMarkEntrySubView !== "FAILED_LIST" && _activeMarkEntrySubView !== "REVIEW_REPORT" && _activeMarkEntrySubView !== "PROGRESS_REPORT") {
      _activeMarkEntrySubView = "CLASS_MARK_REG";
    }
  } else if (modeKey === "MARK_ENTRY") {
    _activeMidTermMainSection = "MARK_ENTRY";
    _activeMarkEntrySubView = "STU_MARKS";
    _mtStuFilterSec = "ALL";
    _mtStuFilterRes = "ALL";
  } else {
    _activeMidTermMainSection = "CLASS_MASTER";
    if (!_raSelectedSecId) _raSelectedSecId = "A";
  }
  renderSchoolMidTermModule();
}

function openSchoolProgressReportDirect() {
  switchSchoolTab("midTerm");
  _raStepStdChosen = true;
  if (activeSchoolSession && !isHigherSecondarySchool(activeSchoolSession)) {
    _activeResultAnalysisStd = "10";
  } else if (!_activeResultAnalysisStd) {
    _activeResultAnalysisStd = "10";
  }
  _activeMidTermMainSection = "REPORTS";
  _activeMarkEntrySubView = "PROGRESS_REPORT";
  renderSchoolMidTermModule();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function onRaSelectClassMasterSection(secId) {
  _raSelectedSecId = String(secId || "A");
  _mtStuFilterSec = _raSelectedSecId;
  renderSchoolMidTermModule();
}

function onRaAddSectionClick() {
  if (_activeResultAnalysisStd === "12") {
    addNew12thSection();
  } else {
    addNewMidTermSection();
  }
}

function onMidTermClassStdChange(stdVal) {
  onRaSelectStandard(stdVal);
}

function switchSchoolMidTermMainSection(secKey) {
  onRaSelectMainMode(secKey);
}

function switchClassMasterSubView(subView) {
  _activeClassMasterSubView = subView === "STUDENTS" ? "STUDENTS" : "TEACHERS";
  renderSchoolMidTermModule();
}

function switchMarkEntrySubView(subView) {
  _activeMarkEntrySubView = subView || "STU_MARKS";
  if (window.activeClassTeacherSession && (_activeMarkEntrySubView === "FORM1_1" || _activeMarkEntrySubView === "FORM1_2" || _activeMarkEntrySubView === "REVIEW_REPORT")) {
    _activeMarkEntrySubView = "CLASS_MARK_REG";
  }
  if (_activeMarkEntrySubView === "FORM1_1" || _activeMarkEntrySubView === "FORM1_2" || _activeMarkEntrySubView === "REVIEW_REPORT" || _activeMarkEntrySubView === "PROGRESS_REPORT" || _activeMarkEntrySubView === "CLASS_MARK_REG" || _activeMarkEntrySubView === "FAILED_LIST" || _activeMarkEntrySubView === "TREND_FOCUS") {
    _activeMidTermMainSection = "REPORTS";
  } else {
    _activeMidTermMainSection = "MARK_ENTRY";
  }
  renderSchoolMidTermModule();
}

function switchSchoolMidTermSubTab(legacyKey) {
  _raStepStdChosen = true;
  if (legacyKey === "SEC_TEACHERS" || legacyKey === "CLASS_STUDENTS") {
    _activeMidTermMainSection = "CLASS_MASTER";
  } else if (legacyKey === "STU_MARKS") {
    _activeMidTermMainSection = "MARK_ENTRY";
    _activeMarkEntrySubView = "STU_MARKS";
  } else if (legacyKey === "FORM1_1") {
    _activeMidTermMainSection = "MARK_ENTRY";
    _activeMarkEntrySubView = "FORM1_1";
  } else if (legacyKey === "FORM1_2") {
    _activeMidTermMainSection = "MARK_ENTRY";
    _activeMarkEntrySubView = "FORM1_2";
  }
  renderSchoolMidTermModule();
}

function onSchoolMidTermExamTermChange(termKey) {
  _activeMidTermTermKey = termKey || "2026_HALF_YEARLY";
  const sel = document.getElementById("schMidTermExamSelect");
  if (sel) sel.value = _activeMidTermTermKey;
  const cmSel = document.getElementById("raCmInlineExamSelect");
  if (cmSel) cmSel.value = _activeMidTermTermKey;
  const admSel = document.getElementById("admMidTermExamSelect");
  if (admSel) admSel.value = _activeMidTermTermKey;
  renderSchoolMidTermModule();
}

function renderMidTermExamPillsBar(uNo) {
  const bar = document.getElementById("mtExamPillsBar");
  if (!bar) return;
  bar.innerHTML = "";
}

function renderSchoolMidTermLiveKpiStrip(calc) {
  // Keep KPI strip silent/compact to avoid visual clutter
  const box = document.getElementById("schMidTermLiveKpiStrip");
  if (box) box.style.display = "none";
}

function renderSchoolMidTermClassStudentsPane(calc) {
  if (typeof window.renderClassMasterStudentAuditRosterV1089 === "function") {
    window.renderClassMasterStudentAuditRosterV1089(calc);
  }
}

function renderSchoolMidTermModule() {
  if (!activeSchoolSession) {
    const sDef = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length > 0) ? masterSchools[0] : null;
    if (!sDef) return;
    if (typeof window.setActiveSchoolSessionSafeV1084 === "function") window.setActiveSchoolSessionSafeV1084(sDef, { preserveAdminFlags: true }); else activeSchoolSession = sDef;
  }
  const uNo = String(activeSchoolSession.uNo);
  const isSchHss = isHigherSecondarySchool(activeSchoolSession);

  // A High School (HS) only has up to 10th Standard — never show 12th Standard in HS!
  if (!isSchHss && _activeResultAnalysisStd === "12") {
    _activeResultAnalysisStd = "10";
  }
  const is12Active = isSchHss && (_activeResultAnalysisStd === "12");

  const step1El = document.getElementById("raStep1StdContainer");
  const b12Step1 = document.getElementById("schRaStdBtn12");
  if (b12Step1) {
    b12Step1.style.display = isSchHss ? "flex" : "none";
  }
  const dedBarEl = document.getElementById("raDedicatedClassHeaderBar");
  const headingEl = document.getElementById("schMidTermMainHeading");
  const step2El = document.getElementById("raStep2ModeContainer");
  const secCm = document.getElementById("mtMainSectionClassMaster");
  const secMe = document.getElementById("mtMainSectionMarkEntry");

  // v11.15: Always open Data Entry workspace directly without intermediate 10th/12th chooser screen
  if (!_raStepStdChosen) {
    _raStepStdChosen = true;
    if (!_activeMidTermMainSection) {
      _activeMidTermMainSection = "MARK_ENTRY";
      _activeMarkEntrySubView = "STU_MARKS";
    }
  }

  // Dedicated standalone class view (தனித்தாவலில் / முகப்பில்) when 10th or 12th is selected!
  if (document.body && currentSchoolTabKey === "midTerm") {
    document.body.classList.add("ebs-standalone-mode");
  }
  if (step1El) step1El.style.display = "none";
  if (dedBarEl) {
    dedBarEl.style.display = "flex";
    dedBarEl.style.background = is12Active
      ? "linear-gradient(135deg, #2e1065 0%, #5b21b6 100%)"
      : "linear-gradient(135deg, #0b223e 0%, #0f766e 100%)";
  }
  if (headingEl) {
    const schLabel = activeSchoolSession.nameTa || activeSchoolSession.nameEn || ("U.No: " + uNo);
    headingEl.textContent = `${is12Active ? "📙 12-ஆம் வகுப்பு (HSC +2)" : "📘 10-ஆம் வகுப்பு (SSLC)"} — தேர்ச்சிப் பகுப்பாய்வு முகப்பு (${schLabel})`;
  }

  // v11.15: Sync Class Dropdown (#raTopStdSelectV1012) & hide 12th option for High Schools
  const stdSelV1012 = document.getElementById("raTopStdSelectV1012");
  const schCenterElV1032 = document.getElementById("raTopSchoolNameCenterV1032");
  if (schCenterElV1032 && activeSchoolSession) {
    const rawEn = String(activeSchoolSession.nameEn || activeSchoolSession.nameTa || "").trim();
    const shortEn = rawEn
      .replace(/GOVERNMENT HIGHER SECONDARY SCHOOL/gi, "GHSS")
      .replace(/GOVT\.?\s*HIGHER SECONDARY SCHOOL/gi, "GHSS")
      .replace(/GOVERNMENT HIGH SCHOOL/gi, "GHS")
      .replace(/GOVT\.?\s*HIGH SCHOOL/gi, "GHS")
      .replace(/HIGHER SECONDARY SCHOOL/gi, "HSS")
      .replace(/MATRICULATION/gi, "MATRIC")
      .replace(/\s+/g, " ").trim();
    const labelTxt = `${activeSchoolSession.uNo || ""} • ${shortEn}`;
    schCenterElV1032.textContent = labelTxt;
    schCenterElV1032.title = `${activeSchoolSession.uNo || ""} - ${rawEn}`;
  }
  const opt12V1012 = document.getElementById("raTopStdOpt12V1012");
  if (opt12V1012) {
    opt12V1012.style.display = isSchHss ? "" : "none";
    opt12V1012.disabled = !isSchHss;
  }
  if (stdSelV1012) {
    stdSelV1012.value = (is12Active && isSchHss) ? "12" : "10";
  }
  const t10El = document.getElementById("raTopTabStd10");
  const t12El = document.getElementById("raTopTabStd12");
  if (t10El) {
    t10El.style.background = !is12Active ? "#ffffff" : "transparent";
    t10El.style.color = !is12Active ? "#0f766e" : "rgba(255,255,255,0.85)";
    t10El.style.boxShadow = !is12Active ? "0 2px 6px rgba(0,0,0,0.2)" : "none";
  }
  if (t12El) {
    t12El.style.display = isSchHss ? "inline-block" : "none";
    t12El.style.background = is12Active ? "#ffffff" : "transparent";
    t12El.style.color = is12Active ? "#5b21b6" : "rgba(255,255,255,0.85)";
    t12El.style.boxShadow = is12Active ? "0 2px 6px rgba(0,0,0,0.2)" : "none";
  }

  if (step2El) step2El.style.display = "inline-flex";

  const cardCm = document.getElementById("mtMainCardClassMaster");
  const cardMe = document.getElementById("mtMainCardMarkEntry");
  const cardRep = document.getElementById("mtMainCardReports");
  const cardProg = document.getElementById("mtMainCardProgress");
  const isCm = (_activeMidTermMainSection === "CLASS_MASTER");
  const isMe = (_activeMidTermMainSection === "MARK_ENTRY");
  const isRep = (_activeMidTermMainSection === "REPORTS");
  const isProg = (_activeMidTermMainSection === "PROGRESS_REPORT");

  if (cardCm) {
    cardCm.style.background = isCm ? "linear-gradient(135deg, #0f766e 0%, #115e59 100%)" : "#ffffff";
    cardCm.style.color = isCm ? "#ffffff" : "#0f294a";
    cardCm.style.borderColor = "#0f766e";
    cardCm.style.boxShadow = isCm ? "0 5px 14px rgba(15,118,110,0.25)" : "0 2px 6px rgba(15,41,74,0.06)";
  }
  if (cardMe) {
    cardMe.style.background = isMe ? "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)" : "#ffffff";
    cardMe.style.color = isMe ? "#ffffff" : "#0f294a";
    cardMe.style.borderColor = "#1d4ed8";
    cardMe.style.boxShadow = isMe ? "0 5px 14px rgba(29,78,216,0.25)" : "0 2px 6px rgba(15,41,74,0.06)";
  }
  if (cardRep) {
    cardRep.style.background = isRep ? "linear-gradient(135deg, #6d28d9 0%, #4c1d95 100%)" : "#ffffff";
    cardRep.style.color = isRep ? "#ffffff" : "#0f294a";
    cardRep.style.borderColor = "#7c3aed";
    cardRep.style.boxShadow = isRep ? "0 5px 14px rgba(109,40,217,0.25)" : "0 2px 6px rgba(15,41,74,0.06)";
  }
  if (cardProg) {
    cardProg.style.background = isProg ? "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)" : "#ffffff";
    cardProg.style.color = isProg ? "#ffffff" : "#0f294a";
    cardProg.style.borderColor = "#ea580c";
    cardProg.style.boxShadow = isProg ? "0 5px 14px rgba(234,88,12,0.25)" : "0 2px 6px rgba(15,41,74,0.06)";
  }

  if (!isCm && !isMe && !isRep && !isProg) {
    if (secCm) secCm.style.display = "none";
    if (secMe) secMe.style.display = "none";
    return;
  }

  if (secCm) secCm.style.display = isCm ? "block" : "none";
  if (secMe) secMe.style.display = (isMe || isRep || isProg) ? "block" : "none";

  let calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, _activeResultAnalysisStd);
  const rec = (calc && calc.rec) ? calc.rec : { sections: [{ secId: "A", medium: "TM", teachers: {} }], students: [] };

  // Step 3A: Class Master -> Show EMIS Upload + Section Pills; Only show Teacher & Student workspace when a Section is clicked!
  if (isCm) {
    const secBar = document.getElementById("raCmSectionButtonsBar");
    const wsBox = document.getElementById("raCmSelectedSectionWorkspace");
    const sections = rec.sections || [];
    if (secBar) {
      secBar.innerHTML = sections.map(sec => {
        const isSel = (_raSelectedSecId === sec.secId);
        const stuCnt = (rec.students || []).filter(st => st.section === sec.secId).length;
        const grpLabel = (is12Active && Array.isArray(sec.groupSubjects)) ? ` • ${sec.groupSubjects.join("/")}` : ` • ${sec.medium || "TM"}`;
        return `
          <button type="button" onclick="onRaSelectClassMasterSection('${escapeHtmlAttr(sec.secId)}')" style="cursor:pointer; padding:8px 16px; border-radius:9px; font-size:0.86rem; font-weight:900; border:2px solid ${isSel ? '#0f766e' : '#94a3b8'}; background:${isSel ? '#0f766e' : '#ffffff'}; color:${isSel ? '#ffffff' : '#0f294a'}; box-shadow:${isSel ? '0 3px 10px rgba(15,118,110,0.25)' : 'none'}; display:inline-flex; align-items:center; gap:6px;">
            <span>🏫 பிரிவு ${escapeHtmlAttr(sec.secId)}</span>
            <span style="font-size:0.74rem; padding:1px 7px; border-radius:6px; background:${isSel ? 'rgba(255,255,255,0.22)' : '#f1f5f9'}; color:${isSel ? '#fff' : '#475569'};">${stuCnt} மாணவர்கள்${grpLabel}</span>
          </button>
        `;
      }).join("");
    }

    if (!_raSelectedSecId) {
      if (wsBox) wsBox.style.display = "none";
    } else {
      if (wsBox) wsBox.style.display = "block";
      if (is12Active) renderSchool12thSecTeachersPane(calc);
      else renderSchoolMidTermSecTeachersPane(calc);
      renderSchoolMidTermClassStudentsPane(calc);
    }
    return;
  }

  // Step 3B: Mark Entry — clear Class Master student pane first to avoid duplicate DOM IDs
  const cmStuPane = document.getElementById("mtSubPaneClassStudents");
  if (cmStuPane) cmStuPane.innerHTML = "";
  const sel = document.getElementById("schMidTermExamSelect");
  if (sel) sel.value = _activeMidTermTermKey;
  const t2B = document.getElementById("mtSubBtnForm1_1Title");
  const t2C = document.getElementById("mtSubBtnForm1_2Title");
  if (t2B) t2B.textContent = "R2 - School Performance";
  if (t2C) t2C.textContent = "R3 - Subject Performance";

  if (window.activeClassTeacherSession && (isRep || isProg) && _activeMarkEntrySubView !== "CLASS_MARK_REG" && _activeMarkEntrySubView !== "PROGRESS_REPORT" && _activeMarkEntrySubView !== "FAILED_LIST") {
    _activeMarkEntrySubView = isProg ? "PROGRESS_REPORT" : "CLASS_MARK_REG";
  } else if ((isRep || isProg) && _activeMarkEntrySubView === "STU_MARKS") {
    _activeMarkEntrySubView = isProg ? "PROGRESS_REPORT" : "CLASS_MARK_REG";
  }
  const showReportsHub = Boolean(isRep || isProg);
  if (cardProg) cardProg.style.display = "none";

  const bStuEl = document.getElementById("mtSubBtnStuMarks");
  const bF1El = document.getElementById("mtSubBtnForm1_1");
  const bF2El = document.getElementById("mtSubBtnForm1_2");
  const bRevEl = document.getElementById("mtSubBtnReview");
  const bProgEl = document.getElementById("mtSubBtnProgress");
  const bRevPdfEl = document.getElementById("schReviewReportTopPdfBtn");
  const bTopPdfEl = document.getElementById("schMidTermTopPdfBtn");
  const bTopCsvEl = document.getElementById("schMidTermTopCsvBtn");
  const bMarkRegPdfEl = document.getElementById("schMarkRegPdfBtn");
  const bMarkRegXlsEl = document.getElementById("schMarkRegExcelBtn");
  const bSaveEl = document.getElementById("mtSubBtnSaveMarks");
  const bResetEl = document.getElementById("mtSubBtnResetMarks");

  // v11.15: Hide outer Reports/Downloads bar completely in Mark Entry mode; show it ONLY in Reports mode!
  const topBarV1011 = document.getElementById("mtTopControlBarV1011");
  if (topBarV1011) topBarV1011.style.display = showReportsHub ? "flex" : "none";
  if (bStuEl) bStuEl.style.display = "none";
  if (bSaveEl) bSaveEl.style.display = "none";
  if (bResetEl) bResetEl.style.display = "none";
  const bFinalEl = document.getElementById("mtSubBtnFinalSubmit");
  const stBadgeEl = document.getElementById("mtFinalSubmitStatusBadge");
  if (bFinalEl) {
    bFinalEl.style.display = (isMe || showReportsHub) ? "inline-flex" : "none";
    const isSubDone = Boolean(calc && calc.rec && calc.rec.isSubmitted);
    const termLabel = (calc && calc.termMeta && calc.termMeta.shortName) ? calc.termMeta.shortName : "";
    const stdLbl = is12Active ? "12th" : "10th";
    if (isSubDone) {
      bFinalEl.style.background = "linear-gradient(135deg,#15803d,#0f766e)";
      bFinalEl.textContent = "✅ Final Submitted";
      if (stBadgeEl) {
        stBadgeEl.style.display = "inline-flex";
        stBadgeEl.textContent = `🔒 ${stdLbl} ${termLabel} சமர்ப்பிக்கப்பட்டது (${calc.rec.submittedAt || "Saved"})`;
      }
      // v11.15: Inject School-Side "🔓 Unlock கோரிக்கை" button right after Final Submit button
      let reqBtn = document.getElementById("mtSubBtnRequestUnlockV986");
      if (!reqBtn && bFinalEl.parentElement) {
        reqBtn = document.createElement("button");
        reqBtn.type = "button";
        reqBtn.id = "mtSubBtnRequestUnlockV986";
        reqBtn.className = "btn btn-sm";
        reqBtn.onclick = function() { if (typeof window.requestSchoolMidTermUnlockV986 === "function") window.requestSchoolMidTermUnlockV986(); };
        bFinalEl.insertAdjacentElement("afterend", reqBtn);
      }
      if (reqBtn) {
        const visDisp = window.activeClassTeacherSession ? "none" : "inline-flex";
        if (calc.rec.unlockRequested) {
          reqBtn.style.cssText = "display:" + visDisp + "; background:#fef3c7; color:#92400e; border:1.5px solid #f59e0b; font-weight:900; padding:6px 11px; border-radius:8px;";
          reqBtn.textContent = "⏳ Unlock கோரிக்கை அனுப்பப்பட்டது";
        } else {
          reqBtn.style.cssText = "display:" + visDisp + "; background:#fff7ed; color:#c2410c; border:1.5px solid #ea580c; font-weight:900; padding:6px 11px; border-radius:8px;";
          reqBtn.textContent = "🔓 Unlock கோரிக்கை (Request Unlock)";
        }
      }
    } else {
      bFinalEl.style.background = "linear-gradient(135deg,#0f766e,#1d4ed8)";
      bFinalEl.textContent = "✅ Final Submit";
      if (stBadgeEl) {
        stBadgeEl.style.display = "none";
      }
      const reqBtn = document.getElementById("mtSubBtnRequestUnlockV986");
      if (reqBtn) reqBtn.style.display = "none";
    }
  }

  const bClassRegEl = document.getElementById("mtSubBtnClassMarkRegister");
  if (bClassRegEl) bClassRegEl.style.display = showReportsHub ? "inline-flex" : "none";
  const bFailedListEl = document.getElementById("mtSubBtnFailedList");
  if (bFailedListEl) bFailedListEl.style.display = showReportsHub ? "inline-flex" : "none";
  if (bMarkRegPdfEl) bMarkRegPdfEl.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bMarkRegXlsEl) bMarkRegXlsEl.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bF1El) bF1El.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bF2El) bF2El.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bRevEl) bRevEl.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bProgEl) bProgEl.style.display = showReportsHub ? "inline-flex" : "none";
  if (bRevPdfEl) bRevPdfEl.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bTopPdfEl) bTopPdfEl.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";
  if (bTopCsvEl) bTopCsvEl.style.display = (showReportsHub && !window.activeClassTeacherSession) ? "inline-flex" : "none";

  const mapMe = {
    STU_MARKS:       ["mtSubBtnStuMarks",          "mtSubPaneStuMarks"],
    CLASS_MARK_REG:  ["mtSubBtnClassMarkRegister", "mtSubPaneClassMarkReg"],
    FAILED_LIST:     ["mtSubBtnFailedList",        "mtSubPaneFailedList"],
    FORM1_1:         ["mtSubBtnForm1_1",           "mtSubPaneForm1_1"],
    FORM1_2:         ["mtSubBtnForm1_2",           "mtSubPaneForm1_2"],
    REVIEW_REPORT:   ["mtSubBtnReview",            "mtSubPaneReview"],
    PROGRESS_REPORT: ["mtSubBtnProgress",          "mtSubPaneProgress"]
  };
  Object.keys(mapMe).forEach(k => {
    const [bId, pId] = mapMe[k];
    const bEl = document.getElementById(bId);
    const pEl = document.getElementById(pId);
    const active = (k === _activeMarkEntrySubView);
    if (bEl) {
      bEl.className = active ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
      if (k === "REVIEW_REPORT") {
        bEl.textContent = "R5 - Review Report";
        if (bRevPdfEl) bRevPdfEl.textContent = is12Active ? "📥 R1 PDF" : "📥 Review Report PDF";
        bEl.style.background = active ? "#d97706" : "#ffffff";
        bEl.style.color = active ? "#ffffff" : "#b45309";
        bEl.style.borderColor = "#d97706";
      } else if (k === "FAILED_LIST") {
        bEl.style.background = active ? "#dc2626" : "#ffffff";
        bEl.style.color = active ? "#ffffff" : "#b91c1c";
        bEl.style.borderColor = "#dc2626";
      } else if (k === "PROGRESS_REPORT") {
        bEl.style.background = active ? "#ea580c" : "#ffffff";
        bEl.style.color = active ? "#ffffff" : "#c2410c";
        bEl.style.borderColor = "#ea580c";
      } else {
        bEl.style.background = active ? (showReportsHub ? "#6d28d9" : "#1d4ed8") : "#ffffff";
        bEl.style.color = active ? "#ffffff" : (showReportsHub ? "#5b21b6" : "#1e3a8a");
        bEl.style.borderColor = showReportsHub ? "#6d28d9" : "#1d4ed8";
      }
    }
    if (pEl) pEl.style.display = active ? "block" : "none";
  });

  if (_activeMarkEntrySubView === "STU_MARKS") {
    if (is12Active) renderSchool12thStuMarksPane(calc);
    else renderSchoolMidTermStuMarksPane(calc);
  } else if (_activeMarkEntrySubView === "FORM1_1") {
    renderSchoolMidTermForm1_1Pane(calc);
  } else if (_activeMarkEntrySubView === "FORM1_2") {
    renderSchoolMidTermForm1_2Pane(calc);
  } else if (_activeMarkEntrySubView === "REVIEW_REPORT") {
    renderSchoolReviewReportPane(calc);
  } else if (_activeMarkEntrySubView === "CLASS_MARK_REG") {
    if (typeof window.renderInlineClassMarkRegisterPane === "function") {
      window.renderInlineClassMarkRegisterPane(calc);
    }
  } else if (_activeMarkEntrySubView === "FAILED_LIST") {
    if (typeof window.renderSchoolFailedStudentsReportPane === "function") {
      window.renderSchoolFailedStudentsReportPane(calc);
    }
  } else if (_activeMarkEntrySubView === "PROGRESS_REPORT") {
    renderSchoolProgressReportPane(calc);
  }
}

// ============================================================================
// SUB-PANE 1: SECTION & SUBJECT TEACHER MAPPING
// ============================================================================
function renderSchoolMidTermSecTeachersPane(calc) {
  const pane = document.getElementById("mtSubPaneSecTeachers");
  if (!pane) return;
  const uNo = calc.uNo;
  const rec = calc.rec;
  const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
  const activeSecId = _raSelectedSecId || (rec.sections[0] && rec.sections[0].secId) || "A";
  const targetSecs = (rec.sections || []).filter(s => s.secId === activeSecId);
  const secsToRender = targetSecs.length > 0 ? targetSecs : (rec.sections || []).slice(0, 1);

  const secCardsHtml = secsToRender.map((sec) => {
    const rowsHtml = MIDTERM_CORE_SUBJECTS.map((sub, sIdx) => {
      const tCur = (sec.teachers && sec.teachers[sub.key]) ? sec.teachers[sub.key] : {};
      const optsHtml = `<option value="">-- பாட ஆசிரியரைத் தேர்ந்தெடுக்கவும் --</option>` +
        teachers.map(st => {
          const sid = String(st.staffId || st.id || "");
          const sel = (sid && sid === String(tCur.staffId || "")) ? "selected" : "";
          const nameDisp = `${st.prefix ? st.prefix + " " : ""}${st.nameTa || st.name} (${st.name}) — ${st.desig} (EMIS: ${sid})`;
          return `<option value="${escapeHtmlAttr(sid)}" ${sel}>${escapeHtmlAttr(nameDisp)}</option>`;
        }).join("");

      return `
        <tr>
          <td style="font-weight:900; color:#0f294a; background:#f8fafc; width:155px;">
            <div>${sIdx + 1}. ${sub.labelTa}</div>
          </td>
          <td style="min-width:250px;">
            ${(sub.key === "SCIENCE" || sub.key === "SOCIAL") ? (() => {
              const isSci = sub.key === "SCIENCE";
              const coCur = (tCur && tCur.coTeacher && typeof tCur.coTeacher === "object") ? tCur.coTeacher : {};
              const coOptsHtml = `<option value="">-- இரண்டாவது ஆசிரியர் இல்லை (ஒருவர் மட்டும்) --</option>` +
                teachers.map(st => {
                  const sid = String(st.staffId || st.id || "");
                  const sel = (sid && sid === String(coCur.staffId || "")) ? "selected" : "";
                  const nameDisp = `${st.prefix ? st.prefix + " " : ""}${st.nameTa || st.name} (${st.name}) — ${st.desig} (EMIS: ${sid})`;
                  return `<option value="${escapeHtmlAttr(sid)}" ${sel}>${escapeHtmlAttr(nameDisp)}</option>`;
                }).join("");
              const lbl1 = isSci
                ? "⚗️ ஆசிரியர் 1 — Physical Science (இயற்பியல் / ஒற்றை அறிவியல் ஆசிரியர்):"
                : "🏛️ ஆசிரியர் 1 — வரலாறு / குடிமையியல் (அல்லது ஒற்றை சமூக அறிவியல் ஆசிரியர்):";
              const lbl2 = isSci
                ? "🧬 ஆசிரியர் 2 (விருப்பத்தேர்வு) — Biological Science (இரு ஆசிரியர்கள் கற்பித்தால் மட்டும்):"
                : "🌍 ஆசிரியர் 2 (விருப்பத்தேர்வு) — புவியியல் / பொருளாதாரம் (இரு ஆசிரியர்கள் கற்பித்தால் மட்டும்):";
              const coFn = isSci
                ? `on10thSectionScienceCoTeacherSelect('${escapeHtmlAttr(sec.secId)}', this.value)`
                : `on10thSectionSocialCoTeacherSelect('${escapeHtmlAttr(sec.secId)}', this.value)`;
              return `
                <div style="display:flex; flex-direction:column; gap:5px;">
                  <div>
                    <div style="font-size:0.69rem; font-weight:900; color:#1d4ed8; margin-bottom:2px;">${lbl1}</div>
                    <select class="form-control" style="font-weight:800; font-size:0.80rem; padding:5px 8px; border-color:#93c5fd;" onchange="onMidTermSectionTeacherSelect('${escapeHtmlAttr(sec.secId)}', '${sub.key}', this.value)">
                      ${optsHtml}
                    </select>
                  </div>
                  <div style="padding-top:4px; border-top:1px dashed #cbd5e1;">
                    <div style="font-size:0.69rem; font-weight:900; color:#15803d; margin-bottom:2px;">${lbl2}</div>
                    <select class="form-control" style="font-weight:800; font-size:0.80rem; padding:5px 8px; border-color:#86efac; background:#f0fdf4;" onchange="${coFn}">
                      ${coOptsHtml}
                    </select>
                  </div>
                </div>
              `;
            })() : `
              <select class="form-control" style="font-weight:800; font-size:0.80rem; padding:5px 8px; border-color:#93c5fd;" onchange="onMidTermSectionTeacherSelect('${escapeHtmlAttr(sec.secId)}', '${sub.key}', this.value)">
                ${optsHtml}
              </select>
            `}
          </td>
          <td style="width:92px; padding:5px 6px;"><input type="number" min="0" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="Appear" value="${escapeHtmlAttr(tCur.pubAppear || "")}" oninput="onMidTermSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${sub.key}', 'pubAppear', this.value)"></td>
          <td style="width:92px; padding:5px 6px;"><input type="number" min="0" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="Pass" value="${escapeHtmlAttr(tCur.pubPass || "")}" oninput="onMidTermSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${sub.key}', 'pubPass', this.value)"></td>
          <td style="width:92px; padding:5px 6px;"><input type="number" min="0" max="100" step="0.1" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="Avg" value="${escapeHtmlAttr(tCur.pubAvg || "")}" oninput="onMidTermSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${sub.key}', 'pubAvg', this.value)"></td>
          <td style="width:86px; padding:5px 6px;"><input type="number" min="0" class="form-control" style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-size:1.08rem !important; font-weight:900 !important; color:#0f294a !important; height:38px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:8px; background:#ffffff;" placeholder="100s" value="${escapeHtmlAttr(tCur.pubCentum || "")}" oninput="onMidTermSectionTeacherFieldInput('${escapeHtmlAttr(sec.secId)}', '${sub.key}', 'pubCentum', this.value)"></td>
        </tr>
      `;
    }).join("");

    return `
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:5px solid #0f766e; border-radius:10px; padding:10px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span style="background:#0f766e; color:#fff; font-weight:900; font-size:0.86rem; padding:4px 12px; border-radius:8px;">👨‍🏫 10-ஆம் வகுப்பு — பிரிவு ${escapeHtmlAttr(sec.secId)} : பாட ஆசிரியர்கள் தேர்வு</span>
            <select class="form-control" style="width:auto; padding:3px 8px; font-size:0.80rem; font-weight:900;" onchange="onMidTermSectionMediumChange('${escapeHtmlAttr(sec.secId)}', this.value)">
              <option value="TM" ${sec.medium === "TM" ? "selected" : ""}>தமிழ் வழி (TM)</option>
              <option value="EM" ${sec.medium === "EM" ? "selected" : ""}>ஆங்கில வழி (EM)</option>
            </select>
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="onRaOpenSectionMarkEntry('${escapeHtmlAttr(sec.secId)}')" style="background:linear-gradient(135deg,#1d4ed8,#1e40af); color:#ffffff; border:none; font-weight:900; font-size:0.76rem; padding:5px 12px; border-radius:7px; box-shadow:0 2px 6px rgba(29,78,216,0.25);">
              📝 மதிப்பெண் பதிவு செய் (பிரிவு ${escapeHtmlAttr(sec.secId)}) ➔
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="autoReMapSchoolMidTermTeachers()" style="background:#eff6ff; color:#1d4ed8; border-color:#93c5fd; font-weight:900; font-size:0.74rem;">
              ⚡ Auto-Link Teachers
            </button>
            ${rec.sections.length > 1 ? `<button type="button" class="btn btn-outline btn-sm" onclick="removeMidTermSection('${escapeHtmlAttr(sec.secId)}')" style="color:#dc2626; border-color:#fca5a5; font-size:0.74rem; font-weight:800;">🗑️ Delete Section (பிரிவு நீக்கு)</button>` : ""}
          </div>
        </div>
        ${typeof window.renderClassTeacherAssignmentBarHtml === "function" ? window.renderClassTeacherAssignmentBarHtml("10", sec, teachers) : ""}
        <div class="table-responsive">
          <table class="data-table" style="margin:0; font-size:0.80rem;">
            <thead>
              <tr style="background:#0f294a; color:#fff;">
                <th rowspan="2" style="vertical-align:middle; font-size:0.86rem;">பாடம் (Subject)</th>
                <th rowspan="2" style="vertical-align:middle; font-size:0.86rem;">பாட ஆசிரியர் தேர்வு</th>
                <th colspan="4" style="text-align:center; background:#1e3a8a; color:#fef08a; font-size:0.88rem; font-weight:900; padding:6px 8px; border-bottom:1.5px solid rgba(255,255,255,0.28); border-left:2px solid rgba(255,255,255,0.25);">Last Year ( 2025-26)</th>
              </tr>
              <tr style="background:#172554; color:#ffffff;">
                <th style="text-align:center; width:92px; font-size:0.80rem; padding:5px 4px; border-left:2px solid rgba(255,255,255,0.25);">Pub Appear</th>
                <th style="text-align:center; width:92px; font-size:0.80rem; padding:5px 4px;">Pub Pass</th>
                <th style="text-align:center; width:92px; font-size:0.80rem; padding:5px 4px;">Pub Avg</th>
                <th style="text-align:center; width:86px; font-size:0.80rem; padding:5px 4px;">Centum</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }).join("");

  pane.innerHTML = secCardsHtml;
}

function onMidTermSectionMediumChange(secId, medVal) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (sec) {
    const cleanMed = medVal || "TM";
    const nowIso = new Date().toISOString();
    sec.medium = cleanMed;
    sec.mediumUpdatedAt = nowIso;
    (rec.students || []).forEach(st => { if (st && String(st.section || "") === String(secId)) st.medium = cleanMed; });
    rec.updatedAt = nowIso;
    const cm10 = getSchoolClassMasterStore(uNo);
    if (cm10) cm10.updatedAt = nowIso;
    if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
    if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 10th Sec ${secId} Medium -> ${cleanMed}`, uNo);
    }
    renderSchoolMidTermModule();
    if (typeof showToast === "function") showToast(`✅ 10th பிரிவு ${secId} பயிற்றுமொழி (${cleanMed}) D1-இல் சேமிக்கப்பட்டது!`, "#15803d", true);
  }
}

function onMidTermSectionTeacherSelect(secId, subKey, staffId) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  const nowIso = new Date().toISOString();
  const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
  const match = teachers.find(t => String(t.staffId || t.id || "") === String(staffId));
  const cur = sec.teachers[subKey] || {};
  if (match) {
    sec.teachers[subKey] = Object.assign({}, cur, {
      staffId: String(match.staffId || match.id || ""),
      nameEn: String(match.name || ""),
      nameTa: String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")),
      gender: String(match.gender || "Male"),
      desig: String(match.desig || "BT ASSISTANT"),
      nature: String(match.nature || "Regular"),
      mobile: String(match.mobile || ""),
      appointedSub: String(match.subject || subKey),
      teacherUpdatedAt: nowIso
    });
  } else {
    sec.teachers[subKey] = Object.assign({}, cur, {
      staffId: "",
      nameEn: "",
      nameTa: "",
      desig: "",
      teacherUpdatedAt: nowIso
    });
  }
  rec.updatedAt = nowIso;
  syncSchoolClassMasterFromRecord(uNo, rec);
  const cm10 = getSchoolClassMasterStore(uNo);
  if (cm10) cm10.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] mapped 10th Sec ${secId} ${subKey} teacher`, uNo);
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(`✅ 10-ஆம் வகுப்பு பிரிவு ${secId} (${subKey}) ஆசிரியர் மேப்பிங் Cloud-இல் சேமிக்கப்பட்டது!`, "#16a34a");
  }
}

function on10thSectionScienceCoTeacherSelect(secId, staffId) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  if (!sec.teachers.SCIENCE) sec.teachers.SCIENCE = {};
  const nowIso = new Date().toISOString();
  const cleanId = String(staffId || "").trim();
  if (!cleanId) {
    delete sec.teachers.SCIENCE.coTeacher;
    delete sec.teachers.SCIENCE.scienceBranch;
    sec.teachers.SCIENCE.teacherUpdatedAt = nowIso;
  } else {
    const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
    const match = teachers.find(t => String(t.staffId || t.id || "") === cleanId);
    if (match) {
      sec.teachers.SCIENCE.scienceBranch = "PHYSICAL SCIENCE";
      sec.teachers.SCIENCE.teacherUpdatedAt = nowIso;
      sec.teachers.SCIENCE.coTeacher = {
        staffId: String(match.staffId || match.id || ""),
        nameEn: String(match.name || ""),
        nameTa: String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")),
        gender: String(match.gender || "Male"),
        desig: String(match.desig || "BT ASSISTANT"),
        nature: String(match.nature || "Regular"),
        mobile: String(match.mobile || ""),
        appointedSub: String(match.subject || "BIOLOGICAL SCIENCE"),
        scienceBranch: "BIOLOGICAL SCIENCE",
        teacherUpdatedAt: nowIso
      };
    }
  }
  rec.updatedAt = nowIso;
  syncSchoolClassMasterFromRecord(uNo, rec);
  const cm10 = getSchoolClassMasterStore(uNo);
  if (cm10) cm10.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] mapped 10th Sec ${secId} SCIENCE Biological Science teacher`, uNo);
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(
      cleanId
        ? `✅ 10-ஆம் வகுப்பு பிரிவு ${secId} அறிவியல் (Biological Science) 2-வது ஆசிரியர் சேமிக்கப்பட்டார்!`
        : `✅ 10-ஆம் வகுப்பு பிரிவு ${secId} அறிவியல் 2-வது ஆசிரியர் நீக்கப்பட்டு ஒற்றை ஆசிரியர் நிலைக்கு மாற்றப்பட்டது.`,
      "#16a34a"
    );
  }
}

function on10thSectionSocialCoTeacherSelect(secId, staffId) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  if (!sec.teachers.SOCIAL) sec.teachers.SOCIAL = {};
  const nowIso = new Date().toISOString();
  const cleanId = String(staffId || "").trim();
  if (!cleanId) {
    delete sec.teachers.SOCIAL.coTeacher;
    delete sec.teachers.SOCIAL.socialBranch;
    sec.teachers.SOCIAL.teacherUpdatedAt = nowIso;
  } else {
    const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
    const match = teachers.find(t => String(t.staffId || t.id || "") === cleanId);
    if (match) {
      sec.teachers.SOCIAL.socialBranch = "HISTORY / CIVICS";
      sec.teachers.SOCIAL.teacherUpdatedAt = nowIso;
      sec.teachers.SOCIAL.coTeacher = {
        staffId: String(match.staffId || match.id || ""),
        nameEn: String(match.name || ""),
        nameTa: String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")),
        gender: String(match.gender || "Male"),
        desig: String(match.desig || "BT ASSISTANT"),
        nature: String(match.nature || "Regular"),
        mobile: String(match.mobile || ""),
        appointedSub: String(match.subject || "SOCIAL SCIENCE"),
        socialBranch: "GEOGRAPHY / ECONOMICS",
        teacherUpdatedAt: nowIso
      };
    }
  }
  rec.updatedAt = nowIso;
  syncSchoolClassMasterFromRecord(uNo, rec);
  const cm10 = getSchoolClassMasterStore(uNo);
  if (cm10) cm10.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] mapped 10th Sec ${secId} SOCIAL 2nd teacher`, uNo);
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(
      cleanId
        ? `✅ 10-ஆம் வகுப்பு பிரிவு ${secId} சமூக அறிவியல் (புவியியல் / பொருளாதாரம்) 2-வது ஆசிரியர் சேமிக்கப்பட்டார்!`
        : `✅ 10-ஆம் வகுப்பு பிரிவு ${secId} சமூக அறிவியல் 2-வது ஆசிரியர் நீக்கப்பட்டு ஒற்றை ஆசிரியர் நிலைக்கு மாற்றப்பட்டது.`,
      "#16a34a"
    );
  }
}

function onMidTermSectionTeacherFieldInput(secId, subKey, field, val) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
  if (!sec) return;
  if (!sec.teachers) sec.teachers = {};
  if (!sec.teachers[subKey]) sec.teachers[subKey] = {};
  const nowIso = new Date().toISOString();
  sec.teachers[subKey][field] = val;
  sec.teachers[subKey].teacherUpdatedAt = nowIso;
  rec.updatedAt = nowIso;
  syncSchoolClassMasterFromRecord(uNo, rec);
  const cm10 = getSchoolClassMasterStore(uNo);
  if (cm10) cm10.updatedAt = nowIso;
  saveExamResultAnalysisStore();
  if (typeof scheduleDebouncedPartialEntryCloudSync === "function") {
    scheduleDebouncedPartialEntryCloudSync("examResultAnalysis2026", uNo, 700);
  } else if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated 10th ${subKey} ${field}`, uNo);
  }
}

function addNewMidTermSection() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const letters = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const used = new Set((rec.sections || []).map(s => s.secId));
  const nextId = letters.find(l => !used.has(l)) || ("S" + (rec.sections.length + 1));
  const defaultSecs = autoBuildDefaultSectionsForSchool(uNo);
  const templateTeachers = (defaultSecs[0] && defaultSecs[0].teachers) ? JSON.parse(JSON.stringify(defaultSecs[0].teachers)) : {};
  rec.sections.push({
    secId: nextId,
    secName: "Section " + nextId,
    medium: "TM",
    teachers: templateTeachers
  });
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast(`➕ புதிய பிரிவு (Section ${nextId}) சேர்க்கப்பட்டது!`, "#0f766e", true);
}

function removeMidTermSection(secId) {
  if (!activeSchoolSession) return;
  const rec = getSchoolMidTermRecord(activeSchoolSession.uNo, _activeMidTermTermKey);
  if (!Array.isArray(rec.sections) || rec.sections.length <= 1) return;
  rec.sections = rec.sections.filter(s => s.secId !== secId);
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast(`🗑️ பிரிவு ${secId} நீக்கப்பட்டது.`, "#d97706", true);
}

function autoReMapSchoolMidTermTeachers() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const fresh = autoBuildDefaultSectionsForSchool(uNo);
  rec.sections.forEach((sec, idx) => {
    const sample = fresh[idx] || fresh[0];
    if (sample && sample.teachers) {
      MIDTERM_CORE_SUBJECTS.forEach(sub => {
        const ex = (sec.teachers && sec.teachers[sub.key]) || {};
        sec.teachers[sub.key] = Object.assign({}, sample.teachers[sub.key], {
          pubAppear: ex.pubAppear || "",
          pubPass: ex.pubPass || "",
          pubAvg: ex.pubAvg || "",
          pubCentum: ex.pubCentum || ""
        });
      });
    }
  });
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast("✅ EBS Form-3 தரவிலிருந்து 10-ஆம் வகுப்பு பாட ஆசிரியர்கள் தானாக இணைக்கப்பட்டனர்!", "#16a34a", true);
}

// ============================================================================
// SUB-PANE 2: STUDENT ROLL NO, NAME & 5 SUBJECT MARKS REGISTER
// ============================================================================
let _mtStuFilterSec = "ALL";
let _mtStuFilterRes = "ALL";

function renderSchoolMidTermStuMarksPane(calc) {
  const pane = document.getElementById("mtSubPaneStuMarks");
  if (!pane) return;
  const rec = calc.rec;
  const isSplit = isSplitMarkExamTerm(_activeMidTermTermKey);

  // Ensure valid section filter
  const validSecIds = (rec.sections || []).map(s => s.secId);
  if (_mtStuFilterSec !== "ALL" && validSecIds.length > 0 && !validSecIds.includes(_mtStuFilterSec)) {
    _mtStuFilterSec = validSecIds[0];
  }

  const filteredList = calc.evaluatedStudents.map((st, idx) => ({ st, origIdx: idx })).filter(item => {
    if (_mtStuFilterSec !== "ALL" && item.st.section !== _mtStuFilterSec) return false;
    if (_mtStuFilterRes === "PASS" && item.st.resultType !== "PASS") return false;
    if (_mtStuFilterRes === "FAIL_ALL" && !["FAIL", "FAIL_1S"].includes(item.st.resultType)) return false;
    if (_mtStuFilterRes === "FAIL_1S" && item.st.resultType !== "FAIL_1S") return false;
    return true;
  });

  const markInputFont = "font-family:'Segoe UI',Arial,sans-serif; font-size:1.04rem; font-weight:900; text-align:center; height:36px; border-radius:6px;";

  const rowsHtml = filteredList.length === 0
    ? `<tr><td colspan="13" style="text-align:center; padding:26px; color:#64748b; font-weight:800; font-size:0.92rem;">
        📋 மாணவர்கள் பட்டியல் காலியாக உள்ளது. மேலுள்ள <strong>"🏫 Class Master ➔ 📤 EMIS Student List (.xlsx) பதிவேற்று"</strong> அல்லது <strong>"📋 Excel Copy-Paste"</strong> பொத்தானை அழுத்தி உடனடியாகத் தொடங்கலாம்!
       </td></tr>`
    : filteredList.map(({ st, origIdx }, dispIdx) => {
        const rawStu = rec.students[origIdx] || st;
        normalizeStudentNamesTaEn(rawStu);
        const m = rawStu.marks || {};
        const isRowDisabled = (rawStu.status === "LA" || rawStu.status === "AB" || rawStu.status === "HB");
        const disAttr = isRowDisabled ? "disabled" : "";
        const disStyle = isRowDisabled
          ? "background:#e2e8f0 !important; color:#94a3b8 !important; border-color:#cbd5e1 !important; cursor:not-allowed !important; opacity:0.68;"
          : "";

        const cellStyle = (val) => {
          if (isRowDisabled) return disStyle;
          const v = String(val !== undefined ? val : "").trim().toUpperCase();
          if (v === "AB") return "background:#fef2f2; color:#dc2626; border:1.5px solid #fca5a5;";
          if (v === "EX") return "background:#eff6ff; color:#1d4ed8; border:1.5px solid #93c5fd;";
          const n = Number(v);
          if (v !== "" && !isNaN(n)) {
            if (n < 35) return "background:#fee2e2; color:#991b1b; border:1.5px solid #f87171;";
            if (n === 100) return "background:#dcfce7; color:#166534; border:1.5px solid #4ade80;";
          }
          return "background:#ffffff; color:#0f294a; border:1.5px solid #94a3b8;";
        };

        const fiveSubCellsHtml = MIDTERM_CORE_SUBJECTS.map(sub => {
          const sk = sub.key;
          // In 10th Standard, ONLY SCIENCE has Practical (75 Theory + 25 Practical = 100). Other 4 subjects have NO Internal mark (direct 0-100)!
          if (!isSplit || sk !== "SCIENCE") {
            return `<td style="width:74px; padding:3px 3px; text-align:center; vertical-align:middle; border-left:1px solid #cbd5e1;">
              <input type="text" maxlength="3" ${disAttr} class="form-control" title="${escapeHtmlAttr(sub.labelTa)} (Max 100, Min Pass 35)" style="padding:4px; ${markInputFont} ${cellStyle(m[sk])}" value="${escapeHtmlAttr(isRowDisabled ? "" : (m[sk] !== undefined ? m[sk] : ""))}" placeholder="${isRowDisabled ? rawStu.status : '0-100'}" oninput="onMidTermStudentMarkInput(${origIdx}, '${sk}', this)">
            </td>`;
          }
          const evalPart = ensureStudentSubjectMarkParts(rawStu, "SCIENCE", "10", true);
          const totBadgeBg = isRowDisabled
            ? "background:#e2e8f0; color:#64748b; border:1.5px solid #cbd5e1;"
            : (evalPart.totalStr === "EX"
              ? "background:#dbeafe; color:#1d4ed8; border:1.5px solid #93c5fd;"
              : (evalPart.totalStr === ""
                  ? "background:#f1f5f9; color:#64748b; border:1.5px solid #cbd5e1;"
                  : (evalPart.isFail
                      ? "background:#fee2e2; color:#991b1b; border:1.5px solid #f87171;"
                      : (evalPart.totalStr === "100"
                          ? "background:#dcfce7; color:#166534; border:1.5px solid #4ade80;"
                          : "background:#f0fdf4; color:#0f766e; border:1.5px solid #86efac;"))));
          const totDisp = isRowDisabled
            ? rawStu.status
            : (evalPart.totalStr === "" ? "-" : (evalPart.failReason && (evalPart.failReason.startsWith("Th <") || evalPart.failReason.startsWith("Pr <")) ? `${evalPart.totalStr}!` : evalPart.totalStr));

          const isThFail10 = !isRowDisabled && evalPart.th !== "" && (evalPart.th === "AB" || Number(evalPart.th) < 20);
          const isPrFail10 = !isRowDisabled && evalPart.pr !== "" && (evalPart.pr === "AB" || Number(evalPart.pr) < 15);
          const thBoxStyle10 = isThFail10
            ? "border:1.5px solid #f87171; color:#991b1b; background:#fee2e2;"
            : "border:1.5px solid #86efac; color:#0f294a; background:#ffffff;";
          const prBoxStyle10 = isPrFail10
            ? "border:1.5px solid #f87171; color:#991b1b; background:#fee2e2;"
            : "background:#f0f9ff; border:1.5px solid #7dd3fc; color:#0369a1;";

          return `
            <td style="min-width:136px; padding:3px 3px; background:${isRowDisabled ? '#f8fafc' : '#f0fdf4'}; border-left:2px solid #86efac; vertical-align:middle;">
              <div style="display:grid; grid-template-columns:1fr 1fr 36px; gap:2px; align-items:center;">
                <input type="text" maxlength="3" ${disAttr} class="form-control" title="அறிவியல் கருத்தியல் - Science Theory (Max: 75, தேர்ச்சிக்கு குறைந்தபட்சம்: 20)" style="padding:3px 2px; ${markInputFont} ${thBoxStyle10} ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.th)}" placeholder="${isRowDisabled ? '-' : '75(≥20)'}" oninput="on10thStudentSplitMarkInput(${origIdx}, 'SCIENCE', 'th', this)">
                <input type="text" maxlength="2" ${disAttr} class="form-control" title="அறிவியல் செய்முறை - Science Practical (Max: 25, தேர்ச்சிக்கு குறைந்தபட்சம்: 15)" style="padding:3px 2px; ${markInputFont} ${prBoxStyle10} ${disStyle}" value="${escapeHtmlAttr(isRowDisabled ? "" : evalPart.pr)}" placeholder="${isRowDisabled ? '-' : '25(≥15)'}" oninput="on10thStudentSplitMarkInput(${origIdx}, 'SCIENCE', 'pr', this)">
                <div id="mt10SubTot_${origIdx}_SCIENCE" title="அறிவியல் மொத்தம் (கருத்தியல் ≥20/75 + செய்முறை ≥15/25 = மொத்தம் ≥35/100)" style="height:36px; display:flex; align-items:center; justify-content:center; border-radius:6px; font-family:'Segoe UI',Arial,sans-serif; font-size:1.02rem; font-weight:900; ${totBadgeBg}">${escapeHtmlAttr(totDisp)}</div>
              </div>
            </td>
          `;
        }).join("");

        const dobStr = rawStu.dob ? formatDateDisplayDMY(rawStu.dob) : "";
        const commShort = formatShortCommunityCode(rawStu.community);
        const secOpts10 = (rec.sections && rec.sections.length > 0 ? rec.sections.map(s => s.secId) : ["A", "B", "C", "D"]);
        if (rawStu.section && !secOpts10.includes(rawStu.section)) secOpts10.push(rawStu.section);
        const secSelectOptsHtml = secOpts10.map(sid => `<option value="${escapeHtmlAttr(sid)}" ${rawStu.section === sid ? "selected" : ""}>${escapeHtmlAttr(sid)}</option>`).join("");

        return `
          <tr id="mtStuRow_${origIdx}" data-stu-key="${escapeHtmlAttr(_studentMergeKeyV948(rawStu, origIdx))}" style="${isRowDisabled ? 'background:#f8fafc;' : ''}">
            <td style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:0.92rem; color:#334155; width:34px; min-width:34px; max-width:38px; padding:4px 2px;">${dispIdx + 1}</td>
            <td style="width:104px; min-width:96px; max-width:118px; padding:4px 4px;">
              <input type="text" class="form-control" style="padding:4px 4px; height:34px; font-size:0.92rem; font-weight:900; font-family:'Segoe UI',Arial,sans-serif; text-align:center; color:#0f294a; border:1.5px solid #cbd5e1;" value="${escapeHtmlAttr(rawStu.rollNo || "")}" placeholder="Roll/Reg.No" title="Roll / Register Number (திருத்தலாம் / Editable)" oninput="onMidTermStudentCellInput(${origIdx}, 'rollNo', this.value)">
            </td>
            <td style="width:102px; min-width:96px; text-align:center; padding:4px 4px; font-family:'Segoe UI',Arial,sans-serif; font-size:0.78rem; font-weight:800;">
              ${/^\d{10,18}$/.test(String(rawStu.emisId || "").trim())
                ? `<button type="button" onclick="window.editSingleStudentEmisV1069(${origIdx})" title="EMIS எண்ணைத் திருத்த கிளிக் செய்க" style="cursor:pointer; display:inline-block; background:#f0fdfa; color:#0f766e; border:1px solid #99f6e4; border-radius:5px; padding:2px 5px; letter-spacing:0.3px; font-family:inherit; font-size:0.76rem; font-weight:800;">${escapeHtmlAttr(String(rawStu.emisId).trim())}</button>`
                : `<button type="button" onclick="window.editSingleStudentEmisV1069(${origIdx})" title="விடுபட்ட EMIS எண்ணை உள்ளிட கிளிக் செய்க" style="cursor:pointer; display:inline-block; background:#fef2f2; color:#dc2626; border:1.5px dashed #ef4444; border-radius:5px; padding:2px 6px; font-size:0.72rem; font-weight:900; font-family:inherit;">✏️ Add EMIS</button>`}
            </td>
            <td style="min-width:215px; max-width:255px; padding:4px 7px;">
              <!-- Line 1: Tamil Name + Gender (பாலினம்) -->
              <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; margin-bottom:2px;">
                <input type="text" class="form-control" style="padding:1px 5px; height:23px; font-size:0.88rem; font-weight:900; color:#0f294a; border:1px solid transparent; background:transparent; flex:1; min-width:0;" value="${escapeHtmlAttr(rawStu.nameTa || "")}" placeholder="பெயர் (தமிழில்)" onfocus="this.style.borderColor='#93c5fd';this.style.background='#fff';" onblur="this.style.borderColor='transparent';this.style.background='transparent';" oninput="onMidTermStudentCellInput(${origIdx}, 'nameTa', this.value)">
                <select class="form-control" title="பாலினம் (Gender: ஆண் / பெண்)" style="width:68px; min-width:68px; height:22px; padding:0px 3px; font-size:0.72rem; font-weight:900; text-align:center; color:${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? '#be185d' : '#1d4ed8'}; background:${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? '#fdf2f8' : '#eff6ff'}; border:1px solid ${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? '#f9a8d4' : '#93c5fd'}; border-radius:5px;" onchange="onMidTermStudentCellInput(${origIdx}, 'gender', this.value, true)">
                  <option value="Male" ${(!rawStu.gender || rawStu.gender === 'Male' || rawStu.gender === 'M') ? 'selected' : ''}>ஆண் (M)</option>
                  <option value="Female" ${(rawStu.gender === 'Female' || rawStu.gender === 'F') ? 'selected' : ''}>பெண் (F)</option>
                </select>
              </div>
              <!-- Line 2: English Name + Short DOB (பிறந்த தேதி) -->
              <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
                <input type="text" class="form-control" style="padding:1px 5px; height:21px; font-size:0.77rem; font-weight:800; color:#1d4ed8; text-transform:uppercase; border:1px solid transparent; background:transparent; flex:1; min-width:0;" value="${escapeHtmlAttr(rawStu.nameEn || "")}" placeholder="NAME (ENGLISH)" onfocus="this.style.borderColor='#93c5fd';this.style.background='#fff';" onblur="this.style.borderColor='transparent';this.style.background='transparent';" oninput="onMidTermStudentCellInput(${origIdx}, 'nameEn', this.value)">
                <input type="text" class="form-control" title="பிறந்த தேதி (DOB: DD-MM-YYYY)" style="width:76px; min-width:76px; height:20px; padding:1px 3px; font-family:'Segoe UI',Arial,sans-serif; font-size:0.71rem; font-weight:800; text-align:center; color:#334155; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px;" value="${escapeHtmlAttr(dobStr)}" placeholder="DD-MM-YYYY" oninput="onMidTermStudentCellInput(${origIdx}, 'dob', this.value)">
                <select class="form-control" title="மாணவர் பயிற்றுமொழி (Medium: TM / EM)" style="width:48px; min-width:46px; height:20px; padding:0px 2px; font-size:0.69rem; font-weight:900; color:${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? '#1d4ed8' : '#15803d'}; background:${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? '#eff6ff' : '#f0fdf4'}; border:1px solid ${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? '#93c5fd' : '#86efac'}; border-radius:4px; cursor:pointer;" onchange="onMidTermStudentCellInput(${origIdx}, 'medium', this.value, true)">
                  <option value="TM" ${String(rawStu.medium || 'TM').toUpperCase() !== 'EM' ? 'selected' : ''}>TM</option>
                  <option value="EM" ${String(rawStu.medium || 'TM').toUpperCase() === 'EM' ? 'selected' : ''}>EM</option>
                </select>
              </div>
            </td>
            <td style="width:58px; min-width:54px; max-width:62px; padding:4px 4px; text-align:center; vertical-align:middle;">
              <select class="form-control" style="padding:3px 2px; height:34px; font-size:0.84rem; font-weight:900; text-align:center; color:#0f766e; background:#f0fdfa; border:1.5px solid #5eead4; border-radius:6px;" title="பிரிவை மாற்ற (உதா: A ➔ B) இங்கே தேர்வு செய்க" onchange="window.moveMidTermStudentToSection(${origIdx}, this.value)">
                ${secSelectOptsHtml}
              </select>
            </td>
            <td style="width:112px; min-width:106px; padding:4px 5px; vertical-align:middle;">
              <select class="form-control" style="padding:3px 3px; height:30px; font-size:0.75rem; font-weight:900; border-color:${isRowDisabled ? '#f87171' : '#cbd5e1'}; background:${isRowDisabled ? '#fef2f2' : '#ffffff'}; color:${isRowDisabled ? '#b91c1c' : '#0f294a'};" onchange="onMidTermStudentCellInput(${origIdx}, 'status', this.value, true)">
                <option value="PRESENT" ${(!rawStu.status || rawStu.status === "PRESENT") ? "selected" : ""}>✅ Present</option>
                <option value="LA" ${rawStu.status === "LA" ? "selected" : ""}>🚫 Long Absent (LA)</option>
                <option value="AB" ${rawStu.status === "AB" ? "selected" : ""}>❌ 5-Sub Absent</option>
                <option value="HB" ${rawStu.status === "HB" ? "selected" : ""}>🏠 Home Based (HB)</option>
              </select>

            </td>
            ${fiveSubCellsHtml}
            <td style="text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; font-size:1.10rem; color:#0f294a; width:64px; vertical-align:middle;" id="mtStuTot_${origIdx}">${st.total500}</td>
            <td style="font-size:0.80rem; font-weight:900; width:135px; vertical-align:middle;" id="mtStuRes_${origIdx}">${st.resultBadge}</td>
            <td style="text-align:center; width:34px; vertical-align:middle;">
              <button type="button" onclick="deleteMidTermStudentRow(${origIdx})" title="மாணவர் வரிசையை நீக்கு" style="border:none; background:transparent; color:#dc2626; cursor:pointer; font-size:0.90rem; font-weight:900;">🗑️</button>
            </td>
          </tr>
        `;
      }).join("");

  const secOptsMenu10Html = (rec.sections || []).map(s => {
      const cnt = (rec.students || []).filter(st => st.section === s.secId).length;
      return `<option value="${escapeHtmlAttr(s.secId)}" ${_mtStuFilterSec === s.secId ? "selected" : ""}>பிரிவு ${escapeHtmlAttr(s.secId)} (${cnt})</option>`;
    }).join("") +
    `<option value="ALL" ${_mtStuFilterSec === 'ALL' ? "selected" : ""}>அனைத்துப் பிரிவுகளும் (${calc.evaluatedStudents.length})</option>`;

  const subHeaderRowHtml = MIDTERM_CORE_SUBJECTS.map(sub => {
    const isSci = (sub.key === "SCIENCE");
    const bg = isSci ? "#0f766e" : "#1e3a8a";
    if (!isSplit || !isSci) {
      return `<th style="text-align:center; background:${bg}; width:74px; min-width:68px; border-left:1px solid rgba(255,255,255,0.22);">
        <div style="font-size:0.75rem; font-weight:900; color:#ffffff; white-space:nowrap;">${sub.labelTa}</div>
        <div style="font-size:0.62rem; color:#fde047; font-weight:800;">(100)</div>
      </th>`;
    }
    return `<th style="text-align:center; background:${bg}; min-width:136px; border-left:1.5px solid rgba(255,255,255,0.25);">
      <div style="font-size:0.75rem; font-weight:900; color:#ffffff; margin-bottom:2px; white-space:nowrap;">${sub.labelTa}</div>
      <div style="display:grid; grid-template-columns:1fr 1fr 36px; gap:2px; background:rgba(0,0,0,0.26); padding:1px 2px; border-radius:4px; font-size:0.62rem; font-weight:900; color:#fde047;">
        <span title="கருத்தியல் 75-க்கு 20 பெற வேண்டும்">Th75</span>
        <span style="color:#7dd3fc;" title="செய்முறை 25-க்கு 15 பெற வேண்டும்">Pr25</span>
        <span style="color:#86efac;">Tot</span>
      </div>
    </th>`;
  }).join("");

  pane.innerHTML = `
    <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 10px;">
      <div class="mt-subbar-v1009">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:nowrap;">
          <span style="font-size:0.78rem; font-weight:900; color:#0f766e; white-space:nowrap;">🏫 பிரிவு:</span>
          <select class="form-control mt-sec-select-v1009" style="border:1.5px solid #0f766e; background:#f0fdfa; color:#0f294a;" onchange="_mtStuFilterSec=this.value; renderSchoolMidTermModule();">
            ${secOptsMenu10Html}
          </select>
          <span style="font-size:0.72rem; font-weight:800; color:#475569; background:#f1f5f9; border:1px solid #cbd5e1; padding:3px 8px; border-radius:999px; white-space:nowrap;">${filteredList.length} மாணவர்கள்</span>
        </div>
        <div style="display:flex; gap:5px; align-items:center; flex-wrap:nowrap;">
          ${isSplit ? `<button type="button" class="btn btn-primary btn-sm" onclick="autoFillFullInternalPracticalMarksForSchool()" style="background:#0f766e; border-color:#0f766e; font-weight:900; font-size:0.74rem; padding:4px 9px; white-space:nowrap;" title="அனைத்து மாணவர்களுக்கும் அறிவியல் செய்முறை (25) நிரப்பு">⚡ Sci Pr(25)</button>` : ""}
          <div class="mt-dd-wrap-v1009">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.toggleMtDropdownMenuV1009(this, event)" style="background:#ecfdf5; color:#047857; border:1.5px solid #10b981; font-weight:900; font-size:0.74rem; padding:4px 9px; white-space:nowrap;">
              📥 Excel Tools ▾
            </button>
            <div class="mt-dd-menu-v1009" onclick="window.closeAllMtDropdownMenusV1009()">
              <button type="button" class="btn btn-outline btn-sm" onclick="window.downloadMarkEntryExcelTemplateV988()" style="background:#ecfdf5; color:#047857; border-color:#10b981; font-weight:900;">
                📥 Mark Excel Template
              </button>
              <button type="button" class="btn btn-primary btn-sm" onclick="window.triggerMarkEntryExcelUploadV988()" style="background:#0f766e; border-color:#0f766e; font-weight:900;">
                📤 Mark Excel பதிவேற்று
              </button>
              <button type="button" class="btn btn-outline btn-sm" onclick="openMidTermBulkPasteModal()" style="background:#eff6ff; color:#1d4ed8; border-color:#93c5fd; font-weight:900;">
                📋 Excel Copy-Paste
              </button>
            </div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="addMidTermStudentRows(1)" style="font-weight:800; font-size:0.74rem; padding:4px 8px; white-space:nowrap;">
            ➕ Add Student
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="openMarkResetConfirmModal()" style="background:#fef2f2; color:#dc2626; border:1.5px solid #fca5a5; font-weight:900; font-size:0.74rem; padding:4px 8px; white-space:nowrap;">
            🔄 Reset
          </button>
          <button type="button" class="btn btn-success btn-sm" onclick="saveSchoolMidTermData(true, false)" style="background:#16a34a; border-color:#15803d; color:#fff; font-weight:900; font-size:0.75rem; padding:4px 10px; white-space:nowrap;">
            💾 Save
          </button>
          ${!window.activeClassTeacherSession ? `
          <button type="button" class="btn btn-primary btn-sm" onclick="confirmAndFinalSubmitSchoolResultAnalysis()" style="background:${rec.isSubmitted ? 'linear-gradient(135deg,#15803d,#0f766e)' : 'linear-gradient(135deg,#0f766e,#1d4ed8)'}; border:none; color:#ffffff; font-weight:900; font-size:0.75rem; padding:4px 10px; white-space:nowrap;">
            ${rec.isSubmitted ? '✅ Final Submitted' : '✅ Final Submit'}
          </button>` : ""}
          ${(!window.activeClassTeacherSession && rec.isSubmitted) ? `
          <button type="button" class="btn btn-sm" onclick="if(typeof window.requestSchoolMidTermUnlockV986==='function') window.requestSchoolMidTermUnlockV986();" style="background:${rec.unlockRequested ? '#fef3c7' : '#fff7ed'}; color:${rec.unlockRequested ? '#92400e' : '#c2410c'}; border:1.5px solid ${rec.unlockRequested ? '#f59e0b' : '#ea580c'}; font-weight:900; font-size:0.72rem; padding:4px 8px; border-radius:7px; white-space:nowrap;">
            ${rec.unlockRequested ? '⏳ Unlock கோரிக்கை' : '🔓 Unlock'}
          </button>` : ""}
        </div>
      </div>
      <div class="table-responsive mt-mark-scroll-v1009">
        <table class="data-table mt-mark-grid-table">
          <thead>
            <tr style="background:#0f294a; color:#fff;">
              <th style="text-align:center; background:#0f294a; width:30px; min-width:30px;">வ.எண்</th>
              <th style="text-align:center; background:#0f294a; width:74px; min-width:68px;">Roll No</th>
              <th style="text-align:center; background:#0f294a; width:96px; min-width:92px;">EMIS ID</th>
              <th style="background:#115e59; min-width:190px; max-width:225px; text-align:left;">மாணவர் பெயர் • பாலினம்</th>
              <th style="text-align:center; background:#4c1d95; width:46px; min-width:44px;">பிரிவு</th>
              <th style="text-align:center; background:#0f294a; width:86px; min-width:82px;">வருகை</th>
              ${subHeaderRowHtml}
              <th style="text-align:center; background:#0f766e; width:52px; min-width:48px;">மொத்தம்</th>
              <th style="background:#0f766e; min-width:96px;">முடிவு</th>
              <th style="text-align:center; background:#0f294a; width:28px; min-width:26px;">🗑</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;
}

function on10thStudentSplitMarkInput(idx, subKey, partKey, inpEl) {
  if (!activeSchoolSession || !inpEl) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");
  const liveIdx = resolveStudentIndexByInputV1043(rec.students, idx, inpEl);
  const stu = liveIdx >= 0 ? rec.students[liveIdx] : null;
  if (!stu) return;
  if (!stu.markParts) stu.markParts = {};
  if (!stu.markParts[subKey]) stu.markParts[subKey] = { th: "", pr: "", in: "" };

  const rule = getSubjectSplitRule("10", subKey);
  let val = String(inpEl.value || "").trim().toUpperCase();
  if (val !== "" && val !== "AB" && val !== "A" && val !== "EX" && val !== "E") {
    let n = Number(val);
    if (!isNaN(n)) {
      const hasIn = String(stu.markParts[subKey].in || "").trim() !== "";
      const maxAllowed = partKey === "th" ? (subKey === "SCIENCE" ? 75 : (hasIn ? 90 : 100)) : (partKey === "pr" ? rule.maxPr : rule.maxInt);
      n = Math.max(0, Math.min(maxAllowed, Math.round(n)));
      val = String(n);
      if (inpEl.value !== val) inpEl.value = val;
    }
  }
  stu.markParts[subKey][partKey] = val;
  if (subKey === "SCIENCE") {
    const minReq = (partKey === "th") ? 20 : 15;
    const isPartFail = val !== "" && (val === "AB" || (!isNaN(Number(val)) && Number(val) < minReq));
    if (isPartFail) {
      inpEl.style.background = "#fee2e2";
      inpEl.style.color = "#991b1b";
      inpEl.style.borderColor = "#f87171";
    } else if (partKey === "th") {
      inpEl.style.background = "#ffffff";
      inpEl.style.color = "#0f294a";
      inpEl.style.borderColor = "#86efac";
    } else {
      inpEl.style.background = "#f0f9ff";
      inpEl.style.color = "#0369a1";
      inpEl.style.borderColor = "#7dd3fc";
    }
  }

  const evalPart = ensureStudentSubjectMarkParts(stu, subKey, "10", true);
  if (typeof window.recordPortalRaFieldDeltaV1211 === "function") {
    const _tot10 = (stu.marks && stu.marks[subKey] != null) ? String(stu.marks[subKey]) : "";
    window.recordPortalRaFieldDeltaV1211(uNo, _activeMidTermTermKey, stu, liveIdx, {
      markParts: { [subKey]: { [partKey]: val } },
      marks: { [subKey]: _tot10 }
    });
  }
  saveExamResultAnalysisStore(true);

  const subTotEl = document.getElementById(`mt10SubTot_${idx}_${subKey}`);
  if (subTotEl) {
    const totDisp = evalPart.totalStr === "" ? "-" : (evalPart.failReason && (evalPart.failReason.startsWith("Th <") || evalPart.failReason.startsWith("Pr <")) ? `${evalPart.totalStr}!` : evalPart.totalStr);
    subTotEl.textContent = totDisp;
    if (evalPart.totalStr === "EX") {
      subTotEl.style.background = "#dbeafe"; subTotEl.style.color = "#1d4ed8"; subTotEl.style.borderColor = "#93c5fd";
    } else if (evalPart.totalStr === "") {
      subTotEl.style.background = "#f1f5f9"; subTotEl.style.color = "#64748b"; subTotEl.style.borderColor = "#cbd5e1";
    } else if (evalPart.isFail) {
      subTotEl.style.background = "#fee2e2"; subTotEl.style.color = "#991b1b"; subTotEl.style.borderColor = "#f87171";
    } else if (evalPart.totalStr === "100") {
      subTotEl.style.background = "#dcfce7"; subTotEl.style.color = "#166534"; subTotEl.style.borderColor = "#4ade80";
    } else {
      subTotEl.style.background = "#f0fdf4"; subTotEl.style.color = "#0f766e"; subTotEl.style.borderColor = "#86efac";
    }
  }

  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, "10");
  renderSchoolMidTermLiveKpiStrip(calc);
  const evStu = calc.evaluatedStudents[idx];
  if (evStu) {
    const totEl = document.getElementById("mtStuTot_" + idx);
    const resEl = document.getElementById("mtStuRes_" + idx);
    if (totEl) totEl.textContent = evStu.total500;
    if (resEl) resEl.innerHTML = evStu.resultBadge;
  }
}

function onMidTermStudentCellInput(idx, field, val, rerenderAll) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const is12Cell = String(_activeResultAnalysisStd || "10") === "12";
  const rec = is12Cell
    ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
    : getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");
  const st = (rec && Array.isArray(rec.students)) ? rec.students[idx] : null;
  if (!st) return;
  st[field] = val;
  if (field === "status" && typeof window.recordPortalRaFieldDeltaV1211 === "function") {
    const _tkSt = is12Cell ? get12thTermStoreKey(_activeMidTermTermKey) : _activeMidTermTermKey;
    window.recordPortalRaFieldDeltaV1211(uNo, _tkSt, st, idx, { status: val });
  }
  if (field === "gender") {
    // v11.15: Propagate edited Male/Female gender to Class Master & all sibling exam terms for this school/std!
    try {
      const store = getExamResultAnalysisStore();
      const stdKey = String(_activeResultAnalysisStd || "10");
      const cmKey = stdKey === "12" ? "_classMaster12ByUNo" : "_classMasterByUNo";
      const cleanG = (val === "Female" || val === "F") ? "Female" : "Male";
      st.gender = cleanG;
      const targetEmis = String(st.emisId || "").trim();
      const targetName = String(st.nameEn || st.nameTa || st.name || "").trim().toUpperCase();
      const syncGenderList = (arr) => {
        if (!Array.isArray(arr)) return;
        let matched = false;
        if (targetEmis) {
          arr.forEach(s2 => {
            if (s2 && String(s2.emisId || "").trim() === targetEmis) { s2.gender = cleanG; matched = true; }
          });
        }
        if (!matched && arr[idx]) {
          const sIdx = arr[idx];
          const nIdx = String(sIdx.nameEn || sIdx.nameTa || sIdx.name || "").trim().toUpperCase();
          if (!targetName || nIdx === targetName) { sIdx.gender = cleanG; matched = true; }
        }
        if (!matched && targetName) {
          arr.forEach(s2 => {
            if (s2 && String(s2.nameEn || s2.nameTa || s2.name || "").trim().toUpperCase() === targetName) s2.gender = cleanG;
          });
        }
      };
      if (store[cmKey] && store[cmKey][uNo] && Array.isArray(store[cmKey][uNo].roster)) {
        syncGenderList(store[cmKey][uNo].roster);
        store[cmKey][uNo].updatedAt = new Date().toISOString();
      }
      Object.keys(store).forEach(tk => {
        if (tk.startsWith("_")) return;
        const is12Tk = tk.endsWith("__STD12") || tk.startsWith("12_") || tk.startsWith("12TH_");
        if ((stdKey === "12" && !is12Tk) || (stdKey !== "12" && is12Tk)) return;
        const tRec = store[tk] && store[tk][uNo];
        if (tRec && Array.isArray(tRec.students)) {
          syncGenderList(tRec.students);
          tRec.updatedAt = new Date().toISOString();
        }
      });
    } catch (_gErr) {}
  }
  if (field === "rollNo" || field === "grNo" || field === "medium") {
    // v11.15: Propagate edited Roll/Register Number & GR Number to Class Master & all exam terms for this school/std!
    try {
      const store = getExamResultAnalysisStore();
      const stdKey = String(_activeResultAnalysisStd || "10");
      const cmKey = stdKey === "12" ? "_classMaster12ByUNo" : "_classMasterByUNo";
      const cleanVal = String(val || "").trim();
      const targetEmis = String(st.emisId || "").trim();
      const targetName = String(st.nameEn || st.nameTa || st.name || "").trim().toUpperCase();
      const syncList = (arr) => {
        if (!Array.isArray(arr)) return;
        let matched = false;
        if (targetEmis) {
          arr.forEach(s2 => {
            if (s2 && String(s2.emisId || "").trim() === targetEmis) { s2[field] = cleanVal; matched = true; }
          });
        }
        if (!matched && arr[idx]) {
          const sIdx = arr[idx];
          const sIdxName = String(sIdx.nameEn || sIdx.nameTa || sIdx.name || "").trim().toUpperCase();
          if (!targetName || sIdxName === targetName) sIdx[field] = cleanVal;
        }
      };
      if (store && store[cmKey] && store[cmKey][uNo]) {
        if (Array.isArray(store[cmKey][uNo].roster)) syncList(store[cmKey][uNo].roster);
        if (Array.isArray(store[cmKey][uNo].students)) syncList(store[cmKey][uNo].students);
        store[cmKey][uNo].updatedAt = new Date().toISOString();
      }
      rec.updatedAt = new Date().toISOString();
      if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) {
        window._dirtyRaSectionsByUNo[uNo].clear();
      }
      if (store && typeof store === "object") {
        Object.keys(store).forEach(tk => {
          if (tk.startsWith("_")) return;
          const tRec = store[tk] && store[tk][uNo];
          if (tRec && Array.isArray(tRec.students)) syncList(tRec.students);
        });
      }
    } catch (rollSyncErr) {}
  } else if (field === "nameTa" || field === "nameEn") {
    const ta = String(st.nameTa || "").trim();
    const en = String(st.nameEn || "").trim();
    st.name = (ta && en) ? `${ta} (${en})` : (ta || en || "");
  } else if (field === "name") {
    normalizeStudentNamesTaEn(st);
  }
  saveExamResultAnalysisStore();
  if (rerenderAll) {
    renderSchoolMidTermModule();
  }
}

function onMidTermStudentMarkInput(idx, subKey, inpEl) {
  if (!activeSchoolSession || !inpEl) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const liveIdx = resolveStudentIndexByInputV1043(rec.students, idx, inpEl);
  if (liveIdx < 0 || !rec.students[liveIdx]) return;
  if (!rec.students[liveIdx].marks) rec.students[liveIdx].marks = {};
  const val = String(inpEl.value || "").trim().toUpperCase();
  rec.students[liveIdx].marks[subKey] = val;
  const _d10 = { marks: { [subKey]: val } };
  if (subKey !== "SCIENCE" && rec.students[liveIdx].markParts && rec.students[liveIdx].markParts[subKey]) {
    rec.students[liveIdx].markParts[subKey] = { th: val, pr: "", in: "" };
    _d10.markParts = { [subKey]: { th: val, pr: "", in: "" } };
  }
  if (typeof window.recordPortalRaFieldDeltaV1211 === "function") {
    window.recordPortalRaFieldDeltaV1211(uNo, _activeMidTermTermKey, rec.students[liveIdx], liveIdx, _d10);
  }
  saveExamResultAnalysisStore(true);

  // Live update this row's Total & Result badge + Top KPI strip without losing input focus!
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey);
  renderSchoolMidTermLiveKpiStrip(calc);
  const evStu = calc.evaluatedStudents[idx];
  if (evStu) {
    const totEl = document.getElementById("mtStuTot_" + idx);
    const resEl = document.getElementById("mtStuRes_" + idx);
    if (totEl) totEl.textContent = evStu.total500;
    if (resEl) resEl.innerHTML = evStu.resultBadge;
  }
  const num = Number(val);
  if (val === "AB") {
    inpEl.style.background = "#fef2f2"; inpEl.style.color = "#dc2626";
  } else if (val === "EX") {
    inpEl.style.background = "#eff6ff"; inpEl.style.color = "#1d4ed8";
  } else if (val !== "" && !isNaN(num) && num < 35) {
    inpEl.style.background = "#fee2e2"; inpEl.style.color = "#991b1b"; inpEl.style.fontWeight = "900";
  } else if (val !== "" && !isNaN(num) && num === 100) {
    inpEl.style.background = "#dcfce7"; inpEl.style.color = "#166534"; inpEl.style.fontWeight = "900";
  } else {
    inpEl.style.background = "#fff"; inpEl.style.color = "#0f294a";
  }
}

function addMidTermStudentRows(count) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const startNum = rec.students.length + 1;
  const defSec = (rec.sections && rec.sections[0]) ? rec.sections[0].secId : "A";
  for (let i = 0; i < count; i++) {
    const n = startNum + i;
    rec.students.push({
      id: "STU_" + Date.now() + "_" + n,
      rollNo: String(1000 + n),
      name: "",
      nameTa: "",
      nameEn: "",
      gender: "Male",
      section: defSec,
      status: "PRESENT",
      marks: { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" }
    });
  }
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
}

function deleteMidTermStudentRow(idx) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const is12 = (String(_activeResultAnalysisStd || "10") === "12");
  const rec = is12
    ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
    : getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");
  if (!rec || !Array.isArray(rec.students) || idx < 0 || idx >= rec.students.length) return;
  const stu = rec.students[idx];
  const termMeta = (typeof EXAM_RESULT_TERMS_META === "object" && EXAM_RESULT_TERMS_META[_activeMidTermTermKey])
    ? EXAM_RESULT_TERMS_META[_activeMidTermTermKey]
    : { shortName: _activeMidTermTermKey };
  const esc = (v) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(v) : String(v || "");
  const stuName = stu.nameTa || stu.nameEn || stu.name || "(பெயர் இல்லை)";
  const stuEmis = String(stu.emisId || "-").trim();
  const stuRoll = String(stu.rollNo || "-").trim();
  const stuSec = String(stu.section || "A").trim();

  let ov = document.getElementById("ceosvgDeleteStuConfirmModalV1061");
  if (ov) ov.remove();
  ov = document.createElement("div");
  ov.id = "ceosvgDeleteStuConfirmModalV1061";
  ov.style.cssText = "position:fixed;inset:0;z-index:100040;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:16px;";
  ov.innerHTML = `
    <div style="background:#fff;border-radius:12px;max-width:520px;width:100%;padding:20px 22px;box-shadow:0 24px 50px rgba(0,0,0,0.32);border-top:5px solid #dc2626;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="font-size:1.02rem;font-weight:900;color:#991b1b;">⚠️ மாணவர் நீக்க உறுதிப்படுத்தல் (Delete Student)</div>
        <button type="button" id="v1061DelCloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
      </div>
      <div style="background:#fef2f2;border:1.5px solid #fca5a5;border-radius:10px;padding:12px 14px;margin-bottom:14px;font-size:0.84rem;color:#0f294a;line-height:1.55;">
        <div><strong>மாணவர் பெயர்:</strong> <span style="color:#991b1b;font-weight:900;">${esc(stuName)}</span></div>
        <div><strong>வகுப்பு &amp; பிரிவு:</strong> ${is12 ? "12-ஆம் வகுப்பு" : "10-ஆம் வகுப்பு"} — பிரிவு ${esc(stuSec)} &nbsp;|&nbsp; <strong>EMIS ID:</strong> ${esc(stuEmis)} &nbsp;|&nbsp; <strong>Roll No:</strong> ${esc(stuRoll)}</div>
        <div><strong>தற்போதைய தேர்வு:</strong> ${esc(termMeta.shortName)}</div>
      </div>
      <div style="font-size:0.84rem;font-weight:800;color:#334155;margin-bottom:12px;">
        இந்த மாணவரை <strong>இத்தேர்விலிருந்து மட்டும்</strong> நீக்க வேண்டுமா, அல்லது <strong>அனைத்துத் தேர்வுகளிலிருந்தும் (Class Master உட்பட)</strong> நிரந்தரமாக நீக்க வேண்டுமா?
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" id="v1061DelThisOnlyBtn" class="btn btn-primary btn-sm" style="background:#d97706;border-color:#b45309;font-weight:900;padding:10px 12px;text-align:left;">
          🗓️ இத்தேர்விலிருந்து மட்டும் நீக்கு (${esc(termMeta.shortName)} மட்டும் — பிற தேர்வுகள் மாறாது)
        </button>
        <button type="button" id="v1061DelAllExamsBtn" class="btn btn-primary btn-sm" style="background:#dc2626;border-color:#b91c1c;font-weight:900;padding:10px 12px;text-align:left;">
          🗑️ அனைத்துத் தேர்வுகளிலிருந்தும் &amp; Class Master-இலிருந்தும் நிரந்தரமாக நீக்கு
        </button>
        <button type="button" id="v1061DelCancelBtn" class="btn btn-outline btn-sm" style="font-weight:800;padding:8px 12px;">
          ✕ ரத்து செய் (Cancel)
        </button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  const closeM = () => { if (ov) ov.remove(); };
  document.getElementById("v1061DelCloseX").onclick = closeM;
  document.getElementById("v1061DelCancelBtn").onclick = closeM;
  ov.onclick = (e) => { if (e.target === ov) closeM(); };
  document.getElementById("v1061DelThisOnlyBtn").onclick = function() {
    closeM();
    executeDeleteMidTermStudentRowV1061(idx, "THIS_EXAM");
  };
  document.getElementById("v1061DelAllExamsBtn").onclick = function() {
    closeM();
    executeDeleteMidTermStudentRowV1061(idx, "ALL_EXAMS");
  };
}

function executeDeleteMidTermStudentRowV1061(idx, scopeMode) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const is12 = (String(_activeResultAnalysisStd || "10") === "12");
  const rec = is12
    ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
    : getSchoolMidTermRecord(uNo, _activeMidTermTermKey, "10");
  if (!rec || !Array.isArray(rec.students) || idx < 0 || idx >= rec.students.length) return;
  const removed = rec.students[idx];
  const removedKey = _studentMergeKeyV948(removed, idx);
  const removedName = removed.nameTa || removed.nameEn || removed.name || "";
  rec.students.splice(idx, 1);

  const stillHasSameKey = rec.students.some((st, i) => _studentMergeKeyV948(st, i) === removedKey);
  const nowIso = new Date().toISOString();
  rec.updatedAt = nowIso;
  if (!stillHasSameKey && removedKey && !removedKey.startsWith("IDX_")) {
    if (!Array.isArray(rec.deletedStudentKeys)) rec.deletedStudentKeys = [];
    if (!rec.deletedStudentKeys.includes(removedKey)) rec.deletedStudentKeys.push(removedKey);
    if (Array.isArray(rec.restoredStudentKeys)) rec.restoredStudentKeys = rec.restoredStudentKeys.filter(k => k !== removedKey);
  }

  if (scopeMode === "ALL_EXAMS") {
    // Delete from Class Master AND all sibling exam terms of this standard
    if (is12) {
      syncSchool12thClassMasterFromRecord(uNo, rec);
      const cm12 = getSchool12thClassMasterStore(uNo);
      if (cm12) {
        cm12.updatedAt = nowIso;
        if (!stillHasSameKey && removedKey && !removedKey.startsWith("IDX_")) {
          if (!Array.isArray(cm12.deletedStudentKeys)) cm12.deletedStudentKeys = [];
          if (!cm12.deletedStudentKeys.includes(removedKey)) cm12.deletedStudentKeys.push(removedKey);
        }
      }
    } else {
      syncSchoolClassMasterFromRecord(uNo, rec);
      const cm10 = getSchoolClassMasterStore(uNo);
      if (cm10) {
        cm10.updatedAt = nowIso;
        if (!stillHasSameKey && removedKey && !removedKey.startsWith("IDX_")) {
          if (!Array.isArray(cm10.deletedStudentKeys)) cm10.deletedStudentKeys = [];
          if (!cm10.deletedStudentKeys.includes(removedKey)) cm10.deletedStudentKeys.push(removedKey);
        }
      }
    }
    try {
      const store = getExamResultAnalysisStore();
      (ORDERED_EXAM_TERM_KEYS || []).forEach(tk => {
        const storeTk = is12 ? (tk + "__STD12") : tk;
        const sibRec = store && store[storeTk] && store[storeTk][uNo];
        if (!sibRec || sibRec === rec || !Array.isArray(sibRec.students)) return;
        const beforeLen = sibRec.students.length;
        sibRec.students = sibRec.students.filter((st, si) => _studentMergeKeyV948(st, si) !== removedKey);
        if (sibRec.students.length !== beforeLen) {
          sibRec.updatedAt = nowIso;
          if (!stillHasSameKey && removedKey && !removedKey.startsWith("IDX_")) {
            if (!Array.isArray(sibRec.deletedStudentKeys)) sibRec.deletedStudentKeys = [];
            if (!sibRec.deletedStudentKeys.includes(removedKey)) sibRec.deletedStudentKeys.push(removedKey);
          }
        }
      });
    } catch (_sibDelErr) {}
  }

  if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
  // skipRosterPropagation = true when deleting ONLY from this exam so Class Master & other exams stay untouched!
  saveExamResultAnalysisStore(scopeMode === "THIS_EXAM");
  window._raBypassCloudUnionMergeStd = is12 ? "12" : "10";
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] deleted ${is12 ? "12th" : "10th"} student (${scopeMode})`, uNo);
  }
  renderSchoolMidTermModule();
  if (typeof showToast === "function") {
    showToast(
      scopeMode === "THIS_EXAM"
        ? `🗓️ ${removedName} — இத்தேர்விலிருந்து மட்டும் நீக்கப்பட்டார் (பிற தேர்வுகள் & Class Master பாதுகாப்பாக உள்ளன).`
        : `🗑️ ${removedName} — அனைத்துத் தேர்வுகளிலிருந்தும் & Class Master-இலிருந்தும் நிரந்தரமாக நீக்கப்பட்டார்.`,
      scopeMode === "THIS_EXAM" ? "#d97706" : "#dc2626",
      true
    );
  }
}
function clearAllMidTermStudentRows() {
  if (!activeSchoolSession) return;
  const rec = getSchoolMidTermRecord(activeSchoolSession.uNo, _activeMidTermTermKey);
  rec.students = [];
  rec.isSubmitted = false;
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast("🧹 அனைத்து மாணவர் வரிசைகளும் நீக்கப்பட்டன.", "#d97706", true);
}

function generateMidTermRowsFromEmisStrength() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const st10 = getSchoolTenStdEmisStrength(uNo);
  const bCount = st10.boys || 12;
  const gCount = st10.girls || 12;
  const tot = bCount + gCount;
  const secs = rec.sections || [{ secId: "A" }];
  rec.students = [];
  for (let i = 1; i <= tot; i++) {
    const isGirl = i > bCount;
    const secIdx = secs.length > 1 ? ((i - 1) % secs.length) : 0;
    rec.students.push({
      id: "STU_" + uNo + "_" + i,
      rollNo: String(1000 + i),
      name: `மாணவர் ${i} (STUDENT ${i})`,
      nameTa: `மாணவர் ${i}`,
      nameEn: `STUDENT ${i}`,
      gender: isGirl ? "Female" : "Male",
      section: secs[secIdx].secId,
      status: "PRESENT",
      marks: { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" }
    });
  }
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast(`⚡ 10th EMIS எண்ணிக்கையின்படி ${tot} மாணவர் வரிசைகள் (${bCount} ஆண் + ${gCount} பெண்) உருவாக்கப்பட்டன!`, "#0f766e", true);
}

function seedSampleMidTermStudentMarksForSchool() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  if (_activeResultAnalysisStd === "12") {
    const rec12 = getSchool12thExamRecord(uNo, _activeMidTermTermKey);
    const secMap = {};
    (rec12.sections || []).forEach(s => { secMap[s.secId] = s; });
    if (!rec12.students || rec12.students.length === 0) {
      const st12 = getSchoolTwelveStdEmisStrength(uNo);
      const bCount = Math.min(40, Math.max(6, st12.boys || 10));
      const gCount = Math.min(50, Math.max(10, st12.girls || 15));
      const tot = bCount + gCount;
      const secs = rec12.sections && rec12.sections.length > 0 ? rec12.sections : autoBuildDefault12thSectionsForSchool(uNo);
      for (let i = 1; i <= tot; i++) {
        const isGirl = i > bCount;
        const secObj = secs[(i - 1) % secs.length];
        rec12.students.push({
          id: "STU12_" + uNo + "_" + i,
          rollNo: String(1200 + i),
          nameTa: `மாணவர் ${i}`,
          nameEn: `STUDENT ${i}`,
          name: `மாணவர் ${i} (STUDENT ${i})`,
          gender: isGirl ? "Female" : "Male",
          section: secObj.secId,
          medium: secObj.medium || "TM",
          status: "PRESENT",
          marks: {}
        });
      }
    }
    rec12.students.forEach((st, idx) => {
      const i = idx + 1;
      const secObj = secMap[st.section] || rec12.sections[0] || { groupSubjects: ["PHY", "CHE", "BIO", "MAT"] };
      const stu6Subs = get12thSection6Subjects(secObj);
      const seed = (Number(uNo) * 19 + i * 29) % 100;
      const marks = {};
      const markParts = {};
      const isSplit = isSplitMarkExamTerm(_activeMidTermTermKey);
      stu6Subs.forEach((sk, sIdx) => {
        let val = Math.min(99, 48 + ((seed * (sIdx + 2)) % 49));
        if (i === 1 && sIdx >= 2) val = 100;
        if (i === rec12.students.length && sIdx === 3) val = 27; // 1 single-subject failure
        marks[sk] = String(val);
        if (isSplit) {
          const rule = getSubjectSplitRule("12", sk);
          if (rule.mode === "TH_PR_INT") {
            const thV = Math.max(0, val - 30);
            markParts[sk] = { th: String(thV), pr: "20", in: "10" };
          } else if (rule.mode === "PR_INT_VOC") {
            const prV = Math.max(0, val - 25);
            markParts[sk] = { th: "", pr: String(prV), in: "25" };
          } else {
            const thV = Math.max(0, val - 10);
            markParts[sk] = { th: String(thV), pr: "", in: "10" };
          }
        }
      });
      st.marks = marks;
      st.markParts = markParts;
    });
    saveExamResultAnalysisStore();
    renderSchoolMidTermModule();
    showToast(`🌱 12-ஆம் வகுப்பு ${rec12.students.length} மாணவர்களின் 6 பாட மாதிரி மதிப்பெண்கள் பதிவேற்றப்பட்டு FORM-II(1) & FORM-II(2) கணக்கிடப்பட்டன!`, "#5b21b6", true);
    return;
  }
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  const st10 = getSchoolTenStdEmisStrength(uNo);
  const bCount = Math.min(60, Math.max(8, st10.boys || 12));
  const gCount = Math.min(60, Math.max(8, st10.girls || 13));
  const tot = bCount + gCount;
  const secs = rec.sections && rec.sections.length > 0 ? rec.sections : autoBuildDefaultSectionsForSchool(uNo);
  const boyNames = [
    ["அருண் குமார் க", "ARUN KUMAR K"], ["கார்த்திக் சு", "KARTHICK S"], ["செந்தில் நாதன் மு", "SENTHIL NATHAN M"],
    ["பிரவீன் குமார் ரா", "PRAVEEN KUMAR R"], ["விக்னேஷ் பா", "VIGNESH P"], ["சரவணன் த", "SARAVANAN T"],
    ["மணிகண்டன் செ", "MANIKANDAN S"], ["தினேஷ் குமார் அ", "DINESH KUMAR A"], ["பாலாஜி வெ", "BALAJI V"],
    ["கவின் ராஜ் சி", "KAVIN RAJ C"], ["சூர்யா மு", "SURYA M"], ["அஜய் குமார் ப", "AJAY KUMAR P"]
  ];
  const girlNames = [
    ["காவியா ம", "KAVIYA M"], ["திவ்யா பா", "DIVYA P"], ["பிரியதர்ஷினி சு", "PRIYADHARSHINI S"],
    ["அபிநயா க", "ABINAYA K"], ["கீர்த்தனா செ", "KEERTHANA S"], ["பவித்ரா ரா", "PAVITHRA R"],
    ["ஐஸ்வர்யா மு", "AISHWARYA M"], ["நந்தினி வெ", "NANDHINI V"], ["சௌமியா த", "SOWMIYA T"],
    ["ஹரிணி சி", "HARINI C"], ["மீனாட்சி அ", "MEENAKSHI A"], ["ஜனனி ப", "JANANI P"]
  ];

  // If school already has real students (like Ulagampatti 206 or uploaded EMIS list), keep their real Tamil & English names and just fill demo marks!
  const existingRoster = (rec.students && rec.students.length > 0) ? rec.students.slice() : null;
  if (existingRoster) {
    existingRoster.forEach((st, idx) => {
      normalizeStudentNamesTaEn(st);
      const i = idx + 1;
      const seed = (Number(uNo) * 17 + i * 31) % 100;
      let t = Math.min(99, 52 + (seed % 46));
      let e = Math.min(98, 46 + ((seed * 3) % 50));
      let m = Math.min(100, 42 + ((seed * 7) % 59));
      let s = Math.min(100, 50 + ((seed * 5) % 51));
      let ss = Math.min(100, 54 + ((seed * 11) % 47));
      if (i === 1) { m = 100; s = 100; t = 96; e = 92; ss = 98; }
      if (i === existingRoster.length && existingRoster.length > 6) { m = 28; t = 58; e = 49; s = 62; ss = 66; }
      st.marks = { TAMIL: String(t), ENGLISH: String(e), MATHS: String(m), SCIENCE: String(s), SOCIAL: String(ss) };
    });
    rec.students = existingRoster;
    saveExamResultAnalysisStore();
    renderSchoolMidTermModule();
    showToast(`🌱 ${existingRoster.length} மாணவர்களின் மாதிரி மதிப்பெண்கள் பதிவேற்றப்பட்டு FORM-I(1) & FORM-I(2) தானாகக் கணக்கிடப்பட்டன!`, "#16a34a", true);
    return;
  }

  rec.students = [];
  for (let i = 1; i <= tot; i++) {
    const isGirl = i > bCount;
    const secIdx = secs.length > 1 ? ((i - 1) % secs.length) : 0;
    const pair = isGirl ? girlNames[(i - bCount - 1) % girlNames.length] : boyNames[(i - 1) % boyNames.length];
    const nameTa = pair[0];
    const nameEn = pair[1];
    const seed = (Number(uNo) * 17 + i * 31) % 100;
    let t = Math.min(99, 52 + (seed % 46));
    let e = Math.min(98, 46 + ((seed * 3) % 50));
    let m = Math.min(100, 42 + ((seed * 7) % 59));
    let s = Math.min(100, 50 + ((seed * 5) % 51));
    let ss = Math.min(100, 54 + ((seed * 11) % 47));
    if (i === 1) { m = 100; s = 100; t = 96; e = 92; ss = 98; }
    if (i === tot && tot > 6) { m = 28; t = 58; e = 49; s = 62; ss = 66; }
    rec.students.push({
      id: "STU_" + uNo + "_" + i,
      rollNo: String(1000 + i),
      name: `${nameTa} (${nameEn})`,
      nameTa: nameTa,
      nameEn: nameEn,
      gender: isGirl ? "Female" : "Male",
      section: secs[secIdx].secId,
      status: "PRESENT",
      marks: {
        TAMIL: String(t),
        ENGLISH: String(e),
        MATHS: String(m),
        SCIENCE: String(s),
        SOCIAL: String(ss)
      }
    });
  }
  saveExamResultAnalysisStore();
  renderSchoolMidTermModule();
  showToast(`🌱 ${tot} மாணவர்களின் மாதிரி மதிப்பெண்கள் பதிவேற்றப்பட்டு FORM-I(1) & FORM-I(2) தானாகக் கணக்கிடப்பட்டன!`, "#16a34a", true);
}

function convertAllMidTermMarks50To100() {
  // v9.60: Disabled permanently so marks are NEVER accidentally doubled (20 -> 40)
  if (typeof showToast === "function") {
    showToast("ℹ️ ✖️2 (50➔100 மாற்று) வசதி தரவுப் பாதுகாப்புக்காக நீக்கப்பட்டுள்ளது. மதிப்பெண்களை 100-க்கு நேரடியாகப் பதிவிடவும்.", "#0284c7");
  }
}

window.revertAccidentallyDoubled10thMarks = function() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
  if (!rec || !Array.isArray(rec.students) || rec.students.length === 0) {
    showToast("ℹ️ மாணவர் மதிப்பெண் பதிவுகள் எதுவும் இல்லை.", "#0284c7");
    return;
  }
  const activeSec = _raSelectedSecId || "";
  const scopeStudents = activeSec
    ? rec.students.filter(st => st && String(st.section || "") === String(activeSec))
    : rec.students;

  let evenCount = 0;
  let samplePairs = [];
  scopeStudents.forEach(st => {
    if (!st || !st.marks) return;
    MIDTERM_CORE_SUBJECTS.forEach(s => {
      const raw = String(st.marks[s.key] || "").trim();
      const n = Number(raw);
      if (raw !== "" && !isNaN(n) && n > 0 && n <= 100 && n % 2 === 0) {
        evenCount++;
        if (samplePairs.length < 6) samplePairs.push(`${n} ➔ ${n / 2}`);
      }
    });
  });

  if (evenCount === 0) {
    showToast("ℹ️ இரட்டிப்பான (இரட்டைப் படை எண்) மதிப்பெண்கள் எதுவும் கண்டறியப்படவில்லை.", "#0284c7");
    return;
  }

  const scopeLabel = activeSec ? `பிரிவு ${activeSec}` : "அனைத்துப் பிரிவுகள்";
  const ok = confirm(
    `➗2 தவறுதலாக ✖️2 அழுத்தி இரட்டிப்பான மதிப்பெண் மீட்பு

` +
    `• பள்ளி U.NO: ${uNo} | பகுதி: ${scopeLabel}
` +
    `• சரிசெய்யப்படும் இரட்டைப் படை மதிப்பெண்கள்: ${evenCount} கட்டங்கள்
` +
    `• மாதிரி மாற்றம்: ${samplePairs.join(", ")}

` +
    `குறிப்பு: 50-க்கு மேல் இருந்த (இரட்டிப்பாகாத) ஒற்றைப்படை மதிப்பெண்கள் மாறாது.
` +
    `தொடரவா?`
  );
  if (!ok) return;

  let reverted = 0;
  scopeStudents.forEach(st => {
    if (!st || !st.marks) return;
    MIDTERM_CORE_SUBJECTS.forEach(s => {
      const raw = String(st.marks[s.key] || "").trim();
      const n = Number(raw);
      if (raw !== "" && !isNaN(n) && n > 0 && n <= 100 && n % 2 === 0) {
        st.marks[s.key] = String(Math.round(n / 2));
        reverted++;
      }
    });
  });

  rec.updatedAt = new Date().toISOString();
  saveExamResultAnalysisStore(true);
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] reverted ${reverted} doubled 10th marks`, uNo);
  }
  renderSchoolMidTermModule();
  showToast(`✅ ${reverted} இரட்டிப்பான மதிப்பெண்கள் (÷2) சரியான மதிப்பெண்ணாக மீட்கப்பட்டு Cloud-இல் சேமிக்கப்பட்டன!`, "#16a34a", true);
};

function openMidTermBulkPasteModal() {
  const modal = document.getElementById("midTermBulkPasteModal");
  if (modal) modal.classList.add("open");
}

function closeMidTermBulkPasteModal() {
  const modal = document.getElementById("midTermBulkPasteModal");
  if (modal) modal.classList.remove("open");
}

function processMidTermBulkPasteStudents() {
  if (!activeSchoolSession) return;
  const rawText = (document.getElementById("mtBulkPasteTextarea")?.value || "").trim();
  if (!rawText) {
    showToast("⚠️ தயவுசெய்து Excel வரிசைகளை Paste செய்யவும்.", "#f59e0b");
    return;
  }
  const defSec = document.getElementById("mtBulkPasteDefaultSec")?.value || "A";
  const defGender = document.getElementById("mtBulkPasteDefaultGender")?.value || "Male";
  const replaceAll = Boolean(document.getElementById("mtBulkPasteReplaceAll")?.checked);
  const rec = getSchoolMidTermRecord(activeSchoolSession.uNo, _activeMidTermTermKey);
  if (replaceAll) rec.students = [];

  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let added = 0;
  lines.forEach((line, idx) => {
    const cols = line.includes("\t") ? line.split("\t").map(c => c.trim()) : line.split(",").map(c => c.trim());
    if (cols.length < 2) return;
    // Skip header line if first col is "Roll" or "S.No"
    if (/^(s\.?no|roll|வ\.?எண்)/i.test(cols[0])) return;

    let rollNo = "", nameTa = "", nameEn = "", name = "", gender = defGender, sec = defSec;
    let mT = "", mE = "", mM = "", mS = "", mSS = "";

    if (cols.length >= 10) {
      rollNo = cols[0];
      nameTa = cols[1];
      nameEn = cols[2];
      gender = /^(f|female|பெண்|g)/i.test(cols[3]) ? "Female" : "Male";
      sec = cols[4].toUpperCase().replace(/[^A-Z0-9]/g, "") || defSec;
      mT = cols[5]; mE = cols[6]; mM = cols[7]; mS = cols[8]; mSS = cols[9];
    } else if (cols.length === 9) {
      rollNo = cols[0];
      name = cols[1];
      gender = /^(f|female|பெண்|g)/i.test(cols[2]) ? "Female" : "Male";
      sec = cols[3].toUpperCase().replace(/[^A-Z0-9]/g, "") || defSec;
      mT = cols[4]; mE = cols[5]; mM = cols[6]; mS = cols[7]; mSS = cols[8];
    } else if (cols.length === 8) {
      rollNo = cols[0];
      nameTa = cols[1];
      nameEn = cols[2];
      mT = cols[3]; mE = cols[4]; mM = cols[5]; mS = cols[6]; mSS = cols[7];
    } else if (cols.length === 7) {
      rollNo = cols[0];
      name = cols[1];
      mT = cols[2]; mE = cols[3]; mM = cols[4]; mS = cols[5]; mSS = cols[6];
    } else {
      rollNo = String(1000 + rec.students.length + 1);
      name = cols[0];
      mT = cols[1] || ""; mE = cols[2] || ""; mM = cols[3] || ""; mS = cols[4] || ""; mSS = cols[5] || "";
    }

    const stuObj = {
      id: "STU_" + Date.now() + "_" + idx,
      rollNo: rollNo || String(1000 + rec.students.length + 1),
      name: name,
      nameTa: nameTa,
      nameEn: nameEn,
      gender: gender,
      section: sec,
      status: "PRESENT",
      marks: { TAMIL: mT, ENGLISH: mE, MATHS: mM, SCIENCE: mS, SOCIAL: mSS }
    };
    normalizeStudentNamesTaEn(stuObj);
    rec.students.push(stuObj);
    added++;
  });

  saveExamResultAnalysisStore();
  closeMidTermBulkPasteModal();
  renderSchoolMidTermModule();
  showToast(`✅ ${added} மாணவர்களின் மதிப்பெண்கள் வெற்றிகரமாகச் சேர்க்கப்பட்டு FORM-I(1) & I(2) கணக்கிடப்பட்டன!`, "#16a34a", true);
}

// ============================================================================
// SUB-PANE 3: FORM - I ( 1 ) EXACT REPLICA OF OFFICIAL EXCEL FORM
// WITH HIGH-LEGIBILITY LARGE NUMERIC TYPOGRAPHY & LANDSCAPE PDF EXPORT
// ============================================================================
function buildMidTermForm1_1ExactHtml(calc, forPrint) {
  if (calc && calc.std === '12') return build12thForm2_1ExactHtml(calc, forPrint);
  const s = calc.sch;
  const sub = calc.subStats;
  const rec = calc.rec;
  const bdr = "border:1.5px solid #0f294a; padding:3.5px 4px; text-align:center; vertical-align:middle;";
  const hdrCell = `${bdr} background:#e2e8f0; color:#0f294a; font-weight:900;`;
  const subHdrCell = `${bdr} background:#f1f5f9; color:#0f294a; font-weight:900; font-size:0.74rem;`;
  const numCell = `class="ra-num" style="${bdr} background:#ffffff; color:#000000;"`;
  const numLgCell = `class="ra-num-lg" style="${bdr} background:#ffffff; color:#000000;"`;

  const remedialHtml = (!forPrint && calc.singleSubFailedStudents.length > 0) ? `
    <div style="margin-top:14px; background:#fff7ed; border:1.5px solid #fdba74; border-left:5px solid #ea580c; border-radius:10px; padding:10px 14px;">
      <div style="font-size:0.90rem; font-weight:900; color:#9a3412; margin-bottom:6px;">
        🎯 ஒரு பாடத்தில் மட்டும் தோல்வியடைந்த மாணவர்கள் பெயர்ப் பட்டியல் (Single Subject Failed Students: <span class="ra-num">${calc.singleSubFailedStudents.length}</span> மாணவர்கள்)
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${calc.singleSubFailedStudents.map((st, i) => `
          <span style="background:#fff; border:1px solid #fb923c; border-radius:6px; padding:4px 10px; font-size:0.78rem; font-weight:800; color:#7c2d12;">
            <strong>${i + 1}.</strong> <strong>${escapeHtmlAttr(st.name)}</strong> (Roll: <strong>${escapeHtmlAttr(st.rollNo)}</strong>, Sec: <strong>${escapeHtmlAttr(st.section)}</strong>) — <span style="color:#dc2626;">${escapeHtmlAttr(st.failedSubLabel)}: <strong>${escapeHtmlAttr(st.failedMark)}</strong></span> (மொத்தம்: <strong>${st.total500}/500</strong>)
          </span>
        `).join("")}
      </div>
    </div>
  ` : "";

  return `
    <div class="ra-report-sheet" style="background:#ffffff; color:#000; padding:${forPrint ? '0' : '12px'}; border:${forPrint ? 'none' : '2px solid #0f294a; border-radius:10px;'};">
      <!-- Official Form-I(1) Header -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <tr>
          <td style="${bdr} width:18%; background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">SIVAGANGAI DISTRICT</td>
          <td style="${bdr} width:64%; background:#eff6ff; font-weight:900; font-size:0.98rem; color:#1e3a8a; line-height:1.22;">
            ${escapeHtmlAttr(calc.termMeta.reportHeaderEn)}<br>
            <span style="font-size:0.84rem; color:#0f294a;">SCHOOL PERFORMANCE (${escapeHtmlAttr(calc.termMeta.reportHeaderTa)})</span>
          </td>
          <td style="${bdr} width:18%; background:#fef3c7; font-weight:900; font-size:0.92rem; color:#92400e; line-height:1.2;">
            FORM - I ( 1 )<br>
            <span style="font-size:0.82rem; color:#0f294a;">UNIQUE NO : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.98rem; color:#000;">${escapeHtmlAttr(s.uNo)}</strong></span>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="${bdr} background:#ffffff; font-weight:900; text-align:left; font-size:0.86rem; padding:4px 8px; color:#0f294a;">
            NAME OF THE SCHOOL : <span style="color:#1e3a8a; font-weight:900;">[${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameEn)} (${escapeHtmlAttr(s.nameTa)})</span> &nbsp;|&nbsp; UDISE : <span style="font-family:'Segoe UI',Arial,sans-serif; font-weight:900; color:#000;">${escapeHtmlAttr(s.udiseNo || "-")}</span>
          </td>
          <td style="${bdr} background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">
            STD : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:1.0rem; color:#dc2626;">10th</strong>
          </td>
        </tr>
      </table>

      <!-- PART 1: ATTENDANCE & OVERALL PASS/FAIL -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <thead>
          <tr>
            <th colspan="3" style="${hdrCell} font-size:0.76rem;">No.of Students as per EMIS</th>
            <th colspan="3" style="${hdrCell} font-size:0.76rem;">Long Absent</th>
            <th colspan="3" style="${hdrCell} font-size:0.74rem; line-height:1.1;">Absent<br><span style="font-size:0.62rem; font-weight:800;">(5 பாடத் தேர்வுகளுக்கும் வருகைதராதவர்கள்)</span></th>
            <th colspan="3" style="${hdrCell} font-size:0.74rem; line-height:1.1;">Home Based Students<br><span style="font-size:0.62rem; font-weight:800;">(பொதுத்தேர்விற்கு வருகை தர இயலாதவர்கள்)</span></th>
            <th colspan="3" style="${bdr} background:#dbeafe; color:#0f294a; font-weight:900; font-size:0.76rem;">No.of Students Appeared</th>
            <th colspan="3" style="${bdr} background:#dcfce7; color:#0f294a; font-weight:900; font-size:0.76rem;">No.of Students Passed</th>
            <th rowspan="2" style="${bdr} background:#fef3c7; color:#78350f; font-weight:900; width:7%; font-size:0.80rem;">Pass<br>%</th>
            <th colspan="3" style="${bdr} background:#fee2e2; color:#0f294a; font-weight:900; font-size:0.76rem;">No.of Students Failed</th>
          </tr>
          <tr>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell}">Male</th><th style="${subHdrCell}">Female</th><th style="${subHdrCell}">Total</th>
            <th style="${subHdrCell} background:#eff6ff;">Male</th><th style="${subHdrCell} background:#eff6ff;">Female</th><th style="${subHdrCell} background:#dbeafe;">Total</th>
            <th style="${subHdrCell} background:#f0fdf4;">Male</th><th style="${subHdrCell} background:#f0fdf4;">Female</th><th style="${subHdrCell} background:#dcfce7;">Total</th>
            <th style="${subHdrCell} background:#fef2f2;">Male</th><th style="${subHdrCell} background:#fef2f2;">Female</th><th style="${subHdrCell} background:#fee2e2;">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr style="height:28px;">
            <td ${numCell}>${calc.emis.m}</td><td ${numCell}>${calc.emis.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.emis.t}</td>
            <td ${numCell}>${calc.la.m}</td><td ${numCell}>${calc.la.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.la.t}</td>
            <td ${numCell}>${calc.ab.m}</td><td ${numCell}>${calc.ab.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.ab.t}</td>
            <td ${numCell}>${calc.hb.m}</td><td ${numCell}>${calc.hb.f}</td><td ${numLgCell} style="${bdr} background:#f8fafc; color:#000;">${calc.hb.t}</td>
            <td ${numCell} style="${bdr} background:#eff6ff; color:#0f172a;">${calc.appeared.m}</td><td ${numCell} style="${bdr} background:#eff6ff; color:#0f172a;">${calc.appeared.f}</td><td ${numLgCell} style="${bdr} background:#dbeafe; color:#1e3a8a;">${calc.appeared.t}</td>
            <td ${numCell} style="${bdr} background:#f0fdf4; color:#0f172a;">${calc.passed.m}</td><td ${numCell} style="${bdr} background:#f0fdf4; color:#0f172a;">${calc.passed.f}</td><td ${numLgCell} style="${bdr} background:#dcfce7; color:#14532d;">${calc.passed.t}</td>
            <td class="ra-num-lg" style="${bdr} background:#fef3c7; color:#78350f;">${calc.passPctStr}</td>
            <td ${numCell} style="${bdr} background:#fef2f2; color:#7f1d1d;">${calc.failed.m}</td><td ${numCell} style="${bdr} background:#fef2f2; color:#7f1d1d;">${calc.failed.f}</td><td ${numLgCell} style="${bdr} background:#fee2e2; color:#991b1b;">${calc.failed.t}</td>
          </tr>
        </tbody>
      </table>

      <!-- PART 2: COUNT OF FAILED SUBJECTS, FIRST MARK, AVG MARK & TOTAL MARK RANGE -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <thead>
          <tr>
            <th colspan="5" style="${hdrCell} font-size:0.78rem;">Count of Failed Subjects</th>
            <th rowspan="2" style="${bdr} background:#f5f3ff; color:#4c1d95; font-weight:900; font-size:0.78rem;">School First Mark<br><span style="font-size:0.68rem;">(Out of 500)</span></th>
            <th rowspan="2" style="${bdr} background:#f5f3ff; color:#4c1d95; font-weight:900; font-size:0.78rem;">*School Average Mark<br><span style="font-size:0.68rem;">(Out of 100)</span></th>
            <th colspan="4" style="${bdr} background:#ecfeff; color:#0f294a; font-weight:900; font-size:0.78rem;">No.of Students - MARK RANGE ( Total Marks )</th>
          </tr>
          <tr>
            <th style="${subHdrCell}">Single<br>Subject</th>
            <th style="${subHdrCell}">Two<br>Subjects</th>
            <th style="${subHdrCell}">Three<br>Subjects</th>
            <th style="${subHdrCell}">Four<br>Subjects</th>
            <th style="${subHdrCell}">All<br>Subjects</th>
            <th style="${subHdrCell}">Below 60%<br>(&lt;= 300 Marks)</th>
            <th style="${subHdrCell}">60% to 80%<br>(301 - 400 Marks)</th>
            <th style="${subHdrCell}">Above 80%<br>(401 - 500 Marks)</th>
            <th style="${subHdrCell} background:#cffafe;">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          <tr style="height:28px;">
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${calc.failedSubCounts.s1}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s2}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s3}</td>
            <td ${numLgCell}>${calc.failedSubCounts.s4}</td>
            <td ${numLgCell} style="${bdr} background:#ffffff; color:#991b1b;">${calc.failedSubCounts.s5}</td>
            <td class="ra-num-xl" style="${bdr} background:#f5f3ff; color:#4c1d95;">${calc.schoolFirstMark}</td>
            <td class="ra-num-xl" style="${bdr} background:#f5f3ff; color:#4c1d95;">${calc.schoolAvgMark100}</td>
            <td ${numLgCell}>${calc.totalMarkRanges.below60}</td>
            <td ${numLgCell}>${calc.totalMarkRanges.r60_80}</td>
            <td ${numLgCell}>${calc.totalMarkRanges.above80}</td>
            <td class="ra-num-xl" style="${bdr} background:#cffafe; color:#0e7490;">${calc.totalMarkRanges.total}</td>
          </tr>
        </tbody>
      </table>

      <!-- PART 3: SUBJECT-WISE PERFORMANCE MATRIX -->
      <table style="width:100%; border-collapse:collapse; font-size:0.78rem; table-layout:fixed;">
        <thead>
          <tr>
            <th colspan="2" style="${hdrCell} text-align:left; font-size:0.82rem; padding-left:8px; width:22%;">SUBJECTS &rArr;</th>
            <th style="${hdrCell} width:13%;">LANGUAGE<br><span style="font-size:0.70rem;">(தமிழ்)</span></th>
            <th style="${hdrCell} width:13%;">ENGLISH<br><span style="font-size:0.70rem;">(ஆங்கிலம்)</span></th>
            <th style="${hdrCell} width:13%;">MATHS<br><span style="font-size:0.70rem;">(கணிதம்)</span></th>
            <th style="${hdrCell} width:13%;">SCIENCE<br><span style="font-size:0.70rem;">(அறிவியல்)</span></th>
            <th style="${hdrCell} width:13%;">SOCIAL SCIENCE<br><span style="font-size:0.70rem;">(சமூக அறிவியல்)</span></th>
            <th style="${hdrCell} width:13%;">Part-IV Optional Language</th>
          </tr>
        </thead>
        <tbody>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:8px;">Exemption</td>
            <td ${numCell}>${sub.TAMIL.exemption}</td>
            <td ${numCell}>${sub.ENGLISH.exemption}</td>
            <td ${numCell}>${sub.MATHS.exemption}</td>
            <td ${numCell}>${sub.SCIENCE.exemption}</td>
            <td ${numCell}>${sub.SOCIAL.exemption}</td>
            <td ${numCell}>${rec.optLangExemption || 0}</td>
          </tr>
          <tr style="height:23px;">
            <td colspan="2" style="${bdr} background:#fef2f2; text-align:left; font-weight:900; color:#991b1b; padding-left:8px;">No.of Students - Failed</td>
            <td ${numLgCell} style="${bdr} background:#fef2f2; color:#dc2626;">${sub.TAMIL.failed}</td>
            <td ${numLgCell} style="${bdr} background:#fef2f2; color:#dc2626;">${sub.ENGLISH.failed}</td>
            <td ${numLgCell} style="${bdr} background:#fef2f2; color:#dc2626;">${sub.MATHS.failed}</td>
            <td ${numLgCell} style="${bdr} background:#fef2f2; color:#dc2626;">${sub.SCIENCE.failed}</td>
            <td ${numLgCell} style="${bdr} background:#fef2f2; color:#dc2626;">${sub.SOCIAL.failed}</td>
            <td ${numLgCell} style="${bdr} background:#fef2f2; color:#000;">${rec.optLangFailed || 0}</td>
          </tr>
          <tr style="height:23px;">
            <td colspan="2" style="${bdr} background:#eff6ff; text-align:left; font-weight:900; color:#1e3a8a; padding-left:8px;">SUBJECT AVERAGE MARK</td>
            <td ${numLgCell} style="${bdr} background:#eff6ff; color:#1e3a8a;">${sub.TAMIL.avgMark}</td>
            <td ${numLgCell} style="${bdr} background:#eff6ff; color:#1e3a8a;">${sub.ENGLISH.avgMark}</td>
            <td ${numLgCell} style="${bdr} background:#eff6ff; color:#1e3a8a;">${sub.MATHS.avgMark}</td>
            <td ${numLgCell} style="${bdr} background:#eff6ff; color:#1e3a8a;">${sub.SCIENCE.avgMark}</td>
            <td ${numLgCell} style="${bdr} background:#eff6ff; color:#1e3a8a;">${sub.SOCIAL.avgMark}</td>
            <td ${numLgCell} style="${bdr} background:#eff6ff; color:#000;">${rec.optLangAvg || "-"}</td>
          </tr>
          <tr style="height:23px;">
            <td colspan="2" style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:8px;">HIGHEST MARK</td>
            <td ${numLgCell}>${sub.TAMIL.highestMark}</td>
            <td ${numLgCell}>${sub.ENGLISH.highestMark}</td>
            <td ${numLgCell}>${sub.MATHS.highestMark}</td>
            <td ${numLgCell}>${sub.SCIENCE.highestMark}</td>
            <td ${numLgCell}>${sub.SOCIAL.highestMark}</td>
            <td ${numLgCell}>${rec.optLangHighest || "-"}</td>
          </tr>
          <tr style="height:22px;">
            <td rowspan="5" style="${bdr} background:#f8fafc; font-weight:900; width:11%; font-size:0.74rem; line-height:1.15;">MARK RANGE<br>(SUBJECT WISE)<br><span style="font-size:0.66rem; color:#334155;">(Passed Stu.)</span></td>
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:6px; width:11%;">35 - 45 Marks</td>
            <td ${numCell}>${sub.TAMIL.r35_45}</td>
            <td ${numCell}>${sub.ENGLISH.r35_45}</td>
            <td ${numCell}>${sub.MATHS.r35_45}</td>
            <td ${numCell}>${sub.SCIENCE.r35_45}</td>
            <td ${numCell}>${sub.SOCIAL.r35_45}</td>
            <td ${numCell}>${rec.optLang35_45 || 0}</td>
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:6px;">46 - 60 Marks</td>
            <td ${numCell}>${sub.TAMIL.r46_60}</td>
            <td ${numCell}>${sub.ENGLISH.r46_60}</td>
            <td ${numCell}>${sub.MATHS.r46_60}</td>
            <td ${numCell}>${sub.SCIENCE.r46_60}</td>
            <td ${numCell}>${sub.SOCIAL.r46_60}</td>
            <td ${numCell}>${rec.optLang46_60 || 0}</td>
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:6px;">61 - 80 Marks</td>
            <td ${numCell}>${sub.TAMIL.r61_80}</td>
            <td ${numCell}>${sub.ENGLISH.r61_80}</td>
            <td ${numCell}>${sub.MATHS.r61_80}</td>
            <td ${numCell}>${sub.SCIENCE.r61_80}</td>
            <td ${numCell}>${sub.SOCIAL.r61_80}</td>
            <td ${numCell}>${rec.optLang61_80 || 0}</td>
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#ffffff; text-align:left; font-weight:900; padding-left:6px;">81 - 99 Marks</td>
            <td ${numCell}>${sub.TAMIL.r81_99}</td>
            <td ${numCell}>${sub.ENGLISH.r81_99}</td>
            <td ${numCell}>${sub.MATHS.r81_99}</td>
            <td ${numCell}>${sub.SCIENCE.r81_99}</td>
            <td ${numCell}>${sub.SOCIAL.r81_99}</td>
            <td ${numCell}>${rec.optLang81_99 || 0}</td>
          </tr>
          <tr style="height:22px;">
            <td style="${bdr} background:#f0fdf4; text-align:left; font-weight:900; color:#14532d; padding-left:6px;">No.of Centum (100)</td>
            <td ${numLgCell} style="${bdr} background:#f0fdf4; color:#15803d;">${sub.TAMIL.centum}</td>
            <td ${numLgCell} style="${bdr} background:#f0fdf4; color:#15803d;">${sub.ENGLISH.centum}</td>
            <td ${numLgCell} style="${bdr} background:#f0fdf4; color:#15803d;">${sub.MATHS.centum}</td>
            <td ${numLgCell} style="${bdr} background:#f0fdf4; color:#15803d;">${sub.SCIENCE.centum}</td>
            <td ${numLgCell} style="${bdr} background:#f0fdf4; color:#15803d;">${sub.SOCIAL.centum}</td>
            <td ${numLgCell} style="${bdr} background:#f0fdf4; color:#000;">${rec.optLangCentum || 0}</td>
          </tr>
          <tr style="height:22px;">
            <td colspan="2" style="${bdr} background:#fffbeb; text-align:left; font-weight:900; color:#92400e; padding-left:8px;">Single Subject Failed Sub.Wise</td>
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${sub.TAMIL.singleSubFailed}</td>
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${sub.ENGLISH.singleSubFailed}</td>
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${sub.MATHS.singleSubFailed}</td>
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${sub.SCIENCE.singleSubFailed}</td>
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#b45309;">${sub.SOCIAL.singleSubFailed}</td>
            <td ${numLgCell} style="${bdr} background:#fffbeb; color:#000;">0</td>
          </tr>
        </tbody>
      </table>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding:2px 10px 0 10px; font-size:0.84rem; font-weight:900; color:#000;">
        <div>நாள் (Date): <span style="font-family:'Segoe UI',Arial,sans-serif; font-weight:900;">${formatDateDisplayDMY(new Date().toISOString().slice(0, 10))}</span></div>
        <div>தலைமையாசிரியர் கையொப்பம் (Signature of the Headmaster)</div>
      </div>
    </div>
    ${remedialHtml}
  `;
}

function renderSchoolMidTermForm1_1Pane(calc) {
  const pane = document.getElementById("mtSubPaneForm1_1");
  if (!pane) return;
  pane.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
      <div style="font-size:0.92rem; font-weight:900; color:#0f294a;">
        🏫 FORM – I ( 1 ) : SCHOOL PERFORMANCE (மாணவர் மதிப்பெண் பதிவிலிருந்து 100% தானாக உருவாக்கப்பட்டது)
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('F1_1', null, this)" style="background:#dc2626; border-color:#b91c1c; font-weight:900;">
          📥 FORM - I (1) PDF (Landscape) பதிவிறக்கு
        </button>
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('BOTH', null, this)" style="background:#0f766e; border-color:#0f766e; font-weight:900;">
          📥 FORM - I (1) &amp; I (2) PDF (Landscape) பதிவிறக்கு
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="exportSingleSchoolMidTermExcelCsv()" style="background:#f0fdf4; color:#15803d; border:1.5px solid #86efac; font-weight:900;">
          📊 F1 &amp; F2 Excel (.csv)
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="printSchoolMidTermFormsA4('F1_1')" style="background:#f5f3ff; color:#4c1d95; border-color:#c4b5fd; font-weight:900;">
          🖨️ Print A4
        </button>
        <button type="button" class="btn btn-success btn-sm" onclick="switchSchoolMidTermSubTab('FORM1_2')" style="font-weight:900;">
          📊 View Subject Performance ➔
        </button>
      </div>
    </div>
    ${buildMidTermForm1_1ExactHtml(calc, false)}
  `;
}

// ============================================================================
// SUB-PANE 4: FORM - I ( 2 ) EXACT REPLICA OF OFFICIAL EXCEL FORM
// WITH HIGH-LEGIBILITY LARGE NUMERIC TYPOGRAPHY & LANDSCAPE PDF EXPORT
// ============================================================================
function buildMidTermForm1_2SinglePageTableHtml(calc, pageRows, pageIdx, totalPages, forPrint) {
  const s = calc.sch;
  const bdr = "border:1.5px solid #0f294a; padding:3.5px 2px; text-align:center; vertical-align:middle;";
  const hdrCell = `${bdr} background:#e2e8f0; color:#0f294a; font-weight:900; font-size:0.72rem; line-height:1.12;`;
  const subHdrCell = `${bdr} background:#f1f5f9; color:#0f294a; font-weight:900; font-size:0.68rem; line-height:1.1;`;
  const f2Num = `class="ra-f2-num" style="${bdr} background:#ffffff; color:#000000;"`;
  const f2NumLg = `class="ra-f2-num-lg" style="${bdr} background:#ffffff; color:#000000;"`;

  const tbodyHtml = pageRows.map(r => {
    if (r.isBlank) {
      return `<tr style="height:25px;">
        <td ${f2Num}>${r.sno}</td>
        <td style="${bdr} background:#fff;"></td><td style="${bdr} background:#fff;"></td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}>0</td>
        <td ${f2Num}></td><td ${f2Num}>0</td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
        <td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td><td ${f2Num}></td>
      </tr>`;
    }
    const t = r.teacher || {};
    const tNameDisp = t.nameTa || t.nameEn || "(பிரிவு 1-ல் ஆசிரியரைத் தேர்ந்தெடுக்கவும்)";
    const coT = ((r.subKey === "SCIENCE" || r.subKey === "SOCIAL") && t.coTeacher && (t.coTeacher.nameTa || t.coTeacher.nameEn)) ? t.coTeacher : null;
    const coNameDisp = coT ? (coT.nameTa || coT.nameEn) : "";
    const br1Lbl = r.subKey === "SOCIAL" ? "(வரலாறு / குடிமையியல்)" : "(Physical Science)";
    const br2Lbl = r.subKey === "SOCIAL" ? "(புவியியல் / பொருளாதாரம்)" : "(Biological Science)";
    const sciTeacherInner = coT
      ? `<div style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:700; color:#0f294a; font-size:0.74rem; line-height:1.34; letter-spacing:0; word-break:break-word;">${escapeHtmlAttr(tNameDisp)} <span style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-size:0.62rem; color:#1d4ed8; font-weight:800;">${br1Lbl}</span></div>
         <div style="border-top:1px dashed #cbd5e1; margin:3px 0; padding-top:3px; font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:700; color:#0f294a; font-size:0.74rem; line-height:1.34; letter-spacing:0; word-break:break-word;">${escapeHtmlAttr(coNameDisp)} <span style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-size:0.62rem; color:#15803d; font-weight:800;">${br2Lbl}</span></div>`
      : `<div style="font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif; font-weight:700; color:#0f294a; font-size:0.76rem; line-height:1.38; letter-spacing:0; word-break:break-word;">${escapeHtmlAttr(tNameDisp)}</div>`;
    return `
      <tr style="min-height:32px;">
        <td ${f2NumLg}>${r.sno}</td>
        <td style="${bdr} background:#ffffff; text-align:left; vertical-align:middle; padding:5px 7px;">
          ${sciTeacherInner}
          ${t.desig ? `<div style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.64rem; color:#475569; font-weight:700; line-height:1.25; margin-top:2px; letter-spacing:0.2px;">${escapeHtmlAttr(t.desig)}</div>` : ""}
        </td>
        <td style="${bdr} background:#ffffff; font-weight:900; color:#1e3a8a; font-size:0.74rem; line-height:1.12;">${escapeHtmlAttr(r.subLabelEn)}<br><span style="font-size:0.65rem; color:#0f766e; font-weight:900;">(Sec ${escapeHtmlAttr(r.secId)})</span></td>
        <td ${f2NumLg}>${r.stuCount}</td>
        <td ${f2Num}>${r.la}</td>
        <td ${f2Num}>${r.ab}</td>
        <td ${f2Num}>${r.hb}</td>
        <td ${f2Num}>${r.ex}</td>
        <td ${f2NumLg} style="${bdr} background:#eff6ff; color:#1e3a8a;">${r.appear}</td>
        <td ${f2NumLg} style="${bdr} background:#f0fdf4; color:#14532d;">${r.pass}</td>
        <td ${f2NumLg} style="${bdr} background:#fef2f2; color:#991b1b;">${r.fail}</td>
        <td ${f2NumLg} style="${bdr} background:#fef3c7; color:#78350f; font-size:0.84rem !important;">${r.passPct}</td>
        <td ${f2NumLg} style="${bdr} background:#ffffff; color:#1e3a8a;">${r.avgMark}</td>
        <td ${f2Num}>${r.maxMark}</td>
        <td ${f2Num} data-keep-zero="1">${r.minMark === null || r.minMark === undefined ? "-" : r.minMark}</td>
        <td ${f2Num}>${r.r35_45}</td>
        <td ${f2Num}>${r.r46_60}</td>
        <td ${f2Num}>${r.r61_80}</td>
        <td ${f2Num}>${r.r81_99}</td>
        <td ${f2NumLg} style="${bdr} background:#f0fdf4; color:#15803d;">${r.centum}</td>
        <td ${f2NumLg} style="${bdr} background:#fffbeb; color:#b45309;">${r.failThisSubOnly}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubAppear || "-")}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubPass || "-")}</td>
        <td ${f2Num} style="${bdr} background:#ffffff; color:#000; font-size:0.80rem !important;">${escapeHtmlAttr(r.pubPassPct || "-")}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubAvg || "-")}</td>
        <td ${f2Num}>${escapeHtmlAttr(t.pubCentum || "-")}</td>
      </tr>
    `;
  }).join("");

  const pageBadge = totalPages > 1 ? ` <span style="font-size:0.76rem; color:#1e3a8a;">(Page ${pageIdx + 1} of ${totalPages})</span>` : "";

  return `
    <div class="ra-report-sheet" style="background:#ffffff; color:#000; padding:${forPrint ? '0' : '12px'}; border:${forPrint ? 'none' : '2px solid #0f294a; border-radius:10px;'};">
      <table style="width:100%; border-collapse:collapse; margin-bottom:5px; table-layout:fixed;">
        <tr>
          <td style="${bdr} width:18%; background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">SIVAGANGAI DISTRICT</td>
          <td style="${bdr} width:64%; background:#eff6ff; font-weight:900; font-size:0.98rem; color:#1e3a8a; line-height:1.22;">
            ${escapeHtmlAttr(calc.termMeta.reportHeaderEn)}<br>
            <span style="font-size:0.84rem; color:#0f294a;">SUBJECT PERFORMANCE (${escapeHtmlAttr(calc.termMeta.reportHeaderTa)})${pageBadge}</span>
          </td>
          <td style="${bdr} width:18%; background:#fef3c7; font-weight:900; font-size:0.92rem; color:#92400e; line-height:1.2;">
            FORM - I ( 2 )<br>
            <span style="font-size:0.82rem; color:#0f294a;">UNIQUE NO : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:0.98rem; color:#000;">${escapeHtmlAttr(s.uNo)}</strong></span>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="${bdr} background:#ffffff; font-weight:900; text-align:left; font-size:0.86rem; padding:4px 8px; color:#0f294a;">
            NAME OF THE SCHOOL : <span style="color:#1e3a8a; font-weight:900;">[${escapeHtmlAttr(s.uNo)}] ${escapeHtmlAttr(s.nameEn)} (${escapeHtmlAttr(s.nameTa)})</span>
          </td>
          <td style="${bdr} background:#f8fafc; font-weight:900; font-size:0.88rem; color:#0f294a;">
            STD : <strong style="font-family:'Segoe UI',Arial,sans-serif; font-size:1.0rem; color:#dc2626;">10th</strong>
          </td>
        </tr>
      </table>

      <table style="width:100%; border-collapse:collapse; table-layout:fixed;">
        <colgroup>
          <col style="width:2.9%;">
          <col style="width:16.5%;">
          <col style="width:7.8%;">
          <col style="width:3.2%;">
          <col style="width:2.2%;">
          <col style="width:2.2%;">
          <col style="width:2.2%;">
          <col style="width:2.2%;">
          <col style="width:3.4%;">
          <col style="width:3.2%;">
          <col style="width:2.9%;">
          <col style="width:5.4%;">
          <col style="width:3.5%;">
          <col style="width:3.0%;">
          <col style="width:3.0%;">
          <col style="width:2.9%;">
          <col style="width:2.9%;">
          <col style="width:2.9%;">
          <col style="width:2.9%;">
          <col style="width:3.0%;">
          <col style="width:3.2%;">
          <col style="width:3.4%;">
          <col style="width:3.0%;">
          <col style="width:5.0%;">
          <col style="width:3.4%;">
          <col style="width:2.8%;">
        </colgroup>
        <thead>
          <tr>
            <th rowspan="2" style="${hdrCell}">S.<br>No</th>
            <th rowspan="2" style="${hdrCell}">Name of the Teacher</th>
            <th rowspan="2" style="${hdrCell}">Subject</th>
            <th rowspan="2" style="${hdrCell}">No.of<br>Stu.</th>
            <th rowspan="2" style="${hdrCell}">LA</th>
            <th rowspan="2" style="${hdrCell}">AB</th>
            <th rowspan="2" style="${hdrCell}">HB</th>
            <th rowspan="2" style="${hdrCell}">Ex.</th>
            <th rowspan="2" style="${hdrCell} background:#dbeafe; font-size:0.64rem; white-space:nowrap;">Appear</th>
            <th rowspan="2" style="${hdrCell} background:#dcfce7;">Pass</th>
            <th rowspan="2" style="${hdrCell} background:#fee2e2;">Fail</th>
            <th rowspan="2" style="${hdrCell} background:#fef3c7;">Pass<br>%</th>
            <th rowspan="2" style="${hdrCell}">Avg.<br>Mark</th>
            <th rowspan="2" style="${hdrCell}">Max.<br>Mark</th>
            <th rowspan="2" style="${hdrCell}">Min.<br>Mark</th>
            <th colspan="5" style="${hdrCell} background:#ecfeff;">Mark Range (No.of Passed Stu.)</th>
            <th rowspan="2" style="${hdrCell} background:#fffbeb;">Fail<br>Sub.<br>only</th>
            <th colspan="5" style="${hdrCell} background:#f5f3ff;">Mar/Apr' 2026 PUBLIC EXAM</th>
          </tr>
          <tr>
            <th style="${subHdrCell}">35-45</th>
            <th style="${subHdrCell}">46-60</th>
            <th style="${subHdrCell}">61-80</th>
            <th style="${subHdrCell}">81-99</th>
            <th style="${subHdrCell}">100</th>
            <th style="${subHdrCell} font-size:0.62rem; white-space:nowrap;">Appear</th>
            <th style="${subHdrCell}">Pass</th>
            <th style="${subHdrCell}">Pass %</th>
            <th style="${subHdrCell}">Avg</th>
            <th style="${subHdrCell}">100</th>
          </tr>
        </thead>
        <tbody>${tbodyHtml}</tbody>
      </table>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; padding:2px 10px 0 10px; font-size:0.84rem; font-weight:900; color:#000;">
        <div>நாள் (Date): <span style="font-family:'Segoe UI',Arial,sans-serif; font-weight:900;">${formatDateDisplayDMY(new Date().toISOString().slice(0, 10))}</span></div>
        <div>தலைமையாசிரியர் கையொப்பம் (Signature of the Headmaster)</div>
      </div>
    </div>
  `;
}

function buildMidTermForm1_2ExactHtml(calc, forPrint) {
  if (calc && calc.std === '12') return build12thForm2_2ExactHtml(calc, forPrint);
  const rowsList = calc.f2Rows.slice();
  // v6.5: Show only rows with actual teacher/subject details (no trailing empty rows)
  if (!forPrint || rowsList.length <= 12) {
    return buildMidTermForm1_2SinglePageTableHtml(calc, rowsList, 0, 1, forPrint);
  }
  const chunkSize = 10;
  const pages = [];
  for (let i = 0; i < rowsList.length; i += chunkSize) {
    pages.push(rowsList.slice(i, i + chunkSize));
  }
  return pages.map((chunk, idx) =>
    `<div class="${idx < pages.length - 1 ? 'ra-pdf-subpage-break' : ''}" style="${idx > 0 ? 'page-break-before:always; break-before:page; margin-top:4mm;' : ''}">${buildMidTermForm1_2SinglePageTableHtml(calc, chunk, idx, pages.length, true)}</div>`
  ).join("");
}

function renderSchoolMidTermForm1_2Pane(calc) {
  const pane = document.getElementById("mtSubPaneForm1_2");
  if (!pane) return;
  pane.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
      <div style="font-size:0.92rem; font-weight:900; color:#0f294a;">
        📊 View Subject Performance — FORM – I ( 2 ) / II ( 2 )
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('F1_2', null, this)" style="background:#dc2626; border-color:#b91c1c; font-weight:900;">
          📥 FORM - I (2) PDF (Landscape) பதிவிறக்கு
        </button>
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('BOTH', null, this)" style="background:#0f766e; border-color:#0f766e; font-weight:900;">
          📥 FORM - I (1) &amp; I (2) PDF (Landscape) பதிவிறக்கு
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="exportSingleSchoolMidTermExcelCsv()" style="background:#f0fdf4; color:#15803d; border:1.5px solid #86efac; font-weight:900;">
          📊 F1 &amp; F2 Excel (.csv)
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="printSchoolMidTermFormsA4('F1_2')" style="background:#f5f3ff; color:#4c1d95; border-color:#c4b5fd; font-weight:900;">
          🖨️ Print A4
        </button>
      </div>
    </div>
    ${buildMidTermForm1_2ExactHtml(calc, false)}
  `;
}

function confirmAndFinalSubmitSchoolResultAnalysis() {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const stdStr = String(_activeResultAnalysisStd || "10");
  const is12 = (stdStr === "12");
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, stdStr);
  if (!calc || !calc.hasStudentEntries || (calc.appeared && calc.appeared.t <= 0)) {
    showToast("⚠️ இறுதிச் சமர்ப்பிப்பிற்கு முன் மாணவர்களின் மதிப்பெண்களைப் பதிவு செய்யவும்!", "#f59e0b", true);
    if (typeof switchMarkEntrySubView === "function") switchMarkEntrySubView("STU_MARKS");
    return;
  }
  const termName = (calc.termMeta && calc.termMeta.shortName) ? calc.termMeta.shortName : _activeMidTermTermKey;
  const passPct = calc.appeared.t > 0 ? ((calc.passed.t / calc.appeared.t) * 100).toFixed(1) : "0.0";
  const stdLabelTa = is12 ? "12-ஆம் வகுப்பு (HSC +2)" : "10-ஆம் வகுப்பு (SSLC)";
  const msg = [
    `✅ ${stdLabelTa} — ${termName} தேர்ச்சிப் பகுப்பாய்வு இறுதிச் சமர்ப்பிப்பு (FINAL SUBMIT)`,
    ``,
    `• பள்ளி U.NO : ${uNo}`,
    `• மொத்த மாணவர்கள் : ${calc.emis.t}`,
    `• தேர்வெழுதியோர் : ${calc.appeared.t}`,
    `• தேர்ச்சி : ${calc.passed.t} (${passPct}%)`,
    `• தோல்வி : ${calc.failed.t}`,
    ``,
    `இந்தத் தேர்வின் பகுப்பாய்வு அறிக்கையை CEO அலுவலகத்திற்கு இறுதிச் சமர்ப்பிப்பு செய்யவா?`
  ].join("\n");
  if (!confirm(msg)) return;
  saveSchoolMidTermData(true, true);
}

async function saveSchoolMidTermData(showMsg, markSubmitted) {
  if (!activeSchoolSession) return;
  if (markSubmitted && window._raFinalSubmitInFlightV1130) {
    showToast("⏳ இறுதிச் சமர்ப்பிப்பு ஏற்கனவே Cloud-இல் சேமிக்கப்படுகிறது... தயவுசெய்து காத்திருக்கவும்.", "#d97706", true);
    return;
  }
  const uNo = String(activeSchoolSession.uNo);
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, _activeResultAnalysisStd);
  const rec = calc.rec;
  const _nowIso = new Date().toISOString();
  if (markSubmitted) {
    if (!calc.hasStudentEntries) {
      showToast("⚠️ இறுதிச் சமர்ப்பிப்பிற்கு முன் குறைந்தபட்சம் மாணவர்களின் மதிப்பெண்களைப் பதிவு செய்யவும்!", "#f59e0b", true);
      switchSchoolMidTermSubTab("STU_MARKS");
      return;
    }
    rec.isSubmitted = true;
    rec.submittedAt = formatDateDisplayDMY(_nowIso.slice(0, 10));
    rec.submittedAtIso = _nowIso;
    delete rec.unlockedByAdminAt;
  }
  rec.updatedAt = _nowIso;
  if (typeof cancelPendingDebouncedCloudSync === "function") {
    cancelPendingDebouncedCloudSync("examResultAnalysis2026", uNo);
  }
  saveExamResultAnalysisStore();
  if (typeof cancelPendingDebouncedCloudSync === "function") {
    cancelPendingDebouncedCloudSync("examResultAnalysis2026", uNo);
  }

  // v11.30 Patch 3: On Final Submit, await direct Cloudflare D1 PUT before showing success or allowing Logout!
  let cloudPutOk = true;
  let cloudPutErrMsg = "";
  if (markSubmitted) {
    window._raFinalSubmitInFlightV1130 = true;
    if (showMsg) {
      showToast("⏳ இறுதிச் சமர்ப்பிப்பு Cloud-இல் சேமிக்கப்படுகிறது... முடிந்தவுடன் உறுதிச் செய்தி வரும் (தயவுசெய்து Logout செய்ய வேண்டாம்)!", "#0284c7", true);
    }
    try {
      const _raStoreFull = getExamResultAnalysisStore();
      const _termsObj = {};
      Object.keys(_raStoreFull || {}).forEach(tk => {
        if (!tk.startsWith("_") && _raStoreFull[tk] && _raStoreFull[tk][uNo]) {
          _termsObj[tk] = _raStoreFull[tk][uNo];
        }
      });
      const _directRaPkt = {
        uNo: uNo,
        cm10: (_raStoreFull._classMasterByUNo && _raStoreFull._classMasterByUNo[uNo]) || null,
        cm12: (_raStoreFull._classMaster12ByUNo && _raStoreFull._classMaster12ByUNo[uNo]) || null,
        terms: _termsObj,
        updatedAt: _nowIso
      };
      const _uHdrs = { "Content-Type": "application/json" };
      const _uTok = (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                    (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      if (_uTok) { _uHdrs["Authorization"] = "Bearer " + _uTok; _uHdrs["X-CEOSVG-Token"] = _uTok; }
      if (typeof buildFirebaseEndpoint === "function") {
        const _putResp = await fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno/" + encodeURIComponent(uNo)), {
          method: "PUT",
          headers: _uHdrs,
          body: JSON.stringify(_directRaPkt)
        });
        if (!_putResp || !_putResp.ok) {
          cloudPutOk = false;
          cloudPutErrMsg = "HTTP " + (_putResp ? _putResp.status : "0");
        } else {
          if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
            window.__ceosvgD1CollCacheV982.delete("ceosvg_live/exam_result_analysis_by_uno");
          }
          if (typeof window.markRaUnsavedCloudV1082 === "function") window.markRaUnsavedCloudV1082(false);
        }
      }
    } catch (_d1FinalErr) {
      cloudPutOk = false;
      cloudPutErrMsg = (_d1FinalErr && _d1FinalErr.message) ? _d1FinalErr.message : "Network Error";
      console.warn("[v11.30 Direct D1 Final Submit PUT failed]", _d1FinalErr);
    } finally {
      window._raFinalSubmitInFlightV1130 = false;
    }

    if (!cloudPutOk) {
      renderSchoolMidTermModule();
      showToast(
        `⚠️ [${uNo}] இறுதிச் சமர்ப்பிப்பு Cloud-இல் சேமிக்கப்படவில்லை (${cloudPutErrMsg})! இணைய இணைப்பைச் சரிபார்த்து, Logout செய்யாமல் மீண்டும் 'Final Submit' பொத்தானை அழுத்தவும்.`,
        "#dc2626",
        true
      );
      return;
    }
  } else {
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] saved ${_activeMidTermTermKey} Result Analysis`, uNo);
    }
  }

  // v9.60 Priority 1: Immediately sync Final Submitted Result Analysis to Google Sheet (non-blocking)
  if (markSubmitted && typeof sendToAppsScript === "function") {
    try {
      const _passPct = (calc && calc.appeared && calc.appeared.t > 0)
        ? Number(((calc.passed.t / calc.appeared.t) * 100).toFixed(2))
        : 0;
      sendToAppsScript({
        action: "sync_exam_result_analysis_2026",
        uNo: uNo,
        std: String(_activeResultAnalysisStd || "10"),
        examTerm: _activeMidTermTermKey,
        targetSheetId: "1PC2YnAk-atKQPLUemHoOYWuZ7UOm4Sd9EzYM0hEdRXQ",
        isSubmitted: true,
        submittedAt: rec.submittedAt || "",
        submittedAtIso: rec.submittedAtIso || _nowIso,
        summary: {
          emis: (calc && calc.emis) ? calc.emis.t : 0,
          appeared: (calc && calc.appeared) ? calc.appeared.t : 0,
          passed: (calc && calc.passed) ? calc.passed.t : 0,
          failed: (calc && calc.failed) ? calc.failed.t : 0,
          passPct: _passPct
        },
        timestamp: _nowIso
      }).catch(() => {});
    } catch (e) {}
  }
  if (typeof updateLiveAutoSaveBadges === "function") {
    updateLiveAutoSaveBadges("SAVED");
  }
  renderSchoolMidTermModule();
  if (showMsg) {
    showToast(
      markSubmitted
        ? `🔒 [${uNo}] ${_activeResultAnalysisStd === "12" ? "12th" : "10th"} ${calc.termMeta.shortName} தேர்ச்சிப் பகுப்பாய்வு அறிக்கை (${_activeResultAnalysisStd === "12" ? "FORM-II & R1" : "FORM-I & Review"}) இறுதிச் சமர்ப்பிப்பு வெற்றிகரமாக Cloud-ல் சேமிக்கப்பட்டது!`
        : `💾 [${uNo}] தேர்ச்சிப் பகுப்பாய்வு விவரங்கள் சேமிக்கப்பட்டன!`,
      "#16a34a",
      true
    );
  }
}


// ============================================================================
// 10TH & 12TH VISUAL REVIEW REPORT BUILDERS (Matches 10_Review_ Report.pdf & 12_Review_HSS Report.pdf)
// ============================================================================
function getExamReviewReportMetaLabels(termKey, is12) {
  const map = {
    "2026_MIDTERM_1":     { bannerEn: is12 ? "12th First Mid-Term Test - July'2026" : "SSLC – First Mid-Term Test - Jul'2026", colShort: "1st Mid-Term Test", subShort: "1st Mid-Term" },
    "2026_QUARTERLY":     { bannerEn: is12 ? "12th Quarterly Examination - Sep'2026" : "SSLC – Quarterly Examination - Sep'2026", colShort: "Quarterly Exam", subShort: "Quarterly" },
    "2026_MIDTERM_2":     { bannerEn: is12 ? "12th Second Mid-Term Test - Nov'2026" : "SSLC – Second Mid-Term Test - Nov'2026", colShort: "2nd Mid-Term Test", subShort: "2nd Mid-Term" },
    "2026_HALF_YEARLY":   { bannerEn: is12 ? "12th Half-Yearly Examination - Dec'2026" : "SSLC – Half-Yearly Examination - Dec'2026", colShort: "Half-Yearly Exam", subShort: "Half-Yearly" },
    "2027_REVISION_1":    { bannerEn: is12 ? "12th First Revision Exam - Jan'2027" : "SSLC – First Revision Exam - Jan'2027", colShort: "1st Revision Test", subShort: "1st Revision" },
    "2027_REVISION_2":    { bannerEn: is12 ? "12th Second Revision Exam - Feb'2027" : "SSLC – Second Revision Exam - Feb'2027", colShort: "2nd Revision Test", subShort: "2nd Revision" },
    "2027_REVISION_3":    { bannerEn: is12 ? "12th Third Revision Exam - Feb'2027" : "SSLC – Third Revision Exam - Feb'2027", colShort: "3rd Revision Test", subShort: "3rd Revision" },
    "2027_SPECIAL_MODEL": { bannerEn: is12 ? "12th Special Model Exam - Mar'2027" : "SSLC – Special Model Exam - Mar'2027", colShort: "Special Model Exam", subShort: "Special Model" }
  };
  return map[termKey] || map["2026_QUARTERLY"];
}

function onSchoolReviewPrevPubInput(fieldKey, val) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const rec = getSchoolMidTermRecord(uNo, _activeMidTermTermKey, _activeResultAnalysisStd);
  rec[fieldKey] = String(val || "").trim();
  saveExamResultAnalysisStore();
  const previewBox = document.getElementById("raReviewReportSheetPreviewBox");
  if (previewBox) {
    const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, _activeResultAnalysisStd);
    previewBox.innerHTML = (calc.std === "12")
      ? build12thReviewReportExactHtml(calc, false)
      : build10thReviewReportExactHtml(calc, false);
  }
}

function build10thReviewReportExactHtml(calc, forPrint) {
  const s = calc.sch || {};
  const rec = calc.rec || {};
  const sub = calc.subStats || {};
  const lbl = getExamReviewReportMetaLabels(_activeMidTermTermKey, false);
  const blockStr = s.block ? (String(s.block).toLowerCase().includes("block") ? s.block : `${s.block} Block`) : "Sivagangai District";
  const passPctDisp = calc.appeared && calc.appeared.t > 0 ? `${Math.round(calc.passPctNum)}%` : "0%";
  const _admPub10 = (typeof window.getAdminPub3YrPassPctForSchoolV1002 === "function") ? window.getAdminPub3YrPassPctForSchoolV1002(s.uNo, "10") : null;
  const p25 = (_admPub10 && _admPub10.y2526) ? _admPub10.y2526 : (rec.prevPub25_26 !== undefined && rec.prevPub25_26 !== "" ? rec.prevPub25_26 : "-");
  const p24 = (_admPub10 && _admPub10.y2425) ? _admPub10.y2425 : (rec.prevPub24_25 !== undefined && rec.prevPub24_25 !== "" ? rec.prevPub24_25 : "-");
  const p23 = (_admPub10 && _admPub10.y2324) ? _admPub10.y2324 : (rec.prevPub23_24 !== undefined && rec.prevPub23_24 !== "" ? rec.prevPub23_24 : "-");
  const avg100Disp = calc.appeared && calc.appeared.t > 0 ? Math.round(calc.schoolAvgMark100) : 0;

  const numFont = "font-family:'Segoe UI',Arial,sans-serif; font-weight:900; letter-spacing:0px; white-space:nowrap;";
  const bdr = "border:1.5px solid #1e293b; text-align:center; vertical-align:middle;";

  const fiveSubjects = [
    { key: "TAMIL",   label: "TAMIL" },
    { key: "ENGLISH", label: "ENGLISH" },
    { key: "MATHS",   label: "MATHS" },
    { key: "SCIENCE", label: "SCIENCE" },
    { key: "SOCIAL",  label: "SOCIAL SCIENCE" }
  ];

  const singleSubRowsHtml = fiveSubjects.map((item, idx) => {
    const st = sub[item.key] || {};
    const val = st.singleSubFailed > 0 ? st.singleSubFailed : "";
    const rowBg = (idx % 2 === 0) ? "#f0fdf4" : "#dcfce7";
    return `
      <tr style="height:38px;">
        <td style="${bdr} background:${rowBg} !important; padding:5px 10px; text-align:left; font-weight:900; font-size:0.90rem; color:#0f172a; white-space:nowrap;">${item.label}</td>
        <td style="${bdr} background:${val !== '' ? '#fef08a' : rowBg} !important; padding:5px 8px; ${numFont} font-size:1.22rem; color:#dc2626;">${val}</td>
      </tr>
    `;
  }).join("");

  const rightSubRowsHtml = fiveSubjects.map((item, idx) => {
    const st = sub[item.key] || {};
    const rowBg = (idx % 2 === 0) ? "#eff6ff" : "#dbeafe";
    const appVal = st.appeared > 0 ? st.appeared : "";
    const failVal = st.failed > 0 ? st.failed : "";
    const passPctSub = st.appeared > 0 ? `${Math.round(((st.appeared - st.failed) / st.appeared) * 100)}%` : "";
    const r35_45Val = st.r35_45 > 0 ? st.r35_45 : "";
    const centVal = st.centum > 0 ? st.centum : "";
    const avgVal = st.appeared > 0 ? Math.round(st.avgMark) : "";
    const maxVal = st.appeared > 0 ? st.highestMark : "";
    return `
      <tr style="height:38px;">
        <td style="${bdr} background:#1e40af !important; color:#ffffff !important; padding:5px 10px; text-align:left; font-weight:900; font-size:0.88rem; white-space:nowrap;">${item.label}</td>
        <td style="${bdr} background:${rowBg} !important; padding:4px 6px; ${numFont} font-size:1.14rem; color:#0f172a;">${appVal}</td>
        <td style="${bdr} background:${failVal !== '' ? '#fef2f2' : rowBg} !important; padding:4px 6px; ${numFont} font-size:1.24rem; color:#dc2626;">${failVal}</td>
        <td style="${bdr} background:${rowBg} !important; padding:4px 6px; ${numFont} font-size:1.06rem; color:#15803d;">${passPctSub}</td>
        <td style="${bdr} background:${rowBg} !important; padding:4px 6px; ${numFont} font-size:1.16rem; color:#9a3412;">${r35_45Val}</td>
        <td style="${bdr} background:${centVal !== '' ? '#fef08a' : rowBg} !important; padding:4px 6px; ${numFont} font-size:1.16rem; color:#0f766e;">${centVal}</td>
        <td style="${bdr} background:${rowBg} !important; padding:4px 6px; ${numFont} font-size:1.18rem; color:#1e3a8a;">${avgVal}</td>
        <td style="${bdr} background:${rowBg} !important; padding:4px 6px; ${numFont} font-size:1.18rem; color:#5b21b6;">${maxVal}</td>
      </tr>
    `;
  }).join("");

  const totalCentums10 = fiveSubjects.reduce((acc, it) => acc + Number((sub[it.key] && sub[it.key].centum) || 0), 0);
  const total35_45_10 = fiveSubjects.reduce((acc, it) => acc + Number((sub[it.key] && sub[it.key].r35_45) || 0), 0);

  return `
    <div class="ra-report-sheet" style="background:#ffffff !important; color:#000000 !important; padding:${forPrint ? '8px 12px' : '14px 18px'}; border:${forPrint ? '2px solid #0f294a' : '2px solid #0f294a'}; border-radius:${forPrint ? '4px' : '12px'}; font-family:'Segoe UI',Arial,sans-serif; box-sizing:border-box;">
      <!-- Top Title Banner & Unique No -->
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid #0f294a; padding-bottom:8px; margin-bottom:10px;">
        <div style="background:#0f294a !important; color:#ffffff !important; padding:5px 12px; border-radius:6px; font-weight:900; font-size:0.84rem; letter-spacing:0.4px; white-space:nowrap;">
          SIVAGANGAI DISTRICT • SSLC (10th)
        </div>
        <div style="text-align:center; flex:1; padding:0 10px;">
          <div style="font-size:1.52rem; font-weight:900; color:#0b2e6b; line-height:1.15;">${escapeHtmlAttr(lbl.bannerEn)}</div>
          <div style="font-size:1.16rem; font-weight:900; color:#15803d; margin-top:2px;">RESULT ANALYSIS REVIEW REPORT — ${escapeHtmlAttr(blockStr)}</div>
        </div>
        <div style="background:#fef3c7 !important; border:2px solid #d97706; color:#92400e !important; padding:4px 12px; border-radius:6px; ${numFont} font-size:1.05rem;">
          U.NO : <span style="font-size:1.22rem; color:#000000;">${escapeHtmlAttr(s.uNo || "")}</span>
        </div>
      </div>

      <!-- Table 1: School Name, Pass %, Previous Public Exam Result, First Mark & Average Mark -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:10px; table-layout:fixed;">
        <colgroup>
          <col style="width:30%;">
          <col style="width:11%;">
          <col style="width:11%;">
          <col style="width:11%;">
          <col style="width:11%;">
          <col style="width:13%;">
          <col style="width:13%;">
        </colgroup>
        <tr>
          <td style="${bdr} background:#0f294a !important; color:#ffffff !important; padding:6px 8px; font-weight:900; font-size:0.96rem;">Name of the School</td>
          <td colspan="4" style="${bdr} background:#1e3a8a !important; color:#ffffff !important; padding:6px 8px; font-weight:900; font-size:1.02rem;">Pass Percentage (தேர்ச்சி %)</td>
          <td colspan="2" style="${bdr} background:#0f766e !important; color:#ffffff !important; padding:6px 8px; font-weight:900; font-size:0.96rem;">${escapeHtmlAttr(lbl.colShort)}</td>
        </tr>
        <tr>
          <td rowspan="3" style="${bdr} background:#fff7ed !important; padding:10px 12px; font-weight:900; font-size:1.06rem; color:#0f172a; line-height:1.35;">
            <div style="font-size:1.08rem; color:#0f294a; font-weight:900;">${escapeHtmlAttr(s.nameEn || "")}</div>
            ${s.nameTa ? `<div class="ra-ta" style="font-size:0.88rem; color:#334155; margin-top:4px; font-weight:700;">${escapeHtmlAttr(s.nameTa)}</div>` : ""}
          </td>
          <td rowspan="2" style="${bdr} background:#eff6ff !important; padding:5px 4px; font-weight:900; font-size:0.90rem; color:#1e3a8a; line-height:1.2;">${escapeHtmlAttr(lbl.subShort)}</td>
          <td colspan="3" style="${bdr} background:#fef3c7 !important; padding:5px 6px; font-weight:900; font-size:0.90rem; color:#92400e;">Previous Public Exam Result</td>
          <td rowspan="2" style="${bdr} background:#f0fdfa !important; padding:5px 6px; font-weight:900; font-size:0.90rem; color:#0f766e; line-height:1.2;">School<br>First Mark<br><span style="font-size:0.74rem; color:#475569;">(Out of 500)</span></td>
          <td rowspan="2" style="${bdr} background:#f0fdfa !important; padding:5px 6px; font-weight:900; font-size:0.90rem; color:#0f766e; line-height:1.2;">School<br>Average Mark<br><span style="font-size:0.74rem; color:#475569;">(Out of 100)</span></td>
        </tr>
        <tr>
          <td style="${bdr} background:#fffbeb !important; padding:4px; ${numFont} font-size:0.86rem; color:#0f172a;">2025-26</td>
          <td style="${bdr} background:#fffbeb !important; padding:4px; ${numFont} font-size:0.86rem; color:#0f172a;">2024-25</td>
          <td style="${bdr} background:#fffbeb !important; padding:4px; ${numFont} font-size:0.86rem; color:#0f172a;">2023-24</td>
        </tr>
        <tr style="height:42px;">
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.34rem; color:#1d4ed8;">${passPctDisp}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.20rem; color:#6d28d9;">${escapeHtmlAttr(p25)}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.20rem; color:#be123c;">${escapeHtmlAttr(p24)}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.20rem; color:#0f766e;">${escapeHtmlAttr(p23)}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.34rem; color:#0f172a;">${calc.schoolFirstMark || 0}</td>
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.34rem; color:#000000;">${avg100Disp}</td>
        </tr>
      </table>

      <!-- Table 2: Attendance, Appeared, Passed, Failed & Mark Range (100% Full Width) -->
      <table style="width:100%; margin:0 auto 10px auto; border-collapse:collapse; table-layout:fixed;">
        <colgroup>
          <col style="width:9.5%;">
          <col style="width:7.0%;">
          <col style="width:7.5%;">
          <col style="width:8.5%;">
          <col style="width:8.5%;">
          <col style="width:8.0%;">
          <col style="width:8.0%;">
          <col style="width:14.3%;">
          <col style="width:14.3%;">
          <col style="width:14.4%;">
        </colgroup>
        <tr>
          <td rowspan="2" style="${bdr} background:#f1f5f9 !important; padding:5px 4px; font-weight:900; font-size:0.86rem; line-height:1.18;">No. of<br>Students</td>
          <td rowspan="2" style="${bdr} background:#f1f5f9 !important; padding:5px 3px; font-weight:800; font-size:0.80rem; line-height:1.18;">Long<br>Absent</td>
          <td rowspan="2" style="${bdr} background:#fef2f2 !important; padding:5px 3px; font-weight:900; font-size:0.90rem; color:#dc2626;">Absent</td>
          <td rowspan="2" style="${bdr} background:#f1f5f9 !important; padding:5px 3px; font-weight:800; font-size:0.78rem; line-height:1.15;">Home<br>Based<br>Students</td>
          <td rowspan="2" style="${bdr} background:#eff6ff !important; padding:5px 3px; font-weight:900; font-size:0.88rem; color:#1e3a8a;">Appeared</td>
          <td rowspan="2" style="${bdr} background:#f0fdf4 !important; padding:5px 3px; font-weight:900; font-size:0.88rem; color:#15803d;">Passed</td>
          <td rowspan="2" style="${bdr} background:#fef2f2 !important; padding:5px 3px; font-weight:900; font-size:0.88rem; color:#dc2626;">Failed</td>
          <td colspan="3" style="${bdr} background:#1e293b !important; color:#ffffff !important; padding:4px 6px; font-weight:900; font-size:0.88rem; letter-spacing:0.4px;">MARK RANGE (மதிப்பெண் வீச்சு)</td>
        </tr>
        <tr>
          <td style="${bdr} background:#ffedd5 !important; padding:4px 4px; font-weight:900; font-size:0.82rem; line-height:1.15;">
            Below <span style="font-size:1.00rem;">60%</span><br>
            <span style="color:#c2410c; font-size:0.74rem;">( &lt;= 300 Marks )</span>
          </td>
          <td style="${bdr} background:#fef3c7 !important; padding:4px 4px; font-weight:900; font-size:0.82rem; line-height:1.15;">
            <span style="font-size:1.00rem;">60% to 80%</span><br>
            <span style="color:#b45309; font-size:0.74rem;">( 301 – 400 Marks )</span>
          </td>
          <td style="${bdr} background:#dcfce7 !important; padding:4px 4px; font-weight:900; font-size:0.82rem; line-height:1.15;">
            Above <span style="font-size:1.00rem;">80%</span><br>
            <span style="color:#15803d; font-size:0.74rem;">( 401 – 500 Marks )</span>
          </td>
        </tr>
        <tr style="height:40px;">
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.32rem;">${calc.emis.t}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.22rem;">${calc.la.t > 0 ? calc.la.t : ""}</td>
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.26rem; color:#dc2626;">${calc.ab.t > 0 ? calc.ab.t : ""}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.22rem;">${calc.hb && calc.hb.t > 0 ? calc.hb.t : ""}</td>
          <td style="${bdr} background:#eff6ff !important; ${numFont} font-size:1.32rem; color:#1e3a8a;">${calc.appeared.t}</td>
          <td style="${bdr} background:#f0fdf4 !important; ${numFont} font-size:1.32rem; color:#15803d;">${calc.passed.t}</td>
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.38rem; color:#dc2626;">${calc.failed.t}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.30rem;">${calc.totalMarkRanges.below60}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.30rem;">${calc.totalMarkRanges.r60_80}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.30rem; color:#15803d;">${calc.totalMarkRanges.above80}</td>
        </tr>
      </table>

      <!-- Bottom Section: 3 Side-by-Side Tables with Explicit Widths & Visible Header Colors -->
      <div style="display:flex; align-items:stretch; justify-content:space-between; gap:10px; width:100%;">
        <!-- Left Table: No.of Subjects Failed (6 rows total: 1 header + 5 rows) -->
        <table style="width:21%; flex:0 0 21%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:66%;">
            <col style="width:34%;">
          </colgroup>
          <tr style="height:42px;">
            <td style="${bdr} background:#334155 !important; color:#ffffff !important; padding:4px 6px; font-weight:900; font-size:0.82rem; line-height:1.18;">No. of Subjects<br>Failed</td>
            <td style="${bdr} background:#334155 !important; color:#ffffff !important; padding:4px 4px; font-weight:900; font-size:0.80rem; line-height:1.18;">No. of<br>Students</td>
          </tr>
          <tr style="height:38px;">
            <td style="${bdr} background:#fefce8 !important; padding:5px 8px; text-align:left; font-weight:900; font-size:0.90rem; white-space:nowrap;">Single Subject</td>
            <td style="${bdr} background:${calc.failedSubCounts.s1 > 0 ? '#fef08a' : '#ffffff'} !important; ${numFont} font-size:1.32rem; color:#dc2626;">${calc.failedSubCounts.s1 > 0 ? calc.failedSubCounts.s1 : ""}</td>
          </tr>
          <tr style="height:38px;">
            <td style="${bdr} background:#f8fafc !important; padding:5px 8px; text-align:left; font-weight:900; font-size:0.88rem; white-space:nowrap;">Two Subjects</td>
            <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.18rem;">${calc.failedSubCounts.s2 > 0 ? calc.failedSubCounts.s2 : ""}</td>
          </tr>
          <tr style="height:38px;">
            <td style="${bdr} background:#fefce8 !important; padding:5px 8px; text-align:left; font-weight:900; font-size:0.88rem; white-space:nowrap;">Three Subjects</td>
            <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.18rem;">${calc.failedSubCounts.s3 > 0 ? calc.failedSubCounts.s3 : ""}</td>
          </tr>
          <tr style="height:38px;">
            <td style="${bdr} background:#f8fafc !important; padding:5px 8px; text-align:left; font-weight:900; font-size:0.88rem; white-space:nowrap;">Four Subjects</td>
            <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.18rem;">${calc.failedSubCounts.s4 > 0 ? calc.failedSubCounts.s4 : ""}</td>
          </tr>
          <tr style="height:38px;">
            <td style="${bdr} background:#fef2f2 !important; padding:5px 8px; text-align:left; font-weight:900; font-size:0.88rem; color:#991b1b; white-space:nowrap;">ALL (5) Subjects</td>
            <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.22rem; color:#dc2626;">${calc.failedSubCounts.s5 > 0 ? calc.failedSubCounts.s5 : ""}</td>
          </tr>
        </table>

        <!-- Middle Table: Single Subject Failed Breakdown (6 rows total: 1 header + 5 subjects) -->
        <table style="width:22%; flex:0 0 22%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:66%;">
            <col style="width:34%;">
          </colgroup>
          <tr style="height:42px;">
            <td style="${bdr} background:#15803d !important; color:#ffffff !important; padding:4px 6px; text-align:center; font-weight:900; font-size:0.84rem; line-height:1.18;">Single Subject<br>Failed (பாடம்)</td>
            <td style="${bdr} background:#15803d !important; color:#ffffff !important; padding:4px 4px; text-align:center; font-weight:900; font-size:0.80rem; line-height:1.18;">No. of<br>Students</td>
          </tr>
          ${singleSubRowsHtml}
        </table>

        <!-- Right Table: 5 Subjects Detailed Performance (6 rows total: 1 header + 5 subjects) -->
        <table style="width:55%; flex:0 0 55%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:23%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
          </colgroup>
          <tr style="height:42px;">
            <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; padding:4px 8px; text-align:center; font-weight:900; font-size:0.88rem;">SUBJECT</td>
            <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:800; font-size:0.78rem; line-height:1.15;">No. of<br>Appear</td>
            <td style="${bdr} background:#991b1b !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:900; font-size:0.78rem; line-height:1.15;">No. of<br>Fail</td>
            <td style="${bdr} background:#15803d !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:900; font-size:0.78rem; line-height:1.15;">Pass<br>%</td>
            <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:800; font-size:0.78rem; line-height:1.15;">35–45<br>Marks</td>
            <td style="${bdr} background:#0f766e !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:900; font-size:0.78rem; line-height:1.15;">Centum<br>(100)</td>
            <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:800; font-size:0.78rem; line-height:1.15;">Average<br>Mark</td>
            <td style="${bdr} background:#4c1d95 !important; color:#ffffff !important; padding:4px 3px; text-align:center; font-weight:800; font-size:0.78rem; line-height:1.15;">Highest<br>Mark</td>
          </tr>
          ${rightSubRowsHtml}
        </table>
      </div>
    </div>
  `;
}

function build12thReviewReportExactHtml(calc, forPrint) {
  const s = calc.sch || {};
  const rec = calc.rec || {};
  const sub = calc.subStats || {};
  const lbl = getExamReviewReportMetaLabels(_activeMidTermTermKey, true);
  const blockStr = s.block ? (String(s.block).toLowerCase().includes("block") ? s.block : `${s.block} Block`) : "Sivagangai District";
  const passPctDisp = calc.appeared && calc.appeared.t > 0 ? `${Math.round(calc.passPctNum)}%` : "0%";
  const _admPub12 = (typeof window.getAdminPub3YrPassPctForSchoolV1002 === "function") ? window.getAdminPub3YrPassPctForSchoolV1002(s.uNo, "12") : null;
  const p25 = (_admPub12 && _admPub12.y2526) ? _admPub12.y2526 : (rec.prevPub25_26 !== undefined && rec.prevPub25_26 !== "" ? rec.prevPub25_26 : "-");
  const p24 = (_admPub12 && _admPub12.y2425) ? _admPub12.y2425 : (rec.prevPub24_25 !== undefined && rec.prevPub24_25 !== "" ? rec.prevPub24_25 : "-");
  const p23 = (_admPub12 && _admPub12.y2324) ? _admPub12.y2324 : (rec.prevPub23_24 !== undefined && rec.prevPub23_24 !== "" ? rec.prevPub23_24 : "-");
  const avg100Disp = calc.appeared && calc.appeared.t > 0 ? Math.round(calc.schoolAvgMark100) : 0;

  const numFont = "font-family:'Segoe UI',Arial,sans-serif; font-weight:900; letter-spacing:0px; white-space:nowrap;";
  const bdr = "border:1.4px solid #1e293b; text-align:center; vertical-align:middle;";
  const subBdr = "border:1.2px solid #334155; text-align:center; vertical-align:middle;";

  // v9.0: Dynamic 12th Subject List — shows ONLY subjects actually present in this school (Zero unused/generic placeholder rows)
  const CANONICAL_12TH_SUBJECTS = [
    { key: "LANG", label: "Language" },
    { key: "ENG",  label: "English" },
    { key: "MAT",  label: "Maths" },
    { key: "PHY",  label: "Physics" },
    { key: "CHE",  label: "Chemistry" },
    { key: "BIO",  label: "Biology" },
    { key: "BOT",  label: "Botany" },
    { key: "ZOO",  label: "Zoology" },
    { key: "CS",   label: "Com.Sci" },
    { key: "CA",   label: "Com.App" },
    { key: "HIS",  label: "History" },
    { key: "ECO",  label: "Economics" },
    { key: "COM",  label: "Commerce" },
    { key: "ACC",  label: "Accountancy" },
    { key: "AT",   label: "Adv. Tamil" },
    { key: "ES",   label: "Emp. Skill" },
    { key: "AGRI",    label: "Agri (Th)" },
    { key: "AGRI_PR", label: "Agri (Pr)" },
    { key: "BM",      label: "Bus. Maths" },
    { key: "BME",     label: "B.M.E" },
    { key: "ELEC_TH", label: "Elec. (Th)" },
    { key: "ELEC_PR", label: "Elec. (Pr)" },
    { key: "ELX_TH",  label: "Elx. (Th)" },
    { key: "ELX_PR",  label: "Elx. (Pr)" }
  ];
  const CANONICAL_KEY_SET = new Set(CANONICAL_12TH_SUBJECTS.map(x => x.key));

  // Helper to resolve real subject name if a school has a Vocational / Special subject stored under OTH1/OTH2 or custom key
  function resolveDynamic12thSubjectLabel(key) {
    const found = CANONICAL_12TH_SUBJECTS.find(x => x.key === key);
    if (found) return found.label;
    const secs = Array.isArray(rec.sections) ? rec.sections : [];
    for (const sec of secs) {
      const gc = String(sec && sec.groupCode || "").toUpperCase();
      if (key === "OTH1" || key === "OTH2") {
        if (gc.includes("MICRO")) return "Micro-Biology";
        if (gc.includes("BIO-CHEM") || gc.includes("BIOCHEM")) return "Bio-Chemistry";
        if (gc.includes("NURSING")) return key === "OTH1" ? "Nursing (Th)" : "Nursing (Pr)";
        if (gc.includes("OFFICE") || gc.includes("TYPO")) return key === "OTH1" ? "Office Mgmt" : "Typography";
        if (gc.includes("ELECTRICAL")) return key === "OTH1" ? "Elec. Theory" : "Elec. Pract.";
        if (gc.includes("ELECTRONICS")) return key === "OTH1" ? "Elx. Theory" : "Elx. Pract.";
        if (gc.includes("AUTO")) return key === "OTH1" ? "Auto. Theory" : "Auto. Pract.";
        if (gc.includes("TEXTILE")) return key === "OTH1" ? "Textile Tech" : "Textile Pr.";
        if (gc.includes("HOME")) return "Home Science";
        if (gc.includes("NUTRI")) return "Nutrition";
        if (gc.includes("STAT")) return "Statistics";
        if (gc.includes("GEO")) return "Geography";
        if (gc.includes("POL")) return "Pol. Science";
      }
    }
    if (typeof HSC12_SUBJECT_MAP !== "undefined" && HSC12_SUBJECT_MAP[key]) {
      const raw = String(HSC12_SUBJECT_MAP[key].labelEn || HSC12_SUBJECT_MAP[key].shortEn || key).replace(/\n/g, " ");
      if (!/^Others/i.test(raw)) return raw;
    }
    return key === "OTH1" ? "Voc. Theory" : (key === "OTH2" ? "Voc. Practical" : key);
  }

  // Collect subjects actually belonging to this school:
  // 1) Any subject with appeared/student count > 0 in calc.subStats
  // 2) Any subject configured in this school's 12th sections (excluding unused OTH1/OTH2)
  const schoolConfiguredKeys = new Set();
  const secsList = Array.isArray(rec.sections) ? rec.sections : [];
  if (secsList.length > 0 || (calc.appeared && calc.appeared.t > 0)) {
    schoolConfiguredKeys.add("LANG");
    schoolConfiguredKeys.add("ENG");
  }
  secsList.forEach(sec => {
    if (sec && Array.isArray(sec.groupSubjects)) {
      sec.groupSubjects.forEach(gk => {
        const cleanGk = String(gk || "").trim();
        if (cleanGk && cleanGk !== "OTH1" && cleanGk !== "OTH2") {
          schoolConfiguredKeys.add(cleanGk);
        }
      });
    }
  });

  const active12thSubjects = [];
  const addedKeys = new Set();

  // First add canonical subjects in standard academic order if present in this school
  CANONICAL_12TH_SUBJECTS.forEach(item => {
    const st = sub[item.key] || {};
    const hasStu = (st.appeared > 0 || st.stuCount > 0);
    if (hasStu || schoolConfiguredKeys.has(item.key)) {
      active12thSubjects.push({ key: item.key, label: item.label });
      addedKeys.add(item.key);
    }
  });

  // Then append any additional real subject (e.g., Vocational / Micro-Biology / custom) ONLY if it has actual students (> 0)
  Object.keys(sub).forEach(k => {
    if (addedKeys.has(k)) return;
    const st = sub[k] || {};
    if (st.appeared > 0 || st.stuCount > 0) {
      active12thSubjects.push({ key: k, label: resolveDynamic12thSubjectLabel(k) });
      addedKeys.add(k);
    }
  });

  // Fallback if a brand-new school has zero sections and zero marks entered yet
  if (active12thSubjects.length === 0) {
    active12thSubjects.push(
      { key: "LANG", label: "Language" },
      { key: "ENG",  label: "English" }
    );
  }

  const useSingleSubjectTable = active12thSubjects.length <= 6;
  const splitIdx = useSingleSubjectTable ? active12thSubjects.length : Math.ceil(active12thSubjects.length / 2);
  const dynamicLeftSubjects = active12thSubjects.slice(0, splitIdx);
  const dynamicRightSubjects = useSingleSubjectTable ? [] : active12thSubjects.slice(splitIdx);
  // v9.0 Auto-Fill A4 Landscape Height: expands row height for fewer subjects & compacts cleanly for many subjects
  const rowsPerSubTable = Math.max(1, dynamicLeftSubjects.length);
  const targetDataHeightPx = 372; // Optimal printable A4 Landscape bottom-zone height
  const computedSubRowPx = Math.max(21, Math.min(72, Math.floor(targetDataHeightPx / rowsPerSubTable)));
  const dynRowHeight = `${computedSubRowPx}px`;
  const dynSubLabelFont = computedSubRowPx >= 48 ? "0.96rem" : (computedSubRowPx >= 36 ? "0.88rem" : (computedSubRowPx >= 28 ? "0.82rem" : "0.74rem"));
  const dynSubNumFont = computedSubRowPx >= 48 ? "1.14rem" : (computedSubRowPx >= 36 ? "1.04rem" : (computedSubRowPx >= 28 ? "0.96rem" : "0.86rem"));
  const dynSubPadY = computedSubRowPx >= 44 ? "4px" : (computedSubRowPx >= 28 ? "2px" : "1px");
  const failedBoxTotalPx = Math.max(264, Math.min(372, computedSubRowPx * rowsPerSubTable));
  const failedRowPx = Math.floor(failedBoxTotalPx / 6);
  const failedRowH = `${failedRowPx}px`;
  const failedLastRowH = `${failedBoxTotalPx - (failedRowPx * 5)}px`;

  const render12SubTableRows = (subList, tintColor, subColBg) => {
    return subList.map((item, idx) => {
      const st = sub[item.key] || {};
      const hasStu = st.appeared > 0 || st.stuCount > 0;
      const stuCnt = hasStu ? (st.appeared || st.stuCount) : "";
      const failVal = (hasStu && st.failed > 0) ? st.failed : "";
      const s1Val = (hasStu && st.singleSubFailed > 0) ? st.singleSubFailed : "";
      const r35_60Val = (hasStu && st.r35_60 > 0) ? st.r35_60 : "";
      const avgVal = (hasStu && st.appeared > 0) ? Math.round(st.avgMark) : "";
      const firstVal = (hasStu && st.appeared > 0) ? st.highestMark : "";
      const centVal = (hasStu && st.centum > 0) ? st.centum : "";
      const cellBg = (idx % 2 === 1) ? tintColor : "#ffffff";

      return `
        <tr style="height:${dynRowHeight};">
          <td style="${subBdr} background:${subColBg} !important; padding:${dynSubPadY} 7px; text-align:left; font-weight:900; font-size:${dynSubLabelFont}; color:#0f172a; white-space:nowrap;">${escapeHtmlAttr(item.label)}</td>
          <td style="${subBdr} background:${cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#000000;">${stuCnt}</td>
          <td style="${subBdr} background:${failVal !== '' ? '#fef2f2' : cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#dc2626;">${failVal}</td>
          <td style="${subBdr} background:${s1Val !== '' ? '#fef08a' : cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#1d4ed8;">${s1Val}</td>
          <td style="${subBdr} background:${cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#15803d;">${r35_60Val}</td>
          <td style="${subBdr} background:${cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#7e22ce;">${avgVal}</td>
          <td style="${subBdr} background:${cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#1e3a8a;">${firstVal}</td>
          <td style="${subBdr} background:${centVal !== '' ? '#fef08a' : cellBg} !important; padding:${dynSubPadY} 2px; ${numFont} font-size:${dynSubNumFont}; color:#0f766e;">${centVal}</td>
        </tr>
      `;
    }).join("");
  };

  const subjectTablesHtml = useSingleSubjectTable
    ? `
        <!-- Single Dynamic Subject Table (<= 6 subjects offered in this school) -->
        <table style="width:84%; flex:1 1 84%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:23%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
          </colgroup>
          <tr style="height:36px;">
            <td style="${subBdr} background:#1e3a8a !important; color:#ffffff !important; padding:2px 8px; text-align:left; font-weight:900; font-size:0.82rem; white-space:nowrap;">SUBJECT (${active12thSubjects.length})</td>
            <td style="${subBdr} background:#1e3a8a !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.74rem; line-height:1.12; white-space:nowrap;">No. of<br>Stu.</td>
            <td style="${subBdr} background:#991b1b !important; color:#ffffff !important; padding:2px; font-weight:900; font-size:0.74rem; line-height:1.12; white-space:nowrap;">No. of<br>Fail</td>
            <td style="${subBdr} background:#1d4ed8 !important; color:#ffffff !important; padding:2px; font-weight:900; font-size:0.74rem; line-height:1.12; white-space:nowrap;">Single<br>Fail</td>
            <td style="${subBdr} background:#15803d !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.74rem; line-height:1.12; white-space:nowrap;">35–60<br>Marks</td>
            <td style="${subBdr} background:#6d28d9 !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.74rem; line-height:1.12; white-space:nowrap;">Avg.<br>Mark</td>
            <td style="${subBdr} background:#1e3a8a !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.74rem; line-height:1.12; white-space:nowrap;">First<br>Mark</td>
            <td style="${subBdr} background:#0f766e !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.74rem; line-height:1.12; white-space:nowrap;">No. of<br>Centum</td>
          </tr>
          ${render12SubTableRows(dynamicLeftSubjects, "#e2e8f0", "#eff6ff")}
        </table>
      `
    : `
        <!-- Dynamic Left Subject Table -->
        <table style="width:42%; flex:0 0 42%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:22%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:12%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
          </colgroup>
          <tr style="height:36px;">
            <td style="${subBdr} background:#1e3a8a !important; color:#ffffff !important; padding:2px 6px; text-align:left; font-weight:900; font-size:0.78rem; white-space:nowrap;">SUBJECT</td>
            <td style="${subBdr} background:#1e3a8a !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">No. of<br>Stu.</td>
            <td style="${subBdr} background:#991b1b !important; color:#ffffff !important; padding:2px; font-weight:900; font-size:0.70rem; line-height:1.12; white-space:nowrap;">No. of<br>Fail</td>
            <td style="${subBdr} background:#1d4ed8 !important; color:#ffffff !important; padding:2px; font-weight:900; font-size:0.70rem; line-height:1.12; white-space:nowrap;">Single<br>Fail</td>
            <td style="${subBdr} background:#15803d !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">35–60<br>Marks</td>
            <td style="${subBdr} background:#6d28d9 !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">Avg.<br>Mark</td>
            <td style="${subBdr} background:#1e3a8a !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">First<br>Mark</td>
            <td style="${subBdr} background:#0f766e !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">No. of<br>Centum</td>
          </tr>
          ${render12SubTableRows(dynamicLeftSubjects, "#e2e8f0", "#eff6ff")}
        </table>

        <!-- Dynamic Right Subject Table -->
        <table style="width:42%; flex:0 0 42%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:23%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
            <col style="width:11%;">
          </colgroup>
          <tr style="height:36px;">
            <td style="${subBdr} background:#0f766e !important; color:#ffffff !important; padding:2px 6px; text-align:left; font-weight:900; font-size:0.78rem; white-space:nowrap;">SUBJECT</td>
            <td style="${subBdr} background:#0f766e !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">No. of<br>Stu.</td>
            <td style="${subBdr} background:#991b1b !important; color:#ffffff !important; padding:2px; font-weight:900; font-size:0.70rem; line-height:1.12; white-space:nowrap;">No. of<br>Fail</td>
            <td style="${subBdr} background:#1d4ed8 !important; color:#ffffff !important; padding:2px; font-weight:900; font-size:0.70rem; line-height:1.12; white-space:nowrap;">Single<br>Fail</td>
            <td style="${subBdr} background:#15803d !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">35–60<br>Marks</td>
            <td style="${subBdr} background:#6d28d9 !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">Avg.<br>Mark</td>
            <td style="${subBdr} background:#0f766e !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">First<br>Mark</td>
            <td style="${subBdr} background:#0369a1 !important; color:#ffffff !important; padding:2px; font-weight:800; font-size:0.70rem; line-height:1.12; white-space:nowrap;">No. of<br>Centum</td>
          </tr>
          ${render12SubTableRows(dynamicRightSubjects, "#dcfce7", "#f0fdf4")}
        </table>
      `;

  return `
    <div class="ra-report-sheet" style="background:#ffffff !important; color:#000000 !important; padding:${forPrint ? '6px 10px' : '12px 16px'}; border:${forPrint ? '2px solid #311068' : '2px solid #4c1d95'}; border-radius:${forPrint ? '4px' : '12px'}; font-family:'Segoe UI',Arial,sans-serif; box-sizing:border-box;">
      <!-- Top Title Banner & Unique No -->
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid #4c1d95; padding-bottom:6px; margin-bottom:8px;">
        <div style="background:#3b0764 !important; color:#ffffff !important; padding:4px 12px; border-radius:6px; font-weight:900; font-size:0.82rem; letter-spacing:0.4px; white-space:nowrap;">
          SIVAGANGAI DISTRICT • HSC (+2)
        </div>
        <div style="text-align:center; flex:1; padding:0 10px;">
          <div style="font-size:1.44rem; font-weight:900; color:#b45309; line-height:1.15;">${escapeHtmlAttr(lbl.bannerEn)}</div>
          <div style="font-size:1.12rem; font-weight:900; color:#9a3412; margin-top:2px;">RESULT ANALYSIS R1 — ${escapeHtmlAttr(blockStr)}</div>
        </div>
        <div style="background:#fef3c7 !important; border:2px solid #d97706; color:#92400e !important; padding:4px 12px; border-radius:6px; ${numFont} font-size:1.02rem;">
          U.NO : <span style="font-size:1.18rem; color:#000000;">${escapeHtmlAttr(s.uNo || "")}</span>
        </div>
      </div>

      <!-- Table 1: School Name, Pass Percentage, Previous Public Exam Result, Stream First Marks & Average Mark -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:8px; table-layout:fixed;">
        <colgroup>
          <col style="width:28%;">
          <col style="width:12%;">
          <col style="width:10.5%;">
          <col style="width:10.5%;">
          <col style="width:10.5%;">
          <col style="width:9.5%;">
          <col style="width:9.5%;">
          <col style="width:9.5%;">
        </colgroup>
        <tr>
          <td style="${bdr} background:#1e1b4b !important; color:#ffffff !important; padding:4px 6px; font-weight:900; font-size:0.88rem;">Name of the School</td>
          <td colspan="4" style="${bdr} background:#3b0764 !important; color:#ffffff !important; padding:4px 6px; font-weight:900; font-size:0.94rem;">Pass Percentage (தேர்ச்சி %)</td>
          <td colspan="3" style="${bdr} background:#0f766e !important; color:#ffffff !important; padding:4px 6px; font-weight:900; font-size:0.90rem;">${escapeHtmlAttr(lbl.colShort)}</td>
        </tr>
        <tr>
          <td rowspan="3" style="${bdr} background:#faf5ff !important; padding:6px 8px; font-weight:900; font-size:0.94rem; line-height:1.28;">
            <div style="color:#1e1b4b; font-weight:900;">${escapeHtmlAttr(s.nameEn || "")}</div>
            ${s.nameTa ? `<div class="ra-ta" style="font-size:0.78rem; color:#334155; margin-top:3px; font-weight:700;">${escapeHtmlAttr(s.nameTa)}</div>` : ""}
          </td>
          <td rowspan="2" style="${bdr} background:#f5f3ff !important; padding:4px; font-weight:900; font-size:0.84rem; color:#4c1d95;">${escapeHtmlAttr(lbl.colShort)}</td>
          <td colspan="3" style="${bdr} background:#fef3c7 !important; padding:4px; font-weight:900; font-size:0.82rem; color:#92400e;">Previous Public Exam Result</td>
          <td colspan="2" style="${bdr} background:#f0fdfa !important; padding:4px; font-weight:900; font-size:0.84rem; color:#0f766e;">School First Mark (/600)</td>
          <td rowspan="2" style="${bdr} background:#f0fdfa !important; padding:4px; font-weight:900; font-size:0.80rem; color:#0f766e; line-height:1.15;">School<br>Average<br>Mark (/100)</td>
        </tr>
        <tr>
          <td style="${bdr} background:#fffbeb !important; padding:3px; ${numFont} font-size:0.78rem;">2025-26</td>
          <td style="${bdr} background:#fffbeb !important; padding:3px; ${numFont} font-size:0.78rem;">2024-25</td>
          <td style="${bdr} background:#fffbeb !important; padding:3px; ${numFont} font-size:0.78rem;">2023-24</td>
          <td style="${bdr} background:#eff6ff !important; padding:3px; font-weight:900; font-size:0.75rem; color:#1e40af; line-height:1.12;">Science<br>Stream</td>
          <td style="${bdr} background:#ecfeff !important; padding:3px; font-weight:900; font-size:0.75rem; color:#0e7490; line-height:1.12;">Arts<br>Stream</td>
        </tr>
        <tr style="height:34px;">
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.22rem; color:#1e1b4b;">${passPctDisp}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.06rem; color:#1d4ed8;">${escapeHtmlAttr(p25)}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.06rem; color:#be185d;">${escapeHtmlAttr(p24)}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.06rem; color:#7e22ce;">${escapeHtmlAttr(p23)}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.18rem; color:#1d4ed8;">${calc.firstMarkScience > 0 ? calc.firstMarkScience : ""}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.18rem; color:#0e7490;">${calc.firstMarkArts > 0 ? calc.firstMarkArts : ""}</td>
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.20rem; color:#000000;">${avg100Disp}</td>
        </tr>
      </table>

      <!-- Table 2: Attendance, Appear, Pass, Fail & Mark Range (100% Full Width) -->
      <table style="width:100%; margin:0 auto 8px auto; border-collapse:collapse; table-layout:fixed;">
        <colgroup>
          <col style="width:10%;">
          <col style="width:7.5%;">
          <col style="width:8%;">
          <col style="width:9.5%;">
          <col style="width:9%;">
          <col style="width:8%;">
          <col style="width:16%;">
          <col style="width:16%;">
          <col style="width:16%;">
        </colgroup>
        <tr>
          <td rowspan="2" style="${bdr} background:#f1f5f9 !important; padding:4px; font-weight:900; font-size:0.82rem; line-height:1.15;">No. of<br>Students</td>
          <td rowspan="2" style="${bdr} background:#f1f5f9 !important; padding:4px; font-weight:800; font-size:0.78rem; line-height:1.15;">Long<br>Absent</td>
          <td rowspan="2" style="${bdr} background:#fef2f2 !important; padding:4px; font-weight:900; font-size:0.86rem; color:#dc2626;">Absent</td>
          <td rowspan="2" style="${bdr} background:#eff6ff !important; padding:4px; font-weight:900; font-size:0.92rem; color:#1e3a8a;">Appear</td>
          <td rowspan="2" style="${bdr} background:#f0fdf4 !important; padding:4px; font-weight:900; font-size:0.92rem; color:#15803d;">Pass</td>
          <td rowspan="2" style="${bdr} background:#fef2f2 !important; padding:4px; font-weight:900; font-size:0.92rem; color:#dc2626;">Fail</td>
          <td colspan="3" style="${bdr} background:#1e293b !important; color:#ffffff !important; padding:3px; font-weight:900; font-size:0.88rem; letter-spacing:0.4px;">MARK RANGE (மதிப்பெண் வீச்சு)</td>
        </tr>
        <tr>
          <td style="${bdr} background:#ffedd5 !important; padding:3px; font-weight:900; font-size:0.78rem; line-height:1.12;">
            Below 60% <span style="color:#c2410c; font-size:0.70rem;">( &lt;= 360 Marks )</span>
          </td>
          <td style="${bdr} background:#fef3c7 !important; padding:3px; font-weight:900; font-size:0.78rem; line-height:1.12;">
            60% to 80% <span style="color:#b45309; font-size:0.70rem;">( 361 – 480 Marks )</span>
          </td>
          <td style="${bdr} background:#dcfce7 !important; padding:3px; font-weight:900; font-size:0.78rem; line-height:1.12;">
            Above 80% <span style="color:#15803d; font-size:0.70rem;">( 481 – 600 Marks )</span>
          </td>
        </tr>
        <tr style="height:32px;">
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.18rem;">${calc.emis.t}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.10rem;">${calc.la.t > 0 ? calc.la.t : ""}</td>
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.14rem; color:#dc2626;">${calc.ab.t > 0 ? calc.ab.t : ""}</td>
          <td style="${bdr} background:#eff6ff !important; ${numFont} font-size:1.18rem; color:#1e3a8a;">${calc.appeared.t}</td>
          <td style="${bdr} background:#f0fdf4 !important; ${numFont} font-size:1.18rem; color:#15803d;">${calc.passed.t}</td>
          <td style="${bdr} background:#fef08a !important; ${numFont} font-size:1.22rem; color:#dc2626;">${calc.failed.t}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.16rem;">${calc.totalMarkRanges.below60}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.16rem;">${calc.totalMarkRanges.r60_80}</td>
          <td style="${bdr} background:#ffffff !important; ${numFont} font-size:1.16rem; color:#15803d;">${calc.totalMarkRanges.above80}</td>
        </tr>
      </table>

      <!-- Bottom Section (v9.0 Dynamic): Left Failed Subjects Box (15%) + Dynamic School Subjects (84%) -->
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px; width:100%;">
        <!-- Left Table: No.of Subjects Failed -->
        <table style="width:15%; flex:0 0 15%; border-collapse:collapse; table-layout:fixed;">
          <colgroup>
            <col style="width:62%;">
            <col style="width:38%;">
          </colgroup>
          <tr style="height:36px;">
            <td style="${subBdr} background:#334155 !important; color:#ffffff !important; padding:3px; font-weight:900; font-size:0.74rem; line-height:1.12;">No. of<br>Subjects<br>Failed</td>
            <td style="${subBdr} background:#334155 !important; color:#ffffff !important; padding:3px; font-weight:900; font-size:0.72rem; line-height:1.12;">No. of<br>Students</td>
          </tr>
          <tr style="height:${failedRowH};">
            <td style="${subBdr} background:#fefce8 !important; padding:3px 5px; text-align:left; font-weight:900; font-size:0.76rem; line-height:1.15;"><span style="background:#fef08a !important; padding:0 3px;">Single</span><br>Subject</td>
            <td style="${subBdr} background:${calc.failedSubCounts.s1 > 0 ? '#fef08a' : '#ffffff'} !important; ${numFont} font-size:1.24rem; color:#dc2626;">${calc.failedSubCounts.s1 > 0 ? calc.failedSubCounts.s1 : ""}</td>
          </tr>
          <tr style="height:${failedRowH};">
            <td style="${subBdr} background:#f8fafc !important; padding:3px 5px; text-align:left; font-weight:900; font-size:0.76rem; line-height:1.15;"><span style="background:#fef08a !important; padding:0 3px;">2</span><br>Subjects</td>
            <td style="${subBdr} background:#ffffff !important; ${numFont} font-size:1.05rem;">${calc.failedSubCounts.s2 > 0 ? calc.failedSubCounts.s2 : ""}</td>
          </tr>
          <tr style="height:${failedRowH};">
            <td style="${subBdr} background:#fefce8 !important; padding:3px 5px; text-align:left; font-weight:900; font-size:0.76rem; line-height:1.15;"><span style="background:#fef08a !important; padding:0 3px;">3</span><br>Subjects</td>
            <td style="${subBdr} background:#ffffff !important; ${numFont} font-size:1.05rem;">${calc.failedSubCounts.s3 > 0 ? calc.failedSubCounts.s3 : ""}</td>
          </tr>
          <tr style="height:${failedRowH};">
            <td style="${subBdr} background:#f8fafc !important; padding:3px 5px; text-align:left; font-weight:900; font-size:0.76rem; line-height:1.15;"><span style="background:#fef08a !important; padding:0 3px;">4</span><br>Subjects</td>
            <td style="${subBdr} background:#ffffff !important; ${numFont} font-size:1.05rem;">${calc.failedSubCounts.s4 > 0 ? calc.failedSubCounts.s4 : ""}</td>
          </tr>
          <tr style="height:${failedRowH};">
            <td style="${subBdr} background:#fefce8 !important; padding:3px 5px; text-align:left; font-weight:900; font-size:0.76rem; line-height:1.15;"><span style="background:#fef08a !important; padding:0 3px;">5</span><br>Subjects</td>
            <td style="${subBdr} background:#ffffff !important; ${numFont} font-size:1.05rem;">${calc.failedSubCounts.s5 > 0 ? calc.failedSubCounts.s5 : ""}</td>
          </tr>
          <tr style="height:${failedLastRowH};">
            <td style="${subBdr} background:#fef2f2 !important; padding:3px 5px; text-align:left; font-weight:900; font-size:0.76rem; color:#991b1b; line-height:1.15;"><span style="background:#fef08a !important; padding:0 3px;">ALL (6)</span><br>Subjects</td>
            <td style="${subBdr} background:#ffffff !important; ${numFont} font-size:1.18rem; color:#dc2626;">${calc.failedSubCounts.s6 > 0 ? calc.failedSubCounts.s6 : ""}</td>
          </tr>
        </table>

        ${subjectTablesHtml}
      </div>
    </div>
  `;
}

function renderSchoolReviewReportPane(calc) {
  const pane = document.getElementById("mtSubPaneReview");
  if (!pane) return;
  const rec = calc.rec || {};
  const is12 = (calc.std === "12");
  const _uNoRev = String((calc.school && calc.school.uNo) || rec.uNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  const _admPubPane = (typeof window.getAdminPub3YrPassPctForSchoolV1002 === "function") ? window.getAdminPub3YrPassPctForSchoolV1002(_uNoRev, is12 ? "12" : "10") : null;
  const p25 = (_admPubPane && _admPubPane.y2526) ? _admPubPane.y2526 : (rec.prevPub25_26 !== undefined && rec.prevPub25_26 !== "" ? rec.prevPub25_26 : "-");
  const p24 = (_admPubPane && _admPubPane.y2425) ? _admPubPane.y2425 : (rec.prevPub24_25 !== undefined && rec.prevPub24_25 !== "" ? rec.prevPub24_25 : "-");
  const p23 = (_admPubPane && _admPubPane.y2324) ? _admPubPane.y2324 : (rec.prevPub23_24 !== undefined && rec.prevPub23_24 !== "" ? rec.prevPub23_24 : "-");

  pane.innerHTML = `
    <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:10px; padding:10px 14px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="font-size:0.84rem; font-weight:900; color:#92400e;">🏆 முந்தைய 3 ஆண்டுப் பொதுத்தேர்வு தேர்ச்சி % (Previous Public Exam Result):</span>
        <label style="display:inline-flex; align-items:center; gap:4px; font-size:0.78rem; font-weight:900; color:#1e3a8a;">
          2025-26:
          <input type="text" class="form-control" style="width:72px; height:28px; padding:2px 6px; font-weight:900; text-align:center;" value="${escapeHtmlAttr(p25)}" oninput="onSchoolReviewPrevPubInput('prevPub25_26', this.value)">
        </label>
        <label style="display:inline-flex; align-items:center; gap:4px; font-size:0.78rem; font-weight:900; color:#9d174d;">
          2024-25:
          <input type="text" class="form-control" style="width:72px; height:28px; padding:2px 6px; font-weight:900; text-align:center;" value="${escapeHtmlAttr(p24)}" oninput="onSchoolReviewPrevPubInput('prevPub24_25', this.value)">
        </label>
        <label style="display:inline-flex; align-items:center; gap:4px; font-size:0.78rem; font-weight:900; color:#0f766e;">
          2023-24:
          <input type="text" class="form-control" style="width:72px; height:28px; padding:2px 6px; font-weight:900; text-align:center;" value="${escapeHtmlAttr(p23)}" oninput="onSchoolReviewPrevPubInput('prevPub23_24', this.value)">
        </label>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('REVIEW', null, this)" style="background:#d97706; border-color:#b45309; color:#ffffff; font-weight:900; padding:6px 14px;">
          📥 ${is12 ? "12th R1" : "10th Review Report"} PDF (Landscape) பதிவிறக்கு
        </button>
        <button type="button" class="btn btn-success btn-sm" onclick="confirmAndFinalSubmitSchoolResultAnalysis()" style="background:${rec.isSubmitted ? '#15803d' : '#0f766e'}; border-color:#0f766e; color:#ffffff; font-weight:900; padding:6px 14px;">
          ${rec.isSubmitted ? '🔒 சமர்ப்பிக்கப்பட்டது (Re-Submit)' : '✅ இறுதிச் சமர்ப்பிப்பு (Final Submit)'}
        </button>
      </div>
    </div>
    <div id="raReviewReportSheetPreviewBox">
      ${is12 ? build12thReviewReportExactHtml(calc, false) : build10thReviewReportExactHtml(calc, false)}
    </div>
  `;
}

async function downloadSchoolMidTermFormsPdfLandscape(mode, explicitUNo, btnEl) {
  const uNo = String(explicitUNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  if (!uNo) return;
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, _activeResultAnalysisStd);
  if (typeof html2canvas === "undefined" && typeof html2pdf === "undefined") {
    printSchoolMidTermFormsA4(mode, uNo);
    return;
  }

  const origBtnHtml = btnEl ? btnEl.innerHTML : "";
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = "⏳ PDF தயாராகிறது...";
  }

  const is12 = (calc.std === "12");
  const safeSchoolName = String(calc.sch.nameEn || ("School_" + uNo)).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 32);
  const fPrefix = is12 ? "FORM_II" : "FORM_I";
  const modeSuffix = mode === "REVIEW" ? (is12 ? "R1" : "Review_Report") : (mode === "F1_1" ? `${fPrefix}_1` : (mode === "F1_2" ? `${fPrefix}_2` : `${fPrefix}_1_and_2`));
  const pdfFilename = `[${uNo}]_${safeSchoolName}_${is12 ? "12th" : "10th"}_${_activeMidTermTermKey}_${modeSuffix}_Landscape.pdf`;

  const pageHtmlBlocks = [];
  if (mode === "REVIEW") {
    pageHtmlBlocks.push(is12 ? build12thReviewReportExactHtml(calc, true) : build10thReviewReportExactHtml(calc, true));
  }
  if (mode === "F1_1" || mode === "BOTH") {
    pageHtmlBlocks.push(buildMidTermForm1_1ExactHtml(calc, true));
  }
  if (mode === "F1_2" || mode === "BOTH") {
    const rowsList = calc.f2Rows.slice();
    // v6.8: Only include rows with actual teacher/subject details (no blank rows)
    if (rowsList.length <= 12) {
      pageHtmlBlocks.push(
        is12
          ? build12thForm2_2SinglePageTableHtml(calc, rowsList, 0, 1, true)
          : buildMidTermForm1_2SinglePageTableHtml(calc, rowsList, 0, 1, true)
      );
    } else {
      const chunkSize = 10;
      const chunks = [];
      for (let i = 0; i < rowsList.length; i += chunkSize) {
        chunks.push(rowsList.slice(i, i + chunkSize));
      }
      chunks.forEach((chunk, idx) => {
        pageHtmlBlocks.push(
          is12
            ? build12thForm2_2SinglePageTableHtml(calc, chunk, idx, chunks.length, true)
            : buildMidTermForm1_2SinglePageTableHtml(calc, chunk, idx, chunks.length, true)
        );
      });
    }
  }

  // Render inside an unclipped 1180px wide container at left:0, top:0 (behind viewport)
  // NEVER call html2pdf().toContainer(), which defaults to Portrait 816px and clips the right 25% of the table!
  const RENDER_WIDTH_PX = 1180;
  const tempContainer = document.createElement("div");
  tempContainer.id = "ceosvgPdfCapWrapV1209_" + Date.now();
  tempContainer.style.cssText = `position:absolute; left:0; top:0; margin:0; padding:0; width:${RENDER_WIDTH_PX}px; min-width:${RENDER_WIDTH_PX}px; max-width:${RENDER_WIDTH_PX}px; background:#ffffff !important; z-index:-9999; opacity:0.01; pointer-events:none; overflow:visible !important;`;
  document.body.appendChild(tempContainer);

  try {
    let pdfDoc = null;
    if (window.jspdf && window.jspdf.jsPDF) {
      pdfDoc = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    } else if (window.jsPDF) {
      pdfDoc = new window.jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    } else {
      tempContainer.innerHTML = `<div style="width:${RENDER_WIDTH_PX}px; background:#ffffff;">${pageHtmlBlocks[0]}</div>`;
      const worker = html2pdf().set({
        margin: 0,
        jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
      });
      pdfDoc = await worker.from(tempContainer.firstElementChild).toContainer().toCanvas().toPdf().get("pdf");
      const cnt = pdfDoc.internal.getNumberOfPages();
      for (let p = cnt; p >= 2; p--) pdfDoc.deletePage(p);
    }

    const totalPages = pageHtmlBlocks.length;
    for (let idx = 0; idx < totalPages; idx++) {
      if (idx > 0) {
        pdfDoc.addPage("a4", "landscape");
      }
      pdfDoc.setPage(idx + 1);
      pdfDoc.setFillColor(255, 255, 255);
      pdfDoc.rect(0, 0, 297, 210, "F");

      tempContainer.innerHTML = `<div style="width:${RENDER_WIDTH_PX}px; min-width:${RENDER_WIDTH_PX}px; padding:6px 8px; background:#ffffff; box-sizing:border-box; overflow:visible !important;">${pageHtmlBlocks[idx]}</div>`;
      const pageEl = tempContainer.firstElementChild;

      // v12.09: Fix Tamil vowel ligatures (matras) & eliminate left-side cropping via isolated onclone capture
      pageEl.querySelectorAll("td, th, div, span, strong, b").forEach(el => {
        el.style.letterSpacing = "normal";
        el.style.wordSpacing = "normal";
        el.style.fontVariantLigatures = "normal";
        el.style.textRendering = "optimizeLegibility";
        if (/[஀-௿]/.test(el.textContent || "")) {
          el.style.fontFamily = "'Noto Sans Tamil', 'Nirmala UI', 'Latha', 'Segoe UI', Arial, sans-serif";
          el.style.fontWeight = "600";
        }
      });

      await new Promise(r => setTimeout(r, 50));

      let canvas = null;
      const fullW = Math.max(RENDER_WIDTH_PX, pageEl.scrollWidth || RENDER_WIDTH_PX);
      const fullH = Math.max(100, pageEl.scrollHeight || pageEl.offsetHeight || 750);

      if (typeof window.html2canvas === "function") {
        canvas = await window.html2canvas(pageEl, {
          scale: 2.2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          width: fullW,
          height: fullH,
          windowWidth: fullW,
          windowHeight: fullH,
          scrollX: 0,
          scrollY: 0,
          onclone: function(clonedDoc) {
            try {
              clonedDoc.documentElement.style.cssText = "margin:0 !important;padding:0 !important;overflow:visible !important;background:#ffffff !important;";
              clonedDoc.body.style.cssText = `margin:0 !important;padding:0 !important;overflow:visible !important;background:#ffffff !important;width:${fullW}px !important;`;
              const cWrap = clonedDoc.getElementById(tempContainer.id);
              if (cWrap) {
                cWrap.style.cssText = `position:static !important;left:0 !important;top:0 !important;margin:0 !important;padding:0 !important;width:${fullW}px !important;opacity:1 !important;background:#ffffff !important;overflow:visible !important;`;
                clonedDoc.body.innerHTML = "";
                clonedDoc.body.appendChild(cWrap);
              }
            } catch (_ce) {}
          }
        });
      } else {
        const singleWorker = html2pdf().set({
          margin: 0,
          jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
          html2canvas: {
            scale: 2.2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false,
            width: fullW,
            height: fullH,
            windowWidth: fullW,
            windowHeight: fullH,
            scrollX: 0,
            scrollY: 0,
            onclone: function(clonedDoc) {
              try {
                clonedDoc.documentElement.style.cssText = "margin:0 !important;padding:0 !important;overflow:visible !important;background:#ffffff !important;";
                clonedDoc.body.style.cssText = `margin:0 !important;padding:0 !important;overflow:visible !important;background:#ffffff !important;width:${fullW}px !important;`;
              } catch (_ce) {}
            }
          }
        }).from(pageEl);
        canvas = await singleWorker.toCanvas().get("canvas");
      }

      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      // Fit onto A4 Landscape (297mm x 210mm) with 4mm margins (289mm x 202mm printable area)
      const maxW = 289;
      const maxH = 202;
      const ratio = canvas.width / canvas.height;
      let drawW = maxW;
      let drawH = drawW / ratio;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * ratio;
      }
      const xOffset = (297 - drawW) / 2;
      const yOffset = (210 - drawH) / 2;
      pdfDoc.addImage(imgData, "JPEG", xOffset, yOffset, drawW, drawH);
    }

    pdfDoc.save(pdfFilename);
    showToast(`📥 [${pdfFilename}] தேர்ச்சிப் பகுப்பாய்வு அறிக்கை (${totalPages} பக்கம் - Landscape PDF) பதிவிறக்கப்பட்டது!`, "#16a34a", true);
  } catch (err) {
    console.error("Landscape PDF generation error:", err);
    printSchoolMidTermFormsA4(mode, uNo);
  } finally {
    if (tempContainer && tempContainer.parentNode) {
      tempContainer.parentNode.removeChild(tempContainer);
    }
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = origBtnHtml;
    }
  }
}

function printSchoolMidTermFormsA4(mode, explicitUNo) {
  const uNo = String(explicitUNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  if (!uNo) return;
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey);
  const area = document.getElementById("printReportArea");
  if (!area) return;

  let htmlParts = `<style>@media print { @page { size: A4 landscape; margin: 6mm; } }</style>`;
  if (mode === "F1_1") {
    htmlParts += buildMidTermForm1_1ExactHtml(calc, true);
  } else if (mode === "F1_2") {
    htmlParts += buildMidTermForm1_2ExactHtml(calc, true);
  } else {
    htmlParts += `
      <div>${buildMidTermForm1_1ExactHtml(calc, true)}</div>
      <div style="page-break-before:always; margin-top:12px;">${buildMidTermForm1_2ExactHtml(calc, true)}</div>
    `;
  }
  area.innerHTML = htmlParts;
  window.print();
}

function exportSingleSchoolMidTermExcelCsv(explicitUNo) {
  const uNo = String(explicitUNo || (activeSchoolSession && activeSchoolSession.uNo) || "").trim();
  if (!uNo) return;
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey);
  if (calc.std === "12") {
    const s = calc.sch;
    const sub = calc.subStats;
    const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
    const subKeys = HSC12_SUBJECTS_CATALOG.map(x => x.key);
    const rows = [
      [calc.termMeta.reportHeaderEn, "", "", "FORM - II ( 1 )"],
      ["SIVAGANGAI DISTRICT", "SCHOOL PERFORMANCE (12th Std)", "UNIQUE NO :", s.uNo],
      ["NAME OF THE SCHOOL :", `${s.nameEn} (${s.nameTa})`, "STD :", "12th"],
      [],
      ["Category", "Male", "Female", "Total"],
      ["No.of Students as per NR", calc.emis.m, calc.emis.f, calc.emis.t],
      ["Long Absent (LA)", calc.la.m, calc.la.f, calc.la.t],
      ["Absent (6 Subjects)", calc.ab.m, calc.ab.f, calc.ab.t],
      ["No.of Students Appeared", calc.appeared.m, calc.appeared.f, calc.appeared.t],
      ["No.of Students Passed", calc.passed.m, calc.passed.f, calc.passed.t],
      ["Pass %", "", "", calc.passPctStr],
      ["No.of Failed Student", calc.failed.m, calc.failed.f, calc.failed.t],
      [],
      ["Single Subject", "Two Subjects", "Three Subjects", "Four Subjects", "Five Subjects", "All Subjects (6)", "Science First Mark", "Arts First Mark", "School Avg Mark", "Below 60% (<=360)", "60-80% (361-480)", "Above 80% (481-600)", "Total"],
      [calc.failedSubCounts.s1, calc.failedSubCounts.s2, calc.failedSubCounts.s3, calc.failedSubCounts.s4, calc.failedSubCounts.s5, calc.failedSubCounts.s6, calc.firstMarkScience, calc.firstMarkArts, calc.schoolAvgMark100, calc.totalMarkRanges.below60, calc.totalMarkRanges.r60_80, calc.totalMarkRanges.above80, calc.totalMarkRanges.total],
      [],
      ["SUBJECTS", ...HSC12_SUBJECTS_CATALOG.map(x => `${x.code}-${x.labelEn}`)],
      ["No.of Students", ...subKeys.map(k => sub[k].appeared)],
      ["Exemption", ...subKeys.map(k => sub[k].exemption)],
      ["Failed", ...subKeys.map(k => sub[k].failed)],
      ["SUBJECT AVERAGE MARK", ...subKeys.map(k => sub[k].avgMark)],
      ["HIGHEST MARK", ...subKeys.map(k => sub[k].highestMark)],
      ["35 - 60 Marks", ...subKeys.map(k => sub[k].r35_60)],
      ["61 - 80 Marks", ...subKeys.map(k => sub[k].r61_80)],
      ["81 - 99 Marks", ...subKeys.map(k => sub[k].r81_99)],
      ["No.of Centum", ...subKeys.map(k => sub[k].centum)],
      ["Single Subject Failed", ...subKeys.map(k => sub[k].singleSubFailed)],
      [],
      ["FORM - II ( 2 ) : SUBJECT PERFORMANCE (12th Std)"],
      ["S.No", "Sections", "Medium", "Teacher Name (Tamil)", "Teacher Name (English)", "EMIS ID", "Post", "Subject", "No.of Stu.", "LA", "AB", "Ex.", "Appear", "Pass", "Fail", "Pass %", "Average Mark", "Max. Mark", "Min. Mark", "35-60", "61-80", "81-99", "Centum", "Fail this Sub. only", "Pub Appear", "Pub Pass", "Pub Pass%", "Pub Avg", "Pub Centum"]
    ];
    calc.f2Rows.forEach(r => {
      const t = r.teacher || {};
      rows.push([
        r.sno, r.secId, r.medium, t.nameTa || "", t.nameEn || "", t.staffId || "", t.desig || "",
        r.subLabelEn, r.stuCount, r.la, r.ab, r.ex, r.appear, r.pass, r.fail, r.passPct,
        r.avgMark, r.maxMark, r.minMark, r.r35_60, r.r61_80, r.r81_99, r.centum, r.failThisSubOnly,
        t.pubAppear || "", t.pubPass || "", r.pubPassPct || "", t.pubAvg || "", t.pubCentum || ""
      ]);
    });
    const csvContent = "\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `[${s.uNo}]_12th_${_activeMidTermTermKey}_FORM_II_1_and_II_2.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`📥 [${s.uNo}] 12th FORM-II(1) & FORM-II(2) Excel (CSV) கோப்பு பதிவிறக்கப்பட்டது!`, "#5b21b6", true);
    return;
  }
  const s = calc.sch;
  const sub = calc.subStats;

  const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const rows = [
    [calc.termMeta.reportHeaderEn, "", "", "FORM - I ( 1 )"],
    ["SIVAGANGAI DISTRICT", "SCHOOL PERFORMANCE", "UNIQUE NO :", s.uNo],
    ["NAME OF THE SCHOOL :", `${s.nameEn} (${s.nameTa})`, "STD :", "10th"],
    [],
    ["Category", "Male", "Female", "Total"],
    ["No.of Students as per EMIS", calc.emis.m, calc.emis.f, calc.emis.t],
    ["Long Absent (LA)", calc.la.m, calc.la.f, calc.la.t],
    ["Absent (5 Subjects)", calc.ab.m, calc.ab.f, calc.ab.t],
    ["Home Based Students (HB)", calc.hb.m, calc.hb.f, calc.hb.t],
    ["No.of Students Appeared", calc.appeared.m, calc.appeared.f, calc.appeared.t],
    ["No.of Students Passed", calc.passed.m, calc.passed.f, calc.passed.t],
    ["Pass %", "", "", calc.passPctStr],
    ["No.of Students Failed", calc.failed.m, calc.failed.f, calc.failed.t],
    [],
    ["Single Subject Failed", "Two Subjects", "Three Subjects", "Four Subjects", "All Subjects", "School First Mark", "School Average Mark", "Below 60% (<=300)", "60% to 80% (301-400)", "Above 80% (401-500)", "TOTAL Passed"],
    [calc.failedSubCounts.s1, calc.failedSubCounts.s2, calc.failedSubCounts.s3, calc.failedSubCounts.s4, calc.failedSubCounts.s5, calc.schoolFirstMark, calc.schoolAvgMark100, calc.totalMarkRanges.below60, calc.totalMarkRanges.r60_80, calc.totalMarkRanges.above80, calc.totalMarkRanges.total],
    [],
    ["SUBJECT MATRIX", "LANGUAGE", "ENGLISH", "MATHS", "SCIENCE", "SOCIAL SCIENCE"],
    ["Exemption", sub.TAMIL.exemption, sub.ENGLISH.exemption, sub.MATHS.exemption, sub.SCIENCE.exemption, sub.SOCIAL.exemption],
    ["No.of Students - Failed", sub.TAMIL.failed, sub.ENGLISH.failed, sub.MATHS.failed, sub.SCIENCE.failed, sub.SOCIAL.failed],
    ["SUBJECT AVERAGE MARK", sub.TAMIL.avgMark, sub.ENGLISH.avgMark, sub.MATHS.avgMark, sub.SCIENCE.avgMark, sub.SOCIAL.avgMark],
    ["HIGHEST MARK", sub.TAMIL.highestMark, sub.ENGLISH.highestMark, sub.MATHS.highestMark, sub.SCIENCE.highestMark, sub.SOCIAL.highestMark],
    ["35-45 Marks", sub.TAMIL.r35_45, sub.ENGLISH.r35_45, sub.MATHS.r35_45, sub.SCIENCE.r35_45, sub.SOCIAL.r35_45],
    ["46-60 Marks", sub.TAMIL.r46_60, sub.ENGLISH.r46_60, sub.MATHS.r46_60, sub.SCIENCE.r46_60, sub.SOCIAL.r46_60],
    ["61-80 Marks", sub.TAMIL.r61_80, sub.ENGLISH.r61_80, sub.MATHS.r61_80, sub.SCIENCE.r61_80, sub.SOCIAL.r61_80],
    ["81-99 Marks", sub.TAMIL.r81_99, sub.ENGLISH.r81_99, sub.MATHS.r81_99, sub.SCIENCE.r81_99, sub.SOCIAL.r81_99],
    ["No.of Centum", sub.TAMIL.centum, sub.ENGLISH.centum, sub.MATHS.centum, sub.SCIENCE.centum, sub.SOCIAL.centum],
    ["Single Subject Failed Sub.Wise", sub.TAMIL.singleSubFailed, sub.ENGLISH.singleSubFailed, sub.MATHS.singleSubFailed, sub.SCIENCE.singleSubFailed, sub.SOCIAL.singleSubFailed],
    [],
    ["FORM - I ( 2 ) : SUBJECT PERFORMANCE"],
    ["S.No", "Section", "Medium", "Teacher Name (Tamil)", "Teacher Name (English)", "EMIS ID", "Designation", "Mobile", "Subject", "No.of Stu.", "LA", "AB", "HB", "Ex.", "Appear", "Pass", "Fail", "Pass %", "Average Mark", "Max. Mark", "Min. Mark", "35-45", "46-60", "61-80", "81-99", "Centum", "Fail this Sub. only"]
  ];

  calc.f2Rows.forEach(r => {
    const t = r.teacher || {};
    const coT = ((r.subKey === "SCIENCE" || r.subKey === "SOCIAL") && t.coTeacher && (t.coTeacher.nameTa || t.coTeacher.nameEn)) ? t.coTeacher : null;
    const csvBr1 = r.subKey === "SOCIAL" ? "(History/Civics)" : "(Physical Science)";
    const csvBr2 = r.subKey === "SOCIAL" ? "(Geography/Economics)" : "(Biological Science)";
    const csvNameTa = coT ? `${t.nameTa || t.nameEn || ""} ${csvBr1} & ${coT.nameTa || coT.nameEn || ""} ${csvBr2}` : (t.nameTa || "");
    const csvNameEn = coT ? `${t.nameEn || ""} ${csvBr1} & ${coT.nameEn || ""} ${csvBr2}` : (t.nameEn || "");
    const csvStaffId = coT ? `${t.staffId || ""} / ${coT.staffId || ""}` : (t.staffId || "");
    rows.push([
      r.sno, r.secId, r.medium, csvNameTa, csvNameEn, csvStaffId, t.desig || "", t.mobile || "",
      r.subLabelEn, r.stuCount, r.la, r.ab, r.hb, r.ex, r.appear, r.pass, r.fail, r.passPct,
      r.avgMark, r.maxMark, r.minMark, r.r35_45, r.r46_60, r.r61_80, r.r81_99, r.centum, r.failThisSubOnly
    ]);
  });

  const csvContent = "\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `[${s.uNo}]_${_activeMidTermTermKey}_Result_Analysis_F1_F2.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`📥 [${s.uNo}] FORM-I(1) & FORM-I(2) Excel (CSV) கோப்பு பதிவிறக்கப்பட்டது!`, "#16a34a", true);
}

// ============================================================================
// ADMIN PORTAL DASHBOARD FOR SECOND MID-TERM RESULT ANALYSIS (281 SCHOOLS)
// ============================================================================
function getHighAndHigherSecSchoolsList() {
  return (masterSchools || []).filter(s => s && s.uNo && String(s.uNo) !== "999" && Number(s.uNo) < 900);
}

function updateAdminMidTermChooserBadge() {
  const badge = document.getElementById("admChooserMidTermCountBadge");
  if (!badge) return;
  const schools = getHighAndHigherSecSchoolsList();
  const store = getExamResultAnalysisStore()[_activeMidTermTermKey] || {};
  const doneCount = schools.filter(s => {
    const r = store[String(s.uNo)];
    return r && (r.isSubmitted || (Array.isArray(r.students) && r.students.length > 0));
  }).length;
  badge.textContent = `${doneCount} / ${schools.length} பள்ளிகள்`;
}

function onAdminMidTermExamTermChange(termKey) {
  _activeMidTermTermKey = termKey || "2026_MIDTERM_2";
  const schSel = document.getElementById("schMidTermExamSelect");
  if (schSel) schSel.value = _activeMidTermTermKey;
  renderAdminMidTermDashboard();
}

function switchAdminMidTermView(viewKey) {
  _activeAdminMidTermSubView = viewKey || "F1";
  const b1 = document.getElementById("admMtTabBtnF1");
  const b2 = document.getElementById("admMtTabBtnF2");
  const b3 = document.getElementById("admMtTabBtnRemedial");
  const subSel = document.getElementById("admMtFilterSubject");
  if (b1) {
    b1.className = viewKey === "F1" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
    b1.style.background = viewKey === "F1" ? "#0f766e" : "#fff";
    b1.style.color = viewKey === "F1" ? "#fff" : "#0f766e";
  }
  if (b2) {
    b2.className = viewKey === "F2" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
    b2.style.background = viewKey === "F2" ? "#1d4ed8" : "#fff";
    b2.style.color = viewKey === "F2" ? "#fff" : "#1e3a8a";
  }
  if (b3) {
    b3.className = viewKey === "REMEDIAL" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
    b3.style.background = viewKey === "REMEDIAL" ? "#ea580c" : "#fff7ed";
    b3.style.color = viewKey === "REMEDIAL" ? "#fff" : "#9a3412";
  }
  const b4 = document.getElementById("admMtTabBtnPub3Yr");
  if (b4) {
    b4.className = viewKey === "PUB3YR" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
    b4.style.background = viewKey === "PUB3YR" ? "#7c3aed" : "#f5f3ff";
    b4.style.color = viewKey === "PUB3YR" ? "#fff" : "#5b21b6";
  }
  if (subSel) {
    subSel.style.display = (viewKey === "F2" || viewKey === "REMEDIAL") ? "inline-block" : "none";
  }
  if (viewKey === "PUB3YR" && typeof window.renderAdminPublicExam3YrPassPctPane === "function") {
    window.renderAdminPublicExam3YrPassPctPane();
    return;
  }
  renderAdminMidTermDashboard();
}

window.adminUnlockSchoolMidTermFinalSubmit = async function(uNo, stdArg, termKeyArg) {
  const cleanUNo = String(uNo || "").trim();
  if (!cleanUNo) return;
  const stdStr = String(stdArg || _activeResultAnalysisStd || "10");
  const termKey = String(termKeyArg || _activeMidTermTermKey || "2026_MIDTERM_2");
  const sch = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
    ? masterSchools.find(s => String(s.uNo) === cleanUNo)
    : null;
  const schLabel = sch ? `[${cleanUNo}] ${sch.nameTa || sch.nameEn}` : `[${cleanUNo}]`;
  const termObj = (typeof EXAM_RESULT_TERMS_2026 !== "undefined" && Array.isArray(EXAM_RESULT_TERMS_2026))
    ? EXAM_RESULT_TERMS_2026.find(t => t.key === termKey)
    : null;
  const termLabel = termObj ? (termObj.labelTa || termKey) : termKey;
  if (!confirm(`🔓 ${schLabel}\n${stdStr}-ஆம் வகுப்பு — ${termLabel}\n\nஇறுதிச் சமர்ப்பிப்பை (Final Submit) திறந்து (Unlock) பள்ளி மீண்டும் திருத்தம் செய்ய அனுமதிக்கவா?`)) {
    return;
  }
  try {
    const calc = computeSchoolExamResultAnalysis(cleanUNo, termKey, stdStr);
    if (!calc || !calc.rec) {
      if (typeof showToast === "function") showToast("⚠️ பள்ளித் தரவு கிடைக்கவில்லை.", "#dc2626", true);
      return;
    }
    calc.rec.isSubmitted = false;
    calc.rec.submittedAt = "";
    calc.rec.unlockRequested = false;
    calc.rec.unlockRequestReason = "";
    calc.rec.unlockedByAdminAt = new Date().toISOString();
    calc.rec.updatedAt = new Date().toISOString();
    if (typeof cancelPendingDebouncedCloudSync === "function") {
      cancelPendingDebouncedCloudSync("examResultAnalysis2026", cleanUNo);
    }
    saveExamResultAnalysisStore();
    if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
      window.__ceosvgD1CollCacheV982.delete("ceosvg_live/exam_result_analysis_by_uno");
    }
    // v11.15 Fix: Direct awaited PUT to Cloudflare D1 ceosvg_live/exam_result_analysis_by_uno/{uNo} (no debounce loss on immediate Logout!)
    try {
      const _raStoreFull = getExamResultAnalysisStore();
      const _termsObj = {};
      Object.keys(_raStoreFull || {}).forEach(tk => {
        if (!tk.startsWith("_") && _raStoreFull[tk] && _raStoreFull[tk][cleanUNo]) {
          _termsObj[tk] = _raStoreFull[tk][cleanUNo];
        }
      });
      const _directRaPkt = {
        uNo: cleanUNo,
        cm10: (_raStoreFull._classMasterByUNo && _raStoreFull._classMasterByUNo[cleanUNo]) || null,
        cm12: (_raStoreFull._classMaster12ByUNo && _raStoreFull._classMaster12ByUNo[cleanUNo]) || null,
        terms: _termsObj,
        updatedAt: new Date().toISOString()
      };
      const _uHdrs = { "Content-Type": "application/json" };
      const _uTok = (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                    (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      if (_uTok) { _uHdrs["Authorization"] = "Bearer " + _uTok; _uHdrs["X-CEOSVG-Token"] = _uTok; }
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno/" + encodeURIComponent(cleanUNo)), {
          method: "PUT",
          headers: _uHdrs,
          body: JSON.stringify(_directRaPkt)
        });
      }
      if (window.__ceosvgD1CollCacheV982 && typeof window.__ceosvgD1CollCacheV982.delete === "function") {
        window.__ceosvgD1CollCacheV982.delete("ceosvg_live/exam_result_analysis_by_uno");
      }
    } catch (_d1UnlockErr) {
      console.warn("[v11.15 Direct D1 Unlock PUT]", _d1UnlockErr);
    }
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `Admin unlocked [${cleanUNo}] ${stdStr}th ${termKey} Final Submit`, cleanUNo);
    }
    if (typeof showToast === "function") {
      showToast(`🔓 ${schLabel} (${stdStr}-ஆம் வகுப்பு) இறுதிச் சமர்ப்பிப்பு திறக்கப்பட்டது! இப்போது பள்ளி திருத்தம் செய்யலாம்.`, "#16a34a", true);
    }
    if (typeof renderAdminMidTermDashboard === "function") renderAdminMidTermDashboard();
  } catch (err) {
    console.error("[v11.15 Admin Unlock RA]", err);
    if (typeof showToast === "function") showToast("❌ Unlock செய்வதில் பிழை ஏற்பட்டது.", "#dc2626", true);
  }
};

function openAdminSchoolMidTermDirect(uNo) {
  uNo = String(uNo || "").trim();
  const s = (masterSchools || []).find(m => String(m.uNo) === uNo);
  if (!s) {
    showToast("⚠️ பள்ளி விவரம் காணப்படவில்லை (U.No: " + uNo + ")", "#f59e0b");
    return;
  }
  const sch = Object.assign({}, s, { isAdminInspection: true, _fromAdminMidTerm: true });
  try { sessionStorage.setItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082", "1"); } catch (e) {}
  activeSchoolSession = sch;
  saveActivePortalUiState({
    role: "admin",
    view: "viewSchool",
    isAdminInspection: true,
    uNo: String(sch.uNo),
    schoolTab: "midTerm"
  });
  const badge = document.getElementById("headerActiveUserBadge");
  if (badge) badge.textContent = `🛡️ [Admin ➔ U.NO: ${sch.uNo}] ${sch.nameEn}`;
  switchMainView("viewSchool");
  renderSchoolDashboard();
  const backBtn = document.getElementById("schBackToAdminBtn");
  if (backBtn) backBtn.style.display = "inline-flex";
  switchSchoolTab("midTerm");
  _raStepStdChosen = true;
  _activeMidTermMainSection = "MARK_ENTRY";
  _activeMarkEntrySubView = "STU_MARKS";
  renderSchoolMidTermModule();
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast(`📊 ${sch.nameTa || sch.nameEn} — மதிப்பெண் பதிவுத் திரை திறக்கப்பட்டது!`, "#0d9488");
}

function renderAdminMidTermDashboard() {
  if (_activeAdminMidTermSubView === "PUB3YR" && typeof window.renderAdminPublicExam3YrPassPctPane === "function") {
    window.renderAdminPublicExam3YrPassPctPane();
    return;
  }
  const kpiRow = document.getElementById("admMidTermKpiRow");
  const tblContainer = document.getElementById("admMidTermTableContainer");
  if (!tblContainer) return;
  if (window._isAdminRaLoadingV1030) {
    if (kpiRow) {
    const schPct = schools.length > 0 ? Math.min(100, Math.round((submittedCount / schools.length) * 100)) : 0;
    const appPct = distEmis > 0 ? Math.min(100, Math.round((distApp / distEmis) * 100)) : 0;
    const passPctVal = distApp > 0 ? Math.min(100, (distPass / distApp) * 100) : 0;
    const passBarColor = passPctVal >= 90 ? "#16a34a" : (passPctVal >= 70 ? "#d97706" : "#dc2626");
    const passTextColor = passPctVal >= 90 ? "#15803d" : (passPctVal >= 70 ? "#b45309" : "#b91c1c");
    kpiRow.innerHTML = `
      <div class="adm-kpi-card-v1230">
        <div class="adm-kpi-top-v1230"><span>🏫 பதிவு செய்த பள்ளிகள்</span><span class="adm-kpi-sub-v1230" style="background:${pendingCount > 0 ? '#fef3c7' : '#dcfce7'}; color:${pendingCount > 0 ? '#92400e' : '#166534'};">நிலுவை: ${pendingCount}</span></div>
        <div class="adm-kpi-val-row-v1230"><span class="adm-kpi-num-v1230" style="color:#0f766e;">${submittedCount} <span style="font-size:0.78rem; color:#64748b; font-weight:700;">/ ${schools.length}</span></span><span style="font-size:0.72rem; font-weight:800; color:#0f766e;">${schPct}%</span></div>
        <div class="adm-kpi-bar-track-v1230"><div class="adm-kpi-bar-fill-v1230" style="width:${schPct}%; background:#0d9488;"></div></div>
      </div>
      <div class="adm-kpi-card-v1230">
        <div class="adm-kpi-top-v1230"><span>👨‍🎓 தேர்வெழுதிய மாணவர்கள்</span><span class="adm-kpi-sub-v1230" style="background:#eff6ff; color:#1d4ed8;">EMIS: ${distEmis.toLocaleString("en-IN")}</span></div>
        <div class="adm-kpi-val-row-v1230"><span class="adm-kpi-num-v1230" style="color:#1e3a8a;">${distApp.toLocaleString("en-IN")}</span><span style="font-size:0.72rem; font-weight:800; color:#2563eb;">${appPct}%</span></div>
        <div class="adm-kpi-bar-track-v1230"><div class="adm-kpi-bar-fill-v1230" style="width:${appPct}%; background:#2563eb;"></div></div>
      </div>
      <div class="adm-kpi-card-v1230">
        <div class="adm-kpi-top-v1230"><span>✅ தேர்ச்சி &amp; மாவட்டத் தேர்ச்சி %</span><span class="adm-kpi-sub-v1230" style="background:#fef2f2; color:#b91c1c;">தோல்வி: ${distFail.toLocaleString("en-IN")}</span></div>
        <div class="adm-kpi-val-row-v1230"><span class="adm-kpi-num-v1230" style="color:${passTextColor};">${distPass.toLocaleString("en-IN")} <span style="font-size:0.86rem;">(${distPassPct})</span></span></div>
        <div class="adm-kpi-bar-track-v1230"><div class="adm-kpi-bar-fill-v1230" style="width:${passPctVal.toFixed(1)}%; background:${passBarColor};"></div></div>
      </div>
      <div class="adm-kpi-card-v1230">
        <div class="adm-kpi-top-v1230"><span>🎯 1-பாடம் தோல்வி &amp; சதம்</span><span class="adm-kpi-sub-v1230" style="background:#fff7ed; color:#c2410c;">சிறப்புக் கவனம்</span></div>
        <div class="adm-kpi-val-row-v1230"><span class="adm-kpi-num-v1230" style="color:#c2410c;">1S: ${dist1S} <span style="color:#cbd5e1; font-weight:400;">|</span> 💯 ${distCentums}</span></div>
        <div class="adm-kpi-bar-track-v1230"><div class="adm-kpi-bar-fill-v1230" style="width:100%; background:linear-gradient(90deg,#f59e0b,#ea580c);"></div></div>
      </div>
    `;
  }
    tblContainer.innerHTML = `
      <div style="text-align:center; padding:42px 20px; color:#0369a1; font-weight:800; font-size:0.92rem;">
        <div style="display:inline-block; width:36px; height:36px; border:4px solid #cbd5e1; border-top-color:#0f766e; border-radius:50%; animation:spin 0.8s linear infinite; margin-bottom:10px;"></div>
        <div>பள்ளிகளின் தேர்ச்சிப் பகுப்பாய்வு அட்டவணை தயாராகிறது...</div>
      </div>
    `;
    return;
  }

  // Populate Block Filter if needed
  const blkSel = document.getElementById("admMtFilterBlock");
  if (blkSel && blkSel.options.length <= 1) {
    const blocks = Array.from(new Set(getHighAndHigherSecSchoolsList().map(s => s.block).filter(Boolean))).sort();
    blkSel.innerHTML = `<option value="">அனைத்து 12 ஒன்றியங்கள்</option>` + blocks.map(b => `<option value="${escapeHtmlAttr(b)}">${escapeHtmlAttr(b)}</option>`).join("");
  }

  const is12Adm = (_activeResultAnalysisStd === "12");
  const _ab10Sync = document.getElementById("admRaStdBtn10");
  const _ab12Sync = document.getElementById("admRaStdBtn12");
  if (_ab10Sync) { _ab10Sync.style.background = !is12Adm ? "#0f766e" : "transparent"; _ab10Sync.style.color = !is12Adm ? "#ffffff" : "#0f294a"; }
  if (_ab12Sync) { _ab12Sync.style.background = is12Adm ? "#5b21b6" : "transparent"; _ab12Sync.style.color = is12Adm ? "#ffffff" : "#0f294a"; }
  const schools = is12Adm ? getHssSchoolsListFor12th() : getHighAndHigherSecSchoolsList();
  const allCalcs = schools.map(s => computeSchoolExamResultAnalysis(s.uNo, _activeMidTermTermKey, _activeResultAnalysisStd));
  const b1 = document.getElementById("admMtTabBtnF1");
  if (b1) b1.innerHTML = is12Adm ? `🏫 F1 School (12th • ${schools.length})` : `🏫 F1 School (10th • ${schools.length})`;

  let submittedCount = 0;
  let distEmis = 0, distApp = 0, distPass = 0, distFail = 0, dist1S = 0, distCentums = 0;
  allCalcs.forEach(c => {
    distEmis += c.emis.t;
    if (c.hasStudentEntries || c.rec.isSubmitted) {
      submittedCount++;
      distApp += c.appeared.t;
      distPass += c.passed.t;
      distFail += c.failed.t;
      dist1S += c.failedSubCounts.s1;
      (is12Adm ? HSC12_SUBJECTS_CATALOG : MIDTERM_CORE_SUBJECTS).forEach(s => { if (c.subStats[s.key]) distCentums += c.subStats[s.key].centum; });
    }
  });
  const pendingCount = schools.length - submittedCount;
  const distPassPct = formatRaPassPct(distPass, distApp, "0%");

  if (kpiRow) {
    kpiRow.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:10px;">
        <div style="background:#f0fdfa; border:1.5px solid #99f6e4; border-left:4px solid #0f766e; border-radius:10px; padding:10px 12px;">
          <div style="font-size:0.73rem; font-weight:800; color:#115e59;">🏫 பதிவு செய்த பள்ளிகள்</div>
          <div style="font-size:1.4rem; font-weight:900; color:#0f766e;">${submittedCount} / ${schools.length}</div>
          <div style="font-size:0.71rem; color:#0d9488; font-weight:700;">நிலுவை: ${pendingCount} பள்ளிகள்</div>
        </div>
        <div style="background:#eff6ff; border:1.5px solid #bfdbfe; border-left:4px solid #1d4ed8; border-radius:10px; padding:10px 12px;">
          <div style="font-size:0.73rem; font-weight:800; color:#1e40af;">👨‍🎓 தேர்வெழுதிய மாணவர்கள்</div>
          <div style="font-size:1.4rem; font-weight:900; color:#1e3a8a;">${distApp.toLocaleString("en-IN")}</div>
          <div style="font-size:0.71rem; color:#2563eb; font-weight:700;">EMIS மொத்தம்: ${distEmis.toLocaleString("en-IN")}</div>
        </div>
        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-left:4px solid #16a34a; border-radius:10px; padding:10px 12px;">
          <div style="font-size:0.73rem; font-weight:800; color:#166534;">✅ தேர்ச்சி &amp; மாவட்டத் தேர்ச்சி %</div>
          <div style="font-size:1.4rem; font-weight:900; color:#15803d;">${distPass.toLocaleString("en-IN")} (${distPassPct})</div>
          <div style="font-size:0.71rem; color:#16a34a; font-weight:700;">தேர்ச்சி பெறாதோர்: ${distFail.toLocaleString("en-IN")} மாணவர்கள்</div>
        </div>
        <div style="background:#fff7ed; border:1.5px solid #fdba74; border-left:4px solid #ea580c; border-radius:10px; padding:10px 12px;">
          <div style="font-size:0.73rem; font-weight:800; color:#9a3412;">🎯 1-பாடம் மட்டும் தேர்ச்சி பெறாதவர்கள் &amp; சதம்</div>
          <div style="font-size:1.4rem; font-weight:900; color:#c2410c;">1S: ${dist1S} &nbsp;|&nbsp; 💯: ${distCentums}</div>
          <div style="font-size:0.71rem; color:#ea580c; font-weight:700;">சிறப்புக் கவனம் தேவைப்படுவோர்</div>
        </div>
      </div>
    `;
  }

  const blkFilter = document.getElementById("admMtFilterBlock")?.value || "";
  const mgmtFilter = document.getElementById("admMtFilterMgmt")?.value || "";
  const fLevel = (document.getElementById("admMtFilterLevel")?.value || "").trim().toUpperCase();
  const stFilter = document.getElementById("admMtFilterStatus")?.value || "ALL";
  const subFilter = document.getElementById("admMtFilterSubject")?.value || "";
  const q = (document.getElementById("admMtFilterSearch")?.value || "").trim().toLowerCase();

  const filteredCalcs = allCalcs.filter(c => {
    if (blkFilter && c.sch.block !== blkFilter) return false;
    if (mgmtFilter && c.sch.mgmt1 !== mgmtFilter) return false;
    if (fLevel && String(c.sch.level || "").toUpperCase() !== fLevel) return false;
    const isDone = c.hasStudentEntries || c.rec.isSubmitted;
    if (stFilter === "COMPLETED" && !isDone) return false;
    if (stFilter === "PENDING" && isDone) return false;
    if (stFilter === "PASS_100" && (!isDone || c.passPctNum < 99.99)) return false;
    if (stFilter === "BELOW_80" && (!isDone || c.passPctNum >= 80)) return false;
    if (q) {
      const hay = `${c.uNo} ${c.sch.udiseNo} ${c.sch.nameTa} ${c.sch.nameEn} ${c.sch.hmName} ${c.sch.block}`.toLowerCase();
      if (_activeAdminMidTermSubView === "F1" && !hay.includes(q)) return false;
    }
    return true;
  });

  if (_activeAdminMidTermSubView === "F1") {
    const sortedF1Calcs = (typeof window.sortMidTermCalcsMultiV90 === "function")
      ? window.sortMidTermCalcsMultiV90(filteredCalcs)
      : filteredCalcs;
    const _v90Th = (colKey, labelHtml, extraStyle) => {
      const ind = (typeof window.getAdminMidTermSortIndicatorV90 === "function") ? window.getAdminMidTermSortIndicatorV90(colKey) : "⇅";
      const isAct = (ind === "▲" || ind === "▼");
      return `<th onclick="onAdminMidTermHeaderSortClick('${colKey}')" style="${extraStyle || ''} cursor:pointer; user-select:none;" title="ஏறுவரிசை / இறங்குவரிசை மாற்றக் கிளிக் செய்க">${labelHtml} <span style="font-size:0.72rem; opacity:${isAct ? '1' : '0.65'}; color:${isAct ? '#fde047' : '#cbd5e1'};">${ind}</span></th>`;
    };
    const trs = sortedF1Calcs.map((c, idx) => {
      const isDone = c.hasStudentEntries || c.rec.isSubmitted;
      const stBadge = c.rec.isSubmitted
        ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:2px 7px; border-radius:999px; font-size:0.70rem; font-weight:900;">✅ F1_Completed</span>`
        : (c.hasStudentEntries
          ? `<span style="background:#dbeafe; color:#1e40af; border:1px solid #93c5fd; padding:2px 7px; border-radius:999px; font-size:0.70rem; font-weight:900;">📝 Draft (${c.evaluatedStudents.length})</span>`
          : `<span style="background:#fef3c7; color:#92400e; border:1px solid #fde68a; padding:2px 7px; border-radius:999px; font-size:0.70rem; font-weight:800;">⏳ Pending</span>`);
      return `
        <tr>
          <td style="text-align:center; font-weight:800; font-size:0.95rem; font-variant-numeric:tabular-nums;">${idx + 1}</td>
          <td style="text-align:center; font-weight:900; font-size:1.02rem; color:#c2410c; font-variant-numeric:tabular-nums;">${escapeHtmlAttr(c.uNo)}</td>
          <td style="max-width:240px;">
            <div style="font-weight:900; color:#0f294a; font-size:0.88rem; line-height:1.3;">${escapeHtmlAttr(c.sch.nameTa || c.sch.nameEn)}</div>
            <div style="font-size:0.76rem; color:#475569; margin-top:2px;">${escapeHtmlAttr(c.sch.block)} | <span class="${getMgmtBadgeClass(c.sch.mgmt1)}" style="padding:0 5px; font-size:0.70rem;">${escapeHtmlAttr(c.sch.mgmt1)}</span> | 📱 ${escapeHtmlAttr(c.sch.mobile || "-")}</div>
          </td>
          <td style="text-align:center; font-weight:900; font-size:1.05rem; font-variant-numeric:tabular-nums; white-space:nowrap;">${c.emis.t}<br><span style="font-size:0.76rem; font-weight:700; color:#475569;">(${c.emis.m}+${c.emis.f})</span></td>
          <td style="text-align:center; font-weight:900; font-size:1.12rem; color:#1d4ed8; font-variant-numeric:tabular-nums;">${isDone ? c.appeared.t : "-"}</td>
          <td style="text-align:center; font-weight:900; font-size:1.12rem; color:#15803d; font-variant-numeric:tabular-nums;">${isDone ? c.passed.t : "-"}</td>
          <td style="text-align:center; font-weight:900; font-size:1.12rem; color:#dc2626; font-variant-numeric:tabular-nums;">${isDone ? c.failed.t : "-"}</td>
          <td style="text-align:center; font-weight:900; font-size:0.96rem; font-variant-numeric:tabular-nums; white-space:nowrap; padding:4px 6px;">${isDone ? `<div style="color:${c.passPctNum >= 90 ? '#15803d' : (c.passPctNum >= 70 ? '#b45309' : '#b91c1c')};">${c.passPctStr}</div><div style="width:54px; height:4px; background:#e2e8f0; border-radius:999px; margin:2px auto 0; overflow:hidden;"><div style="width:${Math.min(100, Math.max(0, c.passPctNum)).toFixed(0)}%; height:100%; background:${c.passPctNum >= 90 ? '#16a34a' : (c.passPctNum >= 70 ? '#d97706' : '#dc2626')}; border-radius:999px;"></div></div>` : "-"}</td>
          <td style="text-align:center; font-size:0.96rem; font-weight:900; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${isDone ? `${c.failedSubCounts.s1} / ${c.failedSubCounts.s2} / ${c.failedSubCounts.s3}+` : "-"}</td>
          <td style="text-align:center; font-weight:900; font-size:1.02rem; color:#5b21b6; font-variant-numeric:tabular-nums; white-space:nowrap;">${isDone ? `${c.schoolFirstMark}<br><span style="font-size:0.82rem; font-weight:800;">(Avg:${c.schoolAvgMark100})</span>` : "-"}</td>
          <td style="text-align:center; font-size:0.92rem; font-weight:800; color:#1e293b; font-variant-numeric:tabular-nums; white-space:nowrap;">
            ${isDone ? (is12Adm ? `L:${c.subStats.LANG.failed} | E:${c.subStats.ENG.failed} | P:${c.subStats.PHY.failed} | C:${c.subStats.CHE.failed} | M:${c.subStats.MAT.failed} | Ec:${c.subStats.ECO.failed} | Ac:${c.subStats.ACC.failed}` : `T:${c.subStats.TAMIL.failed} | E:${c.subStats.ENGLISH.failed} | M:${c.subStats.MATHS.failed} | S:${c.subStats.SCIENCE.failed} | SS:${c.subStats.SOCIAL.failed}`) : "-"}
          </td>
          <td style="text-align:center; white-space:nowrap;">${stBadge}</td>
          <td style="text-align:center; white-space:nowrap;">
            <div style="display:inline-flex; gap:4px; flex-wrap:wrap; justify-content:center; align-items:center; max-width:210px;">
              <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('F1_1', '${escapeHtmlAttr(c.uNo)}', this)" style="background:#0f766e; border-color:#0f766e; font-size:0.72rem; padding:3px 7px; font-weight:900;" title="R5_School Performance PDF பதிவிறக்கு">📄 R5_School</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('F1_2', '${escapeHtmlAttr(c.uNo)}', this)" style="background:#1d4ed8; border-color:#1e40af; font-size:0.72rem; padding:3px 7px; font-weight:900;" title="R6_Subject Performance PDF பதிவிறக்கு">📘 R6_Subject</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="downloadSchoolMidTermFormsPdfLandscape('REVIEW', '${escapeHtmlAttr(c.uNo)}', this)" style="background:#7c3aed; border-color:#6d28d9; font-size:0.72rem; padding:3px 7px; font-weight:900;" title="R3_School Review PDF பதிவிறக்கு">📋 R3_Review</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="openAdminSchoolMidTermDirect('${escapeHtmlAttr(c.uNo)}')" style="background:#fff; color:#0f766e; border-color:#0f766e; font-size:0.72rem; padding:3px 7px; font-weight:900;" title="Super Admin: பள்ளி முகப்பில் திற">👁️ Open</button>
              ${(c.rec && c.rec.isSubmitted) ? `<button type="button" class="btn btn-outline btn-sm" onclick="window.adminUnlockSchoolMidTermFinalSubmit('${escapeHtmlAttr(c.uNo)}', '${escapeHtmlAttr(String(c.std || (is12Adm ? '12' : '10')))}', '${escapeHtmlAttr(String(c.termKey || _activeMidTermTermKey))}')" style="background:${c.rec.unlockRequested ? '#dc2626' : '#fef3c7'}; color:${c.rec.unlockRequested ? '#ffffff' : '#92400e'}; border-color:${c.rec.unlockRequested ? '#b91c1c' : '#f59e0b'}; font-size:0.72rem; padding:3px 7px; font-weight:900;" title="${escapeHtmlAttr(c.rec.unlockRequested ? ('🔔 பள்ளி Unlock கோரிக்கை: ' + (c.rec.unlockRequestReason || 'திருத்தம் செய்ய அனுமதி')) : 'Final Submit திறந்து (Unlock) பள்ளி திருத்தம் செய்ய அனுமதிக்க')}">${c.rec.unlockRequested ? '🔔 Unlock கோரிக்கை ✓' : '🔓 Unlock'}</button>` : ""}
            </div>
          </td>
        </tr>
      `;
    }).join("");

    tblContainer.innerHTML = `
      <div class="table-responsive" style="max-height:580px; overflow:auto; border:1.5px solid #cbd5e1; border-radius:10px;">
        <table class="data-table" style="margin:0; width:100%; font-size:0.88rem;">
          <thead style="position:sticky; top:0; z-index:5;">
            <tr style="background:#0f294a; color:#fff; font-size:0.84rem;">
              <th style="width:44px; text-align:center;">SN</th>
              ${_v90Th("uno", "U.No", "width:64px; text-align:center;")}
              ${_v90Th("name", "பள்ளியின் பெயர், ஒன்றியம் &amp; கைபேசி", "width:230px; max-width:245px;")}
              ${_v90Th("emis", "EMIS<br>Stu", "min-width:78px; text-align:center;")}
              ${_v90Th("appeared", "Appeared", "min-width:76px; text-align:center; background:#1e3a8a;")}
              ${_v90Th("passed", "Passed", "min-width:72px; text-align:center; background:#166534;")}
              ${_v90Th("failed", "Failed", "min-width:68px; text-align:center; background:#991b1b;")}
              ${_v90Th("passPct", "Pass %", "min-width:86px; text-align:center; background:#b45309;")}
              ${_v90Th("fail1s", "தேர்ச்சி பெறாத பாடம்<br>(1S / 2S / 3S+)", "min-width:118px; text-align:center;")}
              ${_v90Th("avgMark", "First Mark<br>&amp; Avg", "min-width:104px; text-align:center;")}
              <th style="min-width:185px; text-align:center;">பாடவாரியான தேர்ச்சி பெறாதோர்<br>(T | E | M | S | SS)</th>
              ${_v90Th("status", "நிலை (Status)", "min-width:96px; text-align:center;")}
              <th style="min-width:195px; text-align:center;">நடவடிக்கை</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  } else if (_activeAdminMidTermSubView === "F2") {
    const teacherRows = [];
    filteredCalcs.forEach(c => {
      if (!c.hasStudentEntries && !c.rec.isSubmitted) return;
      c.f2Rows.forEach(r => {
        if (subFilter && r.subKey !== subFilter) return;
        const t = r.teacher || {};
        if (q) {
          const hay = `${c.uNo} ${c.sch.nameTa} ${c.sch.nameEn} ${t.nameTa || ""} ${t.nameEn || ""} ${t.staffId || ""} ${r.subLabelEn}`.toLowerCase();
          if (!hay.includes(q)) return;
        }
        teacherRows.push({ c, r, t });
      });
    });

    const trs = teacherRows.length === 0
      ? `<tr><td colspan="16" style="text-align:center; padding:26px; color:#64748b; font-weight:800;">பொருத்தமான பாட ஆசிரியர் தேர்ச்சிப் பதிவுகள் எதுவும் இல்லை. (பள்ளியின் வரிசையில் <strong>"👁️ திற / மதிப்பெண் பதிவு"</strong> அழுத்தி மாதிரி அல்லது அசல் மதிப்பெண்களைப் பதிவேற்றலாம்).</td></tr>`
      : teacherRows.map(({ c, r, t }, idx) => `
          <tr>
            <td style="text-align:center; font-weight:800;">${idx + 1}</td>
            <td style="text-align:center; font-weight:900; color:#c2410c;">${escapeHtmlAttr(c.uNo)}</td>
            <td style="font-size:0.75rem; font-weight:800; color:#0f294a;">${escapeHtmlAttr(c.sch.nameTa || c.sch.nameEn)}</td>
            <td>
              <div style="font-weight:900; color:#0f294a;">${escapeHtmlAttr(t.nameTa || t.nameEn || "-")}</div>
              <div style="font-size:0.70rem; color:#475569;">EMIS: <strong>${escapeHtmlAttr(t.staffId || "-")}</strong> | 📱 ${escapeHtmlAttr(t.mobile || "-")}</div>
            </td>
            <td style="font-weight:900; color:#1e3a8a;">${escapeHtmlAttr(r.subLabelEn)} (Sec ${escapeHtmlAttr(r.secId)})</td>
            <td style="text-align:center; font-weight:900; font-size:1.05rem; font-variant-numeric:tabular-nums;">${r.appear}</td>
            <td style="text-align:center; font-weight:900; font-size:1.05rem; color:#15803d; font-variant-numeric:tabular-nums;">${r.pass}</td>
            <td style="text-align:center; font-weight:900; font-size:1.05rem; color:#dc2626; font-variant-numeric:tabular-nums;">${r.fail}</td>
            <td style="text-align:center; font-weight:900; font-size:1.02rem; background:#fef3c7; color:#92400e; font-variant-numeric:tabular-nums;">${r.passPct}</td>
            <td style="text-align:center; font-weight:900; font-size:0.98rem; font-variant-numeric:tabular-nums;">${r.avgMark}</td>
            <td style="text-align:center; font-weight:800; font-size:0.95rem; font-variant-numeric:tabular-nums;">${r.maxMark} / ${r.minMark}</td>
            <td style="text-align:center;">${r.r35_45 !== undefined ? r.r35_45 : r.r35_60}</td>
            <td style="text-align:center;">${r.r46_60 !== undefined ? r.r46_60 : "-"}</td>
            <td style="text-align:center;">${r.r61_80}</td>
            <td style="text-align:center;">${r.r81_99}</td>
            <td style="text-align:center; font-weight:900; color:#15803d;">${r.centum} (1S:${r.failThisSubOnly})</td>
          </tr>
        `).join("");

    tblContainer.innerHTML = `
      <div class="table-responsive" style="max-height:580px; overflow:auto; border:1.5px solid #cbd5e1; border-radius:10px;">
        <table class="data-table" style="margin:0; font-size:0.78rem;">
          <thead style="position:sticky; top:0; z-index:5;">
            <tr style="background:#1e3a8a; color:#fff;">
              <th>SN</th>
              <th>U.No</th>
              <th>பள்ளி (School)</th>
              <th>ஆசிரியர் பெயர், EMIS ID &amp; கைபேசி</th>
              <th>பாடம் &amp; பிரிவு</th>
              <th>Appear</th>
              <th>Pass</th>
              <th>Fail</th>
              <th>Pass %</th>
              <th>Avg</th>
              <th>Max/Min</th>
              <th>35-45</th>
              <th>46-60</th>
              <th>61-80</th>
              <th>81-99</th>
              <th>100 (1S Fail)</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  } else {
    // REMEDIAL VIEW: Single-subject failed students across the district
    const remList = [];
    filteredCalcs.forEach(c => {
      c.singleSubFailedStudents.forEach(st => {
        if (subFilter && st.failedSubKey !== subFilter) return;
        remList.push({ c, st });
      });
    });
    const trs = remList.length === 0
      ? `<tr><td colspan="8" style="text-align:center; padding:26px; color:#64748b; font-weight:800;">தற்போது பதிவு செய்யப்பட்ட பள்ளிகளில் ஒரு பாடத்தில் மட்டும் தோல்வியடைந்த மாணவர்கள் எவரும் இல்லை.</td></tr>`
      : remList.map(({ c, st }, idx) => `
          <tr>
            <td style="text-align:center; font-weight:800;">${idx + 1}</td>
            <td style="text-align:center; font-weight:900; color:#c2410c;">${escapeHtmlAttr(c.uNo)}</td>
            <td style="font-weight:800; color:#0f294a;">${escapeHtmlAttr(c.sch.nameTa || c.sch.nameEn)} (${escapeHtmlAttr(c.sch.block)})</td>
            <td style="text-align:center; font-family:monospace; font-weight:900;">${escapeHtmlAttr(st.rollNo)}</td>
            <td style="font-weight:900; color:#1e3a8a;">${escapeHtmlAttr(st.name)} (${st.gender === "Female" ? "பெண்" : "ஆண்"})</td>
            <td style="text-align:center; font-weight:800;">Sec ${escapeHtmlAttr(st.section)}</td>
            <td style="font-weight:900; color:#dc2626;">${escapeHtmlAttr(st.failedSubLabel)} (மதிப்பெண்: ${escapeHtmlAttr(st.failedMark)})</td>
            <td style="text-align:center; font-weight:900; color:#0f766e;">${st.total500} / 500</td>
          </tr>
        `).join("");

    tblContainer.innerHTML = `
      <div class="table-responsive" style="max-height:580px; overflow:auto; border:1.5px solid #cbd5e1; border-radius:10px;">
        <table class="data-table" style="margin:0; font-size:0.80rem;">
          <thead style="position:sticky; top:0; z-index:5;">
            <tr style="background:#9a3412; color:#fff;">
              <th>வ.எண்</th>
              <th>U.No</th>
              <th>பள்ளி &amp; ஒன்றியம்</th>
              <th>Roll No.</th>
              <th>மாணவர் பெயர் &amp; பாலினம்</th>
              <th>பிரிவு</th>
              <th>தோல்வியடைந்த ஒரே பாடம் &amp; மதிப்பெண்</th>
              <th>மொத்த மதிப்பெண்</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  }
}

// Exports District-wide F1_School Performance CSV matching the exact Google Sheet structure
function exportDistrictMidTermF1Csv() {
  if (_activeResultAnalysisStd === "12") {
    const schools12 = getHssSchoolsListFor12th();
    const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
    const headers = [
      "SN", "UN", "Block", "UDISE", "Name of the School", "EMIS_B", "EMIS_G", "EMIS_Total",
      "LA_B", "LA_G", "LA_Total", "Absent_6Sub_B", "Absent_6Sub_G", "Absent_6Sub_Total",
      "Appeared_B", "Appeared_G", "Appeared_Total", "Passed_B", "Passed_G", "Passed_Total", "Pass_%",
      "Failed_B", "Failed_G", "Failed_Total",
      "F1_Single_Sub", "F2_Two_Sub", "F3_Three_Sub", "F4_Four_Sub", "F5_Five_Sub", "F6_All_Sub", "Remark_1",
      "First_Mark_Science", "First_Mark_Arts", "Max_First_Mark", "School_Average_Mark",
      "MarkRange_Below_60%(<=360)", "MarkRange_60_80%(361-480)", "MarkRange_Above_80%(481-600)", "MarkRange_TOTAL", "Remark_2"
    ];
    HSC12_SUBJECTS_CATALOG.forEach(s => {
      headers.push(`${s.code}_${s.key}_Stu`, `${s.code}_${s.key}_Fail`, `${s.code}_${s.key}_Avg`, `${s.code}_${s.key}_Highest`, `${s.code}_${s.key}_35_60`, `${s.code}_${s.key}_61_80`, `${s.code}_${s.key}_81_99`, `${s.code}_${s.key}_100`, `${s.code}_${s.key}_Status`);
    });
    headers.push("Single_Sub_Failed_Total", ...HSC12_SUBJECTS_CATALOG.map(s => `1S_Fail_${s.key}`), "Form_Filled_Status");
    const rows = [headers.map(esc).join(",")];
    schools12.forEach((s, idx) => {
      const c = computeSchool12thResultAnalysis(s.uNo, _activeMidTermTermKey);
      const isDone = c.hasStudentEntries || c.rec.isSubmitted;
      const row = [
        idx + 1, s.uNo, s.block || "", s.udiseNo || "", `${s.nameEn} (${s.nameTa})`,
        c.emis.m, c.emis.f, c.emis.t, c.la.m, c.la.f, c.la.t, c.ab.m, c.ab.f, c.ab.t,
        c.appeared.m, c.appeared.f, c.appeared.t, c.passed.m, c.passed.f, c.passed.t, c.passPctStr,
        c.failed.m, c.failed.f, c.failed.t,
        c.failedSubCounts.s1, c.failedSubCounts.s2, c.failedSubCounts.s3, c.failedSubCounts.s4, c.failedSubCounts.s5, c.failedSubCounts.s6,
        isDone ? (c.tallies.r1 ? "Tallied" : "Verify") : "Pending",
        c.firstMarkScience, c.firstMarkArts, c.schoolFirstMark, c.schoolAvgMark100,
        c.totalMarkRanges.below60, c.totalMarkRanges.r60_80, c.totalMarkRanges.above80, c.totalMarkRanges.total,
        isDone ? (c.tallies.r2 ? "Tallied" : "Verify") : "Pending"
      ];
      HSC12_SUBJECTS_CATALOG.forEach(sc => {
        const g = c.subStats[sc.key];
        row.push(g.appeared, g.failed, g.avgMark, g.highestMark, g.r35_60, g.r61_80, g.r81_99, g.centum, g.statusOk ? "OK" : "Verify");
      });
      row.push(c.failedSubCounts.s1, ...HSC12_SUBJECTS_CATALOG.map(sc => c.subStats[sc.key].singleSubFailed), isDone && c.tallies.allTallied ? "F1_Completed" : "Incomplete Please Verify");
      rows.push(row.map(esc).join(","));
    });
    const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Sivagangai_12th_${_activeMidTermTermKey}_01_School_Performance.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("📥 12-ஆம் வகுப்பு மாவட்ட 01_School Performance (FORM-II(1)) CSV பதிவிறக்கப்பட்டது!", "#5b21b6", true);
    return;
  }
  const schools = getHighAndHigherSecSchoolsList();
  const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const headers = [
    "SN", "UN", "Name of the School (English)", "பள்ளியின் பெயர் (Tamil)", "HM Name (English)", "HM Name (Tamil)", "MOBILE NO",
    "EMIS_B", "EMIS_G", "EMIS_Total",
    "LA_B", "LA_G", "LA_Total",
    "Absent_5Sub_B", "Absent_5Sub_G", "Absent_5Sub_Total",
    "HomeBased_B", "HomeBased_G", "HomeBased_Total",
    "Appeared_B", "Appeared_G", "Appeared_Total",
    "Passed_B", "Passed_G", "Passed_Total", "Pass_%",
    "Failed_B", "Failed_G", "Failed_Total",
    "1S_Single_Sub", "2S_Two_Sub", "3S_Three_Sub", "4S_Four_Sub", "5S_All_Sub", "Remark_1",
    "TAMIL_Ex", "TAMIL_Fail", "TAMIL_Avg", "TAMIL_Highest", "TAMIL_35_45", "TAMIL_46_60", "TAMIL_61_80", "TAMIL_81_99", "TAMIL_100", "TAMIL_Status",
    "ENGLISH_Ex", "ENGLISH_Fail", "ENGLISH_Avg", "ENGLISH_Highest", "ENGLISH_35_45", "ENGLISH_46_60", "ENGLISH_61_80", "ENGLISH_81_99", "ENGLISH_100", "ENGLISH_Status",
    "MATHS_Fail", "MATHS_Avg", "MATHS_Highest", "MATHS_35_45", "MATHS_46_60", "MATHS_61_80", "MATHS_81_99", "MATHS_100", "MATHS_Status",
    "SCIENCE_Fail", "SCIENCE_Avg", "SCIENCE_Highest", "SCIENCE_35_45", "SCIENCE_46_60", "SCIENCE_61_80", "SCIENCE_81_99", "SCIENCE_100", "SCIENCE_Status",
    "SOCIAL_Fail", "SOCIAL_Avg", "SOCIAL_Highest", "SOCIAL_35_45", "SOCIAL_46_60", "SOCIAL_61_80", "SOCIAL_81_99", "SOCIAL_100", "SOCIAL_Status",
    "Total_Sub_Fails", "Weighted_Fails", "Remark_2",
    "School_First_Mark", "School_Average_Mark",
    "MarkRange_Below_60%(<=300)", "MarkRange_60_to_80%(301-400)", "MarkRange_Above_80%(401-500)", "MarkRange_TOTAL", "Remark_3",
    "Single_Sub_Failed_Total", "Single_Fail_TAMIL", "Single_Fail_ENGLISH", "Single_Fail_MATHS", "Single_Fail_SCIENCE", "Single_Fail_SOCIAL", "Remark_4",
    "Form_1_Filled_Status"
  ];

  const rows = [headers.map(esc).join(",")];
  schools.forEach((s, idx) => {
    const c = computeSchoolExamResultAnalysis(s.uNo, _activeMidTermTermKey);
    const sub = c.subStats;
    const isDone = c.hasStudentEntries || c.rec.isSubmitted;
    const row = [
      idx + 1, s.uNo, s.nameEn || "", s.nameTa || "", s.hmName || "", s.hmTa || "", s.mobile || "",
      c.emis.m, c.emis.f, c.emis.t,
      c.la.m, c.la.f, c.la.t,
      c.ab.m, c.ab.f, c.ab.t,
      c.hb.m, c.hb.f, c.hb.t,
      c.appeared.m, c.appeared.f, c.appeared.t,
      c.passed.m, c.passed.f, c.passed.t, c.passPctStr,
      c.failed.m, c.failed.f, c.failed.t,
      c.failedSubCounts.s1, c.failedSubCounts.s2, c.failedSubCounts.s3, c.failedSubCounts.s4, c.failedSubCounts.s5,
      isDone ? (c.tallies.r1 ? "Tallied" : "Mismatch") : "Pending",
      sub.TAMIL.exemption, sub.TAMIL.failed, sub.TAMIL.avgMark, sub.TAMIL.highestMark, sub.TAMIL.r35_45, sub.TAMIL.r46_60, sub.TAMIL.r61_80, sub.TAMIL.r81_99, sub.TAMIL.centum, isDone ? "OK" : "",
      sub.ENGLISH.exemption, sub.ENGLISH.failed, sub.ENGLISH.avgMark, sub.ENGLISH.highestMark, sub.ENGLISH.r35_45, sub.ENGLISH.r46_60, sub.ENGLISH.r61_80, sub.ENGLISH.r81_99, sub.ENGLISH.centum, isDone ? "OK" : "",
      sub.MATHS.failed, sub.MATHS.avgMark, sub.MATHS.highestMark, sub.MATHS.r35_45, sub.MATHS.r46_60, sub.MATHS.r61_80, sub.MATHS.r81_99, sub.MATHS.centum, isDone ? "OK" : "",
      sub.SCIENCE.failed, sub.SCIENCE.avgMark, sub.SCIENCE.highestMark, sub.SCIENCE.r35_45, sub.SCIENCE.r46_60, sub.SCIENCE.r61_80, sub.SCIENCE.r81_99, sub.SCIENCE.centum, isDone ? "OK" : "",
      sub.SOCIAL.failed, sub.SOCIAL.avgMark, sub.SOCIAL.highestMark, sub.SOCIAL.r35_45, sub.SOCIAL.r46_60, sub.SOCIAL.r61_80, sub.SOCIAL.r81_99, sub.SOCIAL.centum, isDone ? "OK" : "",
      c.totalSubFailuresCount, c.weightedSubFailures, isDone ? (c.tallies.r2 ? "Tallied" : "Mismatch") : "",
      c.schoolFirstMark, c.schoolAvgMark100,
      c.totalMarkRanges.below60, c.totalMarkRanges.r60_80, c.totalMarkRanges.above80, c.totalMarkRanges.total, isDone ? (c.tallies.r3 ? "Tallied" : "Mismatch") : "",
      c.failedSubCounts.s1, sub.TAMIL.singleSubFailed, sub.ENGLISH.singleSubFailed, sub.MATHS.singleSubFailed, sub.SCIENCE.singleSubFailed, sub.SOCIAL.singleSubFailed, isDone ? (c.tallies.r4 ? "Tallied" : "Mismatch") : "",
      isDone ? "F1_Completed" : "Pending"
    ];
    rows.push(row.map(esc).join(","));
  });

  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Sivagangai_10th_${_activeMidTermTermKey}_F1_School_Performance.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 மாவட்ட F1_School Performance முழு அறிக்கை (CSV) பதிவிறக்கம் செய்யப்பட்டது!", "#16a34a", true);
}

// Exports District-wide F2_Subject Performance CSV matching the exact Google Sheet structure
function exportDistrictMidTermF2Csv() {
  const is12 = (_activeResultAnalysisStd === "12");
  const schools = is12 ? getHssSchoolsListFor12th() : getHighAndHigherSecSchoolsList();
  const esc = v => `"${String(v !== undefined && v !== null ? v : "").replace(/"/g, '""')}"`;
  const headers = [
    "SN", "U.No", "Sec_S.No", "Name of the School", "Name of the Teacher (English)", "Gender",
    "ஆசிரியர் பெயர் (தமிழில்)", "பதவி (Designation)", "Teacher EMIS ID", "Nature of Appointment",
    "Mobile Number", "Appointed for Subject", "Sub. Code", "Teaching Subject", "Medium",
    "No.of Students", "Long Absent", "Absent", "Home Based", "Exemption",
    "Appeared", "Passed", "Failed", "Pass %", "Average Mark", "Max Mark", "Min Mark",
    "35-45", "46-60", "61-80", "81-99", "100 (Centum)", "Status", "Fail this Sub.only",
    "Pub_2026_Appear", "Pub_2026_Pass", "Pub_2026_Pass%", "Pub_2026_AvgMark", "Pub_2026_Centum"
  ];

  const rows = [headers.map(esc).join(",")];
  let globalSn = 1;
  schools.forEach(s => {
    const c = computeSchoolExamResultAnalysis(s.uNo, _activeMidTermTermKey);
    if (!c.hasStudentEntries && !c.rec.isSubmitted) return;
    c.f2Rows.forEach(r => {
      const t = r.teacher || {};
      rows.push([
        globalSn++, s.uNo, r.sno, `${s.nameEn} (${s.nameTa})`,
        t.nameEn || "", t.gender || "", t.nameTa || "", t.desig || "", t.staffId || "", t.nature || "Regular",
        t.mobile || "", t.appointedSub || r.subLabelEn, r.subCode, r.subLabelEn, r.medium,
        r.stuCount, r.la, r.ab, r.hb, r.ex,
        r.appear, r.pass, r.fail, r.passPct, r.avgMark, r.maxMark, r.minMark,
        r.r35_45 !== undefined ? r.r35_45 : r.r35_60, r.r46_60 !== undefined ? r.r46_60 : "", r.r61_80, r.r81_99, r.centum, "OK", r.failThisSubOnly,
        t.pubAppear || "", t.pubPass || "", r.pubPassPct || "", t.pubAvg || "", t.pubCentum || ""
      ].map(esc).join(","));
    });
  });

  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Sivagangai_${is12 ? "12th" : "10th"}_${_activeMidTermTermKey}_02_Subject_Performance.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("📥 மாவட்ட F2_Subject Performance View Subject Performance (CSV) பதிவிறக்கம் செய்யப்பட்டது!", "#1d4ed8", true);
}

async function syncAllMidTermResultsToGoogleSheet() {
  saveExamResultAnalysisStore();
  const termKey = String(_activeMidTermTermKey || "2026_MIDTERM_2").trim();
  if (typeof pushCloudUpdate === "function") {
    pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `Admin synced ${termKey} Result Analysis`);
  }
  if (typeof showToast === "function") {
    showToast("⏳ 10 & 12-ஆம் வகுப்பு தேர்ச்சிப் பகுப்பாய்வு விவரங்கள் Google Sheet-க்கு அனுப்பப்படுகின்றன...", "#1d4ed8");
  }
  const schools = (typeof getEbs282MasterSchools === "function") ? getEbs282MasterSchools() : (typeof masterSchools !== "undefined" ? masterSchools : []);
  const rows10 = [];
  const rows12 = [];
  const nowStr = new Date().toLocaleString("en-IN");
  schools.forEach(s => {
    if (!s || !s.uNo) return;
    const uNo = String(s.uNo).trim();
    // 10th summary
    if (typeof computeSchoolExamResultAnalysis === "function") {
      try {
        const c10 = computeSchoolExamResultAnalysis(uNo, termKey, "10");
        if (c10 && c10.rec && (c10.totalStudents > 0 || (Array.isArray(c10.evaluatedStudents) && c10.evaluatedStudents.length > 0))) {
          const _cntVal10 = v => (v && typeof v === "object") ? Number(v.t || 0) : Number(v || 0);
          const tot = Number(c10.totalStudents || (c10.evaluatedStudents || []).length || 0);
          const app = _cntVal10(c10.appeared);
          const pas = _cntVal10(c10.passed);
          const abs = Math.max(0, tot - app);
          const fai = Math.max(0, app - pas);
          const pct = app > 0 ? Number(((pas / app) * 100).toFixed(2)) : 0;
          const locked = Boolean(c10.rec && (c10.rec.isSubmitted || c10.rec.submitted) && !c10.rec.unlocked);
          rows10.push([uNo, s.udiseNo || "", s.nameEn || s.nameTa || "", s.block || "", s.mgmt1 || "", "10", termKey, tot, app, abs, pas, fai, pct, locked ? "SUBMITTED" : "DRAFT", nowStr]);
        }
      } catch (_e10) {}
    }
    // 12th summary (HSS only)
    if (String(s.level || "").toUpperCase() === "HSS" && typeof computeSchool12thResultAnalysis === "function") {
      try {
        const c12 = computeSchool12thResultAnalysis(uNo, termKey);
        if (c12 && c12.rec && (c12.totalStudents > 0 || (Array.isArray(c12.evaluatedStudents) && c12.evaluatedStudents.length > 0))) {
          const _cntVal12 = v => (v && typeof v === "object") ? Number(v.t || 0) : Number(v || 0);
          const tot = Number(c12.totalStudents || (c12.evaluatedStudents || []).length || 0);
          const app = _cntVal12(c12.appeared);
          const pas = _cntVal12(c12.passed);
          const abs = Math.max(0, tot - app);
          const fai = Math.max(0, app - pas);
          const pct = app > 0 ? Number(((pas / app) * 100).toFixed(2)) : 0;
          const locked = Boolean(c12.rec && (c12.rec.isSubmitted || c12.rec.submitted) && !c12.rec.unlocked);
          rows12.push([uNo, s.udiseNo || "", s.nameEn || s.nameTa || "", s.block || "", s.mgmt1 || "", "12", termKey, tot, app, abs, pas, fai, pct, locked ? "SUBMITTED" : "DRAFT", nowStr]);
        }
      } catch (_e12) {}
    }
  });
  const res = await sendToAppsScript({
    action: "sync_exam_result_analysis_2026",
    examTerm: termKey,
    targetSheetId: "1PC2YnAk-atKQPLUemHoOYWuZ7UOm4Sd9EzYM0hEdRXQ",
    rows10: rows10,
    rows12: rows12,
    timestamp: new Date().toISOString()
  });
  if (res && res.ok) {
    showToast(`✅ தேர்ச்சிப் பகுப்பாய்வு Google Sheet-இல் ஒத்திசைக்கப்பட்டது! (10th: ${rows10.length} | 12th: ${rows12.length} பள்ளிகள்)`, "#16a34a", true);
  } else {
    showToast("⚠️ D1 சேமிக்கப்பட்டது; Google Sheet ஒத்திசைவில் பிழை: " + (res && res.error ? res.error : "தொடர்பு இல்லை"), "#d97706", true);
  }
}



// ============================================================================
// 10TH & 12TH STANDARD STUDENT PROGRESS REPORT GENERATOR & PDF DOWNLOADER
// ============================================================================
let _activeProgressReportFormat = "SINGLE_EXAM"; // "SINGLE_EXAM" | "ALL_EXAMS"
let _progReportSecFilter = "ALL";
let _progReportSelectedStuId = "ALL";
let _progReportSearchQuery = "";

function computeGradeFromMark100(markNum, isPass) {
  if (!isPass) return "E (தோல்வி)";
  const m = Number(markNum || 0);
  if (m >= 91) return "A1";
  if (m >= 81) return "A2";
  if (m >= 71) return "B1";
  if (m >= 61) return "B2";
  if (m >= 51) return "C1";
  if (m >= 41) return "C2";
  if (m >= 35) return "D";
  return "E";
}

function buildClassRankMapForEvaluatedStudents(evaluatedStudents, is12) {
  // v11.15: Standard Competition Ranking (1, 2, 2, 4 — Olympic / Excel RANK.EQ) for BOTH Class (School) & Section!
  const allPassedScores = [];
  const secPassedScores = {};
  (evaluatedStudents || []).forEach(st => {
    if (st && st.resultType === "PASS") {
      const tot = Number(is12 ? st.total600 : st.total500) || 0;
      if (tot > 0) {
        allPassedScores.push(tot);
        const secKey = String(st.section || "A").trim() || "A";
        if (!secPassedScores[secKey]) secPassedScores[secKey] = [];
        secPassedScores[secKey].push(tot);
      }
    }
  });
  allPassedScores.sort((a, b) => b - a);
  const classRankByScore = {};
  allPassedScores.forEach((sc, i) => {
    if (classRankByScore[sc] === undefined) classRankByScore[sc] = i + 1;
  });
  const secRankBySecAndScore = {};
  Object.keys(secPassedScores).forEach(secKey => {
    const arr = secPassedScores[secKey].sort((a, b) => b - a);
    const map = {};
    arr.forEach((sc, i) => {
      if (map[sc] === undefined) map[sc] = i + 1;
    });
    secRankBySecAndScore[secKey] = map;
  });
  return { _isDualRankV1028: true, classRankByScore, secRankBySecAndScore };
}

function buildSingleStudentProgressCardHtml(stu, calc, rankByScore, formatMode, forPrint) {
  const s = calc.sch || {};
  const rec = calc.rec || {};
  const is12 = (calc.std === "12");
  const maxTotal = is12 ? 600 : 500;
  const isSplit = isSplitMarkExamTerm(_activeMidTermTermKey);
  const secMap = {};
  (rec.sections || []).forEach(sec => { secMap[sec.secId] = sec; });
  const secObj = secMap[stu.section] || (rec.sections && rec.sections[0]) || { secId: stu.section || "A", medium: stu.medium || "TM", teachers: {} };
  const isEm = (String(secObj.medium || "").toUpperCase() === "EM" || String(stu.medium || "").toUpperCase() === "EM");
  const medLabel = isEm ? "English Medium" : "தமிழ் வழி (Tamil Medium)";

  normalizeStudentNamesTaEn(stu);
  const nameTaDisp = stu.nameTa || stu.name || "-";
  const nameEnDisp = stu.nameEn || stu.name || "-";
  const totScore = Number(is12 ? stu.total600 : stu.total500) || 0;
  const pctStr = (stu.resultType === "PASS" || stu.resultType === "FAIL")
    ? ((totScore / maxTotal) * 100).toFixed(2) + "%"
    : "-";
  const _stuSecKey = String(stu.section || "A").trim() || "A";
  const _clsRankNum = (rankByScore && rankByScore._isDualRankV1028)
    ? rankByScore.classRankByScore[totScore]
    : (rankByScore ? rankByScore[totScore] : null);
  const _secRankNum = (rankByScore && rankByScore._isDualRankV1028 && rankByScore.secRankBySecAndScore[_stuSecKey])
    ? rankByScore.secRankBySecAndScore[_stuSecKey][totScore]
    : _clsRankNum;
  const rankVal = (stu.resultType === "PASS" && _clsRankNum)
    ? (isEm ? `Sec: #${_secRankNum || _clsRankNum} | Class: #${_clsRankNum}` : `பிரிவு: #${_secRankNum || _clsRankNum} | வகுப்பு: #${_clsRankNum}`)
    : "-";
  const isPassOverall = (stu.resultType === "PASS");

  const numFont = "font-family:'Segoe UI',Arial,sans-serif; font-weight:900; letter-spacing:0px;";
  const bdr = "border:1.5px solid #1e293b; vertical-align:middle;";

  const subjectsList = is12
    ? get12thSection6Subjects(secObj).map(sk => HSC12_SUBJECT_MAP[sk] || { key: sk, code: "", labelTa: sk, labelEn: sk })
    : MIDTERM_CORE_SUBJECTS;

  let marksTableHtml = "";

  if (formatMode === "ALL_EXAMS") {
    // Multi-Exam Cumulative Progress Table across all 8 exams
    const uNo = String(s.uNo || "");
    const termCalcs = {};
    ORDERED_EXAM_TERM_KEYS.forEach(tk => {
      const tRec = getSchoolMidTermRecord(uNo, tk, is12 ? "12" : "10");
      const stuMatch = (tRec.students || []).find(x =>
        (stu.emisId && x.emisId === stu.emisId) ||
        (String(x.rollNo) === String(stu.rollNo) && String(x.nameEn || x.name) === String(stu.nameEn || stu.name))
      );
      termCalcs[tk] = stuMatch || null;
    });

    const subRowsHtml = subjectsList.map((subMeta, sIdx) => {
      const sk = subMeta.key;
      let sumMarks = 0, cntMarks = 0;
      const cellsHtml = ORDERED_EXAM_TERM_KEYS.map(tk => {
        const stMatch = termCalcs[tk];
        const raw = stMatch && stMatch.marks && stMatch.marks[sk] !== undefined ? String(stMatch.marks[sk]).trim() : "";
        if (!raw) return `<td style="${bdr} padding:5px 3px; text-align:center; color:#94a3b8;">-</td>`;
        if (raw.toUpperCase() === "AB" || raw.toUpperCase() === "EX") {
          return `<td style="${bdr} background:#fef2f2 !important; padding:5px 3px; text-align:center; ${numFont} color:#dc2626;">${raw.toUpperCase()}</td>`;
        }
        const mNum = Number(raw);
        if (!isNaN(mNum)) {
          sumMarks += mNum;
          cntMarks++;
        }
        const isSubFail = !isNaN(mNum) && mNum < 35;
        return `<td style="${bdr} background:${isSubFail ? '#fef2f2' : '#ffffff'} !important; padding:5px 3px; text-align:center; ${numFont} font-size:0.95rem; color:${isSubFail ? '#dc2626' : '#0f172a'};">${raw}</td>`;
      }).join("");

      const avgSub = cntMarks > 0 ? Math.round(sumMarks / cntMarks) : "-";
      return `
        <tr style="height:32px;">
          <td style="${bdr} background:#f8fafc !important; padding:5px 6px; text-align:center; ${numFont} font-size:0.86rem;">${sIdx + 1}</td>
          <td style="${bdr} background:#f8fafc !important; padding:5px 8px; text-align:left; font-weight:900; font-size:0.86rem; color:#0f294a;">
            ${isEm ? `<span>${escapeHtmlAttr(subMeta.labelEn)}</span>` : `<span class="ra-ta">${escapeHtmlAttr(subMeta.labelTa)}</span><span style="font-size:0.74rem; color:#475569; display:block;">${escapeHtmlAttr(subMeta.labelEn)}</span>`}
          </td>
          ${cellsHtml}
          <td style="${bdr} background:#eff6ff !important; padding:5px 4px; text-align:center; ${numFont} font-size:0.96rem; color:#1e3a8a;">${avgSub}</td>
        </tr>
      `;
    }).join("");

    const totalCellsHtml = ORDERED_EXAM_TERM_KEYS.map(tk => {
      const stMatch = termCalcs[tk];
      if (!stMatch || !stMatch.marks) return `<td style="${bdr} background:#f1f5f9 !important; text-align:center; color:#94a3b8;">-</td>`;
      let tSum = 0, anyM = false, anyFail = false;
      subjectsList.forEach(sm => {
        const v = String(stMatch.marks[sm.key] !== undefined ? stMatch.marks[sm.key] : "").trim();
        if (v !== "") {
          anyM = true;
          if (v.toUpperCase() === "AB" || Number(v) < 35) anyFail = true;
          if (!isNaN(Number(v))) tSum += Number(v);
        }
      });
      if (!anyM) return `<td style="${bdr} background:#f1f5f9 !important; text-align:center; color:#94a3b8;">-</td>`;
      return `<td style="${bdr} background:${anyFail ? '#fef2f2' : '#fef08a'} !important; padding:5px 3px; text-align:center; ${numFont} font-size:0.96rem; color:${anyFail ? '#dc2626' : '#0f294a'};">${tSum}<div style="font-size:0.66rem; font-weight:800;">${anyFail ? 'FAIL' : 'PASS'}</div></td>`;
    }).join("");

    marksTableHtml = `
      <table style="width:100%; border-collapse:collapse; margin-bottom:10px; table-layout:fixed;">
        <colgroup>
          <col style="width:5%;">
          <col style="width:21%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.2%;">
          <col style="width:8.4%;">
        </colgroup>
        <tr style="height:36px;">
          <td style="${bdr} background:#0f294a !important; color:#ffffff !important; text-align:center; font-weight:900; font-size:0.76rem;">${isEm ? "S.No" : "வ.எண்"}</td>
          <td style="${bdr} background:#0f294a !important; color:#ffffff !important; padding:4px 8px; text-align:left; font-weight:900; font-size:0.82rem;">${isEm ? "Subject" : "பாடம் (Subject)"}</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "1. Mid<br>Term 1" : "1. முதல்<br>பருவம்"}</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "2. Quarterly<br>Exam" : "2. காலாண்டுத்<br>தேர்வு"}</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "3. Mid<br>Term 2" : "3. இரண்டாம்<br>பருவம்"}</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "4. Half<br>Yearly" : "4. அரையாண்டுத்<br>தேர்வு"}</td>
          <td style="${bdr} background:#4c1d95 !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "5. Revision<br>Exam 1" : "5. திருப்புதல்<br>தேர்வு 1"}</td>
          <td style="${bdr} background:#4c1d95 !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "6. Revision<br>Exam 2" : "6. திருப்புதல்<br>தேர்வு 2"}</td>
          <td style="${bdr} background:#4c1d95 !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "7. Revision<br>Exam 3" : "7. திருப்புதல்<br>தேர்வு 3"}</td>
          <td style="${bdr} background:#0f766e !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.70rem; line-height:1.12;">${isEm ? "8. Special<br>Model" : "8. சிறப்பு<br>மாதிரி"}</td>
          <td style="${bdr} background:#0f294a !important; color:#fde047 !important; text-align:center; font-weight:900; font-size:0.74rem; line-height:1.12;">${isEm ? "Average<br>(Avg)" : "சராசரி<br>(Avg)"}</td>
        </tr>
        ${subRowsHtml}
        <tr style="height:36px;">
          <td colspan="2" style="${bdr} background:#0f294a !important; color:#ffffff !important; padding:5px 8px; text-align:right; font-weight:900; font-size:0.84rem;">${isEm ? `TOTAL MARKS (Out of ${maxTotal})` : `மொத்த மதிப்பெண் (Total / ${maxTotal})`}</td>
          ${totalCellsHtml}
          <td style="${bdr} background:#0f294a !important; color:#fde047 !important; text-align:center; ${numFont} font-size:0.96rem;">${totScore || "-"}</td>
        </tr>
      </table>
    `;
  } else {
    // Single Exam Detailed Progress Report Table (with Theory / Practical / Internal split if applicable)
    const subRowsHtml = subjectsList.map((subMeta, sIdx) => {
      const sk = subMeta.key;
      const evalPart = ensureStudentSubjectMarkParts(stu, sk, is12 ? "12" : "10", isSplit);
      const rawTot = evalPart.totalStr;
      const isNum = rawTot !== "" && rawTot !== "AB" && rawTot !== "EX" && !isNaN(Number(rawTot));
      const mNum = isNum ? Number(rawTot) : 0;
      const isSubPass = (rawTot === "EX") || (isNum && !evalPart.partFailed && mNum >= 35);
      // v11.15: Grade removed per TN Govt School 10th/12th examination standard (Marks + Rank only)
      const tObj = (secObj.teachers && secObj.teachers[sk]) ? secObj.teachers[sk] : {};
      const teacherName = tObj.nameTa || tObj.nameEn || "-";
      const pctWidth = isNum ? Math.min(100, Math.max(0, mNum)) : 0;
      const barColor = !isSubPass ? "#dc2626" : (mNum >= 80 ? "#16a34a" : (mNum >= 60 ? "#2563eb" : "#d97706"));

      const splitColsHtml = isSplit ? `
        <td style="${bdr} background:#ffffff !important; text-align:center; ${numFont} font-size:0.94rem; color:#1e293b;">${evalPart.th !== "" ? evalPart.th : "-"}</td>
        <td style="${bdr} background:#ffffff !important; text-align:center; ${numFont} font-size:0.94rem; color:#0f766e;">${evalPart.pr !== "" ? evalPart.pr : "-"}</td>
        <td style="${bdr} background:#ffffff !important; text-align:center; ${numFont} font-size:0.94rem; color:#4c1d95;">${evalPart.in !== "" ? evalPart.in : "-"}</td>
      ` : "";

      return `
        <tr style="height:34px;">
          <td style="${bdr} background:#f8fafc !important; text-align:center; ${numFont} font-size:0.88rem;">${sIdx + 1}</td>
          <td style="${bdr} background:#f8fafc !important; padding:4px 8px; text-align:left; font-weight:900; font-size:0.88rem; color:#0f294a;">
            ${isEm ? `<span>${escapeHtmlAttr(subMeta.labelEn)}</span>` : `<span class="ra-ta">${escapeHtmlAttr(subMeta.labelTa)}</span><span style="font-size:0.75rem; color:#475569; margin-left:4px;">(${escapeHtmlAttr(subMeta.labelEn)})</span>`}
          </td>
          <td style="${bdr} background:#f8fafc !important; text-align:center; ${numFont} font-size:0.86rem; color:#475569;">100</td>
          <td style="${bdr} background:#f8fafc !important; text-align:center; ${numFont} font-size:0.86rem; color:#475569;">35</td>
          ${splitColsHtml}
          <td style="${bdr} background:${!isSubPass && rawTot !== '' ? '#fef2f2' : '#fefce8'} !important; text-align:center; ${numFont} font-size:1.10rem; color:${!isSubPass && rawTot !== '' ? '#dc2626' : '#0f172a'};">${rawTot || "-"}</td>
          <td style="${bdr} background:#ffffff !important; padding:4px 6px; text-align:center;">
            <span style="display:inline-block; padding:2px 8px; border-radius:999px; font-size:0.74rem; font-weight:900; background:${rawTot === '' ? '#f1f5f9' : (isSubPass ? '#dcfce7' : '#fee2e2')} !important; color:${rawTot === '' ? '#64748b' : (isSubPass ? '#166534' : '#991b1b')} !important;">
              ${isEm ? (rawTot === "" ? "PENDING" : (isSubPass ? "PASS" : "FAIL")) : (rawTot === "" ? "நிலுவை" : (isSubPass ? "✅ தேர்ச்சி (PASS)" : "❌ தோல்வி (FAIL)"))}
            </span>
          </td>
        </tr>
      `;
    }).join("");

    marksTableHtml = `
      <table style="width:100%; border-collapse:collapse; margin-bottom:10px; table-layout:fixed;">
        <colgroup>
          <col style="width:${isSplit ? '5%' : '6%'};">
          <col style="width:${isSplit ? '31%' : '40%'};">
          <col style="width:${isSplit ? '7%' : '9%'};">
          <col style="width:${isSplit ? '7%' : '9%'};">
          ${isSplit ? '<col style="width:8%;"><col style="width:8%;"><col style="width:8%;">' : ''}
          <col style="width:${isSplit ? '11%' : '16%'};">
          <col style="width:${isSplit ? '15%' : '20%'};">
        </colgroup>
        <tr style="height:36px;">
          <td style="${bdr} background:#0f294a !important; color:#ffffff !important; text-align:center; font-weight:900; font-size:0.76rem;">${isEm ? "S.No" : "வ.எண்"}</td>
          <td style="${bdr} background:#0f294a !important; color:#ffffff !important; padding:4px 8px; text-align:left; font-weight:900; font-size:0.82rem;">${isEm ? "Subject" : "பாடம் (Subject)"}</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.72rem;">Max<br>100</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.72rem;">Min<br>35</td>
          ${isSplit ? `
            <td style="${bdr} background:#0f766e !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.72rem;">${isEm ? "Theory" : "கருத்தியல்<br>(Theory)"}</td>
            <td style="${bdr} background:#0f766e !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.72rem;">${isEm ? "Practical" : "செய்முறை<br>(Practical)"}</td>
            <td style="${bdr} background:#0f766e !important; color:#ffffff !important; text-align:center; font-weight:800; font-size:0.72rem;">${isEm ? "Internal" : "அகமதிப்பீடு<br>(Internal)"}</td>
          ` : ''}
          <td style="${bdr} background:#1e3a8a !important; color:#fde047 !important; text-align:center; font-weight:900; font-size:0.78rem;">${isEm ? "Marks<br>Obtained" : "பெற்ற<br>மதிப்பெண்"}</td>
          <td style="${bdr} background:#1e3a8a !important; color:#ffffff !important; text-align:center; font-weight:900; font-size:0.76rem;">${isEm ? "Result" : "தேர்ச்சி நிலை<br>(Result)"}</td>
        </tr>
        ${subRowsHtml}
        <tr style="height:36px;">
          <td colspan="2" style="${bdr} background:#0f294a !important; color:#ffffff !important; padding:5px 10px; text-align:right; font-weight:900; font-size:0.88rem;">${isEm ? "GRAND TOTAL" : "மொத்த மதிப்பெண் (GRAND TOTAL)"}</td>
          <td style="${bdr} background:#f1f5f9 !important; text-align:center; ${numFont} font-size:0.92rem;">${maxTotal}</td>
          <td style="${bdr} background:#f1f5f9 !important; text-align:center; ${numFont} font-size:0.92rem;">${is12 ? 210 : 175}</td>
          ${isSplit ? `<td colspan="3" style="${bdr} background:#f1f5f9 !important; text-align:center; font-size:0.76rem; font-weight:800; color:#475569;">${isEm ? "Average" : "சராசரி (Average)"}: <strong>${pctStr}</strong></td>` : ''}
          <td style="${bdr} background:#fef08a !important; text-align:center; ${numFont} font-size:1.18rem; color:#0f294a;">${totScore || "-"}</td>
          <td style="${bdr} background:${isPassOverall ? '#dcfce7' : '#fee2e2'} !important; padding:4px 6px; text-align:center; font-weight:900; font-size:0.80rem; color:${isPassOverall ? '#166534' : '#991b1b'}; line-height:1.25;">
            <div>${isEm ? (isPassOverall ? "PASSED" : (stu.resultType === "FAIL" ? "FAILED" : stu.resultType)) : (isPassOverall ? "🏆 தேர்ச்சி (PASSED)" : (stu.resultType === "FAIL" ? "❌ தோல்வி (FAILED)" : stu.resultType))} (${pctStr})</div>
            <div style="font-size:0.74rem; color:#1e3a8a; margin-top:2px;">${rankVal}</div>
          </td>
        </tr>
      </table>
    `;
  }

  const remarkText = isEm
    ? (isPassOverall
        ? (totScore / maxTotal >= 0.85
            ? "Outstanding Academic Performance! Keep up this dedication to achieve District / State excellence in the Public Examination."
            : "Good Progress — Passed in all subjects. Continue steady practice to achieve even higher scores.")
        : "Needs Focused Remedial Support in the failed subject(s). Daily revision and guided practice will help achieve 100% pass in the next exam.")
    : (isPassOverall
        ? (totScore / maxTotal >= 0.85
            ? "🌟 மிகச்சிறப்பான தேர்ச்சி! தொடர்ந்து இதே ஆர்வத்துடன் பயின்று அரசுப் பொதுத்தேர்வில் மாநில / மாவட்ட அளவில் சாதனை படைக்க வாழ்த்துகள்! (Outstanding Academic Performance!)"
            : "✅ அனைத்துப் பாடங்களிலும் தேர்ச்சி! இன்னும் கூடுதல் மதிப்பெண்கள் பெறத் தொடர்ந்து முயற்சி செய்யவும். (Good Progress — Keep Aiming Higher!)")
        : "💡 தோல்வியடைந்த பாடங்களில் சிறப்புக் கவனம் செலுத்தி, தினசரி திருப்புதல் பயிற்சிகள் மூலம் வரும் தேர்வில் 100% தேர்ச்சி பெற வாழ்த்துகள்! (Needs Focused Remedial Support)");

  const termExamEnDisp = String((calc.termMeta && (calc.termMeta.reportHeaderEn || calc.termMeta.shortName)) || "").replace(/Result\s*Analysis\s*Report/gi, "").replace(/[-–—\s]+$/g, "").trim();

  return `
    <div class="ra-report-sheet" style="background:#ffffff !important; color:#000000 !important; border:2.5px solid #0f294a; border-radius:12px; padding:14px 18px; margin-bottom:16px; font-family:'Segoe UI',Arial,sans-serif; box-sizing:border-box; page-break-inside:avoid;">
      <!-- Official School Header Banner -->
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid #0f294a; padding-bottom:8px; margin-bottom:10px;">
        <div style="background:#0f294a !important; color:#ffffff !important; padding:6px 12px; border-radius:8px; font-weight:900; font-size:0.78rem; line-height:1.25;">
          <div>${isEm ? "SCHOOL EDUCATION DEPARTMENT" : "பள்ளிக் கல்வித்துறை – சிவகங்கை மாவட்டம்"}</div>
          <div style="color:#fde047; font-size:0.70rem;">${isEm ? `SIVAGANGAI DISTRICT • U.NO: ${escapeHtmlAttr(s.uNo || "")}` : `SCHOOL EDUCATION DEPT • U.NO: ${escapeHtmlAttr(s.uNo || "")}`}</div>
        </div>
        <div style="text-align:center; flex:1; padding:0 10px;">
          ${isEm ? `
            <div style="font-size:1.12rem; font-weight:900; color:#0f294a;">${escapeHtmlAttr(s.nameEn || s.nameTa || "")}</div>
            ${s.udiseNo ? `<div style="font-size:0.78rem; font-weight:800; color:#334155;">UDISE: ${escapeHtmlAttr(s.udiseNo)}</div>` : ""}
            <div style="display:inline-block; background:#fef3c7 !important; border:1.5px solid #d97706; color:#92400e !important; padding:2px 14px; border-radius:999px; font-size:0.80rem; font-weight:900; margin-top:3px;">
              STUDENT PROGRESS REPORT CARD • 2026–2027
            </div>
          ` : `
            <div class="ra-ta" style="font-size:1.18rem; font-weight:900; color:#0f294a;">${escapeHtmlAttr(s.nameTa || s.nameEn || "")}</div>
            <div style="font-size:0.86rem; font-weight:900; color:#334155;">${escapeHtmlAttr(s.nameEn || "")} ${s.udiseNo ? `• UDISE: ${escapeHtmlAttr(s.udiseNo)}` : ""}</div>
            <div style="display:inline-block; background:#fef3c7 !important; border:1.5px solid #d97706; color:#92400e !important; padding:2px 14px; border-radius:999px; font-size:0.80rem; font-weight:900; margin-top:3px;">
              🎓 மாணவர் தேர்ச்சி முன்னேற்ற அறிக்கை (STUDENT PROGRESS REPORT CARD • 2026–2027)
            </div>
          `}
        </div>
        <div style="text-align:right; background:#f0fdfa !important; border:1.5px solid #0f766e; padding:5px 12px; border-radius:8px; font-weight:900; font-size:0.80rem; color:#0f766e;">
          <div>${isEm ? (is12 ? "12th Standard (HSC +2)" : "10th Standard (SSLC)") : (is12 ? "📙 12-ஆம் வகுப்பு (HSC +2)" : "📘 10-ஆம் வகுப்பு (SSLC)")}</div>
          <div style="font-size:0.74rem; color:#0f294a; margin-top:2px;">${escapeHtmlAttr(isEm ? termExamEnDisp : (calc.termMeta ? calc.termMeta.shortName : ""))}</div>
        </div>
      </div>

      <!-- Student Demographic Profile Table -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:10px; table-layout:fixed;">
        <tr>
          <td style="${bdr} background:#f8fafc !important; padding:6px 10px; width:34%; text-align:left;">
            <div style="font-size:0.72rem; color:#64748b; font-weight:800;">${isEm ? "Student Name:" : "மாணவர் பெயர் (தமிழில் / English):"}</div>
            ${isEm ? `
              <div style="font-size:0.98rem; font-weight:900; color:#0f294a;">${escapeHtmlAttr(nameEnDisp)}</div>
            ` : `
              <div class="ra-ta" style="font-size:0.98rem; font-weight:900; color:#0f294a;">${escapeHtmlAttr(nameTaDisp)}</div>
              <div style="font-size:0.84rem; font-weight:900; color:#1e3a8a;">${escapeHtmlAttr(nameEnDisp)}</div>
            `}
          </td>
          <td style="${bdr} background:#f8fafc !important; padding:6px 10px; width:22%; text-align:left;">
            <div style="font-size:0.72rem; color:#64748b; font-weight:800;">${isEm ? "EMIS ID &amp; Roll No:" : "EMIS எண் &amp; வரிசை எண்:"}</div>
            <div style="${numFont} font-size:0.92rem; color:#0f294a;">EMIS: ${escapeHtmlAttr(stu.emisId || "-")}</div>
            <div style="font-size:0.78rem; font-weight:800; color:#475569;">Roll No: <strong>${escapeHtmlAttr(stu.rollNo || "-")}</strong> | ${isEm ? "DOB" : "பிறந்த தேதி"}: ${escapeHtmlAttr(stu.dob || "-")}</div>
          </td>
          <td style="${bdr} background:#f8fafc !important; padding:6px 10px; width:24%; text-align:left;">
            <div style="font-size:0.72rem; color:#64748b; font-weight:800;">${isEm ? "Class, Section &amp; Medium:" : "வகுப்பு, பிரிவு &amp; பயிற்று மொழி:"}</div>
            <div style="font-size:0.88rem; font-weight:900; color:#0f766e;">${isEm ? `${is12 ? "12th Std" : "10th Std"} — Section ${escapeHtmlAttr(stu.section || "A")}` : `${is12 ? "12-ஆம் வகுப்பு" : "10-ஆம் வகுப்பு"} — பிரிவு ${escapeHtmlAttr(stu.section || "A")}`}</div>
            <div style="font-size:0.76rem; font-weight:800; color:#334155;">${medLabel}</div>
          </td>
          <td style="${bdr} background:${isPassOverall ? '#f0fdf4' : '#fef2f2'} !important; padding:6px 10px; width:20%; text-align:center;">
            <div style="font-size:0.72rem; color:#64748b; font-weight:800;">${isEm ? "Total Marks &amp; Rank:" : "மொத்த மதிப்பெண் &amp; தரம்:"}</div>
            <div style="${numFont} font-size:1.22rem; color:${isPassOverall ? '#15803d' : '#dc2626'};">${totScore || 0} / ${maxTotal} (${pctStr})</div>
            <div style="font-size:0.76rem; font-weight:900; color:#1e3a8a;">${isEm ? "Class Rank" : "தரவரிசை (Rank)"}: ${rankVal}</div>
          </td>
        </tr>
      </table>

      <!-- Marks Table -->
      ${marksTableHtml}

      <!-- Teacher Remarks & 3 Official Signatures Footer -->
      <div style="background:#fffbeb !important; border:1.5px solid #fcd34d; border-radius:8px; padding:7px 12px; margin-bottom:12px; font-size:0.80rem; font-weight:800; color:#78350f;">
        <strong>${isEm ? "Class Teacher / Headmaster Remarks:" : "📝 வகுப்பு ஆசிரியர் / தலைமை ஆசிரியர் குறிப்பு (Remarks):"}</strong> <span class="${isEm ? '' : 'ra-ta'}">${remarkText}</span>
      </div>

      <table style="width:100%; border-collapse:collapse; table-layout:fixed; margin-top:16px;">
        <tr>
          <td style="border:none; text-align:center; padding-top:22px; font-weight:900; font-size:0.82rem; color:#0f294a;">
            <div style="border-top:1.5px dashed #475569; width:75%; margin:0 auto; padding-top:4px;">${isEm ? "Class Teacher's Signature" : "👨‍🏫 வகுப்பு ஆசிரியர் கையொப்பம்<br><span style='font-size:0.72rem; color:#64748b;'>(Class Teacher's Signature)</span>"}</div>
          </td>
          <td style="border:none; text-align:center; padding-top:22px; font-weight:900; font-size:0.82rem; color:#0f294a;">
            <div style="border-top:1.5px dashed #475569; width:75%; margin:0 auto; padding-top:4px;">${isEm ? "Parent / Guardian's Signature" : "👨‍👩‍👧 பெற்றோர் / பாதுகாவலர் கையொப்பம்<br><span style='font-size:0.72rem; color:#64748b;'>(Parent / Guardian's Signature)</span>"}</div>
          </td>
          <td style="border:none; text-align:center; padding-top:22px; font-weight:900; font-size:0.82rem; color:#0f294a;">
            <div style="border-top:1.5px dashed #475569; width:75%; margin:0 auto; padding-top:4px;">${isEm ? `Headmaster / Principal's Signature &amp; Seal<br><span style="font-size:0.72rem; color:#64748b;">(${escapeHtmlAttr(s.hmName || "Headmaster / Principal")})</span>` : `🏫 தலைமை ஆசிரியர் / முதல்வர் கையொப்பம் &amp; முத்திரை<br><span style="font-size:0.72rem; color:#64748b;">(${escapeHtmlAttr(s.hmTa || s.hmName || "Headmaster / Principal")})</span>`}</div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

function renderSchoolProgressReportPane(calc) {
  const pane = document.getElementById("mtSubPaneProgress");
  if (!pane) return;
  const is12 = (calc.std === "12");
  const maxTotal = is12 ? 600 : 500;
  const sections = (calc.rec && Array.isArray(calc.rec.sections)) ? calc.rec.sections : [{ secId: "A", medium: "TM" }];
  const allStudents = Array.isArray(calc.evaluatedStudents) ? calc.evaluatedStudents : [];
  const rankByScore = buildClassRankMapForEvaluatedStudents(allStudents, is12);

  const secFiltered = allStudents.filter(st => _progReportSecFilter === "ALL" || st.section === _progReportSecFilter);
  const q = (_progReportSearchQuery || "").trim().toLowerCase();
  const matchingStudents = secFiltered.filter(st => {
    if (!q) return true;
    const hay = `${st.rollNo || ""} ${st.emisId || ""} ${st.nameTa || ""} ${st.nameEn || ""} ${st.name || ""}`.toLowerCase();
    return hay.includes(q);
  });

  // If selected student is not in secFiltered, fallback to first student for preview
  let previewStudent = matchingStudents[0] || allStudents[0] || null;
  if (_progReportSelectedStuId !== "ALL") {
    const found = allStudents.find(st => String(st.id || st.rollNo) === String(_progReportSelectedStuId));
    if (found) previewStudent = found;
  }

  const secOptsHtml = `<option value="ALL" ${_progReportSecFilter === "ALL" ? "selected" : ""}>அனைத்துப் பிரிவுகள் (${allStudents.length} மாணவர்கள்)</option>` +
    sections.map(sec => {
      const cnt = allStudents.filter(x => x.section === sec.secId).length;
      return `<option value="${escapeHtmlAttr(sec.secId)}" ${_progReportSecFilter === sec.secId ? "selected" : ""}>பிரிவு ${escapeHtmlAttr(sec.secId)} (${cnt} மாணவர்கள்)</option>`;
    }).join("");

  const stuOptsHtml = `<option value="ALL" ${_progReportSelectedStuId === "ALL" ? "selected" : ""}>-- அனைத்து மாணவர்கள் (${matchingStudents.length} பேர்) --</option>` +
    secFiltered.map(st => {
      const sid = String(st.id || st.rollNo);
      const sel = (sid === String(_progReportSelectedStuId)) ? "selected" : "";
      return `<option value="${escapeHtmlAttr(sid)}" ${sel}>${escapeHtmlAttr(st.rollNo || "")} - ${escapeHtmlAttr(st.nameTa || st.nameEn || st.name)}</option>`;
    }).join("");

  const rosterRowsHtml = matchingStudents.map((st, idx) => {
    const sid = String(st.id || st.rollNo);
    const tot = Number(is12 ? st.total600 : st.total500) || 0;
    const pct = (st.resultType === "PASS" || st.resultType === "FAIL") ? ((tot / maxTotal) * 100).toFixed(1) + "%" : "-";
    const rnk = (st.resultType === "PASS" && rankByScore[tot]) ? `#${rankByScore[tot]}` : "-";
    const isSel = previewStudent && String(previewStudent.id || previewStudent.rollNo) === sid;
    return `
      <tr style="background:${isSel ? '#eff6ff' : '#ffffff'};">
        <td style="text-align:center; font-weight:900;">${idx + 1}</td>
        <td style="text-align:center; font-family:monospace; font-weight:900;">${escapeHtmlAttr(st.rollNo || "-")}</td>
        <td style="text-align:center; font-family:monospace; font-size:0.78rem; font-weight:800;">${escapeHtmlAttr(st.emisId || "-")}</td>
        <td>
          <div class="ra-ta" style="font-weight:900; color:#0f294a;">${escapeHtmlAttr(st.nameTa || st.name || "-")}</div>
          <div style="font-size:0.74rem; color:#475569; font-weight:800;">${escapeHtmlAttr(st.nameEn || "")}</div>
        </td>
        <td style="text-align:center; font-weight:900;">${escapeHtmlAttr(st.section || "A")}</td>
        <td style="text-align:center; font-weight:900; font-size:0.95rem; color:#1e3a8a;">${tot > 0 ? `${tot} / ${maxTotal}` : "-"}</td>
        <td style="text-align:center; font-weight:800;">${pct}</td>
        <td style="text-align:center;">${st.resultBadge || "-"}</td>
        <td style="text-align:center; font-weight:900; color:#6d28d9;">${rnk}</td>
        <td style="text-align:center; white-space:nowrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="onSelectStudentForProgressReport('${escapeHtmlAttr(sid)}')" style="padding:3px 8px; font-size:0.74rem; font-weight:900; border-color:#2563eb; color:#1d4ed8;">
            👁️ Card View
          </button>
          <button type="button" class="btn btn-primary btn-sm" onclick="downloadStudentProgressReportPdf('${escapeHtmlAttr(sid)}', this)" style="padding:3px 9px; font-size:0.74rem; font-weight:900; background:#dc2626; border-color:#b91c1c; margin-left:4px;">
            📥 PDF பதிவிறக்கு
          </button>
        </td>
      </tr>
    `;
  }).join("");

  pane.innerHTML = `
    <!-- Progress Report Controls & Bulk Download Bar -->
    <div style="background:linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%); border:2px solid #fb923c; border-left:6px solid #ea580c; border-radius:12px; padding:12px 16px; margin-bottom:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
        <div>
          <div style="font-size:1.02rem; font-weight:900; color:#9a3412;">
            🎓 ${is12 ? "12-ஆம் வகுப்பு (HSC +2)" : "10-ஆம் வகுப்பு (SSLC)"} — மாணவர் தேர்ச்சி முன்னேற்ற அறிக்கை (Student Progress Report Card) <span style="display:inline-block; background:#fef3c7; color:#92400e; border:1px solid #f59e0b; padding:2px 9px; border-radius:999px; font-size:0.74rem; font-weight:800; margin-left:6px; vertical-align:middle;">தேவைப்பட்டால் மட்டும்</span>
          </div>
          <div style="font-size:0.78rem; color:#7c2d12; font-weight:700;">
            தனிப்பட்ட மாணவருக்கோ அல்லது வகுப்பு/பிரிவு முழுமைக்குமோ அரசின் அதிகாரப்பூர்வ வடிவமைப்பில் (வகுப்பு ஆசிரியர், பெற்றோர் &amp; தலைமை ஆசிரியர் கையொப்பப் பகுதியுடன்) PDF பதிவிறக்கம் செய்யலாம்.
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="downloadStudentProgressReportPdf('CURRENT_PREVIEW', this)" style="background:#1d4ed8; border-color:#1e40af; color:#ffffff; font-weight:900; padding:7px 14px;">
            📥 இம்மாணவரின் Progress Report PDF பதிவிறக்கு
          </button>
          <button type="button" class="btn btn-success btn-sm" onclick="downloadStudentProgressReportPdf('BULK_FILTERED', this)" style="background:#15803d; border-color:#166534; color:#ffffff; font-weight:900; padding:7px 14px;">
            📥 பிரிவு முழுமைக்கும் (${matchingStudents.length} மாணவர்கள்) PDF பதிவிறக்கு
          </button>
        </div>
      </div>

      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; background:#ffffff; padding:10px 12px; border-radius:10px; border:1px solid #fed7aa;">
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:0.78rem; font-weight:900; color:#9a3412;">📋 அறிக்கை வகை:</span>
          <select class="form-control" style="width:auto; font-size:0.80rem; font-weight:900; padding:4px 8px; border-color:#ea580c;" onchange="_activeProgressReportFormat=this.value; renderSchoolMidTermModule();">
            <option value="SINGLE_EXAM" ${_activeProgressReportFormat === "SINGLE_EXAM" ? "selected" : ""}>📄 தற்போதைய தேர்வு Progress Report (Theory/Practical/Internal + Grade)</option>
            <option value="ALL_EXAMS" ${_activeProgressReportFormat === "ALL_EXAMS" ? "selected" : ""}>📈 அனைத்து 8 தேர்வுகளின் ஒப்பீட்டு Progress Report (All Exams Cumulative)</option>
          </select>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:0.78rem; font-weight:900; color:#0f294a;">🏫 பிரிவு:</span>
          <select class="form-control" style="width:auto; font-size:0.80rem; font-weight:900; padding:4px 8px;" onchange="_progReportSecFilter=this.value; _progReportSelectedStuId='ALL'; renderSchoolMidTermModule();">
            ${secOptsHtml}
          </select>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:0.78rem; font-weight:900; color:#0f294a;">👩‍🎓 மாணவர்:</span>
          <select class="form-control" style="width:auto; max-width:250px; font-size:0.80rem; font-weight:900; padding:4px 8px;" onchange="onSelectStudentForProgressReport(this.value)">
            ${stuOptsHtml}
          </select>
        </div>
        <input type="text" class="form-control" style="width:190px; font-size:0.80rem; padding:4px 8px; font-weight:800;" placeholder="🔍 பெயர் / EMIS / Roll No தேடு..." value="${escapeHtmlAttr(_progReportSearchQuery)}" oninput="_progReportSearchQuery=this.value; renderSchoolMidTermModule();">
      </div>
    </div>

    <!-- Student Roster Quick Selection & Individual PDF Table -->
    <div class="table-responsive" style="max-height:250px; overflow-y:auto; border:1.5px solid #cbd5e1; border-radius:10px; margin-bottom:16px;">
      <table class="data-table" style="margin:0; font-size:0.80rem;">
        <thead style="position:sticky; top:0; z-index:4;">
          <tr style="background:#0f294a; color:#ffffff;">
            <th style="width:44px; text-align:center;">வ.எண்</th>
            <th style="width:75px; text-align:center;">Roll No</th>
            <th style="width:110px; text-align:center;">EMIS ID</th>
            <th>மாணவர் பெயர் (தமிழில் &amp; English)</th>
            <th style="width:65px; text-align:center;">பிரிவு</th>
            <th style="width:95px; text-align:center;">மொத்தம்</th>
            <th style="width:75px; text-align:center;">சதவீதம்</th>
            <th style="width:120px; text-align:center;">தேர்ச்சி நிலை</th>
            <th style="width:65px; text-align:center;">Rank</th>
            <th style="width:210px; text-align:center;">Progress Report பதிவிறக்கம்</th>
          </tr>
        </thead>
        <tbody>
          ${rosterRowsHtml || `<tr><td colspan="10" style="text-align:center; padding:20px; font-weight:800; color:#64748b;">மாணவர்கள் விவரம் இல்லை. Class Master பகுதியில் EMIS Student List (.xlsx) பதிவேற்றவும்.</td></tr>`}
        </tbody>
      </table>
    </div>

    <!-- Live Preview of Selected Student's Progress Report Card -->
    <div style="font-size:0.88rem; font-weight:900; color:#0f294a; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
      <span>👁️ மாணவர் முன்னேற்ற அறிக்கை நேரடி மாதிரிப் பார்வை (Live Progress Report Card Preview):</span>
      ${previewStudent ? `<span style="font-size:0.78rem; color:#1d4ed8;">தேர்ந்தெடுக்கப்பட்டுள்ள மாணவர்: <strong>${escapeHtmlAttr(previewStudent.nameTa || previewStudent.nameEn || previewStudent.name)} (Roll No: ${escapeHtmlAttr(previewStudent.rollNo || "-")})</strong></span>` : ""}
    </div>
    <div id="raStudentProgressCardPreviewBox">
      ${previewStudent ? buildSingleStudentProgressCardHtml(previewStudent, calc, rankByScore, _activeProgressReportFormat, false) : ""}
    </div>
  `;
}

function onSelectStudentForProgressReport(stuId) {
  _progReportSelectedStuId = String(stuId || "ALL");
  renderSchoolMidTermModule();
  const box = document.getElementById("raStudentProgressCardPreviewBox");
  if (box && typeof box.scrollIntoView === "function") {
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

async function downloadStudentProgressReportPdf(targetModeOrStuId, btnEl) {
  if (!activeSchoolSession) return;
  const uNo = String(activeSchoolSession.uNo);
  const calc = computeSchoolExamResultAnalysis(uNo, _activeMidTermTermKey, _activeResultAnalysisStd);
  const is12 = (calc.std === "12");
  const allStudents = Array.isArray(calc.evaluatedStudents) ? calc.evaluatedStudents : [];
  if (allStudents.length === 0) {
    showToast("⚠️ மாணவர்கள் விவரம் இல்லை!", "#f59e0b");
    return;
  }
  const rankByScore = buildClassRankMapForEvaluatedStudents(allStudents, is12);

  let targetStudents = [];
  if (targetModeOrStuId === "BULK_FILTERED") {
    targetStudents = allStudents.filter(st => _progReportSecFilter === "ALL" || st.section === _progReportSecFilter);
  } else if (targetModeOrStuId === "CURRENT_PREVIEW") {
    if (_progReportSelectedStuId !== "ALL") {
      const f = allStudents.find(st => String(st.id || st.rollNo) === String(_progReportSelectedStuId));
      if (f) targetStudents = [f];
    }
    if (targetStudents.length === 0) {
      const secList = allStudents.filter(st => _progReportSecFilter === "ALL" || st.section === _progReportSecFilter);
      if (secList[0]) targetStudents = [secList[0]];
    }
  } else {
    const f = allStudents.find(st => String(st.id || st.rollNo) === String(targetModeOrStuId));
    if (f) targetStudents = [f];
  }

  if (targetStudents.length === 0) {
    showToast("⚠️ பதிவிறக்க மாணவர் தேர்ந்தெடுக்கப்படவில்லை!", "#f59e0b");
    return;
  }

  // Update preview box to show the selected student
  if (targetStudents.length === 1) {
    _progReportSelectedStuId = String(targetStudents[0].id || targetStudents[0].rollNo);
    const previewBox = document.getElementById("raStudentProgressCardPreviewBox");
    if (previewBox) {
      previewBox.innerHTML = buildSingleStudentProgressCardHtml(targetStudents[0], calc, rankByScore, _activeProgressReportFormat, false);
    }
  }

  const origHtml = btnEl ? btnEl.innerHTML : "";
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = `⏳ PDF (${targetStudents.length}) தயாராகிறது...`;
  }

  const RENDER_WIDTH_PX = 1080;
  const tempContainer = document.createElement("div");
  tempContainer.id = "ceosvgProgPdfWrapV1209_" + Date.now();
  tempContainer.style.cssText = `position:absolute; left:0; top:0; margin:0; padding:0; width:${RENDER_WIDTH_PX}px; min-width:${RENDER_WIDTH_PX}px; background:#ffffff !important; z-index:-9999; opacity:0.01; pointer-events:none; overflow:visible !important;`;
  document.body.appendChild(tempContainer);

  try {
    // v11.15: 2 Students per A4 Portrait page (210 x 297 mm) — Top half (6..144 mm) + Dashed cut line (148.5 mm) + Bottom half (153..291 mm)
    const pdfDoc = new window.jspdf.jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    const PAGE_W = 210, PAGE_H = 297;
    const SLOT_MAX_W = 198, SLOT_MAX_H = 138;
    const TOP_SLOT_Y = 6, BOT_SLOT_Y = 153, CUT_Y = 148.5;

    for (let i = 0; i < targetStudents.length; i++) {
      const slotIdx = i % 2; // 0 = Top half, 1 = Bottom half
      const pageNum = Math.floor(i / 2) + 1;
      if (slotIdx === 0) {
        if (pageNum > 1) pdfDoc.addPage("a4", "portrait");
        pdfDoc.setPage(pageNum);
        pdfDoc.setFillColor(255, 255, 255);
        pdfDoc.rect(0, 0, PAGE_W, PAGE_H, "F");
      } else {
        pdfDoc.setPage(pageNum);
      }

      const cardHtml = buildSingleStudentProgressCardHtml(targetStudents[i], calc, rankByScore, _activeProgressReportFormat, true);
      tempContainer.innerHTML = `<div style="width:${RENDER_WIDTH_PX}px; padding:8px 10px; background:#ffffff; box-sizing:border-box;">${cardHtml}</div>`;
      const pageEl = tempContainer.firstElementChild;

      pageEl.querySelectorAll("td, th, div, span, strong").forEach(el => {
        el.style.letterSpacing = "0px";
        if (/[஀-௿]/.test(el.textContent || "")) {
          el.style.fontFamily = "'Nirmala UI', 'Latha', 'Noto Sans Tamil', 'Segoe UI', Arial, sans-serif";
          el.style.fontWeight = "700";
        }
      });

      await new Promise(r => setTimeout(r, 25));
      const fullW = Math.max(RENDER_WIDTH_PX, pageEl.scrollWidth || RENDER_WIDTH_PX);
      const fullH = Math.max(100, pageEl.scrollHeight || pageEl.offsetHeight || 680);

      const canvas = await window.html2canvas(pageEl, {
        scale: 2.2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: fullW,
        height: fullH,
        windowWidth: fullW,
        windowHeight: fullH,
        scrollX: 0,
        scrollY: 0,
        onclone: function(clonedDoc) {
          try {
            clonedDoc.documentElement.style.cssText = "margin:0 !important;padding:0 !important;overflow:visible !important;background:#ffffff !important;";
            clonedDoc.body.style.cssText = `margin:0 !important;padding:0 !important;overflow:visible !important;background:#ffffff !important;width:${fullW}px !important;`;
            const cWrap = clonedDoc.getElementById(tempContainer.id);
            if (cWrap) {
              cWrap.style.cssText = `position:static !important;left:0 !important;top:0 !important;margin:0 !important;padding:0 !important;width:${fullW}px !important;opacity:1 !important;background:#ffffff !important;overflow:visible !important;`;
              clonedDoc.body.innerHTML = "";
              clonedDoc.body.appendChild(cWrap);
            }
          } catch (_ce) {}
        }
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.96);
      const ratio = canvas.width / canvas.height;
      let drawW = SLOT_MAX_W;
      let drawH = drawW / ratio;
      if (drawH > SLOT_MAX_H) {
        drawH = SLOT_MAX_H;
        drawW = drawH * ratio;
      }
      const xOffset = (PAGE_W - drawW) / 2;
      const slotBaseY = (slotIdx === 0) ? TOP_SLOT_Y : BOT_SLOT_Y;
      const yOffset = slotBaseY + (SLOT_MAX_H - drawH) / 2;
      pdfDoc.addImage(imgData, "JPEG", xOffset, yOffset, drawW, drawH);

      // Draw subtle dashed center cut line when 2nd student is placed on the same A4 Portrait sheet
      if (slotIdx === 1) {
        pdfDoc.setDrawColor(148, 163, 184);
        pdfDoc.setLineWidth(0.3);
        if (typeof pdfDoc.setLineDashPattern === "function") pdfDoc.setLineDashPattern([2.5, 2.5], 0);
        pdfDoc.line(8, CUT_Y, PAGE_W - 8, CUT_Y);
        if (typeof pdfDoc.setLineDashPattern === "function") pdfDoc.setLineDashPattern([], 0);
      }
    }

    const safeSch = String(calc.sch.nameEn || ("School_" + uNo)).replace(/[^A-Za-z0-9]+/g, "_").slice(0, 24);
    const stdLbl = is12 ? "12th" : "10th";
    const fileName = targetStudents.length === 1
      ? `[${uNo}]_${stdLbl}_${String(targetStudents[0].rollNo || "Stu")}_${String(targetStudents[0].nameEn || "Student").replace(/[^A-Za-z0-9]+/g, "_")}_Progress_Report.pdf`
      : `[${uNo}]_${safeSch}_${stdLbl}_Sec_${_progReportSecFilter}_Progress_Reports_${targetStudents.length}_Students.pdf`;

    pdfDoc.save(fileName);
    showToast(`🎓 [${fileName}] — ${targetStudents.length} மாணவர்கள் (${Math.ceil(targetStudents.length / 2)} A4 Portrait பக்கங்கள், பக்கத்திற்கு 2 மாணவர்கள்) பதிவிறக்கப்பட்டது!`, "#16a34a", true);
  } catch (err) {
    console.error("Progress Report PDF error:", err);
    showToast("⚠️ PDF உருவாக்குவதில் பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.", "#dc2626");
  } finally {
    if (tempContainer && tempContainer.parentNode) {
      tempContainer.parentNode.removeChild(tempContainer);
    }
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = origHtml;
    }
  }
}
;