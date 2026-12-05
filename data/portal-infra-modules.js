// ============================================================================
// CEOSVG PORTAL INFRASTRUCTURE, MAINTENANCE, ALT-CLASSROOMS & TAMIL BLOCKS (v11.14)
// ============================================================================


// --- [Extracted Script Block #82] ---
// === CEOSVG v11.14: Govt High/HSS Schools Alternate Arrangement Classrooms Form & Admin 11-Col Direct D1 Engine ===
(function() {
  if (window.__ceosvgAltClassroomV1101Loaded) return;
  window.__ceosvgAltClassroomV1101Loaded = true;

  window._altClassroomLiveD1MapV1101 = window._altClassroomLiveD1MapV1101 || {};

  function escH(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }

  function calcTotalFromStudentsMap(clsMap) {
    if (!clsMap || typeof clsMap !== "object") return 0;
    let tot = 0;
    Object.values(clsMap).forEach(c => {
      if (!c || typeof c !== "object") return;
      const directTot = Number(c.total || 0);
      const tm = Number(c.tm_b || c.tmBoys || 0) + Number(c.tm_g || c.tmGirls || 0);
      const em = Number(c.em_b || c.emBoys || 0) + Number(c.em_g || c.emGirls || 0);
      const bg = Number(c.boys || 0) + Number(c.girls || 0);
      const tmEm = Number(c.tm || 0) + Number(c.em || 0);
      tot += Math.max(directTot, tm + em, bg, tmEm);
    });
    return tot;
  }

  function getSchoolTotalStudentsV1098(sch) {
    if (!sch || !sch.uNo) return 0;
    const uNo = String(sch.uNo).trim();
    try {
      const ex = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo]) ? schoolExtraDataStore[uNo] : null;
      if (ex) {
        const t1 = calcTotalFromStudentsMap(ex.students || ex.classes);
        if (t1 > 0) return t1;
      }
    } catch (_e1) {}
    try {
      if (typeof getDistrictAllSchoolsEnrollmentList === "function") {
        const list = getDistrictAllSchoolsEnrollmentList();
        const hit = (list || []).find(r => String(r.uNo) === uNo);
        if (hit && Number(hit.totalStudents || hit.grandTotal || hit.total || 0) > 0) {
          return Number(hit.totalStudents || hit.grandTotal || hit.total || 0);
        }
      }
    } catch (_e2) {}
    try {
      if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && String(activeSchoolSession.uNo) === uNo) {
        const el = document.getElementById("kpiDashTotalStudents");
        const n = el ? parseInt(String(el.textContent || "").replace(/[^\d]/g, ""), 10) : 0;
        if (n > 0) return n;
      }
    } catch (_e3) {}
    return 0;
  }

  function getSchoolTypeTamilV1098(sch) {
    const lvl = String((sch && sch.level) || "").trim().toUpperCase();
    return lvl === "HSS" ? "மேல்நிலைப்பள்ளி (HSS)" : "உயர்நிலைப்பள்ளி (HS)";
  }

  function getSavedAltFormForUNo(uNo) {
    uNo = String(uNo || "").trim();
    const fromD1 = window._altClassroomLiveD1MapV1101 && window._altClassroomLiveD1MapV1101[uNo];
    const fromEx = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo] && schoolExtraDataStore[uNo].altClassroomForm2026) || null;
    if (fromD1 && fromEx) {
      return (String(fromD1.updatedAt || "") >= String(fromEx.updatedAt || "")) ? fromD1 : fromEx;
    }
    return fromD1 || fromEx || null;
  }

  async function fetchSingleAltFormFromD1(uNo) {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return null;
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo)));
      if (r && r.ok) {
        const ex = await r.json().catch(() => null);
        if (ex && typeof ex === "object") {
          if (typeof schoolExtraDataStore !== "undefined") {
            schoolExtraDataStore[uNo] = Object.assign({}, schoolExtraDataStore[uNo] || {}, ex);
          }
          if (ex.altClassroomForm2026 && typeof ex.altClassroomForm2026 === "object" && ex.altClassroomForm2026.updatedAt) {
            window._altClassroomLiveD1MapV1101[uNo] = ex.altClassroomForm2026;
            return ex.altClassroomForm2026;
          }
        }
      }
    } catch (_e) {}
    return null;
  }

  window.openSchoolAltClassroomFormV1098 = async function() {
    const s = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? activeSchoolSession : null;
    if (!s || !s.uNo) return;
    if (String(s.mgmt1 || "").trim().toUpperCase() !== "1G") {
      if (typeof showToast === "function") showToast("⚠️ இப்படிவம் அரசு உயர்/மேல்நிலைப்பள்ளிகளுக்கு (1G) மட்டுமே.", "#d97706");
      return;
    }
    const uNo = String(s.uNo).trim();
    const oldM = document.getElementById("schAltClassroomModalV1099");
    if (oldM) oldM.remove();

    const ov = document.createElement("div");
    ov.id = "schAltClassroomModalV1099";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;";
    ov.innerHTML = `
      <div style="background:#ffffff;border-radius:16px;max-width:780px;width:100%;max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 24px 60px rgba(0,0,0,0.38);border-top:5px solid #ea580c;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
          <span style="font-size:0.82rem;font-weight:900;color:#c2410c;background:#fff7ed;border:1px solid #fdba74;padding:3px 10px;border-radius:999px;">🏫 அரசுப்பள்ளி வகுப்பறைப் படிவம் (1G)</span>
          <button type="button" id="schAltClsModalCloseX" class="btn btn-outline btn-sm" style="font-weight:900;">✕ Close</button>
        </div>
        <div id="schAltClassroomModalBodyV1099"><div style="text-align:center;padding:24px;font-weight:800;color:#0369a1;">⏳ Cloudflare D1 தரவு ஏற்றப்படுகிறது...</div></div>
      </div>`;
    document.body.appendChild(ov);
    document.getElementById("schAltClsModalCloseX").onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };

    await fetchSingleAltFormFromD1(uNo);
    window.renderSchoolAltClassroomFormV1098(s, "schAltClassroomModalBodyV1099");
  };

  window.renderSchoolAltClassroomFormV1098 = function(schObj, explicitHostId) {
    const modalHost = document.getElementById("schAltClassroomModalBodyV1099");
    const host = explicitHostId ? document.getElementById(explicitHostId) : (modalHost || document.getElementById("schAltClassroomCardV1098"));
    if (!host) return;
    const s = schObj || (typeof activeSchoolSession !== "undefined" ? activeSchoolSession : null);
    if (!s || !s.uNo || String(s.mgmt1 || "").trim().toUpperCase() !== "1G") {
      host.innerHTML = "";
      return;
    }
    const uNo = String(s.uNo).trim();
    const saved = getSavedAltFormForUNo(uNo);

    if (host.id === "schAltClassroomCardV1098") {
      const doneTmp = Boolean(saved && saved.updatedAt);
      host.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#fff7ed;border:1.5px solid #fb923c;border-radius:10px;padding:12px 14px;">
        <div>
          <div style="font-size:0.92rem;font-weight:900;color:#9a3412;">🏫 போதிய வகுப்பறைகள் இல்லாமல் மாற்று ஏற்பாட்டில் வகுப்புகள் நடைபெறும் பள்ளிகளின் விவரங்கள்</div>
          <div style="font-size:0.76rem;color:#475569;font-weight:700;">நிலை: ${doneTmp ? '<strong style="color:#15803d;">✅ பூர்த்தி செய்யப்பட்டது</strong>' : '<strong style="color:#dc2626;">⏳ பூர்த்தி நிலுவை</strong>'}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" onclick="window.openSchoolAltClassroomFormV1098()" style="background:#ea580c;border-color:#c2410c;font-weight:900;">📝 படிவம் திற (Open Form)</button>
      </div>`;
      return;
    }

    const autoTotalStudents = getSchoolTotalStudentsV1098(s);
    const totalStudents = (saved && saved.totalStudents !== undefined && saved.totalStudents !== null && String(saved.totalStudents).trim() !== "")
      ? Number(saved.totalStudents)
      : autoTotalStudents;
    const schTypeTa = getSchoolTypeTamilV1098(s);
    const _infraExtV1109 = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo] && schoolExtraDataStore[uNo].needs) ? schoolExtraDataStore[uNo].needs : null;
    const _excelAvailV1109 = (_infraExtV1109 && Number(_infraExtV1109.availableClassrooms || 0) > 0) ? String(Number(_infraExtV1109.availableClassrooms)) : "";
    const existingVal = (saved && saved.existingClassrooms !== undefined && saved.existingClassrooms !== null && String(saved.existingClassrooms).trim() !== "")
      ? String(saved.existingClassrooms)
      : _excelAvailV1109;
    const altVal = saved ? String(saved.altArrangementClasses ?? "") : "";
    const needVal = saved ? String(saved.additionalNeeded ?? "") : "";
    const remVal = saved ? String(saved.remarks || "") : "";
    const isSubmitted = Boolean(saved && saved.updatedAt);
    const updatedStr = isSubmitted ? new Date(saved.updatedAt).toLocaleString("en-IN", { day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit" }) : "";

    host.innerHTML = `
      <div style="background:#ffffff; border:2px solid #fb923c; border-radius:14px; padding:16px 18px; box-shadow:0 4px 16px rgba(234,88,12,0.10);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; padding-bottom:10px; border-bottom:1.5px solid #fed7aa; margin-bottom:14px;">
          <div>
            <div style="font-size:1.02rem; font-weight:900; color:#9a3412;">🏫 போதிய வகுப்பறைகள் இல்லாமல் மாற்று ஏற்பாட்டில் வகுப்புகள் நடைபெறும் பள்ளிகளின் விவரங்கள்</div>
            <div style="font-size:0.78rem; color:#475569; font-weight:700; margin-top:3px;">
              அரசு உயர்நிலை &amp; மேல்நிலைப்பள்ளிகள் (1G) மட்டும் • கீழே உள்ள மாணவர் &amp; வகுப்பறை எண்ணிக்கைகளைச் சரிபார்த்து <strong>Save</strong> செய்க.
            </div>
          </div>
          <div>
            ${isSubmitted
              ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:4px 11px; border-radius:999px; font-size:0.74rem; font-weight:900;">✅ D1-இல் சேமிக்கப்பட்டது (${escH(updatedStr)})</span>`
              : `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:4px 11px; border-radius:999px; font-size:0.74rem; font-weight:900;">⏳ பூர்த்தி நிலுவை (Pending)</span>`}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:10px 12px; margin-bottom:14px; font-size:0.79rem;">
          <div><span style="color:#64748b; font-weight:700;">மாவட்டம்:</span><br><strong style="color:#0f294a;">சிவகங்கை</strong></div>
          <div><span style="color:#64748b; font-weight:700;">வட்டம் (Block):</span><br><strong style="color:#0f294a;">${escH(typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(s.block || "-") : (s.block || "-"))}</strong></div>
          <div><span style="color:#64748b; font-weight:700;">பள்ளியின் பெயர்:</span><br><strong style="color:#0f294a;">${escH(s.nameTa || s.nameEn || "-")}</strong></div>
          <div><span style="color:#64748b; font-weight:700;">UDISE Code:</span><br><strong style="color:#0369a1;">${escH(s.udiseNo || "-")}</strong></div>
          <div><span style="color:#64748b; font-weight:700;">பள்ளியின் வகை:</span><br><strong style="color:#0f766e;">${escH(schTypeTa)}</strong></div>
          <div><span style="color:#64748b; font-weight:700;">பள்ளி U.No:</span><br><strong style="color:#7c3aed; font-size:0.94rem;">${escH(uNo)}</strong></div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:12px; margin-bottom:12px;">
          <div>
            <label for="altClsTotalStudentsV1100" style="display:block; font-size:0.80rem; font-weight:900; color:#5b21b6; margin-bottom:4px;">மொத்த மாணவர்கள் எண்ணிக்கை *</label>
            <input type="number" id="altClsTotalStudentsV1100" class="form-control" min="0" value="${escH(totalStudents > 0 ? totalStudents : "")}" placeholder="மாணவர் எண்ணிக்கை" style="font-weight:900; font-size:0.96rem; border-color:#c4b5fd;">
          </div>
          <div>
            <label for="altClsExistingV1098" style="display:block; font-size:0.80rem; font-weight:900; color:#0f294a; margin-bottom:4px;">தற்போது உள்ள வகுப்பறைகள் (எண்ணிக்கை) *</label>
            <input type="number" id="altClsExistingV1098" class="form-control" min="0" value="${escH(existingVal)}" placeholder="எ.கா: 12" style="font-weight:900; font-size:0.95rem;">
          </div>
          <div>
            <label for="altClsAltCountV1098" style="display:block; font-size:0.80rem; font-weight:900; color:#b91c1c; margin-bottom:4px;">மாற்று ஏற்பாட்டில் தற்போது நடைபெறும் வகுப்புகள் (எண்ணிக்கை) *</label>
            <input type="number" id="altClsAltCountV1098" class="form-control" min="0" value="${escH(altVal)}" placeholder="இல்லையெனில் 0 என உள்ளிடவும்" style="font-weight:900; font-size:0.95rem; border-color:#fca5a5;">
          </div>
          <div>
            <label for="altClsNeededV1098" style="display:block; font-size:0.80rem; font-weight:900; color:#c2410c; margin-bottom:4px;">கூடுதலாகத் தேவைப்படும் வகுப்பறைகள் (எண்ணிக்கை) *</label>
            <input type="number" id="altClsNeededV1098" class="form-control" min="0" value="${escH(needVal)}" placeholder="எ.கா: 4 (இல்லையெனில் 0)" style="font-weight:900; font-size:0.95rem; border-color:#fdba74;">
          </div>
        </div>
        <div style="margin-bottom:14px;">
          <label for="altClsRemarksV1098" style="display:block; font-size:0.80rem; font-weight:900; color:#0f294a; margin-bottom:4px;">கூடுதல் குறிப்புகள் (தாழ்வாரம் / ஆய்வகம் / மரத்தடி / சமுதாயக் கூடம் / போதுமான வகுப்பறைகள் உள்ளன):</label>
          <input type="text" id="altClsRemarksV1098" class="form-control" value="${escH(remVal)}" placeholder="எ.கா: 2 வகுப்புகள் தாழ்வாரத்திலும், 1 வகுப்பு அறிவியல் ஆய்வகத்திலும் நடைபெறுகின்றன">
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
          <button type="button" id="altClsSaveBtnV1101" class="btn btn-success btn-sm" onclick="window.saveSchoolAltClassroomFormV1098()" style="background:#15803d; border-color:#166534; font-weight:900; padding:8px 18px; font-size:0.86rem;">
            💾 Save &amp; Sync D1
          </button>
        </div>
      </div>`;
  };

  window.saveSchoolAltClassroomFormV1098 = async function() {
    const s = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? activeSchoolSession : null;
    if (!s || !s.uNo) return;
    const uNo = String(s.uNo).trim();
    const scopeEl = document.getElementById("schAltClassroomModalV1099") || document;
    const stuStr = String(scopeEl.querySelector("#altClsTotalStudentsV1100")?.value ?? "").trim();
    const exStr = String(scopeEl.querySelector("#altClsExistingV1098")?.value ?? "").trim();
    const altStr = String(scopeEl.querySelector("#altClsAltCountV1098")?.value ?? "").trim();
    const needStr = String(scopeEl.querySelector("#altClsNeededV1098")?.value ?? "").trim();
    const remStr = String(scopeEl.querySelector("#altClsRemarksV1098")?.value ?? "").trim();

    if (stuStr === "" || exStr === "" || altStr === "" || needStr === "") {
      if (typeof showToast === "function") showToast("⚠️ மாணவர் எண்ணிக்கை மற்றும் மூன்று வகுப்பறை எண்ணிக்கைகளையும் (இல்லையெனில் 0) உள்ளிடவும்!", "#dc2626", true);
      return;
    }

    const saveBtn = document.getElementById("altClsSaveBtnV1101");
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = "⏳ Cloudflare D1-இல் சேமிக்கப்படுகிறது..."; }

    const payload = {
      uNo,
      district: "சிவகங்கை",
      block: s.block || "",
      schoolNameTa: s.nameTa || s.nameEn || "",
      schoolNameEn: s.nameEn || "",
      udiseNo: s.udiseNo || "",
      schoolTypeTa: getSchoolTypeTamilV1098(s),
      totalStudents: Math.max(0, parseInt(stuStr, 10) || 0),
      existingClassrooms: Math.max(0, parseInt(exStr, 10) || 0),
      altArrangementClasses: Math.max(0, parseInt(altStr, 10) || 0),
      additionalNeeded: Math.max(0, parseInt(needStr, 10) || 0),
      remarks: remStr,
      updatedAt: new Date().toISOString()
    };

    let d1Ok = false;
    let mergedEx = Object.assign({}, (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo]) ? schoolExtraDataStore[uNo] : {});
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const ep = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
        // 1. Read latest live school_extra/{uNo} from D1 so we never clobber students/staff/ebs2026
        try {
          const rGet = await fetch(ep);
          if (rGet && rGet.ok) {
            const liveEx = await rGet.json().catch(() => null);
            if (liveEx && typeof liveEx === "object") {
              mergedEx = Object.assign({}, liveEx, mergedEx);
            }
          }
        } catch (_eGet) {}
        mergedEx.altClassroomForm2026 = payload;
        // v11.14 Two-Way Sync: reflect School edits back into Infrastructure Needs (availableClassrooms & classrooms)
        mergedEx.needs = Object.assign({}, (mergedEx.needs && typeof mergedEx.needs === "object") ? mergedEx.needs : {}, {
          availableClassrooms: payload.existingClassrooms,
          classrooms: payload.additionalNeeded,
          updatedAt: new Date().toLocaleString("en-IN")
        });
        // 2. Atomic PUT to Worker-allowlisted ceosvg_live/school_extra/{uNo}
        const resp = await fetch(ep, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mergedEx)
        });
        d1Ok = Boolean(resp && resp.ok);
      }
    } catch (_err) {
      d1Ok = false;
    }

    if (!d1Ok) {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = "💾 Save & Sync D1"; }
      if (typeof showToast === "function") showToast("❌ Cloudflare D1 சேமிப்பில் பிழை! இணையத்தைச் சரிபார்த்து மீண்டும் Save செய்க.", "#dc2626", true);
      return;
    }

    window._altClassroomLiveD1MapV1101[uNo] = payload;
    if (typeof schoolExtraDataStore !== "undefined") {
      schoolExtraDataStore[uNo] = mergedEx;
      if (typeof safeSetStorage === "function") {
        window._activeSyncTargetUNo = uNo;
        safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
      }
    }
    window.renderSchoolAltClassroomFormV1098(s, "schAltClassroomModalBodyV1099");
    window.renderSchoolAltClassroomFormV1098(s, "schAltClassroomCardV1098");
    if (typeof showToast === "function") showToast("✅ மாற்று ஏற்பாட்டு வகுப்பறை விவரங்கள் Cloudflare D1-இல் நிரந்தரமாகச் சேமிக்கப்பட்டன!", "#15803d", true);
  };

  window._admAltClsBlockFilterV1098 = "ALL";
  window._admAltClsStatusFilterV1098 = "ALL";

  function buildAdminAltClassroomRowsV1098() {
    const govtSchools = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
      ? masterSchools.filter(s => s && String(s.mgmt1 || "").trim().toUpperCase() === "1G")
      : [];
    return govtSchools.map(s => {
      const uNo = String(s.uNo).trim();
      const f = getSavedAltFormForUNo(uNo);
      const totStu = (f && f.totalStudents !== undefined && f.totalStudents !== null && Number(f.totalStudents) > 0)
        ? Number(f.totalStudents)
        : getSchoolTotalStudentsV1098(s);
      return {
        uNo,
        district: "சிவகங்கை",
        block: s.block || "-",
        nameTa: s.nameTa || s.nameEn || "-",
        nameEn: s.nameEn || "",
        udiseNo: s.udiseNo || "-",
        typeTa: getSchoolTypeTamilV1098(s),
        totalStudents: totStu,
        submitted: Boolean(f && f.updatedAt),
        existingClassrooms: (f && f.existingClassrooms !== undefined && f.existingClassrooms !== null)
          ? Number(f.existingClassrooms || 0)
          : ((typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo] && schoolExtraDataStore[uNo].needs && Number(schoolExtraDataStore[uNo].needs.availableClassrooms || 0) > 0)
              ? Number(schoolExtraDataStore[uNo].needs.availableClassrooms)
              : null),
        altArrangementClasses: f ? Number(f.altArrangementClasses || 0) : null,
        additionalNeeded: f ? Number(f.additionalNeeded || 0) : null,
        remarks: f ? String(f.remarks || "") : ""
      };
    });
  }

  window.exportAdminAltClassroomCsvV1098 = function() {
    const rows = buildAdminAltClassroomRowsV1098().filter(r => {
      if (window._admAltClsBlockFilterV1098 !== "ALL" && r.block !== window._admAltClsBlockFilterV1098) return false;
      if (window._admAltClsStatusFilterV1098 === "ALT_ONLY" && !(r.submitted && r.altArrangementClasses > 0)) return false;
      if (window._admAltClsStatusFilterV1098 === "SUBMITTED" && !r.submitted) return false;
      if (window._admAltClsStatusFilterV1098 === "PENDING" && r.submitted) return false;
      return true;
    });
    const hdr = [
      "வ.எண்",
      "மாவட்டம்",
      "வட்டம்",
      "பள்ளியின் பெயர்",
      "UDISE Code",
      "பள்ளியின் வகை (உயர்நிலை / மேல்நிலை)",
      "மொத்த மாணவர்கள் எண்ணிக்கை",
      "தற்போது உள்ள வகுப்பறைகள் (எண்ணிக்கை)",
      "மாற்று ஏற்பாட்டில் தற்போது நடைபெறும் வகுப்புகள் (எண்ணிக்கை)",
      "கூடுதலாகத் தேவைப்படும் வகுப்பறைகள் (எண்ணிக்கை)",
      "கூடுதல் குறிப்புகள்"
    ];
    const csv = [hdr.join(",")];
    rows.forEach((r, i) => {
      const vals = [
        i + 1,
        r.district,
        (typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block),
        r.nameTa,
        r.udiseNo,
        r.typeTa,
        r.totalStudents,
        (r.existingClassrooms !== null && r.existingClassrooms !== undefined) ? r.existingClassrooms : "",
        r.submitted ? r.altArrangementClasses : "",
        r.submitted ? r.additionalNeeded : "",
        r.remarks
      ];
      csv.push(vals.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob(["\uFEFF" + csv.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Sivagangai_Govt_Schools_Alternate_Classrooms_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  window.renderAdminAltClassroomModalBodyV1098 = function() {
    const bodyEl = document.getElementById("admAltClsModalBodyV1098");
    if (!bodyEl) return;
    const allRows = buildAdminAltClassroomRowsV1098();
    const blocks = Array.from(new Set(allRows.map(r => r.block))).sort();
    const subCnt = allRows.filter(r => r.submitted).length;
    const altSchCnt = allRows.filter(r => r.submitted && r.altArrangementClasses > 0).length;
    const totNeedCls = allRows.reduce((a, r) => a + (r.additionalNeeded || 0), 0);

    const filtered = allRows.filter(r => {
      if (window._admAltClsBlockFilterV1098 !== "ALL" && r.block !== window._admAltClsBlockFilterV1098) return false;
      if (window._admAltClsStatusFilterV1098 === "ALT_ONLY" && !(r.submitted && r.altArrangementClasses > 0)) return false;
      if (window._admAltClsStatusFilterV1098 === "SUBMITTED" && !r.submitted) return false;
      if (window._admAltClsStatusFilterV1098 === "PENDING" && r.submitted) return false;
      return true;
    });

    const blkOpts = [`<option value="ALL">அனைத்து வட்டாரங்களும் (All Blocks)</option>`]
      .concat(blocks.map(b => `<option value="${escH(b)}" ${window._admAltClsBlockFilterV1098 === b ? "selected" : ""}>${escH(typeof window.formatBlockBilingualV1104 === "function" ? window.formatBlockBilingualV1104(b) : b)}</option>`)).join("");

    const trHtml = filtered.map((r, i) => `
      <tr style="${r.submitted && r.altArrangementClasses > 0 ? "background:#fff7ed;" : ""}">
        <td style="text-align:center;font-weight:800;">${i + 1}</td>
        <td style="text-align:center;">${escH(r.district)}</td>
        <td>${escH(typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block)}</td>
        <td style="font-weight:800;color:#0f294a;">${escH(r.nameTa)} <span style="font-size:0.70rem;color:#64748b;">(U.No: ${escH(r.uNo)})</span></td>
        <td style="text-align:center;font-weight:800;">${escH(r.udiseNo)}</td>
        <td style="text-align:center;">${escH(r.typeTa)}</td>
        <td style="text-align:center;font-weight:900;color:#0369a1;">${r.totalStudents}</td>
        <td style="text-align:center;font-weight:800;color:${r.submitted ? '#0f294a' : '#0369a1'};">${(r.existingClassrooms !== null && r.existingClassrooms !== undefined) ? r.existingClassrooms : '<span style="color:#94a3b8;">-</span>'}</td>
        <td style="text-align:center;font-weight:900;color:${r.altArrangementClasses > 0 ? "#dc2626" : "#15803d"};">${r.submitted ? r.altArrangementClasses : '<span style="color:#94a3b8;">Pending</span>'}</td>
        <td style="text-align:center;font-weight:900;color:#c2410c;">${r.submitted ? r.additionalNeeded : '<span style="color:#94a3b8;">-</span>'}</td>
        <td style="font-size:0.76rem;">${escH(r.remarks || "-")}</td>
      </tr>`).join("");

    bodyEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px;">
        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;"><div style="font-size:0.72rem;color:#475569;font-weight:800;">மொத்த அரசுப்பள்ளிகள் (1G)</div><div style="font-size:1.25rem;font-weight:900;color:#0f294a;">${allRows.length}</div></div>
        <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:8px 12px;"><div style="font-size:0.72rem;color:#166534;font-weight:800;">பூர்த்தி செய்த பள்ளிகள்</div><div style="font-size:1.25rem;font-weight:900;color:#15803d;">${subCnt} / ${allRows.length}</div></div>
        <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:8px 12px;"><div style="font-size:0.72rem;color:#991b1b;font-weight:800;">மாற்று ஏற்பாடு உள்ள பள்ளிகள்</div><div style="font-size:1.25rem;font-weight:900;color:#dc2626;">${altSchCnt}</div></div>
        <div style="background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:8px 12px;"><div style="font-size:0.72rem;color:#9a3412;font-weight:800;">மொத்த கூடுதல் வகுப்பறைத் தேவை</div><div style="font-size:1.25rem;font-weight:900;color:#c2410c;">${totNeedCls}</div></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select class="form-control" style="width:auto;height:32px;font-size:0.78rem;font-weight:800;padding:2px 8px;" onchange="window._admAltClsBlockFilterV1098=this.value; window.renderAdminAltClassroomModalBodyV1098();">${blkOpts}</select>
          <select class="form-control" style="width:auto;height:32px;font-size:0.78rem;font-weight:800;padding:2px 8px;" onchange="window._admAltClsStatusFilterV1098=this.value; window.renderAdminAltClassroomModalBodyV1098();">
            <option value="ALL" ${window._admAltClsStatusFilterV1098 === "ALL" ? "selected" : ""}>All 138 Govt Schools (${allRows.length})</option>
            <option value="ALT_ONLY" ${window._admAltClsStatusFilterV1098 === "ALT_ONLY" ? "selected" : ""}>மாற்று ஏற்பாடு உள்ளவை மட்டும் (${altSchCnt})</option>
            <option value="SUBMITTED" ${window._admAltClsStatusFilterV1098 === "SUBMITTED" ? "selected" : ""}>பூர்த்தி செய்தவை (${subCnt})</option>
            <option value="PENDING" ${window._admAltClsStatusFilterV1098 === "PENDING" ? "selected" : ""}>நிலுவைப் பள்ளிகள் (${allRows.length - subCnt})</option>
          </select>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.openAdminAltClassroomReportModalV1098()" style="font-weight:900;">🔄 Refresh D1</button>
          <button type="button" class="btn btn-success btn-sm" onclick="window.exportAdminAltClassroomCsvV1098()" style="background:#15803d;border-color:#166534;font-weight:900;">📥 Export Excel (.csv)</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.print()" style="background:#0f294a;border-color:#0f294a;font-weight:900;">🖨️ Print A4</button>
        </div>
      </div>
      <div style="overflow:auto;max-height:60vh;border:1.5px solid #94a3b8;border-radius:8px;">
        <table class="data-table" style="margin:0;width:100%;font-size:0.77rem;">
          <thead>
            <tr style="background:#0f294a;color:#fff;position:sticky;top:0;z-index:2;">
              <th style="text-align:center;">வ.எண்</th>
              <th style="text-align:center;">மாவட்டம்</th>
              <th>வட்டம்</th>
              <th style="min-width:190px;">பள்ளியின் பெயர்</th>
              <th style="text-align:center;">UDISE Code</th>
              <th style="text-align:center;">பள்ளியின் வகை (உயர்நிலை / மேல்நிலை)</th>
              <th style="text-align:center;">மொத்த மாணவர்கள் எண்ணிக்கை</th>
              <th style="text-align:center;">தற்போது உள்ள வகுப்பறைகள் (எண்ணிக்கை)</th>
              <th style="text-align:center;">மாற்று ஏற்பாட்டில் தற்போது நடைபெறும் வகுப்புகள் (எண்ணிக்கை)</th>
              <th style="text-align:center;">கூடுதலாகத் தேவைப்படும் வகுப்பறைகள் (எண்ணிக்கை)</th>
              <th style="min-width:160px;">கூடுதல் குறிப்புகள்</th>
            </tr>
          </thead>
          <tbody>${trHtml || '<tr><td colspan="11" style="text-align:center;padding:16px;font-weight:800;color:#64748b;">பொருந்தும் பள்ளிகள் இல்லை.</td></tr>'}</tbody>
        </table>
      </div>`;
  };

  window.openAdminAltClassroomReportModalV1098 = async function() {
    const old = document.getElementById("admAltClassroomModalV1098");
    if (old) old.remove();
    const ov = document.createElement("div");
    ov.id = "admAltClassroomModalV1098";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.74);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:14px;max-width:1280px;width:100%;max-height:92vh;display:flex;flex-direction:column;padding:18px 20px;box-shadow:0 24px 60px rgba(0,0,0,0.38);border-top:5px solid #ea580c;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-size:1.05rem;font-weight:900;color:#0f294a;">🏫 போதிய வகுப்பறைகள் இல்லாமல் மாற்று ஏற்பாட்டில் வகுப்புகள் நடைபெறும் பள்ளிகளின் விவரங்கள் (138 அரசுப்பள்ளிகள்)</div>
          <button type="button" id="admAltClsCloseBtnV1098" class="btn btn-outline btn-sm" style="font-weight:900;">✕ Close</button>
        </div>
        <div id="admAltClsModalBodyV1098" style="overflow:auto;flex:1;">
          <div style="text-align:center;padding:34px;font-weight:900;color:#0369a1;">⏳ Cloudflare D1 நேரடித் தரவு ஏற்றப்படுகிறது (Loading 138 Govt Schools &amp; Live Student Strength)...</div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    document.getElementById("admAltClsCloseBtnV1098").onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };

    // Pull live Worker-allowlisted ceosvg_live/school_extra directly from Cloudflare D1
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const extRes = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra")).catch(() => null);
        if (extRes && extRes.ok) {
          const liveEx = await extRes.json().catch(() => null);
          if (liveEx && typeof liveEx === "object") {
            if (typeof schoolExtraDataStore !== "object" || !schoolExtraDataStore) window.schoolExtraDataStore = {};
            Object.keys(liveEx).forEach(u => {
              if (liveEx[u] && typeof liveEx[u] === "object") {
                schoolExtraDataStore[u] = liveEx[u];
                if (liveEx[u].altClassroomForm2026 && liveEx[u].altClassroomForm2026.updatedAt) {
                  window._altClassroomLiveD1MapV1101[u] = liveEx[u].altClassroomForm2026;
                }
              }
            });
            window.__ceosvgSchoolExtraD1HydratedV1076 = true;
          }
        }
      }
    } catch (_e) {}

    window.renderAdminAltClassroomModalBodyV1098();
  };
})();
;

// --- [Extracted Script Block #83] ---
(function() {
  const BLOCK_TAMIL_STORAGE_KEY = "CEOSVG_BLOCK_TAMIL_NAMES_V1";
  const BLOCK_TAMIL_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_BLOCK_TAMIL_NAMES_V1";

  const DEFAULT_BLOCK_TAMIL_MAP_V1104 = {
    "01 S.Pudur": "எஸ்.புதூர்",
    "02 Singampunari": "சிங்கம்புணரி",
    "03 Thiruppathur": "திருப்பத்தூர்",
    "04 Kallal": "கல்லல்",
    "05 Sakkottai": "சாக்கோட்டை",
    "06 Kannangudi": "கண்ணங்குடி",
    "07 Devakottai": "தேவகோட்டை",
    "08 Kalayarkoil": "காளையார்கோவில்",
    "09 Ilayangudi": "இளையான்குடி",
    "10 Manamadurai": "மானாமதுரை",
    "11 Thiruppuvanam": "திருப்புவனம்",
    "12 Sivagangai": "சிவகங்கை"
  };

  function escHtmlV1104(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeBlockKeyV1104(raw) {
    let s = String(raw || "").trim();
    if (!s || s === "-") return "";
    // Strip trailing bilingual parenthesis like "03 Thiruppathur (திருப்பத்தூர்)" -> "03 Thiruppathur"
    s = s.replace(/\s*\([^)]*\)\s*$/, "").trim();
    return s;
  }

  function loadLocalBlockTamilMapV1104() {
    const merged = Object.assign({}, DEFAULT_BLOCK_TAMIL_MAP_V1104);
    try {
      const raw = localStorage.getItem(BLOCK_TAMIL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const src = (parsed.map && typeof parsed.map === "object") ? parsed.map : parsed;
          Object.keys(src).forEach(k => {
            const nk = normalizeBlockKeyV1104(k);
            const val = String(src[k] || "").trim();
            if (nk && val) merged[nk] = val;
          });
        }
      }
    } catch (e) {}
    return merged;
  }

  window._ceosvgBlockTamilMapV1104 = loadLocalBlockTamilMapV1104();

  window.getBlockTamilMapV1104 = function() {
    if (!window._ceosvgBlockTamilMapV1104 || typeof window._ceosvgBlockTamilMapV1104 !== "object") {
      window._ceosvgBlockTamilMapV1104 = loadLocalBlockTamilMapV1104();
    }
    return window._ceosvgBlockTamilMapV1104;
  };

  window.getBlockTamilNameV1104 = function(rawBlock) {
    const original = String(rawBlock || "").trim();
    if (!original || original === "-") return original || "-";
    const key = normalizeBlockKeyV1104(original);
    const map = window.getBlockTamilMapV1104();
    if (map[key]) return map[key];
    // Case-insensitive / prefix-number fallback
    const lowerKey = key.toLowerCase();
    const matchedKey = Object.keys(map).find(k => k.toLowerCase() === lowerKey);
    if (matchedKey && map[matchedKey]) return map[matchedKey];
    return original;
  };

  window.formatBlockBilingualV1104 = function(rawBlock) {
    const original = String(rawBlock || "").trim();
    if (!original || original === "-") return original || "-";
    const key = normalizeBlockKeyV1104(original);
    const ta = window.getBlockTamilNameV1104(key);
    if (ta && ta !== key) return `${key} (${ta})`;
    return key;
  };

  window.hydrateBlockTamilNamesFromCloudV1104 = async function() {
    try {
      if (typeof buildFirebaseEndpoint !== "function") return window.getBlockTamilMapV1104();
      const res = await fetch(buildFirebaseEndpoint(BLOCK_TAMIL_CLOUD_PATH), { method: "GET", cache: "no-store" });
      if (res && res.ok) {
        const cloudData = await res.json();
        if (cloudData && typeof cloudData === "object") {
          const src = (cloudData.map && typeof cloudData.map === "object") ? cloudData.map : cloudData;
          const merged = Object.assign({}, DEFAULT_BLOCK_TAMIL_MAP_V1104);
          Object.keys(src).forEach(k => {
            const nk = normalizeBlockKeyV1104(k);
            const val = String(src[k] || "").trim();
            if (nk && val) merged[nk] = val;
          });
          window._ceosvgBlockTamilMapV1104 = merged;
          try {
            localStorage.setItem(BLOCK_TAMIL_STORAGE_KEY, JSON.stringify({ map: merged, updatedAt: cloudData.updatedAt || new Date().toISOString() }));
          } catch (e) {}
          return merged;
        }
      }
    } catch (e) {}
    return window.getBlockTamilMapV1104();
  };

  function collectAllPortalBlocksWithCountsV1104() {
    const counts = {};
    const keys = new Set(Object.keys(DEFAULT_BLOCK_TAMIL_MAP_V1104));
    const currentMap = window.getBlockTamilMapV1104();
    Object.keys(currentMap).forEach(k => { if (k) keys.add(k); });
    if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
      masterSchools.forEach(s => {
        const nk = normalizeBlockKeyV1104(s && s.block);
        if (nk) {
          keys.add(nk);
          counts[nk] = (counts[nk] || 0) + 1;
        }
      });
    }
    if (typeof portalDivisions !== "undefined" && portalDivisions && Array.isArray(portalDivisions.block)) {
      portalDivisions.block.forEach(b => {
        const nk = normalizeBlockKeyV1104(typeof b === "string" ? b : (b && (b.code || b.label)));
        if (nk) keys.add(nk);
      });
    }
    return Array.from(keys).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map(k => ({
      key: k,
      count: counts[k] || 0,
      tamil: currentMap[k] || ""
    }));
  }

  window.openAdminBlockTamilNamesModalV1104 = async function() {
    const old = document.getElementById("admBlockTamilNamesModalV1104");
    if (old) old.remove();

    const modal = document.createElement("div");
    modal.id = "admBlockTamilNamesModalV1104";
    modal.style.cssText = "position:fixed;inset:0;z-index:99997;background:rgba(15,23,42,0.68);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;";
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:860px;max-height:92vh;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.35);display:flex;flex-direction:column;overflow:hidden;border:2px solid #7c3aed;">
        <div style="background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 55%,#7c3aed 100%);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:1.05rem;font-weight:900;">🗺️ ஒன்றியங்களின் தமிழ் பெயர்கள் பதிவு &amp; மேலாண்மை (Block Tamil Names)</div>
            <div style="font-size:0.76rem;opacity:0.92;margin-top:2px;">சிவகங்கை மாவட்டத்தின் அனைத்து ஒன்றியங்களுக்கும் தமிழ் பெயர்களைப் பதிவு / திருத்தம் செய்து Cloudflare D1-இல் சேமிக்கவும்.</div>
          </div>
          <button type="button" onclick="document.getElementById('admBlockTamilNamesModalV1104').remove()" style="background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>
        <div id="admBlockTamilBodyV1104" style="padding:16px 18px;overflow-y:auto;flex:1;">
          <div style="text-align:center;padding:32px;color:#6d28d9;font-weight:800;">⏳ Cloudflare D1-இலிருந்து ஒன்றியப் பெயர்கள் ஏற்றப்படுகின்றன...</div>
        </div>
        <div style="padding:12px 18px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.resetAdminBlockTamilDefaultsV1104()" style="font-weight:800;color:#475569;border-color:#cbd5e1;background:#fff;">🔄 இயல்புநிலை தமிழ் பெயர்கள் (Reset Defaults)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.addCustomBlockRowV1104()" style="font-weight:800;color:#6d28d9;border-color:#c4b5fd;background:#f5f3ff;">➕ புதிய ஒன்றியம் சேர்</button>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admBlockTamilNamesModalV1104').remove()" style="font-weight:800;">✕ Close</button>
            <button type="button" id="admBlockTamilSaveBtnV1104" class="btn btn-success btn-sm" onclick="window.saveAdminBlockTamilNamesV1104()" style="font-weight:900;background:#15803d;border-color:#166534;padding:8px 18px;font-size:0.88rem;">💾 Save &amp; Sync D1</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);

    await window.hydrateBlockTamilNamesFromCloudV1104();
    window.renderAdminBlockTamilTableV1104();
  };

  window.renderAdminBlockTamilTableV1104 = function() {
    const bodyEl = document.getElementById("admBlockTamilBodyV1104");
    if (!bodyEl) return;
    const rows = collectAllPortalBlocksWithCountsV1104();

    const trHtml = rows.map((r, idx) => `
      <tr class="blk-ta-row-v1104" data-blk-key="${escHtmlV1104(r.key)}" style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:8px 10px;text-align:center;font-weight:800;color:#64748b;width:48px;">${idx + 1}</td>
        <td style="padding:8px 10px;font-weight:800;color:#0f294a;min-width:170px;">
          <input type="text" class="form-control blk-en-input-v1104" value="${escHtmlV1104(r.key)}" readonly style="background:#f8fafc;border:1px solid #e2e8f0;font-weight:800;color:#0f294a;padding:6px 10px;font-size:0.86rem;">
        </td>
        <td style="padding:8px 10px;text-align:center;width:95px;">
          <span style="background:#ede9fe;color:#5b21b6;border:1px solid #ddd6fe;padding:2px 9px;border-radius:999px;font-size:0.76rem;font-weight:900;">${r.count} பள்ளிகள்</span>
        </td>
        <td style="padding:8px 10px;min-width:240px;">
          <input type="text" class="form-control blk-ta-input-v1104" value="${escHtmlV1104(r.tamil)}" placeholder="ஒன்றியத்தின் தமிழ் பெயரை உள்ளிடவும்..." oninput="this.closest('tr').querySelector('.blk-preview-v1104').textContent = this.value.trim() || '—';" style="border:1.5px solid #a78bfa;font-weight:800;color:#1e1b4b;padding:7px 10px;font-size:0.9rem;">
        </td>
        <td style="padding:8px 10px;font-size:0.84rem;font-weight:800;color:#15803d;min-width:130px;">
          <span class="blk-preview-v1104">${escHtmlV1104(r.tamil || "—")}</span>
        </td>
      </tr>`).join("");

    bodyEl.innerHTML = `
      <div id="admBlockTamilStatusV1104" style="background:#f5f3ff;border:1px solid #ddd6fe;border-left:4px solid #7c3aed;border-radius:8px;padding:9px 12px;margin-bottom:12px;font-size:0.82rem;color:#4c1d95;font-weight:700;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <span>✨ மொத்த ஒன்றியங்கள்: <strong>${rows.length}</strong> — இங்கே சேமிக்கப்படும் தமிழ் பெயர்கள் அறிக்கைகள், படிவங்கள், CSV மற்றும் Print ஆகியவற்றில் உடனடியாகப் பிரதிபலிக்கும்.</span>
        <span style="background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 10px;border-radius:999px;font-size:0.74rem;font-weight:900;">☁️ D1 Sync Ready</span>
      </div>
      <div style="overflow-x:auto;border:1.5px solid #e2e8f0;border-radius:10px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.86rem;">
          <thead>
            <tr style="background:#f1f5f9;color:#0f294a;border-bottom:2px solid #cbd5e1;">
              <th style="padding:9px 10px;text-align:center;">வ.எண்</th>
              <th style="padding:9px 10px;text-align:left;">ஒன்றியம் (English Code)</th>
              <th style="padding:9px 10px;text-align:center;">பள்ளிகள்</th>
              <th style="padding:9px 10px;text-align:left;">ஒன்றியத்தின் தமிழ் பெயர் (Tamil Name)</th>
              <th style="padding:9px 10px;text-align:left;">முன்னோட்டம்</th>
            </tr>
          </thead>
          <tbody id="admBlockTamilTbodyV1104">${trHtml}</tbody>
        </table>
      </div>`;
  };

  window.addCustomBlockRowV1104 = function() {
    const tbody = document.getElementById("admBlockTamilTbodyV1104");
    if (!tbody) return;
    const nextIdx = tbody.querySelectorAll("tr.blk-ta-row-v1104").length + 1;
    const tr = document.createElement("tr");
    tr.className = "blk-ta-row-v1104";
    tr.style.borderBottom = "1px solid #e2e8f0";
    tr.innerHTML = `
      <td style="padding:8px 10px;text-align:center;font-weight:800;color:#64748b;">${nextIdx}</td>
      <td style="padding:8px 10px;">
        <input type="text" class="form-control blk-en-input-v1104" value="" placeholder="எ.கா: 13 NewBlock" style="border:1.5px solid #38bdf8;font-weight:800;color:#0f294a;padding:6px 10px;font-size:0.86rem;">
      </td>
      <td style="padding:8px 10px;text-align:center;">
        <span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:999px;font-size:0.74rem;font-weight:800;">புதியது</span>
      </td>
      <td style="padding:8px 10px;">
        <input type="text" class="form-control blk-ta-input-v1104" value="" placeholder="தமிழ் பெயரை உள்ளிடவும்..." oninput="this.closest('tr').querySelector('.blk-preview-v1104').textContent = this.value.trim() || '—';" style="border:1.5px solid #a78bfa;font-weight:800;color:#1e1b4b;padding:7px 10px;font-size:0.9rem;">
      </td>
      <td style="padding:8px 10px;font-size:0.84rem;font-weight:800;color:#15803d;">
        <span class="blk-preview-v1104">—</span>
      </td>`;
    tbody.appendChild(tr);
    const enInp = tr.querySelector(".blk-en-input-v1104");
    if (enInp) enInp.focus();
  };

  window.resetAdminBlockTamilDefaultsV1104 = function() {
    const modal = document.getElementById("admBlockTamilNamesModalV1104");
    if (!modal) return;
    modal.querySelectorAll("tr.blk-ta-row-v1104").forEach(tr => {
      const enVal = normalizeBlockKeyV1104(tr.querySelector(".blk-en-input-v1104")?.value || "");
      const taInp = tr.querySelector(".blk-ta-input-v1104");
      const prev = tr.querySelector(".blk-preview-v1104");
      if (enVal && DEFAULT_BLOCK_TAMIL_MAP_V1104[enVal] && taInp) {
        taInp.value = DEFAULT_BLOCK_TAMIL_MAP_V1104[enVal];
        if (prev) prev.textContent = DEFAULT_BLOCK_TAMIL_MAP_V1104[enVal];
      }
    });
    if (typeof showToast === "function") {
      showToast("🔄 12 ஒன்றியங்களின் இயல்புநிலை தமிழ் பெயர்கள் நிரப்பப்பட்டன. சேமிக்க 'Save & Sync D1' அழுத்தவும்.", "#6d28d9");
    }
  };

  window.saveAdminBlockTamilNamesV1104 = async function() {
    const modal = document.getElementById("admBlockTamilNamesModalV1104");
    if (!modal) return;
    const saveBtn = document.getElementById("admBlockTamilSaveBtnV1104");
    const statusEl = document.getElementById("admBlockTamilStatusV1104");

    const updatedMap = {};
    let emptyCount = 0;
    modal.querySelectorAll("tr.blk-ta-row-v1104").forEach(tr => {
      const enVal = normalizeBlockKeyV1104(tr.querySelector(".blk-en-input-v1104")?.value || "");
      const taVal = String(tr.querySelector(".blk-ta-input-v1104")?.value || "").trim();
      if (enVal) {
        if (taVal) {
          updatedMap[enVal] = taVal;
        } else {
          emptyCount++;
        }
      }
    });

    if (Object.keys(updatedMap).length === 0) {
      if (typeof showToast === "function") showToast("⚠️ குறைந்தது ஒரு ஒன்றியத்தின் தமிழ் பெயரையாவது உள்ளிடவும்!", "#dc2626");
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது...";
    }

    const payload = {
      map: updatedMap,
      updatedAt: new Date().toISOString(),
      updatedBy: "CEO_ADMIN"
    };

    window._ceosvgBlockTamilMapV1104 = Object.assign({}, DEFAULT_BLOCK_TAMIL_MAP_V1104, updatedMap);
    try {
      localStorage.setItem(BLOCK_TAMIL_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}

    let cloudOk = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const res = await fetch(buildFirebaseEndpoint(BLOCK_TAMIL_CLOUD_PATH), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res && res.ok) cloudOk = true;
      }
    } catch (e) {}

    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = "💾 Save & Sync D1";
    }

    if (statusEl) {
      statusEl.innerHTML = cloudOk
        ? `<span>✅ <strong>${Object.keys(updatedMap).length} ஒன்றியங்களின்</strong> தமிழ் பெயர்கள் Cloudflare D1-இல் வெற்றிகரமாகச் சேமிக்கப்பட்டன!</span><span style="background:#16a34a;color:#fff;padding:2px 10px;border-radius:999px;font-size:0.74rem;font-weight:900;">✅ D1-இல் சேமிக்கப்பட்டது</span>`
        : `<span>⚠️ உள்ளூரில் சேமிக்கப்பட்டது (D1 இணைப்பைச் சரிபார்க்கவும்).</span><span style="background:#d97706;color:#fff;padding:2px 10px;border-radius:999px;font-size:0.74rem;font-weight:900;">Local Saved</span>`;
    }

    // Live refresh open reports if any
    try {
      if (document.getElementById("admAltClassroomModalV1098") && typeof window.renderAdminAltClassroomModalBodyV1098 === "function") {
        window.renderAdminAltClassroomModalBodyV1098();
      }
    } catch (e) {}

    if (typeof showToast === "function") {
      showToast(
        cloudOk
          ? `✅ ${Object.keys(updatedMap).length} ஒன்றியங்களின் தமிழ் பெயர்கள் D1-இல் சேமிக்கப்பட்டன!`
          : `⚠️ ${Object.keys(updatedMap).length} ஒன்றியங்கள் உள்ளூரில் சேமிக்கப்பட்டன (D1 இணைப்பு இல்லை).`,
        cloudOk ? "#15803d" : "#d97706"
      );
    }
  };

  // Auto-hydrate from D1 on page load
  setTimeout(function() {
    window.hydrateBlockTamilNamesFromCloudV1104();
  }, 1200);
})();
;

// --- [Extracted Script Block #84] ---
(function() {
  window._admInfraUploadParsedRowsV1107 = [];
  window._admInfraUploadDetectedColsV1111 = {};

  function escH1107(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanNum1107(v) {
    if (v == null || v === "") return 0;
    const s = String(v).trim();
    if (!s || s === "-" || /^nil$/i.test(s) || /^no\s*need$/i.test(s)) return 0;
    const m = s.match(/\d+/);
    return m ? Math.max(0, parseInt(m[0], 10) || 0) : 0;
  }

  function cleanUdise1107(v) {
    return String(v == null ? "" : v).trim().split(".")[0].replace(/[^0-9]/g, "");
  }

  function cleanUNo1111(v) {
    const s = String(v == null ? "" : v).trim().split(".")[0].replace(/[^0-9]/g, "");
    return s;
  }

  function parseWaterValue1111(v) {
    if (v == null) return "இல்லை (Sufficient)";
    const s = String(v).trim();
    if (!s || s === "-" || s === "0") return "இல்லை (Sufficient)";
    const low = s.toLowerCase();
    if (low === "nil" || low.includes("no need") || low === "no" || low.includes("sufficient") || low.includes("இல்லை")) {
      return "இல்லை (Sufficient)";
    }
    return "தேவை (Required)";
  }

  function normHdr1111(c) {
    return String(c || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function detectInfraHeaderRowV1107(matrix) {
    for (let r = 0; r < Math.min(matrix.length, 15); r++) {
      const row = (matrix[r] || []).map(normHdr1111);
      const udiseIdx = row.findIndex(c => c.includes("udise"));
      const unoIdx = row.findIndex(c => c === "un. no" || c === "un.no" || c === "u.no" || c === "u. no" || c === "uno" || c.includes("un. no") || c.includes("u.no"));
      const availIdx = row.findIndex(c => (c.includes("available") && c.includes("class")) || c.includes("existing class") || c.includes("உள்ள வகுப்பறை"));
      const addlCrIdx = row.findIndex(c => (c.includes("additional") && c.includes("class")) || c.includes("cr additional") || c.includes("கூடுதல் வகுப்பறை"));
      const labHsIdx = row.findIndex(c => (c.includes("hs") && c.includes("lab") && !c.includes("hss")) || (c.includes("ஆய்வகம்") && c.includes("உயர்")));
      const labHssIdx = row.findIndex(c => (c.includes("hss") && c.includes("lab")) || (c.includes("ஆய்வகம்") && c.includes("மேல்")));
      const boysIdx = row.findIndex(c => c.includes("boys") || c.includes("ஆண்"));
      const girlsIdx = row.findIndex(c => c.includes("girls") || c.includes("பெண்"));
      const smartIdx = row.findIndex(c => c.includes("திறன்") || c.includes("smart"));
      const waterIdx = row.findIndex(c => c.includes("குடிநீர்") || c.includes("water") || c.includes("போர்வெல்"));
      const desksIdx = row.findIndex(c => c.includes("இருக்கை") || c.includes("மேசை") || c.includes("desk") || c.includes("bench"));
      const cctvIdx = row.findIndex(c => c.includes("கண்காணிப்பு") || c.includes("கேமிரா") || c.includes("கேமரா") || c.includes("cctv"));
      const wallIdx = row.findIndex(c => c.includes("சுற்று") || c.includes("compound") || c.includes("wall"));
      const teachIdx = row.findIndex(c => c.includes("ஆசிரியர்") || c.includes("teacher"));

      const hasAnyMetric = [availIdx, addlCrIdx, labHsIdx, labHssIdx, boysIdx, girlsIdx, smartIdx, waterIdx, desksIdx, cctvIdx, wallIdx, teachIdx].some(x => x !== -1);
      if ((udiseIdx !== -1 || unoIdx !== -1) && hasAnyMetric) {
        return {
          headerRowIdx: r,
          udiseIdx,
          unoIdx,
          nameIdx: row.findIndex(c => c.includes("name of the school") || c.includes("school name") || c.includes("பள்ளி")),
          blockIdx: row.findIndex(c => c.includes("block") || c.includes("ஒன்றியம்")),
          availIdx,
          addlCrIdx,
          labHsIdx,
          labHssIdx,
          boysIdx,
          girlsIdx,
          smartIdx,
          waterIdx,
          desksIdx,
          cctvIdx,
          wallIdx,
          teachIdx
        };
      }
    }
    return null;
  }

  window.openAdminInfraExcelUploadModalV1107 = function() {
    const old = document.getElementById("admInfraExcelModalV1107");
    if (old) old.remove();
    window._admInfraUploadParsedRowsV1107 = [];
    window._admInfraUploadDetectedColsV1111 = {};

    const modal = document.createElement("div");
    modal.id = "admInfraExcelModalV1107";
    modal.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;";
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:1040px;max-height:92vh;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.38);display:flex;flex-direction:column;overflow:hidden;border:2px solid #0d9488;">
        <div style="background:linear-gradient(135deg,#134e4a 0%,#0f766e 55%,#0d9488 100%);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:1.06rem;font-weight:900;">📤 அரசுப்பள்ளிகள் அடிப்படைத் தேவைகள் Excel பதிவேற்றம் (Universal Infra Excel Upload &amp; D1 Sync)</div>
            <div style="font-size:0.76rem;opacity:0.92;margin-top:2px;">வகுப்பறை &amp; கழிப்பறை (UDISE கோப்பு) மற்றும் திறன் பலகை, குடிநீர், இருக்கை/மேசை, CCTV, சுற்றுச்சுவர் (Un.No கோப்பு) — இரண்டையும் தனித்தனியாகவோ ஒன்றன்பின் ஒன்றாகவோ பாதுகாப்பாகப் பதிவேற்றலாம்.</div>
          </div>
          <button type="button" onclick="document.getElementById('admInfraExcelModalV1107').remove()" style="background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>

        <div style="padding:16px 18px;overflow-y:auto;flex:1;">
          <div style="background:#f0fdfa;border:2px dashed #14b8a6;border-radius:12px;padding:15px;text-align:center;margin-bottom:12px;">
            <div style="font-size:0.92rem;font-weight:900;color:#115e59;margin-bottom:6px;">📂 Excel (.xlsx / .xls) அல்லது CSV கோப்பைத் தேர்ந்தெடுக்கவும்</div>
            <div style="font-size:0.75rem;color:#0f766e;margin-bottom:10px;">
              <strong>ஆதரிக்கப்படும் நெடுவரிசைகள்:</strong> UDISE / Un.No • உள்ள வகுப்பறை • கூடுதல் வகுப்பறை • ஆய்வகம் (உ.நி/மே.நி) • ஆண்/பெண் கழிப்பறை • திறன் பலகை • குடிநீர் வசதி • இருக்கை &amp; மேசை • கண்காணிப்பு கேமிரா • சுற்றுச்சுவர் (மீ)
            </div>
            <input type="file" id="admInfraExcelFileInputV1107" accept=".xlsx,.xls,.csv" onchange="window.handleAdminInfraExcelFileSelectV1107(event)" style="display:inline-block;padding:8px 12px;background:#fff;border:1.5px solid #0d9488;border-radius:8px;font-weight:800;cursor:pointer;max-width:100%;">
          </div>

          <div style="display:flex;align-items:center;gap:8px;background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:8px 12px;margin-bottom:12px;font-size:0.79rem;color:#9a3412;font-weight:700;">
            <input type="checkbox" id="admInfraSyncAltFormChkV1107" checked style="width:16px;height:16px;accent-color:#ea580c;cursor:pointer;">
            <label for="admInfraSyncAltFormChkV1107" style="cursor:pointer;margin:0;">கோப்பில் உள்ள நெடுவரிசைகள் மட்டுமே புதுப்பிக்கப்படும் — ஏற்கனவே சேமிக்கப்பட்ட பிற தேவைகள் (எ.கா: வகுப்பறைகள் / கழிப்பறைகள்) எதுவும் அழியாது!</label>
          </div>

          <div id="admInfraExcelPreviewAreaV1107">
            <div style="text-align:center;padding:22px;color:#64748b;font-weight:700;font-size:0.85rem;">Excel கோப்பைத் தேர்ந்தெடுத்தவுடன் கண்டறியப்பட்ட நெடுவரிசைகள் மற்றும் பள்ளிகளின் முன்னோட்டம் இங்கே தோன்றும்.</div>
          </div>
        </div>

        <div style="padding:12px 18px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div id="admInfraUploadProgressTextV1107" style="font-size:0.82rem;font-weight:800;color:#0f766e;">தயார் நிலை</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admInfraExcelModalV1107').remove()" style="font-weight:800;">✕ Close</button>
            <button type="button" id="admInfraExcelSaveBtnV1107" class="btn btn-success btn-sm" disabled onclick="window.applyAdminInfraExcelUploadV1107()" style="font-weight:900;background:#15803d;border-color:#166534;padding:8px 18px;font-size:0.88rem;">💾 Save &amp; Sync D1</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);
  };

  window.handleAdminInfraExcelFileSelectV1107 = function(event) {
    const file = event && event.target && event.target.files && event.target.files[0];
    const previewEl = document.getElementById("admInfraExcelPreviewAreaV1107");
    const saveBtn = document.getElementById("admInfraExcelSaveBtnV1107");
    const progEl = document.getElementById("admInfraUploadProgressTextV1107");
    if (!file || !previewEl) return;

    if (typeof XLSX === "undefined") {
      previewEl.innerHTML = `<div style="color:#dc2626;font-weight:800;padding:12px;">⚠️ XLSX நூலகம் ஏற்றப்படவில்லை. பக்கத்தை Refresh செய்து முயற்சிக்கவும்.</div>`;
      return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: "array" });
        let foundMap = null;
        let usedMatrix = null;
        let usedSheet = "";

        for (const sName of wb.SheetNames) {
          const ws = wb.Sheets[sName];
          const mat = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
          const det = detectInfraHeaderRowV1107(mat);
          if (det) {
            foundMap = det;
            usedMatrix = mat;
            usedSheet = sName;
            break;
          }
        }

        if (!foundMap || !usedMatrix) {
          previewEl.innerHTML = `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px;font-weight:800;">⚠️ UDISE / Un.No மற்றும் அடிப்படைத் தேவை நெடுவரிசைகள் கோப்பில் கண்டறியப்படவில்லை.</div>`;
          if (saveBtn) saveBtn.disabled = true;
          return;
        }

        window._admInfraUploadDetectedColsV1111 = foundMap;

        const udiseLookup = {};
        const unoLookup = {};
        (Array.isArray(masterSchools) ? masterSchools : []).forEach(s => {
          const u = cleanUdise1107(s && (s.udiseNo || s.udise));
          const un = cleanUNo1111(s && s.uNo);
          if (u) udiseLookup[u] = s;
          if (un) unoLookup[un] = s;
        });

        const matched = [];
        const unmatched = [];
        const tots = { avail: 0, addlCr: 0, labHs: 0, labHss: 0, boys: 0, girls: 0, smart: 0, water: 0, desks: 0, cctv: 0, wall: 0, teach: 0 };

        for (let r = foundMap.headerRowIdx + 1; r < usedMatrix.length; r++) {
          const row = usedMatrix[r] || [];
          const udise = foundMap.udiseIdx !== -1 ? cleanUdise1107(row[foundMap.udiseIdx]) : "";
          const unoRaw = foundMap.unoIdx !== -1 ? cleanUNo1111(row[foundMap.unoIdx]) : "";
          if (!udise && !unoRaw) continue;

          const sch = (udise && udiseLookup[udise]) || (unoRaw && unoLookup[unoRaw]) || null;
          const excelName = foundMap.nameIdx !== -1 ? String(row[foundMap.nameIdx] || "").replace(/[\r\n]+/g, " ").trim() : "";

          if (!sch) {
            unmatched.push({ id: udise || unoRaw, excelName });
            continue;
          }

          const rec = {
            uNo: String(sch.uNo),
            udiseNo: String(sch.udiseNo || udise || ""),
            nameTa: sch.nameTa || sch.nameEn || excelName,
            block: sch.block || "",
            fields: {}
          };

          if (foundMap.availIdx !== -1) { rec.fields.availableClassrooms = cleanNum1107(row[foundMap.availIdx]); tots.avail += rec.fields.availableClassrooms; }
          if (foundMap.addlCrIdx !== -1) { rec.fields.classrooms = cleanNum1107(row[foundMap.addlCrIdx]); tots.addlCr += rec.fields.classrooms; }
          if (foundMap.labHsIdx !== -1) { rec.fields.sciLabHs = cleanNum1107(row[foundMap.labHsIdx]); tots.labHs += rec.fields.sciLabHs; }
          if (foundMap.labHssIdx !== -1) { rec.fields.sciLabHss = cleanNum1107(row[foundMap.labHssIdx]); tots.labHss += rec.fields.sciLabHss; }
          if (foundMap.boysIdx !== -1) { rec.fields.boysToilet = cleanNum1107(row[foundMap.boysIdx]); tots.boys += rec.fields.boysToilet; }
          if (foundMap.girlsIdx !== -1) { rec.fields.girlsToilet = cleanNum1107(row[foundMap.girlsIdx]); tots.girls += rec.fields.girlsToilet; }
          if (foundMap.smartIdx !== -1) { rec.fields.smartBoard = cleanNum1107(row[foundMap.smartIdx]); tots.smart += rec.fields.smartBoard; }
          if (foundMap.waterIdx !== -1) {
            rec.fields.drinkingWater = parseWaterValue1111(row[foundMap.waterIdx]);
            if (rec.fields.drinkingWater.includes("தேவை")) tots.water++;
          }
          if (foundMap.desksIdx !== -1) { rec.fields.desks = cleanNum1107(row[foundMap.desksIdx]); tots.desks += rec.fields.desks; }
          if (foundMap.cctvIdx !== -1) { rec.fields.cctvCamera = cleanNum1107(row[foundMap.cctvIdx]); tots.cctv += rec.fields.cctvCamera; }
          if (foundMap.wallIdx !== -1) { rec.fields.compoundWall = cleanNum1107(row[foundMap.wallIdx]); tots.wall += rec.fields.compoundWall; }
          if (foundMap.teachIdx !== -1) { rec.fields.teachers = cleanNum1107(row[foundMap.teachIdx]); tots.teach += rec.fields.teachers; }

          matched.push(rec);
        }

        window._admInfraUploadParsedRowsV1107 = matched;

        if (matched.length === 0) {
          previewEl.innerHTML = `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px;font-weight:800;">⚠️ தளத்தின் பள்ளிப் பட்டியலுடன் எந்தப் பள்ளியும் பொருந்தவில்லை.</div>`;
          if (saveBtn) saveBtn.disabled = true;
          return;
        }

        // Dynamic metric columns for preview
        const colDefs = [];
        if (foundMap.availIdx !== -1) colDefs.push({ key: "availableClassrooms", label: "உள்ள வகுப்பறை", tot: tots.avail, color: "#0f294a" });
        if (foundMap.addlCrIdx !== -1) colDefs.push({ key: "classrooms", label: "கூடுதல் வகுப்பறை", tot: tots.addlCr, color: "#1d4ed8" });
        if (foundMap.labHsIdx !== -1) colDefs.push({ key: "sciLabHs", label: "ஆய்வகம் (உ.நி)", tot: tots.labHs, color: "#0369a1" });
        if (foundMap.labHssIdx !== -1) colDefs.push({ key: "sciLabHss", label: "ஆய்வகம் (மே.நி)", tot: tots.labHss, color: "#0e7490" });
        if (foundMap.boysIdx !== -1) colDefs.push({ key: "boysToilet", label: "ஆண் கழிப்பறை", tot: tots.boys, color: "#15803d" });
        if (foundMap.girlsIdx !== -1) colDefs.push({ key: "girlsToilet", label: "பெண் கழிப்பறை", tot: tots.girls, color: "#7e22ce" });
        if (foundMap.smartIdx !== -1) colDefs.push({ key: "smartBoard", label: "திறன் பலகை", tot: tots.smart, color: "#6d28d9" });
        if (foundMap.waterIdx !== -1) colDefs.push({ key: "drinkingWater", label: "குடிநீர் வசதி", tot: `${tots.water} பள்ளிகள்`, color: "#0891b2", isWater: true });
        if (foundMap.desksIdx !== -1) colDefs.push({ key: "desks", label: "இருக்கை & மேசை", tot: tots.desks, color: "#0f294a" });
        if (foundMap.cctvIdx !== -1) colDefs.push({ key: "cctvCamera", label: "CCTV கேமிரா", tot: tots.cctv, color: "#4c1d95" });
        if (foundMap.wallIdx !== -1) colDefs.push({ key: "compoundWall", label: "சுற்றுச்சுவர் (மீ)", tot: `${tots.wall.toLocaleString("en-IN")} மீ`, color: "#b45309" });
        if (foundMap.teachIdx !== -1) colDefs.push({ key: "teachers", label: "கூடுதல் ஆசிரியர்", tot: tots.teach, color: "#dc2626" });

        const kpiCardsHtml = `
          <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:8px 10px;">
            <div style="font-size:0.72rem;font-weight:800;color:#166534;">✅ பொருந்திய பள்ளிகள்</div>
            <div style="font-size:1.2rem;font-weight:900;color:#14532d;">${matched.length}</div>
          </div>` + colDefs.map(cd => `
          <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 10px;">
            <div style="font-size:0.72rem;font-weight:800;color:#334155;">${escH1107(cd.label)}</div>
            <div style="font-size:1.18rem;font-weight:900;color:${cd.color};">${typeof cd.tot === "number" ? cd.tot.toLocaleString("en-IN") : escH1107(cd.tot)}</div>
          </div>`).join("");

        const thHtml = colDefs.map(cd => `<th style="padding:7px;text-align:center;">${escH1107(cd.label)}</th>`).join("");
        const trHtml = matched.map((m, idx) => `
          <tr style="border-bottom:1px solid #e2e8f0;">
            <td style="padding:6px 8px;text-align:center;font-weight:700;">${idx + 1}</td>
            <td style="padding:6px 8px;"><strong>${escH1107(m.uNo)}</strong><br><small style="color:#64748b;">${escH1107(m.udiseNo)}</small></td>
            <td style="padding:6px 8px;font-weight:700;color:#0f294a;">${escH1107(m.nameTa)}<br><small style="color:#0369a1;">${escH1107(typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(m.block) : m.block)}</small></td>
            ${colDefs.map(cd => {
              const val = m.fields[cd.key];
              if (cd.isWater) {
                const need = String(val || "").includes("தேவை");
                return `<td style="padding:6px 8px;text-align:center;font-weight:800;color:${need ? '#b91c1c' : '#94a3b8'};">${need ? '🚰 தேவை' : '-'}</td>`;
              }
              return `<td style="padding:6px 8px;text-align:center;font-weight:900;color:${Number(val || 0) > 0 ? cd.color : '#94a3b8'};">${Number(val || 0)}</td>`;
            }).join("")}
          </tr>`).join("");

        previewEl.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-bottom:12px;">${kpiCardsHtml}</div>
          ${unmatched.length > 0 ? `<div style="background:#fef3c7;border:1px solid #fcd34d;color:#92400e;padding:7px 10px;border-radius:8px;font-size:0.78rem;font-weight:800;margin-bottom:10px;">⚠️ பொருந்தாத வரிசைகள்: ${unmatched.length} (${unmatched.slice(0,5).map(u => escH1107(u.id)).join(", ")})</div>` : ""}
          <div style="max-height:280px;overflow-y:auto;border:1.5px solid #cbd5e1;border-radius:8px;">
            <table style="width:100%;border-collapse:collapse;font-size:0.80rem;">
              <thead style="position:sticky;top:0;background:#0f294a;color:#fff;">
                <tr>
                  <th style="padding:7px;text-align:center;">வ.எண்</th>
                  <th style="padding:7px;text-align:left;">U.NO / UDISE</th>
                  <th style="padding:7px;text-align:left;">பள்ளி &amp; ஒன்றியம்</th>
                  ${thHtml}
                </tr>
              </thead>
              <tbody>${trHtml}</tbody>
            </table>
          </div>`;

        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = `💾 Save & Sync D1 (${matched.length} பள்ளிகள்)`;
        }
        if (progEl) progEl.textContent = `Sheet "${usedSheet}" — ${matched.length} பள்ளிகள் (${colDefs.length} நெடுவரிசைகள்) சேமிக்கத் தயார்`;
      } catch (err) {
        previewEl.innerHTML = `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px;font-weight:800;">⚠️ கோப்பைப் படிப்பதில் பிழை: ${escH1107(err && err.message || err)}</div>`;
        if (saveBtn) saveBtn.disabled = true;
      }
    };
    reader.readAsArrayBuffer(file);
  };

  window.applyAdminInfraExcelUploadV1107 = async function() {
    const rows = window._admInfraUploadParsedRowsV1107 || [];
    if (!rows.length) return;

    const saveBtn = document.getElementById("admInfraExcelSaveBtnV1107");
    const progEl = document.getElementById("admInfraUploadProgressTextV1107");
    const nowStr = new Date().toLocaleString("en-IN");

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது...";
    }

    // 1. Non-destructive merge into local schoolExtraDataStore
    rows.forEach(r => {
      const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(r.uNo) : (schoolExtraDataStore[r.uNo] = schoolExtraDataStore[r.uNo] || {});
      const prevNeeds = (ext && ext.needs && typeof ext.needs === "object") ? ext.needs : {};
      ext.needs = Object.assign({}, prevNeeds, r.fields, {
        updatedAt: nowStr,
        source: "ADMIN_EXCEL_UPLOAD_V1111"
      });
    });

    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

    // 2. Atomic Read -> Merge -> PUT to Cloudflare D1 (ceosvg_live/school_extra/{uNo}) in batches of 10
    let syncedCount = 0;
    const batchSize = 10;
    for (let i = 0; i < rows.length; i += batchSize) {
      const chunk = rows.slice(i, i + batchSize);
      await Promise.all(chunk.map(async (r) => {
        try {
          if (typeof buildFirebaseEndpoint !== "function") return;
          const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(r.uNo));
          let remoteObj = {};
          try {
            const gr = await fetch(url, { method: "GET", cache: "no-store" });
            if (gr && gr.ok) {
              const parsed = await gr.json();
              if (parsed && typeof parsed === "object") remoteObj = parsed;
            }
          } catch (e) {}

          const mergedNeeds = Object.assign({}, (remoteObj && remoteObj.needs) || {}, r.fields, {
            updatedAt: nowStr,
            source: "ADMIN_EXCEL_UPLOAD_V1111"
          });
          const mergedObj = Object.assign({}, remoteObj, { uNo: r.uNo, needs: mergedNeeds });
          if (r.fields.availableClassrooms !== undefined && mergedObj.altClassroomForm2026 && (mergedObj.altClassroomForm2026.existingClassrooms == null || mergedObj.altClassroomForm2026.existingClassrooms === "")) {
            mergedObj.altClassroomForm2026.existingClassrooms = r.fields.availableClassrooms;
          }

          const pr = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(mergedObj)
          });
          if (pr && pr.ok) syncedCount++;
        } catch (e) {}
      }));
      if (progEl) {
        progEl.textContent = `⏳ ${Math.min(i + batchSize, rows.length)} / ${rows.length} பள்ளிகள் D1-இல் ஒத்திசைக்கப்படுகின்றன... (${syncedCount} வெற்றி)`;
      }
    }

    if (typeof renderAdminInfraNeedsDashboard === "function") {
      renderAdminInfraNeedsDashboard();
    }

    if (progEl) {
      progEl.innerHTML = `<span style="color:#15803d;">✅ ${rows.length} பள்ளிகளின் அடிப்படைத் தேவைகள் இணைக்கப்பட்டன (D1 Sync: ${syncedCount}/${rows.length})!</span>`;
    }
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = `✅ நிறைவடைந்தது (${syncedCount}/${rows.length})`;
    }
    if (typeof showToast === "function") {
      showToast(`✅ ${rows.length} அரசுப்பள்ளிகளின் தேவை விவரங்கள் D1-இல் சேமிக்கப்பட்டன!`, "#15803d");
    }
  };
})();
;

// --- [Extracted Script Block #85] ---
(function() {
  window.toggleAdminInfraBlockSummaryV1108 = function() {
    const wrap = document.getElementById("admInfraBlockSummaryWrapperV1108");
    if (!wrap) return;
    const isHidden = wrap.style.display === "none" || !wrap.style.display;
    wrap.style.display = isHidden ? "block" : "none";
    if (isHidden) {
      wrap.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  function isSampleSeededNeedsObjV1108(uNo, n) {
    if (!n || typeof n !== "object") return false;
    const seed = (typeof SAMPLE_DISTRICT_INFRA_NEEDS_SEED === "object" && SAMPLE_DISTRICT_INFRA_NEEDS_SEED)
      ? SAMPLE_DISTRICT_INFRA_NEEDS_SEED[String(uNo)]
      : null;
    if (!seed) return false;
    const rem = String(n.remarks || "").trim();
    if (rem && rem === String(seed.remarks || "").trim()) return true;
    // Also detect if dummy compoundWall + desks + teachers match the exact hardcoded seed triplet
    if (
      Number(n.compoundWall || 0) === Number(seed.compoundWall || 0) &&
      Number(n.desks || 0) === Number(seed.desks || 0) &&
      Number(n.teachers || 0) === Number(seed.teachers || 0) &&
      (Number(seed.compoundWall || 0) > 0 || Number(seed.desks || 0) > 0)
    ) {
      return true;
    }
    return false;
  }

  window.purgeSampleInfraNeedsV1108 = async function(syncToCloud) {
    if (typeof schoolExtraDataStore !== "object" || !schoolExtraDataStore) return 0;
    const cleanedUNos = [];

    Object.keys(schoolExtraDataStore).forEach(uNo => {
      const ext = schoolExtraDataStore[uNo];
      if (!ext || !ext.needs || typeof ext.needs !== "object") return;
      const n = ext.needs;
      if (isSampleSeededNeedsObjV1108(uNo, n)) {
        const hasRealExcel = String(n.source || "").includes("ADMIN_EXCEL_UPLOAD") || Number(n.availableClassrooms || 0) > 0;
        if (hasRealExcel) {
          // Strip ONLY the leftover dummy fields; keep 100% of real Excel values!
          n.sciLab = 0;
          n.drinkingWater = "இல்லை (Sufficient)";
          n.compoundWall = 0;
          n.desks = 0;
          n.teachers = 0;
          n.remarks = "";
        } else {
          // Pure sample-only school -> clear completely
          ext.needs = {
            availableClassrooms: 0,
            classrooms: 0,
            sciLab: 0,
            boysToilet: 0,
            girlsToilet: 0,
            drinkingWater: "இல்லை (Sufficient)",
            compoundWall: 0,
            desks: 0,
            teachers: 0,
            remarks: "",
            updatedAt: ""
          };
        }
        cleanedUNos.push(String(uNo));
      }
    });

    if (cleanedUNos.length > 0 && typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

    if (syncToCloud) {
      if (cleanedUNos.length === 0) {
        if (typeof showToast === "function") {
          showToast("✅ மாதிரித் தரவுகள் ஏதும் இல்லை — அனைத்துத் தரவுகளும் சுத்தமாக உள்ளன!", "#15803d");
        }
        return 0;
      }
      if (typeof showToast === "function") {
        showToast(`🧹 ${cleanedUNos.length} பள்ளிகளின் மாதிரித் தரவுகள் D1-இல் நீக்கப்படுகின்றன...`, "#0284c7");
      }
      let okCnt = 0;
      if (typeof buildFirebaseEndpoint === "function") {
        await Promise.all(cleanedUNos.map(async (uNo) => {
          try {
            const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
            let remoteObj = {};
            try {
              const gr = await fetch(url, { method: "GET", cache: "no-store" });
              if (gr && gr.ok) {
                const parsed = await gr.json();
                if (parsed && typeof parsed === "object") remoteObj = parsed;
              }
            } catch (e) {}
            const localExt = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] || {});
            const merged = Object.assign({}, remoteObj, { uNo: uNo, needs: localExt.needs });
            const pr = await fetch(url, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(merged)
            });
            if (pr && pr.ok) okCnt++;
          } catch (e) {}
        }));
      }
      if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
      if (typeof showToast === "function") {
        showToast(`✅ ${cleanedUNos.length} பள்ளிகளின் மாதிரித் தரவுகள் முழுமையாக நீக்கப்பட்டன (D1 Sync: ${okCnt}/${cleanedUNos.length})!`, "#15803d");
      }
    }
    return cleanedUNos.length;
  };
})();
;

// --- [Extracted Script Block #86] ---
(function() {
  window._infraDirtyUNosV1109 = new Set();

  window.updateInfraDirtyBannerV1109 = function() {
    const btn = document.getElementById("admInfraSaveAllInlineBtnV1109");
    if (!btn) return;
    const cnt = window._infraDirtyUNosV1109 ? window._infraDirtyUNosV1109.size : 0;
    if (cnt > 0) {
      btn.style.display = "inline-flex";
      btn.textContent = `💾 Save All Changes to D1 (${cnt} பள்ளிகள்)`;
    } else {
      btn.style.display = "none";
    }
  };

  window.onInfraInlineCellEditV1109 = function(el) {
    if (!el) return;
    const uNo = String(el.getAttribute("data-uno") || "").trim();
    const field = String(el.getAttribute("data-field") || "").trim();
    if (!uNo || !field) return;

    const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
    if (!ext.needs || typeof ext.needs !== "object") ext.needs = {};

    if (field === "drinkingWater" || field === "remarks") {
      ext.needs[field] = String(el.value || "").trim();
      if (field === "drinkingWater") {
        const isReq = ext.needs[field].includes("தேவை") || ext.needs[field].toLowerCase().includes("required");
        el.style.background = isReq ? "#fee2e2" : "#f0fdf4";
        el.style.color = isReq ? "#991b1b" : "#166534";
      }
    } else {
      const n = Math.max(0, parseInt(el.value, 10) || 0);
      el.value = n;
      ext.needs[field] = n;
    }
    ext.needs.updatedAt = new Date().toLocaleString("en-IN");

    // Highlight dirty row
    window._infraDirtyUNosV1109.add(uNo);
    const tr = el.closest("tr");
    if (tr) tr.style.background = "#fefce8";
    window.updateInfraDirtyBannerV1109();

    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
  };

  window.onInfraInlineKeyNavV1109 = function(ev, el) {
    if (!ev || !el) return;
    if (ev.key !== "Enter" && ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    const col = el.getAttribute("data-col");
    const tr = el.closest("tr");
    if (!tr) return;
    const targetTr = (ev.key === "ArrowUp") ? tr.previousElementSibling : tr.nextElementSibling;
    if (!targetTr) return;
    const nextInp = targetTr.querySelector(`.infra-xl-inp[data-col="${col}"]`);
    if (nextInp) {
      nextInp.focus();
      if (typeof nextInp.select === "function") nextInp.select();
    }
  };

  async function syncInfraRowToD1V1109(uNo) {
    if (typeof buildFirebaseEndpoint !== "function") return false;
    const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
    let remoteObj = {};
    try {
      const gr = await fetch(url, { method: "GET", cache: "no-store" });
      if (gr && gr.ok) {
        const parsed = await gr.json();
        if (parsed && typeof parsed === "object") remoteObj = parsed;
      }
    } catch (e) {}
    const localExt = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] || {});
    const merged = Object.assign({}, remoteObj, {
      uNo: String(uNo),
      needs: Object.assign({}, localExt.needs || {})
    });
    // Sync availableClassrooms back to altClassroomForm2026 if it exists
    if (merged.altClassroomForm2026 && typeof merged.altClassroomForm2026 === "object") {
      if (localExt.needs && localExt.needs.availableClassrooms !== undefined) {
        merged.altClassroomForm2026.existingClassrooms = Number(localExt.needs.availableClassrooms || 0);
      }
    }
    const pr = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(merged)
    });
    return Boolean(pr && pr.ok);
  }

  window.saveSingleInfraInlineRowV1109 = async function(uNo, btnEl) {
    const cleanUNo = String(uNo || "").trim();
    if (!cleanUNo) return;
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳"; }
    const ok = await syncInfraRowToD1V1109(cleanUNo);
    if (ok) {
      window._infraDirtyUNosV1109.delete(cleanUNo);
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "✅"; setTimeout(() => { if (btnEl) btnEl.textContent = "💾 Save"; }, 1200); }
      const tr = btnEl ? btnEl.closest("tr") : null;
      if (tr) tr.style.background = "";
      window.updateInfraDirtyBannerV1109();
      if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
      if (typeof showToast === "function") showToast(`✅ [U.No: ${cleanUNo}] அடிப்படைத் தேவைகள் D1-இல் சேமிக்கப்பட்டன!`, "#15803d");
    } else {
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "💾 Save"; }
      if (typeof showToast === "function") showToast(`⚠️ [U.No: ${cleanUNo}] D1 சேமிப்பில் பிழை!`, "#dc2626");
    }
  };

  window.saveAllDirtyInfraInlineRowsV1109 = async function() {
    const uNos = Array.from(window._infraDirtyUNosV1109 || []);
    if (!uNos.length) return;
    const btn = document.getElementById("admInfraSaveAllInlineBtnV1109");
    if (btn) { btn.disabled = true; btn.textContent = `⏳ சேமிக்கப்படுகிறது (0/${uNos.length})...`; }

    let okCount = 0;
    const batchSize = 10;
    for (let i = 0; i < uNos.length; i += batchSize) {
      const chunk = uNos.slice(i, i + batchSize);
      await Promise.all(chunk.map(async (uNo) => {
        const ok = await syncInfraRowToD1V1109(uNo);
        if (ok) {
          okCount++;
          window._infraDirtyUNosV1109.delete(uNo);
        }
      }));
      if (btn) btn.textContent = `⏳ சேமிக்கப்படுகிறது (${Math.min(i + batchSize, uNos.length)}/${uNos.length})...`;
    }

    if (btn) btn.disabled = false;
    window.updateInfraDirtyBannerV1109();
    if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
    if (typeof showToast === "function") {
      showToast(`✅ ${okCount} / ${uNos.length} பள்ளிகளின் திருத்தங்கள் Cloudflare D1-இல் சேமிக்கப்பட்டன!`, okCount === uNos.length ? "#15803d" : "#d97706");
    }
  };

  window.resetAllInfraNeedsDataV1109 = async function() {
    const okConfirm = confirm(
      "⚠️ எச்சரிக்கை: அனைத்து 138 அரசுப் பள்ளிகளின் அடிப்படைத் தேவைகள் (வகுப்பறைகள், ஆய்வகம், கழிப்பறை, குடிநீர், சுற்றுச்சுவர், மேசை, ஆசிரியர்) விவரங்களும் முழுமையாக நீக்கப்பட்டு 0 ஆகும்.\n\n(EBS, மாணவர் எண்ணிக்கை, ஆசிரியர் பதிவேடு ஆகியவை எதுவும் பாதிக்கப்படாது.)\n\nதொடரலாமா?"
    );
    if (!okConfirm) return;

    const govtSchools = (typeof getGovtInfraSchoolsV1106 === "function")
      ? getGovtInfraSchoolsV1106()
      : (Array.isArray(masterSchools) ? masterSchools.filter(s => String(s && s.mgmt1 || "").toUpperCase() === "1G") : []);

    if (typeof showToast === "function") {
      showToast(`🗑️ ${govtSchools.length} அரசுப் பள்ளிகளின் அடிப்படைத் தேவைத் தரவுகள் D1-இல் நீக்கப்படுகின்றன...`, "#dc2626");
    }

    const emptyNeeds = {
      availableClassrooms: 0,
      classrooms: 0,
      sciLabHs: 0,
      sciLabHss: 0,
      boysToilet: 0,
      girlsToilet: 0,
      drinkingWater: "இல்லை (Sufficient)",
      compoundWall: 0,
      desks: 0,
      smartBoard: 0,
      cctvCamera: 0,
      teachers: 0,
      remarks: "",
      updatedAt: ""
    };

    const uNos = govtSchools.map(s => String(s.uNo));
    uNos.forEach(uNo => {
      const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
      ext.needs = Object.assign({}, emptyNeeds);
    });
    window._infraDirtyUNosV1109.clear();

    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

    let synced = 0;
    const batchSize = 10;
    for (let i = 0; i < uNos.length; i += batchSize) {
      const chunk = uNos.slice(i, i + batchSize);
      await Promise.all(chunk.map(async (uNo) => {
        try {
          if (typeof buildFirebaseEndpoint !== "function") return;
          const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
          let remoteObj = {};
          try {
            const gr = await fetch(url, { method: "GET", cache: "no-store" });
            if (gr && gr.ok) {
              const parsed = await gr.json();
              if (parsed && typeof parsed === "object") remoteObj = parsed;
            }
          } catch (e) {}
          const merged = Object.assign({}, remoteObj, { uNo: uNo, needs: Object.assign({}, emptyNeeds) });
          const pr = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(merged)
          });
          if (pr && pr.ok) synced++;
        } catch (e) {}
      }));
    }

    if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
    if (typeof showToast === "function") {
      showToast(`✅ அனைத்து ${uNos.length} அரசுப் பள்ளிகளின் அடிப்படைத் தேவைத் தரவுகளும் முழுமையாக நீக்கப்பட்டன (D1 Sync: ${synced}/${uNos.length})! இனி Excel கோப்பைப் பதிவேற்றலாம்.`, "#15803d");
    }
  };
})();
;

// --- [Extracted Script Block #87] ---
(function() {
  window._maintDirtyUNosV1112 = new Set();
  window._admMaintUploadRowsV1112 = [];

  function escM1112(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanNumM1112(v) {
    if (v == null || v === "") return 0;
    const s = String(v).trim();
    if (!s || s === "-" || /^nil$/i.test(s) || /^no/i.test(s)) return 0;
    const m = s.match(/\d+/);
    return m ? Math.max(0, parseInt(m[0], 10) || 0) : 0;
  }

  function parseReqFlagM1112(v) {
    if (v == null) return "இல்லை";
    const s = String(v).trim();
    if (!s || s === "-" || s === "0") return "இல்லை";
    const low = s.toLowerCase();
    if (low === "nil" || low.includes("no") || low.includes("இல்லை") || low.includes("sufficient")) return "இல்லை";
    return "தேவை";
  }

  function getGovtSchoolsM1112() {
    if (typeof getGovtInfraSchoolsV1106 === "function") return getGovtInfraSchoolsV1106();
    return (Array.isArray(masterSchools) ? masterSchools : []).filter(s => String(s && s.mgmt1 || "").trim().toUpperCase() === "1G");
  }

  function buildMaintRecordV1112(s) {
    const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(s.uNo) : (schoolExtraDataStore[String(s.uNo)] || {});
    const m = (ext && ext.maintenanceNeeds && typeof ext.maintenanceNeeds === "object") ? ext.maintenanceNeeds : {};
    const classroomRepair = Number(m.classroomRepair || 0);
    const toiletRepair = Number(m.toiletRepair || 0);
    const waterMotorRepair = String(m.waterMotorRepair || "இல்லை");
    const waterNeed = waterMotorRepair.includes("தேவை") || waterMotorRepair.toLowerCase().includes("req");
    const electricalRepair = Number(m.electricalRepair || 0);
    const doorWindowBoard = Number(m.doorWindowBoard || 0);
    const wallGateRepair = String(m.wallGateRepair || "இல்லை");
    const wallGateNeed = wallGateRepair.includes("தேவை") || wallGateRepair.toLowerCase().includes("req");
    const paintingNeeded = String(m.paintingNeeded || "இல்லை");
    const paintNeed = paintingNeeded.includes("தேவை") || paintingNeeded.toLowerCase().includes("req");
    const estimatedCost = Number(m.estimatedCost || 0);
    const remarks = String(m.remarks || "").trim();
    const hasMaint = classroomRepair > 0 || toiletRepair > 0 || waterNeed || electricalRepair > 0 || doorWindowBoard > 0 || wallGateNeed || paintNeed || estimatedCost > 0 || Boolean(remarks);

    return {
      uNo: String(s.uNo || ""),
      udiseNo: String(s.udiseNo || ""),
      nameTa: String(s.nameTa || s.nameEn || ""),
      nameEn: String(s.nameEn || ""),
      block: String(s.block || ""),
      level: String(s.level || "HS"),
      classroomRepair,
      toiletRepair,
      waterMotorRepair,
      waterNeed,
      electricalRepair,
      doorWindowBoard,
      wallGateRepair,
      wallGateNeed,
      paintingNeeded,
      paintNeed,
      estimatedCost,
      remarks,
      updatedAt: String(m.updatedAt || ""),
      hasMaint
    };
  }

  window.switchAdminInfraSubModeV1112 = function(mode) {
    const basicWrap = document.getElementById("admInfraBasicNeedsWrapV1112");
    const maintWrap = document.getElementById("admInfraMaintenanceSectionV1112");
    const btnB = document.getElementById("admInfraModeBtnBasicV1112");
    const btnM = document.getElementById("admInfraModeBtnMaintV1112");
    const isMaint = mode === "maintenance";
    if (basicWrap) basicWrap.style.display = isMaint ? "none" : "block";
    if (maintWrap) maintWrap.style.display = isMaint ? "block" : "none";
    if (btnB) {
      btnB.style.background = isMaint ? "#ffffff" : "linear-gradient(135deg,#ea580c,#c2410c)";
      btnB.style.color = isMaint ? "#0f294a" : "#ffffff";
      btnB.style.borderColor = isMaint ? "#cbd5e1" : "#ea580c";
    }
    if (btnM) {
      btnM.style.background = isMaint ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "#ffffff";
      btnM.style.color = isMaint ? "#ffffff" : "#0f294a";
      btnM.style.borderColor = isMaint ? "#7c3aed" : "#cbd5e1";
    }
    if (isMaint) {
      window.renderAdminMaintenanceDashboardV1112();
    } else if (typeof renderAdminInfraNeedsDashboard === "function") {
      renderAdminInfraNeedsDashboard();
    }
  };

  function populateMaintBlockDropdownV1112() {
    const sel = document.getElementById("maintFilterBlockV1112");
    if (!sel) return;
    const cur = sel.value;
    const blocks = Array.from(new Set(getGovtSchoolsM1112().map(s => s.block).filter(Boolean))).sort();
    sel.innerHTML = `<option value="">அனைத்து 12 ஒன்றியங்கள் (All 12 Blocks)</option>` +
      blocks.map(b => `<option value="${escM1112(b)}">${escM1112(typeof window.formatBlockBilingualV1104 === "function" ? window.formatBlockBilingualV1104(b) : b)}</option>`).join("");
    if (blocks.includes(cur)) sel.value = cur;
  }

  window.resetAdminMaintFiltersV1112 = function() {
    const b = document.getElementById("maintFilterBlockV1112");
    const l = document.getElementById("maintFilterLevelV1112");
    const t = document.getElementById("maintFilterTypeV1112");
    const q = document.getElementById("maintFilterSearchV1112");
    if (b) b.value = "";
    if (l) l.value = "";
    if (t) t.value = "ALL";
    if (q) q.value = "";
    window.renderAdminMaintenanceDashboardV1112();
  };

  window.updateMaintDirtyBannerV1112 = function() {
    const btn = document.getElementById("admMaintSaveAllBtnV1112");
    if (!btn) return;
    const cnt = window._maintDirtyUNosV1112 ? window._maintDirtyUNosV1112.size : 0;
    if (cnt > 0) {
      btn.style.display = "inline-flex";
      btn.textContent = `💾 Save All Changes to D1 (${cnt} பள்ளிகள்)`;
    } else {
      btn.style.display = "none";
    }
  };

  function getFilteredMaintRowsV1112(allRecs) {
    const fBlock = (document.getElementById("maintFilterBlockV1112")?.value || "").trim();
    const fLevel = (document.getElementById("maintFilterLevelV1112")?.value || "").trim();
    const fType = (document.getElementById("maintFilterTypeV1112")?.value || "ALL").trim();
    const fQ = (document.getElementById("maintFilterSearchV1112")?.value || "").trim().toLowerCase();

    return allRecs.filter(r => {
      if (fBlock && r.block !== fBlock) return false;
      if (fLevel && r.level !== fLevel) return false;
      if (fType === "NEED_ONLY" && !r.hasMaint) return false;
      if (fType === "CLASS_REPAIR" && r.classroomRepair <= 0) return false;
      if (fType === "TOILET_REPAIR" && r.toiletRepair <= 0) return false;
      if (fType === "WATER_REPAIR" && !r.waterNeed) return false;
      if (fType === "ELEC_REPAIR" && r.electricalRepair <= 0) return false;
      if (fType === "DOOR_WINDOW" && r.doorWindowBoard <= 0) return false;
      if (fType === "WALL_GATE" && !r.wallGateNeed) return false;
      if (fType === "PAINTING" && !r.paintNeed) return false;
      if (fQ) {
        const hay = `${r.uNo} ${r.udiseNo} ${r.nameTa} ${r.nameEn} ${r.block} ${r.remarks}`.toLowerCase();
        if (!hay.includes(fQ)) return false;
      }
      return true;
    });
  }

  window.renderAdminMaintenanceDashboardV1112 = function() {
    populateMaintBlockDropdownV1112();
    const allRecs = getGovtSchoolsM1112().map(buildMaintRecordV1112);
    const totalSch = allRecs.length;

    let needSch = 0, totCls = 0, clsSch = 0, totToil = 0, toilSch = 0, totElec = 0, totDoor = 0;
    let waterCnt = 0, wallCnt = 0, paintCnt = 0, totCost = 0;
    allRecs.forEach(r => {
      if (r.hasMaint) needSch++;
      if (r.classroomRepair > 0) { totCls += r.classroomRepair; clsSch++; }
      if (r.toiletRepair > 0) { totToil += r.toiletRepair; toilSch++; }
      totElec += r.electricalRepair;
      totDoor += r.doorWindowBoard;
      if (r.waterNeed) waterCnt++;
      if (r.wallGateNeed) wallCnt++;
      if (r.paintNeed) paintCnt++;
      totCost += r.estimatedCost;
    });

    const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setT("maintStatSchoolsV1112", `${needSch} / ${totalSch}`);
    setT("maintStatClassRepairV1112", totCls.toLocaleString("en-IN"));
    setT("maintStatClassRepairSubV1112", `${clsSch} பள்ளிகளில் பழுது`);
    setT("maintStatToiletRepairV1112", totToil.toLocaleString("en-IN"));
    setT("maintStatToiletRepairSubV1112", `${toilSch} பள்ளிகளில் பராமரிப்பு`);
    setT("maintStatElecDoorV1112", `${totElec.toLocaleString("en-IN")} / ${totDoor.toLocaleString("en-IN")}`);
    setT("maintStatWaterWallPaintV1112", `${waterCnt} / ${wallCnt} / ${paintCnt}`);
    setT("maintStatEstCostV1112", `₹${totCost.toLocaleString("en-IN")}`);

    const filtered = getFilteredMaintRowsV1112(allRecs);
    setT("admMaintFilteredCountV1112", `(பொருந்திய பள்ளிகள்: ${filtered.length})`);

    const tbody = document.getElementById("admMaintDetailedTbodyV1112");
    const tfoot = document.getElementById("admMaintDetailedTfootV1112");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="13" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">தேர்ந்தெடுக்கப்பட்ட வடிகட்டியில் பள்ளிகள் எதுவும் இல்லை.</td></tr>`;
      if (tfoot) tfoot.innerHTML = "";
      return;
    }

    const dirtySet = window._maintDirtyUNosV1112 || new Set();
    const numSt = "width:54px; padding:4px 3px; text-align:center; border:1px solid #cbd5e1; border-radius:6px; font-weight:800; font-size:0.84rem; background:#fff;";
    let fCls = 0, fToil = 0, fWat = 0, fElec = 0, fDoor = 0, fWall = 0, fPaint = 0, fCost = 0;

    tbody.innerHTML = filtered.map((r, idx) => {
      fCls += r.classroomRepair;
      fToil += r.toiletRepair;
      if (r.waterNeed) fWat++;
      fElec += r.electricalRepair;
      fDoor += r.doorWindowBoard;
      if (r.wallGateNeed) fWall++;
      if (r.paintNeed) fPaint++;
      fCost += r.estimatedCost;
      const isDirty = dirtySet.has(r.uNo);
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block;

      return `
        <tr class="maint-xl-row" data-uno="${escM1112(r.uNo)}" style="${isDirty ? 'background:#fefce8;' : ''}">
          <td style="text-align:center; font-weight:700;">${idx + 1}</td>
          <td>
            <strong style="color:#1d4ed8; font-size:0.86rem;">${escM1112(r.uNo)}</strong><br>
            <small style="color:#64748b; font-weight:700; font-size:0.71rem;">${escM1112(r.udiseNo)}</small>
          </td>
          <td>
            <div style="font-weight:800; color:#0f294a; font-size:0.82rem; line-height:1.25;">${escM1112(r.nameTa)}</div>
            <div style="font-size:0.71rem; color:#6d28d9; font-weight:700;">${escM1112(blkTa)} • ${escM1112(r.level)}</div>
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="0" data-field="classroomRepair" data-uno="${escM1112(r.uNo)}" value="${r.classroomRepair}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#1d4ed8;">
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="1" data-field="toiletRepair" data-uno="${escM1112(r.uNo)}" value="${r.toiletRepair}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#15803d;">
          </td>
          <td style="text-align:center;">
            <select class="maint-xl-inp" data-col="2" data-field="waterMotorRepair" data-uno="${escM1112(r.uNo)}" onchange="window.onMaintCellEditV1112(this)" style="padding:4px 3px; border:1px solid #cbd5e1; border-radius:6px; font-weight:800; font-size:0.75rem; background:${r.waterNeed ? '#fee2e2' : '#f0fdf4'}; color:${r.waterNeed ? '#991b1b' : '#166534'};">
              <option value="இல்லை" ${!r.waterNeed ? 'selected' : ''}>இல்லை</option>
              <option value="தேவை" ${r.waterNeed ? 'selected' : ''}>🚰 தேவை</option>
            </select>
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="3" data-field="electricalRepair" data-uno="${escM1112(r.uNo)}" value="${r.electricalRepair}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#b45309;">
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="4" data-field="doorWindowBoard" data-uno="${escM1112(r.uNo)}" value="${r.doorWindowBoard}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#0f294a;">
          </td>
          <td style="text-align:center;">
            <select class="maint-xl-inp" data-col="5" data-field="wallGateRepair" data-uno="${escM1112(r.uNo)}" onchange="window.onMaintCellEditV1112(this)" style="padding:4px 3px; border:1px solid #cbd5e1; border-radius:6px; font-weight:800; font-size:0.75rem; background:${r.wallGateNeed ? '#fef3c7' : '#f0fdf4'}; color:${r.wallGateNeed ? '#92400e' : '#166534'};">
              <option value="இல்லை" ${!r.wallGateNeed ? 'selected' : ''}>இல்லை</option>
              <option value="தேவை" ${r.wallGateNeed ? 'selected' : ''}>🧱 தேவை</option>
            </select>
          </td>
          <td style="text-align:center;">
            <select class="maint-xl-inp" data-col="6" data-field="paintingNeeded" data-uno="${escM1112(r.uNo)}" onchange="window.onMaintCellEditV1112(this)" style="padding:4px 3px; border:1px solid #cbd5e1; border-radius:6px; font-weight:800; font-size:0.75rem; background:${r.paintNeed ? '#ede9fe' : '#f0fdf4'}; color:${r.paintNeed ? '#5b21b6' : '#166534'};">
              <option value="இல்லை" ${!r.paintNeed ? 'selected' : ''}>இல்லை</option>
              <option value="தேவை" ${r.paintNeed ? 'selected' : ''}>🎨 தேவை</option>
            </select>
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" step="500" class="maint-xl-inp" data-col="7" data-field="estimatedCost" data-uno="${escM1112(r.uNo)}" value="${r.estimatedCost}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} width:78px; color:#5b21b6;">
          </td>
          <td>
            <input type="text" class="maint-xl-inp" data-col="8" data-field="remarks" data-uno="${escM1112(r.uNo)}" value="${escM1112(r.remarks)}" placeholder="பராமரிப்பு விவரம்..." onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="width:155px; padding:4px 6px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.78rem; font-weight:700; color:#334155;">
          </td>
          <td style="text-align:center; white-space:nowrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="window.saveSingleMaintRowV1112('${escM1112(r.uNo)}', this)" style="padding:3px 8px; font-size:0.74rem; font-weight:900; background:${isDirty ? '#16a34a' : '#6d28d9'}; border:none;">💾 Save</button>
          </td>
        </tr>`;
    }).join("");

    if (tfoot) {
      tfoot.innerHTML = `
        <tr>
          <td colspan="3" style="text-align:right; font-weight:900; color:#78350f;">மொத்தம் (${filtered.length} அரசுப்பள்ளிகள்):</td>
          <td style="text-align:center; color:#1e3a8a;">${fCls}</td>
          <td style="text-align:center; color:#14532d;">${fToil}</td>
          <td style="text-align:center; color:#991b1b;">${fWat} பள்ளிகள்</td>
          <td style="text-align:center; color:#b45309;">${fElec}</td>
          <td style="text-align:center; color:#0f294a;">${fDoor}</td>
          <td style="text-align:center; color:#92400e;">${fWall} பள்ளிகள்</td>
          <td style="text-align:center; color:#5b21b6;">${fPaint} பள்ளிகள்</td>
          <td style="text-align:center; color:#4c1d95;">₹${fCost.toLocaleString("en-IN")}</td>
          <td colspan="2"></td>
        </tr>`;
    }
    window.updateMaintDirtyBannerV1112();
  };

  window.onMaintCellEditV1112 = function(el) {
    if (!el) return;
    const uNo = String(el.getAttribute("data-uno") || "").trim();
    const field = String(el.getAttribute("data-field") || "").trim();
    if (!uNo || !field) return;

    const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
    if (!ext.maintenanceNeeds || typeof ext.maintenanceNeeds !== "object") ext.maintenanceNeeds = {};

    if (field === "waterMotorRepair" || field === "wallGateRepair" || field === "paintingNeeded" || field === "remarks") {
      ext.maintenanceNeeds[field] = String(el.value || "").trim();
      if (field !== "remarks") {
        const isReq = ext.maintenanceNeeds[field].includes("தேவை");
        el.style.background = isReq ? "#fee2e2" : "#f0fdf4";
        el.style.color = isReq ? "#991b1b" : "#166534";
      }
    } else {
      const n = Math.max(0, parseInt(el.value, 10) || 0);
      el.value = n;
      ext.maintenanceNeeds[field] = n;
    }
    ext.maintenanceNeeds.updatedAt = new Date().toLocaleString("en-IN");

    window._maintDirtyUNosV1112.add(uNo);
    const tr = el.closest("tr");
    if (tr) tr.style.background = "#fefce8";
    window.updateMaintDirtyBannerV1112();

    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
  };

  window.onMaintKeyNavV1112 = function(ev, el) {
    if (!ev || !el) return;
    if (ev.key !== "Enter" && ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    ev.preventDefault();
    const col = el.getAttribute("data-col");
    const tr = el.closest("tr");
    if (!tr) return;
    const targetTr = (ev.key === "ArrowUp") ? tr.previousElementSibling : tr.nextElementSibling;
    if (!targetTr) return;
    const nextInp = targetTr.querySelector(`.maint-xl-inp[data-col="${col}"]`);
    if (nextInp) {
      nextInp.focus();
      if (typeof nextInp.select === "function") nextInp.select();
    }
  };

  async function syncMaintRowToD1V1112(uNo) {
    if (typeof buildFirebaseEndpoint !== "function") return false;
    const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
    let remoteObj = {};
    try {
      const gr = await fetch(url, { method: "GET", cache: "no-store" });
      if (gr && gr.ok) {
        const parsed = await gr.json();
        if (parsed && typeof parsed === "object") remoteObj = parsed;
      }
    } catch (e) {}
    const localExt = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] || {});
    const merged = Object.assign({}, remoteObj, {
      uNo: String(uNo),
      maintenanceNeeds: Object.assign({}, localExt.maintenanceNeeds || {})
    });
    const pr = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(merged)
    });
    return Boolean(pr && pr.ok);
  }

  window.saveSingleMaintRowV1112 = async function(uNo, btnEl) {
    const cleanUNo = String(uNo || "").trim();
    if (!cleanUNo) return;
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳"; }
    const ok = await syncMaintRowToD1V1112(cleanUNo);
    if (ok) {
      window._maintDirtyUNosV1112.delete(cleanUNo);
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "✅"; setTimeout(() => { if (btnEl) btnEl.textContent = "💾 Save"; }, 1200); }
      const tr = btnEl ? btnEl.closest("tr") : null;
      if (tr) tr.style.background = "";
      window.updateMaintDirtyBannerV1112();
      window.renderAdminMaintenanceDashboardV1112();
      if (typeof showToast === "function") showToast(`✅ [U.No: ${cleanUNo}] பராமரிப்புத் தேவைகள் D1-இல் சேமிக்கப்பட்டன!`, "#15803d");
    } else {
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "💾 Save"; }
      if (typeof showToast === "function") showToast(`⚠️ [U.No: ${cleanUNo}] D1 சேமிப்பில் பிழை!`, "#dc2626");
    }
  };

  window.saveAllDirtyMaintRowsV1112 = async function() {
    const uNos = Array.from(window._maintDirtyUNosV1112 || []);
    if (!uNos.length) return;
    const btn = document.getElementById("admMaintSaveAllBtnV1112");
    if (btn) { btn.disabled = true; btn.textContent = `⏳ சேமிக்கப்படுகிறது (0/${uNos.length})...`; }
    let okCnt = 0;
    const batchSize = 10;
    for (let i = 0; i < uNos.length; i += batchSize) {
      const chunk = uNos.slice(i, i + batchSize);
      await Promise.all(chunk.map(async (uNo) => {
        if (await syncMaintRowToD1V1112(uNo)) {
          okCnt++;
          window._maintDirtyUNosV1112.delete(uNo);
        }
      }));
      if (btn) btn.textContent = `⏳ சேமிக்கப்படுகிறது (${Math.min(i + batchSize, uNos.length)}/${uNos.length})...`;
    }
    if (btn) btn.disabled = false;
    window.updateMaintDirtyBannerV1112();
    window.renderAdminMaintenanceDashboardV1112();
    if (typeof showToast === "function") {
      showToast(`✅ ${okCnt} / ${uNos.length} பள்ளிகளின் பராமரிப்புத் தேவைகள் D1-இல் சேமிக்கப்பட்டன!`, okCnt === uNos.length ? "#15803d" : "#d97706");
    }
  };

  window.exportDistrictMaintNeedsCsvV1112 = function() {
    const allRecs = getGovtSchoolsM1112().map(buildMaintRecordV1112);
    const rows = getFilteredMaintRowsV1112(allRecs);
    const dateStr = new Date().toISOString().split("T")[0];
    let csv = "\uFEFFவ.எண்,U.NO,UDISE_NO,ஒன்றியம்,பள்ளியின் பெயர்,நிலை,வகுப்பறை பழுது,கழிப்பறை பழுது,குடிநீர்/RO பழுது,மின்சாரம்/விசிறி,கதவு/ஜன்னல்,சுற்றுச்சுவர்/கேட்,வர்ணம் பூசுதல்,மதிப்பீடு (₹),பராமரிப்புக் குறிப்புரை\n";
    rows.forEach((r, idx) => {
      const esc = (v) => String(v || "").replace(/"/g, '""');
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block;
      csv += `${idx + 1},"${esc(r.uNo)}","${esc(r.udiseNo)}","${esc(blkTa)}","${esc(r.nameTa)}","${esc(r.level)}",${r.classroomRepair},${r.toiletRepair},"${esc(r.waterMotorRepair)}",${r.electricalRepair},${r.doorWindowBoard},"${esc(r.wallGateRepair)}","${esc(r.paintingNeeded)}",${r.estimatedCost},"${esc(r.remarks)}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CEO_Sivagangai_Maintenance_Needs_${dateStr}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (typeof showToast === "function") showToast(`📥 ${rows.length} பள்ளிகளின் பராமரிப்புத் தேவைகள் CSV பதிவிறக்கம் செய்யப்பட்டது!`, "#15803d");
  };

  window.printDistrictMaintNeedsReportV1112 = function() {
    const allRecs = getGovtSchoolsM1112().map(buildMaintRecordV1112).filter(r => r.hasMaint);
    const area = document.getElementById("printReportArea");
    if (!area) return;
    let tC = 0, tT = 0, tW = 0, tE = 0, tD = 0, tWg = 0, tP = 0, tCost = 0;
    const rowsHtml = allRecs.map((r, i) => {
      tC += r.classroomRepair; tT += r.toiletRepair; if (r.waterNeed) tW++; tE += r.electricalRepair;
      tD += r.doorWindowBoard; if (r.wallGateNeed) tWg++; if (r.paintNeed) tP++; tCost += r.estimatedCost;
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block;
      return `<tr>
        <td style="text-align:center;">${i + 1}</td>
        <td><strong>${escM1112(r.uNo)}</strong><br><small>${escM1112(r.udiseNo)}</small></td>
        <td><strong>${escM1112(r.nameTa)}</strong><br><small>${escM1112(blkTa)} (${escM1112(r.level)})</small></td>
        <td style="text-align:center;">${r.classroomRepair}</td>
        <td style="text-align:center;">${r.toiletRepair}</td>
        <td style="text-align:center;">${r.waterNeed ? 'தேவை' : '-'}</td>
        <td style="text-align:center;">${r.electricalRepair}</td>
        <td style="text-align:center;">${r.doorWindowBoard}</td>
        <td style="text-align:center;">${r.wallGateNeed ? 'தேவை' : '-'}</td>
        <td style="text-align:center;">${r.paintNeed ? 'தேவை' : '-'}</td>
        <td style="text-align:right;">₹${r.estimatedCost.toLocaleString("en-IN")}</td>
        <td>${escM1112(r.remarks || "-")}</td>
      </tr>`;
    }).join("");
    area.innerHTML = `
      <div style="padding:14px; font-family:'Mukta Malar', sans-serif; color:#000;">
        <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:12px;">
          <h2 style="margin:0;">பள்ளிக்கல்வித்துறை – முதன்மைக் கல்வி அலுவலகம், சிவகங்கை</h2>
          <h3 style="margin:4px 0;">🛠️ அரசுப் பள்ளிகள் (1G) பராமரிப்புத் தேவைகள் தொகுப்பு அறிக்கை (Maintenance Needs Report)</h3>
          <div style="font-size:0.85rem;">நாள்: ${new Date().toLocaleDateString("en-IN")} | பராமரிப்புத் தேவை உள்ள பள்ளிகள்: <strong>${allRecs.length}</strong></div>
        </div>
        <table border="1" cellpadding="5" style="width:100%; border-collapse:collapse; font-size:0.76rem;">
          <thead>
            <tr style="background:#e2e8f0;">
              <th>வ.எண்</th><th>U.NO / UDISE</th><th>பள்ளி &amp; ஒன்றியம்</th><th>வகுப்பறை பழுது</th><th>கழிப்பறை பழுது</th><th>குடிநீர்/RO</th><th>மின்சாரம்</th><th>கதவு/ஜன்னல்</th><th>கேட்/சுவர்</th><th>வர்ணம்</th><th>மதிப்பீடு (₹)</th><th>குறிப்புரை</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || '<tr><td colspan="12" style="text-align:center;padding:16px;">பராமரிப்புத் தேவைப் பதிவுகள் இல்லை</td></tr>'}</tbody>
          <tfoot>
            <tr style="font-weight:bold; background:#fef3c7;">
              <td colspan="3" style="text-align:right;">மாவட்ட மொத்தம்:</td>
              <td style="text-align:center;">${tC}</td><td style="text-align:center;">${tT}</td><td style="text-align:center;">${tW}</td><td style="text-align:center;">${tE}</td><td style="text-align:center;">${tD}</td><td style="text-align:center;">${tWg}</td><td style="text-align:center;">${tP}</td><td style="text-align:right;">₹${tCost.toLocaleString("en-IN")}</td><td></td>
            </tr>
          </tfoot>
        </table>
      </div>`;
    window.print();
  };

  window.openAdminMaintExcelUploadModalV1112 = function() {
    const old = document.getElementById("admMaintExcelModalV1112");
    if (old) old.remove();
    window._admMaintUploadRowsV1112 = [];

    const modal = document.createElement("div");
    modal.id = "admMaintExcelModalV1112";
    modal.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;";
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:960px;max-height:92vh;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.38);display:flex;flex-direction:column;overflow:hidden;border:2px solid #7c3aed;">
        <div style="background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 55%,#7c3aed 100%);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:1.05rem;font-weight:900;">📤 பள்ளியின் பராமரிப்புத் தேவைகள் Excel பதிவேற்றம் (Maintenance Excel Upload)</div>
            <div style="font-size:0.76rem;opacity:0.92;margin-top:2px;">UDISE அல்லது Un.No அடிப்படையில் பராமரிப்புத் தேவைகள் Excel / CSV கோப்பைப் பதிவேற்றி D1-இல் சேமிக்கவும்.</div>
          </div>
          <button type="button" onclick="document.getElementById('admMaintExcelModalV1112').remove()" style="background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>
        <div style="padding:16px 18px;overflow-y:auto;flex:1;">
          <div style="background:#f5f3ff;border:2px dashed #8b5cf6;border-radius:12px;padding:16px;text-align:center;margin-bottom:12px;">
            <div style="font-size:0.9rem;font-weight:900;color:#4c1d95;margin-bottom:8px;">📂 பராமரிப்புத் தேவைகள் Excel (.xlsx / .xls / .csv) கோப்பைத் தேர்ந்தெடுக்கவும்</div>
            <input type="file" accept=".xlsx,.xls,.csv" onchange="window.handleAdminMaintExcelSelectV1112(event)" style="display:inline-block;padding:8px 12px;background:#fff;border:1.5px solid #7c3aed;border-radius:8px;font-weight:800;cursor:pointer;max-width:100%;">
          </div>
          <div id="admMaintExcelPreviewV1112" style="text-align:center;padding:20px;color:#64748b;font-weight:700;font-size:0.84rem;">கோப்பைத் தேர்ந்தெடுத்தவுடன் பொருந்திய பள்ளிகளின் முன்னோட்டம் இங்கே தோன்றும்.</div>
        </div>
        <div style="padding:12px 18px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div id="admMaintUploadProgV1112" style="font-size:0.82rem;font-weight:800;color:#6d28d9;">தயார் நிலை</div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admMaintExcelModalV1112').remove()" style="font-weight:800;">✕ Close</button>
            <button type="button" id="admMaintExcelSaveBtnV1112" class="btn btn-success btn-sm" disabled onclick="window.applyAdminMaintExcelUploadV1112()" style="font-weight:900;background:#15803d;border-color:#166534;padding:8px 18px;">💾 Save &amp; Sync D1</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);
  };

  window.handleAdminMaintExcelSelectV1112 = function(ev) {
    const file = ev && ev.target && ev.target.files && ev.target.files[0];
    const prev = document.getElementById("admMaintExcelPreviewV1112");
    const saveBtn = document.getElementById("admMaintExcelSaveBtnV1112");
    const prog = document.getElementById("admMaintUploadProgV1112");
    if (!file || !prev || typeof XLSX === "undefined") return;

    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const wb = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
        let det = null, mat = null;
        const norm = (c) => String(c || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
        for (const sn of wb.SheetNames) {
          const m = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" });
          for (let r = 0; r < Math.min(m.length, 15); r++) {
            const row = (m[r] || []).map(norm);
            const udiseIdx = row.findIndex(c => c.includes("udise"));
            const unoIdx = row.findIndex(c => c === "un. no" || c === "un.no" || c === "u.no" || c.includes("u.no") || c.includes("un. no"));
            const clsIdx = row.findIndex(c => c.includes("வகுப்பறை") || c.includes("classroom") || c.includes("roof") || c.includes("கூரை"));
            const toilIdx = row.findIndex(c => c.includes("கழிப்பறை") || c.includes("toilet"));
            const watIdx = row.findIndex(c => c.includes("குடிநீர்") || c.includes("water") || c.includes("ro") || c.includes("மோட்டார்"));
            const elecIdx = row.findIndex(c => c.includes("மின்") || c.includes("elec") || c.includes("fan") || c.includes("விசிறி"));
            const doorIdx = row.findIndex(c => c.includes("கதவு") || c.includes("ஜன்னல்") || c.includes("door") || c.includes("window") || c.includes("கரும்பலகை"));
            const wallIdx = row.findIndex(c => c.includes("சுற்று") || c.includes("கேட்") || c.includes("gate") || c.includes("wall"));
            const paintIdx = row.findIndex(c => c.includes("வர்ணம்") || c.includes("paint"));
            const costIdx = row.findIndex(c => c.includes("மதிப்பீடு") || c.includes("cost") || c.includes("amount") || c.includes("தொகை"));
            const remIdx = row.findIndex(c => c.includes("குறிப்பு") || c.includes("remark") || c.includes("விவரம்"));
            if ((udiseIdx !== -1 || unoIdx !== -1) && [clsIdx, toilIdx, watIdx, elecIdx, doorIdx, wallIdx, paintIdx, costIdx, remIdx].some(x => x !== -1)) {
              det = { headerRowIdx: r, udiseIdx, unoIdx, clsIdx, toilIdx, watIdx, elecIdx, doorIdx, wallIdx, paintIdx, costIdx, remIdx };
              mat = m;
              break;
            }
          }
          if (det) break;
        }
        if (!det) {
          prev.innerHTML = `<div style="color:#dc2626;font-weight:800;">⚠️ UDISE / Un.No மற்றும் பராமரிப்பு நெடுவரிசைகள் கண்டறியப்படவில்லை.</div>`;
          if (saveBtn) saveBtn.disabled = true;
          return;
        }
        const udMap = {}, unMap = {};
        (Array.isArray(masterSchools) ? masterSchools : []).forEach(s => {
          const ud = String(s.udiseNo || "").replace(/[^0-9]/g, "");
          const un = String(s.uNo || "").replace(/[^0-9]/g, "");
          if (ud) udMap[ud] = s;
          if (un) unMap[un] = s;
        });
        const matched = [];
        for (let r = det.headerRowIdx + 1; r < mat.length; r++) {
          const row = mat[r] || [];
          const ud = det.udiseIdx !== -1 ? String(row[det.udiseIdx] || "").split(".")[0].replace(/[^0-9]/g, "") : "";
          const un = det.unoIdx !== -1 ? String(row[det.unoIdx] || "").split(".")[0].replace(/[^0-9]/g, "") : "";
          const sch = (ud && udMap[ud]) || (un && unMap[un]) || null;
          if (!sch) continue;
          const f = {};
          if (det.clsIdx !== -1) f.classroomRepair = cleanNumM1112(row[det.clsIdx]);
          if (det.toilIdx !== -1) f.toiletRepair = cleanNumM1112(row[det.toilIdx]);
          if (det.watIdx !== -1) f.waterMotorRepair = parseReqFlagM1112(row[det.watIdx]);
          if (det.elecIdx !== -1) f.electricalRepair = cleanNumM1112(row[det.elecIdx]);
          if (det.doorIdx !== -1) f.doorWindowBoard = cleanNumM1112(row[det.doorIdx]);
          if (det.wallIdx !== -1) f.wallGateRepair = parseReqFlagM1112(row[det.wallIdx]);
          if (det.paintIdx !== -1) f.paintingNeeded = parseReqFlagM1112(row[det.paintIdx]);
          if (det.costIdx !== -1) f.estimatedCost = cleanNumM1112(row[det.costIdx]);
          if (det.remIdx !== -1) f.remarks = String(row[det.remIdx] || "").trim();
          matched.push({ uNo: String(sch.uNo), nameTa: sch.nameTa || sch.nameEn, fields: f });
        }
        window._admMaintUploadRowsV1112 = matched;
        prev.innerHTML = `<div style="background:#f0fdf4;border:1.5px solid #86efac;color:#14532d;padding:14px;border-radius:10px;font-weight:900;">✅ ${matched.length} அரசுப் பள்ளிகளின் பராமரிப்புத் தேவைகள் கண்டறியப்பட்டன — சேமிக்க 'Save & Sync D1' அழுத்தவும்.</div>`;
        if (saveBtn) { saveBtn.disabled = matched.length === 0; saveBtn.textContent = `💾 Save & Sync D1 (${matched.length} பள்ளிகள்)`; }
        if (prog) prog.textContent = `${matched.length} பள்ளிகள் சேமிக்கத் தயார்`;
      } catch (err) {
        prev.innerHTML = `<div style="color:#dc2626;font-weight:800;">⚠️ பிழை: ${escM1112(err && err.message || err)}</div>`;
      }
    };
    reader.readAsArrayBuffer(file);
  };

  window.applyAdminMaintExcelUploadV1112 = async function() {
    const rows = window._admMaintUploadRowsV1112 || [];
    if (!rows.length) return;
    const btn = document.getElementById("admMaintExcelSaveBtnV1112");
    const prog = document.getElementById("admMaintUploadProgV1112");
    const nowStr = new Date().toLocaleString("en-IN");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ சேமிக்கப்படுகிறது..."; }

    rows.forEach(r => {
      const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(r.uNo) : (schoolExtraDataStore[r.uNo] = schoolExtraDataStore[r.uNo] || {});
      ext.maintenanceNeeds = Object.assign({}, ext.maintenanceNeeds || {}, r.fields, { updatedAt: nowStr });
    });
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);

    let okCnt = 0;
    for (let i = 0; i < rows.length; i += 10) {
      const chunk = rows.slice(i, i + 10);
      await Promise.all(chunk.map(async (r) => {
        if (await syncMaintRowToD1V1112(r.uNo)) okCnt++;
      }));
      if (prog) prog.textContent = `⏳ ${Math.min(i + 10, rows.length)} / ${rows.length} பள்ளிகள் D1-இல் சேமிக்கப்படுகின்றன...`;
    }
    window.renderAdminMaintenanceDashboardV1112();
    if (btn) { btn.disabled = false; btn.textContent = `✅ நிறைவடைந்தது (${okCnt}/${rows.length})`; }
    if (prog) prog.innerHTML = `<span style="color:#15803d;">✅ ${okCnt}/${rows.length} பள்ளிகள் D1-இல் சேமிக்கப்பட்டன!</span>`;
    if (typeof showToast === "function") showToast(`✅ ${okCnt} பள்ளிகளின் பராமரிப்புத் தேவைகள் D1-இல் சேமிக்கப்பட்டன!`, "#15803d");
  };
})();
;

// --- [Extracted Script Block #88] ---
(function() {
  window.saveSchoolMaintenanceNeedsV1113 = async function(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (typeof activeSchoolSession === "undefined" || !activeSchoolSession || !activeSchoolSession.uNo) return;
    const uNo = String(activeSchoolSession.uNo).trim();
    const btn = document.getElementById("schSaveMaintBtnV1113");
    const badge = document.getElementById("schMaintSyncBadgeV1113");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது..."; }

    const extra = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
    const newMaint = {
      classroomRepair: Math.max(0, Number(document.getElementById("maintClassroomRepair")?.value || 0)),
      toiletRepair: Math.max(0, Number(document.getElementById("maintToiletRepair")?.value || 0)),
      waterMotorRepair: document.getElementById("maintWaterMotorRepair")?.value || "இல்லை",
      electricalRepair: Math.max(0, Number(document.getElementById("maintElectricalRepair")?.value || 0)),
      doorWindowBoard: Math.max(0, Number(document.getElementById("maintDoorWindowBoard")?.value || 0)),
      wallGateRepair: document.getElementById("maintWallGateRepair")?.value || "இல்லை",
      paintingNeeded: document.getElementById("maintPaintingNeeded")?.value || "இல்லை",
      estimatedCost: Math.max(0, Number(document.getElementById("maintEstimatedCost")?.value || 0)),
      remarks: (document.getElementById("maintRemarks")?.value || "").trim(),
      updatedAt: new Date().toLocaleString("en-IN")
    };
    extra.maintenanceNeeds = newMaint;
    window._activeSyncTargetUNo = uNo;
    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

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
        const merged = Object.assign({}, remoteObj, { uNo: uNo, maintenanceNeeds: newMaint });
        const pr = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(merged)
        });
        d1Ok = Boolean(pr && pr.ok);
      }
    } catch (e) {}

    if (btn) { btn.disabled = false; btn.textContent = "💾 Save Maintenance Needs & Sync D1 (பராமரிப்புத் தேவை சேமி)"; }
    if (badge) {
      badge.textContent = d1Ok ? "✅ D1-இல் சேமிக்கப்பட்டது" : "⚠️ Local Saved";
      badge.style.background = d1Ok ? "#dcfce7" : "#fef3c7";
      badge.style.color = d1Ok ? "#166534" : "#92400e";
    }
    if (typeof window.renderAdminMaintenanceDashboardV1112 === "function") {
      try { window.renderAdminMaintenanceDashboardV1112(); } catch (e) {}
    }
    if (typeof showToast === "function") {
      showToast(d1Ok ? "✅ பள்ளியின் பராமரிப்புத் தேவைகள் Cloudflare D1-இல் சேமிக்கப்பட்டன!" : "⚠️ உள்ளூரில் சேமிக்கப்பட்டது (இணைய இணைப்பைச் சரிபார்க்கவும்).", d1Ok ? "#15803d" : "#d97706");
    }
  };
})();
;